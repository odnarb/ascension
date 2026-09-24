import { expect, test, type Page } from '@playwright/test';
import { FIRST_REGIONAL_BOSS } from '../../src/campaign';
import { newGame, SAVE_KEY, type State } from '../../src/model';
import { bossInArena, type BossMotion } from '../../src/regional-boss';

// Large tests: seed a save, then use ordinary keyboard/menu/mouse controls.
// Browser evaluation below only observes the running encounter.
async function seed(page: Page, initial: State) {
  initial.started = true;
  await page.goto('/');
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(initial),
  });
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
}

async function encounter(page: Page): Promise<{
  state: State;
  motion: BossMotion;
  engaged: boolean;
  homeBlocked: boolean;
  point: { x: number; y: number };
}> {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    const boss = scene.store.state.campaign.regionalBoss;
    const camera = scene.cameras.main;
    const screen = camera.matrix.transformPoint(
      (boss.x - boss.y) * 40 - camera.scrollX,
      (boss.x + boss.y) * 20 - 24 - camera.scrollY,
    );
    const rect = game.canvas.getBoundingClientRect();
    return {
      state: structuredClone(scene.store.state),
      motion: structuredClone(scene.bossMotion),
      engaged: scene.bossEngaged,
      homeBlocked: scene.blockedAt(
        scene.bossMotion.home.x,
        scene.bossMotion.home.y,
      ),
      point: { x: rect.left + screen.x, y: rect.top + screen.y },
    };
  });
}

test('a grandfathered cottage leaves a safe boss home after save, reload and disengagement', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const initial = newGame('human', 'Established Family');
  initial.player.x = 12;
  initial.player.y = 30.2;
  initial.buildings.push({
    id: 'cottage',
    kind: 'cottage',
    ...FIRST_REGIONAL_BOSS.home,
    condition: 100,
  });
  await seed(page, initial);
  const relocated = await encounter(page);
  expect(relocated.motion.home).not.toEqual(FIRST_REGIONAL_BOSS.home);
  expect(relocated.homeBlocked).toBe(false);
  await page.keyboard.press('E');
  await expect
    .poll(async () => {
      const { motion } = await encounter(page);
      return Math.hypot(motion.x - motion.home.x, motion.y - motion.home.y);
    })
    .toBeGreaterThan(0.15);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Save game', exact: true }).click();
  const saved = await encounter(page);
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  const restored = await encounter(page);
  expect(restored.motion.home).toEqual(relocated.motion.home);
  expect(restored.homeBlocked).toBe(false);
  expect(restored.state.campaign.regionalBoss).toEqual(
    saved.state.campaign.regionalBoss,
  );
  expect(restored.state.buildings).toEqual(initial.buildings);

  await page.keyboard.press('E');
  await page.keyboard.down('w');
  try {
    await expect
      .poll(async () => bossInArena((await encounter(page)).state.player))
      .toBe(false);
  } finally {
    await page.keyboard.up('w');
  }
  await expect
    .poll(
      async () => {
        const { motion } = await encounter(page);
        return (
          motion.phase === 'idle' &&
          Math.hypot(motion.x - motion.home.x, motion.y - motion.home.y) < 0.001
        );
      },
      { timeout: 7000 },
    )
    .toBe(true);
  expect((await encounter(page)).state.buildings).toEqual(initial.buildings);
  expect(errors).toEqual([]);
});

test('menus pause a wounded boss and reload preserves health without resuming a windup', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const initial = newGame('elf', 'Returning Keeper');
  initial.player.x = 12;
  initial.player.y = 30.2;
  initial.leftHand = 'ember';
  delete initial.equipmentSlots.leftHand;
  await seed(page, initial);
  await page.keyboard.press('E');
  const { point } = await encounter(page);
  await page.mouse.click(point.x, point.y, { button: 'left' });
  await expect
    .poll(async () => (await encounter(page)).state.campaign.regionalBoss.hp)
    .toBeLessThan(FIRST_REGIONAL_BOSS.maxHp);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeVisible();
  const paused = await encounter(page);
  // Longer than either windup: a paused encounter must not advance into an attack.
  await page.waitForTimeout(900);
  const stillPaused = await encounter(page);
  expect(stillPaused.motion).toEqual(paused.motion);
  expect(stillPaused.state.player.hp).toBe(paused.state.player.hp);
  expect(stillPaused.state.clock).toBe(paused.state.clock);
  await page.getByRole('button', { name: 'Save game', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  const restored = await encounter(page);
  expect(restored.state.campaign).toEqual(paused.state.campaign);
  expect(restored.state.player.hp).toBe(paused.state.player.hp);
  expect(restored.motion.phase).toBe('idle');
  expect(restored.engaged).toBe(false);
  await page.waitForTimeout(900);
  expect((await encounter(page)).state.player.hp).toBe(paused.state.player.hp);
  await page.keyboard.press('E');
  await expect.poll(async () => (await encounter(page)).engaged).toBe(true);
  expect(errors).toEqual([]);
});
