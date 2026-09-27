import { describe, expect, it } from 'vitest';
import {
  applyAction,
  newGame,
  parseSave,
  type Action,
  type State,
} from '../../src/model';
import { createEquipment } from '../../src/equipment';
import {
  countFits,
  MAX_EQUIPMENT_COUNT,
  MAX_RESOURCE_COUNT,
  resourceOutputFailure,
} from '../../src/inventory-capacity';
import { fixtures, trader } from '../../src/world';

const maximum = MAX_RESOURCE_COUNT;

function rejected(s: State, action: Action) {
  const before = structuredClone(s);
  const result = applyAction(s, action);
  expect(result.ok, result.message).toBe(false);
  expect(result.state).toBe(s);
  expect(result.state).toEqual(before);
  return result;
}

function atStation(kind: 'tanningRack' | 'smelter') {
  const s = newGame();
  const station = fixtures.find((f) => f.kind === kind)!;
  Object.assign(s.player, { x: station.x - 0.9, y: station.y });
  return s;
}

function fieldState() {
  const s = newGame();
  s.buildings = [{ id: 'field', kind: 'field', x: 23, y: 33, condition: 100 }];
  Object.assign(s.player, { x: 23, y: 31.5 });
  return s;
}

function boarState() {
  const s = newGame();
  Object.assign(s.player, { x: s.boars[0].x - 0.9, y: s.boars[0].y });
  return s;
}

describe('save-safe production capacity', () => {
  it('accepts exact resource limits, including ingredients consumed from the output stack', () => {
    expect(countFits(maximum - 4, 4)).toBe(true);
    expect(countFits(maximum, 4, 4)).toBe(true);
    expect(countFits(4.5, 1)).toBe(true);
    expect(countFits(maximum, 4, 3)).toBe(false);
    for (const current of [-1, NaN, Infinity, maximum + 1])
      expect(countFits(current, 1)).toBe(false);
    for (const amount of [-1, 0.5, NaN, Infinity]) {
      expect(countFits(4, amount)).toBe(false);
      expect(countFits(4, 1, amount)).toBe(false);
    }
    expect(countFits(4, 1, 5)).toBe(false);
  });

  it('checks every resource in a bundle without changing the inventory', () => {
    const s = newGame();
    s.inventory.meat = maximum - 3;
    s.inventory.hide = maximum - 1;
    const before = structuredClone(s.inventory);
    expect(resourceOutputFailure(s.inventory, { meat: 3, hide: 2 })).toMatch(
      /hide/i,
    );
    expect(s.inventory).toEqual(before);
  });

  it('rejects tanning overflow without consuming hides or awarding practice', () => {
    const s = atStation('tanningRack');
    s.inventory.hide = 1;
    s.inventory.leatherStrip = maximum - 3;
    expect(
      rejected(s, { type: 'craftRecipe', recipeId: 'hideStrips' }).message,
    ).toMatch(/make room/i);
    s.inventory.leatherStrip--;
    const result = applyAction(s, {
      type: 'craftRecipe',
      recipeId: 'hideStrips',
    });
    expect(result.ok, result.message).toBe(true);
    expect(result.state.inventory.leatherStrip).toBe(maximum);
    expect(result.state.inventory.hide).toBe(0);
    expect(result.state.skills.crafting).toBe(0);
    expect(parseSave(JSON.stringify(result.state))).toEqual(result.state);
  });

  it('rejects legacy processing overflow and retains both copper ore', () => {
    const s = atStation('smelter');
    s.inventory.copper = 2;
    s.inventory.copperIngot = maximum;
    rejected(s, { type: 'process', recipe: 'smeltCopper' });
    s.inventory.copperIngot--;
    const result = applyAction(s, { type: 'process', recipe: 'smeltCopper' });
    expect(result.ok, result.message).toBe(true);
    expect(result.state.inventory.copperIngot).toBe(maximum);
    expect(result.state.inventory.copper).toBe(0);
    expect(parseSave(JSON.stringify(result.state))).toEqual(result.state);
  });

  it('counts stored equipment before crafting and keeps the final supported identity saveable', () => {
    const s = newGame();
    s.buildings = [
      { id: 'cottage', kind: 'cottage', x: 23, y: 33, condition: 100 },
    ];
    while (s.equipment.length < MAX_EQUIPMENT_COUNT - 1)
      createEquipment(s, 'wooden-club');
    s.storage.equipment = s.equipment.splice(2);
    s.inventory.wood = 4;
    const result = applyAction(s, {
      type: 'craftRecipe',
      recipeId: 'wooden-club',
    });
    expect(result.ok, result.message).toBe(true);
    expect(
      result.state.equipment.length + result.state.storage.equipment.length,
    ).toBe(MAX_EQUIPMENT_COUNT);
    expect(result.state.inventory.wood).toBe(2);
    expect(parseSave(JSON.stringify(result.state))).toEqual(result.state);
    expect(
      rejected(result.state, { type: 'craftRecipe', recipeId: 'wooden-club' })
        .message,
    ).toMatch(/satchel and storage/i);
  });

  it('rejects an exhausted equipment identity counter before spending materials', () => {
    const s = newGame();
    s.inventory.wood = 2;
    s.nextEquipmentId = Number.MAX_SAFE_INTEGER;
    rejected(s, { type: 'craftRecipe', recipeId: 'wooden-club' });
  });

  it('refuses to reuse an identity already held in storage', () => {
    const s = newGame();
    s.inventory.wood = 2;
    s.storage.equipment = [
      {
        uid: `equipment-${s.nextEquipmentId}`,
        itemId: 'wooden-club',
        quality: 'Fine',
        condition: 67,
      },
    ];
    rejected(s, { type: 'craftRecipe', recipeId: 'wooden-club' });
  });

  it('does not wear a gathering tool, start a timer or grant practice when the yield will not fit', () => {
    const s = newGame();
    const tree = fixtures.find((f) => f.kind === 'tree')!;
    Object.assign(s.player, { x: tree.x - 0.9, y: tree.y });
    s.equipmentSlots.rightHand = createEquipment(s, 'stone-axe').uid;
    s.inventory.wood = maximum - 2;
    const action: Action = { type: 'gather', id: tree.id, kind: 'wood' };
    expect(rejected(s, action).message).toMatch(/make room/i);
    s.inventory.wood--;
    const result = applyAction(s, action);
    expect(result.ok, result.message).toBe(true);
    expect(result.state.inventory.wood).toBe(maximum);
    expect(result.state.resources[tree.id]).toBe(result.state.clock + 20);
    expect(result.state.equipment.at(-1)?.condition).toBe(99);
    expect(parseSave(JSON.stringify(result.state))).toEqual(result.state);
  });

  it('leaves ripe crops untouched when grain or village food has no room', () => {
    const s = fieldState();
    s.inventory.grain = maximum - 3;
    rejected(s, { type: 'harvest', id: 'field' });
    s.inventory.grain--;
    s.civ.food = maximum - 1;
    rejected(s, { type: 'harvest', id: 'field' });
    s.civ.food--;
    const result = applyAction(s, { type: 'harvest', id: 'field' });
    expect(result.ok, result.message).toBe(true);
    expect(result.state.inventory.grain).toBe(maximum);
    expect(result.state.civ.food).toBe(maximum);
    expect(parseSave(JSON.stringify(result.state))).toEqual(result.state);
  });

  it('keeps all remains available if either meat or hides would overflow', () => {
    const s = boarState();
    s.boars[0].hp = 0;
    s.boars[0].looted = false;
    s.inventory.meat = maximum - 3;
    s.inventory.hide = maximum - 1;
    const action: Action = { type: 'harvestRemains', id: s.boars[0].id };
    rejected(s, action);
    s.inventory.hide--;
    const result = applyAction(s, action);
    expect(result.ok, result.message).toBe(true);
    expect(result.state.inventory.meat).toBe(maximum);
    expect(result.state.inventory.hide).toBe(maximum);
    expect(result.state.boars[0].looted).toBe(true);
    expect(parseSave(JSON.stringify(result.state))).toEqual(result.state);
  });

  it('keeps a donation and its rewards together at the village food limit', () => {
    const s = newGame();
    Object.assign(s.player, { x: trader.x - 0.9, y: trader.y });
    s.inventory.grain = 3;
    s.civ.food = maximum - 2;
    rejected(s, { type: 'trade', offer: 'donate' });
    s.civ.food--;
    const result = applyAction(s, { type: 'trade', offer: 'donate' });
    expect(result.ok, result.message).toBe(true);
    expect(result.state.civ.food).toBe(maximum);
    expect(result.state.inventory.grain).toBe(0);
    expect(parseSave(JSON.stringify(result.state))).toEqual(result.state);
  });

  it('preserves already-supported fractional village stores while adding whole donations', () => {
    const s = newGame();
    Object.assign(s.player, { x: trader.x - 0.9, y: trader.y });
    s.inventory.grain = 3;
    s.civ.food = 0.5;
    expect(parseSave(JSON.stringify(s))).toEqual(s);
    const result = applyAction(s, { type: 'trade', offer: 'donate' });
    expect(result.ok, result.message).toBe(true);
    expect(result.state.civ.food).toBe(3.5);
    expect(parseSave(JSON.stringify(result.state))).toEqual(result.state);
  });

  it('rejects a lethal boar damage result if coin or the kill record cannot be saved', () => {
    const s = boarState();
    s.boars[0].hp = 1;
    s.inventory.coin = maximum - 2;
    const action: Action = { type: 'damageBoar', id: s.boars[0].id, amount: 1 };
    rejected(s, action);
    s.inventory.coin--;
    s.kills = maximum;
    rejected(s, action);
    s.kills--;
    const result = applyAction(s, action);
    expect(result.ok, result.message).toBe(true);
    expect(result.state.boars[0].hp).toBe(0);
    expect(result.state.inventory.coin).toBe(maximum);
    expect(result.state.kills).toBe(maximum);
    expect(parseSave(JSON.stringify(result.state))).toEqual(result.state);
    rejected(result.state, action);
  });

  it.each(['coin', 'wood', 'iron'] as const)(
    'does not resolve the regional boss if its %s reward would overflow',
    (resource) => {
      const s = newGame();
      const boss = s.campaign.regionalBoss;
      Object.assign(s.player, { x: boss.x, y: boss.y - 0.9 });
      boss.hp = 1;
      s.inventory[resource] = maximum;
      rejected(s, { type: 'damageRegionalBoss', amount: 1 });
    },
  );

  it('grants the full regional reward once when every output fits exactly', () => {
    const s = newGame();
    const boss = s.campaign.regionalBoss;
    Object.assign(s.player, { x: boss.x, y: boss.y - 0.9 });
    boss.hp = 1;
    s.inventory.coin = maximum - 20;
    s.inventory.wood = maximum - 4;
    s.inventory.iron = maximum - 2;
    const result = applyAction(s, { type: 'damageRegionalBoss', amount: 1 });
    expect(result.ok, result.message).toBe(true);
    expect(result.state.inventory.coin).toBe(maximum);
    expect(result.state.inventory.wood).toBe(maximum);
    expect(result.state.inventory.iron).toBe(maximum);
    expect(parseSave(JSON.stringify(result.state))).toEqual(result.state);
    rejected(result.state, { type: 'damageRegionalBoss', amount: 1 });
  });
});
