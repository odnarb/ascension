import { tradeQuantity } from './trade-helpers';
import { test, expect } from '@playwright/test';
import {
  fixtures,
  trader,
  boarHome,
  WORKS_SITE,
  WOODLAND_APPROACH,
} from '../../src/world';
import { aimAt, readState, walkTo } from './gameplay-helpers';
import { fightWithEarnedGear } from './fresh-combat-helpers';

// Large: no seeded wealth, equipment, XP, position or victories.
// Observation can read precise state/geometry; all changes use player inputs.
test('fresh trader buys earned gear, learns Ward through hostile hits and carries the chosen build into the next life', async ({
  page,
}, testInfo) => {
  test.setTimeout(600000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin your story' }).click();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await readState(page)).inventory.coin).toBe(0);
  for (const id of ['tree-28', 'tree-13']) {
    await walkTo(page, fixtures.find((f) => f.id === id)!, 1.25);
    const before = (await readState(page)).inventory.wood;
    await page.keyboard.press('E');
    await expect
      .poll(async () => (await readState(page)).inventory.wood, {
        timeout: 12000,
      })
      .toBe(before + 3);
  }
  await walkTo(page, trader, 1.25);
  await page.keyboard.press('E');
  await tradeQuantity(page, 'wood');
  await tradeQuantity(page, 'wood');
  expect((await readState(page)).inventory.coin).toBe(8);
  await page.locator('#open-equipment-market').click();
  await page.locator('#market-offer-wooden-club').click();
  await page.locator('#confirm-equipment').click();
  const bought = await readState(page),
    club = bought.equipment.find((e) => e.itemId === 'wooden-club')!;
  expect(bought.inventory.coin).toBe(0);
  expect(bought.skills.crafting).toBe(0);
  expect(club).toMatchObject({ quality: 'Basic', condition: 100 });
  await page.locator('[data-page="inventory"]').click();
  await page.locator(`[data-item="${club.uid}"]`).click();
  await page.locator('[data-equip-slot="rightHand"]').click();
  await page.keyboard.press('Escape');
  await walkTo(page, boarHome, 2.5);
  const huntUntil = Date.now() + 30000;
  while (Date.now() < huntUntil) {
    const s = await readState(page);
    expect(s.dead).toBe(false);
    if (s.boars[0].hp <= 0) break;
    await aimAt(page, s.boars[0]);
    await page.mouse.down({ button: 'right' });
    await page.waitForTimeout(160);
    await page.mouse.up({ button: 'right' });
  }
  expect((await readState(page)).kills).toBe(1);
  await walkTo(page, fixtures.find((f) => f.kind === 'camp')!, 1.25);
  await page.keyboard.press('E');
  await page.locator('[data-rest="day"]').click();
  await page.locator('[data-command="left"]').click();
  await walkTo(page, WOODLAND_APPROACH, 0.15);
  await page.keyboard.press('E');
  await fightWithEarnedGear(page, true, { magicOnly: true });
  expect((await readState(page)).campaign.defeatedBosses).toContain(
    'woodland-anchor',
  );
  // Practice has now earned a combat choice; take a caster's stamina-saving option.
  await walkTo(page, WORKS_SITE);
  await page.keyboard.press('J');
  await page.locator('#journal-mastery-combat').click();
  await page.locator('#perk-measured-strikes').click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('E');
  await page.locator('#preview-age').click();
  await page.locator('#challenge-age').click();
  await fightWithEarnedGear(page, false, { magicOnly: true });
  await expect(page.locator('#continue-descendant')).toBeVisible();
  const victory = await readState(page);
  expect(victory.skills.magic).toBeGreaterThanOrEqual(20);
  await page.locator('#continue-descendant').click();
  await page.keyboard.press('J');
  await page.locator('#journal-mastery-magic').click();
  await page.locator('#perk-conservation').click();
  await page.locator('#mastery-magic').click();
  await page.locator('#spell-leftHand-ward').click();
  const final = await readState(page);
  expect(final.skills.crafting).toBe(0);
  expect(final.mastery.selected).toEqual(['measured-strikes', 'conservation']);
  expect(final.spellAssignments.leftHand).toBe('ward');
  expect(final.equipment.some((e) => e.uid === club.uid)).toBe(true);
  expect(final.generation).toBe(4);
  await testInfo.attach('earned-purchase-progression', {
    body: JSON.stringify(
      {
        clock: final.clock,
        skills: final.skills,
        xp: final.xp,
        coin: final.inventory.coin,
        hp: final.player.hp,
        mastery: final.mastery,
      },
      null,
      2,
    ),
    contentType: 'application/json',
  });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await readState(page)).mastery).toEqual(final.mastery);
  expect((await readState(page)).spellAssignments.leftHand).toBe('ward');
  expect(errors).toEqual([]);
});
