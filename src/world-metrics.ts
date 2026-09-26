export const TILE_W = 80,
  TILE_H = 40,
  MAP_WIDTH = 45,
  MAP_HEIGHT = 40;

/** Flat projection remains the basis for movement vectors and campaign arenas. */
export const iso = (x: number, y: number) => ({
  x: ((x - y) * TILE_W) / 2,
  y: ((x + y) * TILE_H) / 2,
});
export const uniso = (x: number, y: number) => ({
  x: x / TILE_W + y / TILE_H,
  y: y / TILE_H - x / TILE_W,
});
