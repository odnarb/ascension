import { MAP_WIDTH, MAP_HEIGHT } from './world-metrics';
import { terrainPlacementClear } from './home-terrain';
export {
  TILE_W,
  TILE_H,
  MAP_WIDTH,
  MAP_HEIGHT,
  iso,
  uniso,
  groundStep,
  HERO_GROUND_SPEED,
} from './world-metrics';
// Compatibility for consumers that only need a maximum dimension.
export const MAP_SIZE = Math.max(MAP_WIDTH, MAP_HEIGHT);
export const LAND_MAX_X = MAP_WIDTH - 3,
  LAND_MAX_Y = MAP_HEIGHT - 3,
  LAND_MAX = Math.min(LAND_MAX_X, LAND_MAX_Y);
export const WORLD_REVISION = 2;
export type Point = { x: number; y: number };
export const SPAWN = { x: 20, y: 18 };
export const SETTLEMENT = { minX: 13, maxX: 33, minY: 9, maxY: 21 };
export const WOODLAND_APPROACH = { x: 12, y: 29.4 };
export const WOODLAND_BOSS_HOME = { x: 12, y: 31.7 };
export const WOODLAND_ARENA = { minX: 10.1, maxX: 13.9, minY: 29, maxY: 33 };
export const WORKS_SITE = { x: 12, y: 35.2 };
export const WORKS_WARD = { minX: 10.5, maxX: 13.5, minY: 33.2, maxY: 36 };
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);
export const BUILDING_COLLISION_RADIUS = 0.7;

/** New solid construction must not enclose an existing living animal. */
export function buildingOverlapsLivingWildlife(
  kind: string,
  site: Point,
  animals: readonly (Point & { hp: number })[],
) {
  return (
    kind !== 'field' &&
    animals.some(
      (animal) =>
        animal.hp > 0 && distance(site, animal) < BUILDING_COLLISION_RADIUS,
    )
  );
}
export type Fixture = {
  id: string;
  kind:
    | 'tree'
    | 'rock'
    | 'berries'
    | 'herbs'
    | 'iron'
    | 'stall'
    | 'cottage'
    | 'camp'
    | 'ruin'
    | 'forge'
    | 'smelter'
    | 'tanningRack'
    | 'workbench'
    | 'grindstone';
  x: number;
  y: number;
  scale: number;
};

export const fixtures: Fixture[] = [
  { id: 'market', kind: 'stall', x: 21, y: 11, scale: 0.37 },
  { id: 'elder-home', kind: 'cottage', x: 14, y: 12, scale: 0.4 },
  { id: 'camp', kind: 'camp', x: 20, y: 16, scale: 1 },
  { id: 'ruins', kind: 'ruin', x: 25, y: 26, scale: 1 },
  // Craft-yard frontages open onto a connected perimeter and central lane.
  { id: 'forge', kind: 'forge', x: 28, y: 12, scale: 0.32 },
  { id: 'smelter', kind: 'smelter', x: 33, y: 10, scale: 0.28 },
  { id: 'tanning-rack', kind: 'tanningRack', x: 33, y: 17, scale: 0.28 },
  { id: 'workbench', kind: 'workbench', x: 27, y: 17, scale: 0.25 },
  { id: 'grindstone', kind: 'grindstone', x: 30, y: 14, scale: 0.25 },
  // Existing IDs remain stable even though scenery moves to district edges.
  ...[
    [5, 8],
    [4, 12],
    [5, 16],
    [5, 20],
    [6, 24],
    [10, 7],
    [11, 12],
    [10, 19],
    [11, 22],
    [15, 6],
    [19, 6],
    [23, 5],
    [27, 5],
    [31, 5],
    [7, 5],
    [4, 25],
    [8, 29],
    [7, 33],
    [9, 36],
    [16, 36],
    [21, 36],
    [28, 36],
    [32, 36],
    [40, 35],
    [40, 30],
    [41, 22],
    [32, 26],
    [30, 29],
    [18, 26],
    [6, 28],
    [5, 5],
    [4, 19],
    [6, 35],
    [16, 3],
    [24, 3],
    [33, 3],
    [40, 7],
    [42, 14],
    [42, 26],
    [37, 35],
    [25, 37],
    [17, 31],
  ].map(([x, y], i) => ({
    id: 'tree-' + i,
    kind: 'tree' as const,
    x,
    y,
    scale: 0.26 + (i % 3) * 0.035,
  })),
  ...[
    [11, 18],
    [7, 18],
    [35, 6],
    [38, 7],
    [40, 14],
    [38, 20],
    [41, 19],
    [29, 25],
    [28, 34],
    [36, 16],
    [15, 28],
    [9, 10],
  ].map(([x, y], i) => ({
    id: 'rock-' + i,
    kind: 'rock' as const,
    x,
    y,
    scale: 0.22,
  })),
  ...[
    { kind: 'berries' as const, x: 10, y: 17 },
    { kind: 'berries' as const, x: 15, y: 23 },
    { kind: 'berries' as const, x: 30, y: 34 },
    { kind: 'herbs' as const, x: 17, y: 21 },
    { kind: 'herbs' as const, x: 23, y: 29 },
    { kind: 'herbs' as const, x: 33, y: 32 },
    { kind: 'iron' as const, x: 36, y: 8 },
    { kind: 'iron' as const, x: 40, y: 11 },
    { kind: 'iron' as const, x: 40, y: 17 },
  ].map((f, i) => ({
    ...f,
    // Historic copper IDs identify the same deposits; their current material is iron.
    id: (f.kind === 'iron' ? 'copper' : f.kind) + '-' + i,
    scale: 1,
  })),
  { id: 'berries-9', kind: 'berries', x: 8, y: 25, scale: 1 },
  { id: 'herbs-10', kind: 'herbs', x: 24, y: 20, scale: 1 },
  { id: 'herbs-11', kind: 'herbs', x: 39, y: 29, scale: 1 },
];

export type Road = { id: string; points: readonly Point[] };
const route = (id: string, points: number[][]): Road => ({
  id,
  points: points.map(([x, y]) => ({ x, y })),
});
export const roads: readonly Road[] = [
  route('village-lane', [
    [12, 15.5],
    [25, 15.5],
  ]),
  route('residential-lane', [
    [12, 10.5],
    [12, 18],
    [20, 18],
  ]),
  route('market-frontage', [
    [21, 12.5],
    [21, 15.5],
  ]),
  route('hearth-lane', [
    [20, 15.5],
    [20, 23],
  ]),
  route('craft-perimeter', [
    [25, 15.5],
    [25, 9],
    [31, 9],
    [31, 7.5],
    [35, 7.5],
    [35, 19],
    [25, 19],
    [25, 15.5],
  ]),
  route('craft-lane', [
    [25, 15.5],
    [35, 15.5],
  ]),
  route('forge-frontage', [
    [28, 9],
    [28, 10.5],
  ]),
  route('smelter-frontage', [
    [33, 11.5],
    [35, 11.5],
  ]),
  route('workbench-frontage', [
    [27, 18.5],
    [27, 19],
  ]),
  route('tanning-frontage', [
    [33, 18.5],
    [33, 19],
  ]),
  route('iron-road', [
    [35, 11.5],
    [38, 11.5],
    [38, 17.5],
  ]),
  route('iron-north-spur', [
    [38, 11.5],
    [38, 9.5],
    [36, 9.5],
  ]),
  route('woodland-loop', [
    [12, 15.5],
    [9, 15.5],
    [7, 12],
    [7, 8],
    [12, 10.5],
  ]),
  route('woodland-trail', [
    [9, 15.5],
    [9, 23],
    [12, 27],
    [12, 35.2],
  ]),
  route('southern-junction', [
    [12, 27],
    [14, 25],
    [20, 23],
    [25, 23],
    [25, 24.5],
  ]),
  route('homestead-lane', [
    [20, 23],
    [20, 29],
    [26, 33],
    [31, 33],
  ]),
  route('eastern-meadow', [
    [25, 23],
    [30, 23],
    [38, 22.5],
  ]),
];

function segmentDistance(point: Point, a: Point, b: Point) {
  const lengthSquared = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
  const t =
    lengthSquared === 0
      ? 0
      : Math.max(
          0,
          Math.min(
            1,
            ((point.x - a.x) * (b.x - a.x) + (point.y - a.y) * (b.y - a.y)) /
              lengthSquared,
          ),
        );
  return distance(point, {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  });
}
function nearRoad(x: number, y: number, clearance: number) {
  return roads.some((road) =>
    road.points
      .slice(1)
      .some(
        (point, i) =>
          segmentDistance({ x, y }, road.points[i], point) <= clearance,
      ),
  );
}
export function roadAt(x: number, y: number) {
  return nearRoad(x, y, 0.65);
}

export type WildlifeKind = 'doe' | 'buck' | 'rabbit' | 'fox';
export const wildlifeHomes: (Point & { id: string; kind: WildlifeKind })[] = [
  { id: 'doe', kind: 'doe', x: 18, y: 33 },
  { id: 'buck', kind: 'buck', x: 25, y: 35 },
  { id: 'rabbit-1', kind: 'rabbit', x: 16, y: 22 },
  { id: 'rabbit-2', kind: 'rabbit', x: 28, y: 30 },
  { id: 'fox-1', kind: 'fox', x: 7, y: 27 },
  { id: 'fox-2', kind: 'fox', x: 39, y: 25 },
];
export const trader = { x: 20.1, y: 12 };
export const grower = { x: 14, y: 13.8 };
export const villagers = [
  { id: 'trader', name: 'Toren', role: 'Trader', skin: 0, ...trader },
  { id: 'grower', name: 'Mira', role: 'Grower', skin: 1, ...grower },
];
export const boarHome = { x: 35, y: 27 };
export function water(x: number, y: number) {
  return (
    x < 2 ||
    y < 2 ||
    x > LAND_MAX_X ||
    y > LAND_MAX_Y ||
    (x < 5 && y > 30) ||
    (x > 38 && y < 5) ||
    ((x - 36) / 2.8) ** 2 + ((y - 30) / 2.1) ** 2 < 1
  );
}
export function terrainAt(x: number, y: number) {
  if (distance({ x, y }, { x: 36, y: 30 }) < 5) return 'wetland';
  if (x >= 35 && y < 22) return 'upland';
  if (y >= 22 && x >= 15 && x < 34) return 'meadow';
  return 'woodland';
}
export function protectedSettlement(x: number, y: number) {
  return (
    x >= SETTLEMENT.minX &&
    x <= SETTLEMENT.maxX &&
    y >= SETTLEMENT.minY &&
    y <= SETTLEMENT.maxY
  );
}
export function reservedCampaignSite(x: number, y: number) {
  // Leave space for both the encounter and its southern exit/frontage.
  return (
    (x >= WOODLAND_ARENA.minX - 1 &&
      x <= WOODLAND_ARENA.maxX + 1 &&
      y >= WOODLAND_ARENA.minY - 1 &&
      y <= WORKS_WARD.maxY + 1) ||
    distance({ x, y }, WOODLAND_APPROACH) < 2 ||
    distance({ x, y }, WORKS_SITE) < 2
  );
}
export function fixtureRadius(fixture: Pick<Fixture, 'kind'>) {
  if (fixture.kind === 'camp') return 0;
  if (fixture.kind === 'tree') return 0.36;
  if (fixture.kind === 'rock' || fixture.kind === 'iron') return 0.43;
  if (fixture.kind === 'berries' || fixture.kind === 'herbs') return 0.22;
  return 0.72;
}
type PlacedBuilding = Point & { id: string; kind: string };
const sceneryKinds = new Set<Fixture['kind']>([
  'tree',
  'rock',
  'iron',
  'berries',
  'herbs',
]);
export function fixturesForBuildings(buildings: readonly PlacedBuilding[]) {
  return fixtures.filter(
    (fixture) =>
      !sceneryKinds.has(fixture.kind) ||
      buildings.every((building) => distance(fixture, building) > 1.5),
  );
}
export function staticPlacementBlocked(
  x: number,
  y: number,
  buildings: readonly PlacedBuilding[],
  allowSceneryYield = false,
) {
  const point = { x, y };
  return (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    water(x, y) ||
    (!allowSceneryYield && !terrainPlacementClear(x, y, buildings)) ||
    nearRoad(x, y, 1.4) ||
    reservedCampaignSite(x, y) ||
    villagers.some((npc) => distance(point, npc) <= 1.5) ||
    fixturesForBuildings(buildings).some(
      (fixture) =>
        !(allowSceneryYield && sceneryKinds.has(fixture.kind)) &&
        distance(point, fixture) <= 1.4,
    ) ||
    buildings.some((building) => distance(point, building) <= 1.5)
  );
}
export function randomAt(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}
