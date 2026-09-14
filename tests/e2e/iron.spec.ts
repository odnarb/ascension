import { test, expect, type Page } from '@playwright/test';
import { newGame, SAVE_KEY, type State } from '../../src/model';
import { fixtures } from '../../src/world';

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
async function visit(page: Page, kind: string, index = 0) {
  const f = fixtures.filter((f) => f.kind === kind)[index];
  await page.evaluate(async ({ x, y }) => {
    const { game } = await import(
      /* @vite-ignore */ (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src
    );
    const scene = game.scene.getScene('world');
    scene.ui.close();
    scene.store.state.player.x = x - 0.9;
    scene.store.state.player.y = y;
    scene.sync();
  }, f);
}

test('mines iron, smelts it, forges and equips weapons and armor with real resource artwork', async ({
  page,
}) => {
  test.setTimeout(70000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.url().includes('/assets/') && response.status() >= 400)
      errors.push(response.url());
  });
  const s = newGame();
  s.started = true;
  s.inventory.leatherStrip = 2;
  s.inventory.copper = 4;
  s.inventory.copperIngot = 2;
  await page.goto('/');
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(s),
  });
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  await visit(page, 'iron');
  await expect(page.locator('#context')).toContainText('Mine iron ore');
  await expect
    .poll(async () =>
      page.evaluate(async () => {
        const { game } = await import(
          /* @vite-ignore */ (
            document.querySelector(
              'script[src*="/src/main.ts"]',
            ) as HTMLScriptElement
          ).src
        );
        return game.scene
          .getScene('world')
          .textures.get('iron-deposit')
          .getSourceImage().width;
      }),
    )
    .toBeGreaterThan(1000);
  await page.screenshot({ path: 'test-results/iron-world.png' });
  await page.keyboard.press('E');
  await expect
    .poll(async () => (await state(page)).inventory.iron, { timeout: 12000 })
    .toBe(3);
  await visit(page, 'iron', 1);
  await page.keyboard.press('E');
  await expect
    .poll(async () => (await state(page)).inventory.iron, { timeout: 12000 })
    .toBe(6);
  await visit(page, 'smelter');
  await page.keyboard.press('E');
  const ironRecipe = page
    .locator('.recipe')
    .filter({ has: page.locator('[data-recipe=smeltIron]') });
  await expect(ironRecipe.locator('.iron-item-art')).toHaveCount(2);
  await page.screenshot({ path: 'test-results/iron-smelting.png' });
  for (let i = 0; i < 3; i++)
    await page.locator('[data-recipe=smeltIron]').click();
  expect((await state(page)).inventory.ironIngot).toBe(3);
  await expect(page.locator('[data-recipe=smeltIron]')).toBeDisabled();
  await visit(page, 'forge');
  await page.keyboard.press('E');
  await page.locator('[data-recipe=iron-knife]').click();
  await page.locator('[data-recipe=iron-helmet]').click();
  const crafted = await state(page);
  const knife = crafted.equipment.find((e) => e.itemId === 'iron-knife')!;
  const helmet = crafted.equipment.find((e) => e.itemId === 'iron-helmet')!;
  expect(crafted.inventory.ironIngot).toBe(0);
  expect(crafted.inventory.leatherStrip).toBe(0);
  await page.locator('[data-page=inventory]').click();
  await page.locator('[data-item="' + knife.uid + '"]').click();
  await page.locator('[data-equip-slot=rightHand]').click();
  await page.locator('[data-item="' + helmet.uid + '"]').click();
  await page.locator('[data-equip-slot=head]').click();
  await expect(page.locator('#item-detail')).toContainText('13');
  const equipped = await state(page);
  expect(equipped.equipmentSlots.rightHand).toBe(knife.uid);
  expect(equipped.equipmentSlots.head).toBe(helmet.uid);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await state(page)).equipment).toEqual(equipped.equipment);
  expect((await state(page)).equipmentSlots).toEqual(equipped.equipmentSlots);
  expect((await state(page)).inventory.copper).toBe(4);
  expect((await state(page)).inventory.copperIngot).toBe(2);
  expect(errors).toEqual([]);
});

test('iron ore and ingots use their own inventory icons at a small desktop size', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1000, height: 720 });
  const s = newGame();
  s.started = true;
  s.inventory.iron = 8;
  s.inventory.ironIngot = 3;
  await page.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(s),
  });
  await page.goto('/');
  await expect(page.locator('#hud')).toBeVisible();
  await page.keyboard.press('I');
  for (const [id, filename] of [
    ['iron', 'iron-ore'],
    ['ironIngot', 'iron-ingot'],
  ]) {
    await page.locator('[data-item=' + id + ']').click();
    await expect(page.locator('#item-detail .iron-item-art')).toHaveCSS(
      'background-image',
      new RegExp(filename + '\\.png'),
    );
    await expect(page.locator('#item-detail')).not.toContainText(
      'not yet available',
    );
  }
  expect(
    await page
      .locator('.book-content')
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true);
  await page.screenshot({ path: 'test-results/iron-inventory.png' });
});
