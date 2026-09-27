import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import v11 from '../fixtures/save-v11.json';
import {
  CHECKPOINT_KEY,
  GameStore,
  SAVE_BACKUP_SUFFIX,
  SAVE_KEY,
  applyAction,
  newGame,
  parseSave,
  type State,
} from '../../src/model';
import { BOAR_DEFINITIONS, validBoars } from '../../src/wildlife';
import { clearCombatEffects } from '../../src/player-combat';

function storage(entries: Record<string, string> = {}) {
  const data = new Map(Object.entries(entries));
  const setItem = vi.fn((key: string, value: string) => data.set(key, value));
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem,
  });
  return { data, setItem };
}
const frozen = readFileSync(
  new URL('../fixtures/save-v11.json', import.meta.url),
  'utf8',
);
afterEach(() => vi.unstubAllGlobals());

describe('v12 wildlife saves (unit; no network)', () => {
  it.each([
    { hp: 17, looted: false, slow: 2.75 },
    { hp: 50, looted: true, slow: 6 },
    { hp: 0, looted: false, slow: 5 },
    { hp: 0, looted: true, slow: 0 },
  ])(
    'preserves the accepted v11 record exactly: $hp health, looted=$looted, slow=$slow',
    ({ hp, looted, slow }) => {
      const old = structuredClone(v11);
      old.monster = { x: 33.125, y: 26.875, hp, looted };
      old.monsterDefeatedAt = -10000;
      old.combatEffects.boarSlow = slow;
      const raw = JSON.stringify(old, null, 3);
      const state = parseSave(raw);
      expect(state.boars[0]).toEqual({
        id: 'boar',
        home: { x: 35, y: 27 },
        ...old.monster,
        defeatedAt: -10000,
        slow,
      });
      expect(state.boars.slice(1)).toEqual(
        BOAR_DEFINITIONS.slice(1).map(({ id, home }) => ({
          id,
          home,
          ...home,
          hp: 0,
          looted: true,
          defeatedAt: -9999,
          slow: 0,
        })),
      );
      expect(state).not.toHaveProperty('monster');
      expect(state).not.toHaveProperty('monsterDefeatedAt');
      expect(state.combatEffects).not.toHaveProperty('boarSlow');
      for (const [key, value] of Object.entries(old))
        if (
          ![
            'version',
            'monster',
            'monsterDefeatedAt',
            'combatEffects',
          ].includes(key)
        )
          expect(state[key as keyof State], key).toEqual(value);
      expect(parseSave(JSON.stringify(state))).toEqual(state);
      expect(JSON.stringify(old, null, 3)).toBe(raw);
    },
  );

  it('retains each individual state through parse, save, reload and checkpoint, clearing only transient timers on restore', () => {
    const { data, setItem } = storage();
    const store = new GameStore();
    store.state.started = true;
    Object.assign(store.state.boars[0], {
      x: 34.2,
      y: 26.3,
      hp: 19,
      looted: false,
      slow: 1.2,
    });
    Object.assign(store.state.boars[1], {
      x: 20.4,
      y: 6.1,
      hp: 0,
      looted: false,
      defeatedAt: 72,
      slow: 3,
    });
    Object.assign(store.state.boars[2], {
      x: 5.2,
      y: 25.2,
      hp: 0,
      looted: true,
      defeatedAt: 81,
      slow: 0,
    });
    store.state.clock = 100;
    store.state.combatEffects.ward = 2;
    const before = structuredClone(store.state);
    expect(parseSave(JSON.stringify(before))).toEqual(before);
    expect(store.save()).toBe(true);
    expect(store.saveCheckpoint()).toBe(true);
    const raw = data.get(SAVE_KEY);
    const checkpoint = data.get(CHECKPOINT_KEY);
    clearCombatEffects(before);
    setItem.mockClear();
    expect(store.load()).toBe(true);
    expect(store.state).toEqual(before);
    expect(store.loadCheckpoint()).toBe(true);
    expect(store.state).toEqual(before);
    expect(data.get(SAVE_KEY)).toBe(raw);
    expect(data.get(CHECKPOINT_KEY)).toBe(checkpoint);
    expect(setItem).not.toHaveBeenCalled();
  });

  const mutations: [string, (s: State) => void][] = [
    [
      'missing list',
      (s) => {
        delete (s as Partial<State>).boars;
      },
    ],
    [
      'missing record',
      (s) => {
        s.boars.pop();
      },
    ],
    [
      'duplicate ID',
      (s) => {
        s.boars[1].id = 'boar';
      },
    ],
    [
      'unknown ID',
      (s) => {
        Object.assign(s.boars[1], { id: 'boar-future' });
      },
    ],
    [
      'extra record',
      (s) => {
        s.boars.push(structuredClone(s.boars[0]));
      },
    ],
    [
      'changed home',
      (s) => {
        s.boars[1].home.x++;
      },
    ],
    [
      'missing home',
      (s) => {
        Reflect.deleteProperty(s.boars[1], 'home');
      },
    ],
    [
      'home extra',
      (s) => {
        Object.assign(s.boars[1].home, { z: 0 });
      },
    ],
    [
      'record extra',
      (s) => {
        Object.assign(s.boars[1], { rewarded: false });
      },
    ],
    [
      'negative hp',
      (s) => {
        s.boars[1].hp = -1;
      },
    ],
    [
      'excess hp',
      (s) => {
        s.boars[1].hp = 50.1;
      },
    ],
    [
      'wrong looted type',
      (s) => {
        Object.assign(s.boars[1], { looted: 1 });
      },
    ],
    [
      'negative x',
      (s) => {
        s.boars[1].x = -0.1;
      },
    ],
    [
      'excess y',
      (s) => {
        s.boars[1].y = 40.1;
      },
    ],
    [
      'nonfinite position',
      (s) => {
        s.boars[1].x = Infinity;
      },
    ],
    [
      'old timestamp',
      (s) => {
        s.boars[1].defeatedAt = -10000.1;
      },
    ],
    [
      'nonfinite timestamp',
      (s) => {
        s.boars[1].defeatedAt = NaN;
      },
    ],
    [
      'negative slow',
      (s) => {
        s.boars[1].slow = -0.1;
      },
    ],
    [
      'excess slow',
      (s) => {
        s.boars[1].slow = 6.1;
      },
    ],
    [
      'duplicate legacy monster',
      (s) => {
        Object.assign(s, { monster: v11.monster });
      },
    ],
    [
      'duplicate legacy clock',
      (s) => {
        Object.assign(s, { monsterDefeatedAt: 0 });
      },
    ],
    [
      'duplicate global slow',
      (s) => {
        Object.assign(s.combatEffects, { boarSlow: 0 });
      },
    ],
  ];
  it.each(mutations)(
    'rejects %s and preserves the current live save without fallback',
    (_name, change) => {
      const bad = newGame();
      change(bad);
      const raw = JSON.stringify(bad);
      expect(() => parseSave(raw)).toThrow();
      const { data, setItem } = storage({
        [SAVE_KEY]: raw,
        'ascension.save.v11': frozen,
      });
      const previous = new Map(data);
      const store = new GameStore();
      const live = store.state;
      expect(store.load()).toBe(false);
      expect(store.state).toBe(live);
      expect(data).toEqual(previous);
      expect(setItem).not.toHaveBeenCalled();
    },
  );

  it('resolves reordered valid records by ID and rejects a v12 list hidden in an older payload', () => {
    const state = newGame();
    state.boars.reverse();
    expect(validBoars(state.boars)).toBe(true);
    expect(parseSave(JSON.stringify(state))).toEqual(state);
    expect(() =>
      parseSave(JSON.stringify({ ...v11, boars: state.boars })),
    ).toThrow(/wildlife/);
  });

  it.each(['main', 'checkpoint'] as const)(
    'backs up exact v11 %s bytes and safely retries a failed commit',
    (kind) => {
      const oldKey = `ascension.${kind === 'main' ? 'save' : 'checkpoint'}.v11`;
      const currentKey = kind === 'main' ? SAVE_KEY : CHECKPOINT_KEY;
      const backupKey = oldKey + SAVE_BACKUP_SUFFIX;
      const { data, setItem } = storage({ [oldKey]: frozen });
      const store = new GameStore();
      store.state = parseSave(frozen);
      const live = store.state;
      const load = () =>
        kind === 'main' ? store.load() : store.loadCheckpoint();
      setItem.mockImplementation((key, value) => {
        if (key === currentKey) throw Error('Storage full');
        return data.set(key, value);
      });
      expect(load()).toBe(false);
      expect(store.state).toBe(live);
      expect(data.get(oldKey)).toBe(frozen);
      expect(data.get(backupKey)).toBe(frozen);
      expect(data.has(currentKey)).toBe(false);
      setItem.mockImplementation((key, value) => data.set(key, value));
      expect(load(), store.message).toBe(true);
      expect(data.get(oldKey)).toBe(frozen);
      expect(data.get(backupKey)).toBe(frozen);
      const saved = data.get(currentKey);
      setItem.mockClear();
      expect(load()).toBe(true);
      expect(data.get(currentKey)).toBe(saved);
      expect(setItem).not.toHaveBeenCalled();
    },
  );

  it('preserves independent earned drops after reload and cannot harvest either corpse twice', () => {
    storage();
    const store = new GameStore();
    store.state.started = true;
    for (const id of ['boar-north', 'boar-west']) {
      const boar = store.state.boars.find((b) => b.id === id)!;
      boar.hp = 50;
      boar.looted = false;
      Object.assign(store.state.player, { x: boar.x, y: boar.y });
      expect(store.act({ type: 'damageBoar', id, amount: 50 }).ok).toBe(true);
      expect(store.act({ type: 'harvestRemains', id }).ok).toBe(true);
    }
    expect(store.state.kills).toBe(2);
    expect(store.state.inventory).toMatchObject({ coin: 6, meat: 6, hide: 4 });
    expect(store.save()).toBe(true);
    const before = structuredClone(store.state);
    expect(store.load()).toBe(true);
    for (const id of ['boar-north', 'boar-west'])
      for (const action of [
        { type: 'damageBoar', id, amount: 50 },
        { type: 'harvestRemains', id },
      ] as const) {
        const result = applyAction(store.state, action);
        expect(result.ok).toBe(false);
        expect(result.state).toBe(store.state);
      }
    expect(store.state).toEqual(before);
  });
});
