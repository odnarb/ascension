export const TILE_W = 80,
  TILE_H = 40,
  MAP_SIZE = 30;
export const LAND_MAX = MAP_SIZE - 3;
export const iso = (x: number, y: number) => ({
  x: ((x - y) * TILE_W) / 2,
  y: ((x + y) * TILE_H) / 2,
});
export const uniso = (x: number, y: number) => ({
  x: x / TILE_W + y / TILE_H,
  y: y / TILE_H - x / TILE_W,
});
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
  { id: 'market', kind: 'stall', x: 13, y: 9, scale: 0.37 },
  { id: 'elder-home', kind: 'cottage', x: 8, y: 7, scale: 0.4 },
  { id: 'camp', kind: 'camp', x: 10, y: 10, scale: 1 },
  { id: 'ruins', kind: 'ruin', x: 17, y: 16, scale: 1 },
  // Public craft yard: clear frontages around the central connecting lane.
  { id: 'forge', kind: 'forge', x: 14, y: 6, scale: 0.32 },
  { id: 'smelter', kind: 'smelter', x: 18, y: 6, scale: 0.28 },
  { id: 'tanning-rack', kind: 'tanningRack', x: 18, y: 14, scale: 0.28 },
  { id: 'workbench', kind: 'workbench', x: 14, y: 14, scale: 0.25 },
  { id: 'grindstone', kind: 'grindstone', x: 18, y: 10, scale: 0.25 },
  // Preserve array order / resource IDs when moving nodes to the outskirts.
  ...[
    [5, 9],
    [4, 12],
    [4, 14],
    [6, 18],
    [9, 18],
    [14, 18],
    [17, 19],
    [22, 17],
    [23, 14],
    [19, 3],
    [15, 3],
    [11, 4],
    [7, 4],
    [4, 6],
    [3, 10],
    [3, 17],
    [11, 20],
    [19, 20],
    [20, 5],
    [5, 19],
    [7, 23],
    [6, 26],
    [12, 25],
    [16, 26],
    [20, 24],
    [24, 25],
    [26, 20],
    [26, 13],
    [23, 5],
    [25, 7],
  ].map(([x, y], i) => ({
    id: 'tree-' + i,
    kind: 'tree' as const,
    x,
    y,
    scale: 0.26 + (i % 3) * 0.035,
  })),
  ...[
    [6, 15],
    [19, 18],
    [18, 3],
    [5, 5],
    [21, 14],
    [23, 11],
    [26, 10],
    [24, 15],
    [18, 25],
  ].map(([x, y], i) => ({
    id: 'rock-' + i,
    kind: 'rock' as const,
    x,
    y,
    scale: 0.22,
  })),
  ...[
    { kind: 'berries' as const, x: 6, y: 17 },
    { kind: 'berries' as const, x: 9, y: 23 },
    { kind: 'berries' as const, x: 22, y: 24 },
    { kind: 'herbs' as const, x: 12, y: 17 },
    { kind: 'herbs' as const, x: 17, y: 22 },
    { kind: 'herbs' as const, x: 22, y: 19 },
    { kind: 'iron' as const, x: 21, y: 9 },
    { kind: 'iron' as const, x: 25, y: 12 },
    { kind: 'iron' as const, x: 26, y: 16 },
  ].map((f, i) => ({
    ...f,
    // Keep deposit identities so existing depletion deadlines survive the ore change.
    id: (f.kind === 'iron' ? 'copper' : f.kind) + '-' + i,
    scale: 1,
  })),
];
export type WildlifeKind = 'doe' | 'buck' | 'rabbit' | 'fox';
export const wildlifeHomes: {
  id: string;
  kind: WildlifeKind;
  x: number;
  y: number;
}[] = [
  { id: 'doe', kind: 'doe', x: 13, y: 22 },
  { id: 'buck', kind: 'buck', x: 15, y: 24 },
  { id: 'rabbit-1', kind: 'rabbit', x: 9, y: 16 },
  { id: 'rabbit-2', kind: 'rabbit', x: 20, y: 23 },
  { id: 'fox-1', kind: 'fox', x: 5, y: 22 },
  { id: 'fox-2', kind: 'fox', x: 24, y: 18 },
];
export const trader = { x: 12.1, y: 9.9 };
export const grower = { x: 8.5, y: 8.8 };
export const villagers = [
  { id: 'trader', name: 'Toren', role: 'Trader', skin: 0, ...trader },
  { id: 'grower', name: 'Mira', role: 'Grower', skin: 1, ...grower },
];
export const boarHome = { x: 22, y: 18 };
export const distance = (
  a: { x: number; y: number },
  b: { x: number; y: number },
) => Math.hypot(a.x - b.x, a.y - b.y);
export function water(x: number, y: number) {
  return (
    x < 2 ||
    y < 2 ||
    x > LAND_MAX ||
    y > LAND_MAX ||
    (x < 5 && y > 19) ||
    (x > 20 && y < 5) ||
    ((x - 24) / 2.2) ** 2 + ((y - 22) / 1.7) ** 2 < 1
  );
}
export function terrainAt(x: number, y: number) {
  if (distance({ x, y }, { x: 24, y: 22 }) < 4) return 'wetland';
  if (x >= 21 && y < 18) return 'upland';
  if (y >= 21 && x >= 8 && x < 22) return 'meadow';
  return 'woodland';
}
export function randomAt(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}
