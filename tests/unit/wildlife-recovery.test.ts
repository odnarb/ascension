import { describe, expect, it } from 'vitest';
import { HeightField, type TerrainPoint } from '../../src/terrain';
import {
  canTraverseRecoveryEdge,
  findWildlifeRecoveryPath,
  stepWildlifeRecovery,
  type WildlifeRecoveryPolicy,
} from '../../src/wildlife-recovery';
import { BOAR_DEFINITIONS } from '../../src/wildlife';
import { homeTerrain } from '../../src/home-terrain';
import { selectConnectedHome } from '../../src/wildlife-home';
import {
  distance,
  fixtureRadius,
  fixturesForBuildings,
  protectedSettlement,
  reservedCampaignSite,
  roadAt,
  water,
} from '../../src/world';

type Point = TerrainPoint;
const anchor = { x: 10, y: 10 };
const terrain = new HeightField({ width: 24, height: 24 });
function policy(
  overrides: Partial<WildlifeRecoveryPolicy> = {},
): WildlifeRecoveryPolicy {
  return {
    anchor,
    territoryRadius: 5,
    propertyBuffer: 2,
    properties: [anchor],
    terrain,
    blocked: () => false,
    ...overrides,
  };
}
function routeWith(
  rules: WildlifeRecoveryPolicy,
  from: Point,
  home: Point | undefined,
) {
  const canOccupy = (point: Point) =>
    distance(point, rules.anchor) <= rules.territoryRadius &&
    !rules.blocked(point) &&
    rules.properties.every(
      (property) => distance(point, property) >= rules.propertyBuffer,
    );
  const canTraverse = (a: Point, b: Point) =>
    canTraverseRecoveryEdge(a, b, rules);
  return {
    route: findWildlifeRecoveryPath(from, home, canOccupy, canTraverse),
    canOccupy,
    canTraverse,
  };
}

describe('living wildlife walking recovery — unit, local functions only', () => {
  it('walks outward from an existing field buffer in small steps, without snapping to the home', () => {
    const home = { x: 12.5, y: 10 };
    const { route, canTraverse } = routeWith(policy(), anchor, home);
    expect(route).toEqual([anchor, home]);
    const first = stepWildlifeRecovery(anchor, route, 1.25 * 0.05, canTraverse);
    expect(first.position.x).toBeCloseTo(10.0625);
    expect(first.position.y).toBe(10);
    expect(first.complete).toBe(false);
    expect(first.moved).toBe(true);
    expect(route).toEqual([anchor, home]);
    let current = first;
    for (let frame = 0; frame < 50 && !current.complete; frame++) {
      const before = current.position;
      current = stepWildlifeRecovery(
        before,
        current.route,
        0.0625,
        canTraverse,
      );
      expect(distance(current.position, anchor)).toBeGreaterThanOrEqual(
        distance(before, anchor),
      );
      expect(distance(current.position, before)).toBeLessThanOrEqual(
        0.0625 + 1e-7,
      );
    }
    expect(current.position).toEqual(home);
    expect(current.complete).toBe(true);
  });

  it('cannot cut farther through a parcel, even if the far endpoint is outside it', () => {
    const rules = policy();
    expect(
      canTraverseRecoveryEdge({ x: 10.5, y: 10 }, { x: 12.5, y: 10 }, rules),
    ).toBe(true);
    expect(
      canTraverseRecoveryEdge({ x: 10.5, y: 10 }, { x: 7.5, y: 10 }, rules),
    ).toBe(false);
  });

  it('keeps short prefixes of an accepted outward diagonal walkable despite virtual axis-corner probes', () => {
    const rules = policy();
    const start = { x: 10.5, y: 10.016 };
    const next = { x: 11, y: 9.516 };
    const canTraverse = (from: Point, to: Point) =>
      canTraverseRecoveryEdge(from, to, rules);
    expect(canTraverse(start, next)).toBe(true);
    const moved = stepWildlifeRecovery(start, [next], 0.021, canTraverse);
    expect(moved.blocked).toBe(false);
    expect(moved.moved).toBe(true);
    expect(distance(moved.position, anchor)).toBeGreaterThan(
      distance(start, anchor),
    );
    // The corresponding axis-only move really would approach the parcel.
    expect(canTraverse(start, { x: start.x, y: moved.position.y })).toBe(false);
  });

  it('cannot enter a different buffer or reenter one after leaving', () => {
    const other = { x: 13, y: 10 };
    expect(
      canTraverseRecoveryEdge(
        anchor,
        { x: 12.5, y: 10 },
        policy({ properties: [anchor, other] }),
      ),
    ).toBe(false);
    expect(
      canTraverseRecoveryEdge({ x: 12.2, y: 10 }, { x: 11.9, y: 10 }, policy()),
    ).toBe(false);
  });

  it('keeps the existing territory boundary and protected routes strict, including the whole edge', () => {
    expect(canTraverseRecoveryEdge(anchor, { x: 16, y: 10 }, policy())).toBe(
      false,
    );
    const road = policy({
      blocked: (point) => point.x >= 11 && point.x <= 11.3,
    });
    expect(canTraverseRecoveryEdge(anchor, { x: 12.5, y: 10 }, road)).toBe(
      false,
    );
    expect(routeWith(road, anchor, { x: 12.5, y: 10 }).route).toEqual([]);
  });

  it('finds a deterministic walking detour around a solid object without crossing it', () => {
    const rules = policy({
      blocked: (point) => distance(point, { x: 12, y: 10 }) < 0.7,
    });
    const planned = routeWith(rules, anchor, { x: 13, y: 10 });
    expect(planned.route.length).toBeGreaterThan(2);
    expect(planned.route).toEqual(
      routeWith(rules, anchor, { x: 13, y: 10 }).route,
    );
    expect(planned.route[0]).toEqual(anchor);
    expect(planned.route.at(-1)).toEqual({ x: 13, y: 10 });
    expect(planned.route.some((point) => Math.abs(point.y - 10) >= 1)).toBe(
      true,
    );
    for (let index = 1; index < planned.route.length; index++)
      expect(
        planned.canTraverse(planned.route[index - 1], planned.route[index]),
      ).toBe(true);
  });

  it('leaves an animal embedded in a solid cottage stationary rather than tunneling out', () => {
    const rules = policy({ blocked: (point) => distance(point, anchor) < 0.7 });
    expect(routeWith(rules, anchor, { x: 12.5, y: 10 }).route).toEqual([]);
  });

  it('rejects a disconnected home across a cliff', () => {
    const cells = [];
    for (let x = 12; x < 24; x++)
      for (let y = 0; y < 24; y++) cells.push({ x, y, height: 32 });
    const rules = policy({
      terrain: new HeightField({ width: 24, height: 24, cells }),
    });
    expect(routeWith(rules, anchor, { x: 13, y: 10 }).route).toEqual([]);
  });

  it('returns no route when no valid home exists or all candidate homes remain blocked', () => {
    expect(routeWith(policy(), anchor, undefined).route).toEqual([]);
    expect(routeWith(policy(), anchor, { x: 10.1, y: 10 }).route).toEqual([]);
    expect(
      routeWith(policy({ blocked: () => true }), anchor, { x: 12.5, y: 10 })
        .route,
    ).toEqual([]);
  });

  it('stops before a new obstruction on an already planned route', () => {
    const { route } = routeWith(policy(), anchor, { x: 12.5, y: 10 });
    const changed = policy({ blocked: (point) => point.x >= 10.03 });
    const result = stepWildlifeRecovery(anchor, route, 0.0625, (from, to) =>
      canTraverseRecoveryEdge(from, to, changed),
    );
    expect(result).toMatchObject({
      position: anchor,
      blocked: true,
      moved: false,
      complete: false,
    });
  });

  it('resumes from exact fractional saved coordinates without a grid snap', () => {
    const start = { x: 10.0637, y: 10.0315 };
    const planned = routeWith(policy(), start, { x: 12.5, y: 11 });
    expect(planned.route[0]).toEqual(start);
    const first = stepWildlifeRecovery(
      start,
      planned.route,
      0.03125,
      planned.canTraverse,
    );
    const loaded = routeWith(policy(), first.position, { x: 12.5, y: 11 });
    expect(loaded.route[0]).toEqual(first.position);
    expect(distance(first.position, start)).toBeCloseTo(0.03125);
  });

  it('honors zero budget and divides one budget across multiple route segments', () => {
    const route = [anchor, { x: 10.5, y: 10 }, { x: 10.5, y: 11 }];
    expect(stepWildlifeRecovery(anchor, route, 0, () => true)).toMatchObject({
      position: anchor,
      moved: false,
      complete: false,
    });
    const step = stepWildlifeRecovery(anchor, route, 0.75, () => true);
    expect(step.position).toEqual({ x: 10.5, y: 10.25 });
    expect(step.route).toEqual([{ x: 10.5, y: 11 }]);
  });

  it('bounds path work and rejects malformed movement inputs', () => {
    expect(
      findWildlifeRecoveryPath(
        anchor,
        { x: 13, y: 10 },
        () => true,
        () => false,
        { maxVisited: 1 },
      ),
    ).toEqual([]);
    expect(
      findWildlifeRecoveryPath(
        anchor,
        { x: 13, y: 10 },
        () => true,
        () => true,
        { step: 0 },
      ),
    ).toEqual([]);
    expect(canTraverseRecoveryEdge(anchor, { x: NaN, y: 10 }, policy())).toBe(
      false,
    );
    expect(
      canTraverseRecoveryEdge(
        anchor,
        { x: 13, y: 10 },
        policy({ propertyBuffer: NaN }),
      ),
    ).toBe(false);
    expect(
      stepWildlifeRecovery(anchor, [{ x: 12.5, y: 10 }], NaN, () => true),
    ).toMatchObject({ position: anchor, blocked: true, moved: false });
  });
});

describe('three current habitats — unit integration, same map and distances', () => {
  for (const definition of BOAR_DEFINITIONS) {
    it(`walks ${definition.id} out of a newly placed field toward a connected home`, () => {
      const field = { id: 'new-field', kind: 'field', ...definition.home };
      const properties = [field];
      const scenery = fixturesForBuildings(properties);
      const rules = policy({
        anchor: definition.home,
        properties,
        terrain: homeTerrain(properties),
        blocked: (point) =>
          water(point.x, point.y) ||
          protectedSettlement(point.x, point.y) ||
          reservedCampaignSite(point.x, point.y) ||
          roadAt(point.x, point.y) ||
          scenery.some(
            (fixture) =>
              fixture.kind !== 'camp' &&
              distance(point, fixture) < fixtureRadius(fixture),
          ),
      });
      const canOccupy = (point: Point) =>
        distance(point, definition.home) <= 5 &&
        !rules.blocked(point) &&
        distance(point, field) >= 2;
      const candidates = [];
      for (let x = definition.home.x - 4; x <= definition.home.x + 4; x += 0.5)
        for (
          let y = definition.home.y - 4;
          y <= definition.home.y + 4;
          y += 0.5
        )
          if (canOccupy({ x, y })) candidates.push({ x, y });
      const home = selectConnectedHome(
        candidates,
        definition.home,
        (from, to) =>
          rules.terrain.canTraverse(from, to, (point) => !canOccupy(point)),
      );
      expect(home).toBeDefined();
      const planned = routeWith(rules, definition.home, home);
      expect(planned.route.length).toBeGreaterThan(1);
      for (const [dx, dy] of [
        [0.016, 0],
        [-0.016, 0],
        [0, 0.016],
        [0, -0.016],
        [0.012, 0.012],
        [-0.012, -0.012],
      ]) {
        const start = { x: definition.home.x + dx, y: definition.home.y + dy };
        const fractional = routeWith(rules, start, home);
        const context = `${definition.id}: ${JSON.stringify(start)} to ${JSON.stringify(home)}`;
        expect(fractional.route.length, context).toBeGreaterThan(1);
        let at = start;
        let steps = fractional.route;
        for (let frame = 0; frame < 300 && steps.length; frame++) {
          const next = stepWildlifeRecovery(
            at,
            steps,
            0.021,
            fractional.canTraverse,
          );
          expect(
            next.blocked,
            `${context}, blocked at ${JSON.stringify(at)}`,
          ).toBe(false);
          if (distance(at, field) < 2)
            expect(
              distance(next.position, field) + 1e-7,
              context,
            ).toBeGreaterThanOrEqual(distance(at, field));
          at = next.position;
          steps = next.route;
        }
        expect(steps, context).toEqual([]);
      }
      let position = { ...definition.home };
      let route = planned.route;
      for (let frame = 0; frame < 300 && route.length; frame++) {
        const step = stepWildlifeRecovery(
          position,
          route,
          0.0625,
          planned.canTraverse,
        );
        expect(step.blocked).toBe(false);
        expect(distance(position, step.position)).toBeLessThanOrEqual(
          0.0625 + 1e-7,
        );
        position = step.position;
        route = step.route;
      }
      expect(position).toEqual(home);
      expect(planned.canOccupy(position)).toBe(true);
      expect(route).toEqual([]);
    });
  }
});
