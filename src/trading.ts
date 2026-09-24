import { createEquipment, type EquipmentInstance } from './equipment';
import { ITEM_DEFS, QUALITY, SLOTS, type ItemId } from './items';
import { perkBonus } from './mastery';
import type { State } from './model';
import { distance, trader } from './world';

// U007: Toren's opening equipment catalog replenishes without saved stock counts.
// Resource bundles retain their own existing offers and prices.
export const EQUIPMENT_STOCK = [
  'rough-stone',
  'woven-shield',
  'wooden-club',
  'stone-knife',
  'stone-axe',
  'stone-pickaxe',
  'hide-covered-shield',
  'leather-helmet',
  'leather-armor',
  'leather-gloves',
  'leather-leggings',
  'leather-boots',
  'iron-knife',
  'iron-axe',
  'iron-pickaxe',
  'iron-sword',
  'iron-spear',
  'iron-helmet',
  'iron-cuirass',
  'iron-gauntlets',
  'iron-greaves',
  'iron-boots',
  'iron-shield',
] as const satisfies readonly ItemId[];

export type EquipmentTradeAction =
  | { type: 'buyEquipment'; itemId: ItemId; quantity: 1 }
  | { type: 'sellEquipment'; uid: string; quantity: 1 };
export type EquipmentTradeResult = { ok: boolean; message: string; xp: 0 | 1 };
const MAX_COUNT = 1e9;
const validCount = (value: number) =>
  Number.isSafeInteger(value) && value >= 0 && value <= MAX_COUNT;

/** Zero is an invalid quote, never a free item. Valid broken gear keeps salvage value. */
export function equipmentValue(item: EquipmentInstance): number {
  if (
    !item ||
    !Object.hasOwn(ITEM_DEFS, item.itemId) ||
    !QUALITY.includes(item.quality) ||
    !Number.isFinite(item.condition) ||
    item.condition < 0 ||
    item.condition > 100
  )
    return 0;
  const definition = ITEM_DEFS[item.itemId];
  if (definition.stackable) return 0;
  return Math.max(
    1,
    Math.round(
      definition.baseValue *
        (1 + 0.2 * QUALITY.indexOf(item.quality)) *
        (0.3 + (0.7 * item.condition) / 100),
    ),
  );
}

export function equipmentBuyPrice(s: State, itemId: ItemId): number {
  if (!(EQUIPMENT_STOCK as readonly string[]).includes(itemId)) return 0;
  const value = equipmentValue({
    uid: '',
    itemId,
    quality: 'Basic',
    condition: 100,
  });
  return Math.max(1, Math.ceil(value * (1.25 - perkBonus(s, 'buyDiscount'))));
}

export function equipmentSalePrice(s: State, item: EquipmentInstance): number {
  const value = equipmentValue(item);
  if (!value) return 0;
  return Math.max(
    1,
    Math.floor(
      value *
        ((s.race === 'halfling' ? 0.75 : 0.6) + perkBonus(s, 'saleBonus')),
    ),
  );
}

/** Called on the reducer's private copy; every rejection precedes all mutations. */
export function equipmentTradeAction(
  s: State,
  action: EquipmentTradeAction,
): EquipmentTradeResult {
  const fail = (message: string): EquipmentTradeResult => ({
    ok: false,
    message,
    xp: 0,
  });
  if (s.dead || s.journey.location !== 'home' || s.journey.summary)
    return fail('Trade at home during your current life.');
  if (!(distance(s.player, trader) < 1.7))
    return fail('Move closer to Toren to trade equipment.');
  if (!(s.relations.trust > 0))
    return fail('Toren will not trade until you rebuild trading trust.');
  if (
    !['buyEquipment', 'sellEquipment'].includes(action.type) ||
    action.quantity !== 1
  )
    return fail('Equipment trades transfer exactly one piece.');
  if (!validCount(s.inventory.coin))
    return fail('The coin total is outside the supported range.');
  // The parent reducer applies these rewards after this helper succeeds.
  const rewardFits = (value: number, amount: number) =>
    Number.isFinite(value) && value >= 0 && value + amount <= MAX_COUNT;
  if (
    !rewardFits(s.xp, s.race === 'human' ? 2 : 1) ||
    !rewardFits(s.skills.trade, 1) ||
    !rewardFits(s.trades, 1)
  )
    return fail(
      'The trade rewards would exceed the supported progression totals.',
    );

  if (action.type === 'buyEquipment') {
    const price = equipmentBuyPrice(s, action.itemId);
    if (!Number.isSafeInteger(price) || price < 1)
      return fail('Toren does not stock that equipment.');
    if (s.inventory.coin < price)
      return fail(`This equipment costs ${price} coin.`);
    if (s.equipment.length + s.storage.equipment.length >= 10000)
      return fail('Too many equipment items across your satchel and storage.');
    if (
      !Number.isSafeInteger(s.nextEquipmentId) ||
      s.nextEquipmentId < 1 ||
      !Number.isSafeInteger(s.nextEquipmentId + 1) ||
      [...s.equipment, ...s.storage.equipment].some(
        (item) => Number(item.uid.slice(10)) >= s.nextEquipmentId,
      )
    )
      return fail('A new equipment identity cannot be allocated safely.');
    s.inventory.coin -= price;
    createEquipment(s, action.itemId);
    return {
      ok: true,
      message: `Bought one ${ITEM_DEFS[action.itemId].name.toLowerCase()} for ${price} coin.`,
      xp: 1,
    };
  }

  const index = s.equipment.findIndex((item) => item.uid === action.uid);
  if (
    index < 0 ||
    s.equipment.filter((item) => item.uid === action.uid).length !== 1 ||
    s.storage.equipment.some((item) => item.uid === action.uid)
  )
    return fail('Select one available piece from your satchel.');
  const item = s.equipment[index],
    price = equipmentSalePrice(s, item);
  if (!Number.isSafeInteger(price) || price < 1)
    return fail('That equipment cannot be valued safely.');
  if (!validCount(s.inventory.coin + price))
    return fail('The sale would exceed the supported coin total.');
  for (const slot of SLOTS)
    if (s.equipmentSlots[slot] === item.uid) delete s.equipmentSlots[slot];
  s.equipment.splice(index, 1);
  s.inventory.coin += price;
  return {
    ok: true,
    message: `Sold one ${ITEM_DEFS[item.itemId].name.toLowerCase()} for ${price} coin.`,
    xp: 1,
  };
}
