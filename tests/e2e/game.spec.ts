import { tradeQuantity } from './trade-helpers';
import { handDown, handClick } from './controls-helpers';
import { test, expect, type Page } from '@playwright/test';
import { newGame, SAVE_KEY, type State } from '../../src/model';
import { fixtures, wildlifeHomes } from '../../src/world';
import {
  HERO_DIRECTIONS,
  HERO_SCALE,
  HERO_SHEET,
  JOG_FRAMES,
} from '../../src/hero-sprite';
async function seed(page: Page, state: State) {
  await page.addInitScript(
    ({ key, value }) => localStorage.setItem(key, value),
    { key: SAVE_KEY, value: JSON.stringify(state) },
  );
  await page.goto('/');
  await expect(page.locator('#hud')).toBeVisible();
}
async function resourceCount(page: Page, resource: string): Promise<number> {
  return page.evaluate(async (resource) => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    return game.scene.getScene('world').store.state.inventory[resource];
  }, resource);
}
async function save(page: Page) {
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    SAVE_KEY,
  ) as Promise<State>;
}

for (const kind of ['berries', 'herbs', 'iron'] as const) {
  test(`expanded overworld: gather and reload ${kind}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const f = fixtures.find((fixture) => fixture.kind === kind)!;
    const s = newGame();
    s.started = true;
    s.player.x = f.x - 0.9;
    s.player.y = f.y;
    await seed(page, s);
    await expect(page.locator('#context')).toContainText(
      kind === 'iron' ? 'Mine iron ore' : 'Gather ' + kind,
    );
    await page.keyboard.press('E');
    await expect.poll(() => resourceCount(page, kind)).toBe(0);
    await page.waitForTimeout(kind === 'iron' ? 7200 : 2200);
    await expect.poll(() => resourceCount(page, kind)).toBe(3);
    await page.keyboard.press('E');
    await expect.poll(() => resourceCount(page, kind)).toBe(3);
    const saved = await save(page);
    expect(saved.resources[f.id]).toBeGreaterThan(saved.clock);
    await page.getByRole('button', { name: 'Open game menu' }).click();
    await page.getByRole('button', { name: 'Load game', exact: true }).click();
    await expect.poll(() => resourceCount(page, kind)).toBe(3);
    expect(errors).toEqual([]);
  });
}

test('expanded overworld: Toren buys new resources', async ({ page }) => {
  const s = newGame();
  s.started = true;
  s.player.x = 20;
  s.player.y = 12.8;
  s.inventory.berries = s.inventory.herbs = s.inventory.copper = 3;
  await seed(page, s);
  await page.keyboard.press('E');
  for (const kind of ['berries', 'herbs', 'copper']) {
    await tradeQuantity(page, kind);
    await expect.poll(() => resourceCount(page, kind)).toBe(0);
  }
  await expect.poll(() => resourceCount(page, 'coin')).toBe(13);
});

test('expanded overworld: six wildlife sprites flee and freeze while paused', async ({
  page,
}) => {
  const s = newGame();
  s.started = true;
  s.player.x = wildlifeHomes[0].x - 0.5;
  s.player.y = wildlifeHomes[0].y;
  await seed(page, s);
  const animals = () =>
    page.evaluate(async () => {
      const entry = (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src;
      const { game } = await import(/* @vite-ignore */ entry);
      const scene = game.scene.getScene('world');
      return ['doe', 'buck', 'rabbit-1', 'rabbit-2', 'fox-1', 'fox-2'].map(
        (id) => {
          const image = scene.children.getByName(id);
          return {
            id,
            x: image.x,
            y: image.y,
            height: image.displayHeight,
            texture: image.texture.key,
          };
        },
      );
    });
  const first = await animals();
  expect(first).toHaveLength(6);
  expect(first.every((a) => a.texture === 'wildlife')).toBe(true);
  expect(first[2].height).toBeLessThan(first[0].height / 2);
  await expect
    .poll(async () => {
      const doe = (await animals())[0];
      return Math.hypot(doe.x - first[0].x, doe.y - first[0].y);
    })
    .toBeGreaterThan(5);
  await page.screenshot({ path: 'test-results/expanded-meadow.png' });
  await page.keyboard.press('Escape');
  const paused = await animals();
  await page.waitForTimeout(300);
  expect(await animals()).toEqual(paused);
});
test('new lineage, movement, jumping, saving and loading', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Make this life your own.' }),
  ).toBeVisible();
  await page.screenshot({
    path: 'test-results/ascension-start.jpg',
    type: 'jpeg',
    quality: 70,
  });
  await page.locator('#lineage-name').fill('Mara Stone');
  await expect(page.locator('[data-race]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Begin your story' }).click();
  await expect(page.locator('#character-name')).toHaveText('Mara Stone');
  await page.waitForTimeout(700);
  const initial = await save(page);
  await page.locator('#game-canvas').focus();
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(900);
  await page.keyboard.up('ArrowLeft');
  const moved = await save(page);
  expect(
    Math.hypot(
      moved.player.x - initial.player.x,
      moved.player.y - initial.player.y,
    ),
  ).toBeGreaterThan(0.5);
  await page.getByRole('button', { name: 'Open game menu' }).click();
  await page.getByRole('button', { name: 'Load game', exact: true }).click();
  await expect(page.locator('#hud')).toBeVisible();
  await page.keyboard.press('Space');
  await page.waitForTimeout(100);
  const jumped = await save(page);
  expect(jumped.player.stamina).toBeLessThan(100);
  await page.screenshot({
    path: 'test-results/ascension-world.jpg',
    type: 'jpeg',
    quality: 70,
  });
  expect(errors).toEqual([]);
});
test('gather, trade, craft and place a field through game UI', async ({
  page,
}) => {
  const s = newGame();
  s.started = true;
  const rock = fixtures.find((fixture) => fixture.kind === 'rock')!;
  s.player.x = rock.x + 0.9;
  s.player.y = rock.y;
  s.inventory = {
    ...s.inventory,
    wood: 15,
    stone: 12,
    grain: 3,
    coin: 10,
    leatherStrip: 1,
  };
  await seed(page, s);
  await expect(page.locator('#context')).toContainText('Gather stone');
  await page.keyboard.press('E');
  await expect.poll(() => resourceCount(page, 'stone')).toBe(12);
  await page.waitForTimeout(7200);
  await expect.poll(() => resourceCount(page, 'stone')).toBe(15);
  await page.keyboard.press('B');
  await page.locator('#craft-axe').click();
  await expect(page.locator('#craft-axe')).toBeDisabled();
  await page.locator('[data-build=field]').click();
  const fieldPoint = await page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    const camera = scene.cameras.main;
    const rect = game.canvas.getBoundingClientRect();
    const p = scene.store.state.player;
    const sites = [];
    for (let x = Math.ceil(p.x - 4); x <= p.x + 4; x++)
      for (let y = Math.ceil(p.y - 4); y <= p.y + 4; y++) {
        if (!scene.validSite(x, y)) continue;
        const point = camera.matrix.transformPoint(
          (x - y) * 40 - camera.scrollX,
          (x + y) * 20 - camera.scrollY,
        );
        if (point.x > 300 && point.x < 1100 && point.y > 340 && point.y < 650)
          sites.push({
            x: rect.left + point.x,
            y: rect.top + point.y,
            distance: Math.hypot(p.x - x, p.y - y),
          });
      }
    sites.sort((a, b) => a.distance - b.distance);
    if (!sites[0]) throw new Error('No visible legal field site');
    return sites[0];
  });
  await page.mouse.click(fieldPoint.x, fieldPoint.y);
  await page.waitForTimeout(400);
  const built = await save(page);
  expect(built.buildings.some((b) => b.kind === 'field')).toBe(true);
  await page.locator('.top-actions [data-command=legacy]').click();
  await expect(
    page.getByRole('heading', { name: 'Your field journal' }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
});
test('trade transaction and trust consequences are reflected in the UI', async ({
  page,
}) => {
  const s = newGame();
  s.started = true;
  s.player = { ...s.player, x: 20, y: 12.8 };
  s.inventory.wood = 6;
  await seed(page, s);
  await page.keyboard.press('E');
  await expect(
    page.getByRole('heading', { name: 'A fair exchange' }),
  ).toBeVisible();
  await tradeQuantity(page, 'wood');
  await expect.poll(() => resourceCount(page, 'coin')).toBe(4);
  await tradeQuantity(page, 'grain');
  await expect.poll(() => resourceCount(page, 'grain')).toBe(3);
  await page.getByRole('button', { name: 'Share 3 grain' }).click();
  await page.keyboard.press('Escape');
  const result = await save(page);
  expect(result.civ.food).toBe(3);
  expect(result.relations.affection).toBeGreaterThan(s.relations.affection);
});
test('death with an heir and prototype readiness cannot advance the age', async ({
  page,
}) => {
  const s = newGame();
  s.started = true;
  s.age = 100;
  s.dead = true;
  s.player.hp = 0;
  s.deathReason = 'This incarnation ended before the age barrier was overcome.';
  s.greatness = 50;
  s.player.x = 10;
  s.player.y = 11;
  s.spouse = 'Mira';
  s.children = [{ name: 'Rowan', sex: 'son', age: 12, alive: true }];
  s.civ = { prosperity: 60, organization: 70, food: 10, safety: 70 };
  s.buildings = [
    { id: 'cottage', kind: 'cottage', x: 7, y: 10, condition: 100 },
    { id: 'field', kind: 'field', x: 11, y: 15, condition: 100 },
    { id: 'forge', kind: 'forge', x: 15, y: 10, condition: 100 },
  ];
  await seed(page, s);
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog')).not.toContainText(
    'Enter the Bronze Age',
  );
  await expect(
    page.getByRole('button', { name: /continue as|successor|heir/i }),
  ).toHaveCount(0);
  await expect(page.locator('#era-label')).toHaveText('FOUNDATIONS');
  await expect(page.locator('#character-name')).toHaveText(s.name);
  const after = await page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    return structuredClone(game.scene.getScene('world').store.state);
  });
  expect(after.generation).toBe(1);
  expect(after.age).toBe(100);
  expect(after.greatness).toBe(50);
  expect(after.campaign.defeatedBosses).toEqual([]);
});

test('guarding mitigates damage, magic uses mana, and weapon attacks defeat monsters', async ({
  page,
}) => {
  const s = newGame();
  s.started = true;
  s.axe = true;
  s.equipment[0].itemId = 'stone-axe';
  s.player.x = 33.9;
  s.player.y = 27;
  s.boars[0] = { ...s.boars[0], x: 35, y: 27, hp: 50, looted: false };
  await seed(page, s);
  await handDown(page, 'left');
  await expect(page.locator('#health-value')).not.toHaveText('100 / 100', {
    timeout: 10000,
  });
  await page.mouse.up({ button: 'left' });
  const guarded = await save(page);
  expect(guarded.player.hp).toBeGreaterThan(90);
  expect(guarded.player.hp).toBeLessThan(100);
  await page.locator('[data-command="right"]').click();
  await handClick(page, 'right');
  await page.waitForTimeout(180);
  const magic = await save(page);
  expect(magic.player.mana).toBeLessThan(60);
  expect(magic.skills.magic).toBeGreaterThan(0);
  expect(magic.boars[0].hp).toBeLessThan(50);
  await page.locator('[data-command="right"]').click();
  await handDown(page, 'right');
  await expect
    .poll(
      async () =>
        page.evaluate(async () => {
          const entry = (
            document.querySelector(
              'script[src*="/src/main.ts"]',
            ) as HTMLScriptElement
          ).src;
          const { game } = await import(/* @vite-ignore */ entry);
          return game.scene.getScene('world').store.state.kills;
        }),
      { timeout: 10000 },
    )
    .toBe(1);
  await page.mouse.up({ button: 'right' });
  const won = await save(page);
  expect(won.kills).toBe(1);
  expect(won.skills.combat).toBeGreaterThan(0);
});
test('attacking a villager blocks trade until restitution', async ({
  page,
}) => {
  const s = newGame();
  s.started = true;
  s.player.x = 19.3;
  s.player.y = 12.1;
  s.inventory.coin = 10;
  await seed(page, s);
  await handClick(page, 'right');
  await page.waitForTimeout(180);
  await page.keyboard.press('E');
  await expect(
    page.getByRole('heading', { name: 'A fair exchange' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Buy 3 grain' }),
  ).toBeDisabled();
  await expect(page.locator('.merchant-banner')).toContainText(
    'Make things right',
  );
  await page.getByRole('button', { name: 'Rebuild trading trust' }).click();
  await tradeQuantity(page, 'grain');
  await expect.poll(() => resourceCount(page, 'grain')).toBe(3);
});
test('a dead save without a checkpoint offers an explicit new game, not succession', async ({
  page,
}) => {
  const s = newGame();
  s.started = true;
  s.dead = true;
  s.player.hp = 0;
  s.deathReason = 'Your journey ended in the wilds.';
  await seed(page, s);
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog')).not.toContainText(
    /Enter the Bronze Age|Continue as/,
  );
  await page
    .getByRole('button', { name: 'Begin a new lineage', exact: true })
    .click();
  await page.getByRole('button', { name: 'Begin your story' }).click();
  await expect(page.locator('#character-name')).toHaveText('Alden');
});

test('corrupted saves leave the creation screen available with an explanation', async ({
  page,
}) => {
  await page.addInitScript(
    (key) => localStorage.setItem(key, '{broken'),
    SAVE_KEY,
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue saved game' }).click();
  await expect(
    page.getByRole('heading', { name: 'Make this life your own.' }),
  ).toBeVisible();
  await expect(page.locator('#toast')).toContainText('not valid JSON');
});

test('jogging plays the ranger cycle by ground covered and stands when stopped', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin your story' }).click();
  const pose = () =>
    page.evaluate(async () => {
      const entry = (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src;
      const { game } = await import(/* @vite-ignore */ entry);
      const hero = game.scene.getScene('world').children.getByName('hero');
      return {
        frame: Number(hero.frame.name),
        flip: hero.flipX,
        texture: hero.texture.key,
        scale: hero.scaleX,
      };
    });
  const row = (name: (typeof HERO_DIRECTIONS)[number]) =>
    HERO_DIRECTIONS.indexOf(name) * HERO_SHEET.columns;
  const jogging = (frame: number, name: (typeof HERO_DIRECTIONS)[number]) =>
    frame > row(name) && frame <= row(name) + JOG_FRAMES;
  await expect.poll(async () => (await pose()).texture).toBe(HERO_SHEET.key);
  expect((await pose()).frame).toBe(row('SE'));
  expect((await pose()).scale).toBeCloseTo(HERO_SCALE);
  expect((await pose()).flip).toBe(false);
  await page.keyboard.down('ArrowLeft');
  await expect.poll(async () => jogging((await pose()).frame, 'W')).toBe(true);
  const frames = new Set<number>();
  for (let i = 0; i < 10; i++) {
    const { frame } = await pose();
    expect(jogging(frame, 'W')).toBe(true);
    frames.add(frame);
    await page.waitForTimeout(40);
  }
  expect(frames.size).toBeGreaterThan(2);
  await page.keyboard.up('ArrowLeft');
  await expect.poll(async () => (await pose()).frame).toBe(row('W'));
  await page.keyboard.down('ArrowUp');
  await expect.poll(async () => jogging((await pose()).frame, 'N')).toBe(true);
  await page.keyboard.up('ArrowUp');
  await expect.poll(async () => (await pose()).frame).toBe(row('N'));
  await page.screenshot({
    path: 'test-results/ascension-walk-back.jpg',
    type: 'jpeg',
    quality: 75,
  });
  await page.keyboard.down('ArrowDown');
  await expect.poll(async () => jogging((await pose()).frame, 'S')).toBe(true);
  await page.keyboard.up('ArrowDown');
  await expect.poll(async () => (await pose()).frame).toBe(row('S'));
  await page.screenshot({
    path: 'test-results/ascension-walk-front.jpg',
    type: 'jpeg',
    quality: 75,
  });
  await page.keyboard.press('Escape');
  const paused = await pose();
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(250);
  expect(await pose()).toEqual(paused);
  await page.keyboard.up('ArrowRight');
});

test('melee and both casting hands keep the standing frame', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin your story' }).click();
  const pose = () =>
    page.evaluate(async () => {
      const entry = (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src;
      const { game } = await import(/* @vite-ignore */ entry);
      const hero = game.scene.getScene('world').children.getByName('hero');
      return { texture: hero.texture.key, frame: Number(hero.frame.name) };
    });
  const still = (frame: number) => frame % HERO_SHEET.columns === 0;
  await handDown(page, 'right');
  await page.waitForTimeout(120);
  expect((await pose()).texture).toBe(HERO_SHEET.key);
  expect(still((await pose()).frame)).toBe(true);
  await page.screenshot({
    path: 'test-results/ascension-melee.jpg',
    type: 'jpeg',
    quality: 75,
  });
  await page.mouse.up({ button: 'right' });
  await page.locator('[data-command="right"]').click();
  await handDown(page, 'right');
  await page.waitForTimeout(120);
  expect((await pose()).texture).toBe(HERO_SHEET.key);
  expect(still((await pose()).frame)).toBe(true);
  await page.mouse.up({ button: 'right' });
  await page.screenshot({
    path: 'test-results/ascension-casting.jpg',
    type: 'jpeg',
    quality: 75,
  });
  await page.locator('[data-command="left"]').click();
  await handDown(page, 'left');
  await page.waitForTimeout(120);
  expect((await pose()).texture).toBe(HERO_SHEET.key);
  expect(still((await pose()).frame)).toBe(true);
  await page.mouse.up({ button: 'left' });
});

test('two distinct villager skins render and Mira gives advice with village consequences', async ({
  page,
}) => {
  const s = newGame();
  s.started = true;
  s.player.x = 14;
  s.player.y = 14.6;
  await seed(page, s);
  const skins = await page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const scene = game.scene.getScene('world');
    return ['trader', 'grower'].map((id) => {
      const npc = scene.children.getByName(id);
      return {
        texture: npc.texture.key,
        frame: npc.frame.name,
        height: npc.displayHeight,
      };
    });
  });
  expect(skins).toEqual([
    { texture: 'villagers', frame: '0', height: 68 },
    { texture: 'villagers', frame: '1', height: 68 },
  ]);
  await page.keyboard.press('E');
  await expect(page.locator('#toast')).toContainText(
    'Mira: Buy grain from Toren',
  );
  await page.screenshot({
    path: 'test-results/ascension-villagers.jpg',
    type: 'jpeg',
    quality: 80,
  });
  await handClick(page, 'right');
  await expect(page.locator('#toast')).toContainText('Mira recoils');
  await page.keyboard.press('E');
  await expect(page.locator('#toast')).toContainText('Make amends with Toren');
  const after = await save(page);
  expect(after.relations.trust).toBe(-15);
});
