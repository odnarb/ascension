import { describe, expect, it } from 'vitest';
import {
  MAP_WIDTH,
  MAP_HEIGHT,
  LAND_MAX_X,
  LAND_MAX_Y,
  SPAWN,
  WOODLAND_APPROACH,
  WOODLAND_BOSS_HOME,
  WORKS_SITE,
  WORKS_WARD,
  fixtures,
  fixtureRadius,
  fixturesForBuildings,
  roads,
  roadAt,
  water,
  distance,
  villagers,
  wildlifeHomes,
  boarHome,
  protectedSettlement,
  reservedCampaignSite,
  staticPlacementBlocked,
  iso,
  uniso,
  groundStep,
  HERO_GROUND_SPEED,
  type Point,
} from '../../src/world';

// Quarter-tile traversal checks actual fixture footprints, with an additional
// movement margin. It does not mistake water-only connectivity for accessibility.
function blocked(point: Point, wardClosed = false) {
  return (
    water(point.x, point.y) ||
    fixtures.some(
      (fixture) =>
        fixtureRadius(fixture) > 0 &&
        distance(point, fixture) < fixtureRadius(fixture) + 0.2,
    ) ||
    (wardClosed &&
      point.x >= WORKS_WARD.minX &&
      point.x <= WORKS_WARD.maxX &&
      point.y >= WORKS_WARD.minY &&
      point.y <= WORKS_WARD.maxY)
  );
}

function walkableFromSpawn(wardClosed = false, roadsOnly = false) {
  const queue = [{ x: SPAWN.x * 4, y: SPAWN.y * 4 }];
  const seen = new Set<string>();
  const reachable: Point[] = [];
  for (let head = 0; head < queue.length; head++) {
    const cell = queue[head];
    const key = `${cell.x},${cell.y}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const point = { x: cell.x / 4, y: cell.y / 4 };
    if (blocked(point, wardClosed) || (roadsOnly && !roadAt(point.x, point.y)))
      continue;
    reachable.push(point);
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      queue.push({ x: cell.x + dx, y: cell.y + dy });
  }
  return reachable;
}

describe('authored doubled overworld (unit; no network)', () => {
  it('doubles tile area while retaining tile scale and independent rectangular boundaries', () => {
    expect(MAP_WIDTH * MAP_HEIGHT).toBe(30 * 30 * 2);
    expect([MAP_WIDTH, MAP_HEIGHT]).toEqual([45, 40]);
    expect(iso(1, 0)).toEqual({ x: 40, y: 20 });
    for (const point of [SPAWN, { x: 41.2, y: 36.3 }, { x: 3, y: 7 }]) {
      const screen = iso(point.x, point.y);
      const restored = uniso(screen.x, screen.y);
      expect(restored.x).toBeCloseTo(point.x);
      expect(restored.y).toBeCloseTo(point.y);
    }
    expect(water(LAND_MAX_X, 20)).toBe(false);
    expect(water(LAND_MAX_X + 0.01, 20)).toBe(true);
    expect(water(20, LAND_MAX_Y)).toBe(false);
    expect(water(20, LAND_MAX_Y + 0.01)).toBe(true);
    expect(water(36, 30)).toBe(true);
  });

  it('moves the hero the same ground distance in every screen direction', () => {
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4,
        step = groundStep(Math.cos(angle), Math.sin(angle), 1),
        screen = iso(step.x, step.y);
      expect(Math.hypot(step.x, step.y)).toBeCloseTo(1);
      expect(Math.atan2(screen.y, screen.x)).toBeCloseTo(
        Math.atan2(Math.sin(angle), Math.cos(angle)),
      );
    }
    const toScreen = (p: Point) => iso(p.x, p.y),
      across = toScreen(groundStep(1, 0, HERO_GROUND_SPEED)),
      down = toScreen(groundStep(0, 1, HERO_GROUND_SPEED));
    expect(Math.hypot(across.x, across.y)).toBeCloseTo(145);
    expect(Math.hypot(down.x, down.y)).toBeCloseTo(72.5);
    expect(groundStep(0, 0, 3)).toEqual({ x: 0, y: 0 });
  });

  it('retains every legacy resource identity, with unique IDs and room for saved recovery timers', () => {
    const byId = new Map(fixtures.map((fixture) => [fixture.id, fixture]));
    expect(byId.size).toBe(fixtures.length);
    for (let i = 0; i < 30; i++)
      expect(byId.get(`tree-${i}`)?.kind).toBe('tree');
    for (let i = 0; i < 9; i++)
      expect(byId.get(`rock-${i}`)?.kind).toBe('rock');
    for (let i = 0; i < 3; i++)
      expect(byId.get(`berries-${i}`)?.kind).toBe('berries');
    for (let i = 3; i < 6; i++)
      expect(byId.get(`herbs-${i}`)?.kind).toBe('herbs');
    for (let i = 6; i < 9; i++)
      expect(byId.get(`copper-${i}`)?.kind).toBe('iron');
    expect(fixtures.length).toBeLessThan(200);
    expect(fixtures.every((fixture) => !water(fixture.x, fixture.y))).toBe(
      true,
    );
  });

  it('connects every road to the spawn and keeps the whole centerline free of fixture collision', () => {
    const reachable = walkableFromSpawn(false, true);
    for (const road of roads) {
      for (let i = 1; i < road.points.length; i++) {
        const a = road.points[i - 1],
          b = road.points[i];
        const steps = Math.ceil(distance(a, b) * 4);
        for (let j = 0; j <= steps; j++) {
          const point = {
            x: a.x + ((b.x - a.x) * j) / steps,
            y: a.y + ((b.y - a.y) * j) / steps,
          };
          expect(blocked(point), `${road.id} at ${point.x},${point.y}`).toBe(
            false,
          );
          expect(
            reachable.some((candidate) => distance(candidate, point) < 0.36),
            road.id,
          ).toBe(true);
        }
      }
    }
  });

  it('provides reachable interaction frontages for all services, resources and both campaign destinations', () => {
    const reachable = walkableFromSpawn();
    for (const target of [
      ...fixtures,
      ...villagers,
      WOODLAND_APPROACH,
      WORKS_SITE,
    ])
      expect(
        reachable.some((point) => distance(point, target) < 1.55),
        JSON.stringify(target),
      ).toBe(true);
    // The regional gate never cuts off early crafting, gathering or its own approach.
    const beforeVictory = walkableFromSpawn(true);
    for (const target of [...fixtures, ...villagers, WOODLAND_APPROACH])
      expect(
        beforeVictory.some((point) => distance(point, target) < 1.55),
        JSON.stringify(target),
      ).toBe(true);
    expect(
      beforeVictory.some((point) => distance(point, WOODLAND_BOSS_HOME) < 0.4),
    ).toBe(true);
  });

  it('leaves safe village trips and open southern homestead parcels', () => {
    expect(protectedSettlement(SPAWN.x, SPAWN.y)).toBe(true);
    expect(protectedSettlement(boarHome.x, boarHome.y)).toBe(false);
    for (const animal of [...wildlifeHomes, boarHome]) {
      expect(blocked(animal), JSON.stringify(animal)).toBe(false);
      expect(reservedCampaignSite(animal.x, animal.y)).toBe(false);
    }
    expect(distance(SPAWN, boarHome)).toBeGreaterThan(10);
    let available = 0;
    for (let x = 16; x <= 31; x++)
      for (let y = 26; y <= 36; y++)
        if (!staticPlacementBlocked(x, y, [])) available++;
    expect(available).toBeGreaterThan(30);
    for (const point of [
      SPAWN,
      WOODLAND_APPROACH,
      WOODLAND_BOSS_HOME,
      WORKS_SITE,
      ...villagers,
    ])
      expect(staticPlacementBlocked(point.x, point.y, [])).toBe(true);
    expect(staticPlacementBlocked(36, 30, [])).toBe(true);
    expect(staticPlacementBlocked(NaN, 30, [])).toBe(true);
    expect(staticPlacementBlocked(23, 35, [])).toBe(false);
    expect(
      staticPlacementBlocked(23, 35, [
        { id: 'home', kind: 'cottage', x: 23, y: 35 },
      ]),
    ).toBe(true);
  });

  it('lets scenery yield to saved property without losing services or mutating resource identities', () => {
    const tree = fixtures.find((fixture) => fixture.id === 'tree-0')!;
    const buildings = [
      { id: 'old-cottage', kind: 'cottage', x: tree.x, y: tree.y },
    ];
    expect(staticPlacementBlocked(tree.x, tree.y, [])).toBe(true);
    expect(staticPlacementBlocked(tree.x, tree.y, [], true)).toBe(false);
    expect(
      fixturesForBuildings(buildings).some((fixture) => fixture.id === tree.id),
    ).toBe(false);
    expect(
      fixturesForBuildings([]).some((fixture) => fixture.id === tree.id),
    ).toBe(true);
    for (const service of fixtures.filter((fixture) =>
      [
        'stall',
        'cottage',
        'camp',
        'ruin',
        'forge',
        'smelter',
        'tanningRack',
        'workbench',
        'grindstone',
      ].includes(fixture.kind),
    )) {
      const overlapping = [
        { id: 'old-parcel', kind: 'field', x: service.x, y: service.y },
      ];
      expect(
        fixturesForBuildings(overlapping).some(
          (fixture) => fixture.id === service.id,
        ),
      ).toBe(true);
      expect(staticPlacementBlocked(service.x, service.y, [], true)).toBe(true);
    }
  });
});
