/** A single walkable surface. Heights are screen pixels; x/y remain world tiles. */
export type TerrainPoint = Readonly<{ x: number; y: number }>;

export type TerrainCellDefinition = TerrainPoint & {
  /** Height at the tile center. Tiles extend half a world unit on each side. */
  height: number;
  slopeX?: number;
  slopeY?: number;
  stair?: boolean;
};

export type TerrainCell = Readonly<Required<TerrainCellDefinition>>;

export type TerrainCorner = TerrainPoint & {
  height: number;
  screen: TerrainPoint;
};

export type TerrainCliffFace = Readonly<{
  a: TerrainPoint;
  b: TerrainPoint;
  topA: number;
  topB: number;
  bottomA: number;
  bottomB: number;
  /** Top A, top B, bottom B, bottom A. Only camera-facing walls are included. */
  screen: readonly TerrainPoint[];
}>;

export type HeightFieldOptions = {
  width: number;
  height: number;
  tileWidth?: number;
  tileHeight?: number;
  cells?: readonly TerrainCellDefinition[];
};

export type TerrainPathOptions = {
  step?: number;
  maxVisited?: number;
  /** Stop this far from a goal whose center may contain a fixture. */
  goalRadius?: number;
};

type Plane = { a: number; b: number; c: number };
type SurfaceVertex = TerrainPoint & { height: number };
type OcclusionSurface = Readonly<{
  vertices: readonly SurfaceVertex[];
  maxDepth: number;
  maxHeight: number;
}>;
type PathNode = { ix: number; iy: number; g: number; parent?: string };
type OpenNode = PathNode & { key: string; f: number; h: number; order: number };
const EPSILON = 1e-7;
// Smaller than the narrowest current fixture radius; terrain edges are checked exactly.
const COLLISION_SAMPLE = 0.125;
const finitePoint = (point: TerrainPoint) =>
  Number.isFinite(point.x) && Number.isFinite(point.y);
const length = (a: TerrainPoint, b: TerrainPoint) =>
  Math.hypot(a.x - b.x, a.y - b.y);
const mix = (a: TerrainPoint, b: TerrainPoint, t: number): TerrainPoint => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

/** Immutable terrain data shared by drawing, picking, placement and navigation. */
export class HeightField {
  readonly width: number;
  readonly height: number;
  readonly tileWidth: number;
  readonly tileHeight: number;
  private readonly cells: readonly TerrainCell[];
  private readonly planes: readonly Plane[];
  private readonly faces: readonly TerrainCliffFace[];
  private readonly occlusionSurfaces: readonly OcclusionSurface[];

  constructor(options: HeightFieldOptions) {
    this.width = options.width;
    this.height = options.height;
    this.tileWidth = options.tileWidth ?? 80;
    this.tileHeight = options.tileHeight ?? 40;
    if (
      !Number.isInteger(this.width) ||
      !Number.isInteger(this.height) ||
      this.width <= 0 ||
      this.height <= 0 ||
      !Number.isFinite(this.tileWidth) ||
      !Number.isFinite(this.tileHeight) ||
      this.tileWidth <= 0 ||
      this.tileHeight <= 0
    )
      throw new Error('Terrain dimensions and tile sizes must be positive.');

    const cells: TerrainCell[] = Array.from(
      { length: this.width * this.height },
      (_, index) =>
        Object.freeze({
          x: index % this.width,
          y: Math.floor(index / this.width),
          height: 0,
          slopeX: 0,
          slopeY: 0,
          stair: false,
        }),
    );
    const authored = new Set<number>();
    for (const definition of options.cells ?? []) {
      const cell = Object.freeze({
        ...definition,
        slopeX: definition.slopeX ?? 0,
        slopeY: definition.slopeY ?? 0,
        stair: definition.stair ?? false,
      });
      if (
        !Number.isInteger(cell.x) ||
        !Number.isInteger(cell.y) ||
        cell.x < 0 ||
        cell.x >= this.width ||
        cell.y < 0 ||
        cell.y >= this.height ||
        !Number.isFinite(cell.height) ||
        !Number.isFinite(cell.slopeX) ||
        !Number.isFinite(cell.slopeY) ||
        cell.slopeX + cell.slopeY >= this.tileHeight - EPSILON
      )
        throw new Error(
          'Terrain cells must be finite, in bounds and face the camera.',
        );
      const index = cell.y * this.width + cell.x;
      if (authored.has(index))
        throw new Error('A terrain tile was defined twice.');
      authored.add(index);
      cells[index] = cell;
    }
    this.cells = Object.freeze(cells);
    const planes = new Map<string, Plane>();
    for (const cell of cells) {
      const plane = {
        a: cell.slopeX,
        b: cell.slopeY,
        c: cell.height - cell.slopeX * cell.x - cell.slopeY * cell.y,
      };
      planes.set(`${plane.a},${plane.b},${plane.c}`, plane);
    }
    this.planes = [...planes.values()];
    this.faces = Object.freeze(this.buildCliffFaces());
    this.occlusionSurfaces = this.buildOcclusionSurfaces();
  }

  contains(x: number, y: number): boolean {
    return (
      Number.isFinite(x) &&
      Number.isFinite(y) &&
      x >= -0.5 &&
      y >= -0.5 &&
      x < this.width - 0.5 &&
      y < this.height - 0.5
    );
  }

  cellAt(x: number, y: number): TerrainCell | null {
    return this.contains(x, y)
      ? this.cells[Math.floor(y + 0.5) * this.width + Math.floor(x + 0.5)]
      : null;
  }

  private cellHeight(cell: TerrainCell, point: TerrainPoint): number {
    return (
      cell.height +
      cell.slopeX * (point.x - cell.x) +
      cell.slopeY * (point.y - cell.y)
    );
  }

  /** Outside decoration stays at zero; traversal and picking still reject outside points. */
  heightAt(x: number, y: number): number {
    const cell = this.cellAt(x, y);
    return cell ? this.cellHeight(cell, { x, y }) : 0;
  }

  private projectHeight(x: number, y: number, height: number): TerrainPoint {
    return {
      x: ((x - y) * this.tileWidth) / 2,
      y: ((x + y) * this.tileHeight) / 2 - height,
    };
  }

  project(x: number, y: number): TerrainPoint {
    return this.projectHeight(x, y, this.heightAt(x, y));
  }

  /** NW, NE, SE, SW; each corner belongs to this tile's plane, including cliff edges. */
  tileCorners(x: number, y: number): readonly TerrainCorner[] {
    if (!Number.isInteger(x) || !Number.isInteger(y)) return [];
    const cell = this.cellAt(x, y);
    if (!cell) return [];
    return [
      { x: x - 0.5, y: y - 0.5 },
      { x: x + 0.5, y: y - 0.5 },
      { x: x + 0.5, y: y + 0.5 },
      { x: x - 0.5, y: y + 0.5 },
    ].map((point) => {
      const height = this.cellHeight(cell, point);
      return {
        ...point,
        height,
        screen: this.projectHeight(point.x, point.y, height),
      };
    });
  }

  cliffFaces(): readonly TerrainCliffFace[] {
    return this.faces;
  }

  private buildOcclusionSurfaces(): readonly OcclusionSurface[] {
    const polygons: SurfaceVertex[][] = this.cells.map((cell) =>
      this.tileCorners(cell.x, cell.y).map(({ x, y, height }) => ({
        x,
        y,
        height,
      })),
    );
    for (const face of this.faces)
      polygons.push([
        { ...face.a, height: face.topA },
        { ...face.b, height: face.topB },
        { ...face.b, height: face.bottomB },
        { ...face.a, height: face.bottomA },
      ]);
    return Object.freeze(
      polygons.map((vertices) =>
        Object.freeze({
          vertices: Object.freeze(
            vertices.map((vertex) => Object.freeze(vertex)),
          ),
          maxDepth: Math.max(...vertices.map((vertex) => vertex.x + vertex.y)),
          maxHeight: Math.max(...vertices.map((vertex) => vertex.height)),
        }),
      ),
    );
  }

  /**
   * Screen-space terrain in front of, and above, an actor's ground position.
   * Use these polygons as an inverse sprite/shadow mask. A renderer may discard
   * polygons outside the sprite bounds; no world-distance cutoff is assumed.
   */
  occludingPolygons(point: TerrainPoint): TerrainPoint[][] {
    if (!this.contains(point.x, point.y)) return [];
    const depth = point.x + point.y;
    const height = this.heightAt(point.x, point.y);
    const polygons: TerrainPoint[][] = [];
    for (const surface of this.occlusionSurfaces) {
      if (
        surface.maxDepth <= depth + EPSILON ||
        surface.maxHeight <= height + EPSILON
      )
        continue;
      const nearer = clipSurface(
        surface.vertices,
        (vertex) => vertex.x + vertex.y - depth - EPSILON,
      );
      const higher = clipSurface(
        nearer,
        (vertex) => vertex.height - height - EPSILON,
      );
      if (higher.length < 3) continue;
      const polygon = higher.map((vertex) =>
        this.projectHeight(vertex.x, vertex.y, vertex.height),
      );
      // Edge-only intersections do not hide any pixels.
      const twiceArea = polygon.reduce((area, vertex, index) => {
        const next = polygon[(index + 1) % polygon.length];
        return area + vertex.x * next.y - next.x * vertex.y;
      }, 0);
      if (Math.abs(twiceArea) > EPSILON) polygons.push(polygon);
    }
    return polygons;
  }

  private buildCliffFaces(): TerrainCliffFace[] {
    const faces: TerrainCliffFace[] = [];
    for (const cell of this.cells) {
      for (const axis of ['x', 'y'] as const) {
        let a: TerrainPoint =
          axis === 'x'
            ? { x: cell.x + 0.5, y: cell.y - 0.5 }
            : { x: cell.x - 0.5, y: cell.y + 0.5 };
        let b: TerrainPoint = { x: cell.x + 0.5, y: cell.y + 0.5 };
        const neighbor = this.cellAt(
          cell.x + (axis === 'x' ? 1 : 0),
          cell.y + (axis === 'y' ? 1 : 0),
        );
        const lower = (point: TerrainPoint) =>
          neighbor ? this.cellHeight(neighbor, point) : 0;
        const gapA = this.cellHeight(cell, a) - lower(a);
        const gapB = this.cellHeight(cell, b) - lower(b);
        if (Math.max(gapA, gapB) <= EPSILON) continue;
        // Sloping neighbors can meet partway along an edge. Keep its exposed part.
        if (gapA < 0) a = mix(a, b, gapA / (gapA - gapB));
        else if (gapB < 0) b = mix(a, b, gapA / (gapA - gapB));
        const topA = this.cellHeight(cell, a);
        const topB = this.cellHeight(cell, b);
        const bottomA = lower(a);
        const bottomB = lower(b);
        faces.push(
          Object.freeze({
            a: Object.freeze(a),
            b: Object.freeze(b),
            topA,
            topB,
            bottomA,
            bottomB,
            screen: Object.freeze([
              this.projectHeight(a.x, a.y, topA),
              this.projectHeight(b.x, b.y, topB),
              this.projectHeight(b.x, b.y, bottomB),
              this.projectHeight(a.x, a.y, bottomA),
            ]),
          }),
        );
      }
    }
    return faces;
  }

  /** Exact top-plane inverse; a visible vertical cliff never selects hidden ground. */
  pick(screenX: number, screenY: number): TerrainPoint | null {
    if (!Number.isFinite(screenX) || !Number.isFinite(screenY)) return null;
    const difference = (2 * screenX) / this.tileWidth;
    let picked: TerrainPoint | null = null;
    let pickedDepth = -Infinity;
    for (const plane of this.planes) {
      const y =
        (screenY + plane.c - (this.tileHeight / 2 - plane.a) * difference) /
        (this.tileHeight - plane.a - plane.b);
      const x = y + difference;
      if (!this.contains(x, y)) continue;
      const elevation = plane.a * x + plane.b * y + plane.c;
      if (Math.abs(this.heightAt(x, y) - elevation) > EPSILON) continue;
      if (x + y > pickedDepth) {
        picked = { x, y };
        pickedDepth = x + y;
      }
    }
    for (const face of this.faces) {
      const verticalX = Math.abs(face.a.x - face.b.x) < EPSILON;
      const x = verticalX ? face.a.x : face.a.y + difference;
      const y = verticalX ? face.a.x - difference : face.a.y;
      const t = verticalX
        ? (y - face.a.y) / (face.b.y - face.a.y)
        : (x - face.a.x) / (face.b.x - face.a.x);
      if (t < -EPSILON || t > 1 + EPSILON) continue;
      const elevation = ((x + y) * this.tileHeight) / 2 - screenY;
      const top = face.topA + (face.topB - face.topA) * t;
      const bottom = face.bottomA + (face.bottomB - face.bottomA) * t;
      if (
        elevation >= bottom - EPSILON &&
        elevation < top - EPSILON &&
        x + y >= pickedDepth - EPSILON
      )
        return null;
    }
    return picked;
  }

  /** The whole square footprint must be flat, on one level and away from a cliff. */
  isLevelArea(x: number, y: number, radius: number): boolean {
    if (
      !Number.isFinite(radius) ||
      radius < 0 ||
      !this.contains(x - radius, y - radius) ||
      !this.contains(x + radius, y + radius)
    )
      return false;
    const height = this.heightAt(x, y);
    const minX = Math.floor(x - radius + 0.5 - EPSILON);
    const maxX = Math.floor(x + radius + 0.5 + EPSILON);
    const minY = Math.floor(y - radius + 0.5 - EPSILON);
    const maxY = Math.floor(y + radius + 0.5 + EPSILON);
    for (let cy = minY; cy <= maxY; cy++) {
      for (let cx = minX; cx <= maxX; cx++) {
        const cell = this.cellAt(cx, cy);
        if (
          !cell ||
          cell.stair ||
          Math.abs(cell.slopeX) > EPSILON ||
          Math.abs(cell.slopeY) > EPSILON ||
          Math.abs(cell.height - height) > EPSILON
        )
          return false;
      }
    }
    return true;
  }

  /** Inspect every crossed cell edge, even when both segment endpoints are level. */
  private continuousSegment(from: TerrainPoint, to: TerrainPoint): boolean {
    if (!this.contains(from.x, from.y) || !this.contains(to.x, to.y))
      return false;
    const cuts = [0, 1];
    for (const axis of ['x', 'y'] as const) {
      const delta = to[axis] - from[axis];
      if (Math.abs(delta) < EPSILON) continue;
      const low = Math.min(from[axis], to[axis]);
      const high = Math.max(from[axis], to[axis]);
      for (
        let cell = Math.ceil(low - 0.5);
        cell <= Math.floor(high - 0.5);
        cell++
      ) {
        const t = (cell + 0.5 - from[axis]) / delta;
        if (t > EPSILON && t < 1 - EPSILON) cuts.push(t);
      }
    }
    cuts.sort((a, b) => a - b);
    const times = cuts.filter(
      (t, index) => index === 0 || t - cuts[index - 1] > EPSILON,
    );
    let previousCell = this.cellAt(from.x, from.y)!;
    for (let index = 1; index < times.length; index++) {
      const point = mix(from, to, (times[index - 1] + times[index]) / 2);
      const cell = this.cellAt(point.x, point.y)!;
      const edge = mix(from, to, times[index - 1]);
      if (
        Math.abs(
          this.cellHeight(previousCell, edge) - this.cellHeight(cell, edge),
        ) > EPSILON
      )
        return false;
      previousCell = cell;
    }
    return (
      Math.abs(this.cellHeight(previousCell, to) - this.heightAt(to.x, to.y)) <=
      EPSILON
    );
  }

  /** Cliff crossings are exact; fixture collision samples are at most 1/8 tile apart. */
  canTraverse(
    from: TerrainPoint,
    to: TerrainPoint,
    blocked?: (point: TerrainPoint) => boolean,
  ): boolean {
    if (!this.continuousSegment(from, to) || blocked?.(from)) return false;
    const steps = Math.max(1, Math.ceil(length(from, to) / COLLISION_SAMPLE));
    let previous = from;
    for (let index = 1; index <= steps; index++) {
      const point = mix(from, to, index / steps);
      if (blocked?.(point)) return false;
      if (
        Math.abs(point.x - previous.x) > EPSILON &&
        Math.abs(point.y - previous.y) > EPSILON
      ) {
        const acrossX = { x: point.x, y: previous.y };
        const acrossY = { x: previous.x, y: point.y };
        if (
          blocked?.(acrossX) ||
          blocked?.(acrossY) ||
          !this.continuousSegment(previous, acrossX) ||
          !this.continuousSegment(acrossX, point) ||
          !this.continuousSegment(previous, acrossY) ||
          !this.continuousSegment(acrossY, point)
        )
          return false;
      }
      previous = point;
    }
    return true;
  }

  /** Deterministic A*. The lattice starts at the saved position, so it never snaps. */
  findPath(
    start: TerrainPoint,
    goal: TerrainPoint,
    blocked?: (point: TerrainPoint) => boolean,
    options: TerrainPathOptions = {},
  ): TerrainPoint[] {
    const step = options.step ?? 0.5;
    const maxVisited = options.maxVisited ?? 12000;
    const radius = options.goalRadius ?? 0;
    if (
      !finitePoint(start) ||
      !finitePoint(goal) ||
      !this.contains(start.x, start.y) ||
      !this.contains(goal.x, goal.y) ||
      !Number.isFinite(step) ||
      step <= 0 ||
      !Number.isInteger(maxVisited) ||
      maxVisited <= 0 ||
      !Number.isFinite(radius) ||
      radius < 0 ||
      blocked?.(start) ||
      (radius === 0 && blocked?.(goal))
    )
      return [];
    if (
      length(start, goal) <= radius + EPSILON &&
      this.canTraverse(start, goal)
    )
      return [{ ...start }];
    const approach = (point: TerrainPoint) => {
      const distance = length(point, goal);
      return radius === 0
        ? goal
        : mix(point, goal, Math.max(0, 1 - radius / distance));
    };
    const direct = approach(start);
    if (
      this.canTraverse(start, direct, blocked) &&
      this.canTraverse(direct, goal)
    )
      return [{ ...start }, { ...direct }];

    const nodes = new Map<string, PathNode>();
    const open = new PathHeap();
    let order = 0;
    const startNode = { ix: 0, iy: 0, g: 0 };
    nodes.set('0,0', startNode);
    const startH = Math.max(0, length(start, goal) - radius);
    open.push({
      ...startNode,
      key: '0,0',
      f: startH,
      h: startH,
      order: order++,
    });
    const pointOf = (node: PathNode): TerrainPoint => ({
      x: start.x + node.ix * step,
      y: start.y + node.iy * step,
    });
    const finish = (node: OpenNode, endpoint: TerrainPoint) => {
      const path: TerrainPoint[] = [];
      let cursor: PathNode | undefined = node;
      while (cursor) {
        path.push(pointOf(cursor));
        cursor = cursor.parent ? nodes.get(cursor.parent) : undefined;
      }
      path.reverse();
      if (length(path[path.length - 1], endpoint) > EPSILON)
        path.push({ ...endpoint });
      return path;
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
    while (open.size && visited < maxVisited) {
      const current = open.pop()!;
      if (current.g > nodes.get(current.key)!.g + EPSILON) continue;
      visited++;
      const point = pointOf(current);
      const endpoint = approach(point);
      if (
        length(point, endpoint) <= step * Math.SQRT2 + EPSILON &&
        this.canTraverse(point, endpoint, blocked) &&
        this.canTraverse(endpoint, goal)
      )
        return finish(current, endpoint);
      for (const [dx, dy] of neighbors) {
        const next: PathNode = {
          ix: current.ix + dx,
          iy: current.iy + dy,
          g: current.g + Math.hypot(dx, dy) * step,
          parent: current.key,
        };
        const key = `${next.ix},${next.iy}`;
        if (next.g >= (nodes.get(key)?.g ?? Infinity) - EPSILON) continue;
        const nextPoint = pointOf(next);
        if (!this.canTraverse(point, nextPoint, blocked)) continue;
        const h = Math.max(0, length(nextPoint, goal) - radius);
        nodes.set(key, next);
        open.push({ ...next, key, f: next.g + h, h, order: order++ });
      }
    }
    return [];
  }
}

/** Clip a convex world-space surface against a half-space, retaining height. */
function clipSurface(
  polygon: readonly SurfaceVertex[],
  distance: (vertex: SurfaceVertex) => number,
): SurfaceVertex[] {
  if (!polygon.length) return [];
  const clipped: SurfaceVertex[] = [];
  let previous = polygon[polygon.length - 1];
  let previousDistance = distance(previous);
  for (const vertex of polygon) {
    const vertexDistance = distance(vertex);
    if (vertexDistance >= 0 !== previousDistance >= 0) {
      const t = previousDistance / (previousDistance - vertexDistance);
      clipped.push({
        ...mix(previous, vertex, t),
        height: previous.height + (vertex.height - previous.height) * t,
      });
    }
    if (vertexDistance >= 0) clipped.push(vertex);
    previous = vertex;
    previousDistance = vertexDistance;
  }
  return clipped;
}

/** Binary heap keeps long routes inexpensive without changing tie-breaking order. */
class PathHeap {
  private readonly items: OpenNode[] = [];
  get size() {
    return this.items.length;
  }
  private before(a: OpenNode, b: OpenNode) {
    return (
      a.f < b.f ||
      (a.f === b.f && (a.h < b.h || (a.h === b.h && a.order < b.order)))
    );
  }
  push(node: OpenNode) {
    this.items.push(node);
    let index = this.items.length - 1;
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (!this.before(node, this.items[parent])) break;
      this.items[index] = this.items[parent];
      index = parent;
    }
    this.items[index] = node;
  }
  pop(): OpenNode | undefined {
    const first = this.items[0];
    const last = this.items.pop();
    if (!last || !this.items.length) return first;
    let index = 0;
    while (index * 2 + 1 < this.items.length) {
      let child = index * 2 + 1;
      if (
        child + 1 < this.items.length &&
        this.before(this.items[child + 1], this.items[child])
      )
        child++;
      if (!this.before(this.items[child], last)) break;
      this.items[index] = this.items[child];
      index = child;
    }
    this.items[index] = last;
    return first;
  }
}
