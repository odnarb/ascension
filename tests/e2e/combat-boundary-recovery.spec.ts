import { expect, test } from '@playwright/test';
import { newGame, parseSave, SAVE_KEY } from '../../src/model';
import { bossInArena } from '../../src/regional-boss';
import { fightWithEarnedGear } from './fresh-combat-helpers';
import { readState } from './gameplay-helpers';

// Large regression with an explicitly prepared wounded encounter. The fixture
// reproduces observed test-driver drift; after loading, only real controls move
// the player, engage the boss and earn victory. Runtime arena bounds stay intact.
test('the combat driver walks back from outside the regional clearing before fighting', async ({
  page,
}) => {
  test.setTimeout(60000);
  const initial = newGame();
  initial.started = true;
  initial.leftHand = 'ember';
  initial.skills.magic = 3;
  Object.assign(initial.player, { x: 14.12146, y: 30.00978, hp: 80 });
  initial.campaign.regionalBoss.hp = 40;
  expect(bossInArena(initial.player)).toBe(false);
  expect(parseSave(JSON.stringify(initial))).toEqual(initial);
  await page.goto('/');
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(initial),
  });
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect(bossInArena((await readState(page)).player)).toBe(false);
  const fight = fightWithEarnedGear(page, true, { magicOnly: true });
  await Promise.all([
    expect
      .poll(async () => bossInArena((await readState(page)).player), {
        timeout: 10000,
      })
      .toBe(true),
    fight,
  ]);
  const won = await readState(page);
  expect(won.dead).toBe(false);
  expect(won.campaign.regionalBoss.hp).toBe(0);
  expect(won.campaign.defeatedBosses).toEqual(['woodland-anchor']);
  expect(won.campaign.liberatedRegions).toEqual(['woodland-approach']);
  expect(won.campaign.veyrWeakening).toBe(1);
  expect(won.inventory.coin).toBe(initial.inventory.coin + 20);
  expect(won.skills.magic).toBe(initial.skills.magic + 2);
});
