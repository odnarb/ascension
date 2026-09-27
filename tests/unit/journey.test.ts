import { describe, expect, it, vi, afterEach } from 'vitest';
import {
  applyAction,
  newGame,
  parseSave,
  GameStore,
  SAVE_KEY,
  CHECKPOINT_KEY,
  maxHp,
  maxMana,
  type State,
  type Action,
} from '../../src/model';
import {
  ageEncounter,
  ARENA,
  WORKS_SITE,
  AI_SITES,
  AUREN_SITE,
  REFUGE_SITES,
} from '../../src/encounters';
import { preservationPlan } from '../../src/continuity';
import {
  advanceCalendar,
  outstandingHarms,
  journeyObjective,
} from '../../src/journey';
import { createEquipment } from '../../src/equipment';
import { FIRST_REGIONAL_BOSS } from '../../src/campaign';
import { trader } from '../../src/world';
import { masteryReadiness } from '../../src/mastery-readiness';
import v7 from '../fixtures/save-v7.json';

it('teaches the active guardian response instead of giving directions to its entrance', () => {
  const s = newGame();
  s.journey.location = 'arena';
  for (const [id, response] of [
    ['intake-guardian', 'Sidestep'],
    ['grid-sentinel', 'discharge'],
    ['relay-warden', 'Change direction'],
  ]) {
    s.journey.encounter = { id, ...ARENA.boss, hp: 100 };
    const objective = journeyObjective(s);
    expect(objective.direction).toContain(response);
    expect(objective.direction).toContain('retreat');
    expect(objective.direction).toContain('Victory concludes this incarnation');
    expect(objective.direction).not.toContain('before entry');
  }
});

function act(s: State, a: Action) {
  const result = applyAction(s, a);
  expect(result.ok, result.message).toBe(true);
  return result.state;
}
function liberated() {
  const s = newGame();
  s.started = true;
  Object.assign(s.player, { x: 12, y: 31.7 });
  return act(s, { type: 'damageRegionalBoss', amount: 180 });
}
function enterAge(s: State) {
  Object.assign(s.player, WORKS_SITE);
  return act(s, {
    type: 'enterEncounter',
    id: ageEncounter(s.campaign.age)!.id,
  });
}
function winEncounter(s: State) {
  Object.assign(s.player, ARENA.boss);
  return act(s, { type: 'damageEncounter', amount: 1000 });
}
function intelligence() {
  let s = liberated();
  for (let i = 0; i < 3; i++) {
    s = winEncounter(enterAge(s));
    s = parseSave(JSON.stringify(s));
    s = act(s, { type: 'continueLineage' });
  }
  return s;
}
function ai(s = intelligence()) {
  for (const site of AI_SITES) {
    Object.assign(s.player, site);
    s = act(s, { type: 'secureAi', id: site.id });
  }
  Object.assign(s.player, AUREN_SITE);
  return act(s, { type: 'meetAuren' });
}
function pursue() {
  const s = act(ai(), { type: 'ascend' });
  return act(s, { type: 'enterPursuit' });
}
function rift(s: State, target: 'next' | 'escape' | 'forward' | 'restore') {
  Object.assign(
    s.player,
    target === 'escape'
      ? REFUGE_SITES.escape
      : target === 'forward'
        ? REFUGE_SITES.forward
        : REFUGE_SITES.portal,
  );
  return act(s, { type: 'rift', target });
}
afterEach(() => vi.unstubAllGlobals());

describe('earned choices between refuge encounters', () => {
  it('allows first-time choices in each cleared refuge, persists through transitions, and never refills vitals', () => {
    let s = pursue();
    s.skills.magic = 60;
    expect(applyAction(s, { type: 'choosePerk', id: 'deep-well' }).ok).toBe(
      false,
    );
    s = winEncounter(s);
    s.player.hp = 42;
    s.player.mana = 19;
    s.player.stamina = 13;
    // The same coordinates as an overworld threat are not a threat here.
    Object.assign(s.player, { x: s.boars[0].x, y: s.boars[0].y });
    expect(masteryReadiness(s).skills.magic.ready).toBe(1);
    const vitals = { ...s.player };
    s = act(s, { type: 'choosePerk', id: 'deep-well' });
    expect(s.player).toEqual(vitals);
    expect(applyAction(s, { type: 'choosePerk', id: 'conservation' }).ok).toBe(
      false,
    );
    expect(masteryReadiness(s).skills.magic.ready).toBe(1);
    Object.assign(s.player, AUREN_SITE);
    expect(applyAction(s, { type: 'respecMastery' }).ok).toBe(false);
    Object.assign(s.player, ARENA.spawn);
    s = parseSave(JSON.stringify(s));
    expect(s.mastery.selected).toContain('deep-well');
    s = rift(s, 'next');
    expect(s.journey.refuge).toBe(2);
    s = act(s, { type: 'choosePerk', id: 'winter-grip' });
    s = rift(rift(rift(s, 'escape'), 'forward'), 'next');
    expect(s.journey.refuge).toBe(3);
    expect(applyAction(s, { type: 'choosePerk', id: 'steadfast' }).ok).toBe(
      false,
    );
    s = act(winEncounter(s), { type: 'choosePerk', id: 'steadfast' });
    s = rift(s, 'next');
    expect(s.journey.refuge).toBe(4);
    s = act(winEncounter(s), { type: 'choosePerk', id: 'duelist' });
    const reloaded = parseSave(JSON.stringify(s));
    expect(reloaded).toEqual(s);
    expect(reloaded.mastery.selected).toEqual([
      'deep-well',
      'winter-grip',
      'steadfast',
      'duelist',
    ]);
    for (const id of ['winter-grip', 'lasting-ward'] as const)
      expect(applyAction(s, { type: 'choosePerk', id }).ok).toBe(false);
    s.dead = true;
    expect(applyAction(s, { type: 'choosePerk', id: 'forest-lore' }).ok).toBe(
      false,
    );
  });
});

describe('POC consumables and settlement boundaries', () => {
  it('buys catalog potions and restores only the missing vital without wasting full-stat stock', () => {
    let s = newGame();
    Object.assign(s.player, trader);
    s.inventory.coin = 100;
    s = act(s, { type: 'trade', offer: 'healingPotion' });
    s = act(s, { type: 'trade', offer: 'manaPotion' });
    expect(s.inventory.coin).toBe(67);
    const full = applyAction(s, { type: 'drink', item: 'healingPotion' });
    expect(full.ok).toBe(false);
    expect(full.state).toBe(s);
    s.player.hp = maxHp(s) - 10;
    s.player.mana = 0;
    s = act(s, { type: 'drink', item: 'healingPotion' });
    expect(s.player.hp).toBe(maxHp(s));
    expect(s.inventory.healingPotion).toBe(0);
    s = act(s, { type: 'drink', item: 'manaPotion' });
    expect(s.player.mana).toBe(Math.min(35, maxMana(s)));
    expect(s.inventory.manaPotion).toBe(0);
    expect(applyAction(s, { type: 'drink', item: 'manaPotion' }).ok).toBe(
      false,
    );
  });

  it('rejects settlement maintenance and trading in an arena while keeping potions available', () => {
    let s = enterAge(liberated());
    Object.assign(s.player, { x: 14, y: 14 });
    const gear = s.equipment[0];
    gear.condition = 20;
    s.inventory.stone = 20;
    s.inventory.healingPotion = 1;
    s.player.hp = 10;
    expect(
      applyAction(s, { type: 'maintain', uid: gear.uid, operation: 'repair' })
        .ok,
    ).toBe(false);
    expect(applyAction(s, { type: 'trade', offer: 'healingPotion' }).ok).toBe(
      false,
    );
    s = act(s, { type: 'drink', item: 'healingPotion' });
    expect(s.player.hp).toBe(45);
    s.dead = true;
    s.inventory.healingPotion = 1;
    expect(applyAction(s, { type: 'drink', item: 'healingPotion' }).ok).toBe(
      false,
    );
  });
});

describe('age-ending continuity', () => {
  it('requires liberation and a physical approach, then freezes the disclosed preservation plan', () => {
    const fresh = newGame();
    Object.assign(fresh.player, WORKS_SITE);
    expect(
      applyAction(fresh, { type: 'enterEncounter', id: 'intake-guardian' }).ok,
    ).toBe(false);
    const s = liberated();
    Object.assign(s.player, { x: 10, y: 10 });
    expect(
      applyAction(s, { type: 'enterEncounter', id: 'intake-guardian' }).ok,
    ).toBe(false);
    const entered = enterAge(s);
    expect(entered.journey.location).toBe('arena');
    expect(entered.journey.plan).toEqual(preservationPlan(s));
    expect(
      applyAction(entered, { type: 'enterEncounter', id: 'grid-sentinel' }).ok,
    ).toBe(false);
  });
  it('preserves identity, mastery, storage, family records and applies upkeep once through reload and handoff', () => {
    const s = liberated();
    s.inventory.coin = 1000;
    s.skills.crafting = 78;
    s.spouse = 'Mira';
    s.children = [
      { name: 'Remembered', age: 40, sex: 'daughter', alive: false },
    ];
    s.buildings = [
      { id: 'family-home', kind: 'cottage', x: 8, y: 17, condition: 76 },
    ];
    s.storage.inventory.iron = 15;
    const gear = createEquipment(s, 'iron-sword');
    gear.quality = 'Fine';
    gear.condition = 83;
    const plan = preservationPlan(s)!;
    const won = winEncounter(enterAge(s));
    expect(won.journey.summary?.spent).toBe(plan.spent);
    expect(won.inventory.coin).toBe(1000 - plan.spent);
    expect(won.skills.crafting).toBe(78);
    expect(won.storage).toEqual(s.storage);
    expect(won.equipment.find((e) => e.uid === gear.uid)?.quality).toBe('Fine');
    expect(won.journey.lives[0].children).toEqual(s.children);
    const resumed = parseSave(JSON.stringify(won));
    expect(resumed).toEqual(won);
    expect(applyAction(resumed, { type: 'sleep' }).state).toBe(resumed);
    const next = act(resumed, { type: 'continueLineage', name: 'New Keeper' });
    expect(next.name).toBe('New Keeper');
    expect(next.campaign.age).toBe('mechanization');
    expect(next.generation).toBe(4);
    expect(next.inventory).toEqual(won.inventory);
    expect(next.equipment).toEqual(won.equipment);
    expect(next.journey.lives).toEqual(won.journey.lives);
    expect(next.children).toEqual([]);
    expect(next.spouse).toBeNull();
    expect(next.player.hp).toBe(maxHp(next));
    expect(applyAction(next, { type: 'continueLineage' }).state).toBe(next);
    expect(parseSave(JSON.stringify(next))).toEqual(next);
  });
  it('uses asset/time needs independent of wealth, stable priority and repairable deterioration', () => {
    const s = liberated();
    s.inventory.coin = 10;
    s.buildings = [
      { id: 'home', kind: 'cottage', x: 8, y: 17, condition: 100 },
    ];
    const poor = preservationPlan(s)!;
    const rich = preservationPlan({
      ...s,
      inventory: { ...s.inventory, coin: 10000 },
    })!;
    expect(poor.lines.map((l) => l.need)).toEqual(
      rich.lines.map((l) => l.need),
    );
    expect(poor.spent).toBe(1);
    expect(poor.lines[0].paid).toBe(1);
    expect(poor.lines.slice(1).every((l) => l.paid === 0)).toBe(true);
    let next = act(winEncounter(enterAge(s)), { type: 'continueLineage' });
    expect(next.buildings[0].condition).toBeLessThan(100);
    expect(next.buildings).toHaveLength(1);
    Object.assign(next.player, { x: 8, y: 17.8 });
    next.inventory.wood = 1;
    next.inventory.stone = 1;
    next = act(next, { type: 'repairBuilding', id: 'home' });
    expect(next.buildings[0].condition).toBe(100);
  });
  it('delivers all four ages exactly once without making Intelligence another descendant transition', () => {
    const s = intelligence();
    expect(s.campaign.age).toBe('intelligence');
    expect(s.generation).toBe(10);
    expect(s.journey.lives).toHaveLength(3);
    expect(s.campaign.pendingTransition).toBeNull();
    expect(preservationPlan(s)).toBeNull();
    const final = ai(s);
    expect(final.campaign.finalThreshold).toBe(true);
    expect(final.generation).toBe(10);
    expect(final.journey.lives).toHaveLength(3);
    expect(applyAction(final, { type: 'secureAi', id: 'computing' }).ok).toBe(
      false,
    );
  });
});
describe('responsibility and material breakthrough', () => {
  it('requires archives and power before computing, then Auren before ascension', () => {
    const s = intelligence();
    Object.assign(s.player, AI_SITES[2]);
    expect(applyAction(s, { type: 'secureAi', id: 'computing' }).ok).toBe(
      false,
    );
    expect(applyAction(s, { type: 'ascend' }).ok).toBe(false);
    expect(applyAction(s, { type: 'enterPursuit' }).ok).toBe(false);
    const complete = ai(s);
    const ascended = act(complete, { type: 'ascend' });
    expect(ascended.journey.ascended).toBe(true);
    expect(ascended.player.hp).toBe(maxHp(complete) + 40);
    expect(ascended.player.mana).toBe(maxMana(complete) + 30);
  });
  it('records only actual assaults; generic trust payments cannot erase obligations; work resumes across load', () => {
    let s = ai();
    s.inventory.herbs = 4;
    s.inventory.coin = 20;
    s = act(s, { type: 'harmNpc', name: 'Toren' });
    s = act(s, { type: 'harmNpc', name: 'Toren' });
    expect(outstandingHarms(s)[0].incidents).toBe(2);
    expect(applyAction(s, { type: 'ascend' }).ok).toBe(false);
    s = act(s, { type: 'trade', offer: 'restitution' });
    expect(outstandingHarms(s)).toHaveLength(1);
    Object.assign(s.player, { x: trader.x, y: trader.y + 0.8 });
    const id = s.journey.obligations[0].id;
    s = act(s, { type: 'supplyAmends', id });
    expect(s.inventory.herbs).toBe(0);
    for (let i = 0; i < 40; i++)
      s = act(s, { type: 'workAmends', id, seconds: 0.1 });
    s = parseSave(JSON.stringify(s));
    expect(s.journey.obligations[0].service).toBeCloseTo(4);
    for (let i = 0; i < 60; i++)
      s = act(s, { type: 'workAmends', id, seconds: 0.1 });
    expect(outstandingHarms(s)).toHaveLength(0);
    expect(applyAction(s, { type: 'supplyAmends', id }).ok).toBe(false);
    Object.assign(s.player, AUREN_SITE);
    s = act(s, { type: 'ascend' });
    expect(applyAction(s, { type: 'harmNpc', name: 'Toren' }).ok).toBe(false);
  });
  it('does not infer harms from old negative reputation', () => {
    const old = structuredClone(v7);
    old.relations.trust = -50;
    expect(parseSave(JSON.stringify(old)).journey.obligations).toEqual([]);
  });
});
describe('finite pursuit and restoration', () => {
  it('carries victories, wounds and destroyed routes through all refuges and preserves history at home', () => {
    let s = pursue();
    const departure = structuredClone(s.journey.departure);
    const possessions = structuredClone(s.inventory),
      skills = s.skills.crafting,
      lives = structuredClone(s.journey.lives);
    expect(applyAction(s, { type: 'rift', target: 'next' }).ok).toBe(false);
    s = winEncounter(s);
    expect(s.journey.entryDestroyed).toBe(true);
    s = rift(s, 'next');
    expect(s.journey.refuge).toBe(2);
    expect(applyAction(s, { type: 'rift', target: 'next' }).ok).toBe(false);
    s = rift(s, 'escape');
    expect(applyAction(s, { type: 'rift', target: 'escape' }).ok).toBe(false);
    s = rift(s, 'forward');
    s = parseSave(JSON.stringify(s));
    s = rift(s, 'next');
    s = winEncounter(s);
    s = rift(s, 'next');
    s = winEncounter(s);
    expect(s.journey.wounds).toEqual([
      'veyr-first',
      'veyr-second',
      'veyr-final',
    ]);
    expect(s.journey.victory).toBe(true);
    expect(s.journey.restored).toBe(false);
    s = rift(s, 'restore');
    expect(s.journey.location).toBe('home');
    expect(s.day).toBe(departure!.day);
    expect(s.clock).toBe(departure!.clock);
    expect(s.inventory).toEqual(possessions);
    expect(s.skills.crafting).toBe(skills);
    expect(s.journey.lives).toEqual(lives);
    expect(s.journey.escapeDestroyed).toBe(true);
    expect(s.campaign.age).toBe('intelligence');
    expect(applyAction(s, { type: 'enterPursuit' }).ok).toBe(false);
    Object.assign(s.player, AUREN_SITE);
    s = act(s, { type: 'visitCity' });
    expect(s.journey.cityVisited).toBe(true);
    expect(s.journey.location).toBe('home');
    expect(parseSave(JSON.stringify(s))).toEqual(s);
  });
  it('does not advance home time during pursuit; ordinary play uses 20:1, menus call no tick', () => {
    const s = newGame();
    s.journey.calendarSeconds = 86390;
    advanceCalendar(s, 1);
    expect(s.day).toBe(2);
    expect(s.journey.calendarSeconds).toBe(10);
    expect(s.age).toBe(18);
    s.journey.ageDays = 364;
    s.journey.calendarSeconds = 86390;
    advanceCalendar(s, 1);
    expect(s.age).toBe(19);
    expect(s.journey.ageDays).toBe(0);
    const p = pursue();
    const before = structuredClone(p);
    advanceCalendar(p, 4320);
    expect(p).toEqual(before);
  });
  it('handles a birthday at the lifespan limit without creating a descendant or reviving an ordinary dead relative', () => {
    const s = newGame();
    s.age = 99;
    s.journey.ageDays = 364;
    s.journey.calendarSeconds = 86390;
    s.children = [
      { name: 'Remembered', age: 60, sex: 'daughter', alive: false },
    ];
    advanceCalendar(s, 1);
    expect(s.age).toBe(100);
    expect(s.dead).toBe(true);
    expect(s.generation).toBe(1);
    expect(s.campaign.age).toBe('foundations');
    expect(s.children[0].alive).toBe(false);
    expect(s.journey.summary).toBeNull();
    expect(parseSave(JSON.stringify(s))).toEqual(s);
  });
  it('rejects corrupted routes, missing summaries and unknown encounter data', () => {
    for (const mutate of [
      (s: State) => {
        s.journey.location = 'refuge';
      },
      (s: State) => {
        s.journey.ascended = true;
      },
      (s: State) => {
        s.journey.forwardOpen = true;
      },
      (s: State) => {
        s.journey.wounds = ['veyr-final'];
      },
      (s: State) => {
        s.journey.encounter = { id: 'invented', hp: 2, x: 15, y: 15 };
      },
    ]) {
      const s = newGame();
      mutate(s);
      expect(() => parseSave(JSON.stringify(s))).toThrow();
    }
    const summary = winEncounter(enterAge(liberated()));
    summary.journey.summary = null;
    expect(() => parseSave(JSON.stringify(summary))).toThrow();
  });
});
describe('v8 migration and checkpoint progression', () => {
  it('keeps an applied life summary through write failure and repairs the checkpoint without charging twice', () => {
    const data = new Map<string, string>();
    let failing = false;
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (failing) throw new Error('Quota exceeded');
        data.set(k, v);
      },
    });
    const store = new GameStore();
    const s = liberated();
    s.inventory.coin = 100;
    store.state = enterAge(s);
    expect(store.save()).toBe(true);
    const before = data.get(SAVE_KEY);
    store.state = winEncounter(store.state);
    const summary = structuredClone(store.state.journey.summary);
    const coins = store.state.inventory.coin;
    failing = true;
    expect(store.save()).toBe(false);
    expect(data.get(SAVE_KEY)).toBe(before);
    expect(store.state.journey.summary).toEqual(summary);
    expect(store.hasCheckpoint()).toBe(false);
    failing = false;
    expect(store.save()).toBe(true);
    expect(store.loadCheckpoint()).toBe(true);
    expect(store.state.inventory.coin).toBe(coins);
    expect(store.state.journey.summary).toEqual(summary);
    expect(store.act({ type: 'continueLineage' }).ok).toBe(true);
    expect(store.state.inventory.coin).toBe(coins);
    expect(store.act({ type: 'continueLineage' }).ok).toBe(false);
  });
  it('backs up exact v7 text and retains previous story fields without claiming unearned progress', () => {
    const raw = JSON.stringify(v7, null, 3),
      data = new Map([['ascension.save.v7', raw]]);
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => data.set(k, v),
    });
    const store = new GameStore();
    expect(store.load()).toBe(true);
    expect(store.state.version).toBe(12);
    for (const [key, value] of Object.entries(v7))
      if (
        ![
          'version',
          'history',
          'monster',
          'monsterDefeatedAt',
          'buildings',
          'campaign',
        ].includes(key)
      )
        expect(store.state[key as keyof State]).toEqual(value);
    expect(store.state.history.slice(0, v7.history.length)).toEqual(v7.history);
    expect(store.state.boars[0]).toEqual({
      ...v7.monster,
      x: 35,
      y: 27,
      id: 'boar',
      home: { x: 35, y: 27 },
      defeatedAt: v7.monsterDefeatedAt,
      slow: 0,
    });
    expect(store.state.campaign).toEqual({
      ...v7.campaign,
      regionalBoss: {
        ...FIRST_REGIONAL_BOSS.home,
        hp: v7.campaign.regionalBoss.hp,
      },
    });
    expect(
      store.state.buildings.map(({ id, kind, condition }) => ({
        id,
        kind,
        condition,
      })),
    ).toEqual(
      v7.buildings.map(({ id, kind, condition }) => ({ id, kind, condition })),
    );
    expect(data.get('ascension.save.v7.backup.wildlife-v12')).toBe(raw);
    expect(data.get('ascension.save.v7')).toBe(raw);
    expect(parseSave(data.get(SAVE_KEY)!)).toEqual(store.state);
    expect(store.state.journey.ai).toEqual([]);
  });
  it('converts a matching v7 checkpoint with an exact backup, and rejects stale milestones', () => {
    const raw = JSON.stringify({ ...v7, started: true });
    const data = new Map([['ascension.checkpoint.v7', raw]]);
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => data.set(k, v),
    });
    const store = new GameStore();
    store.state = parseSave(raw);
    expect(store.hasCheckpoint()).toBe(true);
    expect(store.loadCheckpoint()).toBe(true);
    expect(data.get('ascension.checkpoint.v7.backup.wildlife-v12')).toBe(raw);
    expect(data.has(CHECKPOINT_KEY)).toBe(true);
    store.state = ai();
    expect(store.save()).toBe(true);
    const checkpoint = data.get(CHECKPOINT_KEY)!;
    store.state = act(store.state, { type: 'ascend' });
    expect(store.hasCheckpoint()).toBe(false);
    expect(store.loadCheckpoint()).toBe(false);
    expect(data.get(CHECKPOINT_KEY)).toBe(checkpoint);
    expect(store.save()).toBe(true);
    expect(store.hasCheckpoint()).toBe(true);
  });
  it('rejects unknown older payloads and future versions without resetting data', () => {
    expect(() => parseSave(JSON.stringify({ ...v7, journey: {} }))).toThrow(
      /Unrecognized/,
    );
    expect(() =>
      parseSave(JSON.stringify({ ...newGame(), version: 13 })),
    ).toThrow(/Unsupported/);
  });
});
