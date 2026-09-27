import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  GameStore,
  SAVE_KEY,
  SAVE_VERSION,
  SAVE_BACKUP_SUFFIX,
  applyAction,
  parseSave,
  type State,
} from '../../src/model';

const cases = [1, 2, 5, 6, 7, 8, 9, 10, 11].map((version) => ({
  version,
  // The locally supported v2 payload was historically written under v3.
  key: `ascension.save.v${version === 2 ? 3 : version}`,
  raw: readFileSync(
    new URL(`../fixtures/save-v${version}.json`, import.meta.url),
    'utf8',
  ),
}));

function storage(entries: Record<string, string>) {
  const data = new Map(Object.entries(entries));
  const setItem = vi.fn((key: string, value: string) => data.set(key, value));
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem,
  });
  return { data, setItem };
}

afterEach(() => vi.unstubAllGlobals());

describe.each(cases)(
  'frozen local v$version migration (unit; no network)',
  ({ version, key, raw }) => {
    const backupKey = `${key}${SAVE_BACKUP_SUFFIX}`;

    it('preserves possessions, identity, deadlines, household and progress through three no-op reloads', () => {
      const original = JSON.parse(raw) as State & {
        monster: { x: number; y: number; hp: number; looted: boolean };
        monsterDefeatedAt: number;
      };
      const { data, setItem } = storage({ [key]: raw });
      const store = new GameStore();
      expect(store.load(), store.message).toBe(true);
      const migrated = structuredClone(store.state);
      expect(migrated.version).toBe(SAVE_VERSION);
      for (const field of [
        'started',
        'race',
        'name',
        'age',
        'era',
        'generation',
        'dead',
        'deathReason',
        'clock',
        'day',
        'xp',
        'greatness',
        'blessing',
        'spouse',
        'children',
        'civ',
        'relations',
        'resources',
        'kills',
        'trades',
        'axe',
        'leftHand',
        'rightHand',
      ] as const)
        expect(migrated[field], field).toEqual(original[field]);
      expect(migrated.inventory).toMatchObject(original.inventory);
      expect(migrated.skills).toMatchObject(original.skills);
      expect(migrated.player).toMatchObject({
        hp: original.player.hp,
        mana: original.player.mana,
        stamina: original.player.stamina,
      });
      expect(
        migrated.buildings.map(({ id, kind, condition }) => ({
          id,
          kind,
          condition,
        })),
      ).toEqual(
        original.buildings.map(({ id, kind, condition }) => ({
          id,
          kind,
          condition,
        })),
      );
      expect(migrated.history.slice(0, original.history.length)).toEqual(
        original.history,
      );
      expect(migrated.boars[0].defeatedAt).toBe(original.monsterDefeatedAt);
      expect(migrated.boars[0].hp).toBe(original.monster.hp);
      expect(migrated.boars[0].looted).toBe(
        version === 1 || original.monster.looted,
      );
      if (version >= 5) {
        expect(migrated.equipment).toEqual(original.equipment);
        expect(migrated.equipmentSlots).toEqual(original.equipmentSlots);
        expect(migrated.nextEquipmentId).toBe(original.nextEquipmentId);
      } else {
        expect(migrated.equipment).toHaveLength(2);
        expect(migrated.equipmentSlots).toEqual({
          rightHand: 'equipment-1',
          leftHand: 'equipment-2',
        });
      }
      if (version >= 6) expect(migrated.storage).toEqual(original.storage);
      else {
        expect(migrated.storage.equipment).toEqual([]);
        expect(
          Object.values(migrated.storage.inventory).every(
            (value) => value === 0,
          ),
        ).toBe(true);
      }
      if (version >= 7) {
        expect(migrated.campaign.runId).toBe(original.campaign.runId);
        expect(migrated.campaign.defeatedBosses).toEqual(
          original.campaign.defeatedBosses,
        );
        expect(migrated.campaign.liberatedRegions).toEqual(
          original.campaign.liberatedRegions,
        );
        for (const [field, value] of Object.entries(original.campaign)) {
          if (field !== 'regionalBoss')
            expect(
              migrated.campaign[field as keyof State['campaign']],
              field,
            ).toEqual(value);
        }
        expect(migrated.campaign.regionalBoss.hp).toBe(
          original.campaign.regionalBoss.hp,
        );
      } else expect(migrated.campaign.defeatedBosses).toEqual([]);
      if (version >= 8) {
        for (const [field, value] of Object.entries(original.journey)) {
          // The expansion may relocate blocked home coordinates; journey progress is immutable.
          if (field !== 'home')
            expect(
              migrated.journey[field as keyof State['journey']],
              field,
            ).toEqual(value);
        }
      }
      expect(data.get(key)).toBe(raw);
      expect(data.get(backupKey)).toBe(raw);
      expect(setItem.mock.calls.map(([written]) => written)).toEqual([
        backupKey,
        SAVE_KEY,
      ]);
      const saved = data.get(SAVE_KEY);
      setItem.mockClear();
      for (let reload = 0; reload < 3; reload++) {
        expect(store.load(), store.message).toBe(true);
        expect(store.state).toEqual(migrated);
        expect(data.get(SAVE_KEY)).toBe(saved);
      }
      expect(setItem).not.toHaveBeenCalled();
      expect(parseSave(raw)).toEqual(migrated);
    });

    it('never duplicates legacy drops, kill rewards or equipment after harvest and reload', () => {
      storage({ [key]: raw });
      const store = new GameStore();
      expect(store.load()).toBe(true);
      Object.assign(store.state.player, {
        x: store.state.boars[0].x,
        y: store.state.boars[0].y,
      });
      const before = structuredClone(store.state);
      const harvest = store.act({ type: 'harvestRemains', id: 'boar' });
      const canHarvest = before.boars[0].hp <= 0 && !before.boars[0].looted;
      expect(harvest.ok).toBe(canHarvest);
      expect(store.state.inventory.meat).toBe(
        before.inventory.meat + (canHarvest ? 3 : 0),
      );
      expect(store.state.inventory.hide).toBe(
        before.inventory.hide + (canHarvest ? 2 : 0),
      );
      expect(store.save(), store.message).toBe(true);
      const after = structuredClone(store.state);
      for (let reload = 0; reload < 3; reload++) {
        expect(store.load()).toBe(true);
        for (const action of [
          { type: 'harvestRemains', id: 'boar' },
          { type: 'kill' },
        ] as const) {
          const result = applyAction(store.state, action);
          expect(result.ok).toBe(false);
          expect(result.state).toBe(store.state);
        }
        if (before.boars[0].hp <= 0) {
          const repeatHit = applyAction(store.state, {
            type: 'damageBoar',
            amount: 100,
          });
          expect(repeatHit.ok).toBe(false);
          expect(repeatHit.state).toBe(store.state);
        }
        expect(store.state).toEqual(after);
        expect(store.state.inventory.coin).toBe(before.inventory.coin);
        expect(store.state.kills).toBe(before.kills);
        expect(store.state.equipment).toEqual(before.equipment);
        expect(store.state.storage).toEqual(before.storage);
      }
    });

    it.each(['backup', 'commit', 'conflict'] as const)(
      'preserves source and live state after %s failure, then safely retries',
      (failure) => {
        const { data, setItem } = storage({
          [key]: raw,
          ...(failure === 'conflict'
            ? { [backupKey]: 'different original' }
            : {}),
        });
        const store = new GameStore();
        const live = store.state;
        const failKey = failure === 'backup' ? backupKey : SAVE_KEY;
        setItem.mockImplementation((written, value) => {
          if (failure !== 'conflict' && written === failKey)
            throw Error('Storage full');
          return data.set(written, value);
        });
        expect(store.load()).toBe(false);
        expect(store.state).toBe(live);
        expect(data.get(key)).toBe(raw);
        expect(data.has(SAVE_KEY)).toBe(false);
        if (failure === 'conflict') {
          expect(data.get(backupKey)).toBe('different original');
          expect(setItem).not.toHaveBeenCalled();
          // A conflict is intentionally unresolved: never erase the earlier backup.
          return;
        }
        expect(data.get(backupKey)).toBe(
          failure === 'commit' ? raw : undefined,
        );
        setItem.mockImplementation((written, value) =>
          data.set(written, value),
        );
        expect(store.load(), store.message).toBe(true);
        expect(data.get(key)).toBe(raw);
        expect(data.get(backupKey)).toBe(raw);
        expect(parseSave(data.get(SAVE_KEY)!)).toEqual(store.state);
      },
    );

    it.each(['invalid-json', 'future-version'] as const)(
      'blocks %s newest data without falling back to a valid older lineage',
      (failure) => {
        const newest =
          failure === 'invalid-json'
            ? '{'
            : JSON.stringify({ ...parseSave(raw), version: SAVE_VERSION + 1 });
        const { data, setItem } = storage({ [key]: raw, [SAVE_KEY]: newest });
        const original = new Map(data);
        const store = new GameStore();
        const live = store.state;
        expect(store.load()).toBe(false);
        expect(store.state).toBe(live);
        expect(data).toEqual(original);
        expect(setItem).not.toHaveBeenCalled();
      },
    );
  },
);
