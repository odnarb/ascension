import { describe, expect, it } from 'vitest';
import {
  applyAction,
  newGame,
  parseSave,
  type Action,
  type State,
} from '../../src/model';
import { fixtures, fixturesForBuildings } from '../../src/world';
import { RESOURCE_KINDS } from '../../src/gathering';
import { createEquipment } from '../../src/equipment';
import { standByResource } from './helpers/world-actions';

function rejected(state: State, action: Action) {
  const before = structuredClone(state);
  const result = applyAction(state, action);
  expect(result.ok, result.message).toBe(false);
  expect(result.state).toBe(state);
  expect(state).toEqual(before);
  expect(parseSave(JSON.stringify(state))).toEqual(state);
  return result;
}

describe('local work access (unit; no network)', () => {
  it('requires a current resource identity with the matching kind, retaining historic iron IDs', () => {
    const state = newGame();
    standByResource(state, 'copper-6');
    rejected(state, { type: 'gather', id: 'imaginary-deposit', kind: 'iron' });
    rejected(state, { type: 'gather', id: 'copper-6', kind: 'copper' });
    rejected(state, { type: 'gather', id: 'copper-6', kind: 'wood' });
    rejected(state, { type: 'gather', id: 'camp', kind: 'wood' });
    const result = applyAction(state, {
      type: 'gather',
      id: 'copper-6',
      kind: 'iron',
    });
    expect(result.ok, result.message).toBe(true);
    expect(result.state.inventory.iron).toBe(3);
    expect(result.state.resources['copper-6']).toBe(20);
  });

  it('rejects remote gathering before rewards, wear, practice or recovery changes', () => {
    const state = newGame();
    const tool = createEquipment(state, 'stone-axe');
    state.equipmentSlots.rightHand = tool.uid;
    state.rightHand = 'axe';
    const failure = rejected(state, {
      type: 'gather',
      id: 'tree-0',
      kind: 'wood',
    });
    expect(failure.message).toContain('Move closer');
    standByResource(state, 'tree-0');
    const target = fixtures.find((f) => f.id === 'tree-0')!;
    state.player.y = target.y + 1.701;
    rejected(state, { type: 'gather', id: target.id, kind: 'wood' });
    state.player.y = target.y + 1.69;
    expect(
      applyAction(state, { type: 'gather', id: target.id, kind: 'wood' }).ok,
    ).toBe(true);
  });

  it('rejects gathering across a cliff even inside the distance boundary', () => {
    const state = newGame();
    Object.assign(state.player, { x: 37.2, y: 7 });
    const failure = rejected(state, {
      type: 'gather',
      id: 'rock-3',
      kind: 'stone',
    });
    expect(failure.message).toContain('reachable ground');
    Object.assign(state.player, { x: 38.8, y: 7 });
    expect(
      applyAction(state, { type: 'gather', id: 'rock-3', kind: 'stone' }).ok,
    ).toBe(true);
  });

  it('does not let scenery hidden by preserved property pay out after reload', () => {
    const state = newGame();
    standByResource(state, 'tree-0');
    const target = fixtures.find((f) => f.id === 'tree-0')!;
    state.buildings.push({
      id: 'old-cottage',
      kind: 'cottage',
      x: target.x,
      y: target.y,
      condition: 100,
    });
    const loaded = parseSave(JSON.stringify(state));
    expect(
      fixturesForBuildings(loaded.buildings).some((f) => f.id === target.id),
    ).toBe(false);
    rejected(loaded, { type: 'gather', id: target.id, kind: 'wood' });
  });

  it('allows each current resource family from prepared nearby ground', () => {
    for (const kind of ['wood', 'stone', 'iron', 'herbs', 'berries'] as const) {
      const state = newGame();
      const target = fixtures.find((f) => RESOURCE_KINDS[f.kind] === kind)!;
      standByResource(state, target.id);
      const result = applyAction(state, {
        type: 'gather',
        kind,
        id: target.id,
      });
      expect(result.ok, result.message).toBe(true);
      expect(parseSave(JSON.stringify(result.state))).toEqual(result.state);
      rejected(result.state, { type: 'gather', kind, id: target.id });
    }
  });

  it('requires a nearby completed field and preserves a ready crop after rejected harvest', () => {
    const state = newGame();
    state.buildings.push({
      id: 'field',
      kind: 'field',
      x: 23,
      y: 33,
      condition: 70,
    });
    state.resources['harvest:field'] = 0;
    rejected(state, { type: 'harvest', id: 'field' });
    Object.assign(state.player, { x: 23, y: 34 });
    const loaded = parseSave(JSON.stringify(state));
    const result = applyAction(loaded, { type: 'harvest', id: 'field' });
    expect(result.ok, result.message).toBe(true);
    expect(result.state.inventory.grain).toBe(4);
    expect(result.state.buildings[0].condition).toBe(70);
    expect(result.state.resources['harvest:field']).toBe(25);
    rejected(result.state, { type: 'harvest', id: 'field' });
    loaded.buildings[0].construction = { workSeconds: 3 };
    rejected(loaded, { type: 'harvest', id: 'field' });
  });
});
