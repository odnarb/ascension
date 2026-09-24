/** Shared spell tuning for player profiles, hit validation and menus. */
export const SPELLS = {
  ember: {
    id: 'ember',
    name: 'Ember',
    requiredXp: 0,
    damage: 20,
    cost: 15,
    cooldown: 0.6,
    range: 3.6,
    duration: 0,
  },
  ward: {
    id: 'ward',
    name: 'Ward',
    requiredXp: 20,
    damage: 0,
    cost: 22,
    cooldown: 0.8,
    range: 0,
    duration: 3,
  },
  rime: {
    id: 'rime',
    name: 'Rime',
    requiredXp: 40,
    damage: 10,
    cost: 18,
    cooldown: 0.8,
    range: 5.5,
    duration: 3,
  },
} as const;
export type SpellId = keyof typeof SPELLS;
