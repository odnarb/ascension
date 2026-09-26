import { ITEM_DEFS, RESOURCES, SLOTS, type Resource } from './items';
import { validEquipmentState, type EquipmentInstance } from './equipment';
import { maxStamina, type State } from './model';
import { distance } from './world';
import { perkBonus } from './mastery';
import { terrainReach } from './home-terrain';

export type HouseStorage = {
  inventory: Record<Resource, number>;
  equipment: EquipmentInstance[];
};
export const FOODS: readonly Resource[] = ['grain', 'berries', 'meat'];
export type PossessionAction =
  | { type: 'eat'; item: Resource }
  | {
      type: 'transferStorage';
      cottageId: string;
      direction: 'deposit' | 'withdraw';
      item: string;
      quantity: number;
    };

export function storageAccessible(s: State, cottageId: string) {
  return (
    !s.dead &&
    s.journey.location === 'home' &&
    s.buildings.some(
      (b) =>
        b.id === cottageId &&
        b.kind === 'cottage' &&
        !b.construction &&
        b.condition > 0 &&
        distance(b, s.player) < 1.7 &&
        terrainReach(s.player, b, s.buildings),
    )
  );
}

// Called on the action reducer's copy; reject before changing either container.
export function possessionAction(s: State, action: PossessionAction) {
  if (action.type === 'eat') {
    if (!FOODS.includes(action.item))
      return { ok: false, message: 'That item is not food.' };
    if (s.inventory[action.item] < 1)
      return {
        ok: false,
        message: 'You have none of that food in your satchel.',
      };
    const capacity = maxStamina(s);
    if (s.player.stamina >= capacity)
      return { ok: false, message: 'Stamina is already full.' };
    const restored = Math.min(
      15 + perkBonus(s, 'foodBonus'),
      capacity - s.player.stamina,
    );
    s.inventory[action.item]--;
    s.player.stamina += restored;
    return {
      ok: true,
      message: `Ate ${ITEM_DEFS[action.item].name.toLowerCase()}. Restored ${Math.round(restored)} stamina.`,
    };
  }
  if (!storageAccessible(s, action.cottageId))
    return {
      ok: false,
      message: 'Move closer to your own cottage to use storage.',
    };
  if (
    !['deposit', 'withdraw'].includes(action.direction) ||
    !Number.isSafeInteger(action.quantity) ||
    action.quantity < 1
  )
    return { ok: false, message: 'Choose a positive whole quantity.' };
  const source = action.direction === 'deposit' ? s : s.storage;
  const destination = action.direction === 'deposit' ? s.storage : s;
  const resource = RESOURCES.find((r) => r === action.item);
  let name: string;
  if (resource) {
    if (source.inventory[resource] < action.quantity)
      return { ok: false, message: 'There are not enough items to transfer.' };
    if (destination.inventory[resource] + action.quantity > 1e9)
      return {
        ok: false,
        message: 'That quantity exceeds the supported item count.',
      };
    source.inventory[resource] -= action.quantity;
    destination.inventory[resource] += action.quantity;
    name = `${action.quantity} ${ITEM_DEFS[resource].name.toLowerCase()}`;
  } else {
    const index = source.equipment.findIndex((e) => e.uid === action.item);
    if (index < 0 || action.quantity !== 1)
      return { ok: false, message: 'Select one available equipment item.' };
    const item = source.equipment[index];
    if (action.direction === 'deposit') {
      for (const slot of SLOTS)
        if (s.equipmentSlots[slot] === item.uid) delete s.equipmentSlots[slot];
    }
    source.equipment.splice(index, 1);
    destination.equipment.push(item);
    name = ITEM_DEFS[item.itemId].name.toLowerCase();
  }
  return {
    ok: true,
    message: `${action.direction === 'deposit' ? 'Stored' : 'Withdrew'} ${name}.`,
  };
}

export function validStorageState(s: State) {
  if (
    !s.storage ||
    typeof s.storage !== 'object' ||
    !Array.isArray(s.storage.equipment)
  )
    return false;
  // Validate both containers together to catch duplicate UIDs and counter collisions.
  if (
    !validEquipmentState({
      ...s,
      inventory: s.storage.inventory,
      equipment: [...s.equipment, ...s.storage.equipment],
    })
  )
    return false;
  if (RESOURCES.some((r) => s.storage.inventory[r] > 1e9)) return false;
  const hasContents =
    s.storage.equipment.length > 0 ||
    RESOURCES.some((r) => s.storage.inventory[r] > 0);
  return (
    !hasContents ||
    (Array.isArray(s.buildings) &&
      s.buildings.some((b) => b?.kind === 'cottage' && !b.construction))
  );
}
