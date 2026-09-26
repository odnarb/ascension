import { describe, expect, it } from 'vitest';
import { newGame, type State } from '../../src/model';
import { FIRST_REGIONAL_BOSS, CAMPAIGN_AGES } from '../../src/campaign';
import { AI_SITES, AUREN_SITE, ageEncounter } from '../../src/encounters';
import {
  fixtures,
  trader,
  grower,
  WORKS_SITE,
  WOODLAND_APPROACH,
  boarHome,
  distance,
  reservedCampaignSite,
  staticPlacementBlocked,
  water,
  uniso,
} from '../../src/world';
import {
  HOME_MAP_AREAS,
  localMapDestinations,
  journeyMapDestination,
  screenDirection,
} from '../../src/world-guide';

function liberateWoodland(s: State) {
  s.campaign.defeatedBosses.push(FIRST_REGIONAL_BOSS.id);
  s.campaign.liberatedRegions.push(FIRST_REGIONAL_BOSS.regionId);
  s.campaign.regionalBoss.hp = 0;
  s.campaign.veyrWeakening++;
}

describe('home map guide (unit; pure functions, no network)', () => {
  it('uses actual service, crafting, ore and campaign coordinates with stable unique markers', () => {
    const destinations = localMapDestinations(newGame());
    const points = Object.fromEntries(destinations.map((d) => [d.id, d.point]));
    expect(points.trader).toEqual(trader);
    expect(points.grower).toEqual(grower);
    expect(points['woodland-approach']).toEqual(WOODLAND_APPROACH);
    expect(points['mountain-works']).toEqual(WORKS_SITE);
    for (const [markerId, fixtureId] of [
      ['hearth', 'camp'],
      ['legacy-stone', 'ruins'],
      ['forge', 'forge'],
      ['smelter', 'smelter'],
      ['tanning-rack', 'tanning-rack'],
      ['workbench', 'workbench'],
      ['grindstone', 'grindstone'],
    ]) {
      const fixture = fixtures.find((item) => item.id === fixtureId)!;
      expect(points[markerId]).toEqual({ x: fixture.x, y: fixture.y });
    }
    const iron = fixtures.filter((f) => f.kind === 'iron');
    expect(iron).toHaveLength(3);
    for (const ore of iron) {
      const marker = destinations.find((d) => d.id === ore.id)!;
      expect(marker.point).toEqual({ x: ore.x, y: ore.y });
      expect(marker.label).toContain('Iron');
      expect(marker.group).toBe('iron-upland');
    }
    expect(new Set(destinations.map((d) => d.id)).size).toBe(
      destinations.length,
    );
    expect(destinations.every((d) => !water(d.point.x, d.point.y))).toBe(true);
    expect(destinations.map((d) => d.order)).toEqual(
      destinations.map((d) => d.order).sort((a, b) => a - b),
    );
  });

  it('suggests clear meadow without making it a required parcel, owner claim or land purchase', () => {
    const marker = localMapDestinations(newGame()).find(
      (d) => d.category === 'property',
    )!;
    expect(marker.point).toEqual(HOME_MAP_AREAS.southernBuildingGround);
    expect(staticPlacementBlocked(marker.point.x, marker.point.y, [])).toBe(
      false,
    );
    expect(reservedCampaignSite(marker.point.x, marker.point.y)).toBe(false);
    expect(distance(marker.point, boarHome)).toBeGreaterThan(10);
    expect(marker.details).toContain('any valid clear ground');
    expect(marker.details).toContain('no land purchase');
    expect(
      localMapDestinations(newGame()).find((d) => d.id === 'grower')?.details,
    ).toContain('belongs to the villagers');
  });

  it('keeps source coordinates and save data immutable even if a caller changes returned marker objects', () => {
    const s = newGame(),
      before = structuredClone(s);
    const a = localMapDestinations(s);
    a.find((d) => d.id === 'trader')!.point.x = -100;
    a.find((d) => d.id === 'craft-yard')!.point.y = -100;
    expect(
      localMapDestinations(s).find((d) => d.id === 'trader')!.point.x,
    ).toBe(trader.x);
    expect(
      localMapDestinations(s).find((d) => d.id === 'craft-yard')!.point.y,
    ).toBe(HOME_MAP_AREAS.craftYard.y);
    journeyMapDestination(s);
    expect(s).toEqual(before);
  });

  it('gates the works behind woodland victory and points each of the first three ages at its actual guardian', () => {
    const s = newGame();
    expect(journeyMapDestination(s)?.id).toBe('woodland-approach');
    expect(
      localMapDestinations(s).find((d) => d.id === 'mountain-works')?.status,
    ).toBe('locked');
    liberateWoodland(s);
    for (const age of CAMPAIGN_AGES.slice(0, 3)) {
      s.campaign.age = age;
      const destination = journeyMapDestination(s)!;
      expect(destination.id).toBe('mountain-works');
      expect(destination.status).toBe('available');
      expect(destination.label).toContain(ageEncounter(age)!.name);
      expect(destination.point).toEqual(WORKS_SITE);
    }
    expect(
      localMapDestinations(s).find((d) => d.id === 'woodland-approach')?.status,
    ).toBe('complete');
  });

  it('does not advertise future AI roles or Auren during the first three ages', () => {
    const s = newGame();
    for (const age of CAMPAIGN_AGES.slice(0, 3)) {
      s.campaign.age = age;
      const copy = localMapDestinations(s)
        .map((d) => d.label + d.details)
        .join(' ');
      expect(copy).not.toMatch(
        /Auren|Campaign archives|Power feed|Computing installation|first rift/i,
      );
    }
  });

  it('uses actual AI installation sites and respects computing prerequisites without duplicate point markers', () => {
    const s = newGame();
    liberateWoodland(s);
    s.campaign.age = 'intelligence';
    const ids = {
      knowledge: 'legacy-stone',
      power: 'smelter',
      computing: 'workbench',
    };
    for (const site of AI_SITES) {
      const matches = localMapDestinations(s).filter(
        (d) => d.point.x === site.x && d.point.y === site.y,
      );
      expect(matches).toHaveLength(1);
      expect(matches[0].id).toBe(ids[site.id]);
      expect(matches[0].label).toContain(site.name);
    }
    expect(journeyMapDestination(s)?.point).toEqual(AUREN_SITE);
    expect(
      localMapDestinations(s).find((d) => d.id === 'workbench')?.status,
    ).toBe('locked');
    // Power can legitimately be secured first; the guide still finds the missing archive.
    s.journey.ai.push('power');
    expect(journeyMapDestination(s)?.id).toBe('legacy-stone');
    s.journey.ai.push('knowledge');
    expect(journeyMapDestination(s)?.id).toBe('workbench');
    expect(journeyMapDestination(s)?.status).toBe('available');
    expect(
      localMapDestinations(s).find((d) => d.id === 'mountain-works')?.status,
    ).toBe('complete');
    s.journey.ai.push('computing');
    s.campaign.finalThreshold = true;
    expect(journeyMapDestination(s)?.id).toBe('legacy-stone');
    expect(journeyMapDestination(s)?.label).toContain('Auren');
  });

  it('guides recorded amends to the affected person after meeting Auren, then returns to the stone', () => {
    const s = newGame();
    s.campaign.age = 'intelligence';
    s.campaign.finalThreshold = true;
    s.journey.ai = ['knowledge', 'power', 'computing'];
    s.journey.obligations.push({
      id: 'harm-1',
      victim: 'Toren',
      generation: 1,
      incidents: 1,
      herbs: 0,
      service: 0,
      resolved: false,
    });
    expect(journeyMapDestination(s)?.id).toBe('legacy-stone');
    s.journey.aurenMet = true;
    expect(journeyMapDestination(s)?.point).toEqual(trader);
    s.journey.obligations[0].resolved = true;
    expect(journeyMapDestination(s)?.id).toBe('legacy-stone');
    s.journey.ascended = true;
    expect(journeyMapDestination(s)?.details).toContain('first rift');
  });

  it('marks defeated targets as complete after restoration and never sends a winner back to fight', () => {
    const s = newGame();
    liberateWoodland(s);
    s.campaign.age = 'intelligence';
    s.campaign.finalThreshold = true;
    s.journey.ai = ['knowledge', 'power', 'computing'];
    s.journey.victory = s.journey.restored = s.journey.ascended = true;
    expect(journeyMapDestination(s)?.id).toBe('legacy-stone');
    expect(journeyMapDestination(s)?.details).toContain('optional invitation');
    for (const id of ['woodland-approach', 'mountain-works'])
      expect(localMapDestinations(s).find((d) => d.id === id)?.status).toBe(
        'complete',
      );
    s.journey.cityVisited = true;
    expect(journeyMapDestination(s)).toBeNull();
    expect(
      localMapDestinations(s).find((d) => d.id === 'legacy-stone')?.status,
    ).toBe('complete');
  });

  it('never projects arena or refuge positions onto the home map or offers a travel objective while dead or in a life summary', () => {
    const s = newGame();
    for (const location of ['arena', 'refuge'] as const) {
      s.journey.location = location;
      expect(localMapDestinations(s)).toEqual([]);
      expect(journeyMapDestination(s)).toBeNull();
    }
    s.journey.location = 'home';
    s.dead = true;
    expect(journeyMapDestination(s)).toBeNull();
    s.dead = false;
    s.player.hp = 0;
    expect(journeyMapDestination(s)).toBeNull();
    s.player.hp = 100;
    s.journey.summary = {} as NonNullable<State['journey']['summary']>;
    expect(journeyMapDestination(s)).toBeNull();
  });

  it('keeps Toren findable with an honest trading lock after harm', () => {
    const s = newGame();
    s.relations.trust = 0;
    const marker = localMapDestinations(s).find((d) => d.id === 'trader')!;
    expect(marker.status).toBe('locked');
    expect(marker.details).toContain('trading trust');
    expect(marker.point).toEqual(trader);
  });

  it.each([
    [100, 0, '→', 'right'],
    [100, 100, '↘', 'lower right'],
    [0, 100, '↓', 'down'],
    [-100, 100, '↙', 'lower left'],
    [-100, 0, '←', 'left'],
    [-100, -100, '↖', 'upper left'],
    [0, -100, '↑', 'up'],
    [100, -100, '↗', 'upper right'],
  ] as const)(
    'converts screen delta %i,%i to %s %s without claiming world cardinal directions',
    (x, y, arrow, name) => {
      const from = { x: 20, y: 18 },
        delta = uniso(x, y);
      expect(
        screenDirection(from, { x: from.x + delta.x, y: from.y + delta.y }),
      ).toEqual({ arrow, name });
    },
  );

  it('indicates arrival instead of inventing a direction at the destination', () => {
    expect(screenDirection(trader, trader)).toEqual({
      arrow: '•',
      name: 'here',
    });
  });
});
