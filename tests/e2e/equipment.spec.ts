import { handClick } from './controls-helpers';
import { test, expect, type Page } from '@playwright/test';
import { newGame, SAVE_KEY, type State } from '../../src/model';
import { fixtures, boarHome } from '../../src/world';
import { readFileSync } from 'node:fs';
const oldSave = JSON.parse(
  readFileSync(new URL('../fixtures/save-v2.json', import.meta.url), 'utf8'),
);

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
async function visitStation(page: Page, station: string) {
  const fixture = fixtures.find((candidate) => candidate.kind === station)!;
  await page.evaluate(
    async ({ station, x, y }) => {
      const { game } = await import(
        /* @vite-ignore */ (
          document.querySelector(
            'script[src*="/src/main.ts"]',
          ) as HTMLScriptElement
        ).src
      );
      const scene = game.scene.getScene('world');
      scene.store.state.player.x = x;
      scene.store.state.player.y = y;
      scene.ui.crafting(station);
    },
    { station, x: fixture.x - 0.9, y: fixture.y },
  );
}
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

test('crafts, equips, improves and reloads the same equipment through existing menus', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const s = newGame();
  s.inventory.wood = 8;
  s.skills.crafting = 20;
  await seed(page, s);
  await page.keyboard.press('B');
  await page.locator('#handcraft').click();
  await page.locator('[data-recipe="wooden-club"]').click();
  const crafted = (await state(page)).equipment.find(
    (e) => e.itemId === 'wooden-club',
  )!;
  expect(crafted).toMatchObject({ quality: 'Basic', condition: 100 });
  await page.locator('[data-page=inventory]').click();
  await page.locator('[data-item="' + crafted.uid + '"]').click();
  await page.locator('[data-equip-slot=rightHand]').click();
  expect((await state(page)).equipmentSlots.rightHand).toBe(crafted.uid);
  await expect(page.locator('#right-name')).toHaveText('Wooden club');
  await page.locator('[data-item="' + crafted.uid + '"]').dblclick();
  expect((await state(page)).equipmentSlots.rightHand).toBeUndefined();
  await page.locator('[data-item="' + crafted.uid + '"]').dblclick();
  expect((await state(page)).equipmentSlots.rightHand).toBe(crafted.uid);
  await visitStation(page, 'grindstone');
  await expect(
    page
      .locator('[data-maintain=repair][data-uid="' + crafted.uid + '"]')
      .first(),
  ).toBeDisabled();
  await page
    .locator('[data-maintain=improve][data-uid="' + crafted.uid + '"]')
    .click();
  const improved = await state(page);
  expect(improved.equipment.find((e) => e.uid === crafted.uid)?.quality).toBe(
    'Fine',
  );
  expect(improved.inventory.wood).toBe(5);
  expect(improved.skills.crafting).toBe(27);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  const restored = await state(page);
  expect(restored.equipment).toEqual(improved.equipment);
  expect(restored.equipmentSlots).toEqual(improved.equipmentSlots);
  expect(errors).toEqual([]);
});

test('leather armor creation and one-sheet repair work at their own stations', async ({
  page,
}) => {
  const s = newGame();
  s.inventory.leatherSheet = 5;
  s.inventory.leatherStrip = 3;
  await seed(page, s);
  await visitStation(page, 'forge');
  await page.locator('[data-recipe=leather-helmet]').click();
  let current = await state(page);
  const helmet = current.equipment.find((e) => e.itemId === 'leather-helmet')!;
  expect(current.inventory.leatherSheet).toBe(3);
  expect(current.inventory.leatherStrip).toBe(2);
  await page.locator('[data-page=inventory]').click();
  await page.locator('[data-item="' + helmet.uid + '"]').click();
  await page.locator('[data-equip-slot=head]').click();
  await page.evaluate(async () => {
    const { game } = await import(
      /* @vite-ignore */ (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src
    );
    game.scene.getScene('world').store.act({ type: 'damage', amount: 1 });
  });
  await visitStation(page, 'workbench');
  await page
    .locator('[data-maintain=repair][data-uid="' + helmet.uid + '"]')
    .click();
  current = await state(page);
  expect(current.inventory.leatherSheet).toBe(2);
  expect(current.inventory.leatherStrip).toBe(2);
  expect(current.equipment.find((e) => e.uid === helmet.uid)?.condition).toBe(
    100,
  );
  expect(current.equipmentSlots.head).toBe(helmet.uid);
  await expect(
    page.locator('[data-maintain=repair][data-uid="' + helmet.uid + '"]'),
  ).toBeDisabled();
  await expect(
    page.locator('[data-maintain=improve][data-uid="' + helmet.uid + '"]'),
  ).toContainText('20 crafting XP');
  await page.screenshot({ path: 'test-results/equipment-maintenance.png' });
});

test('old browser save is backed up and converted once without inventory loss', async ({
  page,
}) => {
  const raw = JSON.stringify(oldSave, null, 3);
  await page.goto('/');
  await page.evaluate(
    (raw) => localStorage.setItem('ascension.save.v3', raw),
    raw,
  );
  await page.reload();
  await expect(page.locator('#character-name')).toHaveText('Saved Smith');
  const migrated = await state(page);
  expect(migrated.equipment).toHaveLength(2);
  expect(migrated.inventory.coin).toBe(91);
  expect(
    await page.evaluate(() =>
      localStorage.getItem('ascension.save.v3.backup.construction-v11'),
    ),
  ).toBe(raw);
  expect(
    await page.evaluate(() => localStorage.getItem('ascension.save.v3')),
  ).toBe(raw);
  await page.reload();
  await expect(page.locator('#character-name')).toHaveText('Saved Smith');
  expect((await state(page)).equipment).toEqual(migrated.equipment);
});

test('broken weapons use unarmed reach, cost and damage through actual hand input', async ({
  page,
}) => {
  const s = newGame();
  // A broken axe now has the documented 0.8-tile unarmed reach, not axe reach.
  s.player.x = boarHome.x - 0.6;
  s.player.y = boarHome.y;
  s.equipment[0].itemId = 'stone-axe';
  s.equipment[0].condition = 0;
  s.axe = true;
  await seed(page, s);
  await handClick(page, 'right');
  await expect.poll(async () => 50 - (await state(page)).monster.hp).toBe(4);
  expect((await state(page)).equipment[0].condition).toBe(0);
  await expect(page.locator('[data-command="right"]')).toContainText(
    '6 stamina',
  );
  await page.keyboard.press('I');
  await expect(page.locator('.inventory-summary')).toContainText('Damage 4');
});
