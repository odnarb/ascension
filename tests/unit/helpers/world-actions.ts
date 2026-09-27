import type { State } from '../../../src/model';
import { fixturesForBuildings } from '../../../src/world';

/** Prepared local action fixture, not evidence of a walked route or elapsed work. */
export function standByResource(state: State, id: string) {
  const target = fixturesForBuildings(state.buildings).find((f) => f.id === id);
  if (!target) throw new Error(`Missing prepared resource: ${id}`);
  state.player.x = target.x;
  state.player.y = target.y - 0.8;
}
