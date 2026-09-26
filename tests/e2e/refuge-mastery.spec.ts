import { expect, test } from '@playwright/test';
import {
  applyAction,
  newGame,
  parseSave,
  SAVE_KEY,
  type Action,
  type State,
} from '../../src/model';
import {
  ageEncounter,
  AI_SITES,
  ARENA,
  AUREN_SITE,
  REFUGE_SITES,
  WORKS_SITE,
} from '../../src/encounters';
import { aimAt, readState, walkTo } from './gameplay-helpers';

// Large prepared-boundary test, not an earned campaign. Seed once; after load,
// threshold crossing, selection, travel, death and retry all use player input.
function act(s: State, action: Action) {
  const result = applyAction(s, action);
  expect(result.ok, result.message).toBe(true);
  return result.state;
}
function preparedNarrowingRefuge() {
  let s = newGame();
  s.started = true;
  Object.assign(s.player, { x: 12, y: 31.7 });
  s = act(s, { type: 'damageRegionalBoss', amount: 180 });
  for (let i = 0; i < 3; i++) {
    Object.assign(s.player, WORKS_SITE);
    s = act(s, {
      type: 'enterEncounter',
      id: ageEncounter(s.campaign.age)!.id,
    });
    Object.assign(s.player, ARENA.boss);
    s = act(s, { type: 'damageEncounter', amount: 1000 });
    s = act(s, { type: 'continueLineage' });
  }
  for (const site of AI_SITES) {
    Object.assign(s.player, site);
    s = act(s, { type: 'secureAi', id: site.id });
  }
  Object.assign(s.player, AUREN_SITE);
  s = act(s, { type: 'meetAuren' });
  s = act(s, { type: 'ascend' });
  s = act(s, { type: 'enterPursuit' });
  Object.assign(s.player, ARENA.boss);
  s = act(s, { type: 'damageEncounter', amount: 1000 });
  for (const target of ['next', 'escape', 'forward', 'next'] as const) {
    Object.assign(
      s.player,
      target === 'escape'
        ? REFUGE_SITES.escape
        : target === 'forward'
          ? REFUGE_SITES.forward
          : REFUGE_SITES.portal,
    );
    s = act(s, { type: 'rift', target });
  }
  s.skills.magic = 59;
  s.mastery.selected = ['deep-well'];
  s.leftHand = 'ember';
  s.journey.encounter!.hp = 20;
  Object.assign(s.player, {
    x: ARENA.boss.x,
    y: ARENA.boss.y + 3,
    hp: 70,
    mana: 60,
    stamina: 40,
  });
  expect(parseSave(JSON.stringify(s))).toEqual(s);
  return s;
}

test('a real refuge hit earns a perk selectable before the final fight, retained by save and checkpoint retry', async ({
  page,
}) => {
  test.setTimeout(90000);
  const initial = preparedNarrowingRefuge();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(initial),
  });
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  await aimAt(page, initial.journey.encounter!);
  await page.mouse.down({ button: 'left' });
  await expect
    .poll(async () => (await readState(page)).journey.encounter)
    .toBeNull();
  await page.mouse.up({ button: 'left' });
  await page.keyboard.press('J');
  const cleared = await readState(page);
  expect(cleared.skills.magic).toBe(60);
  expect(cleared.xp).toBe(initial.xp + 23); // Human victory reward, no per-hit general XP.
  await expect(page.locator('#journal-mastery-magic')).toHaveText(
    'Choose perk',
  );
  await page.locator('#journal-mastery-magic').click();
  await expect(page.locator('#perk-winter-grip')).toBeEnabled();
  await page.locator('#perk-winter-grip').click();
  const chosen = await readState(page);
  expect(chosen.mastery.selected).toEqual(['deep-well', 'winter-grip']);
  expect(chosen.player).toEqual(cleared.player);
  expect(chosen.skills).toEqual(cleared.skills);
  await expect(page.locator('#perk-lasting-ward')).toBeDisabled();
  await expect(page.locator('#respec-mastery')).toBeDisabled();
  await page.keyboard.press('Escape');
  await page.locator('[data-command="save"]').click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await readState(page)).mastery).toEqual(chosen.mastery);
  await walkTo(page, REFUGE_SITES.portal, 0.8);
  await page.keyboard.press('E');
  await expect
    .poll(async () => (await readState(page)).journey.encounter?.id)
    .toBe('veyr-final');
  const entry = await readState(page);
  expect(entry.mastery).toEqual(chosen.mastery);
  // Let the real controller kill the character. No state injections after load.
  await expect(page.locator('#retry-checkpoint')).toBeVisible({
    timeout: 35000,
  });
  await page.locator('#retry-checkpoint').click();
  await page.keyboard.press('J');
  const retried = await readState(page);
  expect(retried.dead).toBe(false);
  expect(retried.mastery).toEqual(chosen.mastery);
  expect(retried.skills).toEqual(entry.skills);
  expect(retried.journey.wounds).toEqual(['veyr-first', 'veyr-second']);
  expect(retried.journey.encounter?.id).toBe('veyr-final');
  await expect(page.locator('#perk-readiness-combat')).toContainText(
    'clear this refuge',
  );
  expect(errors).toEqual([]);
});
