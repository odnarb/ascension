/** Local encounter simulation; rendering, health and campaign rewards live elsewhere. */
import { WOODLAND_ARENA } from './world';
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

/** Distance from a point to this frame's charge segment, so fast motion cannot skip a hit. */
function segmentDistance(point: BossPoint, start: BossPoint, end: BossPoint) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared
    ? Math.max(
        0,
        Math.min(
          1,
          ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared,
        ),
      )
    : 0;
  return distance(point, { x: start.x + t * dx, y: start.y + t * dy });
}

function advance(
  motion: BossMotion,
  player: BossPoint,
  dt: number,
  canOccupy: CanOccupy,
) {
  if (!bossInArena(player) && motion.phase !== 'return') {
    setPhase(motion, 'return');
    motion.attackHit = false;
  }

  if (motion.phase === 'return') {
    moveToward(motion, motion.home, 1.2, dt, canOccupy);
    if (distance(motion, motion.home) < 0.000001) setPhase(motion, 'idle');
    return 0;
  }
  if (!bossInArena(player)) return 0;

  if (motion.phase === 'idle' || motion.phase === 'approach') {
    const d = distance(motion, player);
    if (d <= 1.1) {
      aim(motion, player);
      setPhase(motion, 'sweepWarning', 0.65);
    } else if (d >= 2) {
      aim(motion, player);
      setPhase(motion, 'chargeWarning', 0.8);
    } else {
      setPhase(motion, 'approach');
      moveToward(motion, player, 1, dt, canOccupy);
    }
    return 0;
  }

  let damage = 0;
  if (motion.phase === 'charge') {
    const start = { x: motion.x, y: motion.y };
    const travelTime = Math.min(dt, motion.remaining);
    const next = {
      x: motion.x + motion.direction.x * 4.5 * travelTime,
      y: motion.y + motion.direction.y * 4.5 * travelTime,
    };
    if (canMoveTo(next, canOccupy)) {
      motion.x = next.x;
      motion.y = next.y;
    } else {
      setPhase(motion, 'recover', 1.1);
      return 0;
    }
    if (!motion.attackHit && segmentDistance(player, start, next) <= 0.55) {
      damage = 22;
      motion.attackHit = true;
    }
  } else if (motion.phase === 'sweep') {
    if (!motion.attackHit && distance(motion, player) <= 1.3) {
      damage = 16;
      motion.attackHit = true;
    }
  }

  motion.remaining = Math.max(0, motion.remaining - dt);
  if (motion.remaining <= 0.000001) {
    switch (motion.phase) {
      case 'chargeWarning':
        setPhase(motion, 'charge', 0.9);
        break;
      case 'sweepWarning':
        setPhase(motion, 'sweep', 0.18);
        break;
      case 'charge':
        setPhase(motion, 'recover', 1.1);
        break;
      case 'sweep':
        setPhase(motion, 'recover', 0.9);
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
): { motion: BossMotion; damage: number } {
  if (!Number.isFinite(dt) || dt <= 0) return { motion, damage: 0 };
  const next: BossMotion = {
    ...motion,
    home: { ...motion.home },
    direction: { ...motion.direction },
  };
  const steps = Math.ceil(dt * 60);
  const stepTime = dt / steps;
  let damage = 0;
  for (let i = 0; i < steps; i++) {
    damage += advance(next, player, stepTime, canOccupy);
  }
  return { motion: next, damage };
}
