import { expect, test, type Page } from '@playwright/test';
import { applyAction, newGame, SAVE_KEY, type State } from '../../src/model';
import { WAYFINDING_SIGNS } from '../../src/map-presentation';
import { WOODLAND_BOSS_HOME, WORKS_SITE } from '../../src/world';
import { readState } from './gameplay-helpers';

// Large: prepared positions and property isolate wayfinding presentation and
// persistence. These captures are not evidence of an earned campaign route.
async function seed(page: Page, state: State) {
  state.started = true;
  await page.goto('/');
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(state),
  });
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
}

async function signState(page: Page) {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    return {
      zoom: scene.cameras.main.zoom,
      signs: scene.wayfinding.map(
        (item: {
          sign: { id: string };
          post: { visible: boolean };
          panel: {
            visible: boolean;
            scaleX: number;
            list: { text?: string }[];
          };
        }) => ({
          id: item.sign.id,
          postVisible: item.post.visible,
          panelVisible: item.panel.visible,
          panelScale: item.panel.scaleX,
          labels: item.panel.list.flatMap((child) =>
            child.text ? [child.text] : [],
          ),
        }),
      ),
    };
  });
}

test('normal zoom shows only the nearby fork sign and keeps the four route choices readable', async ({
  page,
}) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const sign of WAYFINDING_SIGNS) {
    const state = newGame();
    Object.assign(state.player, sign.junction);
    await seed(page, state);
    await expect
      .poll(async () =>
        (await signState(page)).signs
          .filter((item: { panelVisible: boolean }) => item.panelVisible)
          .map((item: { id: string }) => item.id),
      )
      .toEqual([sign.id]);
    const rendered = await signState(page);
    expect(rendered.zoom).toBe(1);
    expect(
      rendered.signs.every(
        (item: { postVisible: boolean }) => item.postVisible,
      ),
    ).toBe(true);
    const panel = rendered.signs.find(
      (item: { id: string }) => item.id === sign.id,
    )!;
    expect(panel.labels).toEqual(sign.entries.map((entry) => entry.label));
    expect(panel.panelScale * rendered.zoom).toBeCloseTo(1);
    await page.screenshot({ path: `test-results/u013-${sign.id}.png` });
  }
  // The village center is outside every sign's reading distance. Panels should
  // not linger on the screen after returning from a fork.
  await seed(page, newGame());
  await expect
    .poll(
      async () =>
        (await signState(page)).signs.filter(
          (item: { panelVisible: boolean }) => item.panelVisible,
        ).length,
    )
    .toBe(0);
  expect(errors).toEqual([]);
});

test('woodland approach and mountain works communicate the actual regional gate at normal zoom', async ({
  page,
}) => {
  test.setTimeout(60_000);
  const approach = newGame();
  Object.assign(approach.player, { x: 12, y: 28.5 });
  await seed(page, approach);
  await expect(page.locator('#context')).toContainText(
    'Challenge the woodland anchor',
  );
  expect((await signState(page)).zoom).toBe(1);
  await page.screenshot({ path: 'test-results/u013-woodland-approach.png' });
  await page.keyboard.press('E');
  await expect(page.locator('#toast')).toContainText(
    'Step into the woodland clearing',
  );
  expect((await readState(page)).journey.location).toBe('home');

  const closed = newGame();
  Object.assign(closed.player, { x: WORKS_SITE.x, y: WORKS_SITE.y + 1.6 });
  await seed(page, closed);
  await expect(page.locator('#context')).toContainText(
    'Inspect mountain works approach',
  );
  const wardClosed = () =>
    page.evaluate(async () => {
      const entry = (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src;
      const { game } = await import(/* @vite-ignore */ entry);
      return game.scene.getScene('world').wardBlocks(12, 35.2);
    });
  expect(await wardClosed()).toBe(true);
  await page.screenshot({ path: 'test-results/u013-works-locked.png' });
  await page.keyboard.press('E');
  await expect(page.locator('#toast')).toContainText(
    'woodland anchor seals this approach',
  );
  expect((await readState(page)).journey.location).toBe('home');
  await expect(page.locator('[role="dialog"]')).toHaveCount(0);

  const beforeVictory = newGame();
  Object.assign(beforeVictory.player, WOODLAND_BOSS_HOME);
  const victory = applyAction(beforeVictory, {
    type: 'damageRegionalBoss',
    amount: 180,
  });
  expect(victory.ok, victory.message).toBe(true);
  const liberated = victory.state;
  Object.assign(liberated.player, { x: WORKS_SITE.x, y: WORKS_SITE.y + 1.2 });
  await seed(page, liberated);
  await expect(page.locator('#context')).toContainText(
    'Inspect mountain works approach',
  );
  expect(await wardClosed()).toBe(false);
  await page.screenshot({ path: 'test-results/u013-works-liberated.png' });
  await page.keyboard.press('E');
  await expect(page.locator('#preview-age')).toBeEnabled();
  await expect(page.locator('#preview-age')).toContainText('Intake guardian');
});

test('persisted construction hides each nearby decorative sign without moving or completing the parcel', async ({
  page,
}) => {
  test.setTimeout(90_000);
  for (const sign of WAYFINDING_SIGNS) {
    const state = newGame();
    const property = {
      id: `saved-cottage-${sign.id}`,
      kind: 'cottage' as const,
      ...sign.point,
      condition: 71,
      construction: { workSeconds: 31.5 },
    };
    state.buildings.push(property);
    Object.assign(state.player, { x: sign.point.x, y: sign.point.y + 2.5 });
    const originalInventory = structuredClone(state.inventory);
    await seed(page, state);
    await expect
      .poll(async () => {
        const rendered = (await signState(page)).signs.find(
          (item: { id: string }) => item.id === sign.id,
        );
        return { post: rendered?.postVisible, panel: rendered?.panelVisible };
      })
      .toEqual({ post: false, panel: false });
    expect((await readState(page)).buildings).toEqual([property]);
    expect((await readState(page)).inventory).toEqual(originalInventory);
    if (sign.id === 'craft-fork')
      await page.screenshot({
        path: 'test-results/u013-sign-yields-to-property.png',
      });
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.reload();
    await expect(page.locator('#hud')).toBeVisible();
    await expect
      .poll(
        async () =>
          (await signState(page)).signs.find(
            (item: { id: string }) => item.id === sign.id,
          )?.postVisible,
      )
      .toBe(false);
    expect((await readState(page)).buildings).toEqual([property]);
    expect((await readState(page)).inventory).toEqual(originalInventory);
  }
});
