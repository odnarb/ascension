export const TILE_W = 80,
  TILE_H = 40,
  MAP_SIZE = 24;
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
  kind: 'tree' | 'rock' | 'stall' | 'cottage' | 'camp' | 'ruin';
  x: number;
  y: number;
  scale: number;
};
export const fixtures: Fixture[] = [
  { id: 'market', kind: 'stall', x: 13, y: 9, scale: 0.37 },
  { id: 'elder-home', kind: 'cottage', x: 8, y: 7, scale: 0.4 },
  { id: 'camp', kind: 'camp', x: 10, y: 10, scale: 1 },
  { id: 'ruins', kind: 'ruin', x: 17, y: 16, scale: 1 },
  ...[
    [5, 9],
    [6, 12],
    [4, 14],
    [7, 16],
    [9, 18],
    [14, 18],
    [17, 19],
    [19, 16],
    [20, 12],
    [18, 8],
    [15, 5],
    [11, 4],
    [7, 4],
    [4, 6],
    [3, 10],
    [3, 17],
    [11, 20],
    [19, 20],
    [20, 5],
    [5, 19],
  ].map(([x, y], i) => ({
    id: 'tree-' + i,
    kind: 'tree' as const,
    x,
    y,
    scale: 0.26 + (i % 3) * 0.035,
  })),
  ...[
    [8, 13],
    [14, 12],
    [16, 7],
    [6, 6],
    [15, 17],
  ].map(([x, y], i) => ({
    id: 'rock-' + i,
    kind: 'rock' as const,
    x,
    y,
    scale: 0.22,
  })),
];
export const trader = { x: 12.1, y: 9.9 };
export const grower = { x: 8.5, y: 8.8 };
export const villagers = [
  { id: 'trader', name: 'Toren', role: 'Trader', skin: 0, ...trader },
  { id: 'grower', name: 'Mira', role: 'Grower', skin: 1, ...grower },
];
export const boarHome = { x: 17, y: 13 };
export const distance = (
  a: { x: number; y: number },
  b: { x: number; y: number },
) => Math.hypot(a.x - b.x, a.y - b.y);
export function water(x: number, y: number) {
  return (
    x < 2 || y < 2 || x > 21 || y > 21 || (x < 5 && y > 19) || (x > 20 && y < 5)
  );
}
export function randomAt(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}
