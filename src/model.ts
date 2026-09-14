import { LAND_MAX, MAP_SIZE, water, boarHome } from './world';
import { RESOURCES, type Resource } from './items';
import {
  armorMultiplier,
  createEquipment,
  equipmentAction,
  gatheringTool,
  wear,
  validEquipmentState,
  activeEquipment,
  effectiveStat,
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
export const SAVE_KEY = 'ascension.save.v6';
export const SAVE_KEYS = [
  SAVE_KEY,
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
};
export type State = {
  version: 6;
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
  monsterDefeatedAt: number;
  monster: { x: number; y: number; hp: number; looted: boolean };
  log: string[];
};
type TradeOffer = Exclude<Resource, 'coin'> | 'donate' | 'restitution';
export const TRADE_RECEIPTS: Partial<Record<Resource, number>> = {
  wood: 4,
  stone: 4,
  berries: 3,
  herbs: 4,
  copper: 6,
  meat: 5,
  hide: 9,
  leatherSheet: 10,
  leatherStrip: 3,
  copperIngot: 14,
};
export type Action =
  | EquipmentAction
  | PossessionAction
  | { type: 'gather'; kind: Gatherable; id: string }
  | {
      type: 'trade';
      offer: TradeOffer;
    }
  | { type: 'craft' }
  | { type: 'build'; kind: BuildingKind; x: number; y: number }
  | { type: 'harvest'; id: string }
  | { type: 'harvestRemains'; id: 'boar' }
  | {
      type: 'process';
      recipe: 'hideSheet' | 'hideStrips' | 'sheetStrips' | 'smeltCopper';
    }
  | { type: 'kill' }
  | { type: 'year' }
  | { type: 'harmNpc'; name?: string }
  | { type: 'rest'; years: number }
  | {
      type: 'damage';
      amount: number;
      blocked?: boolean;
      shieldHand?: 'leftHand' | 'rightHand';
    }
  | { type: 'hand'; hand: 'left' | 'right'; item: 'shield' | 'axe' | 'ember' }
  | { type: 'succeed'; advance: boolean };
export type Outcome = { state: State; ok: boolean; message: string };
export const clamp = (n: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, n));
export function newGame(race: Race = 'human', name = 'Alden'): State {
  return {
    version: 6,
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
      x: 10,
      y: 12,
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
    monsterDefeatedAt: -9999,
    monster: { ...boarHome, hp: 50, looted: false },
    log: ['You arrive at Ember Glen with a few stones and a name to make.'],
  };
}
export const maxHp = (s: State) => RACES[s.race].hp + s.blessing * 5;
export const maxMana = (s: State) => RACES[s.race].mana;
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
  return [
    {
      label: 'Leave a legacy',
      detail: s.greatness + ' / 40 greatness',
      done: s.greatness >= 40,
    },
    {
      label: 'Establish a homestead',
      detail: 'Build a cottage and a field',
      done:
        s.buildings.some((b) => b.kind === 'cottage') &&
        s.buildings.some((b) => b.kind === 'field'),
    },
    {
      label: 'Discover metalworking',
      detail: 'Build a forge',
      done: s.buildings.some((b) => b.kind === 'forge'),
    },
    {
      label: 'Keep the village thriving',
      detail: '5 food · 50 organization · trust above 0',
      done:
        s.civ.food >= 5 && s.civ.organization >= 50 && s.relations.trust > 0,
    },
    {
      label: 'Secure your lineage',
      detail: heir(s)
        ? heir(s)!.name + ' will inherit'
        : 'Raise a surviving child',
      done: !!heir(s),
    },
  ];
}
export const canAdvance = (s: State) =>
  s.era === 'stone' && readiness(s).every((r) => r.done);
export function note(s: State, message: string) {
  s.log = [message, ...s.log].slice(0, 8);
}
function earn(s: State, skill: Skill, amount: number, greatness: number) {
  s.skills[skill] += amount;
  s.xp += Math.ceil(amount * (s.race === 'human' ? 1.15 : 1));
  s.greatness += greatness;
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
    family(s);
    return { state: s, ok: true, message };
  };
  if (s.dead && action.type !== 'succeed')
    return fail('This life has ended. Choose a successor or load a save.');
  switch (action.type) {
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
      if ((s.resources[action.id] ?? 0) > s.clock)
        return fail('This resource needs time to recover.');
      const amount =
        3 +
        ((action.kind === 'stone' && s.race === 'dwarf') ||
        (action.kind === 'wood' && s.race === 'gnome')
          ? 1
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
      s.inventory[action.kind] += amount;
      wear(gatheringTool(s, action.kind), 1);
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
      const receipt = TRADE_RECEIPTS[action.offer as Resource];
      if (receipt !== undefined) {
        const item = action.offer as Resource;
        if (s.inventory[item] < 3)
          return fail('You need 3 ' + item + ' to trade.');
        s.inventory[item] -= 3;
        const coins = receipt + (s.race === 'halfling' ? 1 : 0);
        s.inventory.coin += coins;
        s.trades++;
        s.civ.prosperity = clamp(s.civ.prosperity + 2);
        s.relations.trust = clamp(s.relations.trust + 2);
        earn(s, 'trade', 4, 0);
        return done('Sold 3 ' + item + ' for ' + coins + ' coin.');
      }
      if (action.offer === 'grain') {
        if (s.inventory.coin < 3)
          return fail('You need 3 coin for a sack of grain.');
        s.inventory.coin -= 3;
        s.inventory.grain += 3;
        return done('Bought 3 grain. Plant a field or share food.');
      }
      if (action.offer === 'donate') {
        if (s.inventory.grain < 3)
          return fail('You need 3 grain to share with the village.');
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
      return done('You make amends. Toren is willing to hear you again.');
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
      if (s.buildings.some((b) => b.kind === action.kind))
        return fail('You have already built this improvement.');
      if (
        !Number.isFinite(action.x) ||
        !Number.isFinite(action.y) ||
        action.x < 2 ||
        action.x > LAND_MAX ||
        action.y < 2 ||
        action.y > LAND_MAX ||
        water(action.x, action.y)
      )
        return fail('Choose a clear site inside the settlement.');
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
      });
      if (action.kind === 'field')
        s.resources['harvest:' + action.kind] = s.clock + 25;
      s.civ.organization = clamp(s.civ.organization + 8);
      s.civ.prosperity = clamp(s.civ.prosperity + 5);
      earn(s, 'building', 8, action.kind === 'forge' ? 10 : 6);
      return done(
        action.kind === 'forge'
          ? 'The forge hearth glows. Metalworking begins.'
          : action.kind === 'field'
            ? 'Seeds are planted. Return after the field grows.'
            : 'Your cottage stands. A place for the next generation.',
      );
    }
    case 'harvest': {
      const field = s.buildings.find(
        (b) => b.id === action.id && b.kind === 'field',
      );
      if (!field) return fail('There is no field here.');
      const key = 'harvest:' + action.id;
      if ((s.resources[key] ?? 0) > s.clock)
        return fail('The grain is still growing.');
      s.resources[key] = s.clock + 25;
      s.inventory.grain += 4;
      s.civ.food += 2;
      earn(s, 'gathering', 4, 2);
      return done('Harvested 4 grain. The village stores 2 food.');
    }
    case 'harvestRemains':
      if (s.monster.hp > 0 || s.monster.looted)
        return fail('There are no usable remains here.');
      s.monster.looted = true;
      s.inventory.meat += 3;
      s.inventory.hide += 2;
      earn(s, 'gathering', 2, 0);
      return done('Harvested 3 meat and 2 hides from the boar.');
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
      s.kills++;
      s.monsterDefeatedAt = s.clock;
      s.inventory.coin += 3;
      s.civ.safety = clamp(s.civ.safety + 10);
      earn(s, 'combat', 12, 5);
      return done(
        'The wild boar falls. +12 experience · +3 coin · safer roads.',
      );
    case 'harmNpc':
      s.relations.trust = clamp(s.relations.trust - 30, -100);
      s.relations.affection = clamp(s.relations.affection - 20, -100);
      s.relations.fear = clamp(s.relations.fear + 25);
      s.civ.organization = clamp(s.civ.organization - 15);
      s.greatness = Math.max(0, s.greatness - 8);
      return done(
        (action.name ?? 'Toren') +
          ' recoils. Word spreads. Trust and village organization suffer.',
      );
    case 'rest': {
      const years = clamp(Math.floor(action.years), 1, 10);
      s.age = Math.min(100, s.age + years);
      s.day += years;
      s.clock += years * 10;
      for (const c of s.children) {
        c.age += years;
        if (c.age >= 100) c.alive = false;
      }
      s.player.hp = maxHp(s);
      s.player.mana = maxMana(s);
      s.player.stamina = 100;
      if (s.age >= 100) {
        s.dead = true;
        s.deathReason = 'After a long life, your story becomes a legacy.';
        return done('Your life has ended. What will your family become?');
      }
      return done(
        years +
          ' peaceful year' +
          (years > 1 ? 's' : '') +
          ' pass. You return rested.',
      );
    }
    case 'damage':
      if (!Number.isFinite(action.amount) || action.amount < 0)
        return fail('Invalid damage.');
      {
        const shielding =
          action.blocked &&
          effectiveStat(
            activeEquipment(s, action.shieldHand ?? 'leftHand'),
            'armor',
          ) > 0;
        const amount =
          action.amount * armorMultiplier(s) * (shielding ? 3 / 14 : 1);
        if (amount > 0) {
          for (const slot of [
            'head',
            'chest',
            'hands',
            'legs',
            'feet',
          ] as const)
            wear(activeEquipment(s, slot), 0.5);
          if (shielding)
            wear(activeEquipment(s, action.shieldHand ?? 'leftHand'), 0.8);
        }
        s.player.hp = clamp(s.player.hp - amount, 0, maxHp(s));
        if (s.player.hp <= 0) {
          s.dead = true;
          s.deathReason = 'Your journey ended in the wilds.';
          return done('Your life has ended. Your legacy may live on.');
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
    case 'succeed': {
      if (!s.dead) return fail('Succession begins when this life ends.');
      const child = heir(s);
      if (!child)
        return fail('No surviving children. This family line has ended.');
      if (action.advance && !canAdvance(s))
        return fail('The civilization is not ready for the next age.');
      const oldName = s.name;
      const oldAge = s.age;
      s.history.push(
        oldName + ' · ' + oldAge + ' years · ' + s.greatness + ' greatness',
      );
      s.name = child.name;
      s.age = Math.max(18, child.age);
      s.generation++;
      s.dead = false;
      s.deathReason = '';
      s.blessing = Math.min(4, s.blessing + 1);
      s.spouse = null;
      s.children = [];
      s.greatness = 0;
      // Skills, equipment and possessions remain in the family.
      s.player = { x: 10, y: 12, hp: maxHp(s), mana: maxMana(s), stamina: 100 };
      if (action.advance) {
        s.era = 'bronze';
        s.day += 30;
        s.civ.prosperity = clamp(s.civ.prosperity + 15);
        s.buildings = s.buildings.map((b) => ({
          ...b,
          condition: clamp(
            (s.civ.prosperity + s.civ.organization) / 2,
            30,
            100,
          ),
        }));
      }
      s.resources = {};
      s.monsterDefeatedAt = s.clock;
      s.monster = { ...boarHome, hp: 50, looted: false };
      s.log = [];
      return done(
        action.advance
          ? 'The Bronze Age dawns. Your name is new; your legacy is ancient.'
          : 'A new generation steps into a familiar world. ' +
              oldName +
              ' is remembered.',
      );
    }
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
  if (![1, 2, 5, 6].includes(source.version as number))
    throw new Error(
      'Unsupported save version. Your existing save was not changed.',
    );
  const legacy = source.version === 1 || source.version === 2;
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
  const candidate = s as State;
  if (source.version !== 6) {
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
  candidate.version = 6;
  if (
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
    !finite(candidate.monsterDefeatedAt, -10000) ||
    !nums(candidate.player, ['x', 'y'], 0, MAP_SIZE) ||
    !nums(candidate.player, ['hp', 'mana', 'stamina'], 0, 1000) ||
    !nums(candidate.monster, ['x', 'y'], 0, MAP_SIZE) ||
    !nums(candidate.monster, ['hp'], 0, 50) ||
    typeof candidate.monster.looted !== 'boolean' ||
    !nums(candidate.inventory, [...RESOURCES]) ||
    !nums(candidate.skills, [
      'gathering',
      'combat',
      'magic',
      'trade',
      'building',
      'crafting',
    ]) ||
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
        finite(b.x, 2, LAND_MAX) &&
        finite(b.y, 2, LAND_MAX) &&
        finite(b.condition, 0, 100),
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
    try {
      const raw = JSON.stringify(this.state);
      parseSave(raw);
      const existing = localStorage.getItem(SAVE_KEY);
      if (
        existing &&
        (JSON.parse(existing) as { version?: number }).version !== 6
      )
        throw new Error('Refusing to overwrite an unsupported save.');
      localStorage.setItem(SAVE_KEY, raw);
      saved = true;
      this.message = 'Your story is saved in this browser.';
    } catch {
      this.message =
        'Saving failed. Browser storage may be full or unavailable.';
    }
    this.emit();
    return saved;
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
        (JSON.parse(raw) as { version?: number }).version !== 6
      )
        throw new Error(
          'The current save has an unsupported schema. Your existing save was not changed.',
        );
      if (
        sourceKey !== SAVE_KEY ||
        (JSON.parse(raw) as { version: number }).version !== 6
      ) {
        const backupKey = sourceKey + '.backup.storage-v6';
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
