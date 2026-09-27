import { describe, expect, it } from 'vitest';
import { applyAction, newGame, type Building } from '../../src/model';
import { stationAvailable } from '../../src/equipment';
import { storageAccessible } from '../../src/possessions';
import { workConstruction } from '../../src/construction';
import {
  attackFacesTarget,
  guardFacesAttacker,
  hasAttackLineOfSight,
} from '../../src/player-combat';
import { iso } from '../../src/world';

const low = { x: 37.4, y: 14 };
const high = { x: 38.2, y: 14 };
// The full 1.5-tile parcel fits on the plateau while its opposite frontage is
// within the old planar interaction radius of the ground below the cliff.
const parcel = (kind: Building['kind']): Building => ({
  id: 'upland-' + kind,
  kind,
  x: 39.05,
  y: 14,
  condition: 100,
});

describe('home actions respect terrain reach', () => {
  it('blocks attacks through a cliff in both directions before any reward or damage', () => {
    const state = newGame();
    Object.assign(state.player, low);
    Object.assign(state.boars[0], high);
    expect(hasAttackLineOfSight(low, high, [])).toBe(false);
    expect(hasAttackLineOfSight(high, low, [])).toBe(false);
    const outgoing = applyAction(state, { type: 'damageBoar', amount: 100 });
    expect(outgoing.ok).toBe(false);
    expect(outgoing.state).toBe(state);
    expect(outgoing.message).toMatch(/blocked/i);
    const incoming = applyAction(state, {
      type: 'damage',
      amount: 14,
      hostile: true,
      physicalOrigin: high,
    });
    expect(incoming.ok).toBe(false);
    expect(incoming.state).toBe(state);
  });

  it('keeps a clear attack on one level available', () => {
    expect(hasAttackLineOfSight(high, { x: high.x + 0.2, y: high.y }, [])).toBe(
      true,
    );
  });

  it('requires reachable frontage for construction without consuming saved work', () => {
    const state = newGame();
    const building = parcel('field');
    building.construction = { workSeconds: 7 };
    state.buildings.push(building);
    Object.assign(state.player, low);
    expect(workConstruction(state, building.id, 0.1).ok).toBe(false);
    expect(building.construction.workSeconds).toBe(7);
    Object.assign(state.player, high);
    expect(workConstruction(state, building.id, 0.1).ok).toBe(true);
    expect(building.construction.workSeconds).toBeCloseTo(7.1);
  });

  it('blocks cottage storage from below a cliff and allows its elevated frontage', () => {
    const state = newGame();
    state.inventory.wood = 1;
    const cottage = parcel('cottage');
    state.buildings.push(cottage);
    Object.assign(state.player, low);
    expect(storageAccessible(state, cottage.id)).toBe(false);
    const blocked = applyAction(state, {
      type: 'transferStorage',
      cottageId: cottage.id,
      direction: 'deposit',
      item: 'wood',
      quantity: 1,
    });
    expect(blocked.ok).toBe(false);
    expect(blocked.state).toBe(state);
    Object.assign(state.player, high);
    expect(storageAccessible(state, cottage.id)).toBe(true);
    expect(
      applyAction(state, {
        type: 'transferStorage',
        cottageId: cottage.id,
        direction: 'deposit',
        item: 'wood',
        quantity: 1,
      }).ok,
    ).toBe(true);
  });

  it('requires terrain reach for an owned forge while hand crafting remains available', () => {
    const state = newGame();
    state.buildings.push(parcel('forge'));
    Object.assign(state.player, low);
    expect(stationAvailable(state, 'forge')).toBe(false);
    expect(stationAvailable(state, 'hand')).toBe(true);
    Object.assign(state.player, high);
    expect(stationAvailable(state, 'forge')).toBe(true);
  });

  it('does not spend repair materials through a cliff and restores a reachable building', () => {
    const state = newGame();
    state.inventory.wood = 1;
    state.inventory.stone = 1;
    const cottage = { ...parcel('cottage'), condition: 45 };
    state.buildings.push(cottage);
    Object.assign(state.player, low);
    const rejected = applyAction(state, {
      type: 'repairBuilding',
      id: cottage.id,
    });
    expect(rejected.ok).toBe(false);
    expect(rejected.state).toBe(state);
    expect(rejected.state.inventory.wood).toBe(1);
    expect(rejected.state.inventory.stone).toBe(1);
    expect(rejected.state.buildings[0].condition).toBe(45);
    Object.assign(state.player, high);
    const repaired = applyAction(state, {
      type: 'repairBuilding',
      id: cottage.id,
    });
    expect(repaired.ok).toBe(true);
    expect(repaired.state.inventory.wood).toBe(0);
    expect(repaired.state.inventory.stone).toBe(0);
    expect(repaired.state.buildings[0].condition).toBe(100);
    expect(repaired.state.skills.building).toBe(2);
  });

  it('preserves access when an older property crosses the optional upland edge', () => {
    const state = newGame();
    const cottage = { ...parcel('cottage'), x: 37.8 };
    state.buildings.push(cottage);
    Object.assign(state.player, low);
    expect(storageAccessible(state, cottage.id)).toBe(true);
    expect(state.buildings[0]).toEqual(cottage);
  });
});

it('uses absolute projected endpoints for home aiming and leaves campaign aiming flat', () => {
  const player = { x: 37.4, y: 14 };
  const target = { x: 37.6, y: 14 };
  const facing = { x: 0, y: -1 };
  const project = (point: { x: number; y: number }) => {
    const flat = iso(point.x, point.y);
    return { x: flat.x, y: flat.y - (point.x >= 37.5 ? 32 : 0) };
  };
  const profile = { aimHalfAngle: 25 };
  expect(attackFacesTarget(player, facing, target, profile)).toBe(false);
  expect(attackFacesTarget(player, facing, target, profile, project)).toBe(
    true,
  );
  expect(guardFacesAttacker(player, facing, target)).toBe(false);
  expect(guardFacesAttacker(player, facing, target, project)).toBe(true);
});
