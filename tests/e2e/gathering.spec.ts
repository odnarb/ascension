import { expect, test, type Page } from '@playwright/test';
import { newGame, SAVE_KEY, type State } from '../../src/model';
import { createEquipment } from '../../src/equipment';
import { fixtures, type Fixture } from '../../src/world';
import { readState } from './gameplay-helpers';

// Large: prepared equipment and positions isolate gathering behavior. Actual E,
// movement, jump and menu inputs earn rewards; this is not a fresh campaign run.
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

function prepared(fixture: Fixture) {
  const state = newGame();
  Object.assign(state.player, { x: fixture.x - 0.9, y: fixture.y });
  const tool = createEquipment(
    state,
    ['rock', 'iron'].includes(fixture.kind) ? 'stone-pickaxe' : 'stone-axe',
  );
  state.equipmentSlots.rightHand = tool.uid;
  state.rightHand = 'axe';
  return { state, toolId: tool.uid };
}

async function workView(page: Page, id: string) {
  return page.evaluate(async (id) => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    const image = scene.fixtureImages.get(id);
    return {
      zoom: scene.cameras.main.zoom,
      active: scene.activeGather
        ? {
            id: scene.activeGather.id,
            elapsed: scene.activeGather.elapsed,
            duration: scene.activeGather.duration,
          }
        : null,
      indicator: scene.gatherIndicator.visible,
      texture: image?.texture.key,
      depleted: image?.getData('depleted') === true,
      alpha: image?.alpha,
      visible: image?.visible,
      falling: !!scene.children.getByName('falling-' + id),
      fragmentAges: scene.gatherFeedback.fragments.map(
        (fragment: { age: number }) => fragment.age,
      ),
      effects: scene.children.list
        .filter(
          (child: { name: string }) =>
            child.name === 'gather-fragment' || child.name === 'falling-' + id,
        )
        .map(
          (child: {
            name: string;
            x: number;
            y: number;
            angle: number;
            alpha: number;
          }) => ({
            name: child.name,
            x: child.x,
            y: child.y,
            angle: child.angle,
            alpha: child.alpha,
          }),
        ),
    };
  }, id);
}

function gatheringResult(state: State, toolId: string) {
  return {
    inventory: state.inventory,
    xp: state.xp,
    gathering: state.skills.gathering,
    greatness: state.greatness,
    resources: state.resources,
    toolCondition: state.equipment.find((item) => item.uid === toolId)!
      .condition,
  };
}

test('movement, damage, jump, Escape, menus, blur and reload cancel unfinished gathering without rewards or tool wear', async ({
  page,
}) => {
  test.setTimeout(90_000);
  const tree = fixtures.find((fixture) => fixture.kind === 'tree')!;
  for (const interruption of [
    'movement',
    'damage',
    'jump',
    'escape',
    'dialog',
    'blur',
    'reload',
  ] as const) {
    const { state, toolId } = prepared(tree);
    const unchanged = gatheringResult(state, toolId);
    await seed(page, state);
    await page.keyboard.press('E');
    await expect
      .poll(async () => (await workView(page, tree.id)).active?.elapsed ?? 0)
      .toBeGreaterThan(0.25);
    expect((await workView(page, tree.id)).active?.id).toBe(tree.id);
    expect(gatheringResult(await readState(page), toolId)).toEqual(unchanged);
    if (interruption === 'movement') {
      await page.keyboard.down('A');
      await page.waitForTimeout(100);
      await page.keyboard.up('A');
    } else if (interruption === 'damage') {
      // A real reducer damage event, injected to isolate cancellation from enemy AI.
      const ok = await page.evaluate(async () => {
        const entry = (
          document.querySelector(
            'script[src*="/src/main.ts"]',
          ) as HTMLScriptElement
        ).src;
        const { game } = await import(/* @vite-ignore */ entry);
        return game.scene
          .getScene('world')
          .store.act({ type: 'damage', amount: 1 }).ok;
      });
      expect(ok).toBe(true);
      expect((await readState(page)).player.hp).toBeLessThan(state.player.hp);
    } else if (interruption === 'jump') await page.keyboard.press('Space');
    else if (interruption === 'escape') await page.keyboard.press('Escape');
    else if (interruption === 'dialog') {
      await page.keyboard.press('I');
      await expect(page.getByRole('dialog')).toBeVisible();
    } else if (interruption === 'blur') {
      await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    } else {
      await page.getByRole('button', { name: 'Save', exact: true }).click();
      await page.reload();
      await expect(page.locator('#hud')).toBeVisible();
    }
    await expect
      .poll(async () => (await workView(page, tree.id)).active, {
        message: interruption,
      })
      .toBeNull();
    expect((await workView(page, tree.id)).indicator, interruption).toBe(false);
    if (interruption === 'dialog') await page.keyboard.press('Escape');
    if (interruption === 'blur')
      await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await page.waitForTimeout(250);
    expect((await workView(page, tree.id)).active, interruption).toBeNull();
    expect((await workView(page, tree.id)).depleted, interruption).toBe(false);
    expect(
      gatheringResult(await readState(page), toolId),
      interruption,
    ).toEqual(unchanged);
  }
});

test('switching the gathering tool through the HUD cancels work instead of keeping its speed without its wear', async ({
  page,
}) => {
  const tree = fixtures.find((fixture) => fixture.kind === 'tree')!;
  const { state, toolId } = prepared(tree);
  const unchanged = gatheringResult(state, toolId);
  await seed(page, state);
  for (const startingMode of ['axe', 'ember'] as const) {
    expect((await readState(page)).rightHand).toBe(startingMode);
    await page.keyboard.press('E');
    await expect
      .poll(async () => (await workView(page, tree.id)).active?.elapsed ?? 0)
      .toBeGreaterThan(0.3);
    expect((await workView(page, tree.id)).active?.duration).toBeCloseTo(
      startingMode === 'axe' ? 5 / 1.35 : 5,
    );
    await page.locator('[data-command="right"]').click();
    await expect
      .poll(async () => (await workView(page, tree.id)).active)
      .toBeNull();
    expect((await workView(page, tree.id)).indicator).toBe(false);
    expect((await readState(page)).rightHand).toBe(
      startingMode === 'axe' ? 'ember' : 'axe',
    );
    expect(gatheringResult(await readState(page), toolId)).toEqual(unchanged);
  }
  // Both canceled attempts discarded progress. A fresh action with the axe
  // must finish normally and pay its single wear charge.
  await page.keyboard.press('E');
  await expect
    .poll(async () => (await workView(page, tree.id)).active?.id)
    .toBe(tree.id);
  expect((await workView(page, tree.id)).active?.duration).toBeCloseTo(
    5 / 1.35,
  );
  await expect
    .poll(
      async () => {
        const view = await workView(page, tree.id);
        return view.fragmentAges.some((age: number) => age > 0.13 && age < 0.3);
      },
      { intervals: [25, 25, 50] },
    )
    .toBe(true);
  expect((await workView(page, tree.id)).zoom).toBe(1);
  await page.screenshot({ path: 'test-results/t009-work-motion.png' });
  await expect
    .poll(async () => (await readState(page)).inventory.wood, {
      timeout: 15_000,
      intervals: [25, 50, 100],
    })
    .toBe(3);
  await expect
    .poll(
      async () => {
        const fall = (await workView(page, tree.id)).effects.find(
          (effect: { name: string }) => effect.name === 'falling-' + tree.id,
        );
        return fall
          ? Math.abs(fall.angle) > 10 && Math.abs(fall.angle) < 65
          : false;
      },
      { intervals: [25, 25, 50] },
    )
    .toBe(true);
  await page.screenshot({ path: 'test-results/t009-fall-motion.png' });
  const completed = await readState(page);
  expect(completed.skills.gathering).toBe(3);
  expect(
    completed.equipment.find((item) => item.uid === toolId)?.condition,
  ).toBe(99);
});

for (const kind of ['tree', 'rock', 'iron', 'berries', 'herbs'] as const) {
  test(`${kind} gathering completes once and its depleted appearance survives save and reload`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const fixture = fixtures.find((item) => item.kind === kind)!;
    const resource =
      kind === 'tree' ? 'wood' : kind === 'rock' ? 'stone' : kind;
    const { state, toolId } = prepared(fixture);
    await seed(page, state);
    const fullTexture = (await workView(page, fixture.id)).texture;
    await page.screenshot({ path: `test-results/t009-before-${kind}.png` });
    await page.keyboard.press('E');
    await expect
      .poll(async () => (await workView(page, fixture.id)).active?.id)
      .toBe(fixture.id);
    const duration =
      kind === 'tree'
        ? 5 / 1.35
        : ['rock', 'iron'].includes(kind)
          ? 7 / 1.35
          : 2;
    expect((await workView(page, fixture.id)).active?.duration).toBeCloseTo(
      duration,
    );
    expect((await readState(page)).inventory[resource]).toBe(
      state.inventory[resource],
    );
    if (kind === 'tree') {
      await expect
        .poll(
          async () => (await workView(page, fixture.id)).active?.elapsed ?? 0,
        )
        .toBeGreaterThan(0.3);
      const elapsed = (await workView(page, fixture.id)).active!.elapsed;
      await page.keyboard.press('E');
      expect(
        (await workView(page, fixture.id)).active!.elapsed,
      ).toBeGreaterThanOrEqual(elapsed);
    }
    await expect
      .poll(
        async () =>
          (await workView(page, fixture.id)).effects.filter(
            (effect: { name: string }) => effect.name === 'gather-fragment',
          ).length,
        { intervals: [50, 50, 100] },
      )
      .toBeGreaterThan(0);
    await page.screenshot({ path: `test-results/t009-working-${kind}.png` });
    await expect
      .poll(async () => (await readState(page)).inventory[resource], {
        timeout: 15_000,
        intervals: [50, 100, 100],
      })
      .toBe(state.inventory[resource] + 3);
    if (kind === 'tree') {
      expect((await workView(page, fixture.id)).falling).toBe(true);
      await page.keyboard.press('I');
      await expect(page.getByRole('dialog')).toBeVisible();
      const pausedEffects = (await workView(page, fixture.id)).effects;
      expect(
        pausedEffects.some(
          (effect: { name: string }) => effect.name === 'falling-' + fixture.id,
        ),
      ).toBe(true);
      await page.waitForTimeout(1000);
      expect((await workView(page, fixture.id)).effects).toEqual(pausedEffects);
      await page.keyboard.press('Escape');
      await page.screenshot({ path: 'test-results/t009-falling-tree.png' });
    }
    await expect
      .poll(async () => (await workView(page, fixture.id)).depleted)
      .toBe(true);
    const depleted = await workView(page, fixture.id);
    expect(depleted.texture).toBe('depleted-' + kind);
    expect(depleted.texture).not.toBe(fullTexture);
    expect(depleted.alpha).toBe(1);
    expect(depleted.visible).toBe(true);
    expect(depleted.active).toBeNull();
    expect(depleted.indicator).toBe(false);
    const completed = await readState(page);
    expect(completed.skills.gathering).toBe(3);
    expect(completed.xp).toBe(4);
    expect(completed.greatness).toBe(1);
    expect(
      completed.equipment.find((item) => item.uid === toolId)?.condition,
    ).toBe(['tree', 'rock', 'iron'].includes(kind) ? 99 : 100);
    expect(completed.resources[fixture.id]).toBeGreaterThan(completed.clock);
    const unchanged = gatheringResult(completed, toolId);
    await page.keyboard.press('E');
    await expect(page.locator('#toast')).toContainText('needs time to recover');
    expect((await workView(page, fixture.id)).active).toBeNull();
    expect(gatheringResult(await readState(page), toolId)).toEqual(unchanged);
    await expect
      .poll(async () => (await workView(page, fixture.id)).falling)
      .toBe(false);
    await page.screenshot({ path: `test-results/t009-depleted-${kind}.png` });
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.reload();
    await expect(page.locator('#hud')).toBeVisible();
    await expect
      .poll(async () => (await workView(page, fixture.id)).depleted)
      .toBe(true);
    expect((await workView(page, fixture.id)).texture).toBe('depleted-' + kind);
    expect((await workView(page, fixture.id)).active).toBeNull();
    expect((await workView(page, fixture.id)).falling).toBe(false);
    expect(gatheringResult(await readState(page), toolId)).toEqual(unchanged);
    expect(errors).toEqual([]);
  });
}

test('saved depleted resources recover their original appearance without replaying completion rewards', async ({
  page,
}) => {
  const targets = ['tree', 'rock', 'iron', 'berries', 'herbs'].map(
    (kind) => fixtures.find((fixture) => fixture.kind === kind)!,
  );
  const { state, toolId } = prepared(targets[0]);
  // Prepared near-expiry timers test rendering at a saved deadline; unit tests
  // separately prove each completed action starts the full 20-second timer.
  for (const fixture of targets) state.resources[fixture.id] = state.clock + 3;
  const unchanged = gatheringResult(state, toolId);
  await seed(page, state);
  for (const fixture of targets) {
    const view = await workView(page, fixture.id);
    expect(view.depleted).toBe(true);
    expect(view.texture).toBe('depleted-' + fixture.kind);
    expect(view.falling).toBe(false);
  }
  await expect
    .poll(async () => (await workView(page, targets[0].id)).depleted, {
      timeout: 10_000,
    })
    .toBe(false);
  for (const fixture of targets) {
    const view = await workView(page, fixture.id);
    expect(view.depleted).toBe(false);
    expect(view.texture).not.toBe('depleted-' + fixture.kind);
    expect(view.active).toBeNull();
    expect(view.falling).toBe(false);
  }
  expect(gatheringResult(await readState(page), toolId)).toEqual(unchanged);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  for (const fixture of targets)
    expect((await workView(page, fixture.id)).depleted).toBe(false);
  expect(gatheringResult(await readState(page), toolId)).toEqual(unchanged);
});
