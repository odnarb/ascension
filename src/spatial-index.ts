type Point = Readonly<{ x: number; y: number }>;
type Entry<T> = Point & { item: T; order: number };

/** Snapshot of static positions. Rebuild whenever fixtures are added, moved or hidden. */
export class SpatialIndex<T extends Point> {
  private readonly buckets = new Map<string, Entry<T>[]>();
  private minX = Infinity;
  private maxX = -Infinity;
  private minY = Infinity;
  private maxY = -Infinity;

  constructor(
    items: readonly T[],
    readonly bucketSize = 4,
  ) {
    if (!Number.isFinite(bucketSize) || bucketSize <= 0)
      throw new Error('Spatial buckets need a positive finite size.');
    items.forEach((item, order) => {
      if (!Number.isFinite(item.x) || !Number.isFinite(item.y))
        throw new Error('Spatial positions must be finite.');
      const x = Math.floor(item.x / bucketSize);
      const y = Math.floor(item.y / bucketSize);
      const key = `${x},${y}`;
      const entries = this.buckets.get(key) ?? [];
      entries.push({ item, order, x: item.x, y: item.y });
      this.buckets.set(key, entries);
      this.minX = Math.min(this.minX, x);
      this.maxX = Math.max(this.maxX, x);
      this.minY = Math.min(this.minY, y);
      this.maxY = Math.max(this.maxY, y);
    });
  }

  /** Exact center-distance matches, retaining authored order for stable interaction ties. */
  query(x: number, y: number, radius: number): T[] {
    if (
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      !Number.isFinite(radius) ||
      radius < 0
    )
      return [];
    const minX = Math.max(
      this.minX,
      Math.floor((x - radius) / this.bucketSize),
    );
    const maxX = Math.min(
      this.maxX,
      Math.floor((x + radius) / this.bucketSize),
    );
    const minY = Math.max(
      this.minY,
      Math.floor((y - radius) / this.bucketSize),
    );
    const maxY = Math.min(
      this.maxY,
      Math.floor((y + radius) / this.bucketSize),
    );
    const found: Entry<T>[] = [];
    for (let by = minY; by <= maxY; by++) {
      for (let bx = minX; bx <= maxX; bx++) {
        for (const entry of this.buckets.get(`${bx},${by}`) ?? []) {
          if (Math.hypot(entry.x - x, entry.y - y) <= radius) found.push(entry);
        }
      }
    }
    return found.sort((a, b) => a.order - b.order).map((entry) => entry.item);
  }
}
