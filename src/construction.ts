import type { Building, BuildingKind, State } from './model';
import { distance } from './world';
import { terrainReach } from './home-terrain';

/** Elapsed work is saved; the decision to keep working belongs to the live scene. */
export type Construction = { workSeconds: number };
export const CONSTRUCTION_SECONDS = { field: 15, cottage: 90 } as const;
export type ConstructionStage =
  | 'foundation'
  | 'frame'
  | 'walls'
  | 'roof'
  | 'complete';
export type CropStage = 'soil' | 'sprouts' | 'green' | 'ripe';

export function constructionDuration(kind: BuildingKind): number {
  return kind === 'forge' ? 0 : CONSTRUCTION_SECONDS[kind];
}

export function constructionStage(building: Building): ConstructionStage {
  if (!building.construction) return 'complete';
  const ratio =
    building.construction.workSeconds / constructionDuration(building.kind);
  return ratio < 0.25
    ? 'foundation'
    : ratio < 0.5
      ? 'frame'
      : ratio < 0.75
        ? 'walls'
        : 'roof';
}

export function cropStage(s: State, building: Building): CropStage {
  if (building.construction) return 'soil';
  const remaining = (s.resources['harvest:' + building.id] ?? 0) - s.clock;
  return remaining <= 0
    ? 'ripe'
    : remaining > 18
      ? 'soil'
      : remaining > 10
        ? 'sprouts'
        : 'green';
}

export function validConstruction(building: Building): boolean {
  if (!Object.hasOwn(building, 'construction')) return true;
  const project = building.construction;
  return (
    !!project &&
    typeof project === 'object' &&
    !Array.isArray(project) &&
    Object.keys(project).length === 1 &&
    Number.isFinite(project.workSeconds) &&
    project.workSeconds >= 0 &&
    project.workSeconds < constructionDuration(building.kind)
  );
}

/** Called on a reducer copy, with a bounded active frame, never with skipped time. */
export function workConstruction(s: State, id: string, seconds: number) {
  const building = s.buildings.find((b) => b.id === id);
  if (
    !building?.construction ||
    s.dead ||
    s.journey.location !== 'home' ||
    s.journey.summary ||
    distance(s.player, building) > 2 ||
    !terrainReach(s.player, building, s.buildings)
  )
    return {
      ok: false,
      completed: false,
      message:
        'Stand within two tiles of an unfinished site and press E to work.',
    };
  if (!Number.isFinite(seconds) || seconds <= 0 || seconds > 0.1)
    return {
      ok: false,
      completed: false,
      message: 'Construction requires active work.',
    };
  const duration = constructionDuration(building.kind);
  building.construction.workSeconds = Math.min(
    duration,
    building.construction.workSeconds + seconds,
  );
  if (building.construction.workSeconds < duration - 0.000001)
    return { ok: true, completed: false, message: '' };
  delete building.construction;
  return { ok: true, completed: true, message: '' };
}
