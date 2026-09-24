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
