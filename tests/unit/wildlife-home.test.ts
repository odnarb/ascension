import { describe, expect, it, vi } from 'vitest';
import { selectConnectedHome } from '../../src/wildlife-home';
import { HeightField } from '../../src/terrain';
import type { Point } from '../../src/world';

describe('connected wildlife homes (unit; pure functions, no network)', () => {
  it('chooses the largest local walkable area instead of the nearest disconnected pocket', () => {
    const candidates = [
      { x: 0, y: 0 },
      { x: 0.5, y: 0 },
      { x: 2, y: 0 },
      { x: 2.5, y: 0 },
      { x: 3, y: 0 },
    ];
    expect(selectConnectedHome(candidates, { x: 0, y: 0 }, () => true)).toEqual(
      { x: 2, y: 0 },
    );
  });

  it('refuses isolated or entirely blocked sites without inventing a fallback', () => {
    expect(selectConnectedHome([], { x: 0, y: 0 }, () => true)).toBeUndefined();
    expect(
      selectConnectedHome([{ x: 0, y: 0 }], { x: 0, y: 0 }, () => true),
    ).toBeUndefined();
    expect(
      selectConnectedHome(
        [
          { x: 0, y: 0 },
          { x: 1, y: 0 },
        ],
        { x: 0, y: 0 },
        () => true,
      ),
    ).toBeUndefined();
    expect(
      selectConnectedHome(
        [
          { x: 0, y: 0 },
          { x: 0.5, y: 0 },
        ],
        { x: 0, y: 0 },
        () => false,
      ),
    ).toBeUndefined();
  });

  it('ignores a clear endpoint when the whole edge crosses protected or blocked ground', () => {
    const candidates = [
      { x: 0, y: 0 },
      { x: 0.5, y: 0 },
      { x: 1, y: 0 },
      { x: 1.5, y: 0 },
    ];
    const field = new HeightField({ width: 3, height: 2 });
    const barrier = (point: Point) => point.x >= 0.2 && point.x <= 0.3;
    expect(
      selectConnectedHome(candidates, candidates[0], (a, b) =>
        field.canTraverse(a, b, barrier),
      ),
    ).toEqual({ x: 0.5, y: 0 });
  });

  it('uses the supplied diagonal corner rule instead of joining diagonal endpoints alone', () => {
    const field = new HeightField({
      width: 3,
      height: 3,
      cells: [
        { x: 1, y: 0, height: 32 },
        { x: 0, y: 1, height: 32 },
      ],
    });
    const diagonal = [
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ];
    expect(selectConnectedHome(diagonal, diagonal[0], () => true, 1)).toEqual(
      diagonal[0],
    );
    expect(
      selectConnectedHome(
        diagonal,
        diagonal[0],
        (a, b) => field.canTraverse(a, b),
        1,
      ),
    ).toBeUndefined();
  });

  it('accepts a valid diagonal edge but requires a route in both directions', () => {
    const candidates = [
      { x: 0, y: 0 },
      { x: 0.5, y: 0.5 },
    ];
    expect(selectConnectedHome(candidates, candidates[0], () => true)).toEqual(
      candidates[0],
    );
    expect(
      selectConnectedHome(candidates, candidates[0], (a, b) => b.x > a.x),
    ).toBeUndefined();
  });

  it('breaks component ties by nearest point, then y and x regardless of input order', () => {
    const candidates = [
      { x: 2, y: 1 },
      { x: 2.5, y: 1 },
      { x: 2, y: -1 },
      { x: 2.5, y: -1 },
      { x: -2, y: -1 },
      { x: -2.5, y: -1 },
    ];
    const preferred = { x: 0, y: 0 };
    const result = { x: -2, y: -1 };
    expect(selectConnectedHome(candidates, preferred, () => true)).toEqual(
      result,
    );
    expect(
      selectConnectedHome([...candidates].reverse(), preferred, () => true),
    ).toEqual(result);
    expect(
      selectConnectedHome(candidates, { x: 1.9, y: 1 }, () => true),
    ).toEqual({ x: 2, y: 1 });
  });

  it('breaks equal-distance point ties within the chosen component by y and x', () => {
    const candidates = [
      { x: 0.5, y: 0.5 },
      { x: -0.5, y: 0.5 },
      { x: 0.5, y: -0.5 },
      { x: -0.5, y: -0.5 },
    ];
    expect(
      selectConnectedHome(candidates, { x: 0, y: 0 }, () => true, 1),
    ).toEqual({ x: -0.5, y: -0.5 });
  });

  it('deduplicates repeated coordinates so they cannot qualify an isolated point or inflate a pocket', () => {
    expect(
      selectConnectedHome(
        [
          { x: 0, y: 0 },
          { x: 0, y: 0 },
        ],
        { x: 0, y: 0 },
        () => true,
      ),
    ).toBeUndefined();
    const candidates = [
      { x: 0, y: 0 },
      { x: 0.5, y: 0 },
      { x: 0, y: 0 },
      { x: 0.5, y: 0 },
      { x: 2, y: 0 },
      { x: 2.5, y: 0 },
      { x: 3, y: 0 },
    ];
    expect(selectConnectedHome(candidates, candidates[0], () => true)).toEqual({
      x: 2,
      y: 0,
    });
  });

  it('preserves fractional coordinates with a custom step and does not bridge missing samples', () => {
    const candidates = [
      { x: 1.17, y: 2.23 },
      { x: 1.27, y: 2.23 },
      { x: 1.47, y: 2.23 },
    ];
    const edges = vi.fn(() => true);
    expect(
      selectConnectedHome(candidates, { x: 1.47, y: 2.23 }, edges, 0.1),
    ).toEqual({ x: 1.27, y: 2.23 });
    expect(edges).toHaveBeenCalledTimes(2);
  });

  it('does not mutate candidates or preferred coordinates and returns an independent point', () => {
    const candidates = Object.freeze([
      Object.freeze({ x: 0.5, y: 0 }),
      Object.freeze({ x: 0, y: 0 }),
    ]);
    const preferred = Object.freeze({ x: 0, y: 0 });
    const selected = selectConnectedHome(candidates, preferred, () => true)!;
    expect(candidates).toEqual([
      { x: 0.5, y: 0 },
      { x: 0, y: 0 },
    ]);
    expect(preferred).toEqual({ x: 0, y: 0 });
    expect(selected).not.toBe(candidates[1]);
    selected.x = 20;
    expect(candidates[1].x).toBe(0);
  });

  it('ignores malformed candidates and fails safely for an invalid preference or step', () => {
    const candidates = [
      { x: NaN, y: 0 },
      { x: Infinity, y: 0 },
      { x: 0, y: 0 },
      { x: 0.5, y: 0 },
    ];
    expect(selectConnectedHome(candidates, { x: 0, y: 0 }, () => true)).toEqual(
      { x: 0, y: 0 },
    );
    expect(
      selectConnectedHome(candidates, { x: NaN, y: 0 }, () => true),
    ).toBeUndefined();
    for (const step of [0, -1, NaN, Infinity])
      expect(
        selectConnectedHome(candidates, { x: 0, y: 0 }, () => true, step),
      ).toBeUndefined();
  });
});
