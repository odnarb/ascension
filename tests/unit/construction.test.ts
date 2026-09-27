import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  applyAction,
  newGame,
  parseSave,
  GameStore,
  CHECKPOINT_KEY,
  SAVE_KEY,
  SAVE_BACKUP_SUFFIX,
  type State,
} from '../../src/model';
import {
  constructionStage,
  cropStage,
  validConstruction,
} from '../../src/construction';
import { preservationPlan, preserveLife } from '../../src/continuity';
import { storageAccessible } from '../../src/possessions';
import v10 from '../fixtures/save-v10.json';
import { ARENA, WORKS_SITE } from '../../src/encounters';

afterEach(() => vi.unstubAllGlobals());

function site(kind: 'field' | 'cottage') {
  const s = newGame();
  s.started = true;
  s.player.x = 23;
  s.player.y = 31.5;
  s.inventory.wood = 20;
  s.inventory.stone = 20;
  s.inventory.grain = 2;
  const result = applyAction(s, { type: 'build', kind, x: 23, y: 33 });
  expect(result.ok, result.message).toBe(true);
  return result.state;
}
function work(s: State, id: string, seconds: number) {
  for (let frame = 0; frame < Math.round(seconds * 20); frame++) {
    const result = applyAction(s, {
      type: 'workConstruction',
      id,
      seconds: 0.05,
    });
    expect(result.ok, result.message).toBe(true);
    s = result.state;
  }
  return s;
}

describe('reserved active construction', () => {
  it('reserves a field once, awards only completion, and begins a fresh 25-second crop cycle', () => {
    let s = site('field');
    expect(s.inventory.wood).toBe(16);
    expect(s.inventory.grain).toBe(0);
    expect(s.skills.building).toBe(0);
    expect(s.resources['harvest:field']).toBeUndefined();
    expect(
      applyAction(s, { type: 'build', kind: 'field', x: 25, y: 33 }).state,
    ).toBe(s);
    expect(applyAction(s, { type: 'harvest', id: 'field' }).ok).toBe(false);
    s = work(s, 'field', 14.95);
    expect(s.buildings[0].construction?.workSeconds).toBeCloseTo(14.95);
    expect(s.skills.building).toBe(0);
    s = work(s, 'field', 0.05);
    expect(s.buildings[0].construction).toBeUndefined();
    expect(s.skills.building).toBe(8);
    expect(s.resources['harvest:field']).toBe(s.clock + 25);
    expect(
      applyAction(s, { type: 'workConstruction', id: 'field', seconds: 0.05 })
        .state,
    ).toBe(s);
    expect(applyAction(s, { type: 'harvest', id: 'field' }).ok).toBe(false);
    s.clock += 25;
    const harvest = applyAction(s, { type: 'harvest', id: 'field' });
    expect(harvest.ok).toBe(true);
    expect(harvest.state.inventory.grain).toBe(4);
    expect(harvest.state.resources['harvest:field']).toBe(s.clock + 25);
  });
  it('keeps a 90-second cottage investment across reload and rejects remote or skipped work', () => {
    let s = site('cottage');
    s = work(s, 'cottage', 22.5);
    expect(constructionStage(s.buildings[0])).toBe('frame');
    const before = structuredClone(s);
    expect(storageAccessible(s, 'cottage')).toBe(false);
    expect(
      applyAction(s, {
        type: 'transferStorage',
        cottageId: 'cottage',
        direction: 'deposit',
        item: 'wood',
        quantity: 1,
      }).state,
    ).toBe(s);
    for (const seconds of [0, -1, 1, 4320, Infinity, NaN])
      expect(
        applyAction(s, { type: 'workConstruction', id: 'cottage', seconds })
          .state,
      ).toBe(s);
    s = parseSave(JSON.stringify(s));
    expect(s).toEqual(before);
    s.player.y = 30.999;
    expect(
      applyAction(s, { type: 'workConstruction', id: 'cottage', seconds: 0.05 })
        .state,
    ).toBe(s);
    s.player.y = 31;
    s = work(s, 'cottage', 67.5);
    expect(s.buildings[0].construction).toBeUndefined();
    expect(s.skills.building).toBe(8);
    expect(s.inventory).toEqual(before.inventory);
    s.player.y = 31.5;
    expect(storageAccessible(s, 'cottage')).toBe(true);
  });
  it('safe sleep expires crop recovery but supplies zero construction work', () => {
    let s = site('cottage');
    s = work(s, 'cottage', 5);
    s.buildings.push({
      id: 'field',
      kind: 'field',
      x: 25,
      y: 33,
      condition: 100,
    });
    s.resources['harvest:field'] = s.clock + 25;
    const before = structuredClone(s.buildings);
    const result = applyAction(s, { type: 'sleep' });
    expect(result.ok).toBe(true);
    expect(result.state.clock).toBe(s.clock + 4320);
    expect(result.state.buildings).toEqual(before);
    expect(cropStage(result.state, result.state.buildings[1])).toBe('ripe');
  });
  it('retains unfinished investment through funded and unfunded succession without healing on completion', () => {
    for (const coin of [0, 1000]) {
      let s = work(site('cottage'), 'cottage', 45);
      s.inventory.coin = coin;
      s.buildings[0].condition = 71;
      const before = structuredClone(s.buildings[0]);
      const plan = preservationPlan(s)!;
      expect(plan.lines[0].label).toContain('unfinished');
      preserveLife(s, plan);
      expect(s.buildings[0]).toEqual({
        ...before,
        condition: before.condition - plan.lines[0].loss,
      });
      const retainedCondition = s.buildings[0].condition;
      s = parseSave(JSON.stringify(s));
      s = work(s, 'cottage', 45);
      expect(s.buildings[0].condition).toBe(retainedCondition);
    }
  });
  it('carries the saved site through an actual age-ending summary and descendant handoff', () => {
    let s = work(site('cottage'), 'cottage', 12.5);
    s.inventory.coin = 1000;
    Object.assign(s.player, { x: 12, y: 31.7 });
    s = applyAction(s, { type: 'damageRegionalBoss', amount: 180 }).state;
    Object.assign(s.player, WORKS_SITE);
    s = applyAction(s, { type: 'enterEncounter', id: 'intake-guardian' }).state;
    Object.assign(s.player, ARENA.boss);
    const before = structuredClone(s.buildings);
    const won = applyAction(s, { type: 'damageEncounter', amount: 1000 });
    expect(won.ok).toBe(true);
    expect(won.state.journey.summary).not.toBeNull();
    s = parseSave(JSON.stringify(won.state));
    expect(s.buildings).toEqual(before);
    expect(
      applyAction(s, { type: 'workConstruction', id: 'cottage', seconds: 0.05 })
        .ok,
    ).toBe(false);
    s = applyAction(s, { type: 'continueLineage' }).state;
    expect(s.buildings).toEqual(before);
    s = parseSave(JSON.stringify(s));
    expect(s.buildings[0].construction?.workSeconds).toBeCloseTo(12.5);
  });
  it('migrates a v10 checkpoint with exact backup and current partial projects reload without writes', () => {
    const raw = JSON.stringify(v10);
    const data = new Map<string, string>([['ascension.checkpoint.v10', raw]]);
    const setItem = vi.fn((key: string, value: string) => data.set(key, value));
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => data.get(key) ?? null,
      setItem,
    });
    const store = new GameStore();
    store.state = parseSave(raw);
    expect(store.loadCheckpoint()).toBe(true);
    expect(data.get('ascension.checkpoint.v10' + SAVE_BACKUP_SUFFIX)).toBe(raw);
    expect(data.get('ascension.checkpoint.v10')).toBe(raw);
    expect(store.state.buildings).toEqual(v10.buildings);
    const partial = work(site('cottage'), 'cottage', 7.5);
    const current = JSON.stringify(partial);
    data.set(SAVE_KEY, current);
    data.set(CHECKPOINT_KEY, current);
    store.state = partial;
    setItem.mockClear();
    expect(store.load()).toBe(true);
    expect(store.loadCheckpoint()).toBe(true);
    expect(store.state).toEqual(partial);
    expect(setItem).not.toHaveBeenCalled();
  });
  it('projects rendering stages from saved work and recovery deadlines', () => {
    const s = site('cottage');
    const b = s.buildings[0];
    for (const [seconds, expected] of [
      [0, 'foundation'],
      [22.5, 'frame'],
      [45, 'walls'],
      [67.5, 'roof'],
    ] as const) {
      b.construction!.workSeconds = seconds;
      expect(constructionStage(b)).toBe(expected);
      expect(constructionStage(parseSave(JSON.stringify(s)).buildings[0])).toBe(
        expected,
      );
    }
    const field = {
      id: 'field',
      kind: 'field',
      x: 23,
      y: 35,
      condition: 100,
    } as const;
    for (const [remaining, expected] of [
      [25, 'soil'],
      [18, 'sprouts'],
      [10, 'green'],
      [0, 'ripe'],
    ] as const) {
      s.resources['harvest:field'] = s.clock + remaining;
      expect(cropStage(s, field)).toBe(expected);
    }
  });
  it('rejects malformed or over-completed construction without rewriting legacy unknown data', () => {
    const s = site('cottage');
    for (const value of [
      null,
      {},
      { workSeconds: -1 },
      { workSeconds: 90 },
      { workSeconds: '2' },
      { workSeconds: 2, active: true },
    ]) {
      const malformed = { ...s.buildings[0], construction: value };
      expect(validConstruction(malformed as State['buildings'][number])).toBe(
        false,
      );
      expect(() =>
        parseSave(JSON.stringify({ ...s, buildings: [malformed] })),
      ).toThrow();
    }
    expect(() =>
      parseSave(JSON.stringify({ ...v10, buildings: s.buildings })),
    ).toThrow(/construction/i);
    expect(() =>
      parseSave(
        JSON.stringify({
          ...s,
          buildings: [{ ...s.buildings[0], kind: 'forge' }],
        }),
      ),
    ).toThrow();
  });
});
