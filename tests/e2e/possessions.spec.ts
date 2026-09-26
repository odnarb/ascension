import { test, expect, type Page } from '@playwright/test';
import { newGame, SAVE_KEY, type State } from '../../src/model';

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

test('build a cottage, store resources and equipped gear, then withdraw after reload', async ({
  page,
}) => {
  test.setTimeout(150_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const s = newGame();
  s.player.x = 21;
  s.player.y = 32;
  s.inventory.wood = 20;
  s.inventory.stone = 12;
  s.equipment[0].quality = 'Superior';
  s.equipment[0].condition = 43.5;
  await seed(page, s);
  await page.keyboard.press('B');
  await page.locator('[data-build=cottage]').click();
  const site = await page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const camera = game.scene.getScene('world').cameras.main;
    const rect = game.canvas.getBoundingClientRect();
    const point = camera.matrix.transformPoint(
      (23 - 33) * 40 - camera.scrollX,
      (23 + 33) * 20 - camera.scrollY,
    );
    return { x: rect.left + point.x, y: rect.top + point.y };
  });
  await page.mouse.click(site.x, site.y);
  await expect.poll(async () => (await state(page)).buildings.length).toBe(1);
  expect((await state(page)).inventory.coin).toBe(0);
  await page.evaluate(async () => {
    const { game } = await import(
      /* @vite-ignore */ (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src
    );
    const scene = game.scene.getScene('world');
    const cottage = scene.store.state.buildings.find(
      (b: { kind: string }) => b.kind === 'cottage',
    );
    scene.store.state.player.x = cottage.x - 0.8;
    scene.store.state.player.y = cottage.y;
    scene.sync();
  });
  await expect(page.locator('#context')).toContainText('Begin cottage');
  await page.keyboard.press('E');
  await expect
    .poll(async () => (await state(page)).buildings[0].construction, {
      timeout: 115_000,
    })
    .toBeUndefined();
  await expect(page.locator('#context')).toContainText('Open cottage storage');
  await page.keyboard.press('E');
  await expect(
    page.getByRole('heading', { name: 'Cottage storage' }),
  ).toBeVisible();
  const timber = page.locator(
    '[data-transfer=deposit][data-storage-item=wood]',
  );
  await timber.locator('input').fill('7');
  await timber.getByRole('button', { name: 'Deposit', exact: true }).click();
  await page
    .locator('[data-transfer=deposit][data-storage-item=equipment-1] button')
    .click();
  const stored = await state(page);
  expect(stored.inventory.wood).toBe(5);
  expect(stored.storage.inventory.wood).toBe(7);
  expect(stored.storage.equipment).toEqual([s.equipment[0]]);
  expect(stored.equipmentSlots.rightHand).toBeUndefined();
  await page.screenshot({ path: 'test-results/cottage-storage.png' });
  await page.setViewportSize({ width: 1000, height: 720 });
  await expect(
    page.locator(
      '[data-transfer=withdraw][data-storage-item=equipment-1] button',
    ),
  ).toBeVisible();
  expect(
    await page
      .locator('.book-content')
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true);
  await page.screenshot({ path: 'test-results/cottage-storage-small.png' });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await state(page)).storage).toEqual(stored.storage);
  await page.keyboard.press('E');
  await page
    .locator('[data-transfer=withdraw][data-storage-item=equipment-1] button')
    .click();
  const withdrawal = page.locator(
    '[data-transfer=withdraw][data-storage-item=wood]',
  );
  await withdrawal.locator('input').fill('7');
  await withdrawal.locator('button').click();
  const restored = await state(page);
  expect(restored.storage.equipment).toEqual([]);
  expect(restored.storage.inventory.wood).toBe(0);
  expect(restored.inventory.wood).toBe(12);
  expect(restored.equipment.find((e) => e.uid === 'equipment-1')).toEqual(
    s.equipment[0],
  );
  expect(restored.equipmentSlots.rightHand).toBeUndefined();
  expect(errors).toEqual([]);
});

test('food restores stamina through inventory and age is absent from HUD and announcements', async ({
  page,
}) => {
  const s = newGame();
  s.player.stamina = 80;
  s.inventory.berries = 3;
  s.log = ['Another year turns. You are now 19.'];
  await seed(page, s);
  await expect(page.locator('.character-panel')).not.toContainText(
    /years|Age /,
  );
  await expect(page.locator('#event-log')).not.toContainText('You are now');
  await page.keyboard.press('I');
  await page.locator('[data-item=berries]').click();
  await page.locator('#eat-food').click();
  expect((await state(page)).inventory.berries).toBe(2);
  await page.locator('#eat-food').click();
  expect((await state(page)).player.stamina).toBe(100);
  expect((await state(page)).inventory.berries).toBe(1);
  await expect(page.locator('#eat-food')).toBeDisabled();
  await page.screenshot({ path: 'test-results/food-consumption.png' });
  await page.evaluate(async () => {
    const { game } = await import(
      /* @vite-ignore */ (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src
    );
    const scene = game.scene.getScene('world');
    scene.store.act({ type: 'year' });
    scene.ui.camp();
  });
  await expect(page.locator('.rest-summary')).not.toContainText(/age|years/i);
  await expect(page.locator('[data-rest] small')).toHaveCount(0);
  await expect(page.locator('#toast')).not.toContainText('You are now');
});

test('village cottage explains ownership instead of opening personal storage', async ({
  page,
}) => {
  const s = newGame();
  s.player.x = 13.2;
  s.player.y = 12;
  await seed(page, s);
  await page.keyboard.press('E');
  await expect(page.locator('#toast')).toContainText('belongs to villagers');
  await expect(page.locator('[data-view=storage]')).toHaveCount(0);
});
