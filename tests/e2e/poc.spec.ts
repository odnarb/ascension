import { MAP_WIDTH, MAP_HEIGHT, trader } from '../../src/world';
import { test, expect, type Page } from '@playwright/test';
import {
  newGame,
  SAVE_KEY,
  applyAction,
  maxHp,
  type State,
  type Action,
} from '../../src/model';
import { createEquipment } from '../../src/equipment';
import type { ItemId, Slot } from '../../src/items';
import { readFileSync } from 'node:fs';
import {
  AI_SITES,
  ARENA,
  AUREN_SITE,
  WORKS_SITE,
  REFUGE_SITES,
  ageEncounter,
} from '../../src/encounters';

// Large tests: setup seeds possessions only; the campaign test below earns every
// victory through actual mouse/keyboard input. Browser evaluation is observation.
async function view(page: Page) {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const world = game.scene.getScene('world'),
      s = world.store.state;
    const scene = game.scene.getScene(
      s.journey.location === 'home' ? 'world' : 'campaign',
    );
    const boss = s.journey.encounter ?? s.campaign.regionalBoss;
    const camera = scene.cameras.main,
      rect = game.canvas.getBoundingClientRect();
    const screen = camera.matrix.transformPoint(
      (boss.x - boss.y) * 40 - camera.scrollX,
      (boss.x + boss.y) * 20 - 24 - camera.scrollY,
    );
    return {
      state: structuredClone(s) as State,
      boss: { x: rect.left + screen.x, y: rect.top + screen.y },
      distance: Math.hypot(boss.x - s.player.x, boss.y - s.player.y),
      cooldown: scene.cooldown,
      active: scene.scene.isActive(),
      phase: scene.motion?.phase ?? scene.bossMotion?.phase,
      direction: scene.motion?.direction,
    };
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
function prepared() {
  const s = newGame('elf', 'POC Keeper');
  s.player.x = 12;
  s.player.y = 30.2;
  s.inventory.coin = 1000;
  s.storage.inventory.iron = 7;
  s.inventory.healingPotion = 3;
  s.inventory.manaPotion = 3;
  s.leftHand = 'ember';
  delete s.equipmentSlots.leftHand;
  for (const [id, slot] of [
    ['iron-sword', 'rightHand'],
    ['iron-helmet', 'head'],
    ['iron-cuirass', 'chest'],
    ['iron-gauntlets', 'hands'],
    ['iron-greaves', 'legs'],
    ['iron-boots', 'feet'],
  ] as [ItemId, Slot][]) {
    const e = createEquipment(s, id);
    e.quality = 'Fine';
    s.equipmentSlots[slot] = e.uid;
  }
  s.buildings.push({
    id: 'family-cottage',
    kind: 'cottage',
    x: 5,
    y: 16,
    condition: 100,
  });
  return s;
}
async function fight(page: Page, regional = false) {
  const deadline = Date.now() + 120000;
  let lastWarning = '';
  while (Date.now() < deadline) {
    const current = await view(page),
      s = current.state;
    expect(s.dead, 'Prepared player survived while using magic').toBe(false);
    if (regional ? s.campaign.regionalBoss.hp <= 0 : !s.journey.encounter)
      return;
    if (
      (s.player.hp < maxHp(s) * 0.6 && s.inventory.healingPotion > 0) ||
      (s.player.mana < 15 && s.inventory.manaPotion > 0)
    ) {
      const item =
        s.player.hp < maxHp(s) * 0.6 && s.inventory.healingPotion > 0
          ? 'healingPotion'
          : 'manaPotion';
      await page.keyboard.press('I');
      await page.locator(`[data-item="${item}"]`).click();
      await page.locator('#drink-potion').click();
      await page.keyboard.press('Escape');
      continue;
    }
    if (
      !regional &&
      String(current.phase).endsWith('Warning') &&
      current.phase !== lastWarning
    ) {
      lastWarning = current.phase;
      const choices = [
        { keys: ['d'], sx: 1, sy: 0 },
        { keys: ['a'], sx: -1, sy: 0 },
        { keys: ['w'], sx: 0, sy: -1 },
        { keys: ['s'], sx: 0, sy: 1 },
        { keys: ['d', 'w'], sx: Math.SQRT1_2, sy: -Math.SQRT1_2 },
        { keys: ['a', 's'], sx: -Math.SQRT1_2, sy: Math.SQRT1_2 },
        { keys: ['d', 's'], sx: Math.SQRT1_2, sy: Math.SQRT1_2 },
        { keys: ['a', 'w'], sx: -Math.SQRT1_2, sy: -Math.SQRT1_2 },
      ]
        .map((c) => ({
          ...c,
          dx:
            (c.sx / 80 + c.sy / 40) *
            145 *
            0.7 *
            (s.journey.ascended ? 1.65 : 1),
          dy:
            (c.sy / 40 - c.sx / 80) *
            145 *
            0.7 *
            (s.journey.ascended ? 1.65 : 1),
        }))
        .filter(
          (c) =>
            s.player.x + c.dx > 10.4 &&
            s.player.x + c.dx < 19.6 &&
            s.player.y + c.dy > 10.4 &&
            s.player.y + c.dy < 19.6,
        )
        .sort((a, b) => {
          const score = (c: typeof a) =>
            current.phase === 'lineWarning'
              ? Math.abs(
                  c.dx * current.direction.y - c.dy * current.direction.x,
                )
              : Math.hypot(c.dx, c.dy);
          return score(b) - score(a);
        });
      const choice = choices[0];
      if (choice) {
        for (const key of choice.keys) await page.keyboard.down(key);
        await page.waitForTimeout(700);
        for (const key of choice.keys) await page.keyboard.up(key);
      }
      continue;
    }
    if (!String(current.phase).endsWith('Warning')) lastWarning = '';
    // Later guardians can begin their own attacks beyond Ember's range.
    // Close the distance during a safe opening rather than waiting forever
    // for the enemy to move inside the old shared 3.2-tile engage distance.
    if (
      !regional &&
      current.distance >= 3.35 &&
      ['approach', 'recover'].includes(String(current.phase))
    ) {
      const target = s.journey.encounter!;
      const dx = target.x - s.player.x,
        dy = target.y - s.player.y;
      const angle = Math.atan2((dx + dy) * 20, (dx - dy) * 40);
      const keys = [
        ['d'],
        ['d', 's'],
        ['s'],
        ['a', 's'],
        ['a'],
        ['a', 'w'],
        ['w'],
        ['d', 'w'],
      ][(Math.round(angle / (Math.PI / 4)) + 8) % 8];
      for (const key of keys) await page.keyboard.down(key);
      await page.waitForTimeout(150);
      for (const key of keys) await page.keyboard.up(key);
      continue;
    }
    if (
      current.distance < 3.55 &&
      current.cooldown === 0 &&
      s.player.mana >= 15
    )
      await page.mouse.click(current.boss.x, current.boss.y, {
        button: 'left',
      });
    await page.waitForTimeout(80);
  }
  throw new Error(
    'Encounter did not finish: ' + JSON.stringify(await view(page)),
  );
}

// Plan a walk using collision observations; execute it through ordinary keys.
async function walk(page: Page, goal: { x: number; y: number }, radius = 1.15) {
  const route = await page.evaluate(
    async ({ goal, radius, width, height }) => {
      const entry = (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src;
      const { game } = await import(/* @vite-ignore */ entry);
      const scene = game.scene.getScene('world');
      const s = scene.store.state;
      const home = s.journey.location === 'home',
        fly = s.journey.ascended;
      const clear = (x: number, y: number) =>
        home
          ? fly
            ? x > 0.5 && x < width - 0.5 && y > 0.5 && y < height - 0.5
            : ![
                [0, 0],
                [0.22, 0],
                [-0.22, 0],
                [0, 0.22],
                [0, -0.22],
              ].some(([dx, dy]) => scene.blockedAt(x + dx, y + dy))
          : x > 10.1 && x < 19.9 && y > 10.1 && y < 19.9;
      const start = {
        x: Math.round(s.player.x * 2) / 2,
        y: Math.round(s.player.y * 2) / 2,
      };
      const key = (p: { x: number; y: number }) => p.x + ',' + p.y;
      const queue = [start],
        parent = new Map<string, string | null>([[key(start), null]]);
      let end: string | null = null;
      for (let n = 0; n < queue.length && n < 10000; n++) {
        const p = queue[n];
        if (Math.hypot(p.x - goal.x, p.y - goal.y) < radius) {
          end = key(p);
          break;
        }
        for (const [dx, dy] of [
          [0, 0.5],
          [0, -0.5],
          [0.5, 0],
          [-0.5, 0],
          [0.5, 0.5],
          [0.5, -0.5],
          [-0.5, 0.5],
          [-0.5, -0.5],
        ]) {
          const q = { x: p.x + dx, y: p.y + dy },
            k = key(q);
          if (parent.has(k)) continue;
          if (
            ![0.25, 0.5, 0.75, 1].every((t) =>
              clear(p.x + dx * t, p.y + dy * t),
            )
          )
            continue;
          parent.set(k, key(p));
          queue.push(q);
        }
      }
      if (!end) throw Error('No route to ' + JSON.stringify(goal));
      const result: { x: number; y: number }[] = [];
      for (let k: string | null = end; k; k = parent.get(k) ?? null) {
        const [x, y] = k.split(',').map(Number);
        result.push({ x, y });
      }
      return result.reverse().slice(1);
    },
    { goal, radius, width: MAP_WIDTH, height: MAP_HEIGHT },
  );
  for (const waypoint of route) {
    const deadline = Date.now() + 2500;
    while (Date.now() < deadline) {
      const p = (await view(page)).state.player,
        dx = waypoint.x - p.x,
        dy = waypoint.y - p.y;
      if (Math.hypot(dx, dy) < 0.17) break;
      const sx = (dx - dy) * 40,
        sy = (dx + dy) * 20,
        angle = Math.atan2(sy, sx);
      const sector = (Math.round(angle / (Math.PI / 4)) + 8) % 8;
      const keys = [
        ['d'],
        ['d', 's'],
        ['s'],
        ['a', 's'],
        ['a'],
        ['a', 'w'],
        ['w'],
        ['d', 'w'],
      ][sector];
      for (const key of keys) await page.keyboard.down(key);
      await page.waitForTimeout(45);
      for (const key of keys) await page.keyboard.up(key);
    }
  }
  const p = (await view(page)).state.player;
  expect(
    Math.hypot(p.x - goal.x, p.y - goal.y),
    'Reached interaction by walking',
  ).toBeLessThan(radius + 0.35);
}
function action(s: State, a: Action) {
  const r = applyAction(s, a);
  if (!r.ok) throw Error(r.message);
  return r.state;
}
function seededIntelligence() {
  let s = prepared();
  Object.assign(s.player, { x: 12, y: 31.7 });
  s = action(s, { type: 'damageRegionalBoss', amount: 180 });
  for (let i = 0; i < 3; i++) {
    Object.assign(s.player, WORKS_SITE);
    s = action(s, {
      type: 'enterEncounter',
      id: ageEncounter(s.campaign.age)!.id,
    });
    Object.assign(s.player, ARENA.boss);
    s = action(s, { type: 'damageEncounter', amount: 1000 });
    s = action(s, { type: 'continueLineage' });
  }
  for (const site of AI_SITES) {
    Object.assign(s.player, site);
    s = action(s, { type: 'secureAi', id: site.id });
  }
  Object.assign(s.player, AUREN_SITE);
  return s;
}

test('complete POC: regional victory, three generations, AI, ascension, finite pursuit and permanent return', async ({
  page,
}) => {
  test.setTimeout(600000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const initial = prepared();
  await seed(page, initial);
  await page.keyboard.press('E');
  await fight(page, true);
  await walk(page, WORKS_SITE);
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('E');
    await page.locator('#preview-age').click();
    await expect(page.getByRole('dialog')).toContainText(
      'immediately concludes',
    );
    await page.locator('#challenge-age').click();
    await expect
      .poll(async () => (await view(page)).state.journey.location)
      .toBe('arena');
    if (i === 0)
      await page.screenshot({ path: 'test-results/poc-guardian.png' });
    await fight(page);
    await expect(page.locator('#continue-descendant')).toBeVisible();
    const before = (await view(page)).state;
    if (i === 0) {
      await page.screenshot({ path: 'test-results/poc-transition.png' });
      await page.reload();
      await expect(page.locator('#continue-descendant')).toBeVisible();
      expect((await view(page)).state.inventory).toEqual(before.inventory);
    }
    await page.locator('#descendant-name').fill('Keeper ' + (i + 2));
    await page.locator('#continue-descendant').click();
    await expect
      .poll(async () => (await view(page)).state.generation)
      .toBe(1 + (i + 1) * 3);
    expect((await view(page)).state.journey.lives).toHaveLength(i + 1);
  }
  expect((await view(page)).state.campaign.age).toBe('intelligence');
  for (const site of AI_SITES) {
    await walk(page, site);
    await page.keyboard.press('E');
    await page.locator('#ai-' + site.id).click();
    await page.keyboard.press('Escape');
  }
  await walk(page, AUREN_SITE);
  await page.keyboard.press('E');
  await page.locator('#meet-auren').click();
  await page.locator('#ascend').click();
  expect((await view(page)).state.generation).toBe(10);
  const home = (await view(page)).state;
  await page.locator('#enter-pursuit').click();
  await fight(page);
  await walk(page, REFUGE_SITES.portal, 0.9);
  await page.keyboard.press('E');
  await expect
    .poll(async () => (await view(page)).state.journey.refuge)
    .toBe(2);
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  await expect
    .poll(async () => (await view(page)).state.journey.refuge)
    .toBe(2);
  expect((await view(page)).state.journey.entryDestroyed).toBe(true);
  await walk(page, REFUGE_SITES.escape, 0.8);
  await page.keyboard.press('E');
  expect((await view(page)).state.journey.escapeDestroyed).toBe(true);
  await walk(page, REFUGE_SITES.forward, 0.8);
  await page.keyboard.press('E');
  expect((await view(page)).state.journey.forwardOpen).toBe(true);
  await page.screenshot({ path: 'test-results/poc-rift.png' });
  await walk(page, REFUGE_SITES.portal, 0.8);
  await page.keyboard.press('E');
  await fight(page);
  await walk(page, REFUGE_SITES.portal, 0.8);
  await page.keyboard.press('E');
  await fight(page);
  expect((await view(page)).state.journey.victory).toBe(true);
  await walk(page, REFUGE_SITES.portal, 0.8);
  await page.keyboard.press('E');
  await expect
    .poll(async () => (await view(page)).state.journey.restored)
    .toBe(true);
  const end = (await view(page)).state;
  expect(end.journey.wounds).toHaveLength(3);
  expect(end.journey.lives).toHaveLength(3);
  expect(end.campaign.age).toBe('intelligence');
  expect(end.inventory).toEqual(home.inventory);
  expect(end.storage).toEqual(home.storage);
  expect(end.buildings).toEqual(home.buildings);
  expect(end.day).toBe(home.day);
  expect(end.clock - home.clock).toBeLessThan(5);
  await page.keyboard.press('E');
  await page.locator('#celebrate').click();
  await expect(page.getByRole('dialog')).toContainText(
    'Your victory is already complete',
  );
  await page.locator('#return-celebration').click();
  await page.reload();
  await expect(page.locator('#quest-title')).toHaveText('Your world is free');
  expect((await view(page)).state.journey.cityVisited).toBe(true);
  await page.screenshot({ path: 'test-results/poc-restored.png' });
  expect(errors).toEqual([]);
});

test('Auren gate requires real healing and active service; menus pause service and completed amends persist', async ({
  page,
}) => {
  test.setTimeout(60000);
  let s = seededIntelligence();
  s = action(s, { type: 'harmNpc', name: 'Toren' });
  s.inventory.herbs = 2;
  Object.assign(s.player, { x: AUREN_SITE.x - 1, y: AUREN_SITE.y + 0.8 });
  await seed(page, s);
  await page.keyboard.press('E');
  await page.locator('#meet-auren').click();
  await expect(page.locator('#ascend')).toBeDisabled();
  await page.keyboard.press('Escape');
  await walk(page, trader);
  await page.getByRole('button', { name: 'Open journal' }).click();
  await page.locator('#supply-harm-1').click();
  await page.locator('#work-harm-1').click();
  await page.waitForTimeout(1400);
  await page.keyboard.press('Escape');
  const paused = (await view(page)).state.journey.obligations[0].service;
  await page.waitForTimeout(1000);
  expect((await view(page)).state.journey.obligations[0].service).toBe(paused);
  await page.keyboard.press('Escape');
  await expect
    .poll(
      async () => (await view(page)).state.journey.obligations[0].resolved,
      { timeout: 7000 },
    )
    .toBe(true);
  await walk(page, AUREN_SITE);
  await page.keyboard.press('E');
  await page.locator('#ascend').click();
  expect((await view(page)).state.journey.ascended).toBe(true);
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await view(page)).state.journey.obligations[0].resolved).toBe(true);
});

test('death in the second Veyr fight retries that refuge without losing earlier wounds or destroyed routes', async ({
  page,
}) => {
  test.setTimeout(30000);
  let s = seededIntelligence();
  s = action(s, { type: 'meetAuren' });
  s = action(s, { type: 'ascend' });
  s = action(s, { type: 'enterPursuit' });
  Object.assign(s.player, ARENA.boss);
  s = action(s, { type: 'damageEncounter', amount: 1000 });
  Object.assign(s.player, REFUGE_SITES.portal);
  s = action(s, { type: 'rift', target: 'next' });
  Object.assign(s.player, REFUGE_SITES.escape);
  s = action(s, { type: 'rift', target: 'escape' });
  Object.assign(s.player, REFUGE_SITES.forward);
  s = action(s, { type: 'rift', target: 'forward' });
  Object.assign(s.player, REFUGE_SITES.portal);
  s = action(s, { type: 'rift', target: 'next' });
  s.player.hp = 1;
  await seed(page, s);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.locator('#retry-checkpoint')).toBeVisible({
    timeout: 15000,
  });
  await page.locator('#retry-checkpoint').click();
  await expect.poll(async () => (await view(page)).state.dead).toBe(false);
  const next = (await view(page)).state;
  expect(next.journey.refuge).toBe(3);
  expect(next.journey.wounds).toEqual(['veyr-first']);
  expect(next.journey.escapeDestroyed).toBe(true);
  expect(next.journey.forwardOpen).toBe(true);
  expect(next.journey.encounter?.hp).toBe(300);
  expect(next.generation).toBe(10);
});

test('guardian supports right-hand melee, left-hand guarding, paused menus and wounded save reload', async ({
  page,
}) => {
  let s = prepared();
  Object.assign(s.player, { x: 12, y: 31.7 });
  s = action(s, { type: 'damageRegionalBoss', amount: 180 });
  Object.assign(s.player, WORKS_SITE);
  s = action(s, { type: 'enterEncounter', id: 'intake-guardian' });
  Object.assign(s.player, { x: 15, y: 13.8 });
  const shield = createEquipment(s, 'woven-shield');
  s.equipmentSlots.leftHand = shield.uid;
  s.leftHand = 'shield';
  await seed(page, s);
  const target = await view(page);
  await page.mouse.click(target.boss.x, target.boss.y, { button: 'right' });
  await expect
    .poll(async () => (await view(page)).state.journey.encounter!.hp)
    .toBeLessThan(220);
  await page.mouse.down({ button: 'left' });
  await expect
    .poll(
      async () =>
        (await view(page)).state.equipment.find((e) => e.uid === shield.uid)!
          .condition,
      { timeout: 12000 },
    )
    .toBeLessThan(100);
  await page.mouse.up({ button: 'left' });
  await page.keyboard.press('Escape');
  const paused = (await view(page)).state;
  await page.waitForTimeout(700);
  expect((await view(page)).state.clock).toBe(paused.clock);
  expect((await view(page)).state.player.hp).toBe(paused.player.hp);
  await page.locator('#save-menu').click();
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  const resumed = (await view(page)).state;
  expect(resumed.journey.location).toBe('arena');
  expect(resumed.journey.encounter!.hp).toBe(paused.journey.encounter!.hp);
  expect(
    resumed.equipment.find((e) => e.uid === shield.uid)!.condition,
  ).toBeLessThan(100);
});

test('frozen local v7 save upgrades in the browser with the exact original and existing holdings retained', async ({
  page,
}) => {
  const v7 = JSON.parse(
    readFileSync('tests/fixtures/save-v7.json', 'utf8'),
  ) as State;
  const raw = JSON.stringify({ ...v7, started: true }, null, 2);
  await page.goto('/');
  await page.evaluate(
    (raw) => localStorage.setItem('ascension.save.v7', raw),
    raw,
  );
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  const s = (await view(page)).state;
  expect(s.version).toBe(11);
  expect(s.equipment).toEqual(v7.equipment);
  expect(s.storage).toEqual(v7.storage);
  expect(s.campaign).toEqual({
    ...v7.campaign,
    regionalBoss: {
      ...v7.campaign.regionalBoss,
      x: v7.campaign.regionalBoss.x + 2.5,
      y: v7.campaign.regionalBoss.y + 8,
    },
  });
  expect(
    await page.evaluate(() =>
      localStorage.getItem('ascension.save.v7.backup.construction-v11'),
    ),
  ).toBe(raw);
  expect(
    await page.evaluate(() => localStorage.getItem('ascension.save.v7')),
  ).toBe(raw);
  await page.reload();
  await expect(page.locator('#hud')).toBeVisible();
  expect((await view(page)).state.equipment).toEqual(v7.equipment);
});
