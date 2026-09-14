// PlayerInventory — the authoritative read/write boundary for player state.
// Screens query and mutate through this model; they do not touch raw arrays.

import {
  PLAYER_EQUIPMENT,
  PLAYER_STACKS,
  EQUIPMENT_ASSIGNMENTS,
  CARRY_CAPACITY,
} from '../data/inventory';
import { ITEM_DEFS } from '../data/items';
import { iconFor } from '../ui/components/ItemIcon';
import type { EquipmentInstance, StackEntry, SlotKey, EquipSlotDisplay, GridEntry } from '../data/inventory';
import type { ItemId, Quality } from '../data/items';

export const UNARMED_DAMAGE = 4;

const QUALITY_PROGRESSION: Quality[] = [
  'Basic', 'Fine', 'Superior', 'Exquisite', 'Masterwork', 'Epic', 'Legendary',
];

// Ascension provisional formula:
// round(base × (1 + 0.2 × quality_index) × (0.4 + 0.6 × condition / 100))
function effectiveStat(base: number, quality: Quality, condition: number): number {
  if (condition <= 0) return 0;
  const qi = QUALITY_PROGRESSION.indexOf(quality);
  return Math.round(base * (1 + 0.2 * qi) * (0.4 + 0.6 * condition / 100));
}

export interface ActionResult { ok: boolean; reason?: string; }

class PlayerInventoryModel {
  // ── Read: stacks ─────────────────────────────────────────────────────────

  getQuantity(itemId: ItemId): number {
    return PLAYER_STACKS.find(s => s.itemId === itemId)?.quantity ?? 0;
  }

  getStacks(): readonly StackEntry[] {
    return PLAYER_STACKS;
  }

  // ── Read: equipment ──────────────────────────────────────────────────────

  getEquipmentList(): readonly EquipmentInstance[] {
    return PLAYER_EQUIPMENT;
  }

  getEquipment(uid: string): EquipmentInstance | undefined {
    return PLAYER_EQUIPMENT.find(e => e.uid === uid);
  }

  getAssignment(slot: SlotKey): string | undefined {
    return EQUIPMENT_ASSIGNMENTS[slot];
  }

  getEquipmentInSlot(slot: SlotKey): EquipmentInstance | undefined {
    const uid = EQUIPMENT_ASSIGNMENTS[slot];
    return uid ? this.getEquipment(uid) : undefined;
  }

  getEquipSlotDisplay(slot: SlotKey): EquipSlotDisplay | null {
    const uid = EQUIPMENT_ASSIGNMENTS[slot];
    if (!uid) return null;
    const inst = this.getEquipment(uid);
    if (!inst) return null;
    const def = ITEM_DEFS[inst.itemId];
    if (!def) return null;
    return { letter: def.letter, color: def.color, icon: iconFor(def), quality: inst.quality, condition: inst.condition, name: def.name };
  }

  // Flat ordered grid: equipment first, then stacks, padded with nulls.
  getInventoryEntries(padTo = 40): GridEntry[] {
    const entries: GridEntry[] = [];
    for (const e of PLAYER_EQUIPMENT) {
      entries.push({ kind: 'equipment', uid: e.uid, itemId: e.itemId, quality: e.quality, condition: e.condition });
    }
    for (const s of PLAYER_STACKS) {
      entries.push({ kind: 'stack', itemId: s.itemId, qty: s.quantity });
    }
    while (entries.length < padTo) entries.push(null);
    return entries;
  }

  // All equipment eligible for a given maintenance station.
  getEquipmentForStation(station: 'Workbench' | 'Grindstone'): EquipmentInstance[] {
    return PLAYER_EQUIPMENT.filter(e => ITEM_DEFS[e.itemId]?.maintenanceStation === station);
  }

  // ── Read: weight ─────────────────────────────────────────────────────────

  getCarryWeight(): number {
    const equipW = PLAYER_EQUIPMENT.reduce(
      (sum, e) => sum + (ITEM_DEFS[e.itemId]?.weight ?? 0), 0,
    );
    const stackW = PLAYER_STACKS.reduce(
      (sum, s) => sum + (ITEM_DEFS[s.itemId]?.weight ?? 0) * s.quantity, 0,
    );
    return Math.round((equipW + stackW) * 10) / 10;
  }

  getCarryCapacity(): number {
    return CARRY_CAPACITY;
  }

  // ── Read: derived combat stats ────────────────────────────────────────────

  getEffectiveDamage(uid: string): number {
    const inst = this.getEquipment(uid);
    if (!inst) return 0;
    const def = ITEM_DEFS[inst.itemId];
    if (!def?.damage) return 0;
    return effectiveStat(def.damage, inst.quality, inst.condition);
  }

  getEffectiveArmor(uid: string): number {
    const inst = this.getEquipment(uid);
    if (!inst) return 0;
    const def = ITEM_DEFS[inst.itemId];
    if (!def?.armor) return 0;
    return effectiveStat(def.armor, inst.quality, inst.condition);
  }

  // Returns effective weapon damage, or UNARMED_DAMAGE when no usable weapon.
  getEquippedAttackDamage(): number {
    const uid = EQUIPMENT_ASSIGNMENTS.rightHand;
    if (!uid) return UNARMED_DAMAGE;
    const dmg = this.getEffectiveDamage(uid);
    return dmg > 0 ? dmg : UNARMED_DAMAGE;
  }

  getTotalEquippedArmor(): number {
    const armorSlots: SlotKey[] = ['head', 'chest', 'hands', 'legs', 'feet', 'leftHand'];
    return armorSlots.reduce((sum, slot) => {
      const uid = EQUIPMENT_ASSIGNMENTS[slot];
      return sum + (uid ? this.getEffectiveArmor(uid) : 0);
    }, 0);
  }

  // ── Mutations: stacks ─────────────────────────────────────────────────────

  addStack(itemId: ItemId, quantity: number): ActionResult {
    const def = ITEM_DEFS[itemId];
    if (!def) return { ok: false, reason: `Unknown item: ${itemId}` };
    if (!def.stackable) return { ok: false, reason: `${def.name} is not stackable` };
    if (quantity <= 0) return { ok: false, reason: 'Quantity must be > 0' };
    const existing = PLAYER_STACKS.find(s => s.itemId === itemId);
    if (existing) { existing.quantity += quantity; }
    else { PLAYER_STACKS.push({ itemId, quantity }); }
    return { ok: true };
  }

  consumeStack(itemId: ItemId, quantity: number): ActionResult {
    const def = ITEM_DEFS[itemId];
    if (!def) return { ok: false, reason: `Unknown item: ${itemId}` };
    if (!def.stackable) return { ok: false, reason: `${def.name} is not stackable` };
    if (quantity <= 0) return { ok: false, reason: 'Quantity must be > 0' };
    const entry = PLAYER_STACKS.find(s => s.itemId === itemId);
    if (!entry || entry.quantity < quantity) {
      return { ok: false, reason: `Insufficient ${def.name} (need ${quantity}, have ${entry?.quantity ?? 0})` };
    }
    entry.quantity -= quantity;
    if (entry.quantity === 0) PLAYER_STACKS.splice(PLAYER_STACKS.indexOf(entry), 1);
    return { ok: true };
  }

  // ── Mutations: equipment ─────────────────────────────────────────────────

  createEquipment(itemId: ItemId, quality: Quality, condition: number): ActionResult & { instance?: EquipmentInstance } {
    const def = ITEM_DEFS[itemId];
    if (!def) return { ok: false, reason: `Unknown item: ${itemId}` };
    if (def.stackable) return { ok: false, reason: `${def.name} is stackable — use addStack()` };
    if (!QUALITY_PROGRESSION.includes(quality)) return { ok: false, reason: `Invalid quality: ${quality}` };
    if (condition < 0 || condition > 100) return { ok: false, reason: `Condition must be 0–100` };
    const uid = `e-${Date.now()}-${Math.floor(Math.random() * 9999).toString().padStart(4, '0')}`;
    const instance: EquipmentInstance = { uid, itemId, quality, condition };
    PLAYER_EQUIPMENT.push(instance);
    return { ok: true, instance };
  }

  removeEquipment(uid: string): ActionResult {
    const idx = PLAYER_EQUIPMENT.findIndex(e => e.uid === uid);
    if (idx === -1) return { ok: false, reason: `Equipment UID not found: ${uid}` };
    for (const slot of Object.keys(EQUIPMENT_ASSIGNMENTS) as SlotKey[]) {
      if (EQUIPMENT_ASSIGNMENTS[slot] === uid) delete EQUIPMENT_ASSIGNMENTS[slot];
    }
    PLAYER_EQUIPMENT.splice(idx, 1);
    return { ok: true };
  }

  // ── Mutations: slots ──────────────────────────────────────────────────────

  equip(slot: SlotKey, uid: string): ActionResult {
    const inst = this.getEquipment(uid);
    if (!inst) return { ok: false, reason: `Equipment UID not found: ${uid}` };
    const def = ITEM_DEFS[inst.itemId];
    if (def?.primarySlot && def.primarySlot !== slot) {
      return { ok: false, reason: `${def.name} cannot be equipped in ${slot} (primary: ${def.primarySlot})` };
    }
    EQUIPMENT_ASSIGNMENTS[slot] = uid;
    return { ok: true };
  }

  unequip(slot: SlotKey): void {
    delete EQUIPMENT_ASSIGNMENTS[slot];
  }

  // ── Mutations: condition / quality ────────────────────────────────────────

  setCondition(uid: string, condition: number): ActionResult {
    const inst = this.getEquipment(uid);
    if (!inst) return { ok: false, reason: `Equipment not found: ${uid}` };
    inst.condition = Math.max(0, Math.min(100, condition));
    return { ok: true };
  }

  repairItem(uid: string): ActionResult {
    const inst = this.getEquipment(uid);
    if (!inst) return { ok: false, reason: 'Equipment not found.' };
    if (inst.condition >= 100) return { ok: false, reason: 'Already fully repaired.' };
    const def = ITEM_DEFS[inst.itemId];
    if (!def?.repairMaterial) return { ok: false, reason: 'No repair data for this item.' };
    const cost    = def.repairCost ?? 1;
    const matDef  = ITEM_DEFS[def.repairMaterial];
    const have    = this.getQuantity(def.repairMaterial);
    if (have < cost) {
      return { ok: false, reason: `Requires ${cost}× ${matDef?.name ?? def.repairMaterial} (have ${have}).` };
    }
    this.consumeStack(def.repairMaterial, cost);
    inst.condition = 100;
    return { ok: true };
  }

  improveItem(uid: string): ActionResult {
    const inst = this.getEquipment(uid);
    if (!inst) return { ok: false, reason: 'Equipment not found.' };
    const qi = QUALITY_PROGRESSION.indexOf(inst.quality);
    if (qi >= QUALITY_PROGRESSION.length - 1) return { ok: false, reason: 'Already at maximum quality.' };
    const def = ITEM_DEFS[inst.itemId];
    if (!def?.improveMaterial) return { ok: false, reason: 'No improvement data for this item.' };
    const cost   = def.improveCost ?? 2;
    const matDef = ITEM_DEFS[def.improveMaterial];
    const have   = this.getQuantity(def.improveMaterial);
    if (have < cost) {
      return { ok: false, reason: `Requires ${cost}× ${matDef?.name ?? def.improveMaterial} (have ${have}).` };
    }
    this.consumeStack(def.improveMaterial, cost);
    inst.quality   = QUALITY_PROGRESSION[qi + 1];
    inst.condition = 100;
    return { ok: true };
  }

  // ── Crafting ──────────────────────────────────────────────────────────────

  canCraft(recipe: { ingredients: { itemId: ItemId; quantity: number }[] }): boolean {
    const totals = this.aggregateIngredients(recipe.ingredients);
    return totals.every(({ itemId, quantity }) => this.getQuantity(itemId) >= quantity);
  }

  // Fully transactional: checks all ingredients before consuming any.
  // Stackable outputs → stack. Non-stackable → unique EquipmentInstance at Basic/100%.
  craftRecipe(
    ingredients: { itemId: ItemId; quantity: number }[],
    outputItemId: ItemId,
    outputQty: number,
  ): ActionResult {
    const outputDef = ITEM_DEFS[outputItemId];
    if (!outputDef) return { ok: false, reason: `Unknown output item: ${outputItemId}` };

    const totals = this.aggregateIngredients(ingredients);
    for (const { itemId, quantity } of totals) {
      const def = ITEM_DEFS[itemId];
      if (!def) return { ok: false, reason: `Unknown ingredient: ${itemId}` };
      if (!def.stackable) return { ok: false, reason: `${def.name} is not stackable` };
      if (quantity <= 0) return { ok: false, reason: `Invalid quantity for ${def.name}` };
      if (this.getQuantity(itemId) < quantity) return { ok: false, reason: `Insufficient ${def.name}` };
    }

    for (const { itemId, quantity } of totals) this.consumeStack(itemId, quantity);

    if (!outputDef.stackable) {
      for (let i = 0; i < outputQty; i++) this.createEquipment(outputItemId, 'Basic', 100);
    } else {
      this.addStack(outputItemId, outputQty);
    }
    return { ok: true };
  }

  private aggregateIngredients(
    ingredients: { itemId: ItemId; quantity: number }[],
  ): { itemId: ItemId; quantity: number }[] {
    const map = new Map<ItemId, number>();
    for (const ing of ingredients) map.set(ing.itemId, (map.get(ing.itemId) ?? 0) + ing.quantity);
    return Array.from(map.entries()).map(([itemId, quantity]) => ({ itemId, quantity }));
  }
}

export const playerInventory = new PlayerInventoryModel();
