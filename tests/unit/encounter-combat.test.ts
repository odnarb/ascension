import { expect, it } from 'vitest';
import {
  attackContains,
  attackOutline,
  encounterAttackGeometry,
  newEncounterMotion,
  stepEncounter,
  type EncounterMotion,
} from '../../src/encounter-combat';
import {
  ENCOUNTERS,
  encounterCombatProfile,
  inEncounterArena,
} from '../../src/encounters';
it('Rime halves approach movement without extending warnings, committed strikes or recovery', () => {
  const start = newEncounterMotion({ x: 12, y: 13 });
  const player = { x: 19, y: 13 };
  const normal = stepEncounter(start, player, 0.5).motion;
  const slowed = stepEncounter(
    start,
    player,
    0.5,
    false,
    'intake-guardian',
    { x: 0, y: 0 },
    0.5,
  ).motion;
  expect(slowed.x - start.x).toBeCloseTo((normal.x - start.x) / 2);
  expect(slowed.phase).toBe('approach');
  for (const phase of [
    'lineWarning',
    'line',
    'blastWarning',
    'blast',
    'recover',
  ] as const) {
    const motion: EncounterMotion = {
      ...start,
      phase,
      remaining: 0.4,
      direction: { x: 1, y: 0 },
      target: player,
    };
    expect(
      stepEncounter(
        motion,
        player,
        0.2,
        false,
        'intake-guardian',
        { x: 0, y: 0 },
        0.5,
      ),
    ).toEqual(stepEncounter(motion, player, 0.2));
  }
});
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

it('uses the advertised capsule radius for actual line hits, including the rounded ends', () => {
  const profile = encounterCombatProfile();
  const motion: EncounterMotion = {
    ...newEncounterMotion({ x: 15, y: 13 }),
    phase: 'line',
    remaining: 0.3,
    direction: { x: 0, y: 1 },
  };
  const shape = encounterAttackGeometry(motion)!;
  for (const offset of [
    profile.lineRadius - 0.001,
    profile.lineRadius + 0.001,
  ]) {
    const player = { x: 15 + offset, y: 13.4 };
    expect(attackContains(shape, player)).toBe(offset < profile.lineRadius);
    expect(stepEncounter(motion, player, 0.3).hits).toBe(
      offset < profile.lineRadius ? 1 : 0,
    );
  }
  expect(attackContains(shape, { x: 15, y: 12.5 })).toBe(true);
  expect(attackContains(shape, { x: 15, y: 12.39 })).toBe(false);
  for (const vertex of attackOutline(shape))
    expect(
      attackContains({ ...shape, radius: shape.radius + 1e-8 }, vertex),
    ).toBe(true);
});

it('clips the warning to the arena and shrinks active geometry to the remaining travel', () => {
  const warning: EncounterMotion = {
    ...newEncounterMotion({ x: 15, y: 19 }),
    phase: 'lineWarning',
    remaining: 0.1,
    direction: { x: 0, y: 1 },
  };
  const shape = encounterAttackGeometry(warning)!;
  expect(shape.kind).toBe('capsule');
  if (shape.kind !== 'capsule') throw new Error('Expected charge capsule');
  expect(shape.end).toEqual({ x: 15, y: 20 });
  const atEdge = stepEncounter(warning, { x: 18, y: 19 }, 0.6);
  expect(atEdge.motion.y).toBeCloseTo(shape.end.y);
  expect(atEdge.motion.phase).toBe('recover');
  const active = { ...warning, phase: 'line' as const, y: 14, remaining: 0.1 };
  const remaining = encounterAttackGeometry(active)!;
  if (remaining.kind !== 'capsule') throw new Error('Expected charge capsule');
  expect(remaining.end.y - remaining.start.y).toBeCloseTo(
    encounterCombatProfile().lineSpeed * 0.1,
  );
});

it('gives every boss a harmless minimum warning and a complete recovery opening, including enrage', () => {
  for (const def of ENCOUNTERS) {
    const profile = encounterCombatProfile(def.id);
    expect(profile.recovery).toBeGreaterThanOrEqual(0.95);
    for (let cycle = 0; cycle < profile.sequence.length; cycle++) {
      const start = { ...newEncounterMotion({ x: 15, y: 13 }), cycle };
      const player =
        profile.sequence[cycle] === 'blast' && profile.blastTarget === 'self'
          ? { x: 15, y: 14 }
          : { x: 15, y: 15 };
      const warned = stepEncounter(start, player, 0.001, true, def.id);
      expect(warned.hits).toBe(0);
      expect(warned.motion.phase.endsWith('Warning')).toBe(true);
      expect(warned.motion.remaining + 0.001).toBeGreaterThanOrEqual(
        0.85 - 1e-9,
      );
      const justBefore = stepEncounter(
        warned.motion,
        player,
        warned.motion.remaining - 0.001,
        true,
        def.id,
      );
      expect(justBefore.hits).toBe(0);
      expect(justBefore.motion.phase.endsWith('Warning')).toBe(true);
      const recovery: EncounterMotion = {
        ...start,
        phase: 'recover',
        remaining: profile.recovery,
      };
      const safe = stepEncounter(
        recovery,
        start,
        Math.min(1, profile.recovery - 0.001),
        true,
        def.id,
      );
      expect(safe.motion.phase).toBe('recover');
      expect(safe.hits).toBe(0);
    }
  }
});

it('advances every profile at its engagement boundary despite floating-point rounding', () => {
  for (const definition of ENCOUNTERS) {
    const profile = encounterCombatProfile(definition.id);
    for (let cycle = 0; cycle < profile.sequence.length; cycle++) {
      const range =
        profile.sequence[cycle] === 'blast' && profile.blastTarget === 'self'
          ? profile.blastRadius - 0.2
          : profile.engageRange;
      let motion = { ...newEncounterMotion({ x: 10.5, y: 15 }), cycle };
      const player = { x: 10.5 + range + 1e-12, y: 15 };
      for (let i = 0; i < 3; i++)
        motion = stepEncounter(
          motion,
          player,
          0.05,
          false,
          definition.id,
        ).motion;
      expect(
        motion.phase.endsWith('Warning'),
        `${definition.id} cycle ${cycle}`,
      ).toBe(true);
    }
  }
});

it('reaches an attack warning against each arena corner without an approach stall', () => {
  for (const definition of ENCOUNTERS) {
    for (const player of [
      { x: 10, y: 10 },
      { x: 10, y: 20 },
      { x: 20, y: 10 },
      { x: 20, y: 20 },
    ]) {
      let motion = newEncounterMotion({ x: 15, y: 15 });
      for (let i = 0; i < 180 && motion.phase === 'approach'; i++)
        motion = stepEncounter(
          motion,
          player,
          0.05,
          false,
          definition.id,
        ).motion;
      expect(
        motion.phase.endsWith('Warning'),
        `${definition.id} ${JSON.stringify(player)}`,
      ).toBe(true);
      expect(inEncounterArena(motion)).toBe(true);
    }
  }
});

it('closes into self-discharge reach instead of firing harmlessly at a distant player', () => {
  const player = { x: 15, y: 17 };
  let motion = newEncounterMotion({ x: 15, y: 13 });
  motion = stepEncounter(motion, player, 0.05, false, 'grid-sentinel').motion;
  expect(motion.phase).toBe('approach');
  for (let i = 0; i < 100 && motion.phase === 'approach'; i++)
    motion = stepEncounter(motion, player, 0.05, false, 'grid-sentinel').motion;
  expect(motion.phase).toBe('blastWarning');
  expect(
    Math.hypot(motion.x - player.x, motion.y - player.y),
  ).toBeLessThanOrEqual(1.5 + 1e-7);
  expect(
    attackContains(encounterAttackGeometry(motion, 'grid-sentinel')!, player),
  ).toBe(true);
});

it('records the incident direction when a normal frame crosses the player, and the locked blast origin', () => {
  const motion: EncounterMotion = {
    ...newEncounterMotion({ x: 15, y: 13 }),
    phase: 'line',
    remaining: 0.5,
    direction: { x: 0, y: 1 },
  };
  const player = { x: 15, y: 13.03 };
  const result = stepEncounter(motion, player, 0.05);
  expect(result.motion.y).toBeGreaterThan(player.y);
  expect(result.hits).toBe(1);
  expect(result.hitOrigins).toEqual([{ x: 15, y: 12.03 }]);
  const blast = stepEncounter(
    { ...motion, phase: 'blast', target: { x: 15, y: 14 } },
    { x: 15, y: 14.5 },
    0.05,
  );
  expect(blast.hitOrigins).toEqual([{ x: 15, y: 14 }]);
  expect(stepEncounter(motion, player, 0).hitOrigins).toEqual([]);
});

it('keeps phase boundaries stable across frame sizes without extending a final movement step', () => {
  const start: EncounterMotion = {
    ...newEncounterMotion({ x: 15, y: 13 }),
    phase: 'lineWarning',
    remaining: 0.333,
    direction: { x: 0, y: 1 },
  };
  const player = { x: 17, y: 15 };
  const combined = stepEncounter(start, player, 0.7);
  let split = start;
  for (let i = 0; i < 70; i++)
    split = stepEncounter(split, player, 0.01).motion;
  expect(split.phase).toBe(combined.motion.phase);
  expect(split.x).toBeCloseTo(combined.motion.x, 8);
  expect(split.y).toBeCloseTo(combined.motion.y, 8);
  expect(split.remaining).toBeCloseTo(combined.motion.remaining, 8);
  const finalStep = stepEncounter(
    { ...start, phase: 'line', remaining: 0.001 },
    player,
    0.1,
  );
  expect(finalStep.motion.y - start.y).toBeCloseTo(
    encounterCombatProfile().lineSpeed * 0.001,
  );
  expect(finalStep.motion.phase).toBe('recover');
  expect(
    stepEncounter({ ...start, phase: 'line', remaining: 0 }, start, 0.01).hits,
  ).toBe(0);
  expect(
    stepEncounter(
      { ...start, phase: 'blast', remaining: 0, target: start },
      start,
      0.01,
    ).hits,
  ).toBe(0);
  expect(stepEncounter(start, player, 1e6)).toEqual(
    stepEncounter(start, player, 1),
  );
});

it('makes the Grid discharge centered on the sentinel so melee players must retreat', () => {
  const start = newEncounterMotion({ x: 15, y: 13 });
  const nearby = { x: 15, y: 13.7 };
  const warning = stepEncounter(
    start,
    nearby,
    0.05,
    false,
    'grid-sentinel',
  ).motion;
  expect(warning.phase).toBe('blastWarning');
  expect(warning.target).toEqual({ x: 15, y: 13 });
  const resolve = (player: { x: number; y: number }) => {
    let motion = warning,
      hits = 0;
    for (let i = 0; i < 15; i++) {
      const next = stepEncounter(motion, player, 0.1, false, 'grid-sentinel');
      motion = next.motion;
      hits += next.hits;
    }
    return hits;
  };
  expect(resolve(nearby)).toBe(1);
  expect(resolve({ x: 15, y: 15 })).toBe(0);
});

it('locks Relay prediction at warning start and rewards changing the movement direction', () => {
  const start = { ...newEncounterMotion({ x: 15, y: 13 }), cycle: 2 };
  const warning = stepEncounter(
    start,
    { x: 15, y: 15 },
    0.05,
    false,
    'relay-warden',
    { x: 2, y: 0 },
  ).motion;
  expect(warning.target).toEqual({ x: 16.3, y: 15 });
  const turned = stepEncounter(
    warning,
    { x: 14.9, y: 15 },
    0.05,
    false,
    'relay-warden',
    { x: -2, y: 0 },
  );
  expect(turned.motion.target).toEqual(warning.target);
  const resolve = (direction: number) => {
    let motion = warning,
      hits = 0;
    for (let i = 1; i <= 13; i++) {
      const next = stepEncounter(
        motion,
        { x: 15 + direction * i * 0.2, y: 15 },
        0.1,
        false,
        'relay-warden',
        { x: direction * 2, y: 0 },
      );
      motion = next.motion;
      hits += next.hits;
    }
    return hits;
  };
  expect(resolve(1)).toBe(1);
  expect(resolve(-1)).toBe(0);
  const corner = stepEncounter(
    { ...start, x: 18, y: 18 },
    { x: 19.5, y: 19.5 },
    0.05,
    false,
    'relay-warden',
    { x: 2, y: 2 },
  ).motion;
  expect(corner.target).toEqual({ x: 20, y: 20 });
});

it('gives the increasingly wounded Veyr longer punish windows while extending his reach', () => {
  const profiles = ['veyr-first', 'veyr-second', 'veyr-final'].map(
    encounterCombatProfile,
  );
  expect(profiles.map((profile) => profile.recovery)).toEqual([1, 1.2, 1.45]);
  expect(profiles[1].lineRange).toBeGreaterThan(profiles[0].lineRange);
  expect(profiles[2].lineRange).toBeGreaterThan(profiles[1].lineRange);
  expect(
    new Set(profiles.map((profile) => profile.sequence.join(','))).size,
  ).toBe(3);
});

it('arms every profile in the same frame that approach movement reaches its attack range', () => {
  const dt = 1 / 60;
  for (const definition of ENCOUNTERS) {
    const profile = encounterCombatProfile(definition.id);
    for (let cycle = 0; cycle < profile.sequence.length; cycle++) {
      const range =
        profile.sequence[cycle] === 'blast' && profile.blastTarget === 'self'
          ? profile.blastRadius - 0.2
          : profile.engageRange;
      const motion = { ...newEncounterMotion({ x: 10.5, y: 15 }), cycle };
      const player = {
        x: 10.5 + range + (profile.approachSpeed * dt) / 2,
        y: 15,
      };
      const result = stepEncounter(motion, player, dt, false, definition.id);
      expect(
        result.motion.phase.endsWith('Warning'),
        `${definition.id} cycle ${cycle}`,
      ).toBe(true);
      expect(result.hits).toBe(0);
      const warning =
        profile.sequence[cycle] === 'line'
          ? profile.lineWarning
          : profile.blastWarning;
      expect(result.motion.remaining).toBeCloseTo(warning - dt / 2, 7);
    }
  }
});

it('uses a fully warned Grid line after bounded pursuit while preserving close discharge', () => {
  const start = { ...newEncounterMotion({ x: 15, y: 13 }), remaining: 2 };
  const far = { x: 15, y: 16 };
  const warning = stepEncounter(start, far, 0.01, false, 'grid-sentinel');
  expect(warning.motion.phase).toBe('lineWarning');
  expect(warning.motion.remaining).toBeCloseTo(
    encounterCombatProfile('grid-sentinel').lineWarning - 0.01,
  );
  expect(warning.hits).toBe(0);
  const harmless = stepEncounter(
    warning.motion,
    far,
    warning.motion.remaining - 0.01,
    false,
    'grid-sentinel',
  );
  expect(harmless.hits).toBe(0);
  expect(harmless.motion.phase).toBe('lineWarning');
  const close = stepEncounter(
    start,
    { x: 15, y: 14 },
    0.01,
    false,
    'grid-sentinel',
  );
  expect(close.motion.phase).toBe('blastWarning');
  expect(close.motion.target).toEqual({ x: start.x, y: start.y });
});

it('attacks a player circling for sixty seconds inside Ember reach instead of pursuing forever', () => {
  const dt = 1 / 60,
    radius = 3,
    screenSpeed = 110;
  let angle = 0,
    motion = newEncounterMotion({ x: 15, y: 15 });
  let lineWarnings = 0,
    activeFrames = 0;
  for (let frame = 0; frame < 60 * 60; frame++) {
    // Maintain 110 screen pixels/s on a world-space circle, below the normal
    // player movement speed; isometric projection is (40(x-y),20(x+y)).
    const tangent = Math.hypot(
      40 * (-Math.sin(angle) - Math.cos(angle)),
      20 * (-Math.sin(angle) + Math.cos(angle)),
    );
    angle += (screenSpeed * dt) / (radius * tangent);
    const player = {
      x: 15 + radius * Math.cos(angle),
      y: 15 + radius * Math.sin(angle),
    };
    const previous = motion.phase;
    motion = stepEncounter(motion, player, dt, false, 'grid-sentinel').motion;
    if (motion.phase === 'lineWarning' && previous !== 'lineWarning')
      lineWarnings++;
    if (motion.phase === 'line' || motion.phase === 'blast') activeFrames++;
    expect(inEncounterArena(motion)).toBe(true);
  }
  expect(lineWarnings).toBeGreaterThanOrEqual(5);
  expect(activeFrames).toBeGreaterThan(60);
});
