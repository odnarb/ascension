import { describe, expect, it } from 'vitest';
import v8 from '../fixtures/save-v8.json';
import { newGame, parseSave, type State } from '../../src/model';
import { homeTerrain } from '../../src/home-terrain';
import { storageAccessible } from '../../src/possessions';
import {
  SPAWN,
  WORKS_WARD,
  distance,
  fixtureRadius,
  fixtures,
  fixturesForBuildings,
  grower,
  staticPlacementBlocked,
  trader,
  water,
  type Point,
} from '../../src/world';

function navigation(state: State) {
  const terrain = homeTerrain(state.buildings);
  const scenery = fixturesForBuildings(state.buildings);
  const blocked = (point: Point) =>
    water(point.x, point.y) ||
    (state.campaign.regionalBoss.hp > 0 &&
      point.x >= WORKS_WARD.minX &&
      point.x <= WORKS_WARD.maxX &&
      point.y >= WORKS_WARD.minY &&
      point.y <= WORKS_WARD.maxY) ||
    scenery.some(
      (fixture) =>
        fixture.kind !== 'camp' &&
        distance(point, fixture) < fixtureRadius(fixture),
    ) ||
    state.buildings.some(
      (building) =>
        building.kind !== 'field' && distance(point, building) < 0.7,
    );
  const route = (from: Point, to: Point, radius = 0.2) => {
    const points = terrain.findPath(from, to, blocked, {
      step: 0.5,
      goalRadius: radius,
    });
    expect(
      points.length,
      `route from ${JSON.stringify(from)} to ${JSON.stringify(to)}`,
    ).toBeGreaterThan(0);
    expect(points[0]).toMatchObject({ x: from.x, y: from.y });
    const end = points.at(-1)!;
    expect(distance(end, to)).toBeLessThanOrEqual(radius + 1e-6);
    expect(terrain.canTraverse(end, to), 'reachable final interaction').toBe(
      true,
    );
    for (let i = 1; i < points.length; i++)
      expect(
        terrain.canTraverse(points[i - 1], points[i], blocked),
        `route edge ${i}`,
      ).toBe(true);
    return points;
  };
  return { terrain, route };
}

describe('home height integration and saved property', () => {
  it('keeps services and all three iron deposits reachable, using stairs for the raised deposits', () => {
    const { terrain, route } = navigation(newGame());
    const targets = fixtures.filter((fixture) =>
      [
        'forge',
        'smelter',
        'tanningRack',
        'workbench',
        'grindstone',
        'camp',
        'ruin',
        'iron',
      ].includes(fixture.kind),
    );
    for (const target of [...targets, trader, grower]) {
      const path = route(SPAWN, target, 1.2);
      if (terrain.heightAt(target.x, target.y) === 32)
        expect(
          path.some((point) => terrain.cellAt(point.x, point.y)?.stair),
          'upland access uses the stairs',
        ).toBe(true);
    }
  });

  it('does not flatten the terrace for a legal new elevated parcel', () => {
    const state = newGame();
    expect(staticPlacementBlocked(40, 9, state.buildings)).toBe(false);
    expect(staticPlacementBlocked(40, 20, state.buildings)).toBe(true);
    state.buildings.push({
      id: 'raised-cottage',
      kind: 'cottage',
      x: 40,
      y: 9,
      condition: 100,
    });
    const { terrain, route } = navigation(state);
    expect(terrain.heightAt(40, 11)).toBe(32);
    const frontage = { x: 40, y: 10 };
    expect(
      route(SPAWN, frontage).some(
        (point) => terrain.cellAt(point.x, point.y)?.stair,
      ),
    ).toBe(true);
    Object.assign(state.player, frontage);
    expect(storageAccessible(state, 'raised-cottage')).toBe(true);
  });

  it.each([
    { x: 36.2, y: 11, unfinished: false },
    { x: 36.2, y: 11, unfinished: true },
    { x: 38, y: 14, unfinished: false },
    { x: 38, y: 14, unfinished: true },
  ])(
    'lets saved property at $x,$y win over stairs or cliffs (unfinished=$unfinished)',
    ({ x, y, unfinished }) => {
      const state = newGame();
      state.buildings.push({
        id: 'inherited-cottage',
        kind: 'cottage',
        x,
        y,
        condition: 67,
        ...(unfinished ? { construction: { workSeconds: 43 } } : {}),
      });
      const original = structuredClone(state);
      const restored = parseSave(JSON.stringify(state));
      expect(restored).toEqual(original);
      const { terrain, route } = navigation(restored);
      expect(terrain.heightAt(40, 11)).toBe(0);
      const frontage = { x: x - 0.9, y };
      route(SPAWN, frontage);
      expect(terrain.canTraverse(frontage, restored.buildings[0])).toBe(true);
      expect(homeTerrain(parseSave(JSON.stringify(restored)).buildings)).toBe(
        terrain,
      );
      expect(restored.buildings).toEqual(original.buildings);
    },
  );

  it('round-trips raised saved player and return positions, remains, storage, and unfinished work with usable routes', () => {
    const state = newGame();
    Object.assign(state.player, { x: 39.1, y: 11 });
    Object.assign(state.journey.home, { x: 39.2, y: 17 });
    Object.assign(state.boars[0], { x: 35.2, y: 26.8, hp: 0, looted: false });
    state.boars[0].defeatedAt = 12;
    state.clock = 72;
    state.buildings.push(
      { id: 'upland-home', kind: 'cottage', x: 40, y: 9, condition: 57 },
      {
        id: 'family-field',
        kind: 'field',
        x: 23,
        y: 33,
        condition: 81,
        construction: { workSeconds: 7 },
      },
    );
    state.storage.inventory.wood = 13;
    const restored = parseSave(JSON.stringify(state));
    expect(restored).toEqual(state);
    const { terrain, route } = navigation(restored);
    for (const savedPoint of [restored.player, restored.journey.home]) {
      expect(terrain.heightAt(savedPoint.x, savedPoint.y)).toBe(32);
      expect(
        route(savedPoint, SPAWN).some(
          (point) => terrain.cellAt(point.x, point.y)?.stair,
        ),
      ).toBe(true);
    }
    route(SPAWN, restored.boars[0], 0.9);
    route(SPAWN, { x: 40, y: 10 });
    expect(restored.boars[0]).toEqual(state.boars[0]);
    expect(restored.boars[0].defeatedAt).toBe(12);
    expect(restored.storage).toEqual(state.storage);
    expect(restored.buildings).toEqual(state.buildings);
  });

  it('keeps legacy-migrated traveler, return point, remains and cottage frontage connected to the raised world', () => {
    const restored = parseSave(JSON.stringify(v8));
    const { terrain, route } = navigation(restored);
    expect(terrain.heightAt(40, 11)).toBe(32);
    route(restored.player, SPAWN);
    route(restored.journey.home, SPAWN);
    route(SPAWN, restored.boars[0], 0.9);
    for (const building of restored.buildings) route(SPAWN, building, 1.2);
    const ore = fixtures.find((fixture) => fixture.id === 'copper-7')!;
    expect(
      route(restored.player, ore, 1.2).some(
        (point) => terrain.cellAt(point.x, point.y)?.stair,
      ),
    ).toBe(true);
    expect(restored.boars[0].hp).toBe(0);
    expect(restored.boars[0].looted).toBe(false);
    expect(restored.storage).toEqual(v8.storage);
    expect(parseSave(JSON.stringify(restored))).toEqual(restored);
  });
});
