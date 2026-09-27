import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import {
  newGame,
  parseSave,
  SAVE_BACKUP_SUFFIX,
  SAVE_KEY,
  type State,
} from '../../src/model';
import { BOAR_DEFINITIONS, type BoarId } from '../../src/wildlife';
import { SPAWN, type Point } from '../../src/world';
import { aimAt, readState, walkTo } from './gameplay-helpers';

// Large tests: prepared valid saves isolate independent actors. Combat,
// harvesting, map opening, movement and saving use ordinary inputs. The paired
// remains fixture intentionally puts two dead animals together; it is not
// evidence that their separate living territories overlap. Legacy cases adapt
// the frozen v11 fixture and disclose a cottage placed on the proposed home.
async function seed(page: Page, state: State) {
  state.started = true;
  expect(parseSave(JSON.stringify(state))).toEqual(state);
  await seedRaw(page, SAVE_KEY, JSON.stringify(state));
}

async function seedRaw(page: Page, key: string, raw: string) {
  await page.goto('/');
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key,
    raw,
  });
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
}

async function clickSpell(page: Page) {
  await page.mouse.down({ button: 'left' });
  await page.waitForTimeout(30);
  await page.mouse.up({ button: 'left' });
}

const boar = (state: State, id: BoarId) =>
  state.boars.find((entry) => entry.id === id)!;

async function runtimeView(page: Page, id: BoarId) {
  return page.evaluate(async (id) => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    const runtime = scene.boars.get(id);
    const camera = scene.cameras.main;
    const home = scene.safeBoarHome(runtime);
    const bounds = home && scene.boarRespawnBounds(runtime, home);
    const { currentWorldView } = await import(
      /* @vite-ignore */ new URL('./wildlife-respawn.ts', entry).href
    );
    const view = currentWorldView({
      scrollX: camera.scrollX,
      scrollY: camera.scrollY,
      width: camera.width,
      height: camera.height,
      zoom: camera.zoom,
    });
    return {
      visible: runtime.actor.image.visible as boolean,
      healthVisible: runtime.health.visible as boolean,
      captionVisible: runtime.caption.visible as boolean,
      caption: runtime.caption.text as string,
      captionScreenFontSize:
        parseFloat(runtime.caption.style.fontSize) *
        runtime.caption.scaleY *
        camera.zoom,
      healthScreenScale: runtime.health.scaleX * camera.zoom,
      pos: { ...runtime.pos } as Point,
      home: home ? ({ ...home } as Point) : undefined,
      homeValid: !!home && scene.boarCanOccupy(runtime, home.x, home.y),
      homeOnCamera:
        !!bounds &&
        bounds.x + bounds.width >= view.x &&
        bounds.x <= view.x + view.width &&
        bounds.y + bounds.height >= view.y &&
        bounds.y <= view.y + view.height,
      hp: scene.store.state.boars.find((boar: { id: string }) => boar.id === id)
        .hp as number,
    };
  }, id);
}

async function overviewWildlifePixels(page: Page) {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const { MAP_WIDTH, MAP_HEIGHT } = await import(
      /* @vite-ignore */ new URL('./world.ts', entry).href
    );
    const scene = game.scene.getScene('world');
    const canvas =
      document.querySelector<HTMLCanvasElement>('#local-map-canvas')!;
    const context = canvas.getContext('2d')!;
    const scale = Math.min(
      (canvas.width - 48) / ((MAP_WIDTH + MAP_HEIGHT) * 40),
      (canvas.height - 48) / ((MAP_WIDTH + MAP_HEIGHT) * 20),
    );
    return scene.store.state.boars.map(
      (saved: { id: string; x: number; y: number; hp: number }) => {
        const world = scene.project(saved.x, saved.y);
        const x =
          canvas.width / 2 + (world.x - (MAP_WIDTH - MAP_HEIGHT) * 20) * scale;
        const y =
          canvas.height / 2 + (world.y - (MAP_WIDTH + MAP_HEIGHT) * 10) * scale;
        let wildlifeColor = false;
        for (let py = Math.floor(y - 4); py <= Math.ceil(y + 4); py++) {
          for (let px = Math.floor(x - 4); px <= Math.ceil(x + 4); px++) {
            if (px < 0 || py < 0 || px >= canvas.width || py >= canvas.height)
              continue;
            const rgba = context.getImageData(px, py, 1, 1).data;
            if (rgba[0] === 228 && rgba[1] === 155 && rgba[2] === 127)
              wildlifeColor = true;
          }
        }
        return { id: saved.id, alive: saved.hp > 0, wildlifeColor };
      },
    ) as { id: string; alive: boolean; wildlifeColor: boolean }[];
  });
}

for (const definition of BOAR_DEFINITIONS) {
  test(`${definition.id} has its own health, map marker and Rime state through a real cast and reload`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const state = newGame();
    state.skills.magic = 60;
    state.leftHand = 'ember';
    state.spellAssignments.leftHand = 'rime';
    state.boars.forEach((entry) => {
      entry.hp = 50;
      entry.looted = false;
    });
    Object.assign(state.player, {
      x: definition.home.x + 1.8,
      y: definition.home.y,
    });
    await seed(page, state);
    await expect
      .poll(async () => (await runtimeView(page, definition.id)).healthVisible)
      .toBe(true);
    await expect
      .poll(async () => (await runtimeView(page, definition.id)).caption)
      .toContain(`${definition.label} · 50/50`);

    await page.keyboard.press('m');
    await expect(page.locator('#local-map-canvas')).toBeVisible();
    await expect
      .poll(async () =>
        (await overviewWildlifePixels(page)).every(
          (marker) => marker.alive && marker.wildlifeColor,
        ),
      )
      .toBe(true);
    if (definition.id === 'boar')
      await page.screenshot({ path: 'test-results/t026-three-boar-map.png' });
    await page.keyboard.press('Escape');

    await aimAt(page, boar(await readState(page), definition.id));
    await clickSpell(page);
    await expect
      .poll(async () => boar(await readState(page), definition.id).hp)
      .toBe(40);
    await expect(
      page.locator(`#effect-boarSlow-${definition.id}`),
    ).toContainText(`Rime · ${definition.label}`);
    await page.keyboard.press('i');
    const hit = await readState(page);
    expect(boar(hit, definition.id).slow).toBeGreaterThan(0);
    expect(
      hit.boars
        .filter((entry) => entry.id !== definition.id)
        .map(({ hp, slow }) => ({ hp, slow })),
    ).toEqual([
      { hp: 50, slow: 0 },
      { hp: 50, slow: 0 },
    ]);
    expect(hit.skills.magic).toBe(61);
    expect(hit.inventory.coin).toBe(state.inventory.coin);
    expect(hit.kills).toBe(state.kills);
    const pausedSlow = boar(hit, definition.id).slow;
    await page.waitForTimeout(400);
    expect(boar(await readState(page), definition.id).slow).toBe(pausedSlow);
    expect((await runtimeView(page, definition.id)).caption).toContain('40/50');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.reload();
    await expect(page.locator('#hud')).toBeVisible();
    const restored = await readState(page);
    expect(boar(restored, definition.id).hp).toBe(40);
    expect(restored.boars.every((entry) => entry.slow === 0)).toBe(true);
    expect(
      restored.boars
        .filter((entry) => entry.id !== definition.id)
        .every((entry) => entry.hp === 50),
    ).toBe(true);
    await expect(page.locator('[data-effect^="boarSlow-"]')).toHaveCount(0);
    await page.screenshot({
      path: `test-results/t026-${definition.id}-health.png`,
    });
    expect(errors).toEqual([]);
  });
}

test('E harvests only the selected one of two prepared remains and preserves the other through save/reload', async ({
  page,
}) => {
  const state = newGame();
  state.clock = 100;
  Object.assign(state.player, { x: 35.1, y: 27.2 });
  Object.assign(boar(state, 'boar'), {
    x: 35,
    y: 27,
    hp: 0,
    looted: false,
    defeatedAt: 100,
  });
  Object.assign(boar(state, 'boar-north'), {
    x: 35.8,
    y: 27,
    hp: 0,
    looted: false,
    defeatedAt: 100,
  });
  await seed(page, state);
  await expect(page.locator('#context')).toContainText('Harvest boar remains');
  expect((await runtimeView(page, 'boar')).caption).toContain('Remains');
  expect((await runtimeView(page, 'boar-north')).caption).toContain('Remains');
  await page.keyboard.press('e');
  await expect
    .poll(async () => boar(await readState(page), 'boar').looted)
    .toBe(true);
  const first = await readState(page);
  expect(boar(first, 'boar-north')).toEqual(boar(state, 'boar-north'));
  expect(first.inventory.meat).toBe(state.inventory.meat + 3);
  expect(first.inventory.hide).toBe(state.inventory.hide + 2);
  expect(first.inventory.coin).toBe(state.inventory.coin);
  expect(first.kills).toBe(state.kills);
  // The other unharvested body is now unobscured by the first prepared corpse.
  await page.screenshot({ path: 'test-results/t026-unharvested-remains.png' });
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect(boar(await readState(page), 'boar-north')).toEqual(
    boar(state, 'boar-north'),
  );
  await expect(page.locator('#context')).toContainText('Harvest boar remains');
  await page.keyboard.press('e');
  await expect
    .poll(async () => boar(await readState(page), 'boar-north').looted)
    .toBe(true);
  const second = await readState(page);
  expect(second.inventory.meat).toBe(state.inventory.meat + 6);
  expect(second.inventory.hide).toBe(state.inventory.hide + 4);
  expect(second.inventory.coin).toBe(state.inventory.coin);
  expect(second.kills).toBe(state.kills);
  await page.keyboard.press('e');
  expect((await readState(page)).inventory).toEqual(second.inventory);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect(
    (await readState(page)).boars
      .filter((entry) => ['boar', 'boar-north'].includes(entry.id))
      .every((entry) => entry.looted),
  ).toBe(true);
  expect((await readState(page)).inventory).toEqual(second.inventory);
});

for (const definition of BOAR_DEFINITIONS.filter(({ id }) => id !== 'boar')) {
  test(`v11 near ${definition.id} keeps its first arrival absent until the player leaves the view and property buffer`, async ({
    page,
  }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width: 900, height: 700 });
    const legacy = JSON.parse(
      readFileSync(
        new URL('../fixtures/save-v11.json', import.meta.url),
        'utf8',
      ),
    ) as Record<string, unknown>;
    const parcel = {
      id: 'old-cottage-at-new-hollow',
      kind: 'cottage',
      ...definition.home,
      condition: 100,
    };
    legacy.player = {
      ...(legacy.player as State['player']),
      x: definition.home.x + 0.9,
      y: definition.home.y,
    };
    legacy.buildings = [parcel];
    const raw = JSON.stringify(legacy);
    const migratedFixture = parseSave(raw);
    const oldKey = 'ascension.save.v11';
    await seedRaw(page, oldKey, raw);
    await page.keyboard.press('i');
    const before = await readState(page);
    expect(boar(before, definition.id)).toMatchObject({
      hp: 0,
      looted: true,
      defeatedAt: -9999,
    });
    const held = await runtimeView(page, definition.id);
    expect(held.visible).toBe(false);
    expect(held.homeValid).toBe(true);
    expect(held.homeOnCamera).toBe(true);
    expect(held.home).not.toEqual(definition.home);
    expect(
      Math.hypot(held.home!.x - parcel.x, held.home!.y - parcel.y),
    ).toBeGreaterThanOrEqual(2);
    expect(before.buildings).toEqual(migratedFixture.buildings);
    expect(before.inventory).toEqual(migratedFixture.inventory);
    expect(before.kills).toBe(migratedFixture.kills);
    expect(
      await page.evaluate((key) => localStorage.getItem(key), oldKey),
    ).toBe(raw);
    expect(
      await page.evaluate(
        (key) => localStorage.getItem(key),
        oldKey + SAVE_BACKUP_SUFFIX,
      ),
    ).toBe(raw);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    expect(boar(await readState(page), definition.id).hp).toBe(0);
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.reload();
    await expect(page.locator('#hud')).toBeVisible();
    expect(boar(await readState(page), definition.id).hp).toBe(0);

    await walkTo(page, SPAWN, 0.9);
    // Responsive zoom keeps a wide world view. The northern replacement home
    // can still be on camera at the village spawn, so verify the gate and keep
    // walking down the existing homestead road until its full bounds are out.
    if (definition.id === 'boar-north') {
      if ((await runtimeView(page, definition.id)).homeOnCamera)
        expect(boar(await readState(page), definition.id).hp).toBe(0);
      await walkTo(page, { x: 20, y: 27 }, 0.9);
    }
    await expect
      .poll(async () => (await runtimeView(page, definition.id)).homeOnCamera)
      .toBe(false);
    await expect
      .poll(async () => boar(await readState(page), definition.id).hp)
      .toBe(50);
    const arrived = await readState(page);
    const arrival = await runtimeView(page, definition.id);
    expect(arrival.visible).toBe(true);
    expect(arrival.homeValid).toBe(true);
    expect(arrival.homeOnCamera).toBe(false);
    expect(
      Math.hypot(
        arrived.player.x - arrival.home!.x,
        arrived.player.y - arrival.home!.y,
      ),
    ).toBeGreaterThan(5);
    expect(arrived.inventory).toEqual(before.inventory);
    expect(arrived.kills).toBe(before.kills);
    expect(arrived.buildings).toEqual(before.buildings);
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.reload();
    await expect(page.locator('#hud')).toBeVisible();
    expect(boar(await readState(page), definition.id).hp).toBe(50);
    await walkTo(page, arrival.home!, 2.5);
    await expect
      .poll(async () => (await runtimeView(page, definition.id)).healthVisible)
      .toBe(true);
    const compact = await runtimeView(page, definition.id);
    expect(compact.caption).toContain(definition.label);
    expect(compact.captionScreenFontSize).toBeGreaterThanOrEqual(13);
    expect(compact.healthScreenScale).toBeCloseTo(1, 5);
    expect((await readState(page)).inventory.coin).toBe(before.inventory.coin);
    await page.screenshot({
      path: `test-results/t026-${definition.id}-safe-arrival.png`,
    });
  });
}

test('a newly reserved field lets a blocked living boar walk to valid ground but never moves or consumes remains', async ({
  page,
}) => {
  test.setTimeout(90000);
  for (const alive of [true, false]) {
    const state = newGame();
    state.inventory.wood = 100;
    state.inventory.grain = 100;
    Object.assign(boar(state, 'boar'), {
      hp: alive ? 50 : 0,
      looted: false,
      defeatedAt: 0,
    });
    await seed(page, state);
    await page.keyboard.press('i');
    await expect(page.getByRole('dialog')).toBeVisible();
    const before = await readState(page);
    expect(
      Math.hypot(boar(before, 'boar').x - 35, boar(before, 'boar').y - 27),
    ).toBeLessThan(2);
    // Explicit boundary fixture: reserve the field through the ordinary model
    // action while paused, then sync building visuals without a full scene sync.
    // Recovery must notice a live property change without requiring reload.
    const reserved = await page.evaluate(async () => {
      const entry = (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src;
      const { game } = await import(/* @vite-ignore */ entry);
      const scene = game.scene.getScene('world');
      const result = scene.store.act({
        type: 'build',
        kind: 'field',
        x: 35,
        y: 27,
      });
      scene.syncBuildings();
      return { ok: result.ok, message: result.message };
    });
    expect(reserved.ok, reserved.message).toBe(true);
    const placed = await readState(page);
    expect(
      placed.buildings.find((building) => building.kind === 'field'),
    ).toMatchObject({ x: 35, y: 27, construction: { workSeconds: 0 } });
    expect(boar(placed, 'boar')).toEqual(boar(before, 'boar'));
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    if (alive) {
      await expect
        .poll(async () => {
          const saved = boar(await readState(page), 'boar');
          return Math.hypot(saved.x - 35, saved.y - 27);
        })
        .toBeGreaterThanOrEqual(2);
      const after = await readState(page);
      const runtime = await runtimeView(page, 'boar');
      expect(runtime.homeValid).toBe(true);
      expect(boar(after, 'boar').hp).toBe(50);
      expect(boar(after, 'boar').looted).toBe(false);
      expect(after.inventory).toEqual(placed.inventory);
      expect(after.kills).toBe(before.kills);
    } else {
      await expect
        .poll(async () => (await readState(page)).clock)
        .toBeGreaterThan(placed.clock + 0.2);
      expect(boar(await readState(page), 'boar')).toEqual(boar(before, 'boar'));
      expect((await runtimeView(page, 'boar')).visible).toBe(true);
      await page.getByRole('button', { name: 'Save', exact: true }).click();
      await page.reload();
      await expect(page.locator('#hud')).toBeVisible();
      expect(boar(await readState(page), 'boar')).toEqual(boar(before, 'boar'));
      expect((await readState(page)).inventory).toEqual(placed.inventory);
    }
  }
});
