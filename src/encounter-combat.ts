import { ARENA, inEncounterArena } from './encounters';
type Point = { x: number; y: number };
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
/** Telegraphs lock their aim. Substeps bound motion and make each strike hit once. */
export function stepEncounter(
  original: EncounterMotion,
  player: Point,
  dt: number,
  enraged = false,
) {
  if (!Number.isFinite(dt) || dt <= 0) return { motion: original, hits: 0 };
  const m = structuredClone(original);
  const count = Math.ceil(Math.min(dt, 1) * 60),
    step = Math.min(dt, 1) / count;
  let hits = 0;
  for (let n = 0; n < count; n++) {
    if (m.phase === 'approach') {
      const d = distance(m, player);
      if (d > 3.2) {
        const travel = Math.min(d, 1.4 * step);
        const next = {
          x: m.x + ((player.x - m.x) / d) * travel,
          y: m.y + ((player.y - m.y) / d) * travel,
        };
        if (inEncounterArena(next)) Object.assign(m, next);
      } else {
        m.target = { ...player };
        m.direction = d
          ? { x: (player.x - m.x) / d, y: (player.y - m.y) / d }
          : { x: 0, y: 1 };
        m.hit = false;
        phase(
          m,
          m.cycle % 2 ? 'blastWarning' : 'lineWarning',
          enraged ? 0.75 : 1,
        );
      }
      continue;
    }
    if (m.phase === 'line') {
      const old = { x: m.x, y: m.y };
      const next = {
        x: m.x + m.direction.x * 4.2 * step,
        y: m.y + m.direction.y * 4.2 * step,
      };
      if (!inEncounterArena(next)) {
        phase(m, 'recover', 1.15);
        continue;
      }
      Object.assign(m, next);
      if (!m.hit && segmentDistance(player, old, next) < 0.6) {
        m.hit = true;
        hits++;
      }
    }
    if (m.phase === 'blast' && !m.hit && distance(player, m.target) < 1.55) {
      m.hit = true;
      hits++;
    }
    m.remaining -= step;
    if (m.remaining <= 0) {
      if (m.phase === 'lineWarning') phase(m, 'line', 1);
      else if (m.phase === 'blastWarning') phase(m, 'blast', 0.2);
      else if (m.phase === 'recover') {
        m.cycle++;
        phase(m, 'approach', 0);
      } else phase(m, 'recover', 1.15);
    }
  }
  return { motion: m, hits };
}
