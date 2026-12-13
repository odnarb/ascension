import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  HERO_DIRECTIONS,
  HERO_SCALE,
  HERO_SHEET,
  HeroGait,
  JOG_CYCLE_TILES,
  JOG_FRAMES,
  TILE_METRES,
  directionRow,
} from '../../src/hero-sprite';
import { HERO_GROUND_SPEED, iso } from '../../src/world-metrics';

const SCREEN_ANGLE = {
  E: 0,
  SE: 45,
  S: 90,
  SW: 135,
  W: 180,
  NW: 225,
  N: 270,
  NE: 315,
};

describe('hero sprite', () => {
  it('matches the packed sheet', () => {
    const png = readFileSync(
      new URL('../../public/assets/hero-ranger.png', import.meta.url),
    );
    expect(png.readUInt32BE(16)).toBe(
      HERO_SHEET.frameWidth * HERO_SHEET.columns,
    );
    expect(png.readUInt32BE(20)).toBe(
      HERO_SHEET.frameHeight * HERO_DIRECTIONS.length,
    );
  });

  it('draws the 1.75 m hero 72 px tall at zoom 1, on the tile scale', () => {
    const projectedHeight = 1.75 * Math.cos(Math.PI / 6);
    expect(projectedHeight * HERO_SHEET.pxPerMetre * HERO_SCALE).toBeCloseTo(
      72,
    );
    // 80 px across the screen is a tile's diagonal.
    expect(iso(1, -1).x).toBeCloseTo(
      Math.SQRT2 * TILE_METRES * HERO_SHEET.pxPerMetre * HERO_SCALE,
    );
    expect(TILE_METRES).toBeCloseTo(1.19, 2);
    expect(JOG_CYCLE_TILES).toBeCloseTo(1.44, 2);
  });

  it('picks the nearest of 8 rows from the screen facing', () => {
    HERO_DIRECTIONS.forEach((name, row) => {
      const a = (SCREEN_ANGLE[name] * Math.PI) / 180;
      expect(directionRow(Math.cos(a), Math.sin(a))).toBe(row);
      expect(directionRow(Math.cos(a + 0.3), Math.sin(a + 0.3))).toBe(row);
      expect(directionRow(Math.cos(a - 0.3), Math.sin(a - 0.3))).toBe(row);
    });
  });

  it('plays one jog cycle per cycle of ground, whatever the frame rate', () => {
    // Two cycles of ground in steps per cycle, stopping a step short of the end.
    const run = (steps: number) => {
      const gait = new HeroGait(),
        seen: number[] = [];
      gait.reset({ x: 1, y: 0 });
      for (let i = 0; i < steps * 2 - 1; i++) {
        const frame = gait.frame({ x: 1, y: 0 }, JOG_CYCLE_TILES / steps);
        if (seen.at(-1) !== frame) seen.push(frame);
      }
      return seen;
    };
    const east = HERO_DIRECTIONS.indexOf('E') * HERO_SHEET.columns;
    const cycle = Array.from({ length: JOG_FRAMES }, (_, f) => east + 1 + f);
    expect(run(60)).toEqual([...cycle, ...cycle]);
    expect(run(240)).toEqual([...cycle, ...cycle]);
    // At the base speed and 60 steps a second a frame lasts about 70 ms.
    const seconds = JOG_CYCLE_TILES / HERO_GROUND_SPEED / JOG_FRAMES;
    expect(seconds * 1000).toBeCloseTo(70, 0);
  });

  it('stands when it stops, keeps the phase, and holds the frame in the air', () => {
    const gait = new HeroGait(),
      west = { x: -1, y: 0 },
      row = HERO_DIRECTIONS.indexOf('W') * HERO_SHEET.columns;
    gait.reset(west);
    gait.frame(west, JOG_CYCLE_TILES * 0.3);
    expect(gait.frame(west, 0)).toBe(row);
    expect(gait.frame(west, 0.0001)).toBe(row + 1 + 2);
    const airborne = gait.frame(west, JOG_CYCLE_TILES * 0.4, true);
    expect(airborne).toBe(row + 1 + 2);
    expect(gait.frame(west, JOG_CYCLE_TILES * 0.25)).toBe(row + 1 + 4);
  });

  it('keeps the reset row until the hero moves or turns', () => {
    const gait = new HeroGait(),
      east = { x: 1, y: 0 },
      columns = HERO_SHEET.columns;
    gait.reset(east, HERO_DIRECTIONS.indexOf('SE'));
    expect(gait.frame(east, 0)).toBe(1 * columns);
    expect(gait.frame(east, 0)).toBe(1 * columns);
    expect(gait.frame(east, 0.01)).toBe(2 * columns + 1);
    expect(gait.frame({ x: 0, y: -1 }, 0)).toBe(4 * columns);
    expect(gait.frame({ x: 0, y: 0 }, 0)).toBe(4 * columns);
  });
});
