import { test, expect, type Page } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import {
  applyAction,
  maxHp,
  maxMana,
  maxStamina,
  newGame,
  parseSave,
  SAVE_KEY,
  type State,
} from '../../src/model';
import { activeEquipment, createEquipment } from '../../src/equipment';
import { WORKS_SITE, encounterDefinition } from '../../src/encounters';
import type { ItemId, Slot } from '../../src/items';
import { aimAt, readState } from './gameplay-helpers';

// Large tests. These are prepared valid build fixtures, not earned-progression
// evidence. After initial localStorage setup, only real mouse/keyboard/UI inputs
// change the game. Browser evaluation reads state and warning geometry only.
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

async function clickHand(page: Page, hand: 'left' | 'right') {
  await page.mouse.down({ button: hand });
  await page.waitForTimeout(30);
  await page.mouse.up({ button: hand });
}

function preparedMagic() {
  const state = newGame();
  state.skills.magic = 60;
  state.leftHand = 'ember';
  return state;
}

function enterIntake(state: State) {
  state.campaign.defeatedBosses = ['woodland-anchor'];
  state.campaign.liberatedRegions = ['woodland-approach'];
  state.campaign.veyrWeakening = 1;
  state.campaign.regionalBoss.hp = 0;
  Object.assign(state.player, WORKS_SITE);
  const entered = applyAction(state, {
    type: 'enterEncounter',
    id: 'intake-guardian',
  });
  expect(entered.ok).toBe(true);
  return entered.state;
}

async function sceneView(page: Page) {
  return page.evaluate(async () => {
    const entry = (
      document.querySelector('script[src*="/src/main.ts"]') as HTMLScriptElement
    ).src;
    const { game } = await import(/* @vite-ignore */ entry);
    const state = game.scene.getScene('world').store.state;
    const scene = game.scene.getScene(
      state.journey.location === 'home' ? 'world' : 'campaign',
    );
    return {
      cooldown: scene.cooldown,
      phase: scene.motion?.phase ?? '',
      remaining: scene.motion?.remaining ?? 0,
    };
  });
}

test('Ward spends once, pauses in a menu, expires without practice and can be cast again', async ({
  page,
}) => {
  const initial = preparedMagic();
  initial.spellAssignments.leftHand = 'ward';
  await seed(page, initial);
  await aimAt(page, { x: initial.player.x + 1, y: initial.player.y });
  await clickHand(page, 'left');
  await expect
    .poll(async () => (await readState(page)).combatEffects.ward)
    .toBeGreaterThan(0);
  await expect(page.locator('#effect-ward')).toContainText('Ward');
  await page.keyboard.press('I');
  const paused = await readState(page);
  expect(paused.player.mana).toBeCloseTo(initial.player.mana - 22, 0);
  await page.waitForTimeout(900);
  expect((await readState(page)).combatEffects).toEqual(paused.combatEffects);
  expect((await sceneView(page)).cooldown).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(850);
  const beforeDuplicate = await readState(page);
  await aimAt(page, { x: initial.player.x + 1, y: initial.player.y });
  await clickHand(page, 'left');
  const duplicate = await readState(page);
  expect(duplicate.player.mana).toBeGreaterThanOrEqual(
    beforeDuplicate.player.mana,
  );
  expect(duplicate.combatEffects.ward).toBeLessThanOrEqual(
    beforeDuplicate.combatEffects.ward,
  );
  await expect
    .poll(async () => (await readState(page)).combatEffects.ward, {
      timeout: 4500,
    })
    .toBe(0);
  await expect(page.locator('#effect-ward')).toHaveCount(0);
  expect((await readState(page)).skills.magic).toBe(60);
  await clickHand(page, 'left');
  await expect
    .poll(async () => (await readState(page)).combatEffects.ward)
    .toBeGreaterThan(0);
  expect((await readState(page)).skills.magic).toBe(60);
});

test('a real hostile impact consumes Ward once and awards defensive practice', async ({
  page,
}) => {
  const initial = enterIntake(preparedMagic());
  initial.spellAssignments.leftHand = 'ward';
  await seed(page, initial);
  await expect
    .poll(async () => (await sceneView(page)).phase)
    .toBe('lineWarning');
  await aimAt(page, initial.journey.encounter!);
  await clickHand(page, 'left');
  await expect
    .poll(async () => (await readState(page)).skills.magic, { timeout: 5000 })
    .toBe(61);
  await page.keyboard.press('I');
  const hit = await readState(page);
  expect(hit.combatEffects.ward).toBe(0);
  await expect(page.locator('#effect-ward')).toHaveCount(0);
  expect(initial.player.hp - hit.player.hp).toBeCloseTo(
    encounterDefinition('intake-guardian')!.damage * 0.6,
    3,
  );
  expect(hit.xp).toBe(initial.xp + 2);
});

test('Rime applies a timed slow through an actual mouse hit and the menu pauses its remaining duration', async ({
  page,
}) => {
  const initial = preparedMagic();
  initial.spellAssignments.leftHand = 'rime';
  Object.assign(initial.player, { x: 36.8, y: 27 });
  await seed(page, initial);
  await aimAt(page, initial.monster);
  await clickHand(page, 'left');
  await expect.poll(async () => (await readState(page)).monster.hp).toBe(40);
  await expect(page.locator('#effect-boarSlow')).toContainText(
    'Rime · wild boar',
  );
  await page.keyboard.press('I');
  const paused = await readState(page);
  expect(paused.skills.magic).toBe(61);
  expect(paused.combatEffects.boarSlow).toBeGreaterThan(2);
  expect(paused.player.mana).toBeCloseTo(initial.player.mana - 18, 0);
  await page.waitForTimeout(800);
  expect((await readState(page)).combatEffects.boarSlow).toBe(
    paused.combatEffects.boarSlow,
  );
  await page.keyboard.press('Escape');
  await expect
    .poll(async () => (await readState(page)).combatEffects.boarSlow, {
      timeout: 4500,
    })
    .toBe(0);
  await expect(page.locator('#effect-boarSlow')).toHaveCount(0);
});

test('a heavy weapon commits shared recovery across hands and a paused inventory', async ({
  page,
}) => {
  const initial = preparedMagic();
  activeEquipment(initial, 'rightHand')!.itemId = 'stone-pickaxe';
  await seed(page, initial);
  await aimAt(page, { x: initial.player.x + 1, y: initial.player.y });
  await clickHand(page, 'right');
  await page.keyboard.press('I');
  const paused = await readState(page);
  const recovery = (await sceneView(page)).cooldown;
  expect(recovery).toBeGreaterThan(0.3);
  await page.waitForTimeout(800);
  expect((await sceneView(page)).cooldown).toBe(recovery);
  await page.keyboard.press('Escape');
  await aimAt(page, { x: initial.player.x + 1, y: initial.player.y });
  await clickHand(page, 'left');
  expect((await readState(page)).player.mana).toBe(paused.player.mana);
  await expect.poll(async () => (await sceneView(page)).cooldown).toBe(0);
  await clickHand(page, 'left');
  await expect
    .poll(async () => (await readState(page)).player.mana)
    .toBeLessThan(paused.player.mana);
});

function buildFixture(build: 'sword-shield' | 'ember-rime') {
  let state = preparedMagic();
  state.skills.combat = 60;
  state.skills.crafting = 60;
  state.xp = 120;
  state.mastery.selected =
    build === 'sword-shield'
      ? ['measured-strikes', 'bulwark', 'fitted-armor', 'heirloom-care']
      : ['conservation', 'winter-grip', 'fitted-armor', 'heirloom-care'];
  const pieces: [ItemId, Slot][] = [
    ['iron-sword', 'rightHand'],
    ['iron-helmet', 'head'],
    ['iron-cuirass', 'chest'],
    ['iron-gauntlets', 'hands'],
    ['iron-greaves', 'legs'],
    ['iron-boots', 'feet'],
  ];
  for (const [id, slot] of pieces)
    state.equipmentSlots[slot] = createEquipment(state, id).uid;
  if (build === 'sword-shield') state.leftHand = 'shield';
  else {
    state.leftHand = 'ember';
    state.rightHand = 'ember';
    state.spellAssignments.rightHand = 'rime';
  }
  state = enterIntake(state);
  state.player.hp = maxHp(state);
  state.player.mana = maxMana(state);
  state.player.stamina = maxStamina(state);
  return state;
}

async function fightBuild(page: Page, build: 'sword-shield' | 'ember-rime') {
  const initial = await readState(page);
  const observed = {
    build,
    clockSeconds: 0,
    minimumHp: initial.player.hp,
    minimumMana: initial.player.mana,
    minimumStamina: initial.player.stamina,
    physicalInputs: 0,
    emberInputs: 0,
    rimeInputs: 0,
    guardResponses: 0,
    largestObservedSlow: 0,
  };
  if (build === 'sword-shield') {
    // Deliberately answer the opening warned charge with the equipped shield,
    // then use the same movement/attack player for the rest of the encounter.
    await expect
      .poll(async () => (await sceneView(page)).phase)
      .toBe('lineWarning');
    await aimAt(page, (await readState(page)).journey.encounter!);
    await page.mouse.down({ button: 'left' });
    await expect
      .poll(async () => (await readState(page)).player.hp)
      .toBeLessThan(initial.player.hp);
    await page.mouse.up({ button: 'left' });
    expect((await readState(page)).player.stamina).toBeLessThan(
      initial.player.stamina - 5,
    );
    observed.guardResponses++;
  }
  const deadline = Date.now() + 150000;
  while (Date.now() < deadline) {
    const state = await readState(page);
    observed.minimumHp = Math.min(observed.minimumHp, state.player.hp);
    observed.minimumMana = Math.min(observed.minimumMana, state.player.mana);
    observed.minimumStamina = Math.min(
      observed.minimumStamina,
      state.player.stamina,
    );
    observed.largestObservedSlow = Math.max(
      observed.largestObservedSlow,
      state.combatEffects.encounterSlow,
    );
    expect(state.dead, `${build} prepared fixture survived`).toBe(false);
    if (!state.journey.encounter) {
      observed.clockSeconds = state.clock - initial.clock;
      return observed;
    }
    const plan = await page.evaluate(async (build) => {
      const entry = (
        document.querySelector(
          'script[src*="/src/main.ts"]',
        ) as HTMLScriptElement
      ).src;
      const { game } = await import(/* @vite-ignore */ entry);
      const { encounterAttackGeometry, attackContains } = await import(
        /* @vite-ignore */ new URL('./encounter-combat.ts', entry).href
      );
      const { carrySpeed } = await import(
        /* @vite-ignore */ new URL('./equipment.ts', entry).href
      );
      const { attackProfile } = await import(
        /* @vite-ignore */ new URL('./player-combat.ts', entry).href
      );
      const scene = game.scene.getScene('campaign'),
        s = scene.store.state,
        p = s.player,
        enemy = s.journey.encounter;
      const motion = scene.motion;
      const shape = encounterAttackGeometry(motion, enemy.id);
      const danger = (point: { x: number; y: number }) =>
        !!shape &&
        attackContains({ ...shape, radius: shape.radius + 0.2 }, point);
      const range = (point: { x: number; y: number }) =>
        Math.hypot(point.x - enemy.x, point.y - enemy.y);
      const melee = build === 'sword-shield';
      const desired = melee ? 1.1 : 2.8;
      const threatened = danger(p);
      const vectors = [
        ['d'],
        ['d', 's'],
        ['s'],
        ['a', 's'],
        ['a'],
        ['a', 'w'],
        ['w'],
        ['d', 'w'],
      ];
      const options = vectors
        .map((keys, i) => {
          const speed = 145 * carrySpeed(s) * 0.14;
          const sx = Math.cos((i * Math.PI) / 4) * speed,
            sy = Math.sin((i * Math.PI) / 4) * speed;
          const q = { x: p.x + sx / 80 + sy / 40, y: p.y + sy / 40 - sx / 80 };
          return {
            keys,
            q,
            score: (danger(q) ? 100 : 0) + Math.abs(range(q) - desired),
          };
        })
        .filter(
          (o) => o.q.x > 10.2 && o.q.x < 19.8 && o.q.y > 10.2 && o.q.y < 19.8,
        )
        .sort((a, b) => a.score - b.score);
      const guard =
        melee &&
        threatened &&
        scene.cooldown <= 0 &&
        (motion.phase === 'line' ||
          motion.phase === 'blast' ||
          motion.remaining < 0.25);
      const origin =
        shape?.kind === 'circle'
          ? shape.center
          : { x: p.x - motion.direction.x, y: p.y - motion.direction.y };
      let hand: 'left' | 'right' | null = null;
      if (scene.cooldown <= 0 && !guard) {
        if (melee) {
          const profile = attackProfile(s, 'rightHand');
          if (
            !threatened &&
            range(p) < profile.range - 0.08 &&
            p.stamina >= profile.cost
          )
            hand = 'right';
        } else {
          const rime = attackProfile(s, 'rightHand'),
            ember = attackProfile(s, 'leftHand');
          if (
            s.combatEffects.encounterSlow <= 0 &&
            range(p) < rime.range - 0.1 &&
            p.mana >= rime.cost
          )
            hand = 'right';
          else if (range(p) < ember.range - 0.1 && p.mana >= ember.cost)
            hand = 'left';
        }
      }
      return {
        keys:
          !threatened && Math.abs(range(p) - desired) < 0.2
            ? []
            : (options[0]?.keys ?? []),
        guard,
        origin,
        hand,
        enemy: { x: enemy.x, y: enemy.y },
        evade:
          !melee &&
          threatened &&
          motion.phase.endsWith('Warning') &&
          motion.remaining < 0.3 &&
          p.stamina >= 15,
      };
    }, build);
    if (plan.evade) await page.keyboard.press('Space');
    for (const key of plan.keys) await page.keyboard.down(key);
    if (plan.guard) {
      await aimAt(page, plan.origin);
      await page.mouse.down({ button: 'left' });
      observed.guardResponses++;
    } else if (plan.hand) {
      await aimAt(page, plan.enemy);
      await page.mouse.down({ button: plan.hand });
      await page.waitForTimeout(25);
      await page.mouse.up({ button: plan.hand });
      if (build === 'sword-shield') observed.physicalInputs++;
      else if (plan.hand === 'right') observed.rimeInputs++;
      else observed.emberInputs++;
    }
    await page.waitForTimeout(100);
    if (plan.guard) await page.mouse.up({ button: 'left' });
    for (const key of plan.keys) await page.keyboard.up(key);
  }
  throw Error(
    `${build} prepared fight timed out: ${JSON.stringify(observed)} ${JSON.stringify(await readState(page))}`,
  );
}

for (const build of ['sword-shield', 'ember-rime'] as const) {
  test(`${build} prepared build wins the intake using real combat inputs`, async ({
    page,
  }, testInfo) => {
    test.setTimeout(170000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const initial = buildFixture(build);
    await seed(page, initial);
    const observed = await fightBuild(page, build);
    const observationPath = testInfo.outputPath(
      'prepared-build-observations.json',
    );
    await writeFile(observationPath, JSON.stringify(observed, null, 2));
    await testInfo.attach('prepared-build-observations', {
      path: observationPath,
      contentType: 'application/json',
    });
    expect((await readState(page)).campaign.defeatedBosses).toContain(
      'intake-guardian',
    );
    expect(observed.minimumHp).toBeGreaterThan(0);
    if (build === 'sword-shield') {
      expect(observed.physicalInputs).toBeGreaterThan(0);
      expect(observed.guardResponses).toBeGreaterThan(0);
    } else {
      expect(observed.emberInputs).toBeGreaterThan(0);
      expect(observed.rimeInputs).toBeGreaterThan(0);
      expect(observed.largestObservedSlow).toBeGreaterThan(0);
    }
    expect(errors).toEqual([]);
  });
}
