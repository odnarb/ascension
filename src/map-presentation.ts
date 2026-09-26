import { distance, type Point, type Road } from './world';

export type RoadClass = 'village' | 'service' | 'trail';
const village = new Set([
  'village-lane',
  'residential-lane',
  'market-frontage',
  'hearth-lane',
]);
const trails = new Set([
  'woodland-loop',
  'woodland-trail',
  'southern-junction',
  'homestead-lane',
  'eastern-meadow',
]);
/** Presentation widths only. Mechanical roadAt and parcel clearance stay unchanged. */
export function roadPresentation(road: Road) {
  const kind: RoadClass = village.has(road.id)
    ? 'village'
    : trails.has(road.id)
      ? 'trail'
      : 'service';
  return {
    kind,
    radius: { village: 0.65, service: 0.49, trail: 0.32 }[kind],
    color: { village: 0x9a8d69, service: 0x8a8067, trail: 0x827657 }[kind],
    edge: { village: 0x756e52, service: 0x6c6852, trail: 0x637047 }[kind],
  };
}

export type WayfindingSign = {
  id: string;
  point: Point;
  junction: Point;
  entries: { label: string; next: Point }[];
};
// Next points follow actual road legs, not a straight bearing through buildings.
export const WAYFINDING_SIGNS: readonly WayfindingSign[] = [
  {
    id: 'woodland-fork',
    point: { x: 10, y: 15.1 },
    junction: { x: 9, y: 15.5 },
    entries: [
      { label: 'Gathering woods', next: { x: 7, y: 12 } },
      { label: 'Woodland challenge · Works', next: { x: 9, y: 23 } },
      { label: 'Village hearth', next: { x: 12, y: 15.5 } },
    ],
  },
  {
    id: 'southern-fork',
    point: { x: 20.7, y: 23.5 },
    junction: { x: 20, y: 23 },
    entries: [
      { label: 'Woodland trail', next: { x: 14, y: 25 } },
      { label: 'Building clearings', next: { x: 20, y: 29 } },
      { label: 'Legacy stone', next: { x: 25, y: 23 } },
    ],
  },
  {
    id: 'craft-fork',
    point: { x: 25.6, y: 15.3 },
    junction: { x: 25, y: 15.5 },
    entries: [
      { label: 'Forge · Iron road', next: { x: 25, y: 9 } },
      { label: 'Workbench · Tannery', next: { x: 25, y: 19 } },
      { label: 'Village market', next: { x: 21, y: 15.5 } },
    ],
  },
  {
    id: 'iron-exit',
    point: { x: 35.2, y: 12.4 },
    junction: { x: 35, y: 11.5 },
    entries: [
      { label: 'Iron upland', next: { x: 38, y: 11.5 } },
      { label: 'Craft yard · Village', next: { x: 35, y: 15.5 } },
    ],
  },
];

export function signVisibleAt(
  sign: WayfindingSign,
  buildings: readonly Point[],
) {
  return buildings.every((building) => distance(sign.point, building) > 2);
}
