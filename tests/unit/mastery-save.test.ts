import { afterEach, describe, expect, it, vi } from 'vitest';
import v8 from '../fixtures/save-v8.json';
import v9 from '../fixtures/save-v9.json';
import v10 from '../fixtures/save-v10.json';
import {
  CHECKPOINT_KEY,
  GameStore,
  SAVE_KEY,
  SAVE_VERSION,
  newGame,
  parseSave,
  type State,
} from '../../src/model';
import { emptyMastery } from '../../src/mastery';
import {
  defaultCombatEffects,
  defaultSpellAssignments,
} from '../../src/player-combat';

function storage(entries: Record<string, string> = {}) {
  const data = new Map(Object.entries(entries));
  const setItem = vi.fn((key: string, value: string) => data.set(key, value));
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem,
  });
  return { data, setItem };
}

function practiced(): State {
  const s = newGame('dwarf', 'Practiced');
  s.started = true;
  s.skills.combat = 60;
  s.skills.magic = 60;
  s.mastery.selected = ['steadfast', 'bulwark', 'deep-well', 'lasting-ward'];
  s.spellAssignments = { leftHand: 'ward', rightHand: 'rime' };
  s.combatEffects = {
    ward: 4.5,
    regionalSlow: 6,
    encounterSlow: 0.1,
  };
  s.boars[0].slow = 5.5;
  return s;
}

afterEach(() => vi.unstubAllGlobals());

describe('mechanics save compatibility (unit; no network)', () => {
  it('adds unselected mastery and default spells to frozen v9 without relocating the expanded world or rewriting history', () => {
    const source = JSON.stringify(v9);
    const s = parseSave(source);
    expect(s.version).toBe(SAVE_VERSION);
    for (const [key, value] of Object.entries(v9))
      if (!['version', 'monster', 'monsterDefeatedAt'].includes(key))
        expect(s[key as keyof State]).toEqual(value);
    expect(s.player).toMatchObject({ x: 37, y: 32 });
    expect(s.worldRevision).toBe(2);
    expect(s.mastery).toEqual(emptyMastery());
    expect(s.spellAssignments).toEqual(defaultSpellAssignments());
    expect(s.combatEffects).toEqual(defaultCombatEffects());
    expect(parseSave(JSON.stringify(s))).toEqual(s);
    expect(JSON.stringify(v9)).toBe(source);
  });

  it('retains valid earned perks, per-hand spells and bounded active timers when parsing current data', () => {
    const s = practiced();
    expect(parseSave(JSON.stringify(s))).toEqual(s);
  });

  it('requires each mechanics field in both v10 and current saves rather than silently initializing damaged data', () => {
    for (const key of ['mastery', 'spellAssignments', 'combatEffects']) {
      for (const version of [10, newGame().version]) {
        const s = structuredClone(version === 10 ? v10 : practiced()) as Record<
          string,
          unknown
        >;
        delete s[key];
        expect(
          () => parseSave(JSON.stringify(s)),
          `${version}: ${key}`,
        ).toThrow(/damaged/);
      }
    }
  });

  it('rejects unknown, duplicate, conflicting, unearned and prerequisite-free perks', () => {
    for (const mastery of [
      null,
      [],
      {},
      { selected: 'steadfast' },
      { selected: ['unknown'] },
      { selected: ['steadfast', 'steadfast'] },
      { selected: ['steadfast', 'measured-strikes'] },
      { selected: ['bulwark'] },
      { selected: ['forest-lore'] },
      { selected: [], extra: true },
    ])
      expect(() =>
        parseSave(JSON.stringify({ ...practiced(), mastery })),
      ).toThrow(/damaged/);
    const s = practiced();
    s.skills.combat = 59;
    expect(() => parseSave(JSON.stringify(s))).toThrow(/damaged/);
  });

  it('rejects unknown or locked hand spells and requires both exact hand assignments', () => {
    for (const spellAssignments of [
      null,
      [],
      {},
      { leftHand: 'ember' },
      { leftHand: 'ember', rightHand: 'unknown' },
      { leftHand: 'ember', rightHand: 'ember', extra: 'ember' },
    ])
      expect(() =>
        parseSave(JSON.stringify({ ...newGame(), spellAssignments })),
      ).toThrow(/damaged/);
    for (const [spell, xp] of [
      ['ward', 19],
      ['rime', 39],
    ] as const) {
      const s = newGame();
      s.skills.magic = xp;
      s.spellAssignments.leftHand = spell;
      expect(() => parseSave(JSON.stringify(s))).toThrow(/damaged/);
      s.skills.magic++;
      expect(parseSave(JSON.stringify(s)).spellAssignments.leftHand).toBe(
        spell,
      );
    }
  });

  it('rejects nonfinite, negative, excessive or malformed combat timers', () => {
    for (const key of Object.keys(
      defaultCombatEffects(),
    ) as (keyof State['combatEffects'])[]) {
      for (const value of [
        NaN,
        Infinity,
        -0.01,
        key === 'ward' ? 5.01 : 6.01,
      ]) {
        const s = practiced();
        s.combatEffects[key] = value;
        expect(() => parseSave(JSON.stringify(s)), `${key}: ${value}`).toThrow(
          /damaged/,
        );
      }
    }
    for (const combatEffects of [
      null,
      [],
      {},
      { ...defaultCombatEffects(), extra: 0 },
    ])
      expect(() =>
        parseSave(JSON.stringify({ ...newGame(), combatEffects })),
      ).toThrow(/damaged/);
  });

  it('rejects mechanics fields already present in older payloads without discarding them', () => {
    for (const old of [v8, v9])
      for (const [key, value] of Object.entries({
        mastery: emptyMastery(),
        spellAssignments: defaultSpellAssignments(),
        combatEffects: defaultCombatEffects(),
      }))
        expect(() =>
          parseSave(JSON.stringify({ ...old, [key]: value })),
        ).toThrow(/unrecognized mechanics/);
  });

  it('requires world revision 2 for v9 and rejects coordinates beyond the expanded bounds', () => {
    for (const worldRevision of [undefined, 1, 3, '2'])
      expect(() => parseSave(JSON.stringify({ ...v9, worldRevision }))).toThrow(
        /world revision/,
      );
    for (const player of [
      { ...v9.player, x: 45.01 },
      { ...v9.player, y: 40.01 },
    ])
      expect(() => parseSave(JSON.stringify({ ...v9, player }))).toThrow(
        /damaged/,
      );
  });

  it('backs up the exact v9 text before conversion, retains older backups and reloads without writes', () => {
    const raw = JSON.stringify(v9, null, 4) + '\n';
    const previousBackup = 'original pre-expansion text';
    const { data, setItem } = storage({
      'ascension.save.v9': raw,
      'ascension.save.v8.backup.world-v9': previousBackup,
      'ascension.save.v9.backup.mechanics-v10': 'earlier mechanics source',
    });
    const store = new GameStore();
    expect(store.load()).toBe(true);
    expect(setItem.mock.calls.map(([key]) => key)).toEqual([
      'ascension.save.v9.backup.wildlife-v12',
      SAVE_KEY,
    ]);
    expect(data.get('ascension.save.v9')).toBe(raw);
    expect(data.get('ascension.save.v9.backup.wildlife-v12')).toBe(raw);
    expect(data.get('ascension.save.v8.backup.world-v9')).toBe(previousBackup);
    expect(data.get('ascension.save.v9.backup.mechanics-v10')).toBe(
      'earlier mechanics source',
    );
    expect(parseSave(data.get(SAVE_KEY)!)).toEqual(store.state);
    expect(store.state.player).toMatchObject({ x: 37, y: 32 });
    setItem.mockClear();
    expect(store.load()).toBe(true);
    expect(setItem).not.toHaveBeenCalled();
  });

  it('preserves source bytes and live state when either conversion write fails or an original backup conflicts', () => {
    const raw = JSON.stringify(v9);
    const backupKey = 'ascension.save.v9.backup.wildlife-v12';
    for (const failure of [backupKey, SAVE_KEY, 'conflict']) {
      const { data, setItem } = storage({
        'ascension.save.v9': raw,
        ...(failure === 'conflict'
          ? { [backupKey]: 'different original' }
          : {}),
      });
      setItem.mockImplementation((key, value) => {
        if (key === failure) throw Error('Storage full');
        return data.set(key, value);
      });
      const store = new GameStore();
      const before = store.state;
      expect(store.load()).toBe(false);
      expect(store.state).toBe(before);
      expect(data.get('ascension.save.v9')).toBe(raw);
      expect(data.has(SAVE_KEY)).toBe(false);
      if (failure === 'conflict') expect(setItem).not.toHaveBeenCalled();
    }
  });

  it('restores current perks and hand assignments while clearing temporary effects without rewriting the saved bytes', () => {
    const original = practiced();
    const raw = JSON.stringify(original, null, 2);
    const { data, setItem } = storage({ [SAVE_KEY]: raw });
    const store = new GameStore();
    expect(store.load()).toBe(true);
    expect(store.state).toEqual({
      ...original,
      boars: original.boars.map((boar) => ({ ...boar, slow: 0 })),
      combatEffects: defaultCombatEffects(),
    });
    expect(data.get(SAVE_KEY)).toBe(raw);
    expect(setItem).not.toHaveBeenCalled();
  });

  it('saves selected perks and assignments and clears effects on a matching current checkpoint restore', () => {
    const { data, setItem } = storage();
    const store = new GameStore();
    store.state = practiced();
    const expected = structuredClone(store.state);
    expect(store.save()).toBe(true);
    expect(store.saveCheckpoint()).toBe(true);
    const raw = data.get(CHECKPOINT_KEY)!;
    expect(parseSave(raw)).toEqual(expected);
    setItem.mockClear();
    expect(store.loadCheckpoint()).toBe(true);
    expect(store.state).toEqual({
      ...expected,
      boars: expected.boars.map((boar) => ({ ...boar, slow: 0 })),
      combatEffects: defaultCombatEffects(),
    });
    expect(data.get(CHECKPOINT_KEY)).toBe(raw);
    expect(setItem).not.toHaveBeenCalled();
  });

  it('converts a matching v9 checkpoint with an exact backup and unchanged expanded coordinates', () => {
    const raw = JSON.stringify(v9, null, 3);
    const { data, setItem } = storage({ 'ascension.checkpoint.v9': raw });
    const store = new GameStore();
    store.state = parseSave(raw);
    expect(store.hasCheckpoint()).toBe(true);
    expect(setItem).not.toHaveBeenCalled();
    expect(store.loadCheckpoint()).toBe(true);
    expect(setItem.mock.calls.map(([key]) => key)).toEqual([
      'ascension.checkpoint.v9.backup.wildlife-v12',
      CHECKPOINT_KEY,
    ]);
    expect(data.get('ascension.checkpoint.v9')).toBe(raw);
    expect(data.get('ascension.checkpoint.v9.backup.wildlife-v12')).toBe(raw);
    expect(store.state.player).toMatchObject({ x: 37, y: 32 });
    expect(parseSave(data.get(CHECKPOINT_KEY)!)).toEqual(store.state);
  });

  it('rejects checkpoint key/version mismatches and never skips invalid current checkpoint data', () => {
    const cases: Record<string, string>[] = [
      { 'ascension.checkpoint.v9': JSON.stringify(v8) },
      { [CHECKPOINT_KEY]: '{', 'ascension.checkpoint.v9': JSON.stringify(v9) },
      {
        [CHECKPOINT_KEY]: JSON.stringify(v9),
        'ascension.checkpoint.v9': JSON.stringify(v9),
      },
    ];
    for (const entries of cases) {
      const { data, setItem } = storage(entries);
      const original = new Map(data);
      const store = new GameStore();
      store.state = parseSave(JSON.stringify(v9));
      const before = store.state;
      expect(store.hasCheckpoint()).toBe(false);
      expect(store.loadCheckpoint()).toBe(false);
      expect(store.state).toBe(before);
      expect(data).toEqual(original);
      expect(setItem).not.toHaveBeenCalled();
    }
  });

  it('preserves the live state and original checkpoint if backup or converted checkpoint writing fails', () => {
    const raw = JSON.stringify(v9);
    const backupKey = 'ascension.checkpoint.v9.backup.wildlife-v12';
    for (const failure of [backupKey, CHECKPOINT_KEY, 'conflict']) {
      const { data, setItem } = storage({
        'ascension.checkpoint.v9': raw,
        ...(failure === 'conflict'
          ? { [backupKey]: 'different original' }
          : {}),
      });
      setItem.mockImplementation((key, value) => {
        if (key === failure) throw Error('Storage full');
        return data.set(key, value);
      });
      const store = new GameStore();
      store.state = parseSave(raw);
      const before = store.state;
      expect(store.loadCheckpoint()).toBe(false);
      expect(store.state).toBe(before);
      expect(data.get('ascension.checkpoint.v9')).toBe(raw);
      expect(data.has(CHECKPOINT_KEY)).toBe(false);
      if (failure === 'conflict') expect(setItem).not.toHaveBeenCalled();
    }
  });
});
