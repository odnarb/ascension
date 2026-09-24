import type { CampaignAge } from './campaign';
import { fixtures } from './world';
export { WORKS_SITE } from './world';

const site = (id: string) => {
  const f = fixtures.find((fixture) => fixture.id === id)!;
  return { x: f.x, y: f.y };
};

export const ARENA = {
  min: 10,
  max: 20,
  spawn: { x: 15, y: 18 },
  boss: { x: 15, y: 12.5 },
};
export const inEncounterArena = (p: { x: number; y: number }) =>
  p.x >= ARENA.min && p.x <= ARENA.max && p.y >= ARENA.min && p.y <= ARENA.max;

export type EncounterCombatProfile = {
  sequence: readonly ('line' | 'blast')[];
  approachSpeed: number;
  engageRange: number;
  lineRange: number;
  lineSpeed: number;
  lineRadius: number;
  blastRadius: number;
  blastTarget: 'player' | 'self' | 'lead';
  predictionSeconds: number;
  lineWarning: number;
  blastWarning: number;
  recovery: number;
};
// Provisional mechanical identities, using the existing two attack families.
// Enrage shortens a windup by 15%, never below .85s; recovery remains readable.
export const ENCOUNTER_COMBAT_PROFILES: Readonly<
  Record<string, EncounterCombatProfile>
> = {
  'intake-guardian': {
    sequence: ['line', 'blast'],
    approachSpeed: 1.2,
    engageRange: 3.2,
    lineRange: 4.2,
    lineSpeed: 3.8,
    lineRadius: 0.6,
    blastRadius: 1.4,
    blastTarget: 'player',
    predictionSeconds: 0,
    lineWarning: 1.15,
    blastWarning: 1.15,
    recovery: 1.4,
  },
  'grid-sentinel': {
    sequence: ['blast', 'line', 'blast'],
    approachSpeed: 1.25,
    engageRange: 4,
    lineRange: 3.6,
    lineSpeed: 4.2,
    lineRadius: 0.6,
    blastRadius: 1.7,
    blastTarget: 'self',
    predictionSeconds: 0,
    lineWarning: 1.05,
    blastWarning: 1.25,
    recovery: 1.25,
  },
  'relay-warden': {
    sequence: ['line', 'line', 'blast'],
    approachSpeed: 1.6,
    engageRange: 4,
    lineRange: 4.6,
    lineSpeed: 5,
    lineRadius: 0.55,
    blastRadius: 1.45,
    blastTarget: 'lead',
    predictionSeconds: 0.65,
    lineWarning: 1,
    blastWarning: 1.15,
    recovery: 0.95,
  },
  'veyr-first': {
    sequence: ['line', 'blast'],
    approachSpeed: 1.45,
    engageRange: 4.2,
    lineRange: 4.5,
    lineSpeed: 4.6,
    lineRadius: 0.65,
    blastRadius: 1.7,
    blastTarget: 'player',
    predictionSeconds: 0,
    lineWarning: 1.05,
    blastWarning: 1.2,
    recovery: 1,
  },
  'veyr-second': {
    sequence: ['blast', 'line', 'line'],
    approachSpeed: 1.55,
    engageRange: 4.5,
    lineRange: 5,
    lineSpeed: 4.8,
    lineRadius: 0.65,
    blastRadius: 1.8,
    blastTarget: 'player',
    predictionSeconds: 0,
    lineWarning: 1,
    blastWarning: 1.25,
    recovery: 1.2,
  },
  'veyr-final': {
    sequence: ['line', 'blast', 'blast', 'line'],
    approachSpeed: 1.65,
    engageRange: 4.8,
    lineRange: 5.2,
    lineSpeed: 5.2,
    lineRadius: 0.7,
    blastRadius: 1.9,
    blastTarget: 'player',
    predictionSeconds: 0,
    lineWarning: 1,
    blastWarning: 1.3,
    recovery: 1.45,
  },
};
export const encounterCombatProfile = (id = 'intake-guardian') =>
  ENCOUNTER_COMBAT_PROFILES[id] ?? ENCOUNTER_COMBAT_PROFILES['intake-guardian'];

export type EncounterDefinition = {
  id: string;
  name: string;
  age: CampaignAge;
  hp: number;
  damage: number;
  role: 'age-ending' | 'pursuit';
  refuge?: number;
  barrier: string;
  breakthrough: string;
};
// Provisional POC names/tuning; docs/campaign-poc.md records their origin.
export const ENCOUNTERS: readonly EncounterDefinition[] = [
  {
    id: 'intake-guardian',
    name: 'Intake guardian',
    age: 'foundations',
    hp: 220,
    damage: 18,
    role: 'age-ending',
    barrier: 'Corruption seals the water intake and mountain workshops.',
    breakthrough: 'Water-powered workshops bring Mechanization to your home.',
  },
  {
    id: 'grid-sentinel',
    name: 'Grid sentinel',
    age: 'mechanization',
    hp: 260,
    damage: 20,
    role: 'age-ending',
    barrier:
      'An anchor disrupts the transmission grid before it can be commissioned.',
    breakthrough: 'A reliable grid opens the age of Electrification.',
  },
  {
    id: 'relay-warden',
    name: 'Relay warden',
    age: 'electrification',
    hp: 300,
    damage: 22,
    role: 'age-ending',
    barrier:
      'The knowledge relay is sealed away from the computing installation.',
    breakthrough:
      'Linked knowledge and computation begin the age of Intelligence.',
  },
  {
    id: 'veyr-first',
    name: 'Veyr · the first refuge',
    age: 'intelligence',
    hp: 260,
    damage: 24,
    role: 'pursuit',
    refuge: 1,
    barrier: 'His distributed shadow has become a body you can wound.',
    breakthrough:
      'A fracture remains. Veyr consumes the entry route as he retreats.',
  },
  {
    id: 'veyr-second',
    name: 'Veyr · the narrowing refuge',
    age: 'intelligence',
    hp: 300,
    damage: 28,
    role: 'pursuit',
    refuge: 3,
    barrier: 'The fracture remains. His lost escape route cannot return.',
    breakthrough: 'A second wound drives him into his final refuge.',
  },
  {
    id: 'veyr-final',
    name: 'Veyr · the last refuge',
    age: 'intelligence',
    hp: 360,
    damage: 32,
    role: 'pursuit',
    refuge: 4,
    barrier: 'There is nowhere left to retreat. End his hold on your world.',
    breakthrough: 'Veyr falls. His hold on your world is permanently broken.',
  },
];
export const encounterDefinition = (id: string) =>
  ENCOUNTERS.find((e) => e.id === id);
export const ageEncounter = (age: CampaignAge) =>
  ENCOUNTERS.find((e) => e.role === 'age-ending' && e.age === age);
export const AI_SITES = [
  {
    id: 'knowledge',
    name: 'Campaign archives',
    ...site('ruins'),
    detail: 'Secure the discoveries your family preserved across the ages.',
  },
  {
    id: 'power',
    name: 'Power feed',
    ...site('smelter'),
    detail: 'Connect the liberated grid to the computing installation.',
  },
  {
    id: 'computing',
    name: 'Computing installation',
    ...site('workbench'),
    detail: 'Commission the machine that can combine the recovered knowledge.',
  },
] as const;
export const AUREN_SITE = site('ruins');
export const REFUGE_SITES = {
  escape: { x: 18, y: 13 },
  forward: { x: 12, y: 12 },
  portal: { x: 15, y: 11 },
};
