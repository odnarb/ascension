import { describe, expect, it } from 'vitest';
import { SpatialIndex } from '../../src/spatial-index';
import { fixtures, fixturesForBuildings } from '../../src/world';

describe('static spatial buckets (unit; pure functions, no network)', () => {
  it('matches the authored fixture list at every half-tile query near the iron district', () => {
    const index = new SpatialIndex(fixtures);
    for (let x = 30; x <= 43; x += 0.5) {
      for (let y = 5; y <= 21; y += 0.5) {
        expect(index.query(x, y, 1.7)).toEqual(
          fixtures.filter(
            (fixture) => Math.hypot(fixture.x - x, fixture.y - y) <= 1.7,
          ),
        );
      }
    }
  });

  it('keeps authored order across buckets and includes the exact query boundary', () => {
    const points = [
      { x: 4, y: 0, id: 'east' },
      { x: -4, y: 0, id: 'west' },
      { x: 0, y: 0, id: 'center' },
    ];
    expect(new SpatialIndex(points).query(0, 0, 4)).toEqual(points);
    expect(new SpatialIndex(points).query(0, 0, 3.999)).toEqual([points[2]]);
  });

  it('handles negative coordinates and bucket boundaries without duplicate results', () => {
    const points = [
      { x: -4, y: -4 },
      { x: -3.9, y: -4 },
      { x: 0, y: 0 },
      { x: 4, y: 4 },
    ];
    const index = new SpatialIndex(points, 4);
    expect(index.query(-4, -4, 0)).toEqual([points[0]]);
    expect(index.query(-4, -4, 0.2)).toEqual(points.slice(0, 2));
    expect(index.query(0, 0, 100)).toEqual(points);
  });

  it('rebuilds the snapshot after saved property hides a scenery fixture', () => {
    const tree = fixtures.find((fixture) => fixture.kind === 'tree')!;
    const original = new SpatialIndex(fixtures);
    const rebuilt = new SpatialIndex(
      fixturesForBuildings([
        { id: 'saved-cottage', kind: 'cottage', x: tree.x, y: tree.y },
      ]),
    );
    expect(original.query(tree.x, tree.y, 0)).toContain(tree);
    expect(rebuilt.query(tree.x, tree.y, 0)).not.toContain(tree);
  });

  it('keeps snapshot coordinates until the caller rebuilds after a move', () => {
    const point = { x: 1, y: 1 };
    const old = new SpatialIndex([point]);
    point.x = 10;
    expect(old.query(1, 1, 0)).toEqual([point]);
    expect(old.query(10, 1, 0)).toEqual([]);
    expect(new SpatialIndex([point]).query(10, 1, 0)).toEqual([point]);
  });

  it('returns no results for empty, outside or invalid queries', () => {
    const index = new SpatialIndex([{ x: 1, y: 1 }]);
    expect(new SpatialIndex([]).query(0, 0, 100)).toEqual([]);
    expect(index.query(1000, 1000, 1)).toEqual([]);
    expect(index.query(NaN, 0, 1)).toEqual([]);
    expect(index.query(0, Infinity, 1)).toEqual([]);
    expect(index.query(0, 0, -1)).toEqual([]);
    expect(index.query(0, 0, Infinity)).toEqual([]);
  });

  it('rejects malformed bucket sizes and positions', () => {
    expect(() => new SpatialIndex([], 0)).toThrow();
    expect(() => new SpatialIndex([], -1)).toThrow();
    expect(() => new SpatialIndex([], NaN)).toThrow();
    expect(() => new SpatialIndex([{ x: 0, y: Infinity }])).toThrow();
  });
});
