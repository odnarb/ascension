import { describe, expect, it } from 'vitest';
import {
  HeightField,
  type TerrainCellDefinition,
  type TerrainPoint,
} from '../../src/terrain';

function terrace() {
  const cells: TerrainCellDefinition[] = [];
  for (let y = 1; y <= 6; y++)
    for (let x = 4; x <= 7; x++) cells.push({ x, y, height: 32 });
  for (let y = 3; y <= 4; y++) {
    cells.push({ x: 2, y, height: 8, slopeX: 16, stair: true });
    cells.push({ x: 3, y, height: 24, slopeX: 16, stair: true });
  }
  return new HeightField({ width: 10, height: 9, cells });
}

const flat = () => new HeightField({ width: 10, height: 9 });
function expectPoint(
  actual: TerrainPoint | null | undefined,
  expected: TerrainPoint,
) {
  expect(actual).not.toBeNull();
  expect(actual?.x).toBeCloseTo(expected.x, 8);
  expect(actual?.y).toBeCloseTo(expected.y, 8);
}

function masksPoint(polygons: TerrainPoint[][], point: TerrainPoint): boolean {
  return polygons.some((polygon) => {
    let inside = false;
    for (
      let index = 0, previous = polygon.length - 1;
      index < polygon.length;
      previous = index++
    ) {
      const a = polygon[index];
      const b = polygon[previous];
      if (
        a.y > point.y !== b.y > point.y &&
        point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
      )
        inside = !inside;
    }
    return inside;
  });
}

describe('single-surface terrain (unit; pure functions, no network)', () => {
  it('retains the existing flat projection and centered map bounds', () => {
    const field = flat();
    expect(field.project(5, 3)).toEqual({ x: 80, y: 160 });
    expect(field.contains(-0.5, -0.5)).toBe(true);
    expect(field.contains(9.4999, 8.4999)).toBe(true);
    expect(field.contains(9.5, 8)).toBe(false);
    expect(field.contains(-0.5001, 0)).toBe(false);
    expect(field.heightAt(20, 20)).toBe(0);
    expect(field.cellAt(20, 20)).toBeNull();
    expect(field.pick(0, 800)).toBeNull();
  });

  it.each([
    { x: 1.2, y: 2.1 },
    { x: 2.2, y: 3.1 },
    { x: 3.2, y: 3.1 },
    { x: 5.2, y: 3.1 },
    { x: 3.5, y: 3.2 },
  ])('round-trips an exposed ground, ramp or plateau point %j', (point) => {
    const field = terrace();
    const screen = field.project(point.x, point.y);
    expectPoint(field.pick(screen.x, screen.y), point);
  });

  it('evaluates stairs continuously across both joins and the shared tile edge', () => {
    const field = terrace();
    for (const x of [1.5, 2.5, 3.5]) {
      expect(field.heightAt(x - 1e-8, 3)).toBeCloseTo(field.heightAt(x, 3), 6);
      expect(field.heightAt(x + 1e-8, 3)).toBeCloseTo(field.heightAt(x, 3), 6);
    }
    expect(field.heightAt(1.5, 3)).toBe(0);
    expect(field.heightAt(2.5, 3)).toBe(16);
    expect(field.heightAt(3.5, 3)).toBe(32);
    expect(field.canTraverse({ x: 1, y: 3 }, { x: 5, y: 3 })).toBe(true);
    expect(field.canTraverse({ x: 5, y: 3 }, { x: 1, y: 3 })).toBe(true);
  });

  it('returns a tile’s own corner heights rather than its lower neighbors', () => {
    const field = terrace();
    expect(
      field.tileCorners(7, 6).map(({ x, y, height }) => ({ x, y, height })),
    ).toEqual([
      { x: 6.5, y: 5.5, height: 32 },
      { x: 7.5, y: 5.5, height: 32 },
      { x: 7.5, y: 6.5, height: 32 },
      { x: 6.5, y: 6.5, height: 32 },
    ]);
    expect(field.heightAt(7.5, 6.5)).toBe(0);
    expect(field.tileCorners(2, 3).map((point) => point.height)).toEqual([
      0, 16, 16, 0,
    ]);
    expect(field.tileCorners(2.1, 3)).toEqual([]);
    expect(field.tileCorners(10, 3)).toEqual([]);
  });

  it('prefers the visible raised top when its projection overlaps distant ground', () => {
    const field = new HeightField({
      width: 9,
      height: 9,
      cells: [{ x: 4, y: 4, height: 80 }],
    });
    const screen = field.project(4, 4);
    expect(screen).toEqual(field.project(2, 2));
    expectPoint(field.pick(screen.x, screen.y), { x: 4, y: 4 });
  });

  it('rejects visible cliff faces even when an inverse flat-plane point is valid behind them', () => {
    const field = new HeightField({
      width: 9,
      height: 9,
      cells: [{ x: 4, y: 4, height: 80 }],
    });
    // Midway down the east-facing wall; its flat inverse is valid but occluded.
    expect(field.project(3.5, 3)).toEqual({ x: 20, y: 130 });
    expect(field.heightAt(3.5, 3)).toBe(0);
    expect(field.pick(20, 130)).toBeNull();
    expect(field.pick(-20, 130)).toBeNull();
    const top = field.project(4.4, 4);
    expectPoint(field.pick(top.x, top.y), { x: 4.4, y: 4 });
  });

  it('shares cached, camera-facing cliff geometry and omits continuous stair joins', () => {
    const field = terrace();
    const faces = field.cliffFaces();
    expect(field.cliffFaces()).toBe(faces);
    expect(faces.length).toBeGreaterThan(0);
    expect(
      faces.some(
        (face) => face.a.x === 2.5 && face.b.x === 2.5 && face.a.y === 2.5,
      ),
    ).toBe(false);
    expect(
      faces.some(
        (face) => face.a.x === 3.5 && face.b.x === 3.5 && face.a.y === 2.5,
      ),
    ).toBe(false);
    const rampSide = faces.find((face) => face.a.x === 1.5 && face.a.y === 4.5);
    expect(rampSide).toMatchObject({
      topA: 0,
      topB: 16,
      bottomA: 0,
      bottomB: 0,
    });
    for (const face of faces) {
      expect(face.screen).toHaveLength(4);
      expect(face.topA).toBeGreaterThanOrEqual(face.bottomA);
      expect(face.topB).toBeGreaterThanOrEqual(face.bottomB);
    }
  });

  it('masks a lower actor behind raised ground, including the visible cliff face', () => {
    const field = new HeightField({
      width: 9,
      height: 9,
      cells: [{ x: 4, y: 4, height: 80 }],
    });
    const polygons = field.occludingPolygons({ x: 3.4, y: 3.4 });
    expect(masksPoint(polygons, { x: 0, y: 80 })).toBe(true);
    expect(masksPoint(polygons, { x: 20, y: 130 })).toBe(true);
    expect(masksPoint(polygons, { x: 0, y: 30 })).toBe(false);
    expect(polygons.every((polygon) => polygon.length >= 3)).toBe(true);
  });

  it('never masks an actor on the same level or fully in front of the raised ground', () => {
    const field = new HeightField({
      width: 9,
      height: 9,
      cells: [{ x: 4, y: 4, height: 32 }],
    });
    expect(field.occludingPolygons({ x: 4, y: 4 })).toEqual([]);
    expect(field.occludingPolygons({ x: 4.6, y: 4.6 })).toEqual([]);
    expect(flat().occludingPolygons({ x: 3, y: 3 })).toEqual([]);
  });

  it('clips a partly foreground tile rather than hiding the actor with its farther half', () => {
    const field = new HeightField({
      width: 9,
      height: 9,
      cells: [{ x: 4, y: 4, height: 32 }],
    });
    const polygons = field.occludingPolygons({ x: 3.4, y: 4.4 });
    // World (3.6, 3.6) is behind the actor; (4, 4) is in front.
    expect(masksPoint(polygons, { x: 0, y: 112 })).toBe(false);
    expect(masksPoint(polygons, { x: 0, y: 128 })).toBe(true);
  });

  it('clips sloping surfaces by both height and world depth without hiding the ramp walker', () => {
    const field = new HeightField({
      width: 5,
      height: 5,
      cells: [{ x: 2, y: 2, height: 8, slopeX: 16, stair: true }],
    });
    const centered = field.occludingPolygons({ x: 2, y: 2 });
    expect(masksPoint(centered, { x: 0, y: 78 })).toBe(true);
    expect(masksPoint(centered, { x: -20, y: 76 })).toBe(false);
    expect(masksPoint(centered, { x: 0, y: 71 })).toBe(false);
    const offCenter = field.occludingPolygons({ x: 2.25, y: 1.75 });
    expect(masksPoint(offCenter, { x: 34, y: 64.6 })).toBe(false);
    expect(masksPoint(offCenter, { x: 8, y: 77.6 })).toBe(true);
  });

  it('supports tall distant terrain and below-zero ground without a local-distance assumption', () => {
    const high = new HeightField({
      width: 9,
      height: 9,
      cells: [{ x: 6, y: 6, height: 200 }],
    });
    expect(
      masksPoint(high.occludingPolygons({ x: 1.5, y: 1.5 }), { x: 0, y: 40 }),
    ).toBe(true);
    const valley = new HeightField({
      width: 9,
      height: 9,
      cells: [{ x: 4, y: 4, height: -32 }],
    });
    expect(
      masksPoint(valley.occludingPolygons({ x: 4, y: 4 }), { x: 0, y: 190 }),
    ).toBe(true);
  });

  it('returns independent mask polygons and safely rejects invalid actor positions', () => {
    const field = terrace();
    const point = { x: 3, y: 2 };
    const expected = field.occludingPolygons(point);
    const copy = field.occludingPolygons(point);
    expect(copy).toEqual(expected);
    copy[0].pop();
    copy.pop();
    expect(field.occludingPolygons(point)).toEqual(expected);
    expect(field.occludingPolygons({ x: NaN, y: 0 })).toEqual([]);
    expect(field.occludingPolygons({ x: -1, y: 0 })).toEqual([]);
  });

  it('blocks ascent, descent, long cliff crossings and exact boundary endpoints', () => {
    const field = terrace();
    expect(field.canTraverse({ x: 3, y: 2 }, { x: 4, y: 2 })).toBe(false);
    expect(field.canTraverse({ x: 4, y: 2 }, { x: 3, y: 2 })).toBe(false);
    expect(field.canTraverse({ x: 1, y: 2 }, { x: 9, y: 2 })).toBe(false);
    expect(field.canTraverse({ x: 3, y: 2 }, { x: 3.5, y: 2 })).toBe(false);
    expect(field.canTraverse({ x: 3.5, y: 2 }, { x: 3, y: 2 })).toBe(false);
  });

  it('does not cut between diagonally touching cells over either cliff corner', () => {
    const field = new HeightField({
      width: 4,
      height: 4,
      cells: [
        { x: 1, y: 0, height: 32 },
        { x: 0, y: 1, height: 32 },
      ],
    });
    expect(field.canTraverse({ x: 0, y: 0 }, { x: 1, y: 1 })).toBe(false);
    expect(field.canTraverse({ x: 0.49, y: 0.49 }, { x: 0.51, y: 0.51 })).toBe(
      false,
    );
    expect(field.canTraverse({ x: 1, y: 1 }, { x: 0, y: 0 })).toBe(false);
  });

  it('checks fixture obstacles along the whole segment and both diagonal side legs', () => {
    const field = flat();
    const fixture = (point: TerrainPoint) =>
      Math.hypot(point.x - 4, point.y - 3) < 0.22;
    expect(field.canTraverse({ x: 1, y: 3 }, { x: 7, y: 3 }, fixture)).toBe(
      false,
    );
    expect(field.canTraverse({ x: 1, y: 4 }, { x: 7, y: 4 }, fixture)).toBe(
      true,
    );
    const diagonalBlock = (point: TerrainPoint) =>
      (point.x >= 0.5 && point.y < 0.5) || (point.x < 0.5 && point.y >= 0.5);
    expect(
      field.canTraverse(
        { x: 0.49, y: 0.49 },
        { x: 0.51, y: 0.51 },
        diagonalBlock,
      ),
    ).toBe(false);
  });

  it('rejects terrain outside the map and nonfinite traversal or picking', () => {
    const field = flat();
    expect(field.canTraverse({ x: 0, y: 0 }, { x: -0.6, y: 0 })).toBe(false);
    expect(field.canTraverse({ x: NaN, y: 0 }, { x: 0, y: 0 })).toBe(false);
    expect(field.canTraverse({ x: 0, y: 0 }, { x: Infinity, y: 0 })).toBe(
      false,
    );
    expect(field.pick(NaN, 0)).toBeNull();
    expect(field.pick(0, Infinity)).toBeNull();
  });

  it('allows flat elevated property but rejects stairs and any footprint touching a cliff', () => {
    const field = terrace();
    expect(field.isLevelArea(5, 3, 1)).toBe(true);
    expect(field.isLevelArea(0, 2, 0.2)).toBe(true);
    expect(field.isLevelArea(2, 3, 0)).toBe(false);
    expect(field.isLevelArea(4, 2, 0.5)).toBe(false);
    expect(field.isLevelArea(3, 2, 0.5)).toBe(false);
    expect(field.isLevelArea(5, 3, 2)).toBe(false);
    expect(field.isLevelArea(0, 0, 1)).toBe(false);
    expect(field.isLevelArea(0, 0, -1)).toBe(false);
    expect(field.isLevelArea(0, 0, NaN)).toBe(false);
  });

  it('routes around a cliff to the continuous stair entrance', () => {
    const field = terrace();
    const start = { x: 1, y: 1 };
    const goal = { x: 5, y: 1 };
    const route = field.findPath(start, goal);
    expect(route.length).toBeGreaterThan(2);
    expectPoint(route[0], start);
    expectPoint(route.at(-1), goal);
    expect(route.some((point) => field.cellAt(point.x, point.y)?.stair)).toBe(
      true,
    );
    for (let index = 1; index < route.length; index++)
      expect(field.canTraverse(route[index - 1], route[index])).toBe(true);
    expect(field.findPath(start, goal)).toEqual(route);
  });

  it('preserves fractional saved positions rather than snapping onto a route lattice', () => {
    const field = flat();
    const start = { x: 1.17, y: 2.23 };
    const goal = { x: 7.04, y: 3.37 };
    const blocked = (point: TerrainPoint) =>
      point.x >= 3 && point.x <= 4 && point.y < 4;
    const route = field.findPath(start, goal, blocked);
    expect(route.length).toBeGreaterThan(2);
    expectPoint(route[0], start);
    expectPoint(route.at(-1), goal);
    expect(route.every((point) => !blocked(point))).toBe(true);
    for (let index = 1; index < route.length; index++)
      expect(field.canTraverse(route[index - 1], route[index], blocked)).toBe(
        true,
      );
  });

  it('can stop within reach of a fixture without routing through its blocked center', () => {
    const field = flat();
    const goal = { x: 5.1, y: 3.2 };
    const blocked = (point: TerrainPoint) =>
      Math.hypot(point.x - goal.x, point.y - goal.y) < 0.5;
    expect(field.findPath({ x: 1, y: 3 }, goal, blocked)).toEqual([]);
    const route = field.findPath({ x: 1, y: 3 }, goal, blocked, {
      goalRadius: 0.9,
    });
    const endpoint = route.at(-1)!;
    expect(Math.hypot(endpoint.x - goal.x, endpoint.y - goal.y)).toBeCloseTo(
      0.9,
    );
    expect(route.every((point) => !blocked(point))).toBe(true);
  });

  it('does not mistake a within-radius point across a cliff for usable fixture access', () => {
    const field = terrace();
    const start = { x: 3, y: 1 };
    const goal = { x: 4, y: 1 };
    const fixture = (point: TerrainPoint) =>
      Math.hypot(point.x - goal.x, point.y - goal.y) < 0.4;
    const route = field.findPath(start, goal, fixture, { goalRadius: 1.1 });
    expect(route.length).toBeGreaterThan(1);
    const endpoint = route.at(-1)!;
    expect(
      Math.hypot(endpoint.x - goal.x, endpoint.y - goal.y),
    ).toBeLessThanOrEqual(1.1 + 1e-7);
    expect(field.canTraverse(endpoint, goal)).toBe(true);
    expect(route.some((point) => field.cellAt(point.x, point.y)?.stair)).toBe(
      true,
    );
    const noStairs = new HeightField({
      width: 7,
      height: 7,
      cells: [{ x: 4, y: 4, height: 32 }],
    });
    expect(
      noStairs.findPath({ x: 3, y: 4 }, { x: 4, y: 4 }, undefined, {
        goalRadius: 1.1,
      }),
    ).toEqual([]);
  });

  it('fails closed for unreachable routes, search limits and invalid route requests', () => {
    const field = terrace();
    const start = { x: 1, y: 1 };
    const goal = { x: 5, y: 1 };
    const sealedEntrance = (point: TerrainPoint) =>
      point.x >= 2 && point.x <= 3;
    expect(field.findPath(start, goal, sealedEntrance)).toEqual([]);
    expect(field.findPath(start, goal, undefined, { maxVisited: 1 })).toEqual(
      [],
    );
    expect(field.findPath(start, goal, undefined, { step: 0 })).toEqual([]);
    expect(field.findPath(start, goal, undefined, { goalRadius: -1 })).toEqual(
      [],
    );
    expect(field.findPath(start, { x: 100, y: 0 })).toEqual([]);
    expect(field.findPath(start, start)).toEqual([start]);
  });

  it('rejects malformed terrain instead of silently introducing an unpickable surface', () => {
    expect(() => new HeightField({ width: 0, height: 2 })).toThrow();
    expect(
      () =>
        new HeightField({
          width: 2,
          height: 2,
          cells: [{ x: 0, y: 0, height: NaN }],
        }),
    ).toThrow();
    expect(
      () =>
        new HeightField({
          width: 2,
          height: 2,
          cells: [{ x: 0, y: 0, height: 0, slopeX: 40 }],
        }),
    ).toThrow();
    expect(
      () =>
        new HeightField({
          width: 2,
          height: 2,
          cells: [{ x: 2, y: 0, height: 0 }],
        }),
    ).toThrow();
    expect(
      () =>
        new HeightField({
          width: 2,
          height: 2,
          cells: [
            { x: 0, y: 0, height: 0 },
            { x: 0, y: 0, height: 1 },
          ],
        }),
    ).toThrow();
  });
});
