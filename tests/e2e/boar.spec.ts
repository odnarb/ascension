import { test, expect, type Page } from '@playwright/test';
import { newGame, SAVE_KEY } from '../../src/model';
import { boarHome, distance } from '../../src/world';

async function start(page: Page, player: { x: number; y: number }) {
  const state = newGame();
  state.started = true;
  Object.assign(state.player, player);
  await page.addInitScript(
    ({ key, value }) => localStorage.setItem(key, value),
    { key: SAVE_KEY, value: JSON.stringify(state) },
  );
  await page.goto('/');
  await expect(page.locator('#hud')).toBeVisible();
}

async function snapshot(page: Page) {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    return {
      boars: [{ ...scene.store.state.boars[0] }],
      player: { ...scene.store.state.player },
      mood: scene.boars.get('boar').mood as string,
      blocked: scene.blockedAt(
        scene.boars.get('boar').pos.x,
        scene.boars.get('boar').pos.y,
      ) as boolean,
    };
  });
}

test('boar wanders near home and pauses with the menu', async ({ page }) => {
  await start(page, { x: 10, y: 12 });
  await expect
    .poll(async () => distance((await snapshot(page)).boars[0], boarHome))
    .toBeGreaterThan(0.25);
  const wandering = await snapshot(page);
  expect(wandering.mood).toBe('idle');
  expect(wandering.blocked).toBe(false);
  expect(distance(wandering.boars[0], boarHome)).toBeLessThan(1.5);
  await page.keyboard.press('Escape');
  const paused = await snapshot(page);
  await page.waitForTimeout(700);
  expect((await snapshot(page)).boars[0]).toEqual(paused.boars[0]);
});

test('boar approaches, warns, attacks and returns when the player leaves', async ({
  page,
}) => {
  await start(page, { x: 37, y: 27 });
  await expect.poll(async () => (await snapshot(page)).mood).toBe('chase');
  await expect
    .poll(async () => {
      const state = await snapshot(page);
      return distance(state.boars[0], state.player);
    })
    .toBeLessThan(1.2);
  await expect
    .poll(async () => (await snapshot(page)).player.hp)
    .toBeLessThan(100);
  expect((await snapshot(page)).blocked).toBe(false);
  await page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    Object.assign(game.scene.getScene('world').store.state.player, {
      x: 39.8,
      y: 27,
    });
  });
  // Keep following beyond the old 3.5-tile home limit.
  await expect
    .poll(async () => distance((await snapshot(page)).boars[0], boarHome), {
      timeout: 8000,
    })
    .toBeGreaterThan(3.5);
  expect((await snapshot(page)).mood).toBe('chase');
  await page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    // Move only the player; leave the current AI state intact.
    Object.assign(game.scene.getScene('world').store.state.player, {
      x: 30,
      y: 19,
    });
  });
  const hp = (await snapshot(page)).player.hp;
  await expect.poll(async () => (await snapshot(page)).mood).toBe('return');
  await expect
    .poll(async () => distance((await snapshot(page)).boars[0], boarHome))
    .toBeLessThan(0.25);
  expect((await snapshot(page)).player.hp).toBe(hp);
});

test('boar detours around trees and respects a player cottage', async ({
  page,
}) => {
  await start(page, { x: 35, y: 24.5 });
  // Follow the quarry-side edge of the new habitat without crossing scenery.
  await expect
    .poll(async () => distance((await snapshot(page)).boars[0], boarHome))
    .toBeGreaterThan(0.8);
  for (let i = 0; i < 8; i++) {
    const state = await snapshot(page);
    expect(state.blocked).toBe(false);
    expect(distance(state.boars[0], boarHome)).toBeLessThanOrEqual(5);
    await page.waitForTimeout(100);
  }
  await page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    scene.store.state.buildings.push({
      id: 'safe-cottage',
      kind: 'cottage',
      x: 37,
      y: 27,
      condition: 100,
    });
    Object.assign(scene.store.state.player, { x: 37, y: 27 });
  });
  await expect.poll(async () => (await snapshot(page)).mood).not.toBe('chase');
  const hp = (await snapshot(page)).player.hp;
  await page.waitForTimeout(1000);
  const sheltered = await snapshot(page);
  expect(distance(sheltered.boars[0], sheltered.player)).toBeGreaterThanOrEqual(
    2,
  );
  expect(sheltered.player.hp).toBe(hp);
});
