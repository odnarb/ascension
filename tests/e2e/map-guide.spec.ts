import { expect, test, type Page } from '@playwright/test';
import { applyAction, newGame, SAVE_KEY, type State } from '../../src/model';
import { WOODLAND_BOSS_HOME, WORKS_SITE } from '../../src/world';
import { localMapDestinations, screenDirection } from '../../src/world-guide';
import { readState } from './gameplay-helpers';

// Large: fresh local navigation plus an explicitly prepared encounter fixture.
async function setup(page: Page, state = newGame()) {
  state.started = true;
  await page.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(state),
  });
  await page.goto('/');
  await expect(page.locator('#hud')).toBeVisible();
}

async function tracking(page: Page): Promise<string | null> {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    return game.scene.getScene('world').ui.trackedDestination;
  });
}

async function expectUnscaledMap(page: Page) {
  await expect
    .poll(() =>
      page.locator('#local-map-canvas').evaluate((element) => {
        const canvas = element as HTMLCanvasElement;
        return Math.max(
          Math.abs(canvas.width - canvas.clientWidth),
          Math.abs(canvas.height - canvas.clientHeight),
        );
      }),
    )
    .toBeLessThan(1);
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 900, height: 700 },
]) {
  test(`local map keeps readable selection and actions at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await setup(page);
    await page.keyboard.press('m');
    await expect(page.locator('[data-view="map"]')).toBeVisible();
    await expect(page.locator('#dialog-title')).toHaveText('Ember Glen map');
    const destinations = localMapDestinations(await readState(page));
    await expect(page.locator('[data-map-destination]')).toHaveCount(17);

    const paused = await readState(page);
    await page.keyboard.down('d');
    await page.waitForTimeout(250);
    await page.keyboard.up('d');
    const stillPaused = await readState(page);
    expect(stillPaused.clock).toBe(paused.clock);
    expect(stillPaused.journey.calendarSeconds).toBe(
      paused.journey.calendarSeconds,
    );
    expect(stillPaused.player.x).toBe(paused.player.x);
    expect(stillPaused.player.y).toBe(paused.player.y);

    // A named station keeps its ordinal from the whole legend, even while
    // grouped station pins are hidden until a station is selected.
    const forge = page.locator('[data-map-destination="forge"]');
    await forge.click();
    await expect(forge).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#local-map-details h3')).toContainText('Forge');
    await expect(
      page.locator('#local-map-details .local-map-number'),
    ).toHaveText(
      String(destinations.findIndex(({ id }) => id === 'forge') + 1),
    );
    await expect(page.locator('#local-map-canvas')).toHaveAttribute(
      'aria-label',
      /Selected landmark \d+: Forge/,
    );
    await expectUnscaledMap(page);
    await expect(page.locator('#track-map-destination')).toBeInViewport({
      ratio: 1,
    });
    await expect(page.locator('#clear-map-tracking')).toBeInViewport({
      ratio: 1,
    });

    const bookScroll = await page
      .locator('.book-content')
      .evaluate((el) => el.scrollTop);
    await page.locator('.local-map-destinations').evaluate((el) => {
      el.scrollTop = el.scrollHeight;
    });
    expect(
      await page
        .locator('.local-map-destinations')
        .evaluate((el) => el.scrollTop),
    ).toBeGreaterThan(0);
    expect(
      await page.locator('.book-content').evaluate((el) => el.scrollTop),
    ).toBe(bookScroll);
    await page.locator('[data-map-destination="mountain-works"]').click();
    await expect(page.locator('#local-map-details')).toContainText('Locked');
    await expect(page.locator('#track-map-destination')).toBeInViewport({
      ratio: 1,
    });
    expect(
      await page
        .locator('[data-view="map"] .book-content')
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/u013-map-${viewport.width}.png`,
      fullPage: true,
    });
    if (viewport.width === 1440) {
      // Resizing an open map must redraw its pins, not shrink a cached bitmap.
      await page.setViewportSize({ width: 900, height: 700 });
      await expectUnscaledMap(page);
      await expect(page.locator('#track-map-destination')).toBeInViewport({
        ratio: 1,
      });
    }
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator('#game-canvas')).toBeFocused();
    expect(await tracking(page)).toBeNull();
  });
}

test('keyboard selection tracks a landmark without travel, then restores journey guidance', async ({
  page,
}) => {
  await setup(page);
  const position = (await readState(page)).player;
  await page.locator('#open-local-map').click();
  const trader = page.locator('[data-map-destination="trader"]');
  await trader.focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('[data-map-destination="hearth"]')).toBeFocused();
  await expect(page.locator('#local-map-details h3')).toContainText(
    'Village hearth',
  );
  await page.keyboard.press('Home');
  await expect(trader).toBeFocused();
  await expect(trader).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Enter');
  await page.locator('#track-map-destination').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await tracking(page)).toBe('trader');
  const after = await readState(page);
  expect(after.player.x).toBe(position.x);
  expect(after.player.y).toBe(position.y);
  const target = localMapDestinations(after).find(({ id }) => id === 'trader')!;
  await expect(page.locator('#map-guide-cue')).toContainText(target.label);
  await expect(page.locator('#map-guide-cue')).toContainText(
    screenDirection(after.player, target.point).name,
  );
  await page.keyboard.press('m');
  await expect(trader).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#clear-map-tracking')).toBeEnabled();
  await page.locator('#clear-map-tracking').click();
  expect(await tracking(page)).toBeNull();
  await expect(page.locator('#map-guide-cue')).toContainText(
    'Woodland approach',
  );
});

test('away from home the local map explains its boundary and offers no false local pins', async ({
  page,
}) => {
  let state: State = newGame();
  Object.assign(state.player, WOODLAND_BOSS_HOME);
  const liberated = applyAction(state, {
    type: 'damageRegionalBoss',
    amount: 1000,
  });
  expect(liberated.ok, liberated.message).toBe(true);
  state = liberated.state;
  Object.assign(state.player, WORKS_SITE);
  const entered = applyAction(state, {
    type: 'enterEncounter',
    id: 'intake-guardian',
  });
  expect(entered.ok, entered.message).toBe(true);
  state = entered.state;
  await setup(page, state);
  await page.locator('#open-local-map').click();
  await expect(page.locator('.local-map-unavailable')).toContainText(
    'Return home to choose a local destination.',
  );
  await expect(page.locator('#local-map-canvas')).toHaveCount(0);
  await expect(page.locator('[data-map-destination]')).toHaveCount(0);
  await expect(page.locator('#track-map-destination')).toHaveCount(0);
  const before = await readState(page);
  await page.getByRole('button', { name: 'Return to your journey' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect((await readState(page)).journey.location).toBe(
    before.journey.location,
  );
});
