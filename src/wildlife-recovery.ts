import type { HeightField, TerrainPoint } from './terrain';

type Point = TerrainPoint;
const EPSILON = 1e-7;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const finitePoint = (point: Point) =>
  Number.isFinite(point.x) && Number.isFinite(point.y);

export type WildlifeRecoveryPolicy = {
  anchor: Point;
  territoryRadius: number;
  propertyBuffer: number;
  properties: readonly Point[];
  terrain: Pick<HeightField, 'canTraverse'>;
  /** Solid collisions, roads, protected settlements and reserved sites. */
  blocked: (point: Point) => boolean;
};

/**
 * A new property's existing buffer may enclose an animal. Only that overlap
 * can be exited, always moving outward. Physical collisions, terrain edges
 * and all other protected areas retain their ordinary rules.
 */
export function canTraverseRecoveryEdge(
  from: Point,
  to: Point,
  policy: WildlifeRecoveryPolicy,
): boolean {
  if (
    !finitePoint(from) ||
    !finitePoint(to) ||
    !finitePoint(policy.anchor) ||
    !Number.isFinite(policy.territoryRadius) ||
    policy.territoryRadius <= 0 ||
    !Number.isFinite(policy.propertyBuffer) ||
    policy.propertyBuffer <= 0 ||
    policy.properties.some((property) => !finitePoint(property))
  )
    return false;

  const overlapping = policy.properties.filter(
    (property) => distance(from, property) < policy.propertyBuffer,
  );
  // Along a straight segment, a nonnegative radial derivative means the
  // distance cannot decrease. This avoids cutting farther through a parcel.
  if (
    overlapping.some(
      (property) =>
        (from.x - property.x) * (to.x - from.x) +
          (from.y - property.y) * (to.y - from.y) <
        -EPSILON,
    )
  )
    return false;

  return policy.terrain.canTraverse(from, to, (point) => {
    if (
      distance(point, policy.anchor) > policy.territoryRadius ||
      policy.blocked(point)
    )
      return true;
    return policy.properties.some((property) => {
      if (distance(point, property) >= policy.propertyBuffer) return false;
      // The derivative check above proves actual outward motion for the whole
      // segment. Terrain also probes hypothetical axis-aligned corners for
      // solid collision; those are not steps the animal takes. Requiring their
      // radial distance to increase can reject a short prefix of an accepted
      // diagonal. Exempt only this existing non-solid buffer overlap here.
      return !overlapping.includes(property);
    });
  });
}

/** Bounded deterministic A*, based on actual XY rather than a snapped start. */
export function findWildlifeRecoveryPath(
  start: Point,
  home: Point | undefined,
  canOccupy: (point: Point) => boolean,
  canTraverse: (from: Point, to: Point) => boolean,
  options: { step?: number; maxVisited?: number } = {},
): Point[] {
  const step = options.step ?? 0.5;
  const maxVisited = options.maxVisited ?? 1600;
  if (
    !home ||
    !finitePoint(start) ||
    !finitePoint(home) ||
    !Number.isFinite(step) ||
    step <= 0 ||
    !Number.isInteger(maxVisited) ||
    maxVisited <= 0 ||
    !canOccupy(home)
  )
    return [];
  if (canTraverse(start, home)) return [{ ...start }, { ...home }];

  type Node = {
    key: string;
    ix: number;
    iy: number;
    g: number;
    parent?: string;
  };
  const startNode: Node = { key: '0,0', ix: 0, iy: 0, g: 0 };
  const nodes = new Map<string, Node>([[startNode.key, startNode]]);
  const pending = [startNode];
  const pointOf = (node: Node): Point => ({
    x: start.x + node.ix * step,
    y: start.y + node.iy * step,
  });
  const finish = (end: Node): Point[] => {
    const path: Point[] = [{ ...home }];
    let node: Node | undefined = end;
    while (node) {
      path.push(pointOf(node));
      node = node.parent ? nodes.get(node.parent) : undefined;
    }
    return path.reverse();
  };
  const neighbors = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ];
  let visited = 0;
  while (pending.length && visited < maxVisited) {
    pending.sort(
      (left, right) =>
        left.g +
          distance(pointOf(left), home) -
          right.g -
          distance(pointOf(right), home) ||
        left.iy - right.iy ||
        left.ix - right.ix,
    );
    const current = pending.shift()!;
    if (nodes.get(current.key) !== current) continue;
    visited++;
    const point = pointOf(current);
    if (distance(point, home) <= step * Math.SQRT2 && canTraverse(point, home))
      return finish(current);
    for (const [dx, dy] of neighbors) {
      const ix = current.ix + dx;
      const iy = current.iy + dy;
      const key = `${ix},${iy}`;
      const g = current.g + Math.hypot(dx, dy) * step;
      if (g >= (nodes.get(key)?.g ?? Infinity) - EPSILON) continue;
      const next: Node = { key, ix, iy, g, parent: current.key };
      if (!canTraverse(point, pointOf(next))) continue;
      nodes.set(key, next);
      pending.push(next);
    }
  }
  return [];
}

/** Consume only the supplied movement budget, validating each live edge again. */
export function stepWildlifeRecovery(
  position: Point,
  route: readonly Point[],
  travel: number,
  canTraverse: (from: Point, to: Point) => boolean,
): {
  position: Point;
  route: Point[];
  moved: boolean;
  blocked: boolean;
  complete: boolean;
} {
  const remaining = route.map((point) => ({ ...point }));
  let next = { ...position };
  let budget = travel;
  let blocked = false;
  if (
    !finitePoint(position) ||
    !Number.isFinite(travel) ||
    travel < 0 ||
    route.some((point) => !finitePoint(point))
  )
    return {
      position: next,
      route: remaining,
      moved: false,
      blocked: true,
      complete: false,
    };
  while (remaining.length) {
    const waypoint = remaining[0];
    const length = distance(next, waypoint);
    if (length <= EPSILON) {
      remaining.shift();
      continue;
    }
    if (budget <= 0) break;
    const amount = Math.min(length, budget);
    const candidate = {
      x: next.x + ((waypoint.x - next.x) * amount) / length,
      y: next.y + ((waypoint.y - next.y) * amount) / length,
    };
    if (!canTraverse(next, candidate)) {
      blocked = true;
      break;
    }
    next = candidate;
    budget -= amount;
    if (amount >= length) remaining.shift();
  }
  return {
    position: next,
    route: remaining,
    moved: distance(position, next) > EPSILON,
    blocked,
    complete: remaining.length === 0 && !blocked,
  };
}
