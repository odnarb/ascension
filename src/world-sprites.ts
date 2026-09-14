import type { Fixture } from './world';

type WorldSprite = {
  file: string;
  width: number;
  originX?: number;
  originY: number;
  groundShadow?: readonly [width: number, height: number];
  label?: readonly [string, string];
  labelOffset?: number;
};

// Widths and shadows are world pixels. Station origins register the center of
// the ground footprint (between feet), not the lowest/frontmost painted pixel.
export const WORLD_SPRITES: Partial<Record<Fixture['kind'], WorldSprite>> = {
  forge: {
    file: 'forge',
    width: 114,
    originY: 0.74,
    groundShadow: [84, 40],
    label: ['FORGE', 'Anvil & fire'],
    labelOffset: -120,
  },
  grindstone: {
    file: 'grindstone',
    width: 80,
    originX: 0.52,
    originY: 0.78,
    groundShadow: [60, 30],
    label: ['GRINDSTONE', 'Tool care'],
    labelOffset: -105,
  },
  smelter: {
    file: 'smelter',
    width: 100,
    originX: 0.6,
    originY: 0.83,
    groundShadow: [76, 32],
    label: ['SMELTER', 'Ore to ingots'],
    labelOffset: -120,
  },
  tanningRack: {
    file: 'tanning-rack-isometric',
    width: 96,
    originX: 0.52,
    originY: 0.76,
    groundShadow: [72, 36],
    label: ['TANNING RACK', 'Leatherwork'],
    labelOffset: -115,
  },
  workbench: {
    file: 'workbench-isometric',
    width: 100,
    originY: 0.72,
    groundShadow: [78, 38],
    label: ['WORKBENCH', 'Armor care'],
    labelOffset: -110,
  },
  herbs: { file: 'herbs', width: 42, originY: 0.86, groundShadow: [22, 10] },
  berries: { file: 'berries', width: 64, originY: 0.87, groundShadow: [22, 9] },
  camp: {
    file: 'hearth',
    width: 96,
    originY: 0.58,
    groundShadow: [82, 40],
    label: ['THE HEARTH', 'Rest & seasons'],
    labelOffset: -73,
  },
  ruin: {
    file: 'legacy-stone',
    width: 99,
    originY: 0.85,
    groundShadow: [49, 22],
    label: ['ANCESTOR STONE', 'Your legacy'],
    labelOffset: -120,
  },
};

// Atlas footprint anchors are shared by village objects and owned cottages.
// Shadow dimensions are fractions of the scaled 512px frame width.
export const ATLAS_GROUNDING = [
  { originX: 0.5, originY: 0.88, shadow: [0.38, 0.14] }, // Tree roots
  { originX: 0.5, originY: 0.82, shadow: [0.66, 0.25] }, // Stone outcrop
  { originX: 0.51, originY: 0.8, shadow: [0.7, 0.34] }, // Cottage foundation
  { originX: 0.5, originY: 0.73, shadow: [0.66, 0.32] }, // Market posts/counter
] as const;
