import { test, expect, type Page } from '@playwright/test';
import { newGame, SAVE_KEY, applyAction, type State } from '../../src/model';
import { WORKS_SITE } from '../../src/encounters';
import { activeEquipment } from '../../src/equipment';
import { aimAt, readState } from './gameplay-helpers';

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

test('guard consumes stamina, menus pause it, and released inputs do not keep guarding', async ({
  page,
}) => {
  await seed(page, newGame());
  const player = (await readState(page)).player;
  await aimAt(page, { x: player.x + 1, y: player.y });
  await page.mouse.down({ button: 'left' });
  await expect
    .poll(async () => (await readState(page)).player.stamina)
    .toBeLessThan(96);
  await page.keyboard.press('I');
  await page.mouse.up({ button: 'left' });
  const paused = await readState(page);
  await page.waitForTimeout(600);
  expect((await readState(page)).player.stamina).toBe(paused.player.stamina);
  await page.keyboard.press('Escape');
  await expect
    .poll(async () => (await readState(page)).player.stamina)
    .toBeGreaterThan(paused.player.stamina);
});

test('Ember practice requires a hostile hit and survives saving', async ({
  page,
}) => {
  const s = newGame();
  Object.assign(s.player, { x: 36.8, y: 27 });
  s.leftHand = 'ember';
  await seed(page, s);
  const target = (await readState(page)).boars[0];
  await aimAt(page, target);
  await page.mouse.down({ button: 'left' });
  await expect
    .poll(async () => (await readState(page)).skills.magic)
    .toBeGreaterThan(0);
  await page.mouse.up({ button: 'left' });
  await page.keyboard.press('I');
  const earned = await readState(page);
  expect(earned.boars[0].hp).toBeLessThan(50);
  expect(earned.boars[0].hp).toBeGreaterThan(0);
  expect(earned.xp).toBe(0);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await readState(page)).skills.magic).toBe(earned.skills.magic);
  expect((await readState(page)).xp).toBe(earned.xp);
});

test('campaign attacks explain insufficient mana without spending resources or granting practice', async ({
  page,
}) => {
  let s = newGame();
  s.campaign.defeatedBosses = ['woodland-anchor'];
  s.campaign.liberatedRegions = ['woodland-approach'];
  s.campaign.veyrWeakening = 1;
  s.campaign.regionalBoss.hp = 0;
  Object.assign(s.player, WORKS_SITE);
  const entered = applyAction(s, {
    type: 'enterEncounter',
    id: 'intake-guardian',
  });
  expect(entered.ok).toBe(true);
  s = entered.state;
  s.player.mana = 0;
  s.leftHand = 'ember';
  await seed(page, s);
  await aimAt(page, s.journey.encounter!);
  await page.mouse.down({ button: 'left' });
  await expect(page.locator('#toast')).toContainText(/mana/i);
  await page.mouse.up({ button: 'left' });
  expect((await readState(page)).skills.magic).toBe(0);
  expect((await readState(page)).player.mana).toBeLessThan(15);
});

test('solid cover blocks Ember damage and practice while the committed cast spends mana', async ({
  page,
}) => {
  const s = newGame();
  // The existing tree at (32,26) stands between the player and ordinary boar.
  Object.assign(s.player, { x: 31, y: 26 });
  Object.assign(s.boars[0], { x: 33, y: 26 });
  s.leftHand = 'ember';
  await seed(page, s);
  await aimAt(page, s.boars[0]);
  await page.mouse.down({ button: 'left' });
  await expect
    .poll(async () => (await readState(page)).player.mana)
    .toBeLessThan(50);
  await page.mouse.up({ button: 'left' });
  await page.keyboard.press('I');
  const blocked = await readState(page);
  expect(blocked.boars[0].hp).toBe(50);
  expect(blocked.skills.magic).toBe(0);
  expect(blocked.xp).toBe(0);
  await expect(page.locator('#toast')).toContainText(/blocked/i);
});

test('solid cover blocks a committed melee swing without granting a hit', async ({
  page,
}) => {
  const s = newGame();
  // Club reach includes the far side of the cover; rough stone is now shorter.
  activeEquipment(s, 'rightHand')!.itemId = 'wooden-club';
  Object.assign(s.player, { x: 31.5, y: 26 });
  Object.assign(s.boars[0], { x: 32.5, y: 26 });
  await seed(page, s);
  await aimAt(page, s.boars[0]);
  await page.mouse.down({ button: 'right' });
  await expect
    .poll(async () => (await readState(page)).player.stamina)
    .toBeLessThan(95);
  await page.mouse.up({ button: 'right' });
  await page.keyboard.press('I');
  const blocked = await readState(page);
  expect(blocked.boars[0].hp).toBe(50);
  expect(blocked.kills).toBe(0);
  expect(blocked.xp).toBe(0);
  await expect(page.locator('#toast')).toContainText(/blocked/i);
});

test('guardian warning remains visible at a small viewport before its impact', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  let s = newGame();
  s.campaign.defeatedBosses = ['woodland-anchor'];
  s.campaign.liberatedRegions = ['woodland-approach'];
  s.campaign.veyrWeakening = 1;
  s.campaign.regionalBoss.hp = 0;
  Object.assign(s.player, WORKS_SITE);
  const entered = applyAction(s, {
    type: 'enterEncounter',
    id: 'intake-guardian',
  });
  expect(entered.ok).toBe(true);
  s = entered.state;
  await seed(page, s);
  await expect
    .poll(async () =>
      page.evaluate(async () => {
        const entry = (
          document.querySelector(
            'script[src*="/src/main.ts"]',
          ) as HTMLScriptElement
        ).src;
        const { game } = await import(/* @vite-ignore */ entry);
        return game.scene.getScene('campaign').motion.phase;
      }),
    )
    .toBe('lineWarning');
  expect((await readState(page)).player.hp).toBe(s.player.hp);
  await page.screenshot({ path: 'test-results/guardian-warning-small.png' });
});
