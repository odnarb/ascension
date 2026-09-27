import type { Point } from './world';

/**
 * Select a locally walkable home from already-valid habitat samples.
 * The caller checks each whole edge for terrain, protected areas and collisions.
 * A connected pair proves a short local walk, not a complete habitat or long route.
 */
export function selectConnectedHome(
  candidates: readonly Point[],
  preferred: Point,
  canTraverse: (from: Point, to: Point) => boolean,
  step = 0.5,
): Point | undefined {
  if (
    !Number.isFinite(step) ||
    step <= 0 ||
    !Number.isFinite(preferred.x) ||
    !Number.isFinite(preferred.y)
  )
    return undefined;

  const unique = new Map<string, Point>();
  for (const point of candidates)
    if (Number.isFinite(point.x) && Number.isFinite(point.y))
      unique.set(`${point.x},${point.y}`, { x: point.x, y: point.y });
  const points = [...unique.values()].sort((a, b) => a.y - b.y || a.x - b.x);
  if (points.length < 2) return undefined;

  const parents = points.map((_, index) => index);
  const root = (index: number): number => {
    while (parents[index] !== index) {
      parents[index] = parents[parents[index]];
      index = parents[index];
    }
    return index;
  };
  const tolerance = step * 1e-7;
  // The existing 17×17 home sample is small. Pair checks avoid snapping valid
  // fractional coordinates onto a different lattice or inventing intermediate sites.
  for (let index = 0; index < points.length; index++) {
    for (let next = index + 1; next < points.length; next++) {
      const a = points[index];
      const b = points[next];
      const dx = Math.abs(a.x - b.x);
      const dy = Math.abs(a.y - b.y);
      const xNeighbor = Math.abs(dx - step) <= tolerance;
      const yNeighbor = Math.abs(dy - step) <= tolerance;
      if (
        !((xNeighbor || dx <= tolerance) && (yNeighbor || dy <= tolerance)) ||
        !(xNeighbor || yNeighbor) ||
        root(index) === root(next)
      )
        continue;
      // Homes need an exit and a return route; a one-way edge is insufficient.
      if (canTraverse(a, b) && canTraverse(b, a))
        parents[root(next)] = root(index);
    }
  }

  const preferredFirst = (a: Point, b: Point) =>
    Math.hypot(a.x - preferred.x, a.y - preferred.y) -
      Math.hypot(b.x - preferred.x, b.y - preferred.y) ||
    a.y - b.y ||
    a.x - b.x;
  const components = new Map<number, { size: number; nearest: Point }>();
  points.forEach((point, index) => {
    const key = root(index);
    const component = components.get(key);
    if (!component) components.set(key, { size: 1, nearest: point });
    else {
      component.size++;
      if (preferredFirst(point, component.nearest) < 0)
        component.nearest = point;
    }
  });
  const selected = [...components.values()]
    .filter((component) => component.size >= 2)
    .sort((a, b) => b.size - a.size || preferredFirst(a.nearest, b.nearest))[0];
  return selected && { ...selected.nearest };
}
