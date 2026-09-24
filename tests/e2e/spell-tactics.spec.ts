import { expect, test } from '@playwright/test';
import { applyAction, newGame, parseSave, SAVE_KEY } from '../../src/model';
import { WORKS_SITE } from '../../src/encounters';
import { aimAt, readState } from './gameplay-helpers';

// Large prepared-fixture integration test: setup is explicit. Combat and menu
// actions use real inputs; evaluation only seeds before play and observes state.
test('Rime lands beyond Ember reach through the campaign scene and reducer, buying approach space', async ({
  page,
}) => {
  let initial = newGame();
  initial.started = true;
  initial.skills.magic = 40;
  initial.leftHand = 'ember';
  initial.spellAssignments.leftHand = 'rime';
  initial.campaign.defeatedBosses = ['woodland-anchor'];
  initial.campaign.liberatedRegions = ['woodland-approach'];
  initial.campaign.veyrWeakening = 1;
  initial.campaign.regionalBoss.hp = 0;
  Object.assign(initial.player, WORKS_SITE);
  initial = applyAction(initial, {
    type: 'enterEncounter',
    id: 'intake-guardian',
  }).state;
  initial.player.y = 17.8;
  expect(parseSave(JSON.stringify(initial))).toEqual(initial);
  await page.goto('/');
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(initial),
  });
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  const before = await readState(page);
  const target = before.journey.encounter!;
  const distance = Math.hypot(
    before.player.x - target.x,
    before.player.y - target.y,
  );
  expect(distance).toBeGreaterThan(3.6);
  expect(distance).toBeLessThan(5.5);
  await aimAt(page, target);
  await page.mouse.down({ button: 'left' });
  await expect
    .poll(async () => (await readState(page)).journey.encounter!.hp)
    .toBe(210);
  await page.mouse.up({ button: 'left' });
  await page.keyboard.press('I');
  const hit = await readState(page);
  expect(hit.skills.magic).toBe(41);
  expect(hit.player.mana).toBeLessThanOrEqual(before.player.mana - 17);
  expect(hit.combatEffects.encounterSlow).toBeGreaterThan(2);
  expect(hit.player.hp).toBe(before.player.hp);
  await expect(page.locator('#combat-effects')).toContainText(
    'Rime · Intake guardian',
  );
});
