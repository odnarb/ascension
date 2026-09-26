import { expect, test, type Page } from '@playwright/test';
import { newGame, SAVE_KEY, type State } from '../../src/model';
import { createEquipment } from '../../src/equipment';
import { fixtures, type Point } from '../../src/world';
import { readState } from './gameplay-helpers';

// Prepared saves isolate height integration. Browser evaluation observes the
// scene; all movement, gathering, placement, storage and saves use real inputs.
async function seed(page: Page, state: State) {
  state.started = true;
  await page.goto('/');
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: SAVE_KEY,
    raw: JSON.stringify(state),
  });
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
}

async function groundView(page: Page, fixtureId?: string) {
  return page.evaluate(async (fixtureId) => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    const player = scene.store.state.player;
    const fixture = fixtureId && scene.fixtureImages.get(fixtureId);
    const shadow = fixtureId && scene.fixtureShadows.get(fixtureId);
    type Bounds = { x: number; y: number; width: number; height: number };
    const rectangle = ({ x, y, width, height }: Bounds) => ({
      x,
      y,
      width,
      height,
    });
    const signs = scene.wayfinding
      .filter((entry: { panel: { visible: boolean } }) => entry.panel.visible)
      .map(
        (entry: {
          sign: { id: string; entries: unknown[] };
          panel: { x: number; y: number; scaleX: number; scaleY: number };
        }) => ({
          id: entry.sign.id,
          // Graphics has no painted bounds: include the full visible board,
          // not just the narrower Text children reported by Container.getBounds.
          bounds: {
            x: entry.panel.x - 122 * entry.panel.scaleX,
            y:
              entry.panel.y -
              (entry.sign.entries.length * 24 + 18) * entry.panel.scaleY,
            width: 244 * entry.panel.scaleX,
            height: (entry.sign.entries.length * 24 + 18) * entry.panel.scaleY,
          },
        }),
      );
    return {
      player: { x: player.x, y: player.y },
      projected: scene.project(player.x, player.y),
      height: scene.terrain.heightAt(player.x, player.y),
      hero: { x: scene.hero.image.x, y: scene.hero.image.y },
      heroBounds: rectangle(scene.hero.image.getBounds()),
      signs: signs as { id: string; bounds: Bounds }[],
      shadow: { x: scene.hero.shadow.x, y: scene.hero.shadow.y },
      jump: scene.jumpTime,
      zoom: scene.cameras.main.zoom,
      activeGather: scene.activeGather?.id ?? null,
      fixture: fixture
        ? { x: fixture.x, y: fixture.y, depleted: fixture.getData('depleted') }
        : null,
      fixtureShadow: shadow ? { x: shadow.x, y: shadow.y } : null,
    };
  }, fixtureId);
}

async function canvasPoint(page: Page, world: Point, offsetY = 0) {
  return page.evaluate(
    async ({ world, offsetY }) => {
      const entry = (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src;
      const { game } = await import(/* @vite-ignore */ entry);
      const scene = game.scene.getScene('world');
      const camera = scene.cameras.main;
      const rect = game.canvas.getBoundingClientRect();
      const ground = scene.project(world.x, world.y);
      const screen = camera.matrix.transformPoint(
        ground.x - camera.scrollX,
        ground.y + offsetY - camera.scrollY,
      );
      return { x: rect.left + screen.x, y: rect.top + screen.y };
    },
    { world, offsetY },
  );
}

async function heldUntil(
  page: Page,
  key: string,
  predicate: (state: State) => boolean,
) {
  await page.keyboard.down(key);
  try {
    await expect
      .poll(async () => predicate(await readState(page)), {
        timeout: 10_000,
        intervals: [40],
      })
      .toBe(true);
  } finally {
    await page.keyboard.up(key);
  }
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 900, height: 700 },
]) {
  test(`walks up and down the upland stairs with grounded feet at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const state = newGame();
    Object.assign(state.player, { x: 35.1, y: 11.8 });
    await seed(page, state);
    await heldUntil(page, 'd', (s) => s.player.x >= 36.4);
    const stair = await groundView(page);
    expect(stair.height).toBeGreaterThan(8);
    expect(stair.height).toBeLessThan(32);
    expect(stair.hero.x).toBeCloseTo(stair.projected.x, 3);
    expect(stair.hero.y).toBeCloseTo(stair.projected.y, 3);
    expect(stair.shadow.y).toBeCloseTo(stair.projected.y, 3);
    expect(stair.zoom).toBeGreaterThanOrEqual(0.65);
    await page.waitForTimeout(250);
    const reading = await groundView(page);
    expect(
      reading.signs.length,
      'the nearby direction sign is visible',
    ).toBeGreaterThan(0);
    for (const sign of reading.signs) {
      const a = sign.bounds,
        b = reading.heroBounds;
      expect(
        a.x + a.width <= b.x ||
          b.x + b.width <= a.x ||
          a.y + a.height <= b.y ||
          b.y + b.height <= a.y,
        `direction sign ${sign.id} leaves the traveler visible`,
      ).toBe(true);
    }
    await page.screenshot({
      path: `test-results/terrain-stairs-${viewport.width}.png`,
    });
    await heldUntil(page, 'd', (s) => s.player.x >= 38.1);
    const upper = await groundView(page);
    expect(upper.height).toBe(32);
    expect(upper.hero.y).toBeCloseTo(
      (upper.player.x + upper.player.y) * 20 - 32,
      3,
    );
    expect(upper.shadow.y).toBeCloseTo(upper.hero.y, 3);
    await heldUntil(page, 'a', (s) => s.player.x <= 35.3);
    expect((await groundView(page)).height).toBe(0);
  });
}

test('cliffs reject ordinary, jumping and corner movement while allowing movement along their base', async ({
  page,
}) => {
  for (const jump of [false, true]) {
    const state = newGame();
    Object.assign(state.player, { x: 37.2, y: 14 });
    await seed(page, state);
    if (jump) {
      await page.keyboard.press('Space');
      await expect
        .poll(async () => (await groundView(page)).jump)
        .toBeGreaterThan(0);
    }
    await page.keyboard.down('s');
    await page.waitForTimeout(500);
    await page.keyboard.up('s');
    const stopped = await readState(page);
    expect(stopped.player.x).toBeLessThan(37.5);
    expect(stopped.player.y).toBeGreaterThan(14.2);
    expect((await groundView(page)).height).toBe(0);
    if (!jump)
      await page.screenshot({ path: 'test-results/terrain-lower-cliff.png' });
  }
  const corner = newGame();
  Object.assign(corner.player, { x: 37.2, y: 5.2 });
  await seed(page, corner);
  await page.keyboard.down('s');
  await page.waitForTimeout(500);
  await page.keyboard.up('s');
  const stopped = await readState(page);
  expect(stopped.player.x < 37.5 || stopped.player.y < 5.5).toBe(true);
  expect((await groundView(page)).height).toBe(0);
});

test('elevated placement picks the visible cell and rejects a cliff footprint without spending materials', async ({
  page,
}) => {
  const state = newGame();
  Object.assign(state.player, { x: 38.4, y: 9.3 });
  state.inventory.wood = 10;
  state.inventory.grain = 4;
  await seed(page, state);
  await page.keyboard.press('b');
  await page.locator('[data-build=field]').click();
  // This point is halfway down the visible east cliff, below its raised top.
  const face = await canvasPoint(page, { x: 42.5, y: 9 }, -16);
  await page.mouse.click(face.x, face.y);
  await expect(page.locator('#toast')).toContainText(
    'away from cliffs and stairs',
  );
  expect((await readState(page)).buildings).toEqual([]);
  const cliff = await canvasPoint(page, { x: 40, y: 20 });
  await page.mouse.click(cliff.x, cliff.y);
  expect((await readState(page)).buildings).toEqual([]);
  expect((await readState(page)).inventory.wood).toBe(10);
  const site = await canvasPoint(page, { x: 40, y: 9 });
  await page.mouse.click(site.x, site.y);
  await expect
    .poll(async () => (await readState(page)).buildings.length)
    .toBe(1);
  expect((await readState(page)).buildings[0]).toMatchObject({
    kind: 'field',
    x: 40,
    y: 9,
    construction: { workSeconds: 0 },
  });
  expect((await groundView(page)).height).toBe(32);
  await page.keyboard.press('e');
  await expect
    .poll(
      async () =>
        (await readState(page)).buildings[0].construction!.workSeconds,
    )
    .toBeGreaterThan(0.3);
  await page.keyboard.press('Escape');
  const progress = (await readState(page)).buildings[0].construction!
    .workSeconds;
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#context')).toContainText('Resume field');
  expect((await readState(page)).buildings[0].construction!.workSeconds).toBe(
    progress,
  );
  expect((await groundView(page)).height).toBe(32);
  await page.screenshot({ path: 'test-results/terrain-elevated-field.png' });
});

test('gathering rejects the ramp cliff and keeps elevated ore, depletion and shadows on the plateau', async ({
  page,
}) => {
  const blocked = newGame();
  Object.assign(blocked.player, { x: 36, y: 8.8 });
  await seed(page, blocked);
  await page.keyboard.press('e');
  expect((await groundView(page)).activeGather).toBeNull();
  expect((await readState(page)).inventory.iron).toBe(0);
  const ore = fixtures.find(
    (fixture) =>
      fixture.kind === 'iron' && fixture.x === 40 && fixture.y === 11,
  )!;
  const state = newGame();
  Object.assign(state.player, { x: 39.1, y: 11 });
  const pickaxe = createEquipment(state, 'stone-pickaxe');
  state.equipmentSlots.rightHand = pickaxe.uid;
  state.rightHand = 'axe';
  await seed(page, state);
  await expect(page.locator('#context')).toContainText('Mine iron ore');
  const ready = await groundView(page, ore.id);
  expect(ready.fixture?.y).toBe((ore.x + ore.y) * 20 - 32);
  expect(ready.fixtureShadow?.y).toBe(ready.fixture?.y);
  await page.keyboard.press('e');
  await expect
    .poll(async () => (await groundView(page)).activeGather)
    .toBe(ore.id);
  await expect
    .poll(async () => (await readState(page)).inventory.iron, {
      timeout: 15_000,
    })
    .toBeGreaterThan(0);
  const depleted = await groundView(page, ore.id);
  expect(depleted.fixture?.depleted).toBe(true);
  expect(depleted.fixture?.y).toBe(ready.fixture?.y);
  expect(depleted.fixtureShadow?.y).toBe(ready.fixtureShadow?.y);
  await page.screenshot({ path: 'test-results/terrain-elevated-ore.png' });
});

test('older cliff-edge property keeps its coordinates, storage, saved work and usable frontage', async ({
  page,
}) => {
  const state = newGame();
  Object.assign(state.player, { x: 36.9, y: 14 });
  Object.assign(state.journey.home, { x: 36.9, y: 14 });
  state.buildings.push(
    { id: 'old-cottage', kind: 'cottage', x: 37.8, y: 14, condition: 67 },
    {
      id: 'old-field',
      kind: 'field',
      x: 40,
      y: 9,
      condition: 82,
      construction: { workSeconds: 7 },
    },
  );
  state.storage.inventory.wood = 13;
  const savedTool = createEquipment(state, 'stone-pickaxe');
  savedTool.quality = 'Fine';
  savedTool.condition = 42;
  state.storage.equipment.push(savedTool);
  state.equipment = state.equipment.filter(
    (item) => item.uid !== savedTool.uid,
  );
  await seed(page, state);
  await expect(page.locator('#context')).toContainText('Open cottage storage');
  expect((await groundView(page, 'copper-7')).fixture?.y).toBe((40 + 11) * 20);
  await page.keyboard.press('e');
  await expect(
    page.getByRole('heading', { name: 'Cottage storage' }),
  ).toBeVisible();
  const withdrawal = page.locator(
    '[data-transfer=withdraw][data-storage-item=wood]',
  );
  await withdrawal.locator('input').fill('1');
  await withdrawal
    .getByRole('button', { name: 'Withdraw', exact: true })
    .click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#context')).toContainText('Open cottage storage');
  const restored = await readState(page);
  expect(restored.buildings).toEqual(state.buildings);
  expect(restored.journey.home).toEqual(state.journey.home);
  expect(restored.player.x).toBe(state.player.x);
  expect(restored.player.y).toBe(state.player.y);
  expect(restored.storage.inventory.wood).toBe(12);
  expect(restored.inventory.wood).toBe(1);
  expect(restored.storage.equipment).toEqual([savedTool]);
  await page.screenshot({
    path: 'test-results/terrain-preserved-property.png',
  });
});

test('Canvas renderer clips lower-ground actors behind cliffs and leaves plateau actors visible', async ({
  page,
}) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // Change only this browser fixture: production keeps automatic selection.
  await page.route('**/src/main.ts*', async (route) => {
    const response = await route.fetch();
    const source = await response.text();
    expect(source).toContain('Phaser.AUTO');
    await route.fulfill({
      response,
      body: source.replace('Phaser.AUTO', 'Phaser.CANVAS'),
    });
  });
  const maskState = () =>
    page.evaluate(async () => {
      const entry = (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src;
      const { game } = await import(/* @vite-ignore */ entry);
      const scene = game.scene.getScene('world');
      const mask = scene.hero.image.mask;
      const geometry = scene.terrainMasks.get(scene.hero.image);
      let transformProbe = null;
      if (mask) {
        const canvas = document.createElement('canvas');
        canvas.width = 1440;
        canvas.height = 900;
        const context = canvas.getContext('2d')!;
        context.translate(31, 47);
        context.scale(0.65, 0.85);
        const matrix = () => {
          const { a, b, c, d, e, f } = context.getTransform();
          return { a, b, c, d, e, f };
        };
        const before = matrix();
        // Probe the real callbacks on an unattached canvas; do not alter the
        // live renderer's transform or clip stack while observing a frame.
        const renderer = { currentContext: context };
        mask.preRenderCanvas(renderer, scene.hero.image, scene.cameras.main);
        const during = matrix();
        mask.postRenderCanvas(renderer);
        transformProbe = { before, during, after: matrix() };
      }
      return {
        rendererType: game.renderer.type,
        canvasContext:
          game.renderer.currentContext instanceof CanvasRenderingContext2D,
        heroVisible: scene.hero.image.visible,
        maskActive: !!mask,
        inverted: mask?.invertAlpha ?? false,
        polygons: geometry?.polygons.length ?? 0,
        shadowSharesMask: !!mask && scene.hero.shadow.mask === mask,
        markerSharesMask: !!mask && scene.marker.mask === mask,
        transformProbe,
        height: scene.terrain.heightAt(
          scene.store.state.player.x,
          scene.store.state.player.y,
        ),
      };
    });
  const low = newGame();
  Object.assign(low.player, { x: 37.2, y: 14 });
  await seed(page, low);
  await page.keyboard.down('s');
  await page.waitForTimeout(500);
  await page.keyboard.up('s');
  const stopped = await readState(page);
  expect(stopped.player.x).toBeLessThan(37.5);
  expect(stopped.player.y).toBeGreaterThan(14.2);
  const lowerMask = await maskState();
  // Phaser.CANVAS is 1; also verify the actual rendering context, not config alone.
  expect(lowerMask.rendererType).toBe(1);
  expect(lowerMask.canvasContext).toBe(true);
  expect(lowerMask).toMatchObject({
    heroVisible: true,
    maskActive: true,
    inverted: true,
    shadowSharesMask: true,
    markerSharesMask: true,
    height: 0,
  });
  expect(lowerMask.polygons).toBeGreaterThan(0);
  expect(lowerMask.transformProbe).not.toBeNull();
  expect(lowerMask.transformProbe!.during).toEqual(
    lowerMask.transformProbe!.before,
  );
  expect(lowerMask.transformProbe!.after).toEqual(
    lowerMask.transformProbe!.before,
  );
  await page.waitForTimeout(250);
  await page.screenshot({
    path: 'test-results/terrain-canvas-lower-cliff.png',
  });

  const upper = newGame();
  Object.assign(upper.player, { x: 41, y: 12 });
  await seed(page, upper);
  await page.keyboard.down('d');
  await page.waitForTimeout(250);
  await page.keyboard.up('d');
  expect((await readState(page)).player.x).toBeGreaterThan(upper.player.x);
  expect(await maskState()).toMatchObject({
    rendererType: 1,
    canvasContext: true,
    heroVisible: true,
    maskActive: false,
    height: 32,
  });
  const plateau = await groundView(page);
  expect(plateau.hero.y).toBeCloseTo(plateau.projected.y, 3);
  expect(plateau.shadow.y).toBeCloseTo(plateau.projected.y, 3);
  await page.waitForTimeout(250);
  await page.screenshot({ path: 'test-results/terrain-canvas-plateau.png' });
  expect(errors).toEqual([]);
});
