import { AUREN_SITE } from './encounters';
import { distance, type Point } from './world';

export type MasterySkill =
  | 'combat'
  | 'magic'
  | 'gathering'
  | 'trade'
  | 'building'
  | 'crafting';
export type EffectKey =
  | 'hp'
  | 'mana'
  | 'physicalCost'
  | 'physicalRecoveryReduction'
  | 'guardImpactReduction'
  | 'spellCost'
  | 'wardDuration'
  | 'rimeDuration'
  | 'forestYield'
  | 'mineralYield'
  | 'gatherDurationReduction'
  | 'carry'
  | 'buyDiscount'
  | 'saleBonus'
  | 'bundleBonus'
  | 'harvestBonus'
  | 'foodBonus'
  | 'harvestCooldownReduction'
  | 'buildingUpkeepDiscount'
  | 'weaponWearReduction'
  | 'armorWearReduction'
  | 'toolWearReduction'
  | 'equipmentUpkeepDiscount';
type PerkDefinition = {
  id: string;
  name: string;
  skill: MasterySkill;
  threshold: 20 | 60;
  description: string;
  effects: Partial<Record<EffectKey, number>>;
};

// Fractions are reductions from the base factor; flat bonuses retain their
// documented units. Catalog stats and XP requirements are unchanged.
export const PERKS = [
  {
    id: 'steadfast',
    name: 'Steadfast',
    skill: 'combat',
    threshold: 20,
    description: '+15 maximum HP.',
    effects: { hp: 15 },
  },
  {
    id: 'measured-strikes',
    name: 'Measured strikes',
    skill: 'combat',
    threshold: 20,
    description: 'Physical attacks cost 2 less stamina.',
    effects: { physicalCost: 2 },
  },
  {
    id: 'bulwark',
    name: 'Bulwark',
    skill: 'combat',
    threshold: 60,
    description: 'Guard impact cost is 25% lower.',
    effects: { guardImpactReduction: 0.25 },
  },
  {
    id: 'duelist',
    name: 'Duelist',
    skill: 'combat',
    threshold: 60,
    description: 'Physical attack recovery is 15% shorter.',
    effects: { physicalRecoveryReduction: 0.15 },
  },
  {
    id: 'deep-well',
    name: 'Deep well',
    skill: 'magic',
    threshold: 20,
    description: '+15 maximum mana.',
    effects: { mana: 15 },
  },
  {
    id: 'conservation',
    name: 'Conservation',
    skill: 'magic',
    threshold: 20,
    description: 'Spells cost 2 less mana.',
    effects: { spellCost: 2 },
  },
  {
    id: 'lasting-ward',
    name: 'Lasting ward',
    skill: 'magic',
    threshold: 60,
    description: 'Ward lasts 2 seconds longer.',
    effects: { wardDuration: 2 },
  },
  {
    id: 'winter-grip',
    name: 'Winter grip',
    skill: 'magic',
    threshold: 60,
    description: "Rime's movement slow lasts 3 seconds longer.",
    effects: { rimeDuration: 3 },
  },
  {
    id: 'forest-lore',
    name: 'Forest lore',
    skill: 'gathering',
    threshold: 20,
    description: '+1 timber, herbs or berries per gathering action.',
    effects: { forestYield: 1 },
  },
  {
    id: 'quarry-lore',
    name: 'Quarry lore',
    skill: 'gathering',
    threshold: 20,
    description: '+1 stone or ore per gathering action.',
    effects: { mineralYield: 1 },
  },
  {
    id: 'trailwise',
    name: 'Trailwise',
    skill: 'gathering',
    threshold: 60,
    description: 'Gathering takes 20% less active time.',
    effects: { gatherDurationReduction: 0.2 },
  },
  {
    id: 'burden-bearer',
    name: 'Burden bearer',
    skill: 'gathering',
    threshold: 60,
    description: '+25 lb carrying capacity.',
    effects: { carry: 25 },
  },
  {
    id: 'keen-buyer',
    name: 'Keen buyer',
    skill: 'trade',
    threshold: 20,
    description: 'Equipment purchase margin falls from 125% to 115%.',
    effects: { buyDiscount: 0.1 },
  },
  {
    id: 'fair-seller',
    name: 'Fair seller',
    skill: 'trade',
    threshold: 20,
    description: 'Equipment sale factor gains 10 percentage points.',
    effects: { saleBonus: 0.1 },
  },
  {
    id: 'village-partner',
    name: 'Village partner',
    skill: 'trade',
    threshold: 60,
    description: '+1 coin per resource-bundle sale.',
    effects: { bundleBonus: 1 },
  },
  {
    id: 'traveling-merchant',
    name: 'Traveling merchant',
    skill: 'trade',
    threshold: 60,
    description: '+25 lb carrying capacity.',
    effects: { carry: 25 },
  },
  {
    id: 'cultivator',
    name: 'Cultivator',
    skill: 'building',
    threshold: 20,
    description: '+2 grain per field harvest.',
    effects: { harvestBonus: 2 },
  },
  {
    id: 'hearthkeeper',
    name: 'Hearthkeeper',
    skill: 'building',
    threshold: 20,
    description: 'Food restores up to 5 additional stamina.',
    effects: { foodBonus: 5 },
  },
  {
    id: 'crop-rotation',
    name: 'Crop rotation',
    skill: 'building',
    threshold: 60,
    description: 'Field regrowth takes 20 active seconds instead of 25.',
    effects: { harvestCooldownReduction: 5 },
  },
  {
    id: 'steward',
    name: 'Steward',
    skill: 'building',
    threshold: 60,
    description:
      'Building upkeep costs one fewer coin per structure, minimum one.',
    effects: { buildingUpkeepDiscount: 1 },
  },
  {
    id: 'tempered-edge',
    name: 'Tempered edge',
    skill: 'crafting',
    threshold: 20,
    description: 'Physical weapon wear is 25% lower.',
    effects: { weaponWearReduction: 0.25 },
  },
  {
    id: 'fitted-armor',
    name: 'Fitted armor',
    skill: 'crafting',
    threshold: 20,
    description: 'Body-armor and successful shield-block wear are 50% lower.',
    effects: { armorWearReduction: 0.5 },
  },
  {
    id: 'seasoned-tools',
    name: 'Seasoned tools',
    skill: 'crafting',
    threshold: 60,
    description: 'Gathering-tool wear is 50% lower.',
    effects: { toolWearReduction: 0.5 },
  },
  {
    id: 'heirloom-care',
    name: 'Heirloom care',
    skill: 'crafting',
    threshold: 60,
    description:
      'Equipment upkeep costs one fewer coin per piece, minimum one.',
    effects: { equipmentUpkeepDiscount: 1 },
  },
] as const satisfies readonly PerkDefinition[];

export type PerkId = (typeof PERKS)[number]['id'];
export type MasteryState = { selected: PerkId[] };
export const emptyMastery = (): MasteryState => ({ selected: [] });

export function perkBonus<T extends object>(
  state: T & { mastery?: MasteryState },
  effect: EffectKey,
): number {
  const selected = new Set(state.mastery?.selected ?? []);
  return PERKS.reduce(
    (total, perk: PerkDefinition) =>
      total +
      (selected.has(perk.id as PerkId) ? (perk.effects[effect] ?? 0) : 0),
    0,
  );
}

export function validMastery(
  value: unknown,
  skills: unknown,
): value is MasteryState {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    !skills ||
    typeof skills !== 'object' ||
    Array.isArray(skills)
  )
    return false;
  const selected = (value as { selected?: unknown }).selected;
  if (
    !Array.isArray(selected) ||
    selected.length > 12 ||
    Object.keys(value).some((key) => key !== 'selected')
  )
    return false;
  const tiers = new Set<string>();
  for (const id of selected) {
    const perk = PERKS.find((entry) => entry.id === id);
    if (!perk) return false;
    const xp = (skills as Record<string, unknown>)[perk.skill];
    if (typeof xp !== 'number' || !Number.isFinite(xp) || xp < perk.threshold)
      return false;
    const tier = `${perk.skill}:${perk.threshold}`;
    if (tiers.has(tier)) return false;
    tiers.add(tier);
  }
  return PERKS.every(
    (perk) =>
      !selected.includes(perk.id) ||
      perk.threshold === 20 ||
      tiers.has(`${perk.skill}:20`),
  );
}

type SelectionState = {
  mastery: MasteryState;
  skills: Partial<Record<MasterySkill, number>>;
  dead: boolean;
  journey: {
    location: string;
    summary: unknown;
    encounter?: unknown;
    ascended?: boolean;
    refuge?: number;
    wounds?: string[];
  };
};
type MasteryOutcome = { ok: boolean; message: string };
const fail = (message: string): MasteryOutcome => ({ ok: false, message });
export function masteryContextFailure(
  state: SelectionState,
): MasteryOutcome | undefined {
  if (state.dead) return fail('This life has ended.');
  if (state.journey.summary)
    return fail('Continue the saved life summary first.');
  const j = state.journey;
  const requiredWound = (
    {
      1: 'veyr-first',
      2: 'veyr-first',
      3: 'veyr-second',
      4: 'veyr-final',
    } as Record<number, string>
  )[j.refuge ?? 0];
  const clearedRefuge =
    j.location === 'refuge' &&
    j.ascended &&
    requiredWound &&
    j.wounds?.includes(requiredWound);
  if (j.encounter || (j.location !== 'home' && !clearedRefuge))
    return fail('Return home or clear this refuge to select earned perks.');
}
function selectionFailure(state: SelectionState): MasteryOutcome | undefined {
  const blocked = masteryContextFailure(state);
  if (blocked) return blocked;
  if (!validMastery(state.mastery, state.skills))
    return fail('Your mastery selections are invalid and were not changed.');
}

export function choosePerk(state: SelectionState, id: string): MasteryOutcome {
  const blocked = selectionFailure(state);
  if (blocked) return blocked;
  const perk = PERKS.find((entry) => entry.id === id);
  if (!perk) return fail('Unknown mastery perk.');
  const xp = state.skills[perk.skill];
  if (typeof xp !== 'number' || !Number.isFinite(xp) || xp < perk.threshold)
    return fail(`${perk.name} requires ${perk.threshold} ${perk.skill} XP.`);
  if (
    PERKS.some(
      (entry) =>
        entry.skill === perk.skill &&
        entry.threshold === perk.threshold &&
        state.mastery.selected.includes(entry.id),
    )
  )
    return fail(
      'That mastery tier already has a selection. Respec at the legacy stone to change it.',
    );
  if (
    perk.threshold === 60 &&
    !PERKS.some(
      (entry) =>
        entry.skill === perk.skill &&
        entry.threshold === 20 &&
        state.mastery.selected.includes(entry.id),
    )
  )
    return fail(`Select a 20-XP ${perk.skill} perk first.`);
  state.mastery.selected.push(perk.id);
  return {
    ok: true,
    message: `${perk.name} selected. Your earned XP is retained.`,
  };
}

export function respecMastery(
  state: SelectionState & { player: Point },
): MasteryOutcome {
  const blocked = selectionFailure(state);
  if (blocked) return blocked;
  if (
    state.journey.location !== 'home' ||
    !(distance(state.player, AUREN_SITE) < 1.7)
  )
    return fail('Approach the legacy stone to respec mastery.');
  if (state.mastery.selected.length === 0)
    return fail('There are no mastery selections to reset.');
  state.mastery.selected = [];
  return {
    ok: true,
    message:
      'Mastery selections reset for free. Your XP and learned spells are retained.',
  };
}

export function levelVitalGrowth(xp: number) {
  const steps = Number.isFinite(xp)
    ? Math.min(20, Math.max(0, Math.floor(xp / 30)))
    : 0;
  return { hp: 2 * steps, mana: steps, stamina: steps };
}
