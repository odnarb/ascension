import { boarHome, MAP_HEIGHT, MAP_WIDTH } from './world';

export type BoarId = 'boar' | 'boar-north' | 'boar-west';
export type BoarState = {
  id: BoarId;
  home: { x: number; y: number };
  x: number;
  y: number;
  hp: number;
  looted: boolean;
  defeatedAt: number;
  slow: number;
};

/** Stable territory seeds. A blocked seed is resolved by the scene's safe-home gate. */
export const BOAR_DEFINITIONS: readonly {
  id: BoarId;
  label: string;
  home: Readonly<{ x: number; y: number }>;
}[] = [
  { id: 'boar', label: 'Wild boar', home: boarHome },
  { id: 'boar-north', label: 'Northern woods boar', home: { x: 20, y: 5 } },
  { id: 'boar-west', label: 'Western hollow boar', home: { x: 5, y: 25 } },
];

export function newBoars(): BoarState[] {
  return BOAR_DEFINITIONS.map(({ id, home }) => ({
    id,
    home: { ...home },
    ...home,
    hp: id === 'boar' ? 50 : 0,
    looted: id !== 'boar',
    defeatedAt: -9999,
    slow: 0,
  }));
}

export const boarById = (
  state: { boars: readonly BoarState[] },
  id: string = 'boar',
) => state.boars.find((boar) => boar.id === id);

const finite = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' &&
  Number.isFinite(value) &&
  value >= min &&
  value <= max;
const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

/** Retain all historical field domains, including accepted legacy timer states. */
export function validBoars(value: unknown): value is BoarState[] {
  return (
    Array.isArray(value) &&
    value.length === BOAR_DEFINITIONS.length &&
    new Set(value.map((boar) => (object(boar) ? boar.id : undefined))).size ===
      value.length &&
    value.every((boar) => {
      if (!object(boar) || Object.keys(boar).length !== 8) return false;
      const definition = BOAR_DEFINITIONS.find(({ id }) => id === boar.id);
      return (
        !!definition &&
        object(boar.home) &&
        Object.keys(boar.home).length === 2 &&
        boar.home.x === definition.home.x &&
        boar.home.y === definition.home.y &&
        finite(boar.x, 0, MAP_WIDTH) &&
        finite(boar.y, 0, MAP_HEIGHT) &&
        finite(boar.hp, 0, 50) &&
        typeof boar.looted === 'boolean' &&
        finite(boar.defeatedAt, -10000, 1e9) &&
        finite(boar.slow, 0, 6)
      );
    })
  );
}
