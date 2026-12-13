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

/**
 * The hero's base speed in tiles a second: the same ground in every direction.
 * Across the screen this is 145 px a second at zoom 1; up or down the 2:1 screen
 * it is half that, so the jog's planted feet never slide.
 */
export const HERO_GROUND_SPEED = (145 * Math.SQRT2) / TILE_W;

/** A ground step of `length` tiles toward a screen direction (any length). */
export const groundStep = (sx: number, sy: number, length: number) => {
  const world = uniso(sx, sy),
    size = Math.hypot(world.x, world.y);
  return size
    ? { x: (world.x / size) * length, y: (world.y / size) * length }
    : { x: 0, y: 0 };
};
