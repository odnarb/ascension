// Static item definition catalog — Ascension prototype data.
// Player-owned quantities live in src/data/inventory.ts.
// Equipment quality and condition live on EquipmentInstance, not here.

export type ItemId       = string;
export type Quality      = 'Basic' | 'Fine' | 'Superior' | 'Exquisite' | 'Masterwork' | 'Epic' | 'Legendary';
export type ItemCategory = 'Armor' | 'Tool' | 'Weapon' | 'Material' | 'Food' | 'Consumable' | 'Jewelry';

export interface ItemDefinition {
  id:           ItemId;
  name:         string;
  category:     ItemCategory;
  weight:       number;      // lb
  baseValue:    number;      // coin
  stackable:    boolean;
  letter:       string;      // single-char inventory icon
  color:        number;      // 0xRRGGBB display color
  damage?:      number;
  armor?:       number;      // damage reduction for armor pieces
  primarySlot?: string;      // equipment slot key for equippable items
  // Maintenance (Repair / Improve)
  maintenanceStation?: 'Workbench' | 'Grindstone';
  repairMaterial?:     ItemId;
  repairCost?:         number;    // defaults to 1
  improveMaterial?:    ItemId;
  improveCost?:        number;    // defaults to 2
  desc?:        string;
  quote?:       string;
  placeholder?: true;        // not yet part of canonical Ascension item catalog
}

export const ITEM_DEFS: Record<ItemId, ItemDefinition> = {
  // ── Equipment ──────────────────────────────────────────────────────────────
  'iron-axe': {
    id: 'iron-axe', name: 'Iron Axe', category: 'Tool', stackable: false,
    weight: 2.5, baseValue: 58, damage: 28, primarySlot: 'rightHand',
    letter: 'A', color: 0x7a8898,
    maintenanceStation: 'Grindstone', repairMaterial: 'iron-ingot', repairCost: 1,
    improveMaterial: 'iron-ingot', improveCost: 2,
    desc: 'A solid iron axe. Effective in combat and woodcutting.',
    quote: '"A strong tool shapes a stronger world."',
  },
  'leather-helmet': {
    id: 'leather-helmet', name: 'Leather Helmet', category: 'Armor', stackable: false,
    weight: 1.5, baseValue: 21, armor: 4, primarySlot: 'head',
    letter: 'H', color: 0x4060a8,
    maintenanceStation: 'Workbench', repairMaterial: 'leather-strip', repairCost: 1,
    improveMaterial: 'leather-sheet', improveCost: 2,
  },
  'leather-armor': {
    id: 'leather-armor', name: 'Leather Armor', category: 'Armor', stackable: false,
    weight: 5.0, baseValue: 42, armor: 10, primarySlot: 'chest',
    letter: 'A', color: 0x6a5030,
    maintenanceStation: 'Workbench', repairMaterial: 'leather-strip', repairCost: 1,
    improveMaterial: 'leather-sheet', improveCost: 2,
  },
  'leather-gloves': {
    id: 'leather-gloves', name: 'Leather Gloves', category: 'Armor', stackable: false,
    weight: 1.0, baseValue: 18, armor: 3, primarySlot: 'hands',
    letter: 'G', color: 0x6a5030,
    maintenanceStation: 'Workbench', repairMaterial: 'leather-strip', repairCost: 1,
    improveMaterial: 'leather-sheet', improveCost: 2,
  },
  'leather-leggings': {
    id: 'leather-leggings', name: 'Leather Leggings', category: 'Armor', stackable: false,
    weight: 3.0, baseValue: 30, armor: 6, primarySlot: 'legs',
    letter: 'L', color: 0x5a4428,
    maintenanceStation: 'Workbench', repairMaterial: 'leather-strip', repairCost: 1,
    improveMaterial: 'leather-sheet', improveCost: 2,
  },
  'leather-boots': {
    id: 'leather-boots', name: 'Leather Boots', category: 'Armor', stackable: false,
    weight: 2.0, baseValue: 24, armor: 4, primarySlot: 'feet',
    letter: 'B', color: 0x5a4428,
    maintenanceStation: 'Workbench', repairMaterial: 'leather-strip', repairCost: 1,
    improveMaterial: 'leather-sheet', improveCost: 2,
  },
  'amber-amulet': {
    id: 'amber-amulet', name: 'Amber Amulet', category: 'Jewelry', stackable: false,
    weight: 0.1, baseValue: 25, primarySlot: 'necklace',
    letter: 'N', color: 0xe8c020,
    placeholder: true,
  },

  // ── Materials ───────────────────────────────────────────────────────────────
  'stone':          { id: 'stone',          name: 'Stone',          category: 'Material', stackable: true,  weight: 2.0, baseValue: 2,  letter: 'S', color: 0x606868 },
  'timber':         { id: 'timber',         name: 'Timber',         category: 'Material', stackable: true,  weight: 2.0, baseValue: 2,  letter: 'T', color: 0x6a4020 },
  'herbs':          { id: 'herbs',          name: 'Herbs',          category: 'Material', stackable: true,  weight: 0.1, baseValue: 2,  letter: 'H', color: 0x508a30 },
  'leather-strip':  { id: 'leather-strip',  name: 'Leather Strip',  category: 'Material', stackable: true,  weight: 0.2, baseValue: 2,  letter: 'L', color: 0x8a6030 },
  'leather-sheet':  { id: 'leather-sheet',  name: 'Leather Sheet',  category: 'Material', stackable: true,  weight: 1.0, baseValue: 6,  letter: 'S', color: 0x8a7040 },
  'hide':           { id: 'hide',           name: 'Hide',           category: 'Material', stackable: true,  weight: 2.0, baseValue: 5,  letter: 'H', color: 0xa07850 },
  'iron-ingot':     { id: 'iron-ingot',     name: 'Iron Ingot',     category: 'Material', stackable: true,  weight: 1.0, baseValue: 10, letter: 'I', color: 0x888888 },
  'iron-ore':       { id: 'iron-ore',       name: 'Iron Ore',       category: 'Material', stackable: true,  weight: 2.0, baseValue: 4,  letter: 'O', color: 0x808090 },
  'copper-ore':     { id: 'copper-ore',     name: 'Copper Ore',     category: 'Material', stackable: true,  weight: 2.0, baseValue: 3,  letter: 'C', color: 0xc87040 },
  'tin-ore':        { id: 'tin-ore',        name: 'Tin Ore',        category: 'Material', stackable: true,  weight: 2.0, baseValue: 3,  letter: 'T', color: 0xa0a888 },
  'copper-ingot':   { id: 'copper-ingot',   name: 'Copper Ingot',   category: 'Material', stackable: true,  weight: 1.0, baseValue: 8,  letter: 'C', color: 0xc87040 },
  'tin-ingot':      { id: 'tin-ingot',      name: 'Tin Ingot',      category: 'Material', stackable: true,  weight: 1.0, baseValue: 8,  letter: 'T', color: 0xa0a888 },
  'bronze-ingot':   { id: 'bronze-ingot',   name: 'Bronze Ingot',   category: 'Material', stackable: true,  weight: 1.0, baseValue: 8,  letter: 'B', color: 0xc09050 },

  // ── Tools ────────────────────────────────────────────────────────────────────
  'stone-axe': {
    id: 'stone-axe', name: 'Stone Axe', category: 'Tool', stackable: false,
    weight: 3.0, baseValue: 14, damage: 18, primarySlot: 'rightHand',
    letter: 'A', color: 0x909090,
    maintenanceStation: 'Grindstone', repairMaterial: 'stone', repairCost: 2,
    improveMaterial: 'iron-ingot', improveCost: 1,
    desc: 'A crude axe made from stone and timber. Functional but fragile.',
  },

  // ── Food ────────────────────────────────────────────────────────────────────
  'grain':     { id: 'grain',     name: 'Grain',     category: 'Food', stackable: true, weight: 0.1, baseValue: 1,  letter: 'G', color: 0xd4b060 },
  'berries':   { id: 'berries',   name: 'Berries',   category: 'Food', stackable: true, weight: 0.1, baseValue: 1,  letter: 'B', color: 0x8030a0 },
  'raw-meat':  { id: 'raw-meat',  name: 'Raw Meat',  category: 'Food', stackable: true, weight: 1.0, baseValue: 3,  letter: 'M', color: 0xc84040 },
  'bread':     { id: 'bread',     name: 'Bread',     category: 'Food', stackable: true, weight: 0.3, baseValue: 2,  letter: 'B', color: 0xc88840, placeholder: true },
  'venison':   { id: 'venison',   name: 'Venison',   category: 'Food', stackable: true, weight: 0.8, baseValue: 4,  letter: 'V', color: 0xc84040, placeholder: true },

  // ── Consumables ─────────────────────────────────────────────────────────────
  'herbal-healing-potion': {
    id: 'herbal-healing-potion', name: 'Herbal Healing Potion', category: 'Consumable', stackable: true,
    weight: 0.5, baseValue: 12, letter: 'P', color: 0x3a70c8,
    desc: 'Restores up to 35 HP.',
  },
  'herbal-mana-potion': {
    id: 'herbal-mana-potion', name: 'Herbal Mana Potion', category: 'Consumable', stackable: true,
    weight: 0.5, baseValue: 14, letter: 'M', color: 0x7030b0,
    desc: 'Restores up to 35 Mana.',
  },
};
