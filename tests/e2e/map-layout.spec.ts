import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import {
  applyAction,
  newGame,
  SAVE_KEY,
  type State,
  type Action,
} from '../../src/model';
import {
  MAP_WIDTH,
  MAP_HEIGHT,
  fixtures,
  WORKS_SITE,
  WOODLAND_BOSS_HOME,
  boarHome,
} from '../../src/world';

async function state(page: Page): Promise<State> {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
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
const act = (s: State, action: Action) => {
  const result = applyAction(s, action);
  expect(result.ok, result.message).toBe(true);
  return result.state;
};

test('expanded map renders an overview and the craft yard with reachable station menus', async ({
  page,
}) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await seed(page, newGame());
  await page.waitForTimeout(400);
  await page.evaluate(
    async ({ width, height }) => {
      const entry = (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src;
      const { game } = await import(/* @vite-ignore */ entry);
      const scene = game.scene.getScene('world');
      scene.scene.pause();
      scene.cameras.main
        .setZoom(0.33)
        .centerOn((width - height) * 20, (width + height) * 10);
    },
    { width: MAP_WIDTH, height: MAP_HEIGHT },
  );
  await page.screenshot({ path: 'test-results/map-overview.png' });
  for (const kind of [
    'forge',
    'smelter',
    'tanningRack',
    'workbench',
    'grindstone',
  ] as const) {
    const f = fixtures.find((f) => f.kind === kind)!;
    const s = newGame();
    Object.assign(s.player, { x: f.x - 0.9, y: f.y });
    await seed(page, s);
    await page.keyboard.press('E');
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.locator('[data-station="' + kind + '"]')).toBeVisible();
    await page.keyboard.press('Escape');
    if (kind === 'grindstone') {
      await page.waitForTimeout(400);
      await page.screenshot({ path: 'test-results/map-craft-yard.png' });
    }
  }
  await seed(page, newGame());
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'test-results/map-village.png' });
  expect(errors).toEqual([]);
});

test('owned forge crafts through E and retains its output after reload', async ({
  page,
}) => {
  const s = newGame();
  s.buildings.push({
    id: 'personal-forge',
    kind: 'forge',
    x: 23,
    y: 33,
    condition: 100,
  });
  Object.assign(s.player, { x: 22.1, y: 33 });
  s.inventory.ironIngot = 2;
  s.inventory.leatherStrip = 1;
  await seed(page, s);
  await page.keyboard.press('E');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.locator('[data-recipe="iron-helmet"]').click();
  expect(
    (await state(page)).equipment.filter((e) => e.itemId === 'iron-helmet'),
  ).toHaveLength(1);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect(
    (await state(page)).equipment.filter((e) => e.itemId === 'iron-helmet'),
  ).toHaveLength(1);
});

test('mandatory life summary exposes retry Save without losing the typed descendant or charging twice', async ({
  page,
}) => {
  let s = newGame();
  s.inventory.coin = 100;
  Object.assign(s.player, WOODLAND_BOSS_HOME);
  s = act(s, { type: 'damageRegionalBoss', amount: 180 });
  Object.assign(s.player, WORKS_SITE);
  s = act(s, { type: 'enterEncounter', id: 'intake-guardian' });
  Object.assign(s.player, { x: 15, y: 15 });
  s = act(s, { type: 'damageEncounter', amount: 1000 });
  await seed(page, s);
  await expect(page.locator('#save-transition')).toBeVisible();
  await page.locator('#descendant-name').fill('Next Keeper');
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function () {
      throw new DOMException('Test quota', 'QuotaExceededError');
    };
    (window as unknown as { restoreWrites: () => void }).restoreWrites = () => {
      Storage.prototype.setItem = original;
    };
  });
  await page.locator('#save-transition').click();
  await expect(page.locator('#transition-save-status')).toContainText(
    'Saving failed',
  );
  await expect(page.locator('#descendant-name')).toHaveValue('Next Keeper');
  await page.evaluate(() =>
    (window as unknown as { restoreWrites: () => void }).restoreWrites(),
  );
  await page.locator('#save-transition').click();
  await expect(page.locator('#transition-save-status')).toContainText(
    'Life summary saved',
  );
  await expect(page.locator('#descendant-name')).toHaveValue('Next Keeper');
  expect((await state(page)).inventory.coin).toBe(s.inventory.coin);
  await page.locator('#continue-descendant').click();
  expect((await state(page)).name).toBe('Next Keeper');
  expect((await state(page)).generation).toBe(s.journey.summary!.generation);
  await page.reload();
  expect((await state(page)).journey.summary).toBeNull();
  expect((await state(page)).inventory.coin).toBe(s.inventory.coin);
});

test('new eastern and southern coordinates survive movement, saving and reloading', async ({
  page,
}) => {
  const s = newGame();
  Object.assign(s.player, { x: 40, y: 33 });
  Object.assign(s.journey.home, { x: 40, y: 33 });
  await seed(page, s);
  await page.keyboard.down('a');
  await page.waitForTimeout(400);
  await page.keyboard.up('a');
  const moved = await state(page);
  expect(moved.player.x).not.toBe(40);
  expect(moved.player.x).toBeGreaterThan(30);
  expect(moved.player.y).toBeGreaterThan(30);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await state(page)).player.x).toBeCloseTo(moved.player.x, 1);
  expect((await state(page)).journey.home).toEqual({ x: 40, y: 33 });
});

test('boar home yields to an owned cottage and unlooted remains survive the respawn deadline', async ({
  page,
}) => {
  const s = newGame();
  s.buildings.push({
    id: 'habitat-cottage',
    kind: 'cottage',
    ...boarHome,
    condition: 100,
  });
  s.buildings.push({
    id: 'wildlife-forge',
    kind: 'forge',
    x: 18,
    y: 33,
    condition: 100,
  });
  s.buildings.push({
    id: 'wildlife-field',
    kind: 'field',
    x: 7,
    y: 27,
    condition: 100,
  });
  await seed(page, s);
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const entry = (
          document.querySelector(
            'script[src*="/src/main.ts"]',
          ) as HTMLScriptElement
        ).src;
        const { game } = await import(/* @vite-ignore */ entry);
        const scene = game.scene.getScene('world');
        return scene.wildlife.every(
          (animal: { x: number; y: number }) =>
            !scene.blockedAt(animal.x, animal.y) &&
            scene.store.state.buildings.every(
              (building: { x: number; y: number }) =>
                Math.hypot(animal.x - building.x, animal.y - building.y) >= 1.5,
            ),
        );
      }),
    )
    .toBe(true);
  await expect
    .poll(async () => {
      const m = (await state(page)).boars[0];
      return Math.hypot(m.x - boarHome.x, m.y - boarHome.y);
    })
    .toBeGreaterThanOrEqual(2);
  s.boars[0] = { ...s.boars[0], ...boarHome, hp: 0, looted: false };
  s.clock = 50;
  s.boars[0].defeatedAt = 0;
  s.buildings = [];
  await seed(page, s);
  await page.waitForTimeout(700);
  expect((await state(page)).boars[0]).toEqual(s.boars[0]);
});

test('v8 migration retains occupied parcels, yields scenery and exposes its relocation record', async ({
  page,
}) => {
  const old = JSON.parse(readFileSync('tests/fixtures/save-v8.json', 'utf8'));
  old.started = true;
  old.buildings = [
    { id: 'cottage', kind: 'cottage', x: 21, y: 11, condition: 68 },
    { id: 'field', kind: 'field', x: 20, y: 10, condition: 73 },
    { id: 'forge', kind: 'forge', x: 5, y: 8, condition: 82 },
  ];
  old.campaign.regionalBoss.hp = 71;
  const raw = JSON.stringify(old, null, 3);
  await page.goto('/');
  await page.evaluate(
    (raw) => localStorage.setItem('ascension.save.v8', raw),
    raw,
  );
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  const migrated = await state(page);
  expect(migrated.buildings[0]).not.toEqual(old.buildings[0]);
  expect(migrated.buildings.slice(1)).toEqual(old.buildings.slice(1));
  expect(migrated.storage).toEqual(old.storage);
  expect(migrated.resources).toEqual(old.resources);
  expect(migrated.campaign.regionalBoss.hp).toBe(71);
  expect(migrated.boars[0]).toMatchObject({
    ...boarHome,
    hp: 0,
    looted: false,
  });
  expect(
    await page.evaluate(() =>
      localStorage.getItem('ascension.save.v8.backup.wildlife-v12'),
    ),
  ).toBe(raw);
  expect(
    await page.evaluate(async () => {
      const entry = (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src;
      const { game } = await import(/* @vite-ignore */ entry);
      const scene = game.scene.getScene('world');
      return {
        image: scene.fixtureImages.get('tree-0').visible,
        shadow: scene.fixtureShadows.get('tree-0').visible,
      };
    }),
  ).toEqual({ image: false, shadow: false });
  await page.getByRole('button', { name: 'Open journal' }).click();
  await page.getByText('World changes', { exact: true }).click();
  await expect(page.locator('#world-changes')).toContainText(
    'cottage moved from',
  );
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await state(page)).buildings).toEqual(migrated.buildings);
});
