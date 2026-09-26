import { expect, test, type Page } from '@playwright/test';
import { newGame, SAVE_KEY, type State } from '../../src/model';
import { trader } from '../../src/world';
import { readState } from './gameplay-helpers';

// Large: prepared goods test transaction/UI behavior, not an earned economy route.
async function setup(page: Page) {
  const state = newGame();
  state.started = true;
  state.player.x = trader.x;
  state.player.y = trader.y + 1;
  state.inventory.coin = 100;
  state.inventory.wood = 12;
  for (const resource of [
    'stone',
    'berries',
    'herbs',
    'copper',
    'meat',
    'hide',
    'leatherSheet',
    'leatherStrip',
    'copperIngot',
  ] as const)
    state.inventory[resource] = 6;
  await page.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(state),
  });
  await page.goto('/');
  await expect(page.locator('#hud')).toBeVisible();
  await page.keyboard.press('E');
  await expect(page.locator('[data-offer="wood"]')).toBeVisible();
}

async function changeState(
  page: Page,
  changes: { coin?: number; remote?: boolean },
) {
  await page.evaluate(async (changes) => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const state: State = game.scene.getScene('world').store.state;
    if (changes.coin !== undefined) state.inventory.coin = changes.coin;
    if (changes.remote) state.player.x = 40;
  }, changes);
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 900, height: 700 },
]) {
  test(`quantity trade totals, defaults and exhausted-row focus at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await setup(page);
    await page.locator('[data-offer="wood"]').click();
    await expect(page.locator('#trade-quantity')).toHaveValue('4');
    await expect(page.locator('#trade-quantity')).toBeFocused();
    await expect(page.locator('#trade-total')).toContainText('receive 16 coin');
    await expect(page.locator('#confirm-trade')).toBeInViewport({ ratio: 1 });
    await page.screenshot({
      path: `test-results/u012-quantity-${viewport.width}.png`,
      fullPage: true,
    });
    await page.locator('#trade-quantity').fill('2');
    await expect(page.locator('#trade-total')).toContainText('receive 8 coin');
    await expect(page.locator('#trade-balance')).toContainText('108 coin');
    await page.locator('#confirm-trade').click();
    await expect(page.locator('[data-offer="wood"]')).toBeFocused();
    expect((await readState(page)).inventory).toMatchObject({
      wood: 6,
      coin: 108,
    });
    await page.locator('[data-offer="wood"]').click();
    // Two submissions against the same old button cannot duplicate a transaction.
    await page.locator('#quantity-form').evaluate((form) => {
      form.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      );
      form.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      );
    });
    expect((await readState(page)).inventory).toMatchObject({
      wood: 0,
      coin: 116,
    });
    await expect(page.locator('[data-offer="wood"]')).toBeDisabled();
    await expect(page.locator('[data-offer="wood"]')).toContainText('Sold out');
    await expect(page.locator('[data-offer="stone"]')).toBeFocused();
    await page.locator('[data-offer="healingPotion"]').click();
    await expect(page.locator('#trade-quantity')).toHaveValue('1');
    await expect(page.locator('#trade-quantity')).toHaveAttribute('max', '7');
    await page.locator('#trade-quantity').fill('2');
    await page.locator('#confirm-trade').click();
    expect((await readState(page)).inventory).toMatchObject({
      healingPotion: 2,
      coin: 86,
    });
    await page.screenshot({
      path: `test-results/u012-supplies-${viewport.width}.png`,
      fullPage: true,
    });
    await page.keyboard.press('Escape');
    await page.keyboard.press('E');
    await expect(page.locator('[data-offer="wood"]')).toHaveCount(0);
  });
}

test('quantity cancellation, invalid/stale quantities and independent scroll never spend', async ({
  page,
}) => {
  await setup(page);
  const before = (await readState(page)).inventory;
  for (const cancel of ['button', 'escape', 'backdrop']) {
    await page.locator('[data-offer="wood"]').click();
    if (cancel === 'button') await page.locator('#cancel-trade').click();
    if (cancel === 'escape') await page.keyboard.press('Escape');
    if (cancel === 'backdrop')
      await page.locator('.modal-backdrop').click({ position: { x: 2, y: 2 } });
    await expect(page.locator('[data-offer="wood"]')).toBeFocused();
    expect((await readState(page)).inventory).toEqual(before);
  }
  const list = page.locator('.trade-list');
  await list.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  const scroll = await list.evaluate((el) => el.scrollTop);
  const stockScroll = await page
    .locator('.market-buy')
    .evaluate((el) => el.scrollTop);
  await page.locator('[data-offer="copperIngot"]').click();
  await page.keyboard.press('Escape');
  expect(await list.evaluate((el) => el.scrollTop)).toBe(scroll);
  expect(await page.locator('.market-buy').evaluate((el) => el.scrollTop)).toBe(
    stockScroll,
  );
  await page.locator('[data-offer="grain"]').click();
  for (const invalid of ['', '0', '-1', '1.5', '1000000000']) {
    await page.locator('#trade-quantity').fill(invalid);
    await expect(page.locator('#confirm-trade')).toBeDisabled();
    await expect(page.locator('#trade-error')).toContainText('whole quantity');
  }
  await page.locator('#trade-max').click();
  await expect(page.locator('#trade-quantity')).toHaveValue('33');
  await changeState(page, { coin: 2 });
  await page
    .locator('#quantity-form')
    .evaluate((form) =>
      form.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      ),
    );
  await expect(page.locator('#trade-error')).toContainText('Not enough coin');
  expect((await readState(page)).inventory.grain).toBe(0);
  await page.locator('#cancel-trade').click();
  await page.locator('[data-offer="stone"]').click();
  await changeState(page, { remote: true });
  await page.locator('#confirm-trade').click();
  await expect(page.locator('#trade-error')).toContainText('closer to Toren');
  expect((await readState(page)).inventory.stone).toBe(6);
});
