import type { State } from './model';
import { FIRST_REGIONAL_BOSS } from './campaign';
import { AI_SITES, AUREN_SITE, ageEncounter } from './encounters';
import {
  fixtures,
  grower,
  iso,
  trader,
  villagers,
  WOODLAND_APPROACH,
  WORKS_SITE,
  type Point,
} from './world';

export type MapDestination = {
  id: string;
  label: string;
  point: Point;
  category: 'service' | 'craft' | 'resource' | 'property' | 'campaign';
  status: 'available' | 'locked' | 'complete';
  details: string;
  order: number;
  group?: 'craft-yard' | 'iron-upland';
};

// These mark districts, not required building plots or new interaction sites.
export const HOME_MAP_AREAS = {
  craftYard: { x: 30, y: 15.5 },
  starterWoodland: { x: 7, y: 13 },
  southernBuildingGround: { x: 22, y: 28 },
} as const;

function fixturePoint(id: string): Point {
  const fixture = fixtures.find((candidate) => candidate.id === id)!;
  return { x: fixture.x, y: fixture.y };
}

function destination(
  id: string,
  label: string,
  point: Point,
  category: MapDestination['category'],
  details: string,
  order: number,
  status: MapDestination['status'] = 'available',
  group?: MapDestination['group'],
): MapDestination {
  return {
    id,
    label,
    point: { x: point.x, y: point.y },
    category,
    status,
    details,
    order,
    ...(group ? { group } : {}),
  };
}

/** The local map depicts home only; encounter coordinates belong to other scenes. */
export function localMapDestinations(s: State): MapDestination[] {
  if (s.journey.location !== 'home') return [];
  const regionalComplete = s.campaign.defeatedBosses.includes(
    FIRST_REGIONAL_BOSS.id,
  );
  const encounter = ageEncounter(s.campaign.age);
  const worksComplete =
    !encounter || s.campaign.defeatedBosses.includes(encounter.id);
  const worksLocked = !regionalComplete || !!s.campaign.pendingTransition;
  const result = [
    destination(
      'trader',
      'Toren · Market',
      trader,
      'service',
      s.relations.trust <= 0
        ? 'Trading is paused until you rebuild trading trust. Toren remains here.'
        : 'Buy supplies and equipment; sell gathered goods and carried equipment.',
      10,
      s.relations.trust <= 0 ? 'locked' : 'available',
    ),
    destination(
      'hearth',
      'Village hearth',
      fixturePoint('camp'),
      'service',
      'Sleep safely to restore health, mana and stamina. Rest does not finish construction.',
      20,
    ),
    destination(
      'grower',
      'Mira · Grower',
      grower,
      'service',
      'Ask about growing food. The nearby village cottage belongs to the villagers.',
      30,
    ),
    destination(
      'craft-yard',
      'Craft yard',
      HOME_MAP_AREAS.craftYard,
      'craft',
      'Five stations share the connected yard lanes. Choose a station for its location.',
      40,
    ),
    destination(
      'forge',
      'Forge',
      fixturePoint('forge'),
      'craft',
      'Craft leather equipment and iron weapons and armor at the village forge.',
      41,
      'available',
      'craft-yard',
    ),
    destination(
      'smelter',
      'Smelter',
      fixturePoint('smelter'),
      'craft',
      'Smelt iron ore into ingots.',
      42,
      'available',
      'craft-yard',
    ),
    destination(
      'tanning-rack',
      'Tanning rack',
      fixturePoint('tanning-rack'),
      'craft',
      'Prepare leather sheets and strips from hides.',
      43,
      'available',
      'craft-yard',
    ),
    destination(
      'workbench',
      'Workbench',
      fixturePoint('workbench'),
      'craft',
      'Improve and repair armor and shields.',
      44,
      'available',
      'craft-yard',
    ),
    destination(
      'grindstone',
      'Grindstone',
      fixturePoint('grindstone'),
      'craft',
      'Improve and repair weapons.',
      45,
      'available',
      'craft-yard',
    ),
    destination(
      'starter-woodland',
      'Village woodland',
      HOME_MAP_AREAS.starterWoodland,
      'resource',
      'Timber and stone border the woodland loop beside the village.',
      50,
    ),
    ...fixtures
      .filter((fixture) => fixture.kind === 'iron')
      .map((fixture, i) =>
        destination(
          fixture.id,
          `Iron deposit ${i + 1}`,
          fixture,
          'resource',
          'Mine iron ore, then take it to the smelter and forge in the craft yard.',
          60 + i,
          'available',
          'iron-upland',
        ),
      ),
    destination(
      'southern-building-ground',
      'Southern building ground',
      HOME_MAP_AREAS.southernBuildingGround,
      'property',
      'Suggested open meadow for a cottage or field. Build on any valid clear ground; no land purchase is needed.',
      70,
    ),
    destination(
      'legacy-stone',
      'Legacy stone',
      fixturePoint('ruins'),
      'campaign',
      'Review the campaign and your legacy. Select or freely respec earned mastery perks here.',
      80,
    ),
    destination(
      'woodland-approach',
      'Woodland approach',
      WOODLAND_APPROACH,
      'campaign',
      regionalComplete
        ? 'The woodland anchor is broken. The stamina boon and liberation endure.'
        : 'The Veyr-bound boar waits in the clearing beyond this approach. Prepare before entering.',
      90,
      regionalComplete ? 'complete' : 'available',
    ),
    destination(
      'mountain-works',
      encounter ? `Mountain works · ${encounter.name}` : 'Mountain works',
      WORKS_SITE,
      'campaign',
      !encounter
        ? 'The three age-ending breakthroughs are behind your family. No further age guardian waits here.'
        : worksComplete
          ? 'This age guardian is defeated. Continue the saved life summary to begin the next age.'
          : !regionalComplete
            ? 'The woodland anchor seals this approach. Liberate the woodland before entering the current age guardian’s encounter.'
            : s.campaign.pendingTransition
              ? 'Continue the saved life summary before another age encounter.'
              : `${encounter!.barrier} Enter here to preview the life transition before committing.`,
      100,
      worksComplete ? 'complete' : worksLocked ? 'locked' : 'available',
    ),
  ];

  // Later campaign uses existing sites. Relabel them instead of drawing duplicate
  // markers over the same fixture or revealing those roles before Intelligence.
  if (s.campaign.age === 'intelligence') {
    for (const site of AI_SITES) {
      const id = {
        knowledge: 'legacy-stone',
        power: 'smelter',
        computing: 'workbench',
      }[site.id];
      const marker = result.find((item) => item.id === id)!;
      const complete = s.journey.ai.includes(site.id);
      const locked =
        site.id === 'computing' &&
        (!s.journey.ai.includes('knowledge') ||
          !s.journey.ai.includes('power'));
      marker.label += ` · ${site.name}`;
      marker.point = { x: site.x, y: site.y };
      marker.status = complete ? 'complete' : locked ? 'locked' : 'available';
      marker.details += ` ${
        complete
          ? `${site.name} secured.`
          : locked
            ? 'Secure the campaign archives and power feed before commissioning computing.'
            : site.detail
      }`;
      if (id === 'workbench')
        marker.details +=
          ' This status applies to computing; ordinary armor and shield maintenance remains available.';
      if (id === 'smelter')
        marker.details +=
          ' This status applies to the power feed; ordinary iron smelting remains available.';
    }
  }
  if (s.campaign.finalThreshold || s.journey.restored) {
    const stone = result.find((item) => item.id === 'legacy-stone')!;
    stone.label = 'Legacy stone · Auren';
    stone.point = { ...AUREN_SITE };
    stone.status = s.journey.cityVisited ? 'complete' : 'available';
    stone.details = s.journey.restored
      ? s.journey.cityVisited
        ? 'Veyr remains defeated. Auren’s invitation has been accepted; your freed home and possessions endure.'
        : 'Veyr remains defeated. Auren’s optional invitation waits here; your freed home and possessions endure.'
      : s.journey.ascended
        ? 'Return here to enter the first rift once all recorded amends are complete.'
        : 'Meet Auren here after the AI breakthrough. Complete any recorded amends before ascending.';
  }
  return result;
}

/** A location for the current home objective, never a replacement for its rules. */
export function journeyMapDestination(s: State): MapDestination | null {
  if (
    s.dead ||
    s.player.hp <= 0 ||
    s.journey.summary ||
    s.journey.location !== 'home'
  )
    return null;
  const destinations = localMapDestinations(s);
  const find = (id: string) =>
    destinations.find((item) => item.id === id) ?? null;
  if (s.journey.restored)
    return s.journey.cityVisited ? null : find('legacy-stone');
  if (s.journey.victory) return null;
  if (s.journey.ascended || s.campaign.finalThreshold) {
    if (s.journey.aurenMet) {
      const obligation = s.journey.obligations.find((item) => !item.resolved);
      const person =
        obligation && villagers.find((item) => item.name === obligation.victim);
      if (person) return find(person.id);
    }
    return find('legacy-stone');
  }
  if (s.campaign.age === 'intelligence') {
    if (!s.journey.ai.includes('knowledge')) return find('legacy-stone');
    if (!s.journey.ai.includes('power')) return find('smelter');
    return !s.journey.ai.includes('computing') ? find('workbench') : null;
  }
  return !s.campaign.defeatedBosses.includes(FIRST_REGIONAL_BOSS.id)
    ? find('woodland-approach')
    : (destinations.find(
        (item) => item.id === 'mountain-works' && item.status === 'available',
      ) ?? null);
}

const SCREEN_DIRECTIONS = [
  { arrow: '→', name: 'right' },
  { arrow: '↘', name: 'lower right' },
  { arrow: '↓', name: 'down' },
  { arrow: '↙', name: 'lower left' },
  { arrow: '←', name: 'left' },
  { arrow: '↖', name: 'upper left' },
  { arrow: '↑', name: 'up' },
  { arrow: '↗', name: 'upper right' },
] as const;

/** Arrows follow the isometric screen, not world-cardinal compass directions. */
export function screenDirection(
  from: Point,
  to: Point,
): { arrow: string; name: string } {
  const delta = iso(to.x - from.x, to.y - from.y);
  if (Math.hypot(delta.x, delta.y) < 1) return { arrow: '•', name: 'here' };
  const octant =
    (Math.round(Math.atan2(delta.y, delta.x) / (Math.PI / 4)) + 8) % 8;
  return { ...SCREEN_DIRECTIONS[octant] };
}
