import { afterEach, describe, expect, it, vi } from 'vitest';
import v5 from '../fixtures/save-v5.json';
import {
  applyAction,
  newGame,
  parseSave,
  GameStore,
  SAVE_KEY,
  type State,
  type Action,
} from '../../src/model';
import {
  carryWeight,
  attackDamage,
  createEquipment,
} from '../../src/equipment';
import { FOODS } from '../../src/possessions';

function act(s: State, action: Action) {
  const result = applyAction(s, action);
  expect(result.ok, result.message).toBe(true);
  return result.state;
}
function atHome() {
  let s = newGame();
  s.inventory.wood = 20;
  s.inventory.stone = 10;
  s = act(s, { type: 'build', kind: 'cottage', x: 10, y: 14 });
  s.player = { ...s.player, x: 10, y: 13 };
  for (let frame = 0; frame < 900; frame++)
    s = act(s, { type: 'workConstruction', id: 'cottage', seconds: 0.1 });
  return s;
}
const transfer = (
  item: string,
  quantity = 1,
  direction: 'deposit' | 'withdraw' = 'deposit',
): Action => ({
  type: 'transferStorage',
  cottageId: 'cottage',
  item,
  quantity,
  direction,
});

describe('cottage storage', () => {
  it('transfers exact quantities and removes their carried weight, without charging coin for ownership', () => {
    let s = atHome();
    expect(s.inventory.coin).toBe(0);
    expect(s.inventory.wood).toBe(12);
    const before = carryWeight(s);
    s = act(s, transfer('wood', 7));
    expect(s.inventory.wood).toBe(5);
    expect(s.storage.inventory.wood).toBe(7);
    expect(carryWeight(s)).toBeLessThan(before);
    s = act(s, transfer('wood', 7, 'withdraw'));
    expect(s.inventory.wood).toBe(12);
    expect(s.storage.inventory.wood).toBe(0);
    expect(carryWeight(s)).toBe(before);
  });
  it('unequips stored gear, preserves identity, and withdraws to the satchel after saving', () => {
    let s = atHome();
    s.equipment[0].quality = 'Epic';
    s.equipment[0].condition = 34.75;
    const item = structuredClone(s.equipment[0]);
    const weight = carryWeight(s);
    s = act(s, transfer(item.uid));
    expect(s.equipmentSlots.rightHand).toBeUndefined();
    expect(attackDamage(s)).toBe(4);
    expect(carryWeight(s)).toBeLessThan(weight);
    expect(s.storage.equipment).toEqual([item]);
    expect(
      applyAction(s, { type: 'equip', uid: item.uid, slot: 'rightHand' }).ok,
    ).toBe(false);
    s = parseSave(JSON.stringify(s));
    const newItem = createEquipment(s, 'wooden-club');
    expect(newItem.uid).not.toBe(item.uid);
    s = act(s, transfer(item.uid, 1, 'withdraw'));
    expect(s.equipment.find((e) => e.uid === item.uid)).toEqual(item);
    expect(s.equipmentSlots.rightHand).toBeUndefined();
    expect(s.storage.equipment).toEqual([]);
  });
  it('rejects village cottages, missing ownership, remote access, and dead characters', () => {
    const noHouse = newGame();
    noHouse.player.x = 8;
    noHouse.player.y = 7;
    expect(
      applyAction(noHouse, {
        ...transfer('stone'),
        cottageId: 'elder-home',
      } as Action).state,
    ).toBe(noHouse);
    const far = atHome();
    far.player.x = 20;
    expect(applyAction(far, transfer('stone')).state).toBe(far);
    const dead = atHome();
    dead.dead = true;
    expect(applyAction(dead, transfer('stone')).state).toBe(dead);
  });
  it('rejects malformed, excessive and repeated transfers atomically', () => {
    const s = atHome();
    for (const qty of [0, -1, 0.5, NaN, Infinity, 99999])
      expect(applyAction(s, transfer('wood', qty)).state).toBe(s);
    expect(applyAction(s, transfer('unknown')).state).toBe(s);
    expect(applyAction(s, transfer(s.equipment[0].uid, 2)).state).toBe(s);
    const stored = act(s, transfer(s.equipment[0].uid));
    expect(applyAction(stored, transfer(s.equipment[0].uid)).state).toBe(
      stored,
    );
  });
  it('rejects corrupt stored quantities, duplicate identities and equipped stored gear', () => {
    for (const corrupt of [
      (s: State) => {
        s.storage.inventory.wood = -1;
      },
      (s: State) => {
        s.storage.inventory.wood = 0.5;
      },
      (s: State) => {
        s.storage.equipment.push({ ...s.equipment[0] });
      },
      (s: State) => {
        s.storage.equipment.push(s.equipment.shift()!);
      },
      (s: State) => {
        s.storage.inventory.wood = 1;
        s.buildings = [];
      },
    ]) {
      const s = atHome();
      corrupt(s);
      expect(() => parseSave(JSON.stringify(s))).toThrow();
    }
  });
});

describe('food and age announcements', () => {
  it.each(FOODS)('consumes one %s for 15 stamina and caps recovery', (item) => {
    let s = newGame();
    s.inventory[item] = 3;
    s.player.stamina = 80;
    s = act(s, { type: 'eat', item });
    expect(s.player.stamina).toBe(95);
    expect(s.inventory[item]).toBe(2);
    s = act(s, { type: 'eat', item });
    expect(s.player.stamina).toBe(100);
    expect(s.inventory[item]).toBe(1);
    expect(applyAction(s, { type: 'eat', item }).state).toBe(s);
    expect(s.player.hp).toBe(100);
  });
  it('cannot eat absent food, stored food, or nonfood', () => {
    const s = atHome();
    s.player.stamina = 40;
    s.storage.inventory.berries = 2;
    for (const item of ['berries', 'stone', 'healingPotion'] as const)
      expect(applyAction(s, { type: 'eat', item }).state).toBe(s);
  });
  it('keeps age progression without broadcasting it or replacing recent events', () => {
    const s = newGame();
    const result = applyAction(s, { type: 'year' });
    expect(result.state.age).toBe(s.age + 1);
    expect(result.message).toBe('');
    expect(result.state.log).toEqual(s.log);
    expect(applyAction(s, { type: 'sleep' }).message).not.toMatch(/aged|19/);
  });
});

afterEach(() => vi.unstubAllGlobals());
describe('version 5 to storage migration', () => {
  function oldSave() {
    return structuredClone(v5);
  }
  it('backs up the exact source and preserves the existing cottage, gear and all other fields', () => {
    const old = oldSave();
    const raw = JSON.stringify(old, null, 2);
    const data = new Map([['ascension.save.v5', raw]]);
    const setItem = vi.fn((k: string, v: string) => data.set(k, v));
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => data.get(k) ?? null,
      setItem,
    });
    const store = new GameStore();
    expect(store.load()).toBe(true);
    for (const [k, v] of Object.entries(old))
      if (
        ![
          'version',
          'history',
          'monster',
          'monsterDefeatedAt',
          'buildings',
        ].includes(k)
      )
        expect(store.state[k as keyof State]).toEqual(v);
    expect(
      store.state.buildings.map(({ id, kind, condition }) => ({
        id,
        kind,
        condition,
      })),
    ).toEqual(
      old.buildings.map(({ id, kind, condition }) => ({ id, kind, condition })),
    );
    expect(store.state.history.slice(0, old.history.length)).toEqual(
      old.history,
    );
    expect(store.state.boars[0]).toEqual({
      ...old.monster,
      x: 35,
      y: 27,
      id: 'boar',
      home: { x: 35, y: 27 },
      defeatedAt: old.monsterDefeatedAt,
      slow: 0,
    });
    expect(data.get('ascension.save.v5')).toBe(raw);
    expect(data.get('ascension.save.v5.backup.wildlife-v12')).toBe(raw);
    expect(store.state.storage.equipment).toEqual([]);
    expect(
      Object.values(store.state.storage.inventory).every((n) => n === 0),
    ).toBe(true);
    expect(data.has(SAVE_KEY)).toBe(true);
    setItem.mockClear();
    expect(store.load()).toBe(true);
    expect(setItem).not.toHaveBeenCalled();
  });
  it('refuses an older unrecognized storage payload instead of discarding it', () => {
    expect(() =>
      parseSave(
        JSON.stringify({ ...oldSave(), storage: { items: ['unknown'] } }),
      ),
    ).toThrow(/storage/);
  });
});
