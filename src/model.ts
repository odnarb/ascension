import {
  LAND_MAX_X,
  LAND_MAX_Y,
  MAP_WIDTH,
  MAP_HEIGHT,
  WORLD_REVISION,
  SPAWN,
  distance,
  staticPlacementBlocked,
  buildingOverlapsLivingWildlife,
} from './world';
import { migrateLegacyWorld } from './world-migration';
import { safeToSleep } from './rest-safety';
import { boarById, newBoars, validBoars, type BoarState } from './wildlife';
import { terrainReach } from './home-terrain';
import { gatherAccessFailure } from './gathering';
import { countFits, resourceOutputFailure } from './inventory-capacity';
import {
  validConstruction,
  workConstruction,
  type Construction,
} from './construction';
import {
  absorbGuardImpact,
  awardMagicHit,
  hasAttackLineOfSight,
  attackProfile,
  isSpellId,
  SPELLS,
  spellUnlocked,
  defaultSpellAssignments,
  defaultCombatEffects,
  clearCombatEffects,
  validSpellAssignments,
  validCombatEffects,
  type SpellId,
  type SpellAssignments,
  type CombatEffects,
} from './player-combat';
import {
  emptyMastery,
  validMastery,
  choosePerk,
  respecMastery,
  perkBonus,
  levelVitalGrowth,
  type MasteryState,
  type PerkId,
} from './mastery';
import { equipmentTradeAction, type EquipmentTradeAction } from './trading';
import { resourceTradeAction, type TradeOffer } from './resource-trading';
export { TRADE_RECEIPTS } from './resource-trading';
import { awardPractice } from './experience';
import {
  newCampaign,
  legacyRunId,
  validCampaign,
  resolveBossVictory,
  campaignStaminaMax,
  FIRST_REGIONAL_BOSS,
  type CampaignState,
} from './campaign';
import { bossInArena } from './regional-boss';
import {
  newJourney,
  validJourney,
  journeyAction,
  journeyObjective,
  recordHarm,
  advanceCalendar,
  progressMarkers,
  type Journey,
  type JourneyAction,
} from './journey';
import { RESOURCES, type Resource } from './items';
import {
  armorMultiplier,
  createEquipment,
  equipmentAction,
  gatheringTool,
  wear,
  validEquipmentState,
  activeEquipment,
  type EquipmentAction,
  type EquipmentInstance,
} from './equipment';
import type { Slot } from './items';
import {
  possessionAction,
  validStorageState,
  type HouseStorage,
  type PossessionAction,
} from './possessions';
export { RESOURCES, type Resource } from './items';
export const SAVE_VERSION = 12;
export const SAVE_KEY = 'ascension.save.v12';
export const CHECKPOINT_KEY = 'ascension.checkpoint.v12';
export const SAVE_BACKUP_SUFFIX = '.backup.wildlife-v12';
export const SAVE_KEYS = [
  SAVE_KEY,
  'ascension.save.v11',
  'ascension.save.v10',
  'ascension.save.v9',
  'ascension.save.v8',
  'ascension.save.v7',
  'ascension.save.v6',
  'ascension.save.v5',
  'ascension.save.v4',
  'ascension.save.v3',
  'ascension.save.v2',
  'ascension.save.v1',
] as const;
export function findSaveKey() {
  return SAVE_KEYS.find((key) => localStorage.getItem(key) !== null);
}
export const emptyInventory = () =>
  Object.fromEntries(RESOURCES.map((r) => [r, 0])) as Record<Resource, number>;
export const RACES = {
  human: {
    label: 'Human',
    trait: 'Adaptable',
    detail: 'Earn a little more experience from every discovery.',
    hp: 100,
    mana: 60,
  },
  elf: {
    label: 'Elf',
    trait: 'Arcane affinity',
    detail: 'A deeper well of magic. Begin with 85 mana.',
    hp: 90,
    mana: 85,
  },
  dwarf: {
    label: 'Dwarf',
    trait: 'Stoneborn',
    detail: 'Hardy craftspeople. Gather one extra stone.',
    hp: 120,
    mana: 50,
  },
  orc: {
    label: 'Orc',
    trait: 'Unyielding',
    detail: 'Powerful strikes and 130 starting health.',
    hp: 130,
    mana: 45,
  },
  halfling: {
    label: 'Halfling',
    trait: 'Silver tongue',
    detail: 'Friendly traders pay one extra coin.',
    hp: 95,
    mana: 60,
  },
  gnome: {
    label: 'Gnome',
    trait: 'Inquisitive',
    detail: 'Careful salvaging yields one extra timber.',
    hp: 90,
    mana: 75,
  },
  beastkin: {
    label: 'Beastkin',
    trait: 'Wild senses',
    detail: 'Quick feet. Move 15% faster through the world.',
    hp: 110,
    mana: 55,
  },
} as const;
export type Race = keyof typeof RACES;
export type Gatherable = Exclude<Resource, 'grain' | 'coin'>;
export type Skill =
  | 'gathering'
  | 'combat'
  | 'magic'
  | 'trade'
  | 'building'
  | 'crafting';
export type Child = {
  name: string;
  sex: 'son' | 'daughter';
  age: number;
  alive: boolean;
};
export type BuildingKind = 'cottage' | 'field' | 'forge';
export type Building = {
  id: string;
  kind: BuildingKind;
  x: number;
  y: number;
  condition: number;
  construction?: Construction;
};
export type State = {
  version: 12;
  worldRevision: 2;
  campaign: CampaignState;
  journey: Journey;
  started: boolean;
  race: Race;
  name: string;
  age: number;
  era: 'stone' | 'bronze';
  generation: number;
  dead: boolean;
  deathReason: string;
  clock: number;
  day: number;
  player: { x: number; y: number; hp: number; mana: number; stamina: number };
  inventory: Record<Resource, number>;
  storage: HouseStorage;
  equipment: EquipmentInstance[];
  equipmentSlots: Partial<Record<Slot, string>>;
  nextEquipmentId: number;
  xp: number;
  greatness: number;
  blessing: number;
  skills: Record<Skill, number>;
  mastery: MasteryState;
  spellAssignments: SpellAssignments;
  combatEffects: CombatEffects;
  axe: boolean;
  leftHand: 'shield' | 'ember';
  rightHand: 'axe' | 'ember';
  spouse: string | null;
  children: Child[];
  history: string[];
  civ: {
    prosperity: number;
    organization: number;
    food: number;
    safety: number;
  };
  relations: {
    affection: number;
    trust: number;
    respect: number;
    fear: number;
  };
  buildings: Building[];
  resources: Record<string, number>;
  kills: number;
  trades: number;
  boars: BoarState[];
  log: string[];
};
export type Action =
  | JourneyAction
  | { type: 'drink'; item: 'healingPotion' | 'manaPotion' }
  | EquipmentAction
  | EquipmentTradeAction
  | { type: 'choosePerk'; id: PerkId }
  | { type: 'respecMastery' }
  | { type: 'selectSpell'; hand: 'leftHand' | 'rightHand'; spell: SpellId }
  | { type: 'castWard'; hand: 'leftHand' | 'rightHand' }
  | PossessionAction
  | { type: 'gather'; kind: Gatherable; id: string }
  | {
      type: 'trade';
      offer: TradeOffer;
      quantity?: number;
    }
  | { type: 'craft' }
  | { type: 'build'; kind: BuildingKind; x: number; y: number }
  | { type: 'workConstruction'; id: string; seconds: number }
  | { type: 'harvest'; id: string }
  | { type: 'harvestRemains'; id: string }
  | {
      type: 'process';
      recipe: 'hideSheet' | 'hideStrips' | 'sheetStrips' | 'smeltCopper';
    }
  | { type: 'kill' }
  | {
      type: 'damageBoar';
      id?: string;
      amount: number;
      magic?: boolean;
      spell?: SpellId;
    }
  | {
      type: 'damageRegionalBoss';
      amount: number;
      magic?: boolean;
      spell?: SpellId;
    }
  | { type: 'sleep' }
  | { type: 'year' }
  | { type: 'harmNpc'; name?: string }
  | { type: 'rest'; years: number }
  | {
      type: 'damage';
      amount: number;
      blocked?: boolean;
      shieldHand?: 'leftHand' | 'rightHand';
      hostile?: boolean;
      physicalOrigin?: { x: number; y: number };
    }
  | { type: 'hand'; hand: 'left' | 'right'; item: 'shield' | 'axe' | 'ember' }
  | { type: 'succeed'; advance: boolean };
export type Outcome = { state: State; ok: boolean; message: string };
export const clamp = (n: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, n));
export function newGame(race: Race = 'human', name = 'Alden'): State {
  return {
    version: SAVE_VERSION,
    worldRevision: WORLD_REVISION,
    campaign: newCampaign(),
    journey: newJourney(),
    started: false,
    race,
    name: name.trim().slice(0, 24) || 'Alden',
    age: 18,
    era: 'stone',
    generation: 1,
    dead: false,
    deathReason: '',
    clock: 0,
    day: 1,
    player: {
      ...SPAWN,
      hp: RACES[race].hp,
      mana: RACES[race].mana,
      stamina: 100,
    },
    inventory: { ...emptyInventory(), stone: 3 },
    storage: { inventory: emptyInventory(), equipment: [] },
    equipment: [
      {
        uid: 'equipment-1',
        itemId: 'rough-stone',
        quality: 'Basic',
        condition: 100,
      },
      {
        uid: 'equipment-2',
        itemId: 'woven-shield',
        quality: 'Basic',
        condition: 100,
      },
    ],
    equipmentSlots: { rightHand: 'equipment-1', leftHand: 'equipment-2' },
    nextEquipmentId: 3,
    xp: 0,
    greatness: 0,
    blessing: 0,
    skills: {
      gathering: 0,
      combat: 0,
      magic: 0,
      trade: 0,
      building: 0,
      crafting: 0,
    },
    axe: false,
    mastery: emptyMastery(),
    spellAssignments: defaultSpellAssignments(),
    combatEffects: defaultCombatEffects(),
    leftHand: 'shield',
    rightHand: 'axe',
    spouse: null,
    children: [],
    history: [],
    civ: { prosperity: 25, organization: 40, food: 0, safety: 40 },
    relations: { affection: 10, trust: 15, respect: 5, fear: 0 },
    buildings: [],
    resources: {},
    kills: 0,
    trades: 0,
    boars: newBoars(),
    log: ['You arrive at Ember Glen with a few stones and a name to make.'],
  };
}
export const maxHp = (s: State) =>
  RACES[s.race].hp +
  s.blessing * 5 +
  (s.journey.ascended ? 40 : 0) +
  levelVitalGrowth(s.xp).hp +
  perkBonus(s, 'hp');
export const maxMana = (s: State) =>
  RACES[s.race].mana +
  (s.journey.ascended ? 30 : 0) +
  levelVitalGrowth(s.xp).mana +
  perkBonus(s, 'mana');
export const maxStamina = (s: State) =>
  campaignStaminaMax(s.campaign) + levelVitalGrowth(s.xp).stamina;
export const level = (s: State) => 1 + Math.floor(s.xp / 30);
export const heir = (s: State) => {
  const alive = s.children.filter((c) => c.alive);
  return (
    alive.filter((c) => c.sex === 'son').sort((a, b) => b.age - a.age)[0] ??
    alive.sort((a, b) => b.age - a.age)[0] ??
    null
  );
};
export const COSTS: Record<BuildingKind, Partial<Record<Resource, number>>> = {
  field: { wood: 4, grain: 2 },
  cottage: { wood: 8, stone: 6 },
  forge: { wood: 6, stone: 8, coin: 8 },
};
export function readiness(s: State) {
  const objective = journeyObjective(s);
  return [
    {
      label: 'Liberate the woodland approach',
      detail: s.campaign.liberatedRegions.includes(FIRST_REGIONAL_BOSS.regionId)
        ? 'Veyr’s woodland anchor is broken. The approach is free.'
        : 'Defeat the Veyr-bound boar in the southern woodland.',
      done: s.campaign.liberatedRegions.includes(FIRST_REGIONAL_BOSS.regionId),
    },
    {
      label: objective.title,
      detail: objective.detail + ' ' + objective.direction,
      done: s.journey.restored,
    },
  ];
}
export const canAdvance = (s: State) => {
  void s;
  return false;
};
export function note(s: State, message: string) {
  s.log = [message, ...s.log].slice(0, 8);
}
export function masterySafetyFailure(s: State) {
  if (s.journey.location !== 'home') return '';
  return (s.campaign.regionalBoss.hp > 0 && bossInArena(s.player)) ||
    s.boars.some((boar) => boar.hp > 0 && distance(s.player, boar) < 4)
    ? 'Move away from nearby threats to change mastery.'
    : '';
}
function earn(s: State, skill: Skill, amount: number, greatness: number) {
  awardPractice(s, skill, amount);
  s.greatness = Math.min(1e9, s.greatness + greatness);
}
function family(s: State) {
  if (s.greatness >= 12 && !s.spouse) {
    s.spouse = 'Mira';
    note(s, 'A life together: you and Mira marry. Your family takes root.');
  }
  if (s.greatness >= 24 && s.spouse && !s.children.length) {
    s.children.push({ name: 'Rowan', sex: 'son', age: 0, alive: true });
    note(s, 'Your son Rowan is born. A future for your family.');
  }
}
export function applyAction(original: State, action: Action): Outcome {
  const s = structuredClone(original);
  const fail = (message: string): Outcome => ({
    state: original,
    ok: false,
    message,
  });
  const done = (message: string): Outcome => {
    note(s, message);
    if (s.journey.lives.length === 0 && !s.journey.summary) family(s);
    return { state: s, ok: true, message };
  };
  if (s.dead)
    return fail('This life has ended. Reload a checkpoint or an earlier save.');
  if (s.journey.summary && action.type !== 'continueLineage')
    return fail('Continue the saved life summary first.');
  if (
    s.journey.location !== 'home' &&
    [
      'build',
      'workConstruction',
      'gather',
      'trade',
      'craft',
      'craftRecipe',
      'maintain',
      'process',
      'harvest',
      'harvestRemains',
      'transferStorage',
      'sleep',
      'harmNpc',
    ].includes(action.type)
  )
    return fail('Return home for settlement work.');
  switch (action.type) {
    case 'choosePerk':
    case 'respecMastery': {
      const unsafe = masterySafetyFailure(s);
      if (unsafe) return fail(unsafe);
      const result =
        action.type === 'choosePerk'
          ? choosePerk(s, action.id)
          : respecMastery(s);
      if (!result.ok) return fail(result.message);
      s.player.hp = Math.min(s.player.hp, maxHp(s));
      s.player.mana = Math.min(s.player.mana, maxMana(s));
      s.player.stamina = Math.min(s.player.stamina, maxStamina(s));
      return done(result.message);
    }
    case 'selectSpell': {
      if (
        !['leftHand', 'rightHand'].includes(action.hand) ||
        !isSpellId(action.spell)
      )
        return fail('Choose a known spell and hand.');
      if (!spellUnlocked(s, action.spell))
        return fail(
          `${SPELLS[action.spell].name} requires ${SPELLS[action.spell].requiredXp} magic XP.`,
        );
      s.spellAssignments[action.hand] = action.spell;
      s[action.hand] = 'ember';
      return done(
        `${SPELLS[action.spell].name} readied in your ${action.hand === 'leftHand' ? 'left' : 'right'} hand.`,
      );
    }
    case 'castWard': {
      if (!['leftHand', 'rightHand'].includes(action.hand))
        return fail('Choose a hand.');
      const profile = attackProfile(s, action.hand);
      if (profile.spell !== 'ward' || !spellUnlocked(s, 'ward'))
        return fail('Ready the learned Ward spell in this hand first.');
      if (s.combatEffects.ward > 0) return fail('Your ward is still active.');
      if (s.player.mana < profile.cost)
        return fail(`Ward needs ${profile.cost} mana.`);
      s.player.mana -= profile.cost;
      s.combatEffects.ward =
        SPELLS.ward.duration + perkBonus(s, 'wardDuration');
      return { state: s, ok: true, message: '' };
    }
    case 'buyEquipment':
    case 'sellEquipment': {
      const result = equipmentTradeAction(s, action);
      if (!result.ok) return fail(result.message);
      earn(s, 'trade', result.xp, 0);
      s.trades++;
      return done(result.message);
    }
    case 'enterEncounter':
    case 'damageEncounter':
    case 'leaveEncounter':
    case 'continueLineage':
    case 'secureAi':
    case 'meetAuren':
    case 'ascend':
    case 'enterPursuit':
    case 'rift':
    case 'visitCity':
    case 'supplyAmends':
    case 'workAmends':
    case 'repairBuilding': {
      if (
        action.type === 'damageEncounter' &&
        action.spell &&
        (!isSpellId(action.spell) ||
          action.spell === 'ward' ||
          !spellUnlocked(s, action.spell))
      )
        return fail('That offensive spell is not available.');
      const magicHitBefore =
        action.type === 'damageEncounter' && (action.magic || action.spell)
          ? s.journey.encounter?.hp
          : undefined;
      const result = journeyAction(s, action);
      if (!result.ok) return fail(result.message);
      if (magicHitBefore !== undefined)
        awardMagicHit(s, magicHitBefore, s.journey.encounter?.hp ?? 0);
      if (
        action.type === 'damageEncounter' &&
        action.spell === 'rime' &&
        s.journey.encounter
      )
        s.combatEffects.encounterSlow =
          SPELLS.rime.duration + perkBonus(s, 'rimeDuration');
      if (action.type === 'repairBuilding')
        awardPractice(s, 'building', 2, false);
      if (
        [
          'enterEncounter',
          'leaveEncounter',
          'continueLineage',
          'enterPursuit',
          'rift',
          'ascend',
        ].includes(action.type) ||
        (action.type === 'damageEncounter' && !s.journey.encounter)
      )
        clearCombatEffects(s);
      if (result.refill) {
        s.player.hp = maxHp(s);
        s.player.mana = maxMana(s);
        s.player.stamina = maxStamina(s);
      }
      return result.message
        ? done(result.message)
        : { state: s, ok: true, message: '' };
    }
    case 'drink': {
      if (
        !['healingPotion', 'manaPotion'].includes(action.item) ||
        s.inventory[action.item] < 1
      )
        return fail('That potion is not in your satchel.');
      const stat = action.item === 'healingPotion' ? 'hp' : 'mana';
      const cap = stat === 'hp' ? maxHp(s) : maxMana(s);
      if (s.player[stat] >= cap) return fail('That vital is already full.');
      s.player[stat] = Math.min(cap, s.player[stat] + 35);
      s.inventory[action.item]--;
      return done(
        'Drank a potion. Restored up to 35 ' +
          (stat === 'hp' ? 'health.' : 'mana.'),
      );
    }
    case 'eat':
    case 'transferStorage': {
      const result = possessionAction(s, action);
      return result.ok ? done(result.message) : fail(result.message);
    }
    case 'craftRecipe':
    case 'equip':
    case 'unequip':
    case 'maintain': {
      const result = equipmentAction(s, action);
      if (!result.ok) return fail(result.message);
      if (result.xp) earn(s, 'crafting', result.xp, 0);
      return done(result.message);
    }
    case 'gather': {
      const accessFailure = gatherAccessFailure(s, action.id, action.kind);
      if (accessFailure) return fail(accessFailure);
      if ((s.resources[action.id] ?? 0) > s.clock)
        return fail('This resource needs time to recover.');
      const amount =
        3 +
        ((action.kind === 'stone' && s.race === 'dwarf') ||
        (action.kind === 'wood' && s.race === 'gnome')
          ? 1
          : 0) +
        (['wood', 'herbs', 'berries'].includes(action.kind)
          ? perkBonus(s, 'forestYield')
          : ['stone', 'copper', 'tin', 'iron'].includes(action.kind)
            ? perkBonus(s, 'mineralYield')
            : 0);
      if (
        !RESOURCES.includes(action.kind) ||
        [
          'coin',
          'grain',
          'leatherSheet',
          'leatherStrip',
          'copperIngot',
          'tinIngot',
          'bronzeIngot',
          'ironIngot',
          'buildingFittings',
          'healingPotion',
          'manaPotion',
        ].includes(action.kind)
      )
        return fail('That resource cannot be gathered.');
      const capacityFailure = resourceOutputFailure(s.inventory, {
        [action.kind]: amount,
      });
      if (capacityFailure) return fail(capacityFailure);
      s.inventory[action.kind] += amount;
      wear(
        gatheringTool(s, action.kind),
        1 - perkBonus(s, 'toolWearReduction'),
      );
      s.resources[action.id] = s.clock + 20;
      earn(s, 'gathering', 3, 1);
      return done(
        'Gathered ' +
          amount +
          ' ' +
          (action.kind === 'wood' ? 'timber' : action.kind) +
          '.',
      );
    }
    case 'trade': {
      if (s.relations.trust <= 0 && action.offer !== 'restitution')
        return fail('Toren will not trade until you make amends.');
      if (action.offer !== 'donate' && action.offer !== 'restitution') {
        const result = resourceTradeAction(s, action.offer, action.quantity);
        return result.ok ? done(result.message) : fail(result.message);
      }
      if (action.quantity !== undefined && action.quantity !== 1)
        return fail('This village action happens once at a time.');
      if (action.offer === 'donate') {
        if (s.inventory.grain < 3)
          return fail('You need 3 grain to share with the village.');
        if (!countFits(s.civ.food, 3))
          return fail('The village food store is full.');
        s.inventory.grain -= 3;
        s.civ.food += 3;
        s.civ.organization = clamp(s.civ.organization + 5);
        s.relations.affection = clamp(s.relations.affection + 8);
        earn(s, 'trade', 3, 0);
        return done(
          'The village shares your harvest. Trust grows around the table.',
        );
      }
      if (s.inventory.coin < 5) return fail('Restitution costs 5 coin.');
      s.inventory.coin -= 5;
      s.relations.trust = clamp(s.relations.trust + 25, -100);
      s.relations.fear = clamp(s.relations.fear - 15);
      s.civ.organization = clamp(s.civ.organization + 15);
      return done(
        'Trading trust improves. Specific injury obligations remain in your campaign journal.',
      );
    }
    case 'craft': {
      const result = equipmentAction(s, {
        type: 'craftRecipe',
        recipeId: 'stone-axe',
      });
      if (!result.ok) return fail(result.message);
      const item = s.equipment[s.equipment.length - 1];
      s.equipmentSlots.rightHand = item.uid;
      s.rightHand = 'axe';
      earn(s, 'crafting', 5, 3);
      return done('Crafted and equipped a stone axe.');
    }
    case 'build': {
      if (!Object.hasOwn(COSTS, action.kind))
        return fail('Choose a known improvement.');
      if (s.buildings.some((b) => b.kind === action.kind))
        return fail(
          'This improvement is already built or has a reserved site.',
        );
      if (buildingOverlapsLivingWildlife(action.kind, action, s.boars))
        return fail(
          'A living boar occupies this site. Choose another spot or wait for it to move.',
        );
      if (
        !Number.isFinite(action.x) ||
        !Number.isFinite(action.y) ||
        staticPlacementBlocked(action.x, action.y, s.buildings)
      )
        return fail(
          'Choose clear ground away from roads, services, and campaign approaches.',
        );
      const cost = COSTS[action.kind];
      if (
        Object.entries(cost).some(
          ([key, value]) => s.inventory[key as Resource] < value!,
        )
      )
        return fail('You do not have the materials yet.');
      for (const [key, value] of Object.entries(cost))
        s.inventory[key as Resource] -= value!;
      s.buildings.push({
        id: action.kind,
        kind: action.kind,
        x: action.x,
        y: action.y,
        condition: 100,
        ...(action.kind === 'forge'
          ? {}
          : { construction: { workSeconds: 0 } }),
      });
      if (action.kind !== 'forge')
        return done(
          'Materials reserved for your ' +
            action.kind +
            '. Stand within two tiles and press E to begin construction.',
        );
      s.civ.organization = clamp(s.civ.organization + 8);
      s.civ.prosperity = clamp(s.civ.prosperity + 5);
      earn(s, 'building', 8, 10);
      return done(
        'Your personal forge is ready. The family has its own metalworking workshop.',
      );
    }
    case 'workConstruction': {
      const result = workConstruction(s, action.id, action.seconds);
      if (!result.ok) return fail(result.message);
      if (!result.completed) return { state: s, ok: true, message: '' };
      const building = s.buildings.find((b) => b.id === action.id)!;
      if (building.kind === 'field')
        s.resources['harvest:' + building.id] =
          s.clock + 25 - perkBonus(s, 'harvestCooldownReduction');
      s.civ.organization = clamp(s.civ.organization + 8);
      s.civ.prosperity = clamp(s.civ.prosperity + 5);
      earn(s, 'building', 8, 6);
      return done(
        building.kind === 'field'
          ? 'Your field is planted. Return after the grain grows.'
          : 'Your cottage is complete. The family can now use its storage.',
      );
    }
    case 'harvest': {
      const field = s.buildings.find(
        (b) => b.id === action.id && b.kind === 'field' && !b.construction,
      );
      if (!field) return fail('There is no field here.');
      if (
        distance(s.player, field) > 1.7 ||
        !terrainReach(s.player, field, s.buildings)
      )
        return fail('Move closer to the field on reachable ground.');
      const key = 'harvest:' + action.id;
      if ((s.resources[key] ?? 0) > s.clock)
        return fail('The grain is still growing.');
      const amount = 4 + perkBonus(s, 'harvestBonus');
      const capacityFailure = resourceOutputFailure(s.inventory, {
        grain: amount,
      });
      if (capacityFailure) return fail(capacityFailure);
      if (!countFits(s.civ.food, 2))
        return fail('The village food store is full.');
      s.resources[key] =
        s.clock + 25 - perkBonus(s, 'harvestCooldownReduction');
      s.inventory.grain += amount;
      s.civ.food += 2;
      earn(s, 'gathering', 4, 2);
      awardPractice(s, 'building', 1, false);
      return done(`Harvested ${amount} grain. The village stores 2 food.`);
    }
    case 'harvestRemains': {
      const boar = boarById(s, action.id);
      if (!boar || boar.hp > 0 || boar.looted)
        return fail('There are no usable remains here.');
      if (
        distance(s.player, boar) > 1.7 ||
        !terrainReach(s.player, boar, s.buildings)
      )
        return fail('Move closer to the remains on reachable ground.');
      const capacityFailure = resourceOutputFailure(s.inventory, {
        meat: 3,
        hide: 2,
      });
      if (capacityFailure) return fail(capacityFailure);
      boar.looted = true;
      s.inventory.meat += 3;
      s.inventory.hide += 2;
      earn(s, 'gathering', 2, 0);
      return done('Harvested 3 meat and 2 hides from the boar.');
    }
    case 'process': {
      const result = equipmentAction(s, {
        type: 'craftRecipe',
        recipeId: action.recipe,
      });
      if (!result.ok) return fail(result.message);
      return done(result.message);
    }
    case 'year':
      s.age = Math.min(100, s.age + 1);
      s.day++;
      for (const c of s.children) {
        c.age++;
        if (c.age >= 100) c.alive = false;
      }
      if (s.age >= 100) {
        s.dead = true;
        s.deathReason = 'After a long life, your story becomes a legacy.';
        return done('Your life has ended. Your legacy awaits.');
      }
      family(s);
      return { state: s, ok: true, message: '' };
    case 'kill':
      return fail('Ordinary wildlife rewards require a successful final hit.');
    case 'damageBoar': {
      const boar = boarById(s, action.id);
      if (!Number.isFinite(action.amount) || action.amount <= 0)
        return fail('Invalid damage.');
      if (
        action.spell &&
        (!isSpellId(action.spell) ||
          action.spell === 'ward' ||
          !spellUnlocked(s, action.spell))
      )
        return fail('That offensive spell is not available.');
      if (
        s.journey.location !== 'home' ||
        !boar ||
        boar.hp <= 0 ||
        distance(s.player, boar) >
          (action.spell ? SPELLS[action.spell].range : 3.6)
      )
        return fail('There is no living boar within reach.');
      if (!hasAttackLineOfSight(s.player, boar, s.buildings))
        return fail('Path blocked. Find a clear line to your target.');
      if (action.amount >= boar.hp) {
        const capacityFailure = resourceOutputFailure(s.inventory, { coin: 3 });
        if (capacityFailure) return fail(capacityFailure);
        if (!countFits(s.kills, 1))
          return fail('The hunting record has reached its supported limit.');
      }
      const beforeHp = boar.hp;
      boar.hp = Math.max(0, beforeHp - action.amount);
      if (action.magic || action.spell) awardMagicHit(s, beforeHp, boar.hp);
      if (action.spell === 'rime' && boar.hp > 0)
        boar.slow = SPELLS.rime.duration + perkBonus(s, 'rimeDuration');
      if (boar.hp > 0) return { state: s, ok: true, message: '' };
      boar.slow = 0;
      boar.looted = false;
      s.kills++;
      boar.defeatedAt = s.clock;
      s.inventory.coin += 3;
      s.civ.safety = clamp(s.civ.safety + 10);
      earn(s, 'combat', 12, 5);
      return done(
        'The wild boar falls. +12 experience · +3 coin · safer roads.',
      );
    }
    case 'damageRegionalBoss': {
      const boss = s.campaign.regionalBoss;
      if (!Number.isFinite(action.amount) || action.amount <= 0)
        return fail('Invalid damage.');
      if (
        action.spell &&
        (!isSpellId(action.spell) ||
          action.spell === 'ward' ||
          !spellUnlocked(s, action.spell))
      )
        return fail('That offensive spell is not available.');
      if (
        boss.hp <= 0 ||
        s.campaign.defeatedBosses.includes(FIRST_REGIONAL_BOSS.id)
      )
        return fail('The woodland approach is already liberated.');
      if (
        s.journey.location !== 'home' ||
        !bossInArena(s.player) ||
        distance(s.player, boss) >
          (action.spell ? SPELLS[action.spell].range : 3.6)
      )
        return fail('The Veyr-bound boar is out of reach.');
      if (!hasAttackLineOfSight(s.player, boss, s.buildings))
        return fail('Path blocked. Find a clear line to your target.');
      if (action.amount >= boss.hp) {
        const { coin, wood, iron } = FIRST_REGIONAL_BOSS.reward;
        const capacityFailure = resourceOutputFailure(s.inventory, {
          coin,
          wood,
          iron,
        });
        if (capacityFailure) return fail(capacityFailure);
      }
      const beforeHp = boss.hp;
      boss.hp = Math.max(0, boss.hp - action.amount);
      if (action.magic || action.spell) awardMagicHit(s, beforeHp, boss.hp);
      if (action.spell === 'rime' && boss.hp > 0)
        s.combatEffects.regionalSlow =
          SPELLS.rime.duration + perkBonus(s, 'rimeDuration');
      if (boss.hp > 0) return { state: s, ok: true, message: '' };
      s.combatEffects.regionalSlow = 0;
      const victory = resolveBossVictory(s.campaign, {
        id: FIRST_REGIONAL_BOSS.id,
        regionId: FIRST_REGIONAL_BOSS.regionId,
        role: 'regional',
        age: 'foundations',
      });
      if (!victory.ok)
        return fail('This encounter cannot resolve in this campaign state.');
      s.campaign = victory.campaign;
      const reward = FIRST_REGIONAL_BOSS.reward;
      for (const resource of ['coin', 'wood', 'iron'] as const)
        s.inventory[resource] += reward[resource];
      earn(s, 'combat', 12, 0);
      s.player.stamina = Math.min(
        maxStamina(s),
        s.player.stamina + reward.stamina,
      );
      return done(
        'Woodland approach liberated. Veyr’s anchor is broken. +10 maximum stamina · +20 coin · +4 timber · +2 iron ore.',
      );
    }
    case 'harmNpc':
      if (s.journey.ascended)
        return fail(
          'Your ascended power cannot be turned against these inhabitants.',
        );
      recordHarm(s, action.name ?? 'Toren');
      s.relations.trust = clamp(s.relations.trust - 30, -100);
      s.relations.affection = clamp(s.relations.affection - 20, -100);
      s.relations.fear = clamp(s.relations.fear + 25);
      s.civ.organization = clamp(s.civ.organization - 15);
      s.greatness = Math.max(0, s.greatness - 8);
      return done(
        (action.name ?? 'Toren') +
          ' recoils. Word spreads. Trust and village organization suffer.',
      );
    case 'sleep': {
      if (!safeToSleep(s.player, [...s.boars, s.campaign.regionalBoss]))
        return fail('Find safety away from nearby threats before sleeping.');
      advanceCalendar(s, 4320);
      s.clock += 4320;
      s.player.hp = maxHp(s);
      s.player.mana = maxMana(s);
      s.player.stamina = maxStamina(s);
      clearCombatEffects(s);
      return done('One peaceful day passes. You return rested.');
    }
    case 'rest':
      return fail(
        'Year and decade skips are unavailable. Use a safe one-day sleep.',
      );
    case 'damage':
      if (!Number.isFinite(action.amount) || action.amount < 0)
        return fail('Invalid damage.');
      if (
        action.physicalOrigin &&
        (s.journey.location !== 'home' ||
          !Number.isFinite(action.physicalOrigin.x) ||
          !Number.isFinite(action.physicalOrigin.y) ||
          !hasAttackLineOfSight(action.physicalOrigin, s.player, s.buildings))
      )
        return fail('That attack is blocked by cover.');
      {
        const shielding =
          action.blocked &&
          absorbGuardImpact(s, action.shieldHand ?? 'leftHand', action.amount);
        let amount =
          action.amount * armorMultiplier(s) * (shielding ? 3 / 14 : 1);
        if (amount > 0 && action.hostile && s.combatEffects.ward > 0) {
          amount *= 0.6;
          s.combatEffects.ward = 0;
          awardPractice(s, 'magic', 1, false);
        }
        if (amount > 0) {
          for (const slot of [
            'head',
            'chest',
            'hands',
            'legs',
            'feet',
          ] as const)
            wear(
              activeEquipment(s, slot),
              0.5 * (1 - perkBonus(s, 'armorWearReduction')),
            );
          if (shielding)
            wear(
              activeEquipment(s, action.shieldHand ?? 'leftHand'),
              0.8 * (1 - perkBonus(s, 'armorWearReduction')),
            );
        }
        s.player.hp = clamp(s.player.hp - amount, 0, maxHp(s));
        if (s.player.hp <= 0) {
          s.dead = true;
          s.deathReason = 'Your journey ended in the wilds.';
          return done(
            'Your journey ended. Reload a checkpoint or an earlier save.',
          );
        }
        return { state: s, ok: true, message: '' };
      }
    case 'hand':
      if (!['shield', 'axe', 'ember'].includes(action.item))
        return fail('Unknown hand action.');
      if (action.hand === 'left' && action.item !== 'axe')
        s.leftHand = action.item;
      else if (action.hand === 'right' && action.item !== 'shield')
        s.rightHand = action.item;
      else return fail('That item cannot be equipped in this slot.');
      return done(
        'Equipped ' + action.item + ' in your ' + action.hand + ' hand.',
      );
    case 'succeed':
      return fail('Only an age-ending boss can begin the next incarnation.');
  }
}
export function parseSave(raw: string): State {
  let s: unknown;
  try {
    s = JSON.parse(raw);
  } catch {
    throw new Error(
      'This save is not valid JSON. Your existing save was not changed.',
    );
  }
  if (!s || typeof s !== 'object')
    throw new Error('This save is not a game state.');
  const source = s as Record<string, unknown>;
  if (![1, 2, 5, 6, 7, 8, 9, 10, 11, 12].includes(source.version as number))
    throw new Error(
      'Unsupported save version. Your existing save was not changed.',
    );
  const sourceVersion = source.version as number;
  if (
    sourceVersion >= 9
      ? source.worldRevision !== WORLD_REVISION
      : source.worldRevision !== undefined && source.worldRevision !== 1
  )
    throw new Error(
      'Unsupported world revision. Your existing save was not changed.',
    );
  const legacy = source.version === 1 || source.version === 2;
  if (
    ![7, 8, 9, 10, 11, 12].includes(source.version as number) &&
    'campaign' in source
  )
    throw new Error(
      'This older save uses an unrecognized campaign format. Your existing save was not changed.',
    );
  if (
    legacy &&
    ('equipment' in source ||
      'equipmentSlots' in source ||
      'storage' in source ||
      'projects' in source)
  )
    throw new Error(
      'This older save uses an unrecognized equipment or storage format. Your existing save was not changed.',
    );
  // Legacy fields exist only during conversion, never in an active v12 state.
  const candidate = s as State & {
    monster: { x: number; y: number; hp: number; looted: boolean };
    monsterDefeatedAt: number;
    combatEffects: CombatEffects & { boarSlow?: number };
  };
  if (
    sourceVersion < 12
      ? 'boars' in source
      : 'monster' in source || 'monsterDefeatedAt' in source
  )
    throw new Error(
      'Unrecognized wildlife data. Your existing save was not changed.',
    );
  if (
    sourceVersion < 11 &&
    Array.isArray(candidate.buildings) &&
    candidate.buildings.some(
      (b) => b && typeof b === 'object' && Object.hasOwn(b, 'construction'),
    )
  )
    throw new Error(
      'Unrecognized older construction data. Your existing save was preserved.',
    );
  if (sourceVersion < 10) {
    if (
      ['mastery', 'spellAssignments', 'combatEffects'].some(
        (key) => key in source,
      )
    )
      throw new Error(
        'This older save uses an unrecognized mechanics format. Your existing save was not changed.',
      );
    candidate.mastery = emptyMastery();
    candidate.spellAssignments = defaultSpellAssignments();
    candidate.combatEffects = { ...defaultCombatEffects(), boarSlow: 0 };
  }
  if (![6, 7, 8, 9, 10, 11, 12].includes(source.version as number)) {
    if ('storage' in source)
      throw new Error(
        'This older save uses an unrecognized storage format. Your existing save was not changed.',
      );
    candidate.storage = { inventory: emptyInventory(), equipment: [] };
  }
  const finite = (n: unknown, min = 0, max = 1e9) =>
    typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
  const obj = (n: unknown): n is Record<string, unknown> =>
    !!n && typeof n === 'object' && !Array.isArray(n);
  const nums = (n: unknown, keys: string[], min = 0, max = 1e9) =>
    obj(n) && keys.every((k) => finite(n[k], min, max));
  // Version-one saves predating the expanded overworld lack these entries.
  if (legacy && obj(candidate.inventory)) {
    for (const key of [
      'berries',
      'herbs',
      'copper',
      'meat',
      'hide',
      'leatherSheet',
      'leatherStrip',
      'copperIngot',
      'tin',
      'iron',
      'tinIngot',
      'bronzeIngot',
      'ironIngot',
      'buildingFittings',
      'healingPotion',
      'manaPotion',
    ] as const)
      if (!Object.hasOwn(candidate.inventory, key))
        candidate.inventory[key] = 0;
  }
  if (legacy) {
    if (obj(candidate.skills) && !Object.hasOwn(candidate.skills, 'crafting'))
      candidate.skills.crafting = 0;
    candidate.equipment = [];
    candidate.equipmentSlots = {};
    candidate.nextEquipmentId = 1;
    if (typeof candidate.axe === 'boolean') {
      const main = createEquipment(
        candidate,
        candidate.axe ? 'stone-axe' : 'rough-stone',
      );
      const shield = createEquipment(candidate, 'woven-shield');
      candidate.equipmentSlots = { rightHand: main.uid, leftHand: shield.uid };
    }
    if (
      source.version === 1 &&
      obj(candidate.monster) &&
      !Object.hasOwn(candidate.monster, 'looted')
    )
      candidate.monster.looted = candidate.monster.hp <= 0;
  }
  if (![7, 8, 9, 10, 11, 12].includes(source.version as number))
    candidate.campaign = newCampaign(candidate.era, legacyRunId(raw));
  if (![8, 9, 10, 11, 12].includes(source.version as number)) {
    if ('journey' in source)
      throw new Error(
        'Unrecognized older journey data. Your save was preserved.',
      );
    candidate.journey = newJourney(candidate.relations?.trust ?? 15);
  }
  if (sourceVersion < 9) migrateLegacyWorld(candidate, sourceVersion);
  if (sourceVersion < 12) {
    const effects = candidate.combatEffects;
    if (
      !nums(candidate.monster, ['x'], 0, MAP_WIDTH) ||
      !nums(candidate.monster, ['y'], 0, MAP_HEIGHT) ||
      !nums(candidate.monster, ['hp'], 0, 50) ||
      typeof candidate.monster.looted !== 'boolean' ||
      !finite(candidate.monsterDefeatedAt, -10000) ||
      !obj(effects) ||
      Object.keys(effects).length !== 4 ||
      !finite(effects.boarSlow, 0, 6)
    )
      throw new Error(
        'This save is damaged or from an unsupported version. Your existing save was not changed.',
      );
    const { boarSlow, ...sharedEffects } = effects;
    if (!validCombatEffects(sharedEffects))
      throw new Error(
        'This save is damaged or from an unsupported version. Your existing save was not changed.',
      );
    candidate.boars = newBoars();
    Object.assign(candidate.boars[0], {
      x: candidate.monster.x,
      y: candidate.monster.y,
      hp: candidate.monster.hp,
      looted: candidate.monster.looted,
      defeatedAt: candidate.monsterDefeatedAt,
      slow: boarSlow,
    });
    candidate.combatEffects = sharedEffects;
    delete source.monster;
    delete source.monsterDefeatedAt;
  }
  candidate.version = SAVE_VERSION;
  candidate.worldRevision = WORLD_REVISION;
  if (
    !validCampaign(candidate.campaign) ||
    !validJourney(candidate.journey, candidate) ||
    !validEquipmentState(candidate) ||
    !validStorageState(candidate) ||
    !(
      typeof candidate.race === 'string' && Object.hasOwn(RACES, candidate.race)
    ) ||
    typeof candidate.started !== 'boolean' ||
    typeof candidate.name !== 'string' ||
    candidate.name.length > 24 ||
    !finite(candidate.age, 0, 100) ||
    !finite(candidate.generation, 1, 10000) ||
    !['stone', 'bronze'].includes(candidate.era) ||
    typeof candidate.dead !== 'boolean' ||
    typeof candidate.deathReason !== 'string' ||
    !finite(candidate.clock) ||
    !finite(candidate.day, 1) ||
    !finite(candidate.xp) ||
    !finite(candidate.greatness) ||
    !finite(candidate.blessing, 0, 4) ||
    !finite(candidate.kills) ||
    !finite(candidate.trades) ||
    !validBoars(candidate.boars) ||
    !nums(candidate.player, ['x'], 0, MAP_WIDTH) ||
    !nums(candidate.player, ['y'], 0, MAP_HEIGHT) ||
    !nums(candidate.player, ['hp', 'mana', 'stamina'], 0, 1000) ||
    !nums(candidate.inventory, [...RESOURCES]) ||
    !nums(candidate.skills, [
      'gathering',
      'combat',
      'magic',
      'trade',
      'building',
      'crafting',
    ]) ||
    !validMastery(candidate.mastery, candidate.skills) ||
    !validSpellAssignments(candidate.spellAssignments) ||
    !Object.values(candidate.spellAssignments).every((spell) =>
      spellUnlocked(candidate, spell),
    ) ||
    !validCombatEffects(candidate.combatEffects) ||
    !nums(candidate.civ, ['prosperity', 'organization', 'food', 'safety']) ||
    !nums(
      candidate.relations,
      ['affection', 'trust', 'respect', 'fear'],
      -100,
      100,
    ) ||
    !['shield', 'ember'].includes(candidate.leftHand) ||
    !['axe', 'ember'].includes(candidate.rightHand) ||
    typeof candidate.axe !== 'boolean' ||
    !(candidate.spouse === null || typeof candidate.spouse === 'string') ||
    !Array.isArray(candidate.children) ||
    candidate.children.length > 30 ||
    !candidate.children.every(
      (c) =>
        obj(c) &&
        typeof c.name === 'string' &&
        c.name.length < 50 &&
        ['son', 'daughter'].includes(String(c.sex)) &&
        finite(c.age, 0, 200) &&
        typeof c.alive === 'boolean',
    ) ||
    !Array.isArray(candidate.buildings) ||
    candidate.buildings.length > 50 ||
    !candidate.buildings.every(
      (b) =>
        obj(b) &&
        typeof b.id === 'string' &&
        ['field', 'cottage', 'forge'].includes(String(b.kind)) &&
        finite(b.x, 2, LAND_MAX_X) &&
        finite(b.y, 2, LAND_MAX_Y) &&
        finite(b.condition, 0, 100) &&
        validConstruction(b as Building),
    ) ||
    !obj(candidate.resources) ||
    Object.keys(candidate.resources).length > 200 ||
    !Object.values(candidate.resources).every((n) => finite(n)) ||
    !Array.isArray(candidate.history) ||
    !candidate.history.every((v) => typeof v === 'string' && v.length < 300) ||
    !Array.isArray(candidate.log) ||
    candidate.log.length > 8 ||
    !candidate.log.every((v) => typeof v === 'string' && v.length < 500)
  )
    throw new Error(
      'This save is damaged or from an unsupported version. Your existing save was not changed.',
    );
  return candidate;
}
export class GameStore {
  state = newGame();
  listeners = new Set<() => void>();
  message = '';
  emit() {
    for (const fn of this.listeners) fn();
  }
  act(action: Action) {
    const result = applyAction(this.state, action);
    this.state = result.state;
    this.message = result.message;
    this.emit();
    return result;
  }
  start(race: Race, name: string) {
    this.state = newGame(race, name);
    this.state.started = true;
    this.emit();
  }
  save() {
    let saved = false;
    let checkpointSaved = false;
    const hasVictory = this.state.campaign.defeatedBosses.includes(
      FIRST_REGIONAL_BOSS.id,
    );
    try {
      const raw = JSON.stringify(this.state);
      parseSave(raw);
      const existing = localStorage.getItem(SAVE_KEY);
      if (
        existing &&
        (JSON.parse(existing) as { version?: number }).version !== SAVE_VERSION
      )
        throw new Error('Refusing to overwrite an unsupported save.');
      if (existing !== null) parseSave(existing);
      // A retry must repair both victory records. Ordinary manual saves leave
      // the pre-fight checkpoint intact; victory saves must never leave it stale.
      if (hasVictory) {
        this.writeCheckpoint(raw);
        checkpointSaved = true;
      }
      localStorage.setItem(SAVE_KEY, raw);
      saved = true;
      this.message = 'Your story is saved in this browser.';
    } catch (e) {
      const reason =
        e instanceof Error ? e.message : 'Browser storage is unavailable.';
      this.message = checkpointSaved
        ? 'Your victory checkpoint is saved, but the main save failed. Keep this session open and retry Save. ' +
          reason
        : hasVictory
          ? 'Victory could not be fully saved; the previous main save is unchanged. Keep this session open and retry Save. ' +
            reason
          : 'Saving failed. ' + reason;
    }
    this.emit();
    return saved;
  }
  hasCheckpoint() {
    try {
      const { checkpoint } = this.readCheckpoint();
      return (
        checkpoint.started &&
        !checkpoint.dead &&
        checkpoint.campaign.runId === this.state.campaign.runId &&
        this.checkpointRetainsVictories(checkpoint)
      );
    } catch {
      return false;
    }
  }
  saveCheckpoint() {
    try {
      const raw = JSON.stringify(this.state);
      this.writeCheckpoint(raw);
      this.message = 'Your checkpoint is saved in this browser.';
      this.emit();
      return true;
    } catch (e) {
      this.message =
        'Checkpoint could not be saved. ' +
        (e instanceof Error ? e.message : 'Browser storage is unavailable.');
      this.emit();
      return false;
    }
  }
  private writeCheckpoint(raw: string) {
    if (!this.state.started || this.state.dead)
      throw new Error('Only a living journey can create a checkpoint.');
    parseSave(raw);
    const existing = localStorage.getItem(CHECKPOINT_KEY);
    if (existing !== null) {
      let version: unknown;
      try {
        version = (JSON.parse(existing) as { version?: unknown })?.version;
      } catch {
        throw new Error(
          'The existing checkpoint is damaged and was preserved. Back up browser storage before repairing that checkpoint.',
        );
      }
      if (version !== SAVE_VERSION)
        throw new Error(
          'The existing checkpoint has an unsupported format and was preserved. Open it with a compatible game version before retrying.',
        );
      try {
        parseSave(existing);
      } catch {
        throw new Error(
          'The existing checkpoint is damaged and was preserved. Back up browser storage before repairing that checkpoint.',
        );
      }
    }
    if (existing !== raw) localStorage.setItem(CHECKPOINT_KEY, raw);
  }
  private checkpointRetainsVictories(checkpoint: State) {
    const retained = new Set(progressMarkers(checkpoint));
    return progressMarkers(this.state).every((id) => retained.has(id));
  }
  private readCheckpoint() {
    const key = [
      CHECKPOINT_KEY,
      'ascension.checkpoint.v11',
      'ascension.checkpoint.v10',
      'ascension.checkpoint.v9',
      'ascension.checkpoint.v8',
      'ascension.checkpoint.v7',
    ].find((candidate) => localStorage.getItem(candidate) !== null);
    if (!key) throw new Error('There is no checkpoint in this browser yet.');
    const raw = localStorage.getItem(key);
    if (raw === null)
      throw new Error('There is no checkpoint in this browser yet.');
    if (
      (JSON.parse(raw) as { version?: number }).version !==
      Number(key.match(/\.v(\d+)$/)?.[1])
    )
      throw new Error('This checkpoint has an unsupported format.');
    return { key, raw, checkpoint: parseSave(raw) };
  }
  loadCheckpoint() {
    try {
      const { key, raw, checkpoint: loaded } = this.readCheckpoint();
      if (!loaded.started || loaded.dead)
        throw new Error('This checkpoint does not contain a living journey.');
      if (loaded.campaign.runId !== this.state.campaign.runId)
        throw new Error('This checkpoint belongs to another journey.');
      if (!this.checkpointRetainsVictories(loaded))
        throw new Error(
          'This checkpoint predates a completed victory and was preserved. Use Load a previous save only if you intend to restore an earlier story.',
        );
      clearCombatEffects(loaded);
      if (key !== CHECKPOINT_KEY) {
        const backupKey = key + SAVE_BACKUP_SUFFIX;
        const backup = localStorage.getItem(backupKey);
        if (backup !== null && backup !== raw)
          throw new Error(
            'A different original checkpoint backup already exists.',
          );
        if (backup === null) localStorage.setItem(backupKey, raw);
        localStorage.setItem(CHECKPOINT_KEY, JSON.stringify(loaded));
      }
      this.state = loaded;
      this.message = 'Your checkpoint has been restored.';
      this.emit();
      return true;
    } catch (e) {
      this.message =
        e instanceof Error ? e.message : 'Could not load your checkpoint.';
      this.emit();
      return false;
    }
  }
  load() {
    try {
      const sourceKey = findSaveKey();
      const raw = sourceKey ? localStorage.getItem(sourceKey) : null;
      if (!raw)
        throw new Error('There is no saved lineage in this browser yet.');
      const loaded = parseSave(raw);
      if (
        sourceKey === SAVE_KEY &&
        (JSON.parse(raw) as { version?: number }).version !== SAVE_VERSION
      )
        throw new Error(
          'The current save has an unsupported schema. Your existing save was not changed.',
        );
      clearCombatEffects(loaded);
      if (
        sourceKey !== SAVE_KEY ||
        (JSON.parse(raw) as { version: number }).version !== SAVE_VERSION
      ) {
        const backupKey = sourceKey + SAVE_BACKUP_SUFFIX;
        const backup = localStorage.getItem(backupKey);
        if (backup !== null && backup !== raw)
          throw new Error(
            'A different original backup already exists. Your save was not changed.',
          );
        if (backup === null) localStorage.setItem(backupKey, raw);
        localStorage.setItem(SAVE_KEY, JSON.stringify(loaded));
      }
      this.state = loaded;
      this.message = 'Your saved story has been restored.';
      this.emit();
      return true;
    } catch (e) {
      this.message =
        e instanceof Error ? e.message : 'Could not load your save.';
      this.emit();
      return false;
    }
  }
}
