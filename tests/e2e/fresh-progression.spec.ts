import { test, expect } from '@playwright/test';
import { boarHome, fixtures } from '../../src/world';
import { aimAt, readState, walkTo } from './gameplay-helpers';
import { fightWithEarnedGear } from './fresh-combat-helpers';
import { WORKS_SITE, WOODLAND_APPROACH } from '../../src/world';

// Large: a fresh character, no seeded inventory, XP, position, or victories.
// Evaluation reads state and collision; gathering/crafting/combat use player inputs.
test('fresh character earns Fine gear and defeats the regional boss and first guardian', async ({
  page,
}) => {
  test.setTimeout(600000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin your story' }).click();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await readState(page)).xp).toBe(0);
  expect((await readState(page)).inventory.coin).toBe(0);

  const gather = async (id: string, resource: 'wood' | 'stone') => {
    const fixture = fixtures.find((f) => f.id === id)!;
    await walkTo(page, fixture, 1.25);
    const before = (await readState(page)).inventory[resource];
    await page.keyboard.press('E');
    await expect
      .poll(async () => (await readState(page)).inventory[resource], {
        timeout: 12000,
      })
      .toBe(before + 3);
  };
  const handcraft = async (recipe: string) => {
    await page.keyboard.press('B');
    await page.locator('#handcraft').click();
    await page.locator(`[data-recipe="${recipe}"]`).click();
    await page.keyboard.press('Escape');
  };

  await test.step('gather and equip a first weapon', async () => {
    await gather('tree-28', 'wood');
    await handcraft('wooden-club');
    const club = (await readState(page)).equipment.find(
      (e) => e.itemId === 'wooden-club',
    )!;
    await page.keyboard.press('I');
    await page.locator(`[data-item="${club.uid}"]`).click();
    await page.locator('[data-equip-slot="rightHand"]').click();
    await page.keyboard.press('Escape');
    expect((await readState(page)).equipmentSlots.rightHand).toBe(club.uid);
  });
  await test.step('earn hides through a real hunt', async () => {
    await walkTo(page, boarHome, 2.5);
    const deadline = Date.now() + 25000;
    while (Date.now() < deadline) {
      const s = await readState(page);
      expect(s.dead).toBe(false);
      if (s.boars[0].hp <= 0) break;
      await aimAt(page, s.boars[0]);
      await page.mouse.down({ button: 'right' });
      await page.waitForTimeout(160);
      await page.mouse.up({ button: 'right' });
    }
    expect((await readState(page)).boars[0].hp).toBe(0);
    expect((await readState(page)).kills).toBe(1);
    const remains = (await readState(page)).boars[0];
    await walkTo(page, remains, 1.25);
    await page.keyboard.press('E');
    await expect
      .poll(async () => (await readState(page)).inventory.hide)
      .toBe(2);
  });
  await test.step('process earned materials into an axe', async () => {
    await walkTo(page, fixtures.find((f) => f.kind === 'tanningRack')!, 1.3);
    await page.keyboard.press('E');
    await page.locator('[data-recipe="hideStrips"]').click();
    await page.locator('[data-recipe="hideSheet"]').click();
    await page.keyboard.press('Escape');
    await handcraft('stone-axe');
    expect((await readState(page)).skills.crafting).toBe(10);
    const axe = (await readState(page)).equipment.find(
      (e) => e.itemId === 'stone-axe',
    )!;
    await page.keyboard.press('I');
    await page.locator(`[data-item="${axe.uid}"]`).click();
    await page.locator('[data-equip-slot="rightHand"]').click();
    await page.keyboard.press('Escape');
  });
  await test.step('earn the documented 20 crafting XP threshold and improve', async () => {
    await gather('tree-13', 'wood');
    await gather('rock-2', 'stone');
    await handcraft('stone-knife');
    await handcraft('stone-knife');
    expect((await readState(page)).skills.crafting).toBe(20);
    const axe = (await readState(page)).equipment.find(
      (e) => e.itemId === 'stone-axe',
    )!;
    await walkTo(page, fixtures.find((f) => f.kind === 'grindstone')!, 1.3);
    await page.keyboard.press('E');
    await page
      .locator(`[data-maintain="improve"][data-uid="${axe.uid}"]`)
      .click();
    await page.keyboard.press('Escape');
    expect(
      (await readState(page)).equipment.find((e) => e.uid === axe.uid)?.quality,
    ).toBe('Fine');
    const earned = await readState(page);
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.reload();
    await expect(page.locator('#hud')).toBeVisible();
    expect((await readState(page)).equipment).toEqual(earned.equipment);
    expect((await readState(page)).skills).toEqual(earned.skills);
    await page.screenshot({ path: 'test-results/fresh-progression.png' });
  });
  await test.step('win the regional encounter and first guardian with earned equipment', async () => {
    await walkTo(page, fixtures.find((f) => f.kind === 'camp')!, 1.25);
    await page.keyboard.press('E');
    await page.locator('[data-rest="day"]').click();
    await page.locator('[data-command="left"]').click();
    expect((await readState(page)).leftHand).toBe('ember');
    // Cross into the clearing: the interaction is also reachable from outside it.
    await walkTo(page, WOODLAND_APPROACH, 0.15);
    expect((await readState(page)).player.y).toBeGreaterThanOrEqual(29);
    await page.keyboard.press('E');
    await fightWithEarnedGear(page, true);
    expect((await readState(page)).campaign.defeatedBosses).toContain(
      'woodland-anchor',
    );
    await walkTo(page, WORKS_SITE);
    await page.keyboard.press('E');
    await page.locator('#preview-age').click();
    await page.locator('#challenge-age').click();
    await fightWithEarnedGear(page, false);
    await expect(page.locator('#continue-descendant')).toBeVisible();
    await page.locator('#continue-descendant').click();
    const descendant = await readState(page);
    expect(descendant.campaign.age).toBe('mechanization');
    // campaign-poc.md: two intervening generations, then the next playable heir.
    expect(descendant.generation).toBe(4);
    expect(descendant.skills.crafting).toBe(22);
    expect(
      descendant.equipment.some(
        (e) => e.itemId === 'stone-axe' && e.quality === 'Fine',
      ),
    ).toBe(true);
  });
  expect(errors).toEqual([]);
});
