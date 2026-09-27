import {
  ITEM_DEFS,
  QUALITY,
  RECIPES,
  RESOURCES,
  SLOTS,
  itemDefinition,
  type ItemId,
  type Quality,
  type Recipe,
  type Resource,
  type Slot,
  type Station,
} from './items';
import { distance, fixtures } from './world';
import { perkBonus, type MasteryState } from './mastery';
import { terrainReach } from './home-terrain';
import {
  MAX_EQUIPMENT_COUNT,
  MAX_RESOURCE_COUNT,
  resourceOutputFailure,
} from './inventory-capacity';

export interface EquipmentInstance {
  uid: string;
  itemId: ItemId;
  quality: Quality;
  condition: number;
}
export interface EquipmentState {
  mastery?: MasteryState;
  inventory: Record<Resource, number>;
  equipment: EquipmentInstance[];
  storage?: { equipment: EquipmentInstance[] };
  equipmentSlots: Partial<Record<Slot, string>>;
  nextEquipmentId: number;
  skills: { crafting: number };
  player: { x: number; y: number };
  leftHand: 'shield' | 'ember';
  rightHand: 'axe' | 'ember';
  axe: boolean;
  buildings?: { kind: string; x: number; y: number }[];
}
export const SLOT_LABELS: Record<Slot, string> = {
  head: 'Head',
  chest: 'Chest',
  hands: 'Hands',
  legs: 'Legs',
  feet: 'Feet',
  rightHand: 'Right hand',
  leftHand: 'Left hand',
  necklace: 'Necklace',
  ring1: 'Ring 1',
  ring2: 'Ring 2',
};
export const equipmentInSlot = (s: EquipmentState, slot: Slot) =>
  s.equipment.find((e) => e.uid === s.equipmentSlots[slot]);
export function activeEquipment(s: EquipmentState, slot: Slot) {
  if (
    (slot === 'leftHand' && s.leftHand === 'ember') ||
    (slot === 'rightHand' && s.rightHand === 'ember')
  )
    return undefined;
  return equipmentInSlot(s, slot);
}
export function compatibleSlots(itemId: ItemId): Slot[] {
  const def = itemDefinition(itemId)!;
  if (def.primarySlot === 'leftHand' || def.primarySlot === 'rightHand')
    return ['rightHand', 'leftHand'];
  if (def.primarySlot === 'ring1') return ['ring1', 'ring2'];
  return def.primarySlot ? [def.primarySlot] : [];
}
export function effectiveStat(
  item: EquipmentInstance | undefined,
  stat: 'damage' | 'armor',
): number {
  if (!item || item.condition <= 0) return 0;
  return Math.round(
    (itemDefinition(item.itemId)?.[stat] ?? 0) *
      (1 + 0.2 * QUALITY.indexOf(item.quality)) *
      (0.4 + (0.6 * item.condition) / 100),
  );
}
export const attackDamage = (s: EquipmentState, slot: Slot = 'rightHand') =>
  effectiveStat(activeEquipment(s, slot), 'damage') || 4;
export const totalArmor = (s: EquipmentState) =>
  SLOTS.reduce(
    (sum, slot) => sum + effectiveStat(activeEquipment(s, slot), 'armor'),
    0,
  );
export const armorMultiplier = (s: EquipmentState) =>
  100 / (100 + 2 * totalArmor(s));
export function carryWeight(s: EquipmentState) {
  return (
    s.equipment.reduce((sum, e) => sum + ITEM_DEFS[e.itemId].weight, 0) +
    RESOURCES.reduce((sum, r) => sum + s.inventory[r] * ITEM_DEFS[r].weight, 0)
  );
}
export const carryCapacity = (s: EquipmentState) => 100 + perkBonus(s, 'carry');
export const carrySpeed = (s: EquipmentState) =>
  Math.max(0.35, Math.min(1, carryCapacity(s) / Math.max(1, carryWeight(s))));
export const conditionText = (condition: number) =>
  condition <= 0
    ? 'Broken'
    : condition >= 100
      ? '100%'
      : `${Math.floor(condition * 10) / 10}%`;
export function wear(item: EquipmentInstance | undefined, amount: number) {
  if (item)
    item.condition = Math.max(
      0,
      Math.round((item.condition - amount) * 1000) / 1000,
    );
}
export function gatheringTool(s: EquipmentState, resource: Resource) {
  const kind =
    resource === 'wood'
      ? 'woodcutting'
      : ['stone', 'copper', 'tin', 'iron'].includes(resource)
        ? 'mining'
        : undefined;
  if (!kind) return undefined;
  return (['rightHand', 'leftHand'] as const)
    .map((slot) => activeEquipment(s, slot))
    .find(
      (e) =>
        e && e.condition > 0 && itemDefinition(e.itemId)?.gathering === kind,
    );
}
export function toolFactor(s: EquipmentState, resource: Resource) {
  const e = gatheringTool(s, resource);
  return e
    ? (1.35 +
        0.12 * QUALITY.indexOf(e.quality) +
        (e.itemId.startsWith('bronze-') ? 0.2 : 0)) *
        (0.5 + e.condition / 200)
    : 1;
}
export function stationAvailable(s: EquipmentState, station: Station) {
  return (
    station === 'hand' ||
    fixtures.some(
      (f) =>
        f.kind === station &&
        distance(s.player, f) < 1.7 &&
        terrainReach(s.player, f, s.buildings ?? []),
    ) ||
    (station === 'forge' &&
      !!s.buildings?.some(
        (b) =>
          b.kind === 'forge' &&
          distance(s.player, b) < 1.7 &&
          terrainReach(s.player, b, s.buildings ?? []),
      ))
  );
}
// Opening access is limited to the currently obtainable material set.
const OPENING_MATERIALS = new Set<Resource>([
  'wood',
  'stone',
  'hide',
  'leatherSheet',
  'leatherStrip',
  'copper',
  'iron',
  'ironIngot',
]);
export const recipeAvailable = (recipe: Recipe) =>
  recipe.ingredients.every((i) => OPENING_MATERIALS.has(i.itemId));
export function recipeFailure(
  s: EquipmentState,
  recipe: Recipe,
): string | undefined {
  if (!recipeAvailable(recipe))
    return 'This recipe is not available in the current settlement.';
  if (!stationAvailable(s, recipe.station))
    return 'Move closer to the required station.';
  if (
    !Number.isSafeInteger(recipe.outputQty) ||
    recipe.outputQty <= 0 ||
    !itemDefinition(recipe.outputItemId)
  )
    return 'Invalid recipe output.';
  const totals = new Map<Resource, number>();
  for (const ingredient of recipe.ingredients) {
    if (
      !RESOURCES.includes(ingredient.itemId) ||
      !Number.isSafeInteger(ingredient.quantity) ||
      ingredient.quantity <= 0
    )
      return 'Invalid ingredient.';
    totals.set(
      ingredient.itemId,
      (totals.get(ingredient.itemId) ?? 0) + ingredient.quantity,
    );
  }
  for (const [id, quantity] of totals)
    if (!Number.isSafeInteger(s.inventory[id]) || s.inventory[id] < quantity)
      return 'You do not have the required materials.';
  const output = itemDefinition(recipe.outputItemId)!;
  if (output.stackable) {
    const capacityFailure = resourceOutputFailure(
      s.inventory,
      { [output.id]: recipe.outputQty },
      Object.fromEntries(totals),
    );
    if (capacityFailure) return capacityFailure;
  }
  if (
    !output.stackable &&
    (!Number.isSafeInteger(s.nextEquipmentId) ||
      s.nextEquipmentId < 1 ||
      !Number.isSafeInteger(s.nextEquipmentId + recipe.outputQty) ||
      [...s.equipment, ...(s.storage?.equipment ?? [])].some(
        (item) => Number(item.uid.slice(10)) >= s.nextEquipmentId,
      ) ||
      s.equipment.length +
        (s.storage?.equipment.length ?? 0) +
        recipe.outputQty >
        MAX_EQUIPMENT_COUNT)
  )
    return 'Too many equipment items across your satchel and storage.';
}
export function createEquipment(
  s: EquipmentState,
  itemId: ItemId,
): EquipmentInstance {
  const item: EquipmentInstance = {
    uid: `equipment-${s.nextEquipmentId++}`,
    itemId,
    quality: 'Basic',
    condition: 100,
  };
  s.equipment.push(item);
  if (itemId === 'stone-axe') s.axe = true;
  return item;
}
export type EquipmentAction =
  | { type: 'craftRecipe'; recipeId: string }
  | { type: 'equip'; uid: string; slot: Slot }
  | { type: 'unequip'; slot: Slot }
  | { type: 'maintain'; uid: string; operation: 'repair' | 'improve' };
export function maintenanceFailure(
  s: EquipmentState,
  item: EquipmentInstance,
  operation: 'repair' | 'improve',
) {
  const def = itemDefinition(item.itemId)!;
  if (!def.maintenanceMaterial || !def.maintenanceStation)
    return 'This item has no maintenance workflow.';
  if (!stationAvailable(s, def.maintenanceStation))
    return `Move closer to the ${def.maintenanceStation}.`;
  const qi = QUALITY.indexOf(item.quality);
  if (operation === 'repair' && item.condition >= 100) return 'Fully repaired.';
  if (operation === 'improve' && qi === 6) return 'Maximum quality.';
  if (operation === 'improve' && s.skills.crafting < 20 * (qi + 1))
    return `Requires ${20 * (qi + 1)} crafting XP.`;
  const cost = operation === 'repair' ? 1 : qi + 1;
  if (
    !Number.isSafeInteger(s.inventory[def.maintenanceMaterial]) ||
    s.inventory[def.maintenanceMaterial] < cost
  )
    return `Requires ${cost} ${ITEM_DEFS[def.maintenanceMaterial].name.toLowerCase()}.`;
}
// The caller works on a cloned game state and commits only a successful action.
export function equipmentAction(
  s: EquipmentState,
  action: EquipmentAction,
): { ok: boolean; message: string; xp: number } {
  const fail = (message: string) => ({ ok: false, message, xp: 0 });
  if (action.type === 'craftRecipe') {
    const recipe = RECIPES.find((r) => r.id === action.recipeId);
    if (!recipe) return fail('Unknown recipe.');
    const reason = recipeFailure(s, recipe);
    if (reason) return fail(reason);
    for (const i of recipe.ingredients) s.inventory[i.itemId] -= i.quantity;
    const def = itemDefinition(recipe.outputItemId)!;
    if (def.stackable)
      s.inventory[recipe.outputItemId as Resource] += recipe.outputQty;
    else
      for (let i = 0; i < recipe.outputQty; i++)
        createEquipment(s, recipe.outputItemId);
    return {
      ok: true,
      message: `Created ${recipe.outputQty} ${def.name.toLowerCase()}.`,
      xp: ['tanningRack', 'smelter'].includes(recipe.station) ? 0 : 5,
    };
  }
  if (action.type === 'unequip') {
    if (!SLOTS.includes(action.slot)) return fail('Unknown equipment slot.');
    delete s.equipmentSlots[action.slot];
    return {
      ok: true,
      message: `Unequipped ${SLOT_LABELS[action.slot].toLowerCase()}.`,
      xp: 0,
    };
  }
  const item = s.equipment.find((e) => e.uid === action.uid);
  if (!item) return fail('Equipment not found.');
  if (action.type === 'equip') {
    if (!compatibleSlots(item.itemId).includes(action.slot))
      return fail('That item does not fit this slot.');
    for (const slot of SLOTS)
      if (s.equipmentSlots[slot] === item.uid) delete s.equipmentSlots[slot];
    s.equipmentSlots[action.slot] = item.uid;
    if (action.slot === 'leftHand') s.leftHand = 'shield';
    if (action.slot === 'rightHand') s.rightHand = 'axe';
    return {
      ok: true,
      message: `Equipped ${ITEM_DEFS[item.itemId].name.toLowerCase()} in ${SLOT_LABELS[action.slot].toLowerCase()}.`,
      xp: 0,
    };
  }
  if (!['repair', 'improve'].includes(action.operation))
    return fail('Unknown maintenance operation.');
  const reason = maintenanceFailure(s, item, action.operation);
  if (reason) return fail(reason);
  const qi = QUALITY.indexOf(item.quality),
    material = itemDefinition(item.itemId)!.maintenanceMaterial!;
  s.inventory[material] -= action.operation === 'repair' ? 1 : qi + 1;
  item.condition = 100;
  if (action.operation === 'improve') item.quality = QUALITY[qi + 1];
  return {
    ok: true,
    message: `${action.operation === 'repair' ? 'Repaired' : 'Improved'} ${ITEM_DEFS[item.itemId].name.toLowerCase()}.`,
    xp: 2,
  };
}

export function validEquipmentState(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const s = value as EquipmentState;
  if (
    !Array.isArray(s.equipment) ||
    s.equipment.length > MAX_EQUIPMENT_COUNT ||
    !s.equipmentSlots ||
    typeof s.equipmentSlots !== 'object' ||
    Array.isArray(s.equipmentSlots) ||
    !Number.isSafeInteger(s.nextEquipmentId) ||
    s.nextEquipmentId < 1
  )
    return false;
  const ids = new Set<string>();
  for (const e of s.equipment) {
    if (
      !e ||
      typeof e !== 'object' ||
      typeof e.uid !== 'string' ||
      !/^equipment-[1-9]\d*$/.test(e.uid) ||
      Number(e.uid.slice(10)) >= s.nextEquipmentId ||
      ids.has(e.uid) ||
      !itemDefinition(e.itemId) ||
      itemDefinition(e.itemId)!.stackable ||
      !QUALITY.includes(e.quality) ||
      !Number.isFinite(e.condition) ||
      e.condition < 0 ||
      e.condition > 100
    )
      return false;
    ids.add(e.uid);
  }
  const used = new Set<string>();
  for (const [slot, uid] of Object.entries(s.equipmentSlots)) {
    const item = s.equipment.find((e) => e.uid === uid);
    if (
      !SLOTS.includes(slot as Slot) ||
      !item ||
      used.has(uid) ||
      !compatibleSlots(item.itemId).includes(slot as Slot)
    )
      return false;
    used.add(uid);
  }
  return (
    !!s.skills &&
    Number.isSafeInteger(s.skills.crafting) &&
    s.skills.crafting >= 0 &&
    !!s.inventory &&
    RESOURCES.every(
      (r) =>
        Number.isSafeInteger(s.inventory[r]) &&
        s.inventory[r] >= 0 &&
        s.inventory[r] <= MAX_RESOURCE_COUNT,
    )
  );
}
