import { describe, expect, it } from 'vitest';
import { homeTerrain } from '../../src/home-terrain';
import { selectConnectedHome } from '../../src/wildlife-home';
import {
  boarHome,
  distance,
  fixtureRadius,
  fixturesForBuildings,
  protectedSettlement,
  roadAt,
  water,
  WORKS_WARD,
  type Point,
} from '../../src/world';

type Property = { id: string; kind: string; x: number; y: number };

/**
 * Assemble the current WorldScene boar policy without a Phaser/browser runtime.
 * These tests retain its existing 5-tile habitat, 2-tile property buffer and
 * +/-4 sampling square. They do not introduce the unapproved W03 distances.
 * The works ward does not intersect this habitat; keep its current closed state.
 */
function authoredHabitat(buildings: readonly Property[] = []) {
  const terrain = homeTerrain(buildings);
  const scenery = fixturesForBuildings(buildings);
  const blocked = (point: Point) =>
    water(point.x, point.y) ||
    (point.x >= WORKS_WARD.minX &&
      point.x <= WORKS_WARD.maxX &&
      point.y >= WORKS_WARD.minY &&
      point.y <= WORKS_WARD.maxY) ||
    scenery.some(
      (fixture) =>
        fixture.kind !== 'camp' &&
        distance(point, fixture) < fixtureRadius(fixture),
    ) ||
    buildings.some(
      (building) =>
        building.kind !== 'field' && distance(point, building) < 0.7,
    );
  const canOccupy = (point: Point) =>
    distance(point, boarHome) <= 5 &&
    !protectedSettlement(point.x, point.y) &&
    !roadAt(point.x, point.y) &&
    buildings.every((building) => distance(point, building) >= 2) &&
    !blocked(point);
  const canTraverse = (from: Point, to: Point) =>
    terrain.canTraverse(from, to, (point) => !canOccupy(point));
  const candidates: Point[] = [];
  for (let x = boarHome.x - 4; x <= boarHome.x + 4; x += 0.5)
    for (let y = boarHome.y - 4; y <= boarHome.y + 4; y += 0.5)
      if (canOccupy({ x, y })) candidates.push({ x, y });
  return {
    terrain,
    candidates,
    canOccupy,
    canTraverse,
    home: selectConnectedHome(candidates, boarHome, canTraverse),
  };
}

function expectLocalWalk(habitat: ReturnType<typeof authoredHabitat>) {
  const home = habitat.home!;
  expect(habitat.canOccupy(home)).toBe(true);
  const neighbors = habitat.candidates.filter((point) => {
    const dx = Math.abs(point.x - home.x);
    const dy = Math.abs(point.y - home.y);
    return (
      Math.max(dx, dy) === 0.5 &&
      (dx === 0 || dx === 0.5) &&
      (dy === 0 || dy === 0.5)
    );
  });
  expect(
    neighbors.some(
      (point) =>
        habitat.canTraverse(home, point) && habitat.canTraverse(point, home),
    ),
  ).toBe(true);
}

describe('current authored boar habitat (unit integration; local functions, no network)', () => {
  it('keeps the canonical 35,27 home inside a connected part of the current map', () => {
    const habitat = authoredHabitat();
    expect(boarHome).toEqual({ x: 35, y: 27 });
    expect(habitat.home).toEqual(boarHome);
    expectLocalWalk(habitat);
    expect(
      selectConnectedHome(
        [...habitat.candidates].reverse(),
        boarHome,
        habitat.canTraverse,
      ),
    ).toEqual(boarHome);
  });

  it('finds a connected replacement when saved cottage property covers the usual home', () => {
    const cottage = { id: 'saved-home', kind: 'cottage', ...boarHome };
    const habitat = authoredHabitat([cottage]);
    expect(habitat.home).toBeDefined();
    expect(habitat.home).not.toEqual(boarHome);
    const home = habitat.home!;
    expect(distance(home, cottage)).toBeGreaterThanOrEqual(2);
    expect(distance(home, boarHome)).toBeLessThanOrEqual(5);
    expect(protectedSettlement(home.x, home.y)).toBe(false);
    expect(roadAt(home.x, home.y)).toBe(false);
    expect(water(home.x, home.y)).toBe(false);
    expectLocalWalk(habitat);
    expect(cottage).toEqual({
      id: 'saved-home',
      kind: 'cottage',
      x: 35,
      y: 27,
    });
  });

  it('returns no spawn when a dense saved-property fixture leaves no valid habitat samples', () => {
    // Prepared stress state, not a claim that all these plots can be placed in a new game.
    const buildings: Property[] = [];
    for (let x = boarHome.x - 4; x <= boarHome.x + 4; x += 2)
      for (let y = boarHome.y - 4; y <= boarHome.y + 4; y += 2)
        buildings.push({ id: `saved-${x}-${y}`, kind: 'cottage', x, y });
    const habitat = authoredHabitat(buildings);
    expect(habitat.candidates).toEqual([]);
    expect(habitat.home).toBeUndefined();
    expect(habitat.canOccupy(boarHome)).toBe(false);
  });

  it('rejects a nominally clear pair whose diagonal cuts the actual tree at 32,26', () => {
    const habitat = authoredHabitat();
    const pair = [
      { x: 31.5, y: 26 },
      { x: 32, y: 25.5 },
    ];
    expect(pair.every(habitat.canOccupy)).toBe(true);
    expect(habitat.terrain.canTraverse(pair[0], pair[1])).toBe(true);
    expect(habitat.canTraverse(pair[0], pair[1])).toBe(false);
    expect(
      selectConnectedHome(pair, pair[0], habitat.canTraverse),
    ).toBeUndefined();
  });

  it('honors the real upland cliff when checking candidate edges, without expanding the boar habitat', () => {
    const terrain = homeTerrain([]);
    // The current boar habitat is south of this cliff. This checks the shared edge
    // predicate on authored height data, not a new boar spawn location.
    const pair = [
      { x: 37.25, y: 14 },
      { x: 37.75, y: 14 },
    ];
    expect(pair.every((point) => distance(point, boarHome) > 5)).toBe(true);
    expect(terrain.heightAt(pair[0].x, pair[0].y)).toBe(0);
    expect(terrain.heightAt(pair[1].x, pair[1].y)).toBe(32);
    expect(selectConnectedHome(pair, pair[0], () => true)).toEqual(pair[0]);
    expect(
      selectConnectedHome(pair, pair[0], (from, to) =>
        terrain.canTraverse(from, to),
      ),
    ).toBeUndefined();
  });
});
