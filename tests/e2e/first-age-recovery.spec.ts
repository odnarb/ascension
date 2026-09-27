import { expect, test, type Page } from '@playwright/test';
import { newGame, parseSave, SAVE_KEY, type State } from '../../src/model';
import { MAX_RESOURCE_COUNT } from '../../src/inventory-capacity';
import { distance } from '../../src/world';
import { readState } from './gameplay-helpers';

// Large tests: valid prepared saves isolate property displacement. A normal
// build reducer action reserves a plot while the menu is paused, as in T026's
// boundary fixture. Movement, pause, save and reload use the running browser;
// this does not claim resources earned or placement through the build cursor.
type Sample = {
  clock: number;
  x: number;
  y: number;
  hp: number;
  looted: boolean;
  playerHp: number;
  warn: number;
  recovering: boolean;
};

async function seed(page: Page, state: State) {
  state.started = true;
  expect(parseSave(JSON.stringify(state))).toEqual(state);
  await page.goto('/');
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(state),
  });
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeVisible();
}

async function reserve(
  page: Page,
  kind: 'field' | 'cottage' | 'forge',
  expected = true,
) {
  const result = await page.evaluate(async (kind) => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    const result = scene.store.act({ type: 'build', kind, x: 35, y: 27 });
    scene.syncBuildings();
    return { ok: result.ok, message: result.message };
  }, kind);
  expect(result.ok, result.message).toBe(expected);
  return result;
}

async function snapshot(page: Page): Promise<
  Sample & {
    runtime: { x: number; y: number };
    canOccupy: boolean;
    solid: boolean;
    routeLength: number;
  }
> {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    const saved = scene.store.state.boars[0];
    const runtime = scene.boars.get('boar');
    return {
      clock: scene.store.state.clock,
      x: saved.x,
      y: saved.y,
      hp: saved.hp,
      looted: saved.looted,
      playerHp: scene.store.state.player.hp,
      warn: runtime.warn,
      recovering: !!runtime.recovery,
      runtime: { ...runtime.pos },
      canOccupy: scene.boarCanOccupy(runtime, saved.x, saved.y),
      solid: scene.blockedAt(saved.x, saved.y),
      routeLength: runtime.recovery?.route.length ?? 0,
    };
  });
}

async function recordFrames(page: Page) {
  await page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    scene.recoverySamples = [];
    const record = () => {
      const state = scene.store.state;
      const saved = state.boars[0];
      const runtime = scene.boars.get('boar');
      scene.recoverySamples.push({
        clock: state.clock,
        x: saved.x,
        y: saved.y,
        hp: saved.hp,
        looted: saved.looted,
        playerHp: state.player.hp,
        warn: runtime.warn,
        recovering: !!runtime.recovery,
      });
      if (scene.recoverySamples.length >= 800)
        scene.events.off('postupdate', record);
    };
    record();
    scene.events.on('postupdate', record);
  });
}

async function readFrames(page: Page): Promise<Sample[]> {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    return game.scene.getScene('world').recoverySamples;
  });
}

function expectWalking(samples: Sample[]) {
  expect(samples.length).toBeGreaterThan(2);
  let moved = false;
  for (let index = 1; index < samples.length; index++) {
    const before = samples[index - 1],
      after = samples[index];
    const step = distance(before, after);
    expect(step).toBeLessThanOrEqual(
      1.25 * (after.clock - before.clock) + 1e-6,
    );
    if (step > 0) moved = true;
    expect(after.hp).toBe(samples[0].hp);
    expect(after.looted).toBe(samples[0].looted);
    expect(after.playerHp).toBe(samples[0].playerHp);
    if (after.recovering) expect(after.warn).toBe(0);
  }
  expect(moved).toBe(true);
}

test('a field-displaced boar walks instead of snapping, pauses and reloads mid-route without consuming remains', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const state = newGame();
  state.inventory.wood = 100;
  state.inventory.grain = 100;
  state.boars[0].hp = 37;
  Object.assign(state.boars[1], {
    x: 35.3,
    y: 27,
    hp: 0,
    looted: false,
    defeatedAt: 0,
  });
  await seed(page, state);
  await reserve(page, 'field');
  const placed = await readState(page);
  const before = await snapshot(page);
  expect(before.canOccupy).toBe(false);
  expect(before.solid).toBe(false);
  await recordFrames(page);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect
    .poll(async () => distance(before, await snapshot(page)), {
      intervals: [30, 30, 50],
    })
    .toBeGreaterThan(0.12);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeVisible();
  const paused = await snapshot(page);
  expect(distance(before, paused)).toBeLessThan(1.8);
  expect(paused.recovering).toBe(true);
  expect(paused.runtime).toEqual({ x: paused.x, y: paused.y });
  await page.waitForTimeout(300);
  expect(await snapshot(page)).toEqual(paused);
  expectWalking(await readFrames(page));

  await page.getByRole('button', { name: 'Save game', exact: true }).click();
  const raw = await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY);
  const stored = parseSave(raw!)!;
  expect(stored.boars[0]).toMatchObject({
    x: paused.x,
    y: paused.y,
    hp: 37,
    looted: false,
  });
  expect(stored.boars[1]).toEqual(placed.boars[1]);
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  const loaded = await snapshot(page);
  expect(distance(paused, loaded)).toBeLessThanOrEqual(
    1.25 * (loaded.clock - paused.clock) + 1e-6,
  );
  expect(loaded.hp).toBe(37);
  expect(loaded.looted).toBe(false);
  expect(loaded.runtime).toEqual({ x: loaded.x, y: loaded.y });
  await recordFrames(page);
  await expect
    .poll(async () => (await snapshot(page)).canOccupy, { timeout: 15000 })
    .toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeVisible();
  expectWalking(await readFrames(page));
  const after = await readState(page);
  expect(after.boars[1]).toEqual(placed.boars[1]);
  expect(after.inventory).toEqual(placed.inventory);
  expect(after.kills).toBe(placed.kills);
  expect(after.skills).toEqual(placed.skills);
  expect(after.player.hp).toBe(placed.player.hp);
  expect(errors).toEqual([]);
});

test('a living boar enclosed by a solid cottage waits without attacking or teleporting after reload', async ({
  page,
}) => {
  const state = newGame();
  state.inventory.wood = 100;
  state.inventory.stone = 100;
  state.inventory.coin = 100;
  state.boars[0].hp = 31;
  // An accepted saved-property conflict, not a newly permitted placement.
  // Older saves can already contain an animal inside a solid footprint.
  state.buildings.push({
    id: 'existing-cottage',
    kind: 'cottage',
    x: 35,
    y: 27,
    condition: 100,
  });
  Object.assign(state.player, { x: 36.3, y: 27 });
  await seed(page, state);
  const placed = await readState(page);
  const before = await snapshot(page);
  expect(before.solid).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect
    .poll(async () => (await snapshot(page)).clock)
    .toBeGreaterThan(before.clock + 2);
  const waiting = await snapshot(page);
  expect(waiting).toMatchObject({
    x: before.x,
    y: before.y,
    hp: 31,
    looted: false,
    playerHp: before.playerHp,
    warn: 0,
    recovering: true,
    routeLength: 0,
  });
  expect((await readState(page)).inventory).toEqual(placed.inventory);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Save game', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  const loaded = await snapshot(page);
  await expect
    .poll(async () => (await snapshot(page)).clock)
    .toBeGreaterThan(loaded.clock + 1);
  expect(await snapshot(page)).toMatchObject({
    x: before.x,
    y: before.y,
    hp: 31,
    looted: false,
    playerHp: before.playerHp,
    warn: 0,
    recovering: true,
    routeLength: 0,
  });
  expect((await readState(page)).kills).toBe(placed.kills);
});

test('new solid plots cannot enclose a living boar or spend materials, while a field can still be reserved', async ({
  page,
}) => {
  const state = newGame();
  state.inventory.wood = 200;
  state.inventory.stone = 200;
  state.inventory.coin = 200;
  state.inventory.grain = 200;
  state.inventory.iron = 200;
  await seed(page, state);
  const before = await readState(page);
  for (const kind of ['cottage', 'forge'] as const) {
    const result = await reserve(page, kind, false);
    expect(result.message).toMatch(/animal|boar/i);
    expect(await readState(page)).toEqual(before);
  }
  await reserve(page, 'field');
  const placed = await readState(page);
  expect(placed.buildings).toHaveLength(1);
  expect(placed.buildings[0]).toMatchObject({
    kind: 'field',
    x: 35,
    y: 27,
    construction: { workSeconds: 0 },
  });
  expect(placed.boars).toEqual(before.boars);
});

test('E reaches saved remains sharing a field or cottage position and keeps the property after one harvest and reload', async ({
  page,
}) => {
  test.setTimeout(90000);
  for (const kind of ['field', 'cottage'] as const) {
    const state = newGame();
    state.clock = 100;
    Object.assign(state.player, { x: 35, y: 28.2 });
    Object.assign(state.boars[0], {
      x: 35,
      y: 27,
      hp: 0,
      looted: false,
      defeatedAt: 100,
    });
    state.buildings.push({
      id: `saved-${kind}`,
      kind,
      x: 35,
      y: 27,
      condition: 83,
    });
    if (kind === 'field') state.resources['harvest:saved-field'] = 1000;
    await seed(page, state);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.locator('#context')).toContainText(
      'Harvest boar remains',
    );
    await page.keyboard.press('e');
    await expect
      .poll(async () => (await readState(page)).boars[0].looted)
      .toBe(true);
    const harvested = await readState(page);
    expect(harvested.inventory.meat).toBe(state.inventory.meat + 3);
    expect(harvested.inventory.hide).toBe(state.inventory.hide + 2);
    expect(harvested.inventory.coin).toBe(state.inventory.coin);
    expect(harvested.kills).toBe(state.kills);
    expect(harvested.buildings).toEqual(state.buildings);
    await page.keyboard.press('e');
    if (kind === 'cottage') {
      await expect(page.getByRole('dialog')).toBeVisible();
      await expect(page.getByRole('dialog')).toContainText('Cottage storage');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toBeHidden();
    }
    expect((await readState(page)).inventory).toEqual(harvested.inventory);
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.reload();
    await expect(page.locator('#hud')).toBeVisible();
    const loaded = await readState(page);
    expect(loaded.boars[0]).toEqual(harvested.boars[0]);
    expect(loaded.buildings).toEqual(state.buildings);
    expect(loaded.inventory).toEqual(harvested.inventory);
    await expect(page.locator('#context')).not.toContainText(
      'Harvest boar remains',
    );
  }
});

test('full harvest stacks keep an overlapping cottage accessible so storing materials makes room for the remains', async ({
  page,
}) => {
  const state = newGame();
  state.clock = 100;
  state.inventory.hide = MAX_RESOURCE_COUNT;
  Object.assign(state.player, { x: 35, y: 28.2 });
  Object.assign(state.boars[0], {
    x: 35,
    y: 27,
    hp: 0,
    looted: false,
    defeatedAt: 100,
  });
  state.buildings.push({
    id: 'saved-cottage',
    kind: 'cottage',
    x: 35,
    y: 27,
    condition: 83,
  });
  await seed(page, state);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.locator('#context')).toContainText('Open cottage storage');
  await page.keyboard.press('e');
  await expect(
    page.getByRole('heading', { name: 'Cottage storage' }),
  ).toBeVisible();
  expect((await readState(page)).boars[0].looted).toBe(false);
  const deposit = page.locator(
    '[data-transfer=deposit][data-storage-item=hide]',
  );
  await deposit.locator('input').fill('2');
  await deposit.getByRole('button', { name: 'Deposit', exact: true }).click();
  expect((await readState(page)).inventory.hide).toBe(MAX_RESOURCE_COUNT - 2);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.locator('#context')).toContainText('Harvest boar remains');
  await page.keyboard.press('e');
  await expect
    .poll(async () => (await readState(page)).boars[0].looted)
    .toBe(true);
  const after = await readState(page);
  expect(after.inventory.hide).toBe(MAX_RESOURCE_COUNT);
  expect(after.inventory.meat).toBe(state.inventory.meat + 3);
  expect(after.storage.inventory.hide).toBe(2);
  expect(after.buildings).toEqual(state.buildings);
  expect(after.kills).toBe(state.kills);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  const loaded = await readState(page);
  expect(loaded.boars[0]).toEqual(after.boars[0]);
  expect(loaded.inventory).toEqual(after.inventory);
  expect(loaded.storage).toEqual(after.storage);
});
