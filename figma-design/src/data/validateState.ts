// Development-time integrity validator for Ascension item catalog and player state.
// Call validateGameState() from a debug console or startup check.
// Not imported by production game code.

import { ITEM_DEFS } from './items';
import { PLAYER_EQUIPMENT, PLAYER_STACKS, EQUIPMENT_ASSIGNMENTS } from './inventory';
import { RECIPES } from './recipes';

interface ValidationResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
}

export function validateGameState(): ValidationResult {
  const errors: string[]   = [];
  const warnings: string[] = [];

  // ── Item catalog ──────────────────────────────────────────────────────────
  const seenIds = new Set<string>();
  for (const def of Object.values(ITEM_DEFS)) {
    if (seenIds.has(def.id)) errors.push(`Duplicate item ID: ${def.id}`);
    seenIds.add(def.id);
    if (def.weight <= 0) warnings.push(`${def.id}: weight ${def.weight} — should be > 0`);
    if (def.baseValue < 0) errors.push(`${def.id}: negative baseValue`);
  }

  // ── Recipes ───────────────────────────────────────────────────────────────
  for (const recipe of RECIPES) {
    if (!ITEM_DEFS[recipe.outputItemId]) {
      errors.push(`Recipe "${recipe.id}" output "${recipe.outputItemId}" missing from ITEM_DEFS`);
    }
    for (const ing of recipe.ingredients) {
      if (!ITEM_DEFS[ing.itemId]) {
        errors.push(`Recipe "${recipe.id}" ingredient "${ing.itemId}" missing from ITEM_DEFS`);
      }
      if (ing.quantity <= 0) {
        errors.push(`Recipe "${recipe.id}" ingredient "${ing.itemId}" quantity must be > 0`);
      }
    }
    // Warn if output is equipment but qty > 1 (unusual)
    const outDef = ITEM_DEFS[recipe.outputItemId];
    if (outDef && !outDef.stackable && recipe.outputQty > 1) {
      warnings.push(`Recipe "${recipe.id}" outputs ${recipe.outputQty}x non-stackable item — each will become a separate equipment instance`);
    }
  }

  // ── Stack entries ─────────────────────────────────────────────────────────
  for (const stack of PLAYER_STACKS) {
    const def = ITEM_DEFS[stack.itemId];
    if (!def) {
      errors.push(`Stack entry "${stack.itemId}" missing from ITEM_DEFS`);
    } else if (!def.stackable) {
      errors.push(`Stack entry "${stack.itemId}" references non-stackable item — should be an EquipmentInstance`);
    }
    if (stack.quantity < 0) {
      errors.push(`Stack entry "${stack.itemId}" has negative quantity ${stack.quantity}`);
    }
  }

  // ── Equipment instances ───────────────────────────────────────────────────
  const seenUids = new Set<string>();
  const validQualities = new Set(['Basic','Fine','Superior','Exquisite','Masterwork','Epic','Legendary']);
  for (const eq of PLAYER_EQUIPMENT) {
    if (seenUids.has(eq.uid)) {
      errors.push(`Duplicate equipment UID: ${eq.uid}`);
    }
    seenUids.add(eq.uid);

    const def = ITEM_DEFS[eq.itemId];
    if (!def) {
      errors.push(`Equipment ${eq.uid}: item "${eq.itemId}" missing from ITEM_DEFS`);
    } else if (def.stackable) {
      errors.push(`Equipment ${eq.uid}: item "${eq.itemId}" is stackable — should be in PLAYER_STACKS`);
    }
    if (!validQualities.has(eq.quality)) {
      errors.push(`Equipment ${eq.uid}: invalid quality "${eq.quality}"`);
    }
    if (eq.condition < 0 || eq.condition > 100) {
      errors.push(`Equipment ${eq.uid}: condition ${eq.condition} out of range [0, 100]`);
    }
  }

  // ── Equipment assignments ─────────────────────────────────────────────────
  const assignedUids = new Map<string, string[]>();
  for (const [slot, uid] of Object.entries(EQUIPMENT_ASSIGNMENTS)) {
    if (!uid) continue;
    if (!seenUids.has(uid)) {
      errors.push(`Assignment slot "${slot}" references unknown UID "${uid}"`);
      continue;
    }
    const list = assignedUids.get(uid) ?? [];
    list.push(slot);
    assignedUids.set(uid, list);

    const eq  = PLAYER_EQUIPMENT.find(e => e.uid === uid);
    const def = eq ? ITEM_DEFS[eq.itemId] : undefined;
    if (def?.primarySlot && def.primarySlot !== slot) {
      warnings.push(`Assignment: "${def.name}" (primarySlot: ${def.primarySlot}) assigned to slot "${slot}"`);
    }
  }
  // Same UID in multiple slots
  for (const [uid, slots] of assignedUids.entries()) {
    if (slots.length > 1) {
      errors.push(`UID "${uid}" assigned to multiple slots: ${slots.join(', ')}`);
    }
  }

  // ── Duplicate stack entries ───────────────────────────────────────────────
  const seenStackIds = new Set<string>();
  for (const stack of PLAYER_STACKS) {
    if (seenStackIds.has(stack.itemId)) {
      warnings.push(`Duplicate stack entry for itemId "${stack.itemId}" — should be consolidated`);
    }
    seenStackIds.add(stack.itemId);
  }

  const ok = errors.length === 0;
  if (ok && warnings.length === 0) {
    console.log('[Ascension] State validation passed — no issues.');
  } else {
    if (errors.length > 0) {
      console.error('[Ascension] State validation ERRORS:', errors);
    }
    if (warnings.length > 0) {
      console.warn('[Ascension] State validation warnings:', warnings);
    }
  }
  return { ok, errors, warnings };
}
