import type { Building, State } from './model';
import { homeTerrain } from './home-terrain';
import {
  LAND_MAX_X,
  LAND_MAX_Y,
  SPAWN,
  WORKS_WARD,
  WOODLAND_BOSS_HOME,
  boarHome,
  distance,
  fixtureRadius,
  fixturesForBuildings,
  protectedSettlement,
  staticPlacementBlocked,
  water,
} from './world';

type Point = { x: number; y: number };
const finite = (n: unknown, min: number, max: number): n is number =>
  typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
const point = (p: unknown, min = 0, max = 30): p is Point =>
  !!p &&
  typeof p === 'object' &&
  finite((p as Point).x, min, max) &&
  finite((p as Point).y, min, max);
const damaged = () => {
  throw new Error(
    'This legacy save has invalid world coordinates. Your existing save was not changed.',
  );
};

/** Convert coordinates only after checking the original world's bounds.
 * The caller validates every other state field before activating this candidate.
 * This function never reads or writes storage; GameStore backs up the exact input.
 */
export function migrateLegacyWorld(
  s: Omit<State, 'version' | 'boars'> & {
    monster: { x: number; y: number; hp: number; looted: boolean };
  },
  sourceVersion: number,
) {
  if (
    !point(s.player) ||
    !point(s.monster) ||
    !Array.isArray(s.buildings) ||
    s.buildings.length > 50 ||
    !s.buildings.every((b) => point(b, 2, 27)) ||
    !Array.isArray(s.history) ||
    !s.journey ||
    !point(s.journey.home)
  )
    damaged();
  if (sourceVersion >= 7) {
    const boss = s.campaign?.regionalBoss;
    if (
      !point(boss) ||
      boss.x < 7.6 ||
      boss.x > 11.4 ||
      boss.y < 21 ||
      boss.y > 25
    )
      damaged();
    boss.x += WOODLAND_BOSS_HOME.x - 9.5;
    boss.y += WOODLAND_BOSS_HOME.y - 23.7;
  }

  const notes: string[] = [];
  const placed: Building[] = [];
  const obstructed: Building[] = [];
  // Reserve every clear original parcel before relocating any obstruction.
  // Otherwise an earlier displaced building could steal a later valid parcel.
  for (const building of s.buildings) {
    if (staticPlacementBlocked(building.x, building.y, placed, true))
      obstructed.push(building);
    else placed.push(building);
  }
  for (const building of obstructed) {
    const original = { x: building.x, y: building.y };
    const candidates: Point[] = [];
    for (let y = 2; y <= LAND_MAX_Y; y++) {
      for (let x = 2; x <= LAND_MAX_X; x++) {
        if (!staticPlacementBlocked(x, y, placed, true))
          candidates.push({ x, y });
      }
    }
    candidates.sort(
      (a, b) =>
        distance(a, original) - distance(b, original) || a.y - b.y || a.x - b.x,
    );
    if (!candidates.length)
      throw new Error(
        'No clear ground is available for a saved property. Your existing save was not changed.',
      );
    Object.assign(building, candidates[0]);
    notes.push(
      `${building.kind} moved from (${original.x}, ${original.y}) to (${building.x}, ${building.y}) to keep the expanded village accessible.`,
    );
    placed.push(building);
  }

  const fixtures = fixturesForBuildings(s.buildings);
  const terrain = homeTerrain(s.buildings);
  const wardClosed = !s.campaign.defeatedBosses.includes('woodland-anchor');
  const blocked = (p: Point) =>
    water(p.x, p.y) ||
    (wardClosed &&
      p.x >= WORKS_WARD.minX &&
      p.x <= WORKS_WARD.maxX &&
      p.y >= WORKS_WARD.minY &&
      p.y <= WORKS_WARD.maxY) ||
    fixtures.some(
      (f) => f.kind !== 'camp' && distance(p, f) < fixtureRadius(f) + 0.1,
    ) ||
    s.buildings.some((b) => b.kind !== 'field' && distance(p, b) < 0.8);

  // Half-tile connectivity uses the same terrain, fixture and property blockers
  // as walking. Preserve a precise saved point when its connected frontage is safe.
  const cells: Point[] = [];
  for (let y = 2; y <= LAND_MAX_Y; y += 0.5) {
    for (let x = 2; x <= LAND_MAX_X; x += 0.5) {
      if (!blocked({ x, y })) cells.push({ x, y });
    }
  }
  const key = (p: Point) => `${p.x},${p.y}`;
  const available = new Map(cells.map((p) => [key(p), p]));
  const origin = [...cells].sort(
    (a, b) => distance(a, SPAWN) - distance(b, SPAWN) || a.y - b.y || a.x - b.x,
  )[0];
  if (!origin)
    throw new Error(
      'The expanded world has no safe return point. Your existing save was not changed.',
    );
  const reached = new Set([key(origin)]);
  const reachable = [origin];
  for (let i = 0; i < reachable.length; i++) {
    const p = reachable[i];
    for (const [dx, dy] of [
      [0.5, 0],
      [-0.5, 0],
      [0, 0.5],
      [0, -0.5],
    ]) {
      const next = { x: p.x + dx, y: p.y + dy };
      const id = key(next);
      if (
        available.has(id) &&
        !reached.has(id) &&
        terrain.canTraverse(p, next, blocked)
      ) {
        reached.add(id);
        reachable.push(next);
      }
    }
  }
  const safePoint = (
    p: Point,
    allowed: (p: Point) => boolean = () => true,
  ): Point => {
    if (
      !blocked(p) &&
      allowed(p) &&
      reachable.some(
        (cell) =>
          distance(cell, p) <= 0.36 && terrain.canTraverse(cell, p, blocked),
      )
    )
      return p;
    const nearest = reachable
      .filter(allowed)
      .sort(
        (a, b) => distance(a, p) - distance(b, p) || a.y - b.y || a.x - b.x,
      )[0];
    if (!nearest)
      throw new Error(
        'A saved world position has no safe destination. Your existing save was not changed.',
      );
    return nearest;
  };
  const relocate = (
    p: Point,
    label: string,
    allowed?: (p: Point) => boolean,
  ) => {
    const safe = safePoint(p, allowed);
    if (safe !== p) {
      notes.push(
        `${label} moved from (${p.x}, ${p.y}) to (${safe.x}, ${safe.y}) to clear a world obstruction.`,
      );
      Object.assign(p, safe);
    }
  };
  // Arena/refuge player positions are local encounter coordinates, not overworld.
  if (s.journey.location === 'home') relocate(s.player, 'Traveler');
  relocate(s.journey.home, 'Home return');
  s.monster.x += boarHome.x - 22;
  s.monster.y += boarHome.y - 18;
  relocate(
    s.monster,
    s.monster.hp > 0 ? 'Boar' : 'Boar remains',
    (p) =>
      distance(p, boarHome) <= 5 &&
      !protectedSettlement(p.x, p.y) &&
      s.buildings.every((b) => distance(p, b) > 2),
  );
  s.history.push(
    'The world expanded to 45×40 tiles. Existing possessions and progress were preserved.',
    ...notes,
  );
}
