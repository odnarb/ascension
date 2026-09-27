import { toolFactor } from './equipment';
import { perkBonus } from './mastery';
import type { Gatherable, State } from './model';
import { distance, fixturesForBuildings } from './world';
import { terrainReach } from './home-terrain';

export const RESOURCE_KINDS: Readonly<Partial<Record<string, Gatherable>>> = {
  tree: 'wood',
  rock: 'stone',
  iron: 'iron',
  herbs: 'herbs',
  berries: 'berries',
};

/** Recheck the current world when completed work pays out, including old property. */
export function gatherAccessFailure(
  state: State,
  id: string,
  kind: Gatherable,
) {
  const target = fixturesForBuildings(state.buildings).find((f) => f.id === id);
  if (
    !target ||
    !RESOURCE_KINDS[target.kind] ||
    RESOURCE_KINDS[target.kind] !== kind
  )
    return 'That resource is not available here.';
  if (
    distance(state.player, target) > 1.7 ||
    !terrainReach(state.player, target, state.buildings)
  )
    return 'Move closer to the resource on reachable ground.';
  return '';
}

export function gatherDuration(state: State, kind: Gatherable) {
  const base =
    kind === 'wood'
      ? 5
      : ['stone', 'copper', 'iron', 'tin'].includes(kind)
        ? 7
        : 2;
  return (
    (base / toolFactor(state, kind)) *
    (1 - perkBonus(state, 'gatherDurationReduction'))
  );
}

export function gatherBeat(kind: Gatherable) {
  return kind === 'wood'
    ? 0.8
    : ['herbs', 'berries'].includes(kind)
      ? 0.65
      : 0.9;
}

export function gatherLabel(kind: Gatherable) {
  return kind === 'wood'
    ? 'Chopping timber'
    : kind === 'herbs' || kind === 'berries'
      ? 'Picking ' + kind
      : 'Mining ' + (kind === 'iron' ? 'iron ore' : kind);
}
