import { describe, expect, it } from 'vitest';
import { AUREN_SITE } from '../../src/encounters';
import {
  choosePerk,
  emptyMastery,
  levelVitalGrowth,
  perkBonus,
  PERKS,
  respecMastery,
  validMastery,
  type MasteryState,
} from '../../src/mastery';

const available = () => ({
  mastery: emptyMastery(),
  skills: {
    combat: 60,
    magic: 60,
    gathering: 60,
    trade: 60,
    building: 60,
    crafting: 60,
  },
  xp: 180,
  dead: false,
  journey: {
    location: 'home',
    summary: null as null | { name: string },
    encounter: null as null | { id: string },
  },
  player: { ...AUREN_SITE, hp: 42, mana: 19, stamina: 13 },
  inventory: { coin: 17 },
});

describe('mastery selection and refunds', () => {
  it('unlocks at the exact skill boundary without spending practice or general XP', () => {
    const state = available();
    state.skills.combat = 19;
    const before = structuredClone(state);
    expect(choosePerk(state, 'steadfast').ok).toBe(false);
    expect(state).toEqual(before);
    state.skills.combat = 20;
    expect(choosePerk(state, 'steadfast').ok).toBe(true);
    expect(state.mastery.selected).toEqual(['steadfast']);
    expect(state.skills.combat).toBe(20);
    expect(state.xp).toBe(180);
    expect(state.player).toEqual(before.player);
    expect(state.inventory).toEqual(before.inventory);
  });

  it('requires a first-tier choice in the same skill and permits either branch', () => {
    for (const first of ['steadfast', 'measured-strikes']) {
      for (const second of ['bulwark', 'duelist']) {
        const state = available();
        choosePerk(state, 'deep-well');
        expect(choosePerk(state, second).ok).toBe(false);
        expect(choosePerk(state, first).ok).toBe(true);
        state.skills.combat = 59;
        expect(choosePerk(state, second).ok).toBe(false);
        state.skills.combat = 60;
        expect(choosePerk(state, second).ok).toBe(true);
        expect(validMastery(state.mastery, state.skills)).toBe(true);
      }
    }
  });

  it('rejects repeated, competing or unknown selections without mutating state', () => {
    const state = available();
    choosePerk(state, 'steadfast');
    choosePerk(state, 'bulwark');
    const before = structuredClone(state);
    for (const id of [
      'steadfast',
      'measured-strikes',
      'bulwark',
      'duelist',
      'unknown',
      '__proto__',
    ]) {
      expect(choosePerk(state, id).ok).toBe(false);
      expect(state).toEqual(before);
    }
  });

  it('blocks selection and respec during death, life summaries and encounters', () => {
    for (const edit of [
      (state: ReturnType<typeof available>) => {
        state.dead = true;
      },
      (state: ReturnType<typeof available>) => {
        state.journey.summary = { name: 'heir' };
      },
      (state: ReturnType<typeof available>) => {
        state.journey.location = 'arena';
      },
      (state: ReturnType<typeof available>) => {
        state.journey.location = 'refuge';
      },
      (state: ReturnType<typeof available>) => {
        state.journey.encounter = { id: 'intake-guardian' };
      },
    ]) {
      const state = available();
      choosePerk(state, 'steadfast');
      edit(state);
      const before = structuredClone(state);
      expect(choosePerk(state, 'deep-well').ok).toBe(false);
      expect(respecMastery(state).ok).toBe(false);
      expect(state).toEqual(before);
    }
  });

  it('resets all selections for free near the stone and does not refill or spend anything', () => {
    const state = available();
    for (const id of ['steadfast', 'bulwark', 'deep-well', 'winter-grip'])
      expect(choosePerk(state, id).ok).toBe(true);
    state.player.x += 1.69;
    const before = structuredClone(state);
    expect(respecMastery(state).ok).toBe(true);
    expect(state).toEqual({ ...before, mastery: { selected: [] } });
    expect(respecMastery(state).ok).toBe(false);
    expect(choosePerk(state, 'measured-strikes').ok).toBe(true);
    expect(choosePerk(state, 'duelist').ok).toBe(true);
    expect(state.player).toEqual(before.player);
    expect(state.xp).toBe(before.xp);
    expect(state.skills).toEqual(before.skills);
  });

  it('rejects distant and malformed respec positions without losing choices', () => {
    for (const offset of [1.701, 2, NaN, Infinity]) {
      const state = available();
      choosePerk(state, 'steadfast');
      state.player.x += offset;
      const before = structuredClone(state);
      expect(respecMastery(state).ok).toBe(false);
      expect(state).toEqual(before);
    }
  });
});

describe('mastery validation and derived effects', () => {
  it('validates complete earned selections independently of serialized order', () => {
    const state = available();
    for (const skill of [
      'combat',
      'magic',
      'gathering',
      'trade',
      'building',
      'crafting',
    ] as const) {
      for (const threshold of [20, 60]) {
        const choice = PERKS.find(
          (perk) => perk.skill === skill && perk.threshold === threshold,
        )!;
        expect(choosePerk(state, choice.id).ok).toBe(true);
      }
    }
    expect(state.mastery.selected).toHaveLength(12);
    expect(validMastery(state.mastery, state.skills)).toBe(true);
    state.mastery.selected.reverse();
    expect(validMastery(state.mastery, state.skills)).toBe(true);
    expect(emptyMastery()).not.toBe(emptyMastery());
  });

  it('rejects unknown payloads, unearned selections, duplicate tiers and missing prerequisites', () => {
    const { skills } = available();
    for (const value of [
      undefined,
      null,
      [],
      {},
      'steadfast',
      { selected: null },
      { selected: 'steadfast' },
      { selected: ['unknown'] },
      { selected: [20] },
      { selected: ['steadfast', 'steadfast'] },
      { selected: ['steadfast', 'measured-strikes'] },
      { selected: ['bulwark'] },
      { selected: ['deep-well', 'bulwark'] },
      { selected: ['steadfast', 'bulwark', 'duelist'] },
      { selected: [], unknown: true },
      { selected: Array(13).fill('steadfast') },
    ])
      expect(validMastery(value, skills)).toBe(false);
    for (const combat of [19, -1, NaN, Infinity, '20', undefined])
      expect(
        validMastery({ selected: ['steadfast'] }, { ...skills, combat }),
      ).toBe(false);
    for (const value of [null, [], undefined])
      expect(validMastery({ selected: [] }, value)).toBe(false);
    expect(validMastery({ selected: ['steadfast'] }, { combat: 20 })).toBe(
      true,
    );
    expect(
      validMastery({ selected: ['steadfast', 'bulwark'] }, { combat: 59 }),
    ).toBe(false);
  });

  it('rejects changing an invalid existing selection instead of repairing it silently', () => {
    const state = available();
    state.mastery = { selected: ['bulwark'] };
    const before = structuredClone(state);
    expect(choosePerk(state, 'steadfast').ok).toBe(false);
    expect(respecMastery(state).ok).toBe(false);
    expect(state).toEqual(before);
  });

  it('adds compatible capacity bonuses and defaults missing mastery to zero', () => {
    const state = available();
    for (const id of [
      'forest-lore',
      'burden-bearer',
      'fair-seller',
      'traveling-merchant',
    ])
      expect(choosePerk(state, id).ok).toBe(true);
    expect(perkBonus(state, 'carry')).toBe(50);
    expect(perkBonus(state, 'forestYield')).toBe(1);
    expect(perkBonus(state, 'saleBonus')).toBe(0.1);
    expect(perkBonus(state, 'buyDiscount')).toBe(0);
    expect(perkBonus({}, 'carry')).toBe(0);
    const duplicates: { mastery: MasteryState } = {
      mastery: { selected: ['steadfast', 'steadfast'] },
    };
    expect(perkBonus(duplicates, 'hp')).toBe(15);
  });

  it('uses documented flat and fractional modifier units', () => {
    const state = available();
    for (const id of [
      'measured-strikes',
      'bulwark',
      'conservation',
      'lasting-ward',
      'quarry-lore',
      'trailwise',
      'keen-buyer',
      'village-partner',
      'hearthkeeper',
      'steward',
      'fitted-armor',
      'seasoned-tools',
    ])
      expect(choosePerk(state, id).ok).toBe(true);
    expect(perkBonus(state, 'physicalCost')).toBe(2);
    expect(perkBonus(state, 'guardImpactReduction')).toBe(0.25);
    expect(perkBonus(state, 'spellCost')).toBe(2);
    expect(perkBonus(state, 'wardDuration')).toBe(2);
    expect(perkBonus(state, 'gatherDurationReduction')).toBe(0.2);
    expect(perkBonus(state, 'buyDiscount')).toBe(0.1);
    expect(perkBonus(state, 'buildingUpkeepDiscount')).toBe(1);
    expect(perkBonus(state, 'armorWearReduction')).toBe(0.5);
    expect(perkBonus(state, 'toolWearReduction')).toBe(0.5);
  });

  it('grows vital capacity every 30 general XP up to 20 increases', () => {
    for (const xp of [0, 29, 29.999, -30, NaN, Infinity])
      expect(levelVitalGrowth(xp)).toEqual({ hp: 0, mana: 0, stamina: 0 });
    expect(levelVitalGrowth(30)).toEqual({ hp: 2, mana: 1, stamina: 1 });
    expect(levelVitalGrowth(599)).toEqual({ hp: 38, mana: 19, stamina: 19 });
    for (const xp of [600, 630, 1e9])
      expect(levelVitalGrowth(xp)).toEqual({ hp: 40, mana: 20, stamina: 20 });
  });
});
