import { afterEach, describe, expect, it, vi } from 'vitest';
import v6 from '../fixtures/save-v6.json';
import v8 from '../fixtures/save-v8.json';
import {
  CHECKPOINT_KEY,
  GameStore,
  SAVE_KEY,
  newGame,
  parseSave,
} from '../../src/model';
import { ARENA } from '../../src/encounters';
import { FIRST_REGIONAL_BOSS } from '../../src/campaign';
import {
  LAND_MAX_X,
  LAND_MAX_Y,
  MAP_WIDTH,
  MAP_HEIGHT,
  SPAWN,
  boarHome,
  distance,
  fixtures,
  fixturesForBuildings,
  staticPlacementBlocked,
} from '../../src/world';

function storage(entries: Record<string, string> = {}) {
  const data = new Map(Object.entries(entries));
  const setItem = vi.fn((key: string, value: string) => data.set(key, value));
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem,
  });
  return { data, setItem };
}
afterEach(() => vi.unstubAllGlobals());

describe('expanded world migration (unit; no network)', () => {
  it('preserves legacy progress, items, property identity and recoverable remains across the coordinate change', () => {
    const legacy = structuredClone(v8);
    legacy.campaign.regionalBoss.hp = 71;
    const s = parseSave(JSON.stringify(legacy));
    expect(s.version).toBe(12);
    expect(s.worldRevision).toBe(2);
    for (const key of [
      'inventory',
      'storage',
      'equipment',
      'equipmentSlots',
      'resources',
      'skills',
      'children',
      'spouse',
      'generation',
      'clock',
      'day',
    ] as const)
      expect(s[key]).toEqual(legacy[key]);
    expect(s.boars[0].defeatedAt).toBe(legacy.monsterDefeatedAt);
    expect(s.campaign).toEqual({
      ...legacy.campaign,
      regionalBoss: { ...FIRST_REGIONAL_BOSS.home, hp: 71 },
    });
    expect(s.boars[0]).toEqual({
      ...boarHome,
      hp: 0,
      looted: false,
      id: 'boar',
      home: boarHome,
      defeatedAt: legacy.monsterDefeatedAt,
      slow: 0,
    });
    expect(
      s.buildings.map(({ id, kind, condition }) => ({ id, kind, condition })),
    ).toEqual(
      legacy.buildings.map(({ id, kind, condition }) => ({
        id,
        kind,
        condition,
      })),
    );
    expect(s.history.slice(0, legacy.history.length)).toEqual(legacy.history);
    expect(s.history.join(' ')).toContain('45×40');
    expect(parseSave(JSON.stringify(s))).toEqual(s);
    expect(parseSave(JSON.stringify(legacy))).toEqual(s);
  });

  it('creates earlier campaigns at their new home once and preserves newer local arena coordinates', () => {
    expect(parseSave(JSON.stringify(v6)).campaign.regionalBoss).toEqual({
      ...FIRST_REGIONAL_BOSS.home,
      hp: FIRST_REGIONAL_BOSS.maxHp,
    });
    const legacy = {
      ...structuredClone(v8),
      player: { ...v8.player, ...ARENA.spawn },
      campaign: {
        ...v8.campaign,
        defeatedBosses: ['woodland-anchor'],
        liberatedRegions: ['woodland-approach'],
        veyrWeakening: 1,
        regionalBoss: { ...v8.campaign.regionalBoss, hp: 0 },
      },
      journey: {
        ...structuredClone(v8.journey),
        location: 'arena',
        encounter: { id: 'intake-guardian', hp: 123, ...ARENA.boss },
        plan: {
          from: 'foundations',
          to: 'mechanization',
          years: 111,
          cap: 9,
          spent: 9,
          successor: 'Rowan',
          generation: 5,
          lines: [
            {
              id: 'cottage',
              kind: 'building',
              label: 'cottage',
              need: 10,
              paid: 9,
              loss: 2,
            },
          ],
        },
      },
    };
    const s = parseSave(JSON.stringify(legacy));
    expect(s.player.x).toBe(legacy.player.x);
    expect(s.player.y).toBe(legacy.player.y);
    expect(s.journey.encounter).toEqual(legacy.journey.encounter);
    expect(s.journey.plan).toEqual(legacy.journey.plan);
  });

  it('preserves a clear old parcel and lets scenery yield instead of deleting its storage', () => {
    const scenery = fixtures.find(
      (f) =>
        ['tree', 'rock', 'iron', 'herbs', 'berries'].includes(f.kind) &&
        f.x <= 27 &&
        f.y <= 27 &&
        !staticPlacementBlocked(f.x, f.y, [], true),
    );
    expect(scenery).toBeDefined();
    const legacy = structuredClone(v8);
    legacy.buildings = [
      { ...legacy.buildings[0], x: scenery!.x, y: scenery!.y },
    ];
    const s = parseSave(JSON.stringify(legacy));
    expect(s.buildings).toEqual(legacy.buildings);
    expect(
      fixturesForBuildings(s.buildings).some((f) => f.id === scenery!.id),
    ).toBe(false);
    expect(s.storage).toEqual(legacy.storage);
  });

  it('moves obstructing properties and return anchors deterministically, keeping fields and contents intact', () => {
    const legacy = structuredClone(v8);
    const market = fixtures.find((f) => f.id === 'market')!;
    legacy.buildings[0].x = market.x;
    legacy.buildings[0].y = market.y;
    legacy.player.x = market.x;
    legacy.player.y = market.y;
    legacy.journey.home = { x: market.x, y: market.y };
    const s = parseSave(JSON.stringify(legacy));
    expect(s.buildings[0]).not.toEqual(legacy.buildings[0]);
    for (let i = 0; i < s.buildings.length; i++) {
      const b = s.buildings[i];
      expect(
        staticPlacementBlocked(b.x, b.y, s.buildings.slice(0, i), true),
      ).toBe(false);
    }
    expect(distance(s.player, market)).toBeGreaterThan(0.8);
    expect(distance(s.journey.home, market)).toBeGreaterThan(0.8);
    expect(s.resources['harvest:field']).toBe(
      legacy.resources['harvest:field'],
    );
    expect(s.storage).toEqual(legacy.storage);
    expect(s.history.join(' ')).toContain('cottage moved');
    expect(parseSave(JSON.stringify(legacy))).toEqual(s);
  });

  it('rejects out-of-bounds legacy coordinates before they can be repaired or accepted by a larger map', () => {
    for (const mutate of [
      (s: typeof v8) => {
        s.player.x = 31;
      },
      (s: typeof v8) => {
        s.player.y = -1;
      },
      (s: typeof v8) => {
        s.monster.x = 31;
      },
      (s: typeof v8) => {
        s.buildings[0].y = 28;
      },
      (s: typeof v8) => {
        s.journey.home.x = 31;
      },
      (s: typeof v8) => {
        s.campaign.regionalBoss.y = 26;
      },
    ]) {
      const legacy = structuredClone(v8);
      mutate(legacy);
      expect(() => parseSave(JSON.stringify(legacy))).toThrow(/coordinates/);
    }
  });

  it('reserves later valid parcels before relocating an earlier obstructed property', () => {
    const legacy = structuredClone(v8);
    // The cottage conflicts with the new market. Its nearest replacement would
    // be the field's (20,10) parcel if migration processed one asset at a time.
    Object.assign(legacy.buildings[0], { x: 21, y: 11 });
    Object.assign(legacy.buildings[1], { x: 20, y: 10 });
    expect(staticPlacementBlocked(20, 10, [], true)).toBe(false);
    const s = parseSave(JSON.stringify(legacy));
    expect(s.buildings[1]).toEqual(legacy.buildings[1]);
    expect(s.buildings[2]).toEqual(legacy.buildings[2]);
    expect(s.buildings[0]).not.toEqual(legacy.buildings[0]);
    expect(distance(s.buildings[0], s.buildings[1])).toBeGreaterThan(1.5);
    expect(s.storage).toEqual(legacy.storage);
    expect(s.resources).toEqual(legacy.resources);
  });

  it('accepts new rectangular bounds while rejecting unknown world revisions', () => {
    const s = newGame();
    s.player.x = MAP_WIDTH;
    s.player.y = MAP_HEIGHT;
    s.journey.home = { x: LAND_MAX_X, y: LAND_MAX_Y };
    expect(parseSave(JSON.stringify(s))).toEqual(s);
    s.player.y = MAP_HEIGHT + 0.1;
    expect(() => parseSave(JSON.stringify(s))).toThrow();
    for (const revision of [undefined, 1, 3, '2'])
      expect(() =>
        parseSave(JSON.stringify({ ...newGame(), worldRevision: revision })),
      ).toThrow(/world revision/);
    expect(() =>
      parseSave(JSON.stringify({ ...v8, worldRevision: 2 })),
    ).toThrow(/world revision/);
  });

  it('backs up exact v8 save text before activation, preserves originals and reloads without rewriting', () => {
    const raw = JSON.stringify(v8, null, 4);
    const { data, setItem } = storage({ 'ascension.save.v8': raw });
    const store = new GameStore();
    expect(store.load()).toBe(true);
    expect(setItem.mock.calls.map(([key]) => key)).toEqual([
      'ascension.save.v8.backup.wildlife-v12',
      SAVE_KEY,
    ]);
    expect(data.get('ascension.save.v8.backup.wildlife-v12')).toBe(raw);
    expect(data.get('ascension.save.v8')).toBe(raw);
    setItem.mockClear();
    expect(store.load()).toBe(true);
    expect(setItem).not.toHaveBeenCalled();
  });

  it('does not activate a migration when backup writing fails or a different exact original already exists', () => {
    const raw = JSON.stringify(v8);
    for (const conflict of [false, true]) {
      const { data, setItem } = storage({
        'ascension.save.v8': raw,
        ...(conflict
          ? { 'ascension.save.v8.backup.wildlife-v12': 'another original' }
          : {}),
      });
      if (!conflict)
        setItem.mockImplementation(() => {
          throw new Error('Quota exceeded');
        });
      const store = new GameStore();
      const state = store.state;
      const original = new Map(data);
      expect(store.load()).toBe(false);
      expect(store.state).toBe(state);
      expect(data).toEqual(original);
    }
  });

  it('migrates an old checkpoint with an exact backup and no progress rollback', () => {
    const raw = JSON.stringify(v8, null, 2);
    const { data } = storage({ 'ascension.checkpoint.v8': raw });
    const store = new GameStore();
    store.state = parseSave(raw);
    expect(store.loadCheckpoint()).toBe(true);
    expect(data.get('ascension.checkpoint.v8.backup.wildlife-v12')).toBe(raw);
    expect(data.get('ascension.checkpoint.v8')).toBe(raw);
    expect(JSON.parse(data.get(CHECKPOINT_KEY)!).worldRevision).toBe(2);
  });

  it('refuses to overwrite damaged current saves even when the JSON and schema version look valid', () => {
    for (const damaged of [
      { ...newGame(), worldRevision: 99 },
      { ...newGame(), inventory: { stone: 3 } },
      { ...newGame(), player: { ...SPAWN, hp: -1, mana: 0, stamina: 0 } },
    ]) {
      const raw = JSON.stringify(damaged);
      const { data, setItem } = storage({ [SAVE_KEY]: raw });
      const store = new GameStore();
      store.start('human', 'Alden');
      expect(store.save()).toBe(false);
      expect(data.get(SAVE_KEY)).toBe(raw);
      expect(setItem).not.toHaveBeenCalled();
    }
  });
});
