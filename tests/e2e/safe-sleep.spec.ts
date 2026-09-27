import { expect, test, type Page } from '@playwright/test';
import {
  maxHp,
  maxMana,
  maxStamina,
  newGame,
  parseSave,
  SAVE_KEY,
  type State,
} from '../../src/model';
import { aimAt, readState, walkTo } from './gameplay-helpers';

// Prepared valid saves isolate sleep and respawn. Sleep, movement, resizing,
// combat, harvesting and saving use normal controls. The two explicit paused
// fixtures below inject a threat and probe camera edges before the next frame;
// neither is campaign/progression evidence.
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
}

function recovered(looted: boolean) {
  const state = newGame();
  state.clock = 100;
  state.boars[0].defeatedAt = 0;
  state.boars[0].hp = 0;
  state.boars[0].looted = looted;
  return state;
}

async function sceneState(page: Page) {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    const camera = scene.cameras.main;
    const home = scene.safeBoarHome(scene.boars.get('boar'));
    const bounds =
      home && scene.boarRespawnBounds(scene.boars.get('boar'), home);
    return {
      visible: scene.boars.get('boar').actor.image.visible,
      home,
      bounds: bounds && {
        x: bounds.x,
        y: bounds.y,
        width: bounds.width,
        height: bounds.height,
      },
      camera: {
        scrollX: camera.scrollX,
        scrollY: camera.scrollY,
        width: camera.width,
        height: camera.height,
        zoom: camera.zoom,
      },
      boarMood: scene.boars.get('boar').mood,
      boarWarn: scene.boars.get('boar').warn,
      boarAttack: scene.boars.get('boar').attack,
      bossEngaged: scene.bossEngaged,
      bossMotion: structuredClone(scene.bossMotion),
    };
  });
}

test('a safe hearth day restores capped vitals without working construction or consuming remains', async ({
  page,
}) => {
  const state = recovered(false);
  Object.assign(state.player, { x: 20, y: 16.8, hp: 31, mana: 4, stamina: 7 });
  state.buildings.push({
    id: 'family-field',
    kind: 'field',
    x: 23,
    y: 33,
    condition: 82,
    construction: { workSeconds: 7 },
  });
  await seed(page, state);
  await expect(page.locator('#context')).toContainText('Rest by the hearth');
  await page.keyboard.press('e');
  await expect(page.locator('[data-rest="day"]')).toBeVisible();
  const before = await readState(page);
  await page
    .getByRole('button', { name: 'Sleep one day', exact: true })
    .click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.keyboard.press('i');
  const after = await readState(page);
  expect(after.clock - before.clock).toBeGreaterThanOrEqual(4320);
  expect(after.clock - before.clock).toBeLessThan(4322);
  expect(after.day).toBe(before.day + 1);
  expect(after.journey.ageDays).toBe(before.journey.ageDays + 1);
  expect(after.player.hp).toBe(maxHp(after));
  expect(after.player.mana).toBe(maxMana(after));
  expect(after.player.stamina).toBe(maxStamina(after));
  expect(after.buildings).toEqual(before.buildings);
  expect(after.boars[0]).toEqual(before.boars[0]);
  expect(after.boars[0].defeatedAt).toBe(before.boars[0].defeatedAt);
  expect(after.inventory).toEqual(before.inventory);
  expect(after.kills).toBe(before.kills);
  // Unharvested remains now retain a visible, still body until E collects them.
  expect((await sceneState(page)).visible).toBe(true);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await readState(page)).boars[0]).toEqual(before.boars[0]);
  expect((await readState(page)).buildings).toEqual(before.buildings);
  await page.screenshot({ path: 'test-results/safe-sleep-rested.png' });
});

test('a rejected sleep keeps the hearth menu, world state and encounter motion unchanged', async ({
  page,
}) => {
  const state = newGame();
  Object.assign(state.player, { x: 20, y: 16.8, hp: 37 });
  await seed(page, state);
  await page.keyboard.press('e');
  await expect(page.locator('[data-rest="day"]')).toBeVisible();
  // Wildlife cannot naturally enter the protected hearth. Inject the threat
  // only after the genuine menu opens, while game time and movement are paused.
  await page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    const player = scene.store.state.player;
    const threat = { x: player.x + 2, y: player.y };
    Object.assign(scene.store.state.boars[0], threat, {
      hp: 41,
      looted: false,
    });
    scene.boars.get('boar').pos = threat;
    scene.boars.get('boar').mood = 'chase';
    scene.boars.get('boar').warn = 0.4;
    scene.boars.get('boar').attack = 0.7;
    scene.bossEngaged = true;
    scene.bossMotion.phase = 'recover';
  });
  const before = await readState(page);
  const motion = await sceneState(page);
  await page
    .getByRole('button', { name: 'Sleep one day', exact: true })
    .click();
  await expect(page.locator('[data-rest-feedback]')).toContainText(
    'nearby threats',
  );
  await expect(page.locator('[data-rest="day"]')).toBeVisible();
  expect(await readState(page)).toEqual(before);
  const failed = await sceneState(page);
  expect(failed.boarMood).toBe(motion.boarMood);
  expect(failed.boarWarn).toBe(motion.boarWarn);
  expect(failed.boarAttack).toBe(motion.boarAttack);
  expect(failed.bossEngaged).toBe(true);
  expect(failed.bossMotion).toEqual(motion.bossMotion);
  await page.screenshot({ path: 'test-results/safe-sleep-rejected.png' });
});

test('expired harvested wildlife stays absent near the player through movement, resize and reload', async ({
  page,
}) => {
  const state = recovered(true);
  Object.assign(state.player, { x: 34, y: 27 });
  await seed(page, state);
  const before = await readState(page);
  await page.keyboard.down('a');
  await page.waitForTimeout(250);
  await page.keyboard.up('a');
  expect((await readState(page)).player.x).not.toBe(before.player.x);
  expect((await readState(page)).boars[0]).toMatchObject({
    hp: 0,
    looted: true,
  });
  await page.setViewportSize({ width: 900, height: 700 });
  await expect
    .poll(async () => (await sceneState(page)).camera.width)
    .toBe(900);
  await page.waitForTimeout(300);
  expect((await readState(page)).boars[0]).toMatchObject({
    hp: 0,
    looted: true,
  });
  expect((await sceneState(page)).visible).toBe(false);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await readState(page)).boars[0]).toMatchObject({
    hp: 0,
    looted: true,
  });
  expect((await sceneState(page)).visible).toBe(false);
  expect((await readState(page)).inventory).toEqual(before.inventory);
  await page.screenshot({
    path: 'test-results/safe-sleep-near-player-900.png',
  });
});

// A paused camera fixture probes the first update immediately after current
// scroll/zoom changes, before Phaser refreshes camera.worldView on rendering.
async function cameraGate(
  page: Page,
  mode: 'body-overlap' | 'zoom-out' | 'clear',
) {
  return page.evaluate(async (mode) => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const { currentWorldView } = await import(
      /* @vite-ignore */ new URL('./wildlife-respawn.ts', entry).href
    );
    const scene = game.scene.getScene('world');
    const camera = scene.cameras.main;
    const home = scene.safeBoarHome(scene.boars.get('boar'));
    if (!home) throw Error('Prepared habitat must have a connected home.');
    const point = scene.project(home.x, home.y);
    const bounds = scene.boarRespawnBounds(scene.boars.get('boar'), home);
    const bodyEdge = (point.x + bounds.right) / 2;
    camera.setZoom(mode === 'zoom-out' ? 0.65 : 1);
    camera.setScroll(
      mode === 'clear' ? bounds.right + 20 : bodyEdge + 2,
      point.y - camera.height / 2,
    );
    const view = currentWorldView(camera);
    const overlaps = !(
      bounds.right < view.x ||
      bounds.x > view.x + view.width ||
      bounds.bottom < view.y ||
      bounds.y > view.y + view.height
    );
    const footInside =
      point.x >= view.x &&
      point.x <= view.x + view.width &&
      point.y >= view.y &&
      point.y <= view.y + view.height;
    const before = structuredClone(scene.store.state.boars[0]);
    scene.updateBoar(scene.boars.get('boar'), 0, false);
    return {
      view,
      overlaps,
      footInside,
      playerDistance: Math.hypot(
        scene.store.state.player.x - home.x,
        scene.store.state.player.y - home.y,
      ),
      before,
      after: structuredClone(scene.store.state.boars[0]),
      visible: scene.boars.get('boar').actor.image.visible,
      home,
    };
  }, mode);
}

test('full body bounds and current camera inputs gate respawn, then the returned animal rewards once', async ({
  page,
}) => {
  test.setTimeout(100_000);
  const state = recovered(true);
  Object.assign(state.player, { x: 36, y: 21 });
  state.leftHand = 'ember';
  await seed(page, state);
  await page.keyboard.press('i');
  await expect(page.getByRole('dialog')).toBeVisible();
  expect((await readState(page)).boars[0].hp).toBe(0);
  const partial = await cameraGate(page, 'body-overlap');
  expect(partial.playerDistance).toBeGreaterThan(5);
  expect(partial.footInside).toBe(false);
  expect(partial.overlaps).toBe(true);
  expect(partial.after).toEqual(partial.before);
  expect(partial.visible).toBe(false);
  const wider = await cameraGate(page, 'zoom-out');
  expect(wider.view.width).toBeGreaterThan(partial.view.width);
  expect(wider.overlaps).toBe(true);
  expect(wider.after.hp).toBe(0);
  await page.setViewportSize({ width: 900, height: 700 });
  await expect
    .poll(async () => (await sceneState(page)).camera.width)
    .toBe(900);
  const resized = await cameraGate(page, 'body-overlap');
  expect(resized.view.width).toBe(904);
  expect(resized.footInside).toBe(false);
  expect(resized.overlaps).toBe(true);
  expect(resized.after.hp).toBe(0);
  const returned = await cameraGate(page, 'clear');
  expect(returned.overlaps).toBe(false);
  expect(returned.after).toMatchObject({ hp: 50, looted: false });
  expect(returned.visible).toBe(true);
  const again = await cameraGate(page, 'clear');
  expect(again.after).toEqual(returned.after);
  expect((await readState(page)).inventory).toEqual(state.inventory);
  expect((await readState(page)).kills).toBe(state.kills);

  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1440, height: 900 });
  await walkTo(page, { x: returned.home.x - 1, y: returned.home.y - 1 }, 0.6);
  for (let hit = 0; hit < 8 && (await readState(page)).boars[0].hp > 0; hit++) {
    await aimAt(page, (await readState(page)).boars[0]);
    await page.mouse.down({ button: 'left' });
    await page.waitForTimeout(100);
    await page.mouse.up({ button: 'left' });
    await page.waitForTimeout(650);
  }
  const defeated = await readState(page);
  expect(defeated.boars[0].hp).toBe(0);
  expect(defeated.kills).toBe(state.kills + 1);
  expect(defeated.inventory.coin).toBe(state.inventory.coin + 3);
  await walkTo(page, defeated.boars[0], 1.1);
  await expect(page.locator('#context')).toContainText('Harvest boar remains');
  await page.keyboard.press('e');
  await expect
    .poll(async () => (await readState(page)).boars[0].looted)
    .toBe(true);
  const harvested = await readState(page);
  expect(harvested.inventory.meat).toBe(state.inventory.meat + 3);
  expect(harvested.inventory.hide).toBe(state.inventory.hide + 2);
  await page.keyboard.press('e');
  expect((await readState(page)).inventory).toEqual(harvested.inventory);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await readState(page)).boars[0]).toMatchObject({
    hp: 0,
    looted: true,
  });
  expect((await readState(page)).inventory).toEqual(harvested.inventory);
  expect((await readState(page)).kills).toBe(state.kills + 1);
  await page.screenshot({
    path: 'test-results/safe-sleep-returned-wildlife.png',
  });
});
