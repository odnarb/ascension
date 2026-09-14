// Ascension crafting recipe definitions.
// Recipes define requirements only — no player-owned quantities.
// Call getOwnedQuantity() from src/data/inventory.ts to derive availability at display time.

import { getOwnedQuantity } from './inventory';
import type { ItemId } from './items';

// Workbench and Grindstone are maintenance stations owned by Repair & Improve, not Crafting.
export const STATIONS = [
  'All', 'Hand Crafting', 'Forge', 'Tanning Rack', 'Smelter',
] as const;
export type Station = typeof STATIONS[number];

export interface RecipeIngredient {
  itemId:   ItemId;
  quantity: number;
}

export interface RecipeDefinition {
  id:          string;
  name:        string;
  outputItemId: ItemId;
  outputQty:   number;
  station:     Station;
  desc:        string;
}

export const RECIPES: (RecipeDefinition & { ingredients: RecipeIngredient[] })[] = [
  // ── Hand Crafting ───────────────────────────────────────────────────────────
  {
    id: 'stone-axe', name: 'Stone Axe', outputItemId: 'stone-axe', outputQty: 1,
    station: 'Hand Crafting', desc: 'A crude but effective axe crafted by hand.',
    ingredients: [
      { itemId: 'stone',        quantity: 2 },
      { itemId: 'timber',       quantity: 1 },
      { itemId: 'leather-strip',quantity: 1 },
    ],
  },

  // ── Forge ────────────────────────────────────────────────────────────────────
  {
    id: 'iron-axe', name: 'Iron Axe', outputItemId: 'iron-axe', outputQty: 1,
    station: 'Forge', desc: 'A reliable iron axe forged at the anvil.',
    ingredients: [
      { itemId: 'iron-ingot',   quantity: 2 },
      { itemId: 'timber',       quantity: 1 },
      { itemId: 'leather-strip',quantity: 1 },
    ],
  },

  // ── Tanning Rack ─────────────────────────────────────────────────────────────
  {
    id: 'leather-sheet-from-hide', name: 'Leather Sheet', outputItemId: 'leather-sheet', outputQty: 1,
    station: 'Tanning Rack', desc: 'Process one hide into a leather sheet.',
    ingredients: [{ itemId: 'hide', quantity: 1 }],
  },
  {
    id: 'leather-strips-from-hide', name: 'Leather Strips (from Hide)', outputItemId: 'leather-strip', outputQty: 4,
    station: 'Tanning Rack', desc: 'Process one hide directly into four leather strips.',
    ingredients: [{ itemId: 'hide', quantity: 1 }],
  },
  {
    id: 'leather-strips-from-sheet', name: 'Leather Strips (from Sheet)', outputItemId: 'leather-strip', outputQty: 4,
    station: 'Tanning Rack', desc: 'Cut one leather sheet into four leather strips.',
    ingredients: [{ itemId: 'leather-sheet', quantity: 1 }],
  },

  // ── Smelter ──────────────────────────────────────────────────────────────────
  {
    id: 'copper-ingot', name: 'Copper Ingot', outputItemId: 'copper-ingot', outputQty: 1,
    station: 'Smelter', desc: 'Smelt two copper ore into one copper ingot.',
    ingredients: [{ itemId: 'copper-ore', quantity: 2 }],
  },
  {
    id: 'tin-ingot', name: 'Tin Ingot', outputItemId: 'tin-ingot', outputQty: 1,
    station: 'Smelter', desc: 'Smelt two tin ore into one tin ingot.',
    ingredients: [{ itemId: 'tin-ore', quantity: 2 }],
  },
  {
    id: 'bronze-ingots', name: 'Bronze Ingots', outputItemId: 'bronze-ingot', outputQty: 4,
    station: 'Smelter', desc: 'Alloy copper and tin into four bronze ingots.',
    ingredients: [
      { itemId: 'copper-ingot', quantity: 3 },
      { itemId: 'tin-ingot',    quantity: 1 },
    ],
  },
  {
    id: 'iron-ingot', name: 'Iron Ingot', outputItemId: 'iron-ingot', outputQty: 1,
    station: 'Smelter', desc: 'Smelt two iron ore into one iron ingot.',
    ingredients: [{ itemId: 'iron-ore', quantity: 2 }],
  },
];

export function filterByStation(station: Station) {
  if (station === 'All') return RECIPES;
  return RECIPES.filter(r => r.station === station);
}

// Derive recipe availability from current inventory — call at display time, never store.
export function canCraftRecipe(recipe: { ingredients: RecipeIngredient[] }): boolean {
  return recipe.ingredients.every(ing => getOwnedQuantity(ing.itemId) >= ing.quantity);
}
