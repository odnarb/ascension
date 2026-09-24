/** Local encounter simulation; rendering, health and campaign rewards live elsewhere. */
import { WOODLAND_ARENA } from './world';
import {
  attackContains,
  attackPathEnd,
  type AttackGeometry,
} from './encounter-combat';
export type BossPoint = { x: number; y: number };
export type BossPhase =
  | 'idle'
  | 'approach'
  | 'chargeWarning'
  | 'charge'
  | 'sweepWarning'
  | 'sweep'
  | 'recover'
  | 'return';
export type BossMotion = BossPoint & {
  home: BossPoint;
  phase: BossPhase;
  remaining: number;
  direction: BossPoint;
  attackHit: boolean;
};

export const BOSS_ARENA = WOODLAND_ARENA;
export const REGIONAL_ATTACKS = {
  charge: {
    speed: 4.5,
    duration: 0.9,
    radius: 0.55,
    warning: 0.8,
    recovery: 1.1,
    damage: 22,
  },
  sweep: {
    duration: 0.18,
    radius: 1.3,
    warning: 0.65,
    recovery: 0.9,
    damage: 16,
  },
} as const;

export function bossAttackGeometry(
  motion: BossMotion,
  canOccupy?: (x: number, y: number) => boolean,
): AttackGeometry | null {
  if (motion.phase === 'chargeWarning' || motion.phase === 'charge')
    return {
      kind: 'capsule',
      start: { x: motion.x, y: motion.y },
      end: attackPathEnd(
        motion,
        motion.direction,
        REGIONAL_ATTACKS.charge.speed *
          (motion.phase === 'chargeWarning'
            ? REGIONAL_ATTACKS.charge.duration
            : motion.remaining),
        BOSS_ARENA,
        canOccupy,
      ),
      radius: REGIONAL_ATTACKS.charge.radius,
    };
  if (motion.phase === 'sweepWarning' || motion.phase === 'sweep')
    return {
      kind: 'circle',
      center: { x: motion.x, y: motion.y },
      radius: REGIONAL_ATTACKS.sweep.radius,
    };
  return null;
}

export function bossInArena(point: BossPoint) {
  return (
    point.x >= BOSS_ARENA.minX &&
    point.x <= BOSS_ARENA.maxX &&
    point.y >= BOSS_ARENA.minY &&
    point.y <= BOSS_ARENA.maxY
  );
}

export function newBossMotion(home: BossPoint): BossMotion {
  return {
    ...home,
    home: { ...home },
    phase: 'idle',
    remaining: 0,
    direction: { x: 0, y: 1 },
    attackHit: false,
  };
}

const distance = (a: BossPoint, b: BossPoint) =>
  Math.hypot(a.x - b.x, a.y - b.y);
type CanOccupy = (x: number, y: number) => boolean;

function setPhase(motion: BossMotion, phase: BossPhase, duration = 0) {
  motion.phase = phase;
  motion.remaining = duration;
}

function aim(motion: BossMotion, player: BossPoint) {
  const d = distance(motion, player);
  motion.direction =
    d > 0
      ? { x: (player.x - motion.x) / d, y: (player.y - motion.y) / d }
      : { x: 0, y: 1 };
  motion.attackHit = false;
}

function canMoveTo(point: BossPoint, canOccupy: CanOccupy) {
  return bossInArena(point) && canOccupy(point.x, point.y);
}

function moveToward(
  motion: BossMotion,
  target: BossPoint,
  speed: number,
  dt: number,
  canOccupy: CanOccupy,
) {
  const d = distance(motion, target);
  if (d === 0) return;
  const amount = Math.min(d, speed * dt);
  const heading = Math.atan2(target.y - motion.y, target.x - motion.x);
  // Small, bounded detours let the boss pass plants and existing cottages.
  // Requiring every step to get closer traps it against round obstacles.
  // Charge movement deliberately does not use this steering.
  for (const turn of [0, 0.65, -0.65, 1.15, -1.15, 1.8, -1.8]) {
    const next = {
      x: motion.x + Math.cos(heading + turn) * amount,
      y: motion.y + Math.sin(heading + turn) * amount,
    };
    if (canMoveTo(next, canOccupy)) {
      motion.x = next.x;
      motion.y = next.y;
      return;
    }
  }
}

function advance(
  motion: BossMotion,
  player: BossPoint,
  dt: number,
  canOccupy: CanOccupy,
  hitOrigins: BossPoint[],
  movementScale: number,
) {
  if (!bossInArena(player) && motion.phase !== 'return') {
    setPhase(motion, 'return');
    motion.attackHit = false;
  }

  if (motion.phase === 'return') {
    moveToward(motion, motion.home, 1.2 * movementScale, dt, canOccupy);
    if (distance(motion, motion.home) < 0.000001) setPhase(motion, 'idle');
    return 0;
  }
  if (!bossInArena(player)) return 0;

  if (motion.phase === 'idle' || motion.phase === 'approach') {
    const d = distance(motion, player);
    if (d <= 1.1) {
      aim(motion, player);
      setPhase(motion, 'sweepWarning', REGIONAL_ATTACKS.sweep.warning);
    } else if (d >= 2) {
      aim(motion, player);
      setPhase(motion, 'chargeWarning', REGIONAL_ATTACKS.charge.warning);
    } else {
      setPhase(motion, 'approach');
      moveToward(motion, player, movementScale, dt, canOccupy);
    }
    return 0;
  }

  let damage = 0;
  if (motion.phase === 'charge') {
    const start = { x: motion.x, y: motion.y };
    const travelTime = Math.min(dt, motion.remaining);
    const next = attackPathEnd(
      start,
      motion.direction,
      REGIONAL_ATTACKS.charge.speed * travelTime,
      BOSS_ARENA,
      canOccupy,
    );
    Object.assign(motion, next);
    if (
      !motion.attackHit &&
      attackContains(
        {
          kind: 'capsule',
          start,
          end: next,
          radius: REGIONAL_ATTACKS.charge.radius,
        },
        player,
      )
    ) {
      damage = REGIONAL_ATTACKS.charge.damage;
      motion.attackHit = true;
      hitOrigins.push({
        x: player.x - motion.direction.x,
        y: player.y - motion.direction.y,
      });
    }
    if (
      distance(start, next) + 1e-8 <
      REGIONAL_ATTACKS.charge.speed * travelTime
    ) {
      setPhase(motion, 'recover', REGIONAL_ATTACKS.charge.recovery);
      return damage;
    }
  } else if (motion.phase === 'sweep') {
    if (
      !motion.attackHit &&
      attackContains(
        {
          kind: 'circle',
          center: motion,
          radius: REGIONAL_ATTACKS.sweep.radius,
        },
        player,
      )
    ) {
      damage = REGIONAL_ATTACKS.sweep.damage;
      motion.attackHit = true;
      hitOrigins.push({ x: motion.x, y: motion.y });
    }
  }

  motion.remaining = Math.max(0, motion.remaining - dt);
  if (motion.remaining <= 0.000001) {
    switch (motion.phase) {
      case 'chargeWarning':
        setPhase(motion, 'charge', REGIONAL_ATTACKS.charge.duration);
        break;
      case 'sweepWarning':
        setPhase(motion, 'sweep', REGIONAL_ATTACKS.sweep.duration);
        break;
      case 'charge':
        setPhase(motion, 'recover', REGIONAL_ATTACKS.charge.recovery);
        break;
      case 'sweep':
        setPhase(motion, 'recover', REGIONAL_ATTACKS.sweep.recovery);
        break;
      case 'recover':
        setPhase(motion, 'idle');
        break;
    }
  }
  return damage;
}

/**
 * One local simulation step. Fixed small substeps check walls and the arena along
 * the whole path; warnings lock direction and each active attack can hit once.
 * A paused/invalid delta leaves both the caller's state and encounter unchanged.
 */
export function stepBoss(
  motion: BossMotion,
  player: BossPoint,
  dt: number,
  canOccupy: CanOccupy,
  movementScale = 1,
): { motion: BossMotion; damage: number; hitOrigins: BossPoint[] } {
  if (!Number.isFinite(dt) || dt <= 0)
    return { motion, damage: 0, hitOrigins: [] };
  const next: BossMotion = {
    ...motion,
    home: { ...motion.home },
    direction: { ...motion.direction },
  };
  const elapsed = Math.min(dt, 1);
  const steps = Math.ceil(elapsed * 60);
  const stepTime = elapsed / steps;
  let damage = 0;
  const hitOrigins: BossPoint[] = [];
  const speedScale = Number.isFinite(movementScale)
    ? Math.max(0.01, Math.min(1, movementScale))
    : 1;
  for (let i = 0; i < steps; i++) {
    damage += advance(
      next,
      player,
      stepTime,
      canOccupy,
      hitOrigins,
      speedScale,
    );
  }
  return { motion: next, damage, hitOrigins };
}
