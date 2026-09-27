import { describe, expect, it } from 'vitest';
import { BOAR_DEFINITIONS } from '../../src/wildlife';
import { homeTerrain } from '../../src/home-terrain';
import { selectConnectedHome } from '../../src/wildlife-home';
import {
  distance,
  fixtures,
  fixtureRadius,
  protectedSettlement,
  reservedCampaignSite,
  roadAt,
  water,
  terrainAt,
  trader,
  grower,
  SPAWN,
  type Point,
} from '../../src/world';

/** Current scene policy: these are the existing local distances, not W03 tuning. */
function territory(home: Point) {
  const terrain = homeTerrain([]);
  const canOccupy = (point: Point) =>
    distance(point, home) <= 5 &&
    !water(point.x, point.y) &&
    !protectedSettlement(point.x, point.y) &&
    !reservedCampaignSite(point.x, point.y) &&
    !roadAt(point.x, point.y) &&
    !fixtures.some(
      (fixture) =>
        fixture.kind !== 'camp' &&
        distance(point, fixture) < fixtureRadius(fixture),
    );
  const canTraverse = (from: Point, to: Point) =>
    terrain.canTraverse(from, to, (point) => !canOccupy(point));
  const candidates: Point[] = [];
  for (let x = home.x - 4; x <= home.x + 4; x += 0.5)
    for (let y = home.y - 4; y <= home.y + 4; y += 0.5)
      if (canOccupy({ x, y })) candidates.push({ x, y });
  const selected = selectConnectedHome(candidates, home, canTraverse);
  const byPosition = new Map(
    candidates.map((point) => [`${point.x},${point.y}`, point]),
  );
  const reached = new Set<string>();
  const queue = selected ? [selected] : [];
  if (selected) reached.add(`${selected.x},${selected.y}`);
  for (let index = 0; index < queue.length; index++) {
    const point = queue[index];
    for (const dx of [-0.5, 0, 0.5]) {
      for (const dy of [-0.5, 0, 0.5]) {
        if (dx === 0 && dy === 0) continue;
        const key = `${point.x + dx},${point.y + dy}`;
        const neighbor = byPosition.get(key);
        if (
          neighbor &&
          !reached.has(key) &&
          canTraverse(point, neighbor) &&
          canTraverse(neighbor, point)
        ) {
          reached.add(key);
          queue.push(neighbor);
        }
      }
    }
  }
  return { candidates, selected, reached, canOccupy, canTraverse };
}

describe('three provisional boar territories (unit integration; local map functions, no network)', () => {
  it('keeps the original home and places two separate forest homes on the current map', () => {
    expect(BOAR_DEFINITIONS.map(({ id, home }) => ({ id, home }))).toEqual([
      { id: 'boar', home: { x: 35, y: 27 } },
      { id: 'boar-north', home: { x: 20, y: 5 } },
      { id: 'boar-west', home: { x: 5, y: 25 } },
    ]);
    for (const definition of BOAR_DEFINITIONS.filter(({ id }) => id !== 'boar'))
      expect(terrainAt(definition.home.x, definition.home.y)).toBe('woodland');
    for (let index = 0; index < BOAR_DEFINITIONS.length; index++)
      for (let other = index + 1; other < BOAR_DEFINITIONS.length; other++)
        expect(
          distance(BOAR_DEFINITIONS[index].home, BOAR_DEFINITIONS[other].home),
        ).toBeGreaterThan(5 + 5);
  });

  it.each(BOAR_DEFINITIONS)(
    '$id retains its exact home in a usable connected component',
    ({ home }) => {
      const habitat = territory(home);
      expect(habitat.selected).toEqual(home);
      expect(habitat.canOccupy(home)).toBe(true);
      expect(habitat.reached.size).toBeGreaterThan(100);
      expect(
        habitat.candidates.every((point) => distance(point, home) <= 5),
      ).toBe(true);
    },
  );

  it.each(BOAR_DEFINITIONS.filter(({ id }) => id !== 'boar'))(
    '$id has no disconnected sample pocket',
    ({ home }) => {
      const habitat = territory(home);
      expect(habitat.reached.size).toBe(habitat.candidates.length);
    },
  );

  it('leaves the start and village services outside every home’s five-tile territory', () => {
    const hearth = fixtures.find((fixture) => fixture.id === 'camp')!;
    for (const { home } of BOAR_DEFINITIONS)
      for (const service of [SPAWN, trader, grower, hearth])
        expect(distance(home, service)).toBeGreaterThan(5);
  });

  it('does not overlap the existing boss arena, approach or Works reservation', () => {
    for (const { home } of BOAR_DEFINITIONS)
      for (let x = home.x - 5; x <= home.x + 5; x += 0.25)
        for (let y = home.y - 5; y <= home.y + 5; y += 0.25)
          if (distance({ x, y }, home) <= 5)
            expect(reservedCampaignSite(x, y)).toBe(false);
  });

  it('keeps the western trail protected even though it runs beside the western habitat', () => {
    const west = BOAR_DEFINITIONS.find(({ id }) => id === 'boar-west')!;
    const habitat = territory(west.home);
    const trail = { x: 9, y: 23 };
    expect(distance(trail, west.home)).toBeLessThan(5);
    expect(roadAt(trail.x, trail.y)).toBe(true);
    expect(habitat.canOccupy(trail)).toBe(false);
    expect(habitat.canTraverse(west.home, trail)).toBe(false);
  });
});
