import { ARENA, encounterCombatProfile, inEncounterArena } from './encounters';
type Point = { x: number; y: number };
export type AttackGeometry =
  | { kind: 'capsule'; start: Point; end: Point; radius: number }
  | { kind: 'circle'; center: Point; radius: number };
export type EncounterMotion = Point & {
  phase:
    | 'approach'
    | 'lineWarning'
    | 'line'
    | 'blastWarning'
    | 'blast'
    | 'recover';
  remaining: number;
  target: Point;
  direction: Point;
  cycle: number;
  hit: boolean;
};
export const newEncounterMotion = (point = ARENA.boss): EncounterMotion => ({
  ...point,
  phase: 'approach',
  remaining: 0,
  target: { ...point },
  direction: { x: 0, y: 1 },
  cycle: 0,
  hit: false,
});
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const phase = (
  m: EncounterMotion,
  name: EncounterMotion['phase'],
  time: number,
) => {
  m.phase = name;
  m.remaining = time;
};
function segmentDistance(p: Point, a: Point, b: Point) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const t = Math.max(
    0,
    Math.min(
      1,
      ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1),
    ),
  );
  return distance(p, { x: a.x + t * dx, y: a.y + t * dy });
}
export function attackContains(shape: AttackGeometry, point: Point) {
  return (
    (shape.kind === 'circle'
      ? distance(point, shape.center)
      : segmentDistance(point, shape.start, shape.end)) <= shape.radius
  );
}
/** World-space boundary shared with rendering; project each point through iso(). */
export function attackOutline(shape: AttackGeometry, steps = 64): Point[] {
  const count = Math.max(8, Math.floor(steps));
  if (shape.kind === 'circle')
    return Array.from({ length: count }, (_, i) => ({
      x: shape.center.x + Math.cos((i * Math.PI * 2) / count) * shape.radius,
      y: shape.center.y + Math.sin((i * Math.PI * 2) / count) * shape.radius,
    }));
  const heading = Math.atan2(
    shape.end.y - shape.start.y,
    shape.end.x - shape.start.x,
  );
  const half = Math.ceil(count / 2);
  return [shape.end, shape.start].flatMap((center, end) =>
    Array.from({ length: half + 1 }, (_, i) => {
      const angle =
        heading - Math.PI / 2 + end * Math.PI + (i * Math.PI) / half;
      return {
        x: center.x + Math.cos(angle) * shape.radius,
        y: center.y + Math.sin(angle) * shape.radius,
      };
    }),
  );
}
type Bounds = { minX: number; maxX: number; minY: number; maxY: number };
/** Clip the advertised and simulated path against the same arena and obstacles. */
export function attackPathEnd(
  start: Point,
  direction: Point,
  length: number,
  bounds: Bounds,
  canOccupy?: (x: number, y: number) => boolean,
): Point {
  let travel = Math.max(0, length);
  if (direction.x > 0)
    travel = Math.min(travel, (bounds.maxX - start.x) / direction.x);
  if (direction.x < 0)
    travel = Math.min(travel, (bounds.minX - start.x) / direction.x);
  if (direction.y > 0)
    travel = Math.min(travel, (bounds.maxY - start.y) / direction.y);
  if (direction.y < 0)
    travel = Math.min(travel, (bounds.minY - start.y) / direction.y);
  travel = Math.max(0, travel);
  const at = (d: number) => ({
    x: start.x + direction.x * d,
    y: start.y + direction.y * d,
  });
  if (canOccupy && travel > 0) {
    const count = Math.ceil(travel / 0.025);
    for (let i = 1; i <= count; i++) {
      const point = at((travel * i) / count);
      if (!canOccupy(point.x, point.y)) return at((travel * (i - 1)) / count);
    }
  }
  return at(travel);
}
const arenaBounds = {
  minX: ARENA.min,
  maxX: ARENA.max,
  minY: ARENA.min,
  maxY: ARENA.max,
};
export function encounterAttackGeometry(
  m: EncounterMotion,
  encounterId?: string,
): AttackGeometry | null {
  const profile = encounterCombatProfile(encounterId);
  if (m.phase === 'lineWarning' || m.phase === 'line')
    return {
      kind: 'capsule',
      start: { x: m.x, y: m.y },
      end: attackPathEnd(
        m,
        m.direction,
        m.phase === 'lineWarning'
          ? profile.lineRange
          : profile.lineSpeed * m.remaining,
        arenaBounds,
      ),
      radius: profile.lineRadius,
    };
  if (m.phase === 'blastWarning' || m.phase === 'blast')
    return {
      kind: 'circle',
      center: { ...m.target },
      radius: profile.blastRadius,
    };
  return null;
}
/** Locked aim, bounded substeps, and exact phase boundaries prevent hidden strikes. */
export function stepEncounter(
  original: EncounterMotion,
  player: Point,
  dt: number,
  enraged = false,
  encounterId?: string,
  playerVelocity: Point = { x: 0, y: 0 },
  movementScale = 1,
) {
  if (!Number.isFinite(dt) || dt <= 0)
    return { motion: original, hits: 0, hitOrigins: [] as Point[] };
  const m = structuredClone(original),
    profile = encounterCombatProfile(encounterId);
  const approachSpeed =
    profile.approachSpeed *
    (Number.isFinite(movementScale)
      ? Math.max(0.01, Math.min(1, movementScale))
      : 1);
  const count = Math.ceil(Math.min(dt, 1) * 60),
    step = Math.min(dt, 1) / count;
  let hits = 0;
  const hitOrigins: Point[] = [];
  for (let n = 0; n < count; n++) {
    let left = step;
    while (left > 1e-9) {
      if (m.phase === 'approach') {
        let d = distance(m, player);
        let attack = profile.sequence[m.cycle % profile.sequence.length];
        const selfDischarge =
          attack === 'blast' && profile.blastTarget === 'self';
        const dischargeReach = Math.min(
          profile.engageRange,
          profile.blastRadius - 0.2,
        );
        // While approaching, remaining records elapsed pursuit rather than a
        // countdown. A circling target cannot postpone Grid's attacks forever:
        // after two seconds it uses the same fully warned line attack, while a
        // nearby target still receives the defining close-range discharge.
        if (
          selfDischarge &&
          m.remaining >= 2 - 1e-7 &&
          d > dischargeReach + 1e-7 &&
          d <= profile.engageRange + 1e-7
        )
          attack = 'line';
        // A self-discharge must close to a meaningful threat range before arming.
        const engageRange =
          attack === 'blast' && profile.blastTarget === 'self'
            ? dischargeReach
            : profile.engageRange;
        if (d > engageRange + 1e-7) {
          const travel = Math.min(d - engageRange, approachSpeed * left);
          const next = {
            x: m.x + ((player.x - m.x) / d) * travel,
            y: m.y + ((player.y - m.y) / d) * travel,
          };
          if (inEncounterArena(next)) Object.assign(m, next);
          const travelTime = travel / approachSpeed;
          m.remaining += travelTime;
          left = Math.max(0, left - travelTime);
          d = distance(m, player);
          if (d > engageRange + 1e-7) {
            m.remaining += left;
            break;
          }
          // Arm in this very substep once movement reaches the threshold. A
          // moving player cannot reopen the tiny gap before the next frame.
        }
        m.target = { ...player };
        m.direction = d
          ? { x: (player.x - m.x) / d, y: (player.y - m.y) / d }
          : { x: 0, y: 1 };
        m.hit = false;
        if (attack === 'blast' && profile.blastTarget === 'self')
          m.target = { x: m.x, y: m.y };
        if (attack === 'blast' && profile.blastTarget === 'lead') {
          const clamp = (value: number) =>
            Math.max(ARENA.min, Math.min(ARENA.max, value));
          m.target = {
            x: clamp(
              player.x +
                (Number.isFinite(playerVelocity.x) ? playerVelocity.x : 0) *
                  profile.predictionSeconds,
            ),
            y: clamp(
              player.y +
                (Number.isFinite(playerVelocity.y) ? playerVelocity.y : 0) *
                  profile.predictionSeconds,
            ),
          };
        }
        const warning =
          attack === 'line' ? profile.lineWarning : profile.blastWarning;
        phase(
          m,
          attack === 'line' ? 'lineWarning' : 'blastWarning',
          Math.max(0.85, warning * (enraged ? 0.85 : 1)),
        );
      }
      const elapsed = Math.min(left, Math.max(0, m.remaining));
      if (m.phase === 'line' && elapsed > 0) {
        const old = { x: m.x, y: m.y };
        const next = attackPathEnd(
          old,
          m.direction,
          profile.lineSpeed * elapsed,
          arenaBounds,
        );
        Object.assign(m, next);
        if (
          !m.hit &&
          attackContains(
            {
              kind: 'capsule',
              start: old,
              end: next,
              radius: profile.lineRadius,
            },
            player,
          )
        ) {
          m.hit = true;
          hits++;
          hitOrigins.push({
            x: player.x - m.direction.x,
            y: player.y - m.direction.y,
          });
        }
        if (distance(old, next) + 1e-8 < profile.lineSpeed * elapsed) {
          phase(m, 'recover', profile.recovery);
          left -= elapsed;
          continue;
        }
      } else if (
        m.phase === 'blast' &&
        elapsed > 0 &&
        !m.hit &&
        attackContains(
          { kind: 'circle', center: m.target, radius: profile.blastRadius },
          player,
        )
      ) {
        m.hit = true;
        hits++;
        hitOrigins.push({ ...m.target });
      }
      m.remaining = Math.max(0, m.remaining - elapsed);
      left -= elapsed;
      if (m.remaining <= 1e-9) {
        if (m.phase === 'lineWarning')
          phase(m, 'line', profile.lineRange / profile.lineSpeed);
        else if (m.phase === 'blastWarning') phase(m, 'blast', 0.2);
        else if (m.phase === 'recover') {
          m.cycle++;
          phase(m, 'approach', 0);
        } else phase(m, 'recover', profile.recovery);
      }
    }
  }
  return { motion: m, hits, hitOrigins };
}
