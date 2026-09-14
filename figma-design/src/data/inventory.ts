// Player inventory state — the single source of truth for what the player owns.
// Equipment assignments reference UIDs from this module; recipes reference ItemIds from here.

import { ITEM_DEFS } from './items';
import type { ItemId, Quality } from './items';
import { iconFor, type IconKey } from '../ui/components/ItemIcon';

// ── Types ─────────────────────────────────────────────────────────────────────

// A unique equipment piece owned by the player.
// Quality and condition live here, not in the item definition.
export interface EquipmentInstance {
  uid:       string;
  itemId:    ItemId;
  quality:   Quality;
  condition: number;  // 0–100
}

// A stackable material, food, or consumable owned by the player.
export interface StackEntry {
  itemId:   ItemId;
  quantity: number;
}

export type SlotKey =
  | 'head' | 'chest' | 'hands' | 'legs' | 'feet'
  | 'rightHand' | 'leftHand'
  | 'necklace' | 'ring1' | 'ring2';

// Maps slot key → equipment UID currently assigned to that slot.
export type EquipmentAssignments = Partial<Record<SlotKey, string>>;

// Human-readable slot labels for display
export const SLOT_LABELS: Record<SlotKey, string> = {
  head: 'Head', chest: 'Chest', hands: 'Hands', legs: 'Legs', feet: 'Feet',
  rightHand: 'Right Hand', leftHand: 'Left Hand',
  necklace: 'Necklace', ring1: 'Ring 1', ring2: 'Ring 2',
};

// Display order for equipment zone columns
export const LEFT_SLOT_KEYS:  SlotKey[] = ['head', 'chest', 'hands', 'legs', 'feet'];
export const RIGHT_SLOT_KEYS: SlotKey[] = ['necklace', 'ring1', 'ring2', 'rightHand', 'leftHand'];

// ── Prototype player state ─────────────────────────────────────────────────────
// Equipment instances are owned by the player and stored in the inventory.
// Being assigned to a slot does not remove them from the inventory.

export const PLAYER_EQUIPMENT: EquipmentInstance[] = [
  { uid: 'e-001', itemId: 'iron-axe',         quality: 'Fine',  condition: 0   }, // BROKEN — tests repair + unarmed fallback
  { uid: 'e-002', itemId: 'leather-helmet',   quality: 'Fine',  condition: 72  }, // Worn — tests partial repair
  { uid: 'e-003', itemId: 'leather-armor',    quality: 'Basic', condition: 100 },
  { uid: 'e-004', itemId: 'leather-gloves',   quality: 'Basic', condition: 45  }, // Damaged — tests repair + improve
  { uid: 'e-005', itemId: 'leather-leggings', quality: 'Basic', condition: 100 },
  { uid: 'e-006', itemId: 'leather-boots',    quality: 'Basic', condition: 100 },
  { uid: 'e-007', itemId: 'amber-amulet',     quality: 'Fine',  condition: 100 }, // [Placeholder]
];

export const PLAYER_STACKS: StackEntry[] = [
  { itemId: 'stone',                 quantity: 26 }, // consolidated from prototype duplicates
  { itemId: 'timber',                quantity: 10 }, // consolidated
  { itemId: 'herbs',                 quantity: 3  },
  { itemId: 'leather-strip',         quantity: 3  },
  { itemId: 'leather-sheet',         quantity: 2  },
  { itemId: 'hide',                  quantity: 3  },
  { itemId: 'iron-ingot',            quantity: 5  },
  { itemId: 'iron-ore',              quantity: 4  },
  { itemId: 'copper-ore',            quantity: 6  },
  { itemId: 'bread',                 quantity: 8  },
  { itemId: 'venison',               quantity: 6  }, // [Placeholder]
  { itemId: 'herbal-healing-potion', quantity: 4  },
  { itemId: 'herbal-mana-potion',    quantity: 2  },
];

// Equipment slot assignments: slot → uid
export const EQUIPMENT_ASSIGNMENTS: EquipmentAssignments = {
  head:      'e-002',
  chest:     'e-003',
  hands:     'e-004',
  legs:      'e-005',
  feet:      'e-006',
  rightHand: 'e-001',
  necklace:  'e-007',
};

// ── Display data for the equipment zone ──────────────────────────────────────────
// Used by CharacterScreen to render what's in each slot.
export interface EquipSlotDisplay {
  letter:    string;
  color:     number;
  icon:      IconKey;
  quality:   Quality;
  condition: number;
  name:      string;
}

export function getEquipSlotDisplay(slot: SlotKey): EquipSlotDisplay | null {
  const uid = EQUIPMENT_ASSIGNMENTS[slot];
  if (!uid) return null;
  const inst = PLAYER_EQUIPMENT.find(e => e.uid === uid);
  if (!inst) return null;
  const def = ITEM_DEFS[inst.itemId];
  if (!def) return null;
  return { letter: def.letter, color: def.color, icon: iconFor(def), quality: inst.quality, condition: inst.condition, name: def.name };
}

// ── Inventory grid entries ────────────────────────────────────────────────────
// Flat ordered list for the inventory grid: equipment first, then stacks.

export type GridEntry =
  | { kind: 'equipment'; uid: string; itemId: ItemId; quality: Quality; condition: number }
  | { kind: 'stack';     itemId: ItemId; qty: number }
  | null;

export function buildGridEntries(padTo = 40): GridEntry[] {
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

// ── Quantity helpers ─────────────────────────────────────────────────────────

export function getOwnedQuantity(itemId: ItemId): number {
  const stack = PLAYER_STACKS.find(s => s.itemId === itemId);
  if (stack) return stack.quantity;
  return PLAYER_EQUIPMENT.filter(e => e.itemId === itemId).length;
}

// ── Carry weight ─────────────────────────────────────────────────────────────
// Each owned item is counted exactly once. Equipment in slots is not double-counted.

export function totalCarryWeight(): number {
  const equipW = PLAYER_EQUIPMENT.reduce((sum, e) => sum + (ITEM_DEFS[e.itemId]?.weight ?? 0), 0);
  const stackW = PLAYER_STACKS.reduce((sum, s) => sum + (ITEM_DEFS[s.itemId]?.weight ?? 0) * s.quantity, 0);
  return Math.round((equipW + stackW) * 10) / 10;
}

export const CARRY_CAPACITY = 100; // lb
