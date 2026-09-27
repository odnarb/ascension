import { describe, expect, it, afterEach, vi } from 'vitest';
import v1 from '../fixtures/save-v1.json';
import v2 from '../fixtures/save-v2.json';
import { standByResource } from './helpers/world-actions';
import {
  applyAction,
  GameStore,
  newGame,
  parseSave,
  SAVE_KEY,
  type Action,
  type State,
} from '../../src/model';
import {
  attackDamage,
  armorMultiplier,
  carrySpeed,
  carryWeight,
  conditionText,
  createEquipment,
  effectiveStat,
  equipmentInSlot,
  recipeFailure,
  totalArmor,
  toolFactor,
  wear,
} from '../../src/equipment';
import { ITEM_DEFS, RECIPES, type Recipe } from '../../src/items';
import {
  boarHome,
  distance,
  fixtures,
  staticPlacementBlocked,
  water,
} from '../../src/world';

function act(s: State, action: Action) {
  const result = applyAction(s, action);
  expect(result.ok, result.message).toBe(true);
  return result.state;
}
function at(s: State, station: string) {
  const f = fixtures.find((f) => f.kind === station)!;
  s.player.x = f.x - 0.9;
  s.player.y = f.y;
  return s;
}
function storage(entries: Record<string, string> = {}) {
  const map = new Map(Object.entries(entries));
  const mock = {
    getItem: vi.fn((key: string) => map.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      map.set(key, value);
    }),
  };
  vi.stubGlobal('localStorage', mock);
  return { map, mock };
}
afterEach(() => vi.unstubAllGlobals());

describe('equipment and crafting integration', () => {
  it('starts with individually owned starter equipment and counts equipped weight once', () => {
    let s = newGame();
    expect(attackDamage(s)).toBe(10);
    expect(totalArmor(s)).toBe(4);
    expect(carryWeight(s)).toBe(10);
    s = act(s, { type: 'unequip', slot: 'leftHand' });
    expect(carryWeight(s)).toBe(10);
    expect(totalArmor(s)).toBe(0);
    s.inventory.coin = 10000;
    expect(carryWeight(s)).toBe(10);
    s.inventory.wood = 95;
    expect(carryWeight(s)).toBe(200);
    expect(carrySpeed(s)).toBe(0.5);
    s.inventory.wood = 1000;
    expect(carrySpeed(s)).toBe(0.35);
  });
  it('provides a leather-free first weapon and creates distinct Basic equipment repeatedly', () => {
    let s = newGame();
    s.inventory.wood = 4;
    s = act(s, { type: 'craftRecipe', recipeId: 'wooden-club' });
    s = act(s, { type: 'craftRecipe', recipeId: 'wooden-club' });
    const clubs = s.equipment.filter((e) => e.itemId === 'wooden-club');
    expect(clubs).toHaveLength(2);
    expect(new Set(clubs.map((e) => e.uid)).size).toBe(2);
    expect(
      clubs.every((e) => e.quality === 'Basic' && e.condition === 100),
    ).toBe(true);
    expect(s.inventory.wood).toBe(0);
    expect(s.skills.crafting).toBe(10);
  });
  it('tans either sheets or strips, and does not award processing XP', () => {
    let s = at(newGame(), 'tanningRack');
    s.inventory.hide = 1;
    s = act(s, { type: 'craftRecipe', recipeId: 'hideStrips' });
    expect(s.inventory.leatherStrip).toBe(4);
    expect(s.inventory.leatherSheet).toBe(0);
    expect(s.skills.crafting).toBe(0);
    expect(s.xp).toBe(0);
    const failed = applyAction(s, {
      type: 'craftRecipe',
      recipeId: 'hideSheet',
    });
    expect(failed.ok).toBe(false);
    expect(failed.state).toBe(s);
  });
  it('rejects remote workshops and unknown recipes without changing state', () => {
    const s = newGame();
    s.inventory.hide = 10;
    for (const recipeId of ['hideSheet', 'missing', '__proto__']) {
      const before = structuredClone(s),
        result = applyAction(s, { type: 'craftRecipe', recipeId });
      expect(result.ok).toBe(false);
      expect(result.state).toBe(s);
      expect(s).toEqual(before);
    }
  });
  it('uses a nearby owned forge, while remote forges and other property kinds cannot supply that station', () => {
    const s = newGame();
    s.buildings = [
      { id: 'family-forge', kind: 'forge', x: 24, y: 32, condition: 100 },
    ];
    Object.assign(s.player, { x: 24, y: 31 });
    s.inventory.ironIngot = 20;
    s.inventory.leatherStrip = 20;
    s.inventory.wood = 20;
    const crafted = applyAction(s, {
      type: 'craftRecipe',
      recipeId: 'iron-axe',
    });
    expect(crafted.ok, crafted.message).toBe(true);
    expect(crafted.state.equipment.at(-1)?.itemId).toBe('iron-axe');
    for (const kind of ['cottage', 'field'] as const) {
      const wrong = structuredClone(s);
      wrong.buildings[0].kind = kind;
      expect(
        applyAction(wrong, { type: 'craftRecipe', recipeId: 'iron-axe' }).state,
      ).toBe(wrong);
    }
    const remote = structuredClone(s);
    remote.player.y = 28;
    expect(
      applyAction(remote, { type: 'craftRecipe', recipeId: 'iron-axe' }).state,
    ).toBe(remote);
  });
  it('validates output and aggregated ingredient quantities before mutation', () => {
    const s = at(newGame(), 'tanningRack');
    s.inventory.hide = 3;
    const r = RECIPES.find((r) => r.id === 'hideSheet')!;
    for (const outputQty of [0, -1, 0.5, NaN, Infinity])
      expect(recipeFailure(s, { ...r, outputQty })).toBeTruthy();
    for (const quantity of [0, -1, 0.5, NaN, Infinity])
      expect(
        recipeFailure(s, { ...r, ingredients: [{ itemId: 'hide', quantity }] }),
      ).toBeTruthy();
    const duplicated: Recipe = {
      ...r,
      ingredients: [
        { itemId: 'hide', quantity: 2 },
        { itemId: 'hide', quantity: 2 },
      ],
    };
    expect(recipeFailure(s, duplicated)).toBeTruthy();
    expect(s.inventory.hide).toBe(3);
  });
  it('moves one UID between compatible hands, replaces gear into the pack and rejects invalid slots', () => {
    let s = newGame();
    const uid = s.equipment[0].uid;
    s = act(s, { type: 'equip', uid, slot: 'leftHand' });
    expect(s.equipmentSlots.rightHand).toBeUndefined();
    expect(s.equipmentSlots.leftHand).toBe(uid);
    expect(s.equipment).toHaveLength(2);
    expect(attackDamage(s, 'leftHand')).toBe(10);
    expect(applyAction(s, { type: 'equip', uid, slot: 'head' }).ok).toBe(false);
    const ring = createEquipment(s, 'bronze-ring');
    s = act(s, { type: 'equip', uid: ring.uid, slot: 'ring2' });
    expect(s.equipmentSlots.ring2).toBe(ring.uid);
  });
  it('derives condition and quality stats, keeps broken items equipped, and repairs the same UID', () => {
    let s = at(newGame(), 'grindstone');
    const item = s.equipment[0];
    item.itemId = 'iron-axe';
    item.quality = 'Fine';
    item.condition = 50;
    s.inventory.ironIngot = 1;
    expect(effectiveStat(item, 'damage')).toBe(24);
    item.condition = 0;
    expect(attackDamage(s)).toBe(4);
    expect(s.equipmentSlots.rightHand).toBe(item.uid);
    s = act(s, { type: 'maintain', uid: item.uid, operation: 'repair' });
    expect(equipmentInSlot(s, 'rightHand')).toEqual({
      ...item,
      condition: 100,
    });
    expect(attackDamage(s)).toBe(34);
    expect(s.inventory.ironIngot).toBe(0);
    expect(s.skills.crafting).toBe(2);
    const failed = applyAction(s, {
      type: 'maintain',
      uid: item.uid,
      operation: 'repair',
    });
    expect(failed.ok).toBe(false);
    expect(failed.state).toBe(s);
    expect(conditionText(99.999)).toBe('99.9%');
  });
  it('uses exactly one leather sheet for armor repair, never strips', () => {
    let s = at(newGame(), 'workbench');
    const e = createEquipment(s, 'leather-helmet');
    e.condition = 45;
    s.inventory.leatherStrip = 10;
    expect(
      applyAction(s, { type: 'maintain', uid: e.uid, operation: 'repair' }).ok,
    ).toBe(false);
    s.inventory.leatherSheet = 1;
    s = act(s, { type: 'maintain', uid: e.uid, operation: 'repair' });
    expect(s.inventory.leatherSheet).toBe(0);
    expect(s.inventory.leatherStrip).toBe(10);
  });
  it('requires target-tier XP and current-index-plus-one materials, restoring condition and retaining assignment', () => {
    let s = at(newGame(), 'grindstone');
    const e = createEquipment(s, 'stone-axe');
    e.condition = 12;
    s.inventory.stone = 10;
    s = act(s, { type: 'equip', uid: e.uid, slot: 'rightHand' });
    s.skills.crafting = 19;
    expect(
      applyAction(s, { type: 'maintain', uid: e.uid, operation: 'improve' }).ok,
    ).toBe(false);
    s.skills.crafting = 20;
    s = act(s, { type: 'maintain', uid: e.uid, operation: 'improve' });
    expect(equipmentInSlot(s, 'rightHand')).toMatchObject({
      uid: e.uid,
      quality: 'Fine',
      condition: 100,
    });
    expect(s.inventory.stone).toBe(9);
    expect(s.skills.crafting).toBe(22);
    s.skills.crafting = 40;
    s = act(s, { type: 'maintain', uid: e.uid, operation: 'improve' });
    expect(s.inventory.stone).toBe(7);
    expect(s.skills.crafting).toBe(42);
    s.equipment.find((x) => x.uid === e.uid)!.quality = 'Legendary';
    expect(
      applyAction(s, { type: 'maintain', uid: e.uid, operation: 'improve' }).ok,
    ).toBe(false);
  });
  it('applies armor mitigation and damage wear, while broken shields cannot block', () => {
    let s = newGame();
    const armor = createEquipment(s, 'leather-armor');
    s = act(s, { type: 'equip', uid: armor.uid, slot: 'chest' });
    const expected = (14 * 100) / (100 + 2 * 14);
    expect(armorMultiplier(s)).toBeCloseTo(100 / 128);
    s = act(s, { type: 'damage', amount: 14 });
    expect(s.player.hp).toBeCloseTo(100 - expected);
    expect(equipmentInSlot(s, 'chest')!.condition).toBe(99.5);
    equipmentInSlot(s, 'leftHand')!.condition = 0;
    const before = s.player.hp,
      multiplier = armorMultiplier(s);
    s = act(s, { type: 'damage', amount: 14, blocked: true });
    expect(s.player.hp).toBeCloseTo(before - 14 * multiplier);
  });
  it('supports shielding in the alternate hand without wearing the other hand', () => {
    let s = newGame();
    const shield = s.equipment[1].uid;
    s = act(s, { type: 'equip', uid: shield, slot: 'rightHand' });
    s = act(s, {
      type: 'damage',
      amount: 14,
      blocked: true,
      shieldHand: 'rightHand',
    });
    expect(s.player.hp).toBeCloseTo(100 - (3 * 100) / 108);
    expect(equipmentInSlot(s, 'rightHand')!.condition).toBe(99.2);
    expect(s.equipment[0].condition).toBe(100);
  });
  it('wears only a matching active tool on successful gathering and preserves it on rejected repeats', () => {
    let s = newGame();
    const axe = createEquipment(s, 'stone-axe');
    s = act(s, { type: 'equip', uid: axe.uid, slot: 'leftHand' });
    expect(toolFactor(s, 'wood')).toBe(1.35);
    expect(toolFactor(s, 'stone')).toBe(1);
    standByResource(s, 'tree-0');
    s = act(s, { type: 'gather', kind: 'wood', id: 'tree-0' });
    expect(equipmentInSlot(s, 'leftHand')!.condition).toBe(99);
    expect(
      applyAction(s, { type: 'gather', kind: 'wood', id: 'tree-0' }).state,
    ).toBe(s);
    s = act(s, { type: 'hand', hand: 'left', item: 'ember' });
    expect(toolFactor(s, 'wood')).toBe(1);
    wear(equipmentInSlot(s, 'leftHand'), 999);
    expect(equipmentInSlot(s, 'leftHand')!.condition).toBe(0);
  });
  it('retains numeric catalog and recipe examples', () => {
    expect(Object.keys(ITEM_DEFS)).toHaveLength(59);
    expect(RECIPES).toHaveLength(45);
    expect(ITEM_DEFS['iron-axe']).toMatchObject({
      damage: 28,
      weight: 2.5,
      baseValue: 58,
    });
    expect(RECIPES.find((r) => r.id === 'alloyBronze')).toMatchObject({
      outputQty: 4,
      ingredients: [
        { itemId: 'copperIngot', quantity: 3 },
        { itemId: 'tinIngot', quantity: 1 },
      ],
    });
  });
});

describe('equipment save compatibility', () => {
  it('preserves a crafting skill already present in an older save', () => {
    const old = { ...v2, skills: { ...v2.skills, crafting: 37 } };
    expect(parseSave(JSON.stringify(old)).skills.crafting).toBe(37);
  });
  it('keeps malformed current saves intact and explains invalid JSON', () => {
    const { map, mock } = storage({ [SAVE_KEY]: '{' }),
      store = new GameStore();
    expect(store.load()).toBe(false);
    expect(store.message).toContain('not valid JSON');
    expect(map.get(SAVE_KEY)).toBe('{');
    expect(mock.setItem).not.toHaveBeenCalled();
  });
  it.each([v1, v2])(
    'migrates a frozen older save once without losing possessions or progress',
    (old) => {
      const raw = JSON.stringify(old),
        s = parseSave(raw);
      expect(s.version).toBe(12);
      expect(s.equipment).toHaveLength(2);
      expect(equipmentInSlot(s, 'rightHand')!.itemId).toBe('stone-axe');
      for (const [key, value] of Object.entries(old.inventory))
        expect(s.inventory[key as keyof State['inventory']]).toBe(value);
      for (const key of [
        'name',
        'race',
        'clock',
        'day',
        'age',
        'children',
        'resources',
        'xp',
        'greatness',
        'leftHand',
        'rightHand',
      ] as const)
        expect(s[key]).toEqual(old[key]);
      expect(
        s.buildings.map(({ id, kind, condition }) => ({ id, kind, condition })),
      ).toEqual(
        old.buildings.map(({ id, kind, condition }) => ({
          id,
          kind,
          condition,
        })),
      );
      for (const b of s.buildings)
        expect(staticPlacementBlocked(b.x, b.y, [], true)).toBe(false);
      expect(s.boars[0].hp).toBe(old.monster.hp);
      expect(distance(s.boars[0], boarHome)).toBeLessThanOrEqual(5);
      expect(water(s.boars[0].x, s.boars[0].y)).toBe(false);
      expect(s.history.slice(0, old.history.length)).toEqual(old.history);
      expect(s.skills.building).toBe(27);
      expect(s.skills.crafting).toBe(0);
      expect(s.boars[0].looted).toBe(old.version === 1);
      expect(parseSave(JSON.stringify(s))).toEqual(s);
      expect(JSON.stringify(old)).toBe(raw);
    },
  );
  it('round-trips damaged/improved gear, alternate assignments and inactive spell hands exactly', () => {
    let s = newGame();
    s.equipment[0].quality = 'Epic';
    s.equipment[0].condition = 34.75;
    s = act(s, { type: 'equip', uid: s.equipment[0].uid, slot: 'leftHand' });
    s = act(s, { type: 'hand', hand: 'left', item: 'ember' });
    expect(parseSave(JSON.stringify(s))).toEqual(s);
  });
  it('rejects corrupt identities, slots, quantities, condition and future formats', () => {
    const mutate = [
      (s: State) => {
        s.equipment.push({ ...s.equipment[0] });
      },
      (s: State) => {
        s.equipmentSlots.head = s.equipment[0].uid;
      },
      (s: State) => {
        s.equipmentSlots.rightHand = 'missing';
      },
      (s: State) => {
        s.equipment[0].condition = NaN;
      },
      (s: State) => {
        s.inventory.stone = 0.5;
      },
      (s: State) => {
        s.nextEquipmentId = 1;
      },
    ];
    for (const edit of mutate) {
      const s = newGame();
      edit(s);
      expect(() => parseSave(JSON.stringify(s))).toThrow();
    }
    for (const version of [3, 4, 13, 999])
      expect(() =>
        parseSave(JSON.stringify({ ...newGame(), version })),
      ).toThrow();
  });
  it('backs up the exact original and writes the converted save only once', () => {
    const raw = JSON.stringify(v2, null, 4),
      { map, mock } = storage({ 'ascension.save.v3': raw }),
      store = new GameStore();
    expect(store.load()).toBe(true);
    expect(map.get('ascension.save.v3')).toBe(raw);
    expect(map.get('ascension.save.v3.backup.wildlife-v12')).toBe(raw);
    const current = map.get(SAVE_KEY);
    mock.setItem.mockClear();
    expect(store.load()).toBe(true);
    expect(mock.setItem).not.toHaveBeenCalled();
    expect(map.get(SAVE_KEY)).toBe(current);
  });
  it('preserves the source and live state if backup or converted-save writing fails', () => {
    for (const failKey of ['ascension.save.v3.backup.wildlife-v12', SAVE_KEY]) {
      const raw = JSON.stringify(v2),
        { map, mock } = storage({ 'ascension.save.v3': raw }),
        store = new GameStore(),
        before = structuredClone(store.state);
      mock.setItem.mockImplementation((key, value) => {
        if (key === failKey) throw Error('Full');
        map.set(key, value);
      });
      expect(store.load()).toBe(false);
      expect(store.state).toEqual(before);
      expect(map.get('ascension.save.v3')).toBe(raw);
      expect(map.has(SAVE_KEY)).toBe(false);
    }
  });
  it('does not fall back to an older save when the newest is invalid', () => {
    const { mock } = storage({
        [SAVE_KEY]: '{"version":99}',
        'ascension.save.v3': JSON.stringify(v2),
      }),
      store = new GameStore();
    expect(store.load()).toBe(false);
    expect(mock.setItem).not.toHaveBeenCalled();
    expect(store.state.started).toBe(false);
  });
});
