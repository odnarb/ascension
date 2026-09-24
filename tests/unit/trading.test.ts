import { describe, expect, it } from 'vitest';
import { newGame, parseSave, type State } from '../../src/model';
import { createEquipment, type EquipmentInstance } from '../../src/equipment';
import { QUALITY, type ItemId } from '../../src/items';
import { trader } from '../../src/world';
import {
  EQUIPMENT_STOCK,
  equipmentBuyPrice,
  equipmentSalePrice,
  equipmentTradeAction,
  equipmentValue,
  type EquipmentTradeAction,
} from '../../src/trading';

function customer() {
  const state = newGame();
  Object.assign(state.player, trader);
  state.inventory.coin = 1000;
  return state;
}
function selected(s: State, ...perks: ('keen-buyer' | 'fair-seller')[]) {
  Object.assign(s, { mastery: { selected: perks } });
  return s;
}
const buy: EquipmentTradeAction = {
  type: 'buyEquipment',
  itemId: 'iron-sword',
  quantity: 1,
};
function rejectedWithoutChange(s: State, action: EquipmentTradeAction) {
  const original = structuredClone(s);
  const result = equipmentTradeAction(s, action);
  expect(result.ok).toBe(false);
  expect(result.xp).toBe(0);
  expect(s).toEqual(original);
}

describe('equipment market valuation (unit; no network)', () => {
  it('uses all seven approved quality tiers and separate salvage/condition rounding', () => {
    const expected = {
      0: [19, 23, 26, 30, 34, 38, 42],
      50: [41, 49, 57, 66, 74, 82, 90],
      100: [63, 76, 88, 101, 113, 126, 139],
    };
    for (const [condition, prices] of Object.entries(expected))
      QUALITY.forEach((quality, i) =>
        expect(
          equipmentValue({
            uid: 'equipment-1',
            itemId: 'iron-sword',
            quality,
            condition: Number(condition),
          }),
        ).toBe(prices[i]),
      );
    expect(
      equipmentValue({
        uid: 'equipment-1',
        itemId: 'rough-stone',
        quality: 'Basic',
        condition: 0,
      }),
    ).toBe(1);
    expect(
      equipmentValue({
        uid: 'equipment-1',
        itemId: 'iron-sword',
        quality: 'Basic',
        condition: 99.9,
      }),
    ).toBe(63);
  });

  it('applies catalog margins, racial resale and selected perks without changing item value', () => {
    const s = customer(),
      sword: EquipmentInstance = {
        uid: 'equipment-3',
        itemId: 'iron-sword',
        quality: 'Basic',
        condition: 100,
      };
    expect(equipmentBuyPrice(s, sword.itemId)).toBe(79);
    expect(equipmentSalePrice(s, sword)).toBe(37);
    selected(s, 'keen-buyer');
    expect(equipmentBuyPrice(s, sword.itemId)).toBe(73);
    selected(s, 'fair-seller');
    expect(equipmentSalePrice(s, sword)).toBe(44);
    s.race = 'halfling';
    selected(s);
    expect(equipmentSalePrice(s, sword)).toBe(47);
    selected(s, 'fair-seller');
    expect(equipmentSalePrice(s, sword)).toBe(53);
    expect(equipmentValue(sword)).toBe(63);
  });

  it('keeps every stocked buy/resale coin-negative even under the strongest combined quote modifiers', () => {
    const s = selected(customer(), 'keen-buyer', 'fair-seller');
    // Both tier-one alternatives are intentionally injected here as an upper
    // bound; legal mastery validation permits only one of them at a time.
    s.race = 'halfling';
    for (const itemId of EQUIPMENT_STOCK) {
      const purchase = equipmentBuyPrice(s, itemId);
      const resale = equipmentSalePrice(s, {
        uid: 'equipment-3',
        itemId,
        quality: 'Basic',
        condition: 100,
      });
      expect(purchase, itemId).toBeGreaterThan(resale);
    }
  });

  it('does not quote materials, unknown identifiers or malformed equipment as saleable gear', () => {
    const s = customer();
    for (const itemId of [
      'wood',
      'coin',
      'bronze-sword',
      'iron-ring',
      '__proto__',
      'unknown',
    ])
      expect(equipmentBuyPrice(s, itemId as ItemId)).toBe(0);
    for (const changed of [
      { itemId: 'wood' },
      { itemId: '__proto__' },
      { condition: NaN },
      { condition: -1 },
      { condition: 101 },
      { quality: 'Mythic' },
    ]) {
      const malformed = {
        uid: 'equipment-3',
        itemId: 'iron-sword',
        quality: 'Basic',
        condition: 100,
        ...changed,
      } as EquipmentInstance;
      expect(equipmentValue(malformed)).toBe(0);
      expect(equipmentSalePrice(s, malformed)).toBe(0);
    }
  });
});

describe('identity-safe equipment transactions (unit; no network)', () => {
  it('buys a Basic pristine distinct UID without auto-equipping, consuming materials or granting crafting XP', () => {
    const s = customer(),
      slots = { ...s.equipmentSlots },
      skills = { ...s.skills },
      storage = structuredClone(s.storage);
    const result = equipmentTradeAction(s, buy);
    expect(result).toMatchObject({ ok: true, xp: 1 });
    expect(s.inventory.coin).toBe(921);
    expect(s.equipment.at(-1)).toEqual({
      uid: 'equipment-3',
      itemId: 'iron-sword',
      quality: 'Basic',
      condition: 100,
    });
    expect(s.nextEquipmentId).toBe(4);
    expect(s.equipmentSlots).toEqual(slots);
    expect(s.skills).toEqual(skills);
    expect(s.storage).toEqual(storage);
    expect(equipmentTradeAction(s, buy).ok).toBe(true);
    expect(s.equipment.at(-1)?.uid).toBe('equipment-4');
    expect(parseSave(JSON.stringify(s))).toEqual(s);
  });

  it('sells only the requested carried UID, clears its slots and cannot sell it twice', () => {
    const s = customer();
    const item = createEquipment(s, 'iron-sword');
    item.quality = 'Fine';
    item.condition = 50;
    const twin = createEquipment(s, 'iron-sword');
    twin.quality = 'Fine';
    twin.condition = 50;
    s.equipmentSlots.rightHand = item.uid;
    s.equipmentSlots.leftHand = item.uid;
    const action: EquipmentTradeAction = {
      type: 'sellEquipment',
      uid: item.uid,
      quantity: 1,
    };
    expect(equipmentTradeAction(s, action)).toMatchObject({ ok: true, xp: 1 });
    expect(s.inventory.coin).toBe(1029);
    expect(s.equipment.some((gear) => gear.uid === item.uid)).toBe(false);
    expect(s.equipment.find((gear) => gear.uid === twin.uid)).toEqual(twin);
    expect(s.equipmentSlots).toEqual({});
    rejectedWithoutChange(s, action);
    expect(parseSave(JSON.stringify(s))).toEqual(s);
  });

  it('accepts carried legacy jewelry and broken heirlooms but never reaches into cottage storage', () => {
    const s = customer();
    const ring = createEquipment(s, 'bronze-ring');
    ring.quality = 'Legendary';
    ring.condition = 0;
    s.equipmentSlots.ring1 = ring.uid;
    expect(
      equipmentTradeAction(s, {
        type: 'sellEquipment',
        uid: ring.uid,
        quantity: 1,
      }).ok,
    ).toBe(true);
    expect(s.equipmentSlots.ring1).toBeUndefined();
    const stored = createEquipment(s, 'iron-necklace');
    s.equipment = s.equipment.filter((gear) => gear.uid !== stored.uid);
    s.storage.equipment.push(stored);
    rejectedWithoutChange(s, {
      type: 'sellEquipment',
      uid: stored.uid,
      quantity: 1,
    });
    rejectedWithoutChange(s, {
      type: 'sellEquipment',
      uid: 'equipment-9999',
      quantity: 1,
    });
  });

  it.each([0, -1, 2, 10001, 0.5, NaN, Infinity])(
    'rejects invalid equipment quantity %s without effects',
    (quantity) => {
      const s = customer();
      rejectedWithoutChange(s, { ...buy, quantity } as EquipmentTradeAction);
      rejectedWithoutChange(s, {
        type: 'sellEquipment',
        uid: s.equipment[0].uid,
        quantity,
      } as EquipmentTradeAction);
    },
  );

  it('rejects locked, absent, dead, away and insufficient-fund trades without mutation', () => {
    const cases: ((state: State) => void)[] = [
      (s) => {
        s.relations.trust = 0;
      },
      (s) => {
        s.relations.trust = -1;
      },
      (s) => {
        s.dead = true;
      },
      (s) => {
        s.player.x = trader.x + 1.7001;
      },
      (s) => {
        s.player.x = NaN;
      },
      (s) => {
        s.journey.location = 'arena';
      },
      (s) => {
        s.journey.summary = {} as NonNullable<State['journey']['summary']>;
      },
      (s) => {
        s.inventory.coin = 78;
      },
    ];
    for (const change of cases) {
      const s = customer();
      change(s);
      rejectedWithoutChange(s, buy);
    }
    const justInside = customer();
    justInside.player.x = trader.x + 1.699;
    expect(equipmentTradeAction(justInside, buy).ok).toBe(true);
    for (const itemId of ['bronze-sword', 'iron-ring', 'grain', 'unknown'])
      rejectedWithoutChange(customer(), {
        ...buy,
        itemId,
      } as EquipmentTradeAction);
  });

  it('counts stored and carried equipment together before allocating a purchase', () => {
    const s = customer();
    s.storage.equipment = Array.from({ length: 9998 }, (_, i) => ({
      uid: `equipment-${i + 3}`,
      itemId: 'wooden-club',
      quality: 'Basic',
      condition: 100,
    }));
    s.nextEquipmentId = 10001;
    rejectedWithoutChange(s, buy);
    s.storage.equipment.pop();
    expect(equipmentTradeAction(s, buy).ok).toBe(true);
    expect(s.equipment.length + s.storage.equipment.length).toBe(10000);
    rejectedWithoutChange(s, buy);
  });

  it('rejects unsafe numeric totals and UID collisions before charging or removing anything', () => {
    for (const nextEquipmentId of [0, 1.5, Number.MAX_SAFE_INTEGER, 1]) {
      const s = customer();
      s.nextEquipmentId = nextEquipmentId;
      rejectedWithoutChange(s, buy);
    }
    const storedCollision = customer();
    storedCollision.storage.equipment.push({
      uid: 'equipment-3',
      itemId: 'iron-sword',
      quality: 'Basic',
      condition: 100,
    });
    rejectedWithoutChange(storedCollision, buy);
    for (const coin of [-1, 0.5, NaN, Infinity, 1e9 + 1]) {
      const s = customer();
      s.inventory.coin = coin;
      rejectedWithoutChange(s, buy);
    }
    const capped = customer();
    capped.inventory.coin = 1e9;
    rejectedWithoutChange(capped, {
      type: 'sellEquipment',
      uid: capped.equipment[0].uid,
      quantity: 1,
    });
    const duplicate = customer();
    duplicate.equipment.push({ ...duplicate.equipment[0] });
    rejectedWithoutChange(duplicate, {
      type: 'sellEquipment',
      uid: duplicate.equipment[0].uid,
      quantity: 1,
    });
  });

  it('accepts saturated XP but rejects invalid progression and full transaction counts before committing', () => {
    const cases: ((s: State) => void)[] = [
      (s) => {
        s.xp = 1e9 + 1;
      },
      (s) => {
        s.skills.trade = -1;
      },
      (s) => {
        s.trades = 1e9;
      },
      (s) => {
        s.xp = Infinity;
      },
    ];
    for (const change of cases) {
      const s = customer();
      change(s);
      rejectedWithoutChange(s, buy);
      rejectedWithoutChange(s, {
        type: 'sellEquipment',
        uid: s.equipment[0].uid,
        quantity: 1,
      });
    }
    const maximum = customer();
    maximum.xp = 1e9;
    maximum.skills.trade = 1e9;
    maximum.trades = 1e9 - 1;
    expect(equipmentTradeAction(maximum, buy).ok).toBe(true);
    expect(maximum.xp).toBe(1e9);
    expect(maximum.skills.trade).toBe(1e9);
  });
});
