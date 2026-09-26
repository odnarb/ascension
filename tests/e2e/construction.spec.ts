import { expect, test, type Page } from '@playwright/test';
import { newGame, SAVE_KEY, type State } from '../../src/model';

async function state(page: Page): Promise<State> {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    return structuredClone(game.scene.getScene('world').store.state);
  });
}

async function jumpRemaining(page: Page): Promise<number> {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    return game.scene.getScene('world').jumpTime;
  });
}

test('field construction persists work but requires explicit resume after interruption and reload', async ({
  page,
}) => {
  test.setTimeout(75_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const s = newGame();
  s.started = true;
  s.player.x = 23;
  s.player.y = 31.5;
  s.inventory.wood = 4;
  s.inventory.grain = 2;
  await page.goto('/');
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(s),
  });
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  await page.keyboard.press('B');
  await page.locator('[data-build=field]').click();
  const site = await page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const camera = game.scene.getScene('world').cameras.main;
    const rect = game.canvas.getBoundingClientRect();
    const point = camera.matrix.transformPoint(
      (23 - 33) * 40 - camera.scrollX,
      (23 + 33) * 20 - camera.scrollY,
    );
    return { x: rect.left + point.x, y: rect.top + point.y };
  });
  await page.mouse.click(site.x, site.y);
  await expect(page.locator('#context')).toContainText('Begin field');
  expect((await state(page)).inventory.wood).toBe(0);
  expect((await state(page)).skills.building).toBe(0);
  await page.waitForTimeout(300);
  expect((await state(page)).buildings[0].construction?.workSeconds).toBe(0);
  await page.keyboard.press('E');
  await expect
    .poll(
      async () => (await state(page)).buildings[0].construction?.workSeconds,
    )
    .toBeGreaterThan(0.5);
  await page.screenshot({ path: 'test-results/construction-active-field.png' });
  await page.keyboard.press('I');
  const paused = (await state(page)).buildings[0].construction!.workSeconds;
  await page.waitForTimeout(500);
  expect((await state(page)).buildings[0].construction!.workSeconds).toBe(
    paused,
  );
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  expect((await state(page)).buildings[0].construction!.workSeconds).toBe(
    paused,
  );
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#context')).toContainText('Resume field');
  await page.waitForTimeout(500);
  expect((await state(page)).buildings[0].construction!.workSeconds).toBe(
    paused,
  );
  await page.keyboard.press('E');
  await expect
    .poll(
      async () => (await state(page)).buildings[0].construction?.workSeconds,
    )
    .toBeGreaterThan(paused + 0.25);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  const unfocused = (await state(page)).buildings[0].construction!.workSeconds;
  await page.waitForTimeout(300);
  expect((await state(page)).buildings[0].construction!.workSeconds).toBe(
    unfocused,
  );
  await page.keyboard.press('E');
  await expect
    .poll(
      async () => (await state(page)).buildings[0].construction?.workSeconds,
    )
    .toBeGreaterThan(unfocused + 0.25);
  await page.keyboard.press('Space');
  await expect.poll(() => jumpRemaining(page)).toBeGreaterThan(0);
  const jumped = (await state(page)).buildings[0].construction!.workSeconds;
  // Jump time advances in capped simulation frames. Under browser load, 700ms
  // on the wall clock can pass before the character has actually landed.
  await expect.poll(() => jumpRemaining(page)).toBe(0);
  expect((await state(page)).buildings[0].construction!.workSeconds).toBe(
    jumped,
  );
  await page.keyboard.press('E');
  await expect
    .poll(
      async () => (await state(page)).buildings[0].construction?.workSeconds,
    )
    .toBeGreaterThan(jumped + 0.25);
  await page.keyboard.down('D');
  await page.waitForTimeout(100);
  await page.keyboard.up('D');
  const moved = (await state(page)).buildings[0].construction!.workSeconds;
  await page.waitForTimeout(400);
  expect((await state(page)).buildings[0].construction!.workSeconds).toBe(
    moved,
  );
  // Return to the original frontage: work allows two tiles, harvesting 1.7.
  await page.keyboard.down('A');
  await page.waitForTimeout(100);
  await page.keyboard.up('A');
  await page.keyboard.press('E');
  await expect
    .poll(async () => (await state(page)).buildings[0].construction, {
      timeout: 25_000,
    })
    .toBeUndefined();
  const completed = await state(page);
  expect(completed.skills.building).toBe(8);
  expect(
    completed.resources['harvest:field'] - completed.clock,
  ).toBeGreaterThan(23);
  await expect(page.locator('#context')).toContainText('Grain growing');
  await page.keyboard.press('E');
  expect((await state(page)).inventory.grain).toBe(0);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect
    .poll(async () => (await state(page)).clock, { timeout: 35_000 })
    .toBeGreaterThan(completed.resources['harvest:field']);
  await expect(page.locator('#context')).toContainText('Harvest grain');
  await page.keyboard.press('E');
  await expect.poll(async () => (await state(page)).inventory.grain).toBe(4);
  expect((await state(page)).buildings[0].construction).toBeUndefined();
  expect(errors).toEqual([]);
});

test('saved cottage and crop stages render from their actual persisted progress', async ({
  page,
}) => {
  await page.goto('/');
  for (const [workSeconds, remaining, cottageStage, fieldStage] of [
    [0, 25, 'foundation', 'soil'],
    [22.5, 16, 'frame', 'sprouts'],
    [45, 8, 'walls', 'green'],
    [67.5, 0, 'roof', 'ripe'],
  ] as const) {
    const s = newGame();
    s.started = true;
    s.player.x = 23;
    s.player.y = 31.5;
    s.buildings = [
      {
        id: 'cottage',
        kind: 'cottage',
        x: 23,
        y: 33,
        condition: 100,
        construction: { workSeconds },
      },
      { id: 'field', kind: 'field', x: 23, y: 36, condition: 100 },
    ];
    s.resources['harvest:field'] = remaining;
    await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
      key: SAVE_KEY,
      raw: JSON.stringify(s),
    });
    await page.reload();
    await expect(page.locator('#context')).toContainText(
      workSeconds === 0 ? 'Begin cottage' : 'Resume cottage',
    );
    const stages = await page.evaluate(async () => {
      const entry = (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src;
      const { game } = await import(/* @vite-ignore */ entry);
      return [...game.scene.getScene('world').builtStages.entries()];
    });
    expect(stages).toEqual([
      ['cottage', cottageStage],
      ['field', fieldStage],
    ]);
    expect((await state(page)).buildings[0].construction?.workSeconds).toBe(
      workSeconds,
    );
    await page.screenshot({
      path: `test-results/construction-stage-${cottageStage}.png`,
    });
  }
});
