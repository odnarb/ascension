import { TILE_W } from './world-metrics';

/** Screen px per metre across the screen at zoom 1: the 1.75 m hero stands 72 px tall. */
export const HERO_PX_PER_METRE = 72 / (1.75 * Math.cos(Math.PI / 6));

/** A tile side in metres: 80 px across the screen is a tile's diagonal. */
export const TILE_METRES = TILE_W / Math.SQRT2 / HERO_PX_PER_METRE;

/** Screen directions in sheet row order. */
export const HERO_DIRECTIONS = [
  'S',
  'SE',
  'E',
  'NE',
  'N',
  'NW',
  'W',
  'SW',
] as const;

export const JOG_FRAMES = 8;

/**
 * The ranger sheet that `output/imagegen/hero-concepts/rig/pack_sprites.py`
 * writes from the Blender renders: one row per direction, each with a standing
 * frame then the jog frames. Every cell is the same size with the feet at the
 * same point, so one scale holds for every frame.
 */
export const HERO_SHEET = {
  key: 'hero-ranger',
  url: '/assets/hero-ranger.png',
  frameWidth: 80,
  frameHeight: 120,
  columns: JOG_FRAMES + 1,
  originX: 40 / 80,
  originY: 98 / 120,
  /** The renders cover 2.4 m across 256 px and are halved. */
  pxPerMetre: 256 / 2.4 / 2,
} as const;

/** The one display scale for every hero frame. */
export const HERO_SCALE = HERO_PX_PER_METRE / HERO_SHEET.pxPerMetre;

/** Ground covered by one jog cycle; build_rig.py prints it as "JOG cycle". */
export const JOG_CYCLE_TILES = 1.71 / TILE_METRES;

/** The sheet row for a screen-space facing, to the nearest of 8 directions. */
export const directionRow = (x: number, y: number) =>
  ((Math.round(2 - Math.atan2(y, x) / (Math.PI / 4)) % 8) + 8) % 8;

type Facing = { x: number; y: number };

/**
 * Picks the hero's frame. The jog advances by ground covered, so the planted
 * feet keep pace with the ground at any speed. Standing shows the row's
 * standing frame and keeps the jog's phase for the next start; in the air the
 * frame holds.
 */
export class HeroGait {
  private phase = 0;
  private row = 0;
  private facing: Facing = { x: 0, y: 0 };

  /** Stand facing `row`, or the nearest row to `facing`. */
  reset(facing: Facing, row = directionRow(facing.x, facing.y)) {
    this.phase = 0;
    this.row = row;
    this.facing = { x: facing.x, y: facing.y };
  }

  /**
   * The sheet frame for one step that covered `distance` tiles of ground. The
   * row turns to `facing` while moving or when the facing changes, such as
   * aiming, so a hero who hasn't moved since reset keeps reset's row.
   */
  frame(facing: Facing, distance: number, airborne = false) {
    const moving = distance > 0,
      turned = facing.x !== this.facing.x || facing.y !== this.facing.y;
    if ((moving || turned) && (facing.x || facing.y))
      this.row = directionRow(facing.x, facing.y);
    this.facing = { x: facing.x, y: facing.y };
    if (moving && !airborne)
      this.phase = (this.phase + distance / JOG_CYCLE_TILES) % 1;
    return (
      this.row * HERO_SHEET.columns +
      (moving ? 1 + (Math.floor(this.phase * JOG_FRAMES) % JOG_FRAMES) : 0)
    );
  }
}
