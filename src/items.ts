// Mechanics adapted from figma-design; docs/item-catalog.md owns balance.
export const RESOURCES = [
  'wood',
  'stone',
  'grain',
  'berries',
  'herbs',
  'copper',
  'meat',
  'hide',
  'leatherSheet',
  'leatherStrip',
  'copperIngot',
  'coin',
  'tin',
  'iron',
  'tinIngot',
  'bronzeIngot',
  'ironIngot',
  'buildingFittings',
  'healingPotion',
  'manaPotion',
] as const;
export type Resource = (typeof RESOURCES)[number];
export const QUALITY = [
  'Basic',
  'Fine',
  'Superior',
  'Exquisite',
  'Masterwork',
  'Epic',
  'Legendary',
] as const;
export type Quality = (typeof QUALITY)[number];
export const SLOTS = [
  'head',
  'chest',
  'hands',
  'legs',
  'feet',
  'rightHand',
  'leftHand',
  'necklace',
  'ring1',
  'ring2',
] as const;
export type Slot = (typeof SLOTS)[number];
export type Station =
  | 'hand'
  | 'forge'
  | 'tanningRack'
  | 'smelter'
  | 'workbench'
  | 'grindstone';
export interface ItemDefinition {
  id: string;
  name: string;
  category: string;
  weight: number;
  baseValue: number;
  stackable: boolean;
  primarySlot?: Slot;
  damage?: number;
  armor?: number;
  maintenanceStation?: Station;
  maintenanceMaterial?: Resource;
  gathering?: 'mining' | 'woodcutting';
}
export const ITEM_DEFS = {
  wood: {
    id: 'wood',
    name: 'Timber',
    category: 'material',
    weight: 2,
    baseValue: 2,
    stackable: true,
  },
  stone: {
    id: 'stone',
    name: 'Stone',
    category: 'material',
    weight: 2,
    baseValue: 2,
    stackable: true,
  },
  grain: {
    id: 'grain',
    name: 'Grain',
    category: 'food',
    weight: 0.1,
    baseValue: 1,
    stackable: true,
  },
  berries: {
    id: 'berries',
    name: 'Berries',
    category: 'food',
    weight: 0.1,
    baseValue: 1,
    stackable: true,
  },
  herbs: {
    id: 'herbs',
    name: 'Herbs',
    category: 'material',
    weight: 0.1,
    baseValue: 2,
    stackable: true,
  },
  copper: {
    id: 'copper',
    name: 'Copper ore',
    category: 'material',
    weight: 2,
    baseValue: 3,
    stackable: true,
  },
  tin: {
    id: 'tin',
    name: 'Tin ore',
    category: 'material',
    weight: 2,
    baseValue: 3,
    stackable: true,
  },
  iron: {
    id: 'iron',
    name: 'Iron ore',
    category: 'material',
    weight: 2,
    baseValue: 4,
    stackable: true,
  },
  meat: {
    id: 'meat',
    name: 'Raw meat',
    category: 'food',
    weight: 1,
    baseValue: 3,
    stackable: true,
  },
  hide: {
    id: 'hide',
    name: 'Hide',
    category: 'material',
    weight: 2,
    baseValue: 5,
    stackable: true,
  },
  leatherSheet: {
    id: 'leatherSheet',
    name: 'Leather sheets',
    category: 'material',
    weight: 1,
    baseValue: 6,
    stackable: true,
  },
  leatherStrip: {
    id: 'leatherStrip',
    name: 'Leather strips',
    category: 'material',
    weight: 0.2,
    baseValue: 2,
    stackable: true,
  },
  copperIngot: {
    id: 'copperIngot',
    name: 'Copper ingots',
    category: 'material',
    weight: 1,
    baseValue: 8,
    stackable: true,
  },
  tinIngot: {
    id: 'tinIngot',
    name: 'Tin ingots',
    category: 'material',
    weight: 1,
    baseValue: 8,
    stackable: true,
  },
  bronzeIngot: {
    id: 'bronzeIngot',
    name: 'Bronze ingots',
    category: 'material',
    weight: 1,
    baseValue: 8,
    stackable: true,
  },
  ironIngot: {
    id: 'ironIngot',
    name: 'Iron ingots',
    category: 'material',
    weight: 1,
    baseValue: 10,
    stackable: true,
  },
  coin: {
    id: 'coin',
    name: 'Coin',
    category: 'material',
    weight: 0,
    baseValue: 1,
    stackable: true,
  },
  healingPotion: {
    id: 'healingPotion',
    name: 'Herbal healing potion',
    category: 'potion',
    weight: 0.5,
    baseValue: 12,
    stackable: true,
  },
  manaPotion: {
    id: 'manaPotion',
    name: 'Herbal mana potion',
    category: 'potion',
    weight: 0.5,
    baseValue: 14,
    stackable: true,
  },
  'rough-stone': {
    id: 'rough-stone',
    name: 'Rough stone',
    category: 'weapon',
    weight: 1,
    baseValue: 1,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 10,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'stone',
  },
  'woven-shield': {
    id: 'woven-shield',
    name: 'Woven shield',
    category: 'armor',
    weight: 3,
    baseValue: 5,
    stackable: false,
    primarySlot: 'leftHand',
    armor: 4,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'leatherSheet',
  },
  'wooden-club': {
    id: 'wooden-club',
    name: 'Wooden club',
    category: 'weapon',
    weight: 2.5,
    baseValue: 6,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 12,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'wood',
  },
  'stone-knife': {
    id: 'stone-knife',
    name: 'Stone knife',
    category: 'weapon',
    weight: 1,
    baseValue: 8,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 11,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'stone',
  },
  'stone-axe': {
    id: 'stone-axe',
    name: 'Stone axe',
    category: 'tool',
    weight: 3,
    baseValue: 14,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 18,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'stone',
    gathering: 'woodcutting',
  },
  'stone-pickaxe': {
    id: 'stone-pickaxe',
    name: 'Stone pickaxe',
    category: 'tool',
    weight: 4,
    baseValue: 18,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 14,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'stone',
    gathering: 'mining',
  },
  'stone-spear': {
    id: 'stone-spear',
    name: 'Stone spear',
    category: 'weapon',
    weight: 4,
    baseValue: 16,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 16,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'stone',
  },
  'hide-covered-shield': {
    id: 'hide-covered-shield',
    name: 'Hide-covered shield',
    category: 'armor',
    weight: 5,
    baseValue: 22,
    stackable: false,
    primarySlot: 'leftHand',
    armor: 10,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'leatherSheet',
  },
  'leather-helmet': {
    id: 'leather-helmet',
    name: 'Leather helmet',
    category: 'armor',
    weight: 1.5,
    baseValue: 21,
    stackable: false,
    primarySlot: 'head',
    armor: 4,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'leatherSheet',
  },
  'leather-armor': {
    id: 'leather-armor',
    name: 'Leather armor',
    category: 'armor',
    weight: 5,
    baseValue: 42,
    stackable: false,
    primarySlot: 'chest',
    armor: 10,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'leatherSheet',
  },
  'leather-gloves': {
    id: 'leather-gloves',
    name: 'Leather gloves',
    category: 'armor',
    weight: 1,
    baseValue: 18,
    stackable: false,
    primarySlot: 'hands',
    armor: 3,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'leatherSheet',
  },
  'leather-leggings': {
    id: 'leather-leggings',
    name: 'Leather leggings',
    category: 'armor',
    weight: 3,
    baseValue: 30,
    stackable: false,
    primarySlot: 'legs',
    armor: 6,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'leatherSheet',
  },
  'leather-boots': {
    id: 'leather-boots',
    name: 'Leather boots',
    category: 'armor',
    weight: 2,
    baseValue: 24,
    stackable: false,
    primarySlot: 'feet',
    armor: 4,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'leatherSheet',
  },
  'bronze-knife': {
    id: 'bronze-knife',
    name: 'Bronze knife',
    category: 'weapon',
    weight: 1,
    baseValue: 40,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 16,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'bronzeIngot',
  },
  'bronze-axe': {
    id: 'bronze-axe',
    name: 'Bronze axe',
    category: 'tool',
    weight: 2.5,
    baseValue: 58,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 23,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'bronzeIngot',
    gathering: 'woodcutting',
  },
  'bronze-pickaxe': {
    id: 'bronze-pickaxe',
    name: 'Bronze pickaxe',
    category: 'tool',
    weight: 3.5,
    baseValue: 48,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 19,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'bronzeIngot',
    gathering: 'mining',
  },
  'bronze-sword': {
    id: 'bronze-sword',
    name: 'Bronze sword',
    category: 'weapon',
    weight: 3,
    baseValue: 63,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 25,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'bronzeIngot',
  },
  'bronze-spear': {
    id: 'bronze-spear',
    name: 'Bronze spear',
    category: 'weapon',
    weight: 3.5,
    baseValue: 58,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 23,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'bronzeIngot',
  },
  'bronze-helmet': {
    id: 'bronze-helmet',
    name: 'Bronze helmet',
    category: 'armor',
    weight: 3,
    baseValue: 56,
    stackable: false,
    primarySlot: 'head',
    armor: 8,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'bronzeIngot',
  },
  'bronze-cuirass': {
    id: 'bronze-cuirass',
    name: 'Bronze cuirass',
    category: 'armor',
    weight: 10,
    baseValue: 80,
    stackable: false,
    primarySlot: 'chest',
    armor: 20,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'bronzeIngot',
  },
  'bronze-gauntlets': {
    id: 'bronze-gauntlets',
    name: 'Bronze gauntlets',
    category: 'armor',
    weight: 2,
    baseValue: 52,
    stackable: false,
    primarySlot: 'hands',
    armor: 6,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'bronzeIngot',
  },
  'bronze-greaves': {
    id: 'bronze-greaves',
    name: 'Bronze greaves',
    category: 'armor',
    weight: 6,
    baseValue: 64,
    stackable: false,
    primarySlot: 'legs',
    armor: 12,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'bronzeIngot',
  },
  'bronze-boots': {
    id: 'bronze-boots',
    name: 'Bronze boots',
    category: 'armor',
    weight: 4,
    baseValue: 56,
    stackable: false,
    primarySlot: 'feet',
    armor: 8,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'bronzeIngot',
  },
  'bronze-shield': {
    id: 'bronze-shield',
    name: 'Bronze shield',
    category: 'armor',
    weight: 7,
    baseValue: 50,
    stackable: false,
    primarySlot: 'leftHand',
    armor: 20,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'bronzeIngot',
  },
  'bronze-ring': {
    id: 'bronze-ring',
    name: 'Bronze ring',
    category: 'jewelry',
    weight: 0.1,
    baseValue: 25,
    stackable: false,
    primarySlot: 'ring1',
  },
  'bronze-necklace': {
    id: 'bronze-necklace',
    name: 'Bronze necklace',
    category: 'jewelry',
    weight: 0.1,
    baseValue: 25,
    stackable: false,
    primarySlot: 'necklace',
  },
  'iron-knife': {
    id: 'iron-knife',
    name: 'Iron knife',
    category: 'weapon',
    weight: 1,
    baseValue: 40,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 21,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'ironIngot',
  },
  'iron-axe': {
    id: 'iron-axe',
    name: 'Iron axe',
    category: 'tool',
    weight: 2.5,
    baseValue: 58,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 28,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'ironIngot',
    gathering: 'woodcutting',
  },
  'iron-pickaxe': {
    id: 'iron-pickaxe',
    name: 'Iron pickaxe',
    category: 'tool',
    weight: 3.5,
    baseValue: 48,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 24,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'ironIngot',
    gathering: 'mining',
  },
  'iron-sword': {
    id: 'iron-sword',
    name: 'Iron sword',
    category: 'weapon',
    weight: 3,
    baseValue: 63,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 30,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'ironIngot',
  },
  'iron-spear': {
    id: 'iron-spear',
    name: 'Iron spear',
    category: 'weapon',
    weight: 3.5,
    baseValue: 58,
    stackable: false,
    primarySlot: 'rightHand',
    damage: 28,
    maintenanceStation: 'grindstone',
    maintenanceMaterial: 'ironIngot',
  },
  'iron-helmet': {
    id: 'iron-helmet',
    name: 'Iron helmet',
    category: 'armor',
    weight: 3,
    baseValue: 56,
    stackable: false,
    primarySlot: 'head',
    armor: 13,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'ironIngot',
  },
  'iron-cuirass': {
    id: 'iron-cuirass',
    name: 'Iron cuirass',
    category: 'armor',
    weight: 10,
    baseValue: 80,
    stackable: false,
    primarySlot: 'chest',
    armor: 25,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'ironIngot',
  },
  'iron-gauntlets': {
    id: 'iron-gauntlets',
    name: 'Iron gauntlets',
    category: 'armor',
    weight: 2,
    baseValue: 52,
    stackable: false,
    primarySlot: 'hands',
    armor: 11,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'ironIngot',
  },
  'iron-greaves': {
    id: 'iron-greaves',
    name: 'Iron greaves',
    category: 'armor',
    weight: 6,
    baseValue: 64,
    stackable: false,
    primarySlot: 'legs',
    armor: 17,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'ironIngot',
  },
  'iron-boots': {
    id: 'iron-boots',
    name: 'Iron boots',
    category: 'armor',
    weight: 4,
    baseValue: 56,
    stackable: false,
    primarySlot: 'feet',
    armor: 13,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'ironIngot',
  },
  'iron-shield': {
    id: 'iron-shield',
    name: 'Iron shield',
    category: 'armor',
    weight: 7,
    baseValue: 50,
    stackable: false,
    primarySlot: 'leftHand',
    armor: 25,
    maintenanceStation: 'workbench',
    maintenanceMaterial: 'ironIngot',
  },
  'iron-ring': {
    id: 'iron-ring',
    name: 'Iron ring',
    category: 'jewelry',
    weight: 0.1,
    baseValue: 25,
    stackable: false,
    primarySlot: 'ring1',
  },
  'iron-necklace': {
    id: 'iron-necklace',
    name: 'Iron necklace',
    category: 'jewelry',
    weight: 0.1,
    baseValue: 25,
    stackable: false,
    primarySlot: 'necklace',
  },
  buildingFittings: {
    id: 'buildingFittings',
    name: 'Building fittings',
    category: 'material',
    weight: 0.5,
    baseValue: 5,
    stackable: true,
  },
} satisfies Record<string, ItemDefinition>;
export type ItemId = keyof typeof ITEM_DEFS;
export function itemDefinition(id: string): ItemDefinition | undefined {
  return Object.hasOwn(ITEM_DEFS, id)
    ? (ITEM_DEFS as Record<string, ItemDefinition>)[id]
    : undefined;
}
export interface Recipe {
  id: string;
  outputItemId: ItemId;
  outputQty: number;
  station: Station;
  ingredients: { itemId: Resource; quantity: number }[];
}
export const RECIPES: readonly Recipe[] = [
  {
    id: 'wooden-club',
    outputItemId: 'wooden-club',
    outputQty: 1,
    station: 'hand',
    ingredients: [
      {
        itemId: 'wood',
        quantity: 2,
      },
    ],
  },
  {
    id: 'stone-knife',
    outputItemId: 'stone-knife',
    outputQty: 1,
    station: 'hand',
    ingredients: [
      {
        itemId: 'stone',
        quantity: 1,
      },
      {
        itemId: 'wood',
        quantity: 1,
      },
    ],
  },
  {
    id: 'stone-axe',
    outputItemId: 'stone-axe',
    outputQty: 1,
    station: 'hand',
    ingredients: [
      {
        itemId: 'stone',
        quantity: 2,
      },
      {
        itemId: 'wood',
        quantity: 1,
      },
      {
        itemId: 'leatherStrip',
        quantity: 1,
      },
    ],
  },
  {
    id: 'stone-pickaxe',
    outputItemId: 'stone-pickaxe',
    outputQty: 1,
    station: 'hand',
    ingredients: [
      {
        itemId: 'stone',
        quantity: 3,
      },
      {
        itemId: 'wood',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
    ],
  },
  {
    id: 'stone-spear',
    outputItemId: 'stone-spear',
    outputQty: 1,
    station: 'hand',
    ingredients: [
      {
        itemId: 'stone',
        quantity: 1,
      },
      {
        itemId: 'wood',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 1,
      },
    ],
  },
  {
    id: 'hide-covered-shield',
    outputItemId: 'hide-covered-shield',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'wood',
        quantity: 2,
      },
      {
        itemId: 'leatherSheet',
        quantity: 1,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
    ],
  },
  {
    id: 'leather-helmet',
    outputItemId: 'leather-helmet',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'leatherSheet',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 1,
      },
    ],
  },
  {
    id: 'leather-armor',
    outputItemId: 'leather-armor',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'leatherSheet',
        quantity: 4,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
    ],
  },
  {
    id: 'leather-gloves',
    outputItemId: 'leather-gloves',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'leatherSheet',
        quantity: 1,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
    ],
  },
  {
    id: 'leather-leggings',
    outputItemId: 'leather-leggings',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'leatherSheet',
        quantity: 3,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
    ],
  },
  {
    id: 'leather-boots',
    outputItemId: 'leather-boots',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'leatherSheet',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
    ],
  },
  {
    id: 'hideSheet',
    outputItemId: 'leatherSheet',
    outputQty: 1,
    station: 'tanningRack',
    ingredients: [
      {
        itemId: 'hide',
        quantity: 1,
      },
    ],
  },
  {
    id: 'hideStrips',
    outputItemId: 'leatherStrip',
    outputQty: 4,
    station: 'tanningRack',
    ingredients: [
      {
        itemId: 'hide',
        quantity: 1,
      },
    ],
  },
  {
    id: 'sheetStrips',
    outputItemId: 'leatherStrip',
    outputQty: 4,
    station: 'tanningRack',
    ingredients: [
      {
        itemId: 'leatherSheet',
        quantity: 1,
      },
    ],
  },
  {
    id: 'smeltCopper',
    outputItemId: 'copperIngot',
    outputQty: 1,
    station: 'smelter',
    ingredients: [
      {
        itemId: 'copper',
        quantity: 2,
      },
    ],
  },
  {
    id: 'smeltTin',
    outputItemId: 'tinIngot',
    outputQty: 1,
    station: 'smelter',
    ingredients: [
      {
        itemId: 'tin',
        quantity: 2,
      },
    ],
  },
  {
    id: 'alloyBronze',
    outputItemId: 'bronzeIngot',
    outputQty: 4,
    station: 'smelter',
    ingredients: [
      {
        itemId: 'copperIngot',
        quantity: 3,
      },
      {
        itemId: 'tinIngot',
        quantity: 1,
      },
    ],
  },
  {
    id: 'smeltIron',
    outputItemId: 'ironIngot',
    outputQty: 1,
    station: 'smelter',
    ingredients: [
      {
        itemId: 'iron',
        quantity: 2,
      },
    ],
  },
  {
    id: 'bronze-knife',
    outputItemId: 'bronze-knife',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'bronzeIngot',
        quantity: 1,
      },
      {
        itemId: 'leatherStrip',
        quantity: 1,
      },
    ],
  },
  {
    id: 'bronze-axe',
    outputItemId: 'bronze-axe',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'bronzeIngot',
        quantity: 2,
      },
      {
        itemId: 'wood',
        quantity: 1,
      },
      {
        itemId: 'leatherStrip',
        quantity: 1,
      },
    ],
  },
  {
    id: 'bronze-pickaxe',
    outputItemId: 'bronze-pickaxe',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'bronzeIngot',
        quantity: 3,
      },
      {
        itemId: 'wood',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
    ],
  },
  {
    id: 'bronze-sword',
    outputItemId: 'bronze-sword',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'bronzeIngot',
        quantity: 3,
      },
      {
        itemId: 'leatherStrip',
        quantity: 1,
      },
    ],
  },
  {
    id: 'bronze-spear',
    outputItemId: 'bronze-spear',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'bronzeIngot',
        quantity: 1,
      },
      {
        itemId: 'wood',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 1,
      },
    ],
  },
  {
    id: 'bronze-helmet',
    outputItemId: 'bronze-helmet',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'bronzeIngot',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 1,
      },
    ],
  },
  {
    id: 'bronze-cuirass',
    outputItemId: 'bronze-cuirass',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'bronzeIngot',
        quantity: 5,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
      {
        itemId: 'leatherSheet',
        quantity: 1,
      },
    ],
  },
  {
    id: 'bronze-gauntlets',
    outputItemId: 'bronze-gauntlets',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'bronzeIngot',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
      {
        itemId: 'leatherSheet',
        quantity: 1,
      },
    ],
  },
  {
    id: 'bronze-greaves',
    outputItemId: 'bronze-greaves',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'bronzeIngot',
        quantity: 3,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
      {
        itemId: 'leatherSheet',
        quantity: 1,
      },
    ],
  },
  {
    id: 'bronze-boots',
    outputItemId: 'bronze-boots',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'bronzeIngot',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
      {
        itemId: 'leatherSheet',
        quantity: 1,
      },
    ],
  },
  {
    id: 'bronze-shield',
    outputItemId: 'bronze-shield',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'bronzeIngot',
        quantity: 2,
      },
      {
        itemId: 'wood',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
    ],
  },
  {
    id: 'bronze-ring',
    outputItemId: 'bronze-ring',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'bronzeIngot',
        quantity: 1,
      },
    ],
  },
  {
    id: 'bronze-necklace',
    outputItemId: 'bronze-necklace',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'bronzeIngot',
        quantity: 1,
      },
    ],
  },
  {
    id: 'iron-knife',
    outputItemId: 'iron-knife',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'ironIngot',
        quantity: 1,
      },
      {
        itemId: 'leatherStrip',
        quantity: 1,
      },
    ],
  },
  {
    id: 'iron-axe',
    outputItemId: 'iron-axe',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'ironIngot',
        quantity: 2,
      },
      {
        itemId: 'wood',
        quantity: 1,
      },
      {
        itemId: 'leatherStrip',
        quantity: 1,
      },
    ],
  },
  {
    id: 'iron-pickaxe',
    outputItemId: 'iron-pickaxe',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'ironIngot',
        quantity: 3,
      },
      {
        itemId: 'wood',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
    ],
  },
  {
    id: 'iron-sword',
    outputItemId: 'iron-sword',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'ironIngot',
        quantity: 3,
      },
      {
        itemId: 'leatherStrip',
        quantity: 1,
      },
    ],
  },
  {
    id: 'iron-spear',
    outputItemId: 'iron-spear',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'ironIngot',
        quantity: 1,
      },
      {
        itemId: 'wood',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 1,
      },
    ],
  },
  {
    id: 'iron-helmet',
    outputItemId: 'iron-helmet',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'ironIngot',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 1,
      },
    ],
  },
  {
    id: 'iron-cuirass',
    outputItemId: 'iron-cuirass',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'ironIngot',
        quantity: 5,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
      {
        itemId: 'leatherSheet',
        quantity: 1,
      },
    ],
  },
  {
    id: 'iron-gauntlets',
    outputItemId: 'iron-gauntlets',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'ironIngot',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
      {
        itemId: 'leatherSheet',
        quantity: 1,
      },
    ],
  },
  {
    id: 'iron-greaves',
    outputItemId: 'iron-greaves',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'ironIngot',
        quantity: 3,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
      {
        itemId: 'leatherSheet',
        quantity: 1,
      },
    ],
  },
  {
    id: 'iron-boots',
    outputItemId: 'iron-boots',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'ironIngot',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
      {
        itemId: 'leatherSheet',
        quantity: 1,
      },
    ],
  },
  {
    id: 'iron-shield',
    outputItemId: 'iron-shield',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'ironIngot',
        quantity: 2,
      },
      {
        itemId: 'wood',
        quantity: 2,
      },
      {
        itemId: 'leatherStrip',
        quantity: 2,
      },
    ],
  },
  {
    id: 'iron-ring',
    outputItemId: 'iron-ring',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'ironIngot',
        quantity: 1,
      },
    ],
  },
  {
    id: 'iron-necklace',
    outputItemId: 'iron-necklace',
    outputQty: 1,
    station: 'forge',
    ingredients: [
      {
        itemId: 'ironIngot',
        quantity: 1,
      },
    ],
  },
  {
    id: 'buildingFittings',
    outputItemId: 'buildingFittings',
    outputQty: 4,
    station: 'forge',
    ingredients: [
      {
        itemId: 'bronzeIngot',
        quantity: 1,
      },
    ],
  },
];
