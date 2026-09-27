import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import {
  SAVE_KEY,
  SAVE_VERSION,
  SAVE_BACKUP_SUFFIX,
  type State,
} from '../../src/model';

const raw = readFileSync(
  new URL('../fixtures/save-v5.json', import.meta.url),
  'utf8',
);
const source = JSON.parse(raw) as State;
const oldKey = 'ascension.save.v5';
const backupKey = `${oldKey}${SAVE_BACKUP_SUFFIX}`;

async function state(page: Page): Promise<State> {
  return page.evaluate(async () => {
    const { game } = await import(
      /* @vite-ignore */ (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src
    );
    return structuredClone(game.scene.getScene('world').store.state);
  });
}

test('frozen local v5 migrates once, then menu crafting and equipment persist through browser reloads', async ({
  page,
}) => {
  page.setDefaultTimeout(15000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.evaluate(({ key, text }) => localStorage.setItem(key, text), {
    key: oldKey,
    text: raw,
  });
  await page.reload();
  await expect(page.locator('#character-name')).toHaveText(source.name);
  await page.keyboard.press('I'); // Pause world time while examining the migration.
  await expect(page.locator('#item-grid')).toBeVisible();
  const migrated = await state(page);
  expect(migrated.equipment).toEqual(source.equipment);
  expect(migrated.equipmentSlots).toEqual(source.equipmentSlots);
  expect(migrated.inventory).toEqual(source.inventory);
  expect(migrated.children).toEqual(source.children);
  expect(migrated.resources).toEqual(source.resources);
  expect(migrated.boars[0]).toMatchObject({ hp: 0, looted: false });
  expect(migrated.storage.equipment).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.keyboard.press('B');
  await page.locator('#handcraft').click();
  await page.locator('[data-recipe="wooden-club"]').click();
  const crafted = await state(page);
  const club = crafted.equipment.find(
    (item) => item.uid === `equipment-${source.nextEquipmentId}`,
  )!;
  expect(club).toMatchObject({
    itemId: 'wooden-club',
    quality: 'Basic',
    condition: 100,
  });
  expect(crafted.inventory.wood).toBe(source.inventory.wood - 2);
  await page.locator('[data-page=inventory]').click();
  await page.locator(`[data-item="${club.uid}"]`).click();
  await page.locator('[data-equip-slot=rightHand]').click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  const saved = await state(page);
  for (let reload = 0; reload < 3; reload++) {
    await page.reload();
    await expect(page.locator('#character-name')).toHaveText(source.name);
    await page.keyboard.press('I');
    await expect(page.locator('#item-grid')).toBeVisible();
    const restored = await state(page);
    expect(restored.equipment).toEqual(saved.equipment);
    expect(restored.equipmentSlots).toEqual(saved.equipmentSlots);
    expect(restored.nextEquipmentId).toBe(saved.nextEquipmentId);
    expect(restored.inventory).toEqual(saved.inventory);
    expect(restored.skills).toEqual(saved.skills);
    expect(restored.xp).toBe(saved.xp);
    expect(restored.children).toEqual(saved.children);
    expect(restored.resources).toEqual(saved.resources);
    expect(restored.boars[0]).toMatchObject({ hp: 0, looted: false });
    expect(
      await page.evaluate((key) => localStorage.getItem(key), oldKey),
    ).toBe(raw);
    expect(
      await page.evaluate((key) => localStorage.getItem(key), backupKey),
    ).toBe(raw);
  }
  expect(errors).toEqual([]);
});

test('an unsupported newest browser save blocks older fallback and remains intact after Continue', async ({
  page,
}) => {
  page.setDefaultTimeout(15000);
  const future = JSON.stringify({
    version: SAVE_VERSION + 1,
    name: 'Future lineage',
  });
  await page.goto('/');
  await page.evaluate(
    ({ oldKey, raw, currentKey, future }) => {
      localStorage.setItem(oldKey, raw);
      localStorage.setItem(currentKey, future);
    },
    { oldKey, raw, currentKey: SAVE_KEY, future },
  );
  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Continue saved game' }),
  ).toBeEnabled();
  await page.getByRole('button', { name: 'Continue saved game' }).click();
  await expect(page.locator('#toast')).toContainText(
    'Unsupported save version',
  );
  await expect(page.locator('#begin')).toBeVisible();
  expect((await state(page)).started).toBe(false);
  expect(
    await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY),
  ).toBe(future);
  expect(await page.evaluate((key) => localStorage.getItem(key), oldKey)).toBe(
    raw,
  );
  expect(
    await page.evaluate((key) => localStorage.getItem(key), backupKey),
  ).toBeNull();
});
