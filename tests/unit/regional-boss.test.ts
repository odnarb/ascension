import { describe, expect, it } from 'vitest';
import {
  BOSS_ARENA,
  bossAttackGeometry,
  REGIONAL_ATTACKS,
  bossInArena,
  newBossMotion,
  stepBoss,
  type BossMotion,
  type BossPoint,
} from '../../src/regional-boss';
import { attackContains, attackOutline } from '../../src/encounter-combat';

const home = { x: 12.0, y: 31.7 };
const clear = () => true;
const step = (motion: BossMotion, player: BossPoint, dt: number) =>
  stepBoss(motion, player, dt, clear);

describe('regional boss telegraphs and attacks (unit, no network)', () => {
  it('keeps the incoming charge direction after crossing a player within one normal frame', () => {
    const motion: BossMotion = {
      ...newBossMotion(home),
      phase: 'charge',
      remaining: 0.5,
      direction: { x: 0, y: -1 },
    };
    const player = { x: home.x, y: home.y - 0.03 };
    const result = step(motion, player, 0.05);
    expect(result.motion.y).toBeLessThan(player.y);
    expect(result.damage).toBe(22);
    expect(result.hitOrigins).toEqual([{ x: player.x, y: player.y + 1 }]);
    const sweep = step(
      { ...motion, phase: 'sweep' },
      { x: home.x + 0.5, y: home.y },
      0.05,
    );
    expect(sweep.hitOrigins).toEqual([home]);
  });
  it('shares charge width and sweep radius with rendered warnings and clips to arena obstacles', () => {
    const warning = step(
      newBossMotion(home),
      { x: 12, y: 29.2 },
      1 / 60,
    ).motion;
    const shape = bossAttackGeometry(warning, (_x, y) => y >= 30.7)!;
    expect(shape.kind).toBe('capsule');
    expect(shape.radius).toBe(REGIONAL_ATTACKS.charge.radius);
    if (shape.kind !== 'capsule') throw new Error('Expected charge capsule');
    expect(shape.end.y).toBeGreaterThanOrEqual(30.7);
    expect(shape.end.y).toBeLessThan(30.73);
    expect(attackContains(shape, { x: 12.54, y: 31.2 })).toBe(true);
    expect(attackContains(shape, { x: 12.56, y: 31.2 })).toBe(false);
    for (const vertex of attackOutline(shape))
      expect(
        attackContains({ ...shape, radius: shape.radius + 1e-8 }, vertex),
      ).toBe(true);
    const sweep = {
      ...newBossMotion(home),
      phase: 'sweep' as const,
      remaining: 0.18,
    };
    const circle = bossAttackGeometry(sweep)!;
    for (const offset of [1.299, 1.301]) {
      const player = { x: home.x + offset, y: home.y };
      expect(attackContains(circle, player)).toBe(offset < 1.3);
      expect(step(sweep, player, 0.1).damage).toBe(offset < 1.3 ? 16 : 0);
    }
    expect(step(warning, { x: 13.3, y: 29.2 }, 1e6)).toEqual(
      step(warning, { x: 13.3, y: 29.2 }, 1),
    );
  });
  it('locks the charge direction during its harmless warning and allows a sidestep', () => {
    const original = newBossMotion(home);
    const warning = step(original, { x: 12.0, y: 29.2 }, 1 / 60);
    expect(warning.motion.phase).toBe('chargeWarning');
    expect(warning.damage).toBe(0);
    expect(warning.motion.direction).toEqual({ x: 0, y: -1 });
    const sidestep = { x: 13.3, y: 29.2 };
    const charged = step(warning.motion, sidestep, 0.8);
    expect(charged.motion.phase).toBe('charge');
    expect(charged.motion.direction).toEqual(warning.motion.direction);
    expect(charged.damage).toBe(0);
    const result = step(charged.motion, sidestep, 0.9);
    expect(result.damage).toBe(0);
    expect(result.motion.x).toBe(home.x);
    expect(result.motion.phase).toBe('recover');
    expect(original).toEqual(newBossMotion(home));
  });

  it('hits only once per charge even while the target remains on its path', () => {
    const started = step(newBossMotion(home), { x: 12.0, y: 29.2 }, 1 / 60);
    let motion = step(started.motion, { x: 12.0, y: 29.2 }, 0.8).motion;
    let damage = 0;
    for (let i = 0; i < 45; i++) {
      const result = step(motion, { x: motion.x, y: motion.y }, 1 / 60);
      motion = result.motion;
      damage += result.damage;
    }
    expect(damage).toBe(22);
    expect(motion.attackHit).toBe(true);
  });

  it('warns before sweeping, hits once and cannot damage during recovery', () => {
    const nearby = { x: 12.5, y: 31.7 };
    const warning = step(newBossMotion(home), nearby, 1 / 60);
    expect(warning.motion.phase).toBe('sweepWarning');
    expect(warning.damage).toBe(0);
    const active = step(warning.motion, nearby, 0.65);
    expect(active.motion.phase).toBe('sweep');
    expect(active.damage).toBe(0);
    const sweep = step(active.motion, nearby, 0.18);
    expect(sweep.damage).toBe(16);
    expect(sweep.motion.phase).toBe('recover');
    expect(step(sweep.motion, nearby, 0.9).damage).toBe(0);
  });

  it('lets a player dodge outside sweep reach during its warning', () => {
    const warning = step(newBossMotion(home), { x: 12.5, y: 31.7 }, 1 / 60);
    const result = step(warning.motion, { x: 13.7, y: 31.7 }, 0.9);
    expect(result.damage).toBe(0);
    expect(result.motion.phase).toBe('recover');
  });

  it('approaches targets between sweep and charge range without contact damage', () => {
    const result = step(newBossMotion(home), { x: 12.0, y: 30.1 }, 0.25);
    expect(result.motion.phase).toBe('approach');
    expect(result.motion.y).toBeCloseTo(31.45);
    expect(result.damage).toBe(0);
  });
});

describe('regional boss movement and disengagement (unit, no network)', () => {
  it('Rime halves approach and return speed while preserving committed attack timing and geometry', () => {
    const start = newBossMotion(home);
    const player = { x: home.x, y: home.y - 1.6 };
    const normal = stepBoss(start, player, 0.2, clear).motion;
    const slowed = stepBoss(start, player, 0.2, clear, 0.5).motion;
    expect(home.y - slowed.y).toBeCloseTo((home.y - normal.y) / 2);
    const returning: BossMotion = { ...start, x: home.x + 1, phase: 'return' };
    const outside = { x: 15, y: 32 };
    const normalReturn = stepBoss(returning, outside, 0.2, clear).motion;
    const slowReturn = stepBoss(returning, outside, 0.2, clear, 0.5).motion;
    expect(returning.x - slowReturn.x).toBeCloseTo(
      (returning.x - normalReturn.x) / 2,
    );
    for (const phase of [
      'chargeWarning',
      'charge',
      'sweepWarning',
      'sweep',
      'recover',
    ] as const) {
      const motion: BossMotion = {
        ...start,
        phase,
        remaining: 0.4,
        direction: { x: 0, y: -1 },
      };
      expect(stepBoss(motion, player, 0.2, clear, 0.5)).toEqual(
        stepBoss(motion, player, 0.2, clear),
      );
    }
  });
  it('stops a charge at a fixture without crossing it or hitting through it', () => {
    const started = step(newBossMotion(home), { x: 12.0, y: 29.2 }, 1 / 60);
    const charging = step(started.motion, { x: 12.0, y: 29.2 }, 0.8).motion;
    const result = stepBoss(
      charging,
      { x: 12.0, y: 29.2 },
      0.9,
      (_x, y) => y >= 30.7,
    );
    expect(result.motion.y).toBeGreaterThanOrEqual(30.7);
    expect(result.motion.y).toBeLessThan(home.y);
    expect(result.motion.phase).toBe('recover');
    expect(result.damage).toBe(0);
  });

  it('checks intermediate charge positions rather than tunneling through a thin obstacle', () => {
    const motion: BossMotion = {
      ...newBossMotion(home),
      phase: 'charge',
      remaining: 0.9,
      direction: { x: 0, y: -1 },
    };
    const result = stepBoss(
      motion,
      { x: 12.0, y: 29.2 },
      0.5,
      (_x, y) => !(y >= 30.5 && y <= 30.65),
    );
    expect(result.motion.y).toBeGreaterThan(30.65);
    expect(result.motion.phase).toBe('recover');
    expect(result.damage).toBe(0);
  });

  it('ends charge at the arena edge and stays inside its bounds', () => {
    const motion: BossMotion = {
      ...newBossMotion(home),
      x: 13.5,
      phase: 'charge',
      remaining: 0.9,
      direction: { x: 1, y: 0 },
    };
    const result = step(motion, { x: 11.5, y: 30.0 }, 0.9);
    expect(bossInArena(result.motion)).toBe(true);
    expect(result.motion.x).toBeLessThanOrEqual(BOSS_ARENA.maxX);
    expect(result.motion.phase).toBe('recover');
  });

  it('cancels a windup when the player leaves and walks home without teleporting', () => {
    const motion: BossMotion = {
      ...newBossMotion(home),
      x: 13.0,
      phase: 'sweepWarning',
      remaining: 0.02,
    };
    const outside = { x: 14.5, y: 31.7 };
    const returning = step(motion, outside, 0.1);
    expect(returning.damage).toBe(0);
    expect(returning.motion.phase).toBe('return');
    expect(returning.motion.x).toBeCloseTo(12.88);
    // Reentering does not turn an unfinished return into an immediate attack.
    const reentered = step(returning.motion, { x: 12.7, y: 31.7 }, 0.1);
    expect(reentered.motion.phase).toBe('return');
    expect(reentered.damage).toBe(0);
    const arrived = step(reentered.motion, outside, 1);
    expect(arrived.motion.x).toBeCloseTo(home.x);
    expect(arrived.motion.y).toBeCloseTo(home.y);
    expect(arrived.motion.phase).toBe('idle');
  });

  it('respects collision checks while approaching and returning', () => {
    const approaching = stepBoss(
      newBossMotion(home),
      { x: 12.0, y: 30.1 },
      0.5,
      () => false,
    );
    expect(approaching.motion.x).toBe(home.x);
    expect(approaching.motion.y).toBe(home.y);
    const displaced = { ...newBossMotion(home), x: 13.0 };
    const returning = stepBoss(
      displaced,
      { x: 14.5, y: 31.7 },
      0.5,
      () => false,
    );
    expect(returning.motion.x).toBe(13);
    expect(returning.motion.phase).toBe('return');
  });

  it('steers around the existing berry bush to reach a close-range attack', () => {
    let motion = newBossMotion(home);
    const player = { x: 10.5, y: 30.0 };
    const canOccupy = (x: number, y: number) =>
      Math.hypot(x - 11.5, y - 31) >= 0.22;
    for (let i = 0; i < 900 && motion.phase !== 'sweepWarning'; i++) {
      motion = stepBoss(motion, player, 1 / 60, canOccupy).motion;
      expect(canOccupy(motion.x, motion.y)).toBe(true);
      expect(bossInArena(motion)).toBe(true);
    }
    expect(motion.phase).toBe('sweepWarning');
    expect(
      Math.hypot(motion.x - player.x, motion.y - player.y),
    ).toBeLessThanOrEqual(1.1);
  });

  it('walks around a grandfathered cottage when returning to its safe home', () => {
    const safeHome = { x: 10.5, y: 30.0 };
    let motion: BossMotion = {
      ...newBossMotion(safeHome),
      x: 12.9,
      y: 31.7,
      phase: 'return',
    };
    const canOccupy = (x: number, y: number) =>
      Math.hypot(x - home.x, y - home.y) >= 0.7;
    for (let i = 0; i < 900 && motion.phase !== 'idle'; i++) {
      const result = stepBoss(motion, { x: 14.5, y: 31.7 }, 1 / 60, canOccupy);
      motion = result.motion;
      expect(result.damage).toBe(0);
      expect(canOccupy(motion.x, motion.y)).toBe(true);
      expect(bossInArena(motion)).toBe(true);
    }
    expect(motion.phase).toBe('idle');
    expect(motion.x).toBeCloseTo(safeHome.x);
    expect(motion.y).toBeCloseTo(safeHome.y);
  });

  it('freezes movement, windups and damage when paused and leaves caller state untouched', () => {
    const motion = step(
      newBossMotion(home),
      { x: 12.5, y: 31.7 },
      1 / 60,
    ).motion;
    const before = structuredClone(motion);
    for (const dt of [0, -1, Number.NaN, Infinity]) {
      expect(step(motion, { x: 14.5, y: 31.7 }, dt)).toEqual({
        motion: before,
        damage: 0,
        hitOrigins: [],
      });
    }
    step(motion, { x: 12.5, y: 31.7 }, 1);
    expect(motion).toEqual(before);
  });
});
