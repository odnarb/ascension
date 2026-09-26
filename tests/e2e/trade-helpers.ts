import { expect, type Page } from '@playwright/test';

/** Preserve each route's explicit one-bundle transactions through the quantity UI. */
export async function tradeQuantity(page: Page, offer: string, quantity = 1) {
  await page.locator(`[data-offer="${offer}"]`).click();
  await page.locator('#trade-quantity').fill(String(quantity));
  await page.locator('#confirm-trade').click();
  await expect(page.locator('#quantity-form')).toHaveCount(0);
}
