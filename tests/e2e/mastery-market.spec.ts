import { test, expect, type Page } from '@playwright/test';
import { newGame, SAVE_KEY, type State } from '../../src/model';
import { AUREN_SITE } from '../../src/encounters';
import { trader } from '../../src/world';
import { createEquipment } from '../../src/equipment';
import { equipmentBuyPrice, equipmentSalePrice } from '../../src/trading';
import { readState } from './gameplay-helpers';
import { readFileSync } from 'node:fs';

// Prepared eligible saves isolate menu, transaction and persistence contracts.
// Every change after loading is made through ordinary player controls.
async function seed(page: Page, s: State) {
  s.started = true;
  await page.goto('/');
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(s),
  });
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
}
async function noHorizontalOverflow(page: Page) {
  expect(
    await page
      .locator('.book-content')
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(2);
}

test('selects and refunds milestone perks, readies both hand spells, and preserves the build on reload', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1024, height: 768 });
  const s = newGame();
  s.skills.combat = 60;
  s.skills.magic = 60;
  s.skills.gathering = 19;
  s.xp = 360;
  s.player.hp = 67;
  s.player.mana = 20;
  Object.assign(s.player, { x: AUREN_SITE.x - 0.9, y: AUREN_SITE.y });
  await seed(page, s);
  await page.keyboard.press('J');
  await page.locator('#journal-mastery-combat').click();
  await expect(page.locator('#perk-duelist')).toBeDisabled();
  const before = await readState(page);
  await page.locator('#perk-steadfast').click();
  expect((await readState(page)).player.hp).toBe(before.player.hp);
  await expect(page.locator('#perk-measured-strikes')).toBeDisabled();
  await page.locator('#perk-duelist').click();
  await page.locator('#mastery-tab-gathering').click();
  await expect(page.locator('#perk-forest-lore')).toBeDisabled();
  await expect(page.locator('.mastery-summary')).toContainText(
    '1 XP to the 20-XP tier',
  );
  await page.locator('#mastery-tab-magic').click();
  await page.locator('#perk-conservation').click();
  await page.locator('#perk-winter-grip').click();
  await noHorizontalOverflow(page);
  await page.screenshot({ path: 'test-results/mastery-1024.png' });
  await page.locator('#mastery-magic').click();
  await page.locator('#spell-leftHand-ward').click();
  await page.locator('#spell-rightHand-rime').click();
  await expect(page.locator('.spell-list')).toContainText('20 mana');
  await expect(page.locator('.spell-list')).toContainText('6 active seconds');
  await noHorizontalOverflow(page);
  await page.screenshot({ path: 'test-results/spells-1024.png' });
  await page.locator('#magic-mastery').click();
  const refundBefore = await readState(page);
  await page.locator('#respec-mastery').click();
  const refunded = await readState(page);
  expect(refunded.mastery.selected).toEqual([]);
  expect(refunded.skills).toEqual(refundBefore.skills);
  expect(refunded.xp).toBe(refundBefore.xp);
  expect(refunded.player.hp).toBe(refundBefore.player.hp);
  expect(refunded.spellAssignments).toEqual({
    leftHand: 'ward',
    rightHand: 'rime',
  });
  await expect(page.locator('#respec-mastery')).toBeDisabled();
  await page.locator('#perk-deep-well').click();
  expect((await readState(page)).player.mana).toBe(refunded.player.mana);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  const loaded = await readState(page);
  expect(loaded.mastery.selected).toEqual(['deep-well']);
  expect(loaded.spellAssignments).toEqual(refunded.spellAssignments);
  await expect(page.locator('#left-name')).toHaveText('Ward spell');
  await expect(page.locator('#right-name')).toHaveText('Rime spell');
  expect(errors).toEqual([]);
});

test('quotes equipment, confirms exact purchases and UID sales, then retains the remaining pieces on reload', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 900, height: 700 });
  const s = newGame();
  s.inventory.coin = 1000;
  s.skills.trade = 20;
  s.mastery.selected = ['fair-seller'];
  Object.assign(s.player, { x: trader.x - 0.9, y: trader.y });
  const heirloom = createEquipment(s, 'iron-sword');
  heirloom.quality = 'Fine';
  heirloom.condition = 73;
  s.equipmentSlots.rightHand = heirloom.uid;
  const purchase = equipmentBuyPrice(s, 'iron-sword'),
    sale = equipmentSalePrice(s, heirloom);
  await seed(page, s);
  await page.keyboard.press('E');
  await page.locator('#open-equipment-market').click();
  const swordOffer = page
    .locator('.equipment-offer')
    .filter({ has: page.locator('#market-offer-iron-sword') });
  const spearOffer = page
    .locator('.equipment-offer')
    .filter({ has: page.locator('#market-offer-iron-spear') });
  const armorOffer = page
    .locator('.equipment-offer')
    .filter({ has: page.locator('#market-offer-leather-armor') });
  await expect(swordOffer).toContainText(/Stamina cost\s*12/);
  await expect(swordOffer).toContainText(/Reach\s*1.5 tiles/);
  await expect(swordOffer).toContainText('Piece damage change');
  await expect(spearOffer).toContainText(/Stamina cost\s*16/);
  await expect(spearOffer).toContainText(/Reach\s*2.2 tiles/);
  await expect(armorOffer).toContainText('Piece armor');
  await page.locator('#equipment-search').fill('absent');
  await expect(page.locator('.empty-state')).toContainText(
    'No matching equipment',
  );
  await expect(page.locator('#equipment-search')).toBeFocused();
  await page.locator('#equipment-search').fill('iron sword');
  await expect(page.locator('#market-offer-iron-sword')).toContainText(
    `${purchase} coin`,
  );
  await noHorizontalOverflow(page);
  await page.screenshot({ path: 'test-results/equipment-market-900.png' });
  await page.locator('#market-offer-iron-sword').click();
  await expect(page.locator('.transaction-quote')).toContainText(
    `Pay ${purchase} coin`,
  );
  await expect(page.locator('.equipment-preview')).toContainText(
    /Recovery\s*0.45s/,
  );
  await page.locator('#cancel-equipment').click();
  expect((await readState(page)).inventory.coin).toBe(1000);
  await expect(page.locator('#market-offer-iron-sword')).toBeFocused();
  for (const cancel of ['escape', 'backdrop']) {
    await page.locator('#market-offer-iron-sword').click();
    if (cancel === 'escape') await page.keyboard.press('Escape');
    else
      await page.locator('.modal-backdrop').click({ position: { x: 2, y: 2 } });
    await expect(page.locator('#market-offer-iron-sword')).toBeFocused();
    expect((await readState(page)).inventory.coin).toBe(1000);
  }
  await page.locator('#market-offer-iron-sword').click();
  await page.locator('#confirm-equipment').click();
  const bought = await readState(page),
    fresh = bought.equipment.find(
      (e) => e.uid !== heirloom.uid && e.itemId === 'iron-sword',
    )!;
  expect(fresh).toMatchObject({ quality: 'Basic', condition: 100 });
  expect(bought.inventory.coin).toBe(1000 - purchase);
  expect(bought.equipmentSlots.rightHand).toBe(heirloom.uid);
  await page.locator('#market-mode-sell').click();
  await expect(page.locator(`#market-offer-${heirloom.uid}`)).toContainText(
    `${sale} coin`,
  );
  await page.locator(`#market-offer-${heirloom.uid}`).click();
  await expect(page.locator('.mechanics-warning')).toContainText('equipped');
  await expect(page.locator('.transaction-quote')).toContainText(
    `Receive ${sale} coin`,
  );
  await page.locator('#confirm-equipment').click();
  const sold = await readState(page);
  expect(sold.equipmentSlots.rightHand).toBeUndefined();
  expect(sold.equipment.some((e) => e.uid === fresh.uid)).toBe(true);
  expect(sold.equipment.some((e) => e.uid === heirloom.uid)).toBe(false);
  expect(sold.inventory.coin).toBe(1000 - purchase + sale);
  expect(sold.skills.trade).toBe(22);
  await expect(page.locator(`#market-offer-${heirloom.uid}`)).toBeDisabled();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await readState(page)).equipment).toEqual(sold.equipment);
  expect(errors).toEqual([]);
});

test('teaches locked spells and location-limited respec without accepting accidental purchases', async ({
  page,
}) => {
  const s = newGame();
  s.skills.combat = 20;
  s.mastery.selected = ['steadfast'];
  await seed(page, s);
  await page.keyboard.press('J');
  await page.locator('#journal-mastery-combat').click();
  await expect(page.locator('#respec-mastery')).toBeDisabled();
  await expect(page.locator('#respec-reason')).toContainText(
    'Approach the legacy stone',
  );
  await page.locator('#mastery-magic').click();
  await expect(page.locator('#spell-leftHand-ward')).toBeDisabled();
  await expect(page.locator('#spell-rightHand-rime')).toBeDisabled();
  await expect(page.locator('.spell-list')).toContainText(
    '40 magic XP required',
  );
  expect((await readState(page)).mastery.selected).toEqual(['steadfast']);
});

test('keeps an overflowing equipment list at the selected piece across cancel and sale', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  const s = newGame();
  Object.assign(s.player, { x: trader.x - 0.9, y: trader.y });
  for (let i = 0; i < 40; i++) createEquipment(s, 'stone-knife');
  const piece = s.equipment[22],
    next = s.equipment[23];
  await seed(page, s);
  await page.keyboard.press('E');
  await page.locator('#open-equipment-market').click();
  await page.locator('#market-mode-sell').click();
  const row = page.locator(`#market-offer-${piece.uid}`);
  await row.scrollIntoViewIfNeeded();
  const top = await page
    .locator('.book-content')
    .evaluate((el) => el.scrollTop);
  expect(top).toBeGreaterThan(200);
  await row.click();
  await page.locator('#cancel-equipment').click();
  await expect(row).toBeFocused();
  expect(
    await page.locator('.book-content').evaluate((el) => el.scrollTop),
  ).toBeCloseTo(top, 0);
  await row.click();
  await page.locator('#confirm-equipment').click();
  await expect(page.locator(`#market-offer-${next.uid}`)).toBeFocused();
  expect(
    await page.locator('.book-content').evaluate((el) => el.scrollTop),
  ).toBeCloseTo(top, 0);
  expect(
    (await readState(page)).equipment.some((e) => e.uid === piece.uid),
  ).toBe(false);
});

test('migrates an actual version-9 expanded-world save without relocating it or changing its source bytes', async ({
  page,
}) => {
  const raw = readFileSync(
    new URL('../fixtures/save-v9.json', import.meta.url),
    'utf8',
  );
  const prior = JSON.parse(raw);
  await page.goto('/');
  await page.evaluate(
    (raw) => localStorage.setItem('ascension.save.v9', raw),
    raw,
  );
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  const restored = await readState(page);
  expect(restored.version).toBe(11);
  expect(restored.worldRevision).toBe(2);
  expect(restored.player.x).toBe(prior.player.x);
  expect(restored.player.y).toBe(prior.player.y);
  expect(restored.skills).toEqual(prior.skills);
  expect(restored.mastery.selected).toEqual([]);
  expect(restored.spellAssignments).toEqual({
    leftHand: 'ember',
    rightHand: 'ember',
  });
  expect(
    await page.evaluate(() => localStorage.getItem('ascension.save.v9')),
  ).toBe(raw);
  expect(
    await page.evaluate(() =>
      localStorage.getItem('ascension.save.v9.backup.construction-v11'),
    ),
  ).toBe(raw);
  await page.keyboard.press('J');
  await page.locator('#journal-magic').click();
  await expect(page.locator('#spell-leftHand-rime')).toBeEnabled();
});
