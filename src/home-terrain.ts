import { HeightField } from './terrain';
import { MAP_WIDTH, MAP_HEIGHT, TILE_W, TILE_H } from './world-metrics';
import type { Point } from './world';

export const UPLAND_HEIGHT = 32;
export const PARCEL_CLEARANCE = 1.5;
export const UPLAND = { minX: 38, maxX: 42, minY: 6, maxY: 20 };
export const UPLAND_STAIRS = { minX: 36, maxX: 37, minY: 9, maxY: 12 };

const dimensions = {
  width: MAP_WIDTH,
  height: MAP_HEIGHT,
  tileWidth: TILE_W,
  tileHeight: TILE_H,
};
const cells = [];
for (let x = UPLAND.minX; x <= UPLAND.maxX; x++)
  for (let y = UPLAND.minY; y <= UPLAND.maxY; y++)
    cells.push({ x, y, height: UPLAND_HEIGHT });
for (let x = UPLAND_STAIRS.minX; x <= UPLAND_STAIRS.maxX; x++)
  for (let y = UPLAND_STAIRS.minY; y <= UPLAND_STAIRS.maxY; y++)
    cells.push({ x, y, height: (x - 35.5) * 16, slopeX: 16, stair: true });

const raised = new HeightField({ ...dimensions, cells });
const flat = new HeightField(dimensions);
const cache = new Map<string, HeightField>();

/** Old property wins over this optional, deterministic height overlay. */
export function homeTerrain(buildings: readonly Point[]) {
  const key = buildings.map(({ x, y }) => `${x},${y}`).join(';');
  const existing = cache.get(key);
  if (existing) return existing;
  const terrain = buildings.some(
    (p) => !raised.isLevelArea(p.x, p.y, PARCEL_CLEARANCE),
  )
    ? flat
    : raised;
  if (cache.size >= 16) cache.delete(cache.keys().next().value!);
  cache.set(key, terrain);
  return terrain;
}

export function terrainReach(
  from: Point,
  to: Point,
  buildings: readonly Point[],
) {
  return homeTerrain(buildings).canTraverse(from, to);
}

export function terrainPlacementClear(
  x: number,
  y: number,
  buildings: readonly Point[],
) {
  return homeTerrain(buildings).isLevelArea(x, y, PARCEL_CLEARANCE);
}
