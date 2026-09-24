import { test, expect, type Page } from '@playwright/test';
import { newGame, SAVE_KEY, type State } from '../../src/model';
import { aimHand, handClick, handDown } from './controls-helpers';

async function state(page: Page): Promise<State> {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    return structuredClone(game.scene.getScene('world').store.state);
  });
}

test.beforeEach(async ({ page }) => {
  const initial = newGame();
  initial.started = true;
  initial.inventory.wood = 30;
  initial.inventory.stone = 30;
  initial.inventory.grain = 5;
  await page.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(initial),
  });
  await page.goto('/');
  await expect(page.locator('#hud')).toBeVisible();
});

test('WASD moves along screen axes and D no longer uses a hand', async ({
  page,
}) => {
  for (const [key, axis, sign] of [
    ['w', 'y', -1],
    ['s', 'y', 1],
    ['a', 'x', -1],
    ['d', 'x', 1],
  ] as const) {
    const before = await state(page);
    await page.keyboard.down(key);
    await expect
      .poll(
        async () => {
          const moving = await state(page);
          const dx = moving.player.x - before.player.x;
          const dy = moving.player.y - before.player.y;
          return (axis === 'x' ? (dx - dy) * 40 : (dx + dy) * 20) * sign;
        },
        { intervals: [50] },
      )
      .toBeGreaterThan(10);
    await page.keyboard.up(key);
    const after = await state(page);
    const dx = after.player.x - before.player.x;
    const dy = after.player.y - before.player.y;
    expect(
      (axis === 'x' ? (dx - dy) * 40 : (dx + dy) * 20) * sign,
    ).toBeGreaterThan(10);
    expect(after.equipment).toEqual(before.equipment);
    expect(after.player.mana).toBe(before.player.mana);
  }
  await page.keyboard.press('I');
  await expect(page.getByRole('dialog')).toBeVisible();
  const paused = await state(page);
  await page.keyboard.press('w');
  expect((await state(page)).player).toEqual(paused.player);
});

test('mouse aims both hands and HUD clicks do not attack', async ({ page }) => {
  const initial = await state(page);
  await page.locator('[data-command="right"]').click();
  expect((await state(page)).skills.magic).toBe(initial.skills.magic);
  await aimHand(page, { x: -1, y: -0.3 });
  await page.mouse.click(720, 25);
  expect((await state(page)).skills.magic).toBe(initial.skills.magic);
  // Aim again because clicking outside the canvas must not become an attack.
  await aimHand(page, { x: -1, y: -0.3 });
  await page.mouse.down({ button: 'right' });
  await expect
    .poll(async () => (await state(page)).player.mana)
    .toBeLessThan(initial.player.mana - 10);
  await page.mouse.up({ button: 'right' });
  expect((await state(page)).skills.magic).toBe(initial.skills.magic);
  const facing = await page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    return game.scene.getScene('world').facing;
  });
  expect(facing.x).toBeLessThan(0);
  expect(facing.y).toBeLessThan(0);
  await page.locator('[data-command="left"]').click();
  await expect
    .poll(async () =>
      page.evaluate(async () => {
        const entry = (
          document.querySelector(
            'script[src*="/src/main.ts"]',
          ) as HTMLScriptElement
        ).src;
        const { game } = await import(/* @vite-ignore */ entry);
        return game.scene.getScene('world').cooldown;
      }),
    )
    .toBe(0);
  const beforeLeft = await state(page);
  await handClick(page, 'left');
  await expect
    .poll(async () => (await state(page)).player.mana)
    .toBeLessThan(beforeLeft.player.mana - 10);
  expect((await state(page)).skills.magic).toBe(beforeLeft.skills.magic);
});

test('opening a menu or leaving the canvas releases held hand actions', async ({
  page,
}) => {
  await handDown(page, 'right');
  await expect
    .poll(async () => (await state(page)).equipment[0].condition)
    .toBeLessThan(100);
  await page.keyboard.press('I');
  const paused = await state(page);
  await page.mouse.up({ button: 'right' });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(700);
  expect((await state(page)).equipment).toEqual(paused.equipment);
  await handDown(page, 'right');
  await page.waitForTimeout(100);
  await page.mouse.move(720, 25);
  const outside = await state(page);
  await page.waitForTimeout(700);
  expect((await state(page)).equipment).toEqual(outside.equipment);
  await page.mouse.up({ button: 'right' });
});

test('building uses left-click to place and right-click to cancel without combat', async ({
  page,
}) => {
  await page.keyboard.press('B');
  await page.locator('[data-build=field]').click();
  const before = await state(page);
  await handClick(page, 'right');
  await page.waitForTimeout(100);
  expect((await state(page)).buildings).toEqual(before.buildings);
  expect((await state(page)).equipment).toEqual(before.equipment);
  await page.keyboard.press('B');
  await page.locator('[data-build=field]').click();
  // Ground two tiles down the clear village lane.
  const point = await page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    const camera = scene.cameras.main;
    const p = camera.matrix.transformPoint(
      -160 - camera.scrollX,
      480 - camera.scrollY,
    );
    const rect = game.canvas.getBoundingClientRect();
    return { x: rect.left + p.x, y: rect.top + p.y };
  });
  await page.mouse.click(point.x, point.y);
  await expect.poll(async () => (await state(page)).buildings.length).toBe(1);
  expect((await state(page)).skills.magic).toBe(before.skills.magic);
  expect((await state(page)).equipment).toEqual(before.equipment);
});
