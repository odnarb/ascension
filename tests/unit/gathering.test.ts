import { describe, expect, it } from 'vitest';
import {
  applyAction,
  newGame,
  parseSave,
  type Race,
  type State,
} from '../../src/model';
import {
  createEquipment,
  gatheringTool,
  toolFactor,
} from '../../src/equipment';
import { gatherDuration } from '../../src/gathering';
import type { ItemId, Quality } from '../../src/items';
import { fixtures } from '../../src/world';
import { RESOURCE_KINDS } from '../../src/gathering';
import { standByResource } from './helpers/world-actions';

function equipTool(
  state: State,
  itemId: ItemId,
  quality: Quality = 'Basic',
  condition = 100,
  slot: 'leftHand' | 'rightHand' = 'rightHand',
) {
  const tool = createEquipment(state, itemId);
  tool.quality = quality;
  tool.condition = condition;
  state.equipmentSlots[slot] = tool.uid;
  if (slot === 'rightHand') state.rightHand = 'axe';
  else state.leftHand = 'shield';
  return tool;
}

describe('gathering rules (unit; local functions, no network)', () => {
  it.each([
    ['wood', 5],
    ['stone', 7],
    ['iron', 7],
    ['copper', 7],
    ['tin', 7],
    ['herbs', 2],
    ['berries', 2],
  ] as const)(
    'keeps the base %s work time at %i seconds without a matching tool',
    (kind, seconds) => {
      expect(gatherDuration(newGame(), kind)).toBe(seconds);
    },
  );

  it.each([
    ['stone-axe', 'Basic', 100, 1.35],
    ['stone-axe', 'Fine', 50, 1.1025],
    ['bronze-axe', 'Basic', 100, 1.55],
    ['bronze-axe', 'Fine', 50, 1.2525],
    ['iron-axe', 'Fine', 50, 1.1025],
  ] as const)(
    'retains the documented provisional factor for %s, %s, %i condition',
    (itemId, quality, condition, factor) => {
      const state = newGame();
      equipTool(state, itemId, quality, condition);
      expect(toolFactor(state, 'wood')).toBeCloseTo(factor);
      expect(gatherDuration(state, 'wood')).toBeCloseTo(5 / factor);
      expect(gatherDuration(state, 'stone')).toBe(7);
      expect(gatherDuration(state, 'herbs')).toBe(2);
    },
  );

  it('uses an active tool in either hand; carried, stored, magic-selected and broken tools give no speed bonus', () => {
    const state = newGame();
    const carried = createEquipment(state, 'bronze-pickaxe');
    expect(gatherDuration(state, 'iron')).toBe(7);
    state.storage.equipment.push(
      state.equipment.splice(state.equipment.indexOf(carried), 1)[0],
    );
    expect(gatherDuration(state, 'iron')).toBe(7);
    const pick = equipTool(state, 'stone-pickaxe', 'Basic', 100, 'leftHand');
    expect(gatherDuration(state, 'iron')).toBeCloseTo(7 / 1.35);
    expect(gatheringTool(state, 'iron')?.uid).toBe(pick.uid);
    state.leftHand = 'ember';
    expect(gatherDuration(state, 'iron')).toBe(7);
    state.leftHand = 'shield';
    pick.condition = 0;
    expect(gatherDuration(state, 'iron')).toBe(7);
  });

  it('applies the earned Trailwise reduction after the existing tool factor without changing wear', () => {
    const state = newGame();
    const tool = equipTool(state, 'stone-axe');
    state.skills.gathering = 60;
    state.mastery.selected = ['forest-lore', 'trailwise'];
    expect(gatherDuration(state, 'wood')).toBeCloseTo((5 / 1.35) * 0.8);
    expect(gatherDuration(state, 'stone')).toBeCloseTo(7 * 0.8);
    expect(gatherDuration(state, 'berries')).toBeCloseTo(2 * 0.8);
    expect(tool.condition).toBe(100);
  });

  it.each([
    ['human', 'wood', undefined, 3],
    ['gnome', 'wood', undefined, 4],
    ['gnome', 'wood', 'forest-lore', 5],
    ['dwarf', 'stone', 'quarry-lore', 5],
    ['dwarf', 'iron', 'quarry-lore', 4],
    ['human', 'herbs', 'forest-lore', 4],
  ] as const)('preserves %s %s yields with %s', (race, kind, perk, amount) => {
    const state = newGame(race as Race);
    if (perk) {
      state.skills.gathering = 20;
      state.mastery.selected = [perk];
    }
    const target = fixtures.find((f) => RESOURCE_KINDS[f.kind] === kind)!;
    standByResource(state, target.id);
    const before = structuredClone(state);
    const result = applyAction(state, {
      type: 'gather',
      kind,
      id: target.id,
    });
    expect(result.ok, result.message).toBe(true);
    expect(result.state.inventory[kind] - state.inventory[kind]).toBe(amount);
    expect(result.state.skills.gathering - state.skills.gathering).toBe(3);
    expect(result.state.xp).toBe(race === 'human' ? 4 : 3);
    expect(result.state.greatness).toBe(1);
    expect(state).toEqual(before);
  });

  it('pays once, wears only one matching active tool, and preserves the exact recovery boundary through reload', () => {
    let state = newGame();
    const first = equipTool(state, 'stone-pickaxe', 'Fine', 50);
    const second = equipTool(state, 'iron-pickaxe', 'Basic', 100, 'leftHand');
    state.clock = 12.5;
    standByResource(state, 'copper-6');
    const completed = applyAction(state, {
      type: 'gather',
      kind: 'iron',
      id: 'copper-6',
    });
    expect(completed.ok, completed.message).toBe(true);
    state = completed.state;
    expect(state.inventory.iron).toBe(3);
    expect(
      state.equipment.find((item) => item.uid === first.uid)?.condition,
    ).toBe(49);
    expect(
      state.equipment.find((item) => item.uid === second.uid)?.condition,
    ).toBe(100);
    expect(state.resources['copper-6']).toBe(32.5);
    for (let reload = 0; reload < 3; reload++) {
      state = parseSave(JSON.stringify(state));
      const rejected = applyAction(state, {
        type: 'gather',
        kind: 'iron',
        id: 'copper-6',
      });
      expect(rejected.ok).toBe(false);
      expect(rejected.state).toBe(state);
    }
    state.clock = 32.499;
    expect(
      applyAction(state, { type: 'gather', kind: 'iron', id: 'copper-6' }).ok,
    ).toBe(false);
    state.clock = 32.5;
    const recovered = applyAction(state, {
      type: 'gather',
      kind: 'iron',
      id: 'copper-6',
    });
    expect(recovered.ok, recovered.message).toBe(true);
    expect(recovered.state.inventory.iron).toBe(6);
    expect(recovered.state.skills.gathering).toBe(6);
    expect(recovered.state.xp).toBe(8);
    expect(
      recovered.state.equipment.find((item) => item.uid === first.uid)
        ?.condition,
    ).toBe(48);
    expect(recovered.state.resources['copper-6']).toBe(52.5);
  });

  it('retains Seasoned tools wear reduction and never wears an axe for picking plants', () => {
    const state = newGame();
    const axe = equipTool(state, 'stone-axe');
    state.skills.crafting = 60;
    state.mastery.selected = ['tempered-edge', 'seasoned-tools'];
    standByResource(state, 'tree-0');
    const wood = applyAction(state, {
      type: 'gather',
      kind: 'wood',
      id: 'tree-0',
    });
    expect(wood.ok).toBe(true);
    expect(
      wood.state.equipment.find((item) => item.uid === axe.uid)?.condition,
    ).toBe(99.5);
    standByResource(wood.state, 'berries-9');
    const plants = applyAction(wood.state, {
      type: 'gather',
      kind: 'berries',
      id: 'berries-9',
    });
    expect(plants.ok).toBe(true);
    expect(
      plants.state.equipment.find((item) => item.uid === axe.uid)?.condition,
    ).toBe(99.5);
    const invalid = applyAction(plants.state, {
      type: 'gather',
      kind: 'ironIngot',
      id: 'invalid-product',
    });
    expect(invalid.ok).toBe(false);
    expect(invalid.state).toBe(plants.state);
  });
});
