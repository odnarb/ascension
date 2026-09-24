import { expect, it } from 'vitest';
import { newEncounterMotion, stepEncounter } from '../../src/encounter-combat';
import { inEncounterArena } from '../../src/encounters';
it('warns without damage, locks a line direction and hits at most once per strike', () => {
  const start = newEncounterMotion({ x: 15, y: 13 });
  const player = { x: 15, y: 15 };
  const warned = stepEncounter(start, player, 0.1);
  expect(warned.motion.phase).toBe('lineWarning');
  expect(warned.hits).toBe(0);
  expect(start.phase).toBe('approach');
  const aimed = stepEncounter(warned.motion, { x: 18, y: 15 }, 0.5);
  expect(aimed.motion.direction).toEqual(warned.motion.direction);
  let m = stepEncounter(warned.motion, player, 1).motion,
    total = 0;
  for (let i = 0; i < 20; i++) {
    const next = stepEncounter(m, player, 0.1);
    total += next.hits;
    m = next.motion;
    expect(inEncounterArena(m)).toBe(true);
  }
  expect(total).toBe(1);
});
it('locks marked ground, permits a dodge, and pauses without advancing timers', () => {
  const start = { ...newEncounterMotion({ x: 15, y: 13 }), cycle: 1 };
  const player = { x: 15, y: 15 };
  const warned = stepEncounter(start, player, 0.1);
  expect(warned.motion.phase).toBe('blastWarning');
  expect(stepEncounter(warned.motion, player, 0).motion).toBe(warned.motion);
  let m = warned.motion,
    total = 0;
  for (let i = 0; i < 15; i++) {
    const next = stepEncounter(m, { x: 19, y: 19 }, 0.1);
    total += next.hits;
    m = next.motion;
  }
  expect(total).toBe(0);
  expect(stepEncounter(start, player, NaN).motion).toBe(start);
});
