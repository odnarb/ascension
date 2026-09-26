import { tradeQuantity } from './trade-helpers';
import { test, expect, type Page } from '@playwright/test';
import { newGame, SAVE_KEY, type State } from '../../src/model';

async function state(page: Page): Promise<State> {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    return structuredClone(game.scene.getScene('world').store.state);
  });
}
async function openStation(page: Page, station: string) {
  await page.evaluate(async (station) => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    const locations: Record<string, [number, number]> = {
      tanningRack: [32.1, 17],
      smelter: [32.1, 10],
      forge: [27.1, 12],
      workbench: [26.1, 17],
      grindstone: [29.1, 14],
    };
    if (locations[station]) {
      scene.store.state.player.x = locations[station][0];
      scene.store.state.player.y = locations[station][1];
    }
    scene.ui.crafting(station);
  }, station);
}
async function seed(page: Page, initial: State) {
  initial.started = true;
  await page.addInitScript(({ key, save }) => localStorage.setItem(key, save), {
    key: SAVE_KEY,
    save: JSON.stringify(initial),
  });
  await page.goto('/');
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('#modal-root')).toBeEmpty();
}
test('new human character, live HUD, keyboard navigation and paused input', async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 700 });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Make this life your own.' }),
  ).toBeVisible();
  await expect(page.locator('[data-race]')).toHaveCount(0);
  await expect(page.locator('.start-note')).toBeInViewport({ ratio: 1 });
  await page.locator('#lineage-name').fill('Mara Ember');
  await page.locator('#begin').click();
  await expect(page.locator('#character-name')).toHaveText('Mara Ember');
  expect((await state(page)).race).toBe('human');
  await expect(page.locator('[id^=res-]')).toHaveCount(0);
  await page.keyboard.press('I');
  await expect(page.getByRole('dialog')).toContainText(
    'The adventurer’s satchel',
  );
  const before = await state(page);
  await page
    .getByRole('searchbox', { name: 'Search inventory' })
    .fill('timber field');
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(250);
  expect((await state(page)).clock).toBe(before.clock);
  expect((await state(page)).player).toEqual(before.player);
  await expect(
    page.getByRole('searchbox', { name: 'Search inventory' }),
  ).toHaveValue('timber field ');
  await page.keyboard.press('Escape');
  await expect(page.locator('#modal-root')).toBeEmpty();
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(350);
  await page.keyboard.up('ArrowLeft');
  expect((await state(page)).player.x).not.toBe(before.player.x);
  expect(errors).toEqual([]);
});
test('satchel filters, selection, counts and honest item details', async ({
  page,
}) => {
  const s = newGame();
  s.inventory = {
    ...s.inventory,
    wood: 12,
    stone: 9,
    hide: 2,
    leatherSheet: 3,
    leatherStrip: 8,
    coin: 65,
  };
  await seed(page, s);
  await page.keyboard.press('I');
  await expect(page.locator('.coin-purse')).toContainText('65');
  await page.locator('[data-item=hide]').click();
  await expect(page.locator('#item-detail')).toContainText(
    'Turn one hide into one leather sheet',
  );
  await page.locator('[data-category=Crafted]').click();
  await expect(page.locator('[data-item]')).toHaveCount(2);
  await page.locator('[data-item=leatherStrip]').click();
  await expect(page.locator('#item-detail')).toContainText('8');
  await expect(page.locator('#item-detail')).toContainText('3 coin');
  await page.locator('#item-search').fill('absent');
  await expect(page.locator('#item-grid')).toContainText('No matching items');
  await expect(page.locator('[data-item]')).toHaveCount(0);
  await page.locator('#item-search').fill('');
  await page.locator('[data-category=All]').click();
  await expect(page.locator('[data-item=hide]')).toBeVisible();
});
test('tanning and smelting show only real recipes and update availability', async ({
  page,
}) => {
  const s = newGame();
  s.inventory.hide = 1;
  s.inventory.copper = 2;
  await seed(page, s);
  await openStation(page, 'tanningRack');
  await expect(page.locator('[data-process]')).toHaveCount(3);
  await expect(page.locator('[data-process=hideStrips]')).toBeEnabled();
  await expect(page.locator('[data-process=sheetStrips]')).toBeDisabled();
  await page.locator('[data-process=hideSheet]').click();
  expect((await state(page)).inventory.leatherSheet).toBe(1);
  await expect(page.locator('[data-process=hideSheet]')).toBeDisabled();
  await page.locator('[data-process=sheetStrips]').click();
  expect((await state(page)).inventory.leatherStrip).toBe(4);
  await expect(page.locator('[data-process=sheetStrips]')).toBeDisabled();
  await openStation(page, 'smelter');
  await page.locator('[data-process=smeltCopper]').click();
  expect((await state(page)).inventory.copperIngot).toBe(1);
  await expect(page.locator('[data-process=smeltCopper]')).toBeDisabled();
});
test('trader buys new materials, retains disabled sold-out goods and buy control position', async ({
  page,
}) => {
  const s = newGame();
  s.inventory.hide = 3;
  s.inventory.copperIngot = 3;
  s.player.x = 20;
  s.player.y = 12.8;
  await seed(page, s);
  await page.keyboard.press('E');
  const before = await page.locator('[data-offer=grain]').boundingBox();
  await tradeQuantity(page, 'hide');
  await expect(page.locator('[data-offer=hide]')).toBeDisabled();
  await expect(page.locator('[data-offer=hide]')).toContainText('Sold out');
  expect((await state(page)).inventory.coin).toBe(9);
  const after = await page.locator('[data-offer=grain]').boundingBox();
  expect(after?.y).toBe(before?.y);
  await tradeQuantity(page, 'copperIngot');
  expect((await state(page)).inventory.coin).toBe(23);
  await tradeQuantity(page, 'grain');
  expect((await state(page)).inventory.grain).toBe(3);
  expect((await state(page)).inventory.coin).toBe(20);
});
test('saved older race auto-loads; hub save, focus trap and cancel new game preserve state', async ({
  page,
}) => {
  const s = newGame('dwarf', 'Thorin');
  s.xp = 75;
  s.skills.gathering = 22;
  await seed(page, s);
  await expect(page.locator('#character-name')).toHaveText('Thorin');
  await expect(page.locator('#level')).toHaveText('3');
  await page.keyboard.press('Escape');
  await page.locator('#save-menu').click();
  await expect(page.locator('#save-note')).toContainText(
    'Saved in this browser',
  );
  await page.locator('#new-lineage').click();
  await page.locator('#cancel-new').click();
  await expect(
    page.getByRole('heading', { name: 'Your journey can wait' }),
  ).toBeVisible();
  await page.locator('#new-lineage').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-page=menu]')).toBeFocused();
  await page.locator('[data-page=legacy]').click();
  await expect(page.locator('.journal-character')).toContainText(
    '75 total experience',
  );
  await expect(page.locator('.journal-skills')).toContainText('22');
  await page.keyboard.press('Escape');
  expect((await state(page)).name).toBe('Thorin');
});
for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 900, height: 700 },
]) {
  test(
    'menu fit and scroll access at ' + viewport.width + 'x' + viewport.height,
    async ({ page }) => {
      await page.setViewportSize(viewport);
      const s = newGame();
      for (const key of Object.keys(
        s.inventory,
      ) as (keyof State['inventory'])[])
        s.inventory[key] = 12;
      await seed(page, s);
      await page.keyboard.press('I');
      for (const view of ['inventory', 'legacy', 'build', 'menu']) {
        await page.locator('[data-page=' + view + ']').click();
        await expect(page.locator('.book-resume')).toBeVisible();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        if (view === 'build') {
          for (const action of await page
            .locator('#craft-axe,[data-build]')
            .all())
            await expect(action).toBeInViewport({ ratio: 1 });
        }
        if (view === 'inventory')
          await expect(page.locator('.item-card').nth(5)).toBeInViewport({
            ratio: 1,
          });
        const nav = await page.locator('.book-nav').boundingBox();
        expect(nav!.x + nav!.width).toBeLessThanOrEqual(viewport.width);
        await page.screenshot({
          path:
            'test-results/ui-review/validation/' +
            viewport.width +
            '-' +
            view +
            '.png',
        });
      }
    },
  );
}

test('selected inventory details stay visible after scrolling; details are keyboard reachable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 700 });
  const s = newGame();
  for (const key of Object.keys(s.inventory) as (keyof State['inventory'])[])
    s.inventory[key] = 12;
  await seed(page, s);
  await page.keyboard.press('I');
  await page.locator('[data-item=leatherStrip]').click();
  const panel = await page.locator('#item-detail').boundingBox(),
    heading = await page.locator('#item-detail h3').boundingBox();
  expect(heading!.y).toBeGreaterThanOrEqual(panel!.y);
  expect(heading!.y + heading!.height).toBeLessThanOrEqual(
    panel!.y + panel!.height,
  );
  await page.locator('#item-detail').focus();
  await expect(page.locator('#item-detail')).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.locator('.item-use p')).toBeInViewport();
  await page.locator('[data-item=copperIngot]').click();
  expect(
    await page.locator('#item-detail').evaluate((el) => el.scrollTop),
  ).toBe(0);
});
test('no-save death offers only available recovery and failed save never reports success', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('#begin').click();
  await page.keyboard.press('Escape');
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    };
  });
  await page.locator('#save-menu').click();
  await expect(page.locator('#menu-feedback')).toContainText('Saving failed');
  await expect(page.locator('#save-note')).not.toContainText(
    'Saved in this browser',
  );
  await page.keyboard.press('Escape');
  await page.evaluate(async () => {
    const { game } = await import(
      /* @vite-ignore */ (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src
    );
    const scene = game.scene.getScene('world');
    scene.store.state.dead = true;
    scene.store.state.player.hp = 0;
    scene.store.emit();
  });
  await expect(page.locator('#load-death')).toBeDisabled();
  await expect(page.locator('#new-after-death')).toBeEnabled();
});

test('a failed second save clears stale success, and transaction context survives scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 700 });
  const s = newGame();
  for (const key of Object.keys(s.inventory) as (keyof State['inventory'])[])
    s.inventory[key] = 12;
  s.player.x = 20;
  s.player.y = 12.8;
  await seed(page, s);
  await page.keyboard.press('Escape');
  await page.locator('#save-menu').click();
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    };
  });
  await page.locator('#save-menu').click();
  await expect(page.locator('#save-note')).toContainText(
    'Current progress was not saved',
  );
  await expect(page.locator('#save-note')).toContainText(
    'earlier save is unchanged',
  );
  await page.keyboard.press('Escape');
  await page.keyboard.press('E');
  await page
    .locator('.trade-list')
    .evaluate((el) => (el.scrollTop = el.scrollHeight));
  await expect(page.locator('.coin-purse')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('[data-offer=grain]')).toBeInViewport({ ratio: 1 });
  await tradeQuantity(page, 'copperIngot');
  await expect(page.locator('.coin-purse')).toContainText('26');
  await openStation(page, 'tanningRack');
  for (const label of await page
    .locator('.recipe-material strong,.recipe-material small')
    .all()) {
    await expect(label).toBeInViewport({ ratio: 1 });
  }
  await expect(page.locator('[data-process=sheetStrips]')).toBeInViewport({
    ratio: 1,
  });
  await page.screenshot({ path: 'test-results/poc-crafting-small.png' });
});

test('equipped hand artwork stays accurate and visible at desktop widths; trade icons fit rows', async ({
  page,
}) => {
  const s = newGame();
  s.player.x = 20;
  s.player.y = 12.8;
  s.inventory.wood = 6;
  s.axe = true;
  s.equipment[0].itemId = 'stone-axe';
  await seed(page, s);
  for (const width of [1440, 900]) {
    await page.setViewportSize({ width, height: width === 900 ? 700 : 900 });
    await expect(page.locator('#left-art')).toHaveAttribute(
      'data-equipment',
      'shield',
    );
    await expect(page.locator('#right-art')).toHaveAttribute(
      'data-equipment',
      'axe',
    );
    await page.locator('[data-command=left]').click();
    await page.locator('[data-command=right]').click();
    await expect(page.locator('#left-art')).toHaveAttribute(
      'data-equipment',
      'ember',
    );
    await expect(page.locator('#right-art')).toHaveAttribute(
      'data-equipment',
      'ember',
    );
    for (const side of ['left', 'right']) {
      await expect(page.locator('#' + side + '-art')).toBeVisible();
      expect(
        (await page.locator('#' + side + '-art').boundingBox())!.width,
      ).toBeGreaterThanOrEqual(30);
    }
    expect(
      await page
        .locator('#left-art')
        .evaluate((el) => getComputedStyle(el).backgroundPosition),
    ).toBe(
      await page
        .locator('#right-art')
        .evaluate((el) => getComputedStyle(el).backgroundPosition),
    );
    await page.locator('[data-command=left]').click();
    await page.locator('[data-command=right]').click();
  }
  await page.keyboard.press('E');
  const row = await page.locator('[data-offer=wood]').boundingBox(),
    icon = await page.locator('[data-offer=wood] .item-art').boundingBox();
  expect(icon!.y).toBeGreaterThan(row!.y);
  expect(icon!.y + icon!.height).toBeLessThan(row!.y + row!.height);
});

test('empty satchel guidance fits inside its pane at the smallest supported window', async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 700 });
  const initial = newGame();
  for (const key of Object.keys(
    initial.inventory,
  ) as (keyof State['inventory'])[])
    initial.inventory[key] = 0;
  initial.equipment = [];
  initial.equipmentSlots = {};
  await seed(page, initial);
  await page.keyboard.press('I');
  await expect(page.locator('#item-grid .empty-state p')).toBeInViewport({
    ratio: 1,
  });
  await expect(page.locator('#item-detail .empty-detail p')).toBeInViewport({
    ratio: 1,
  });
  await expect(page.locator('#inventory-count')).toBeInViewport({ ratio: 1 });
  await page.locator('.nav-build').click();
  await expect(page.locator('#craft-axe')).toBeVisible();
  await expect(page.locator('#craft-axe')).toBeDisabled();
});
