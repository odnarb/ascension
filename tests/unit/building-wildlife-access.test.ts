import { describe, expect, it } from 'vitest';
import { applyAction, newGame, parseSave } from '../../src/model';
import {
  buildingOverlapsLivingWildlife,
  BUILDING_COLLISION_RADIUS,
} from '../../src/world';

function prepared() {
  const s = newGame();
  s.inventory.wood =
    s.inventory.stone =
    s.inventory.coin =
    s.inventory.grain =
      100;
  Object.assign(s.boars[0], { x: 35, y: 27, hp: 37 });
  return s;
}

describe('new buildings and existing wildlife (unit; no network)', () => {
  it.each(['cottage', 'forge'] as const)(
    'rejects %s over a living boar before reserving anything',
    (kind) => {
      const s = prepared();
      const original = structuredClone(s);
      const result = applyAction(s, { type: 'build', kind, x: 35, y: 27 });
      expect(result.ok).toBe(false);
      expect(result.message).toContain('living boar');
      expect(result.state).toBe(s);
      expect(s).toEqual(original);
      expect(parseSave(JSON.stringify(s))).toEqual(s);
    },
  );

  it('uses the same physical footprint, including animals other than the first', () => {
    const s = prepared();
    s.boars[0].hp = 0;
    Object.assign(s.boars[2], { x: 35, y: 27, hp: 50 });
    expect(
      buildingOverlapsLivingWildlife('cottage', { x: 35, y: 27 }, s.boars),
    ).toBe(true);
    const origin = { x: 0, y: 0, hp: 50 };
    expect(
      buildingOverlapsLivingWildlife(
        'forge',
        { x: BUILDING_COLLISION_RADIUS - 0.001, y: 0 },
        [origin],
      ),
    ).toBe(true);
    expect(
      buildingOverlapsLivingWildlife(
        'forge',
        { x: BUILDING_COLLISION_RADIUS, y: 0 },
        [origin],
      ),
    ).toBe(false);
    expect(
      buildingOverlapsLivingWildlife('field', { x: 0, y: 0 }, [origin]),
    ).toBe(false);
  });

  it('still reserves a walkable field without relocating or injuring its living boar', () => {
    const s = prepared();
    const result = applyAction(s, {
      type: 'build',
      kind: 'field',
      x: 35,
      y: 27,
    });
    expect(result.ok, result.message).toBe(true);
    expect(result.state.boars).toEqual(s.boars);
    expect(result.state.buildings[0]).toMatchObject({
      kind: 'field',
      construction: { workSeconds: 0 },
    });
    expect(parseSave(JSON.stringify(result.state))).toEqual(result.state);
  });

  it('preserves old overlapping property and does not invent a new dead-loot exclusion radius', () => {
    const s = prepared();
    s.buildings.push({
      id: 'cottage',
      kind: 'cottage',
      x: 35,
      y: 27,
      condition: 65,
    });
    const loaded = parseSave(JSON.stringify(s));
    expect(loaded.buildings).toEqual(s.buildings);
    expect(loaded.boars).toEqual(s.boars);
    loaded.boars[0].hp = 0;
    loaded.boars[0].looted = false;
    expect(
      buildingOverlapsLivingWildlife('cottage', loaded.boars[0], loaded.boars),
    ).toBe(false);
  });
});
