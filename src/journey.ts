import type { State } from './model';
import { awardPractice } from './experience';
import { SPELLS } from './spells';
import {
  CAMPAIGN_AGES,
  FIRST_REGIONAL_BOSS,
  resolveBossVictory,
} from './campaign';
import {
  ARENA,
  AI_SITES,
  AUREN_SITE,
  WORKS_SITE,
  REFUGE_SITES,
  encounterDefinition,
  ageEncounter,
  inEncounterArena,
} from './encounters';
import {
  preservationPlan,
  preserveLife,
  type TransitionPlan,
  type LifeRecord,
} from './continuity';
import { distance, villagers, MAP_WIDTH, MAP_HEIGHT, SPAWN } from './world';
import { terrainReach } from './home-terrain';

export type Obligation = {
  id: string;
  victim: string;
  generation: number;
  incidents: number;
  herbs: number;
  service: number;
  resolved: boolean;
};
export type Journey = {
  calendarSeconds: number;
  ageDays: number;
  location: 'home' | 'arena' | 'refuge';
  home: { x: number; y: number };
  encounter: null | { id: string; hp: number; x: number; y: number };
  plan: TransitionPlan | null;
  summary: LifeRecord | null;
  lives: LifeRecord[];
  communityReputation: number;
  ai: string[];
  aurenMet: boolean;
  ascended: boolean;
  obligations: Obligation[];
  refuge: number;
  entryDestroyed: boolean;
  escapeDestroyed: boolean;
  forwardOpen: boolean;
  wounds: string[];
  victory: boolean;
  restored: boolean;
  cityVisited: boolean;
  departure: null | { day: number; calendarSeconds: number; clock: number };
};
export const newJourney = (reputation = 15): Journey => ({
  calendarSeconds: 0,
  ageDays: 0,
  location: 'home',
  home: { ...SPAWN },
  encounter: null,
  plan: null,
  summary: null,
  lives: [],
  communityReputation: reputation,
  ai: [],
  aurenMet: false,
  ascended: false,
  obligations: [],
  refuge: 0,
  entryDestroyed: false,
  escapeDestroyed: false,
  forwardOpen: false,
  wounds: [],
  victory: false,
  restored: false,
  cityVisited: false,
  departure: null,
});
export type JourneyAction =
  | { type: 'enterEncounter'; id: string }
  | {
      type: 'damageEncounter';
      amount: number;
      magic?: boolean;
      spell?: import('./player-combat').SpellId;
    }
  | { type: 'leaveEncounter' }
  | { type: 'continueLineage'; name?: string }
  | { type: 'secureAi'; id: string }
  | { type: 'meetAuren' }
  | { type: 'ascend' }
  | { type: 'enterPursuit' }
  | { type: 'rift'; target: 'escape' | 'forward' | 'next' | 'restore' }
  | { type: 'visitCity' }
  | { type: 'supplyAmends'; id: string }
  | { type: 'workAmends'; id: string; seconds: number }
  | { type: 'repairBuilding'; id: string };

export const journeyDamageBonus = (s: State) =>
  CAMPAIGN_AGES.indexOf(s.campaign.age) * 4 + (s.journey.ascended ? 12 : 0);
export const outstandingHarms = (s: State) =>
  s.journey.obligations.filter((o) => !o.resolved);
export function progressMarkers(s: State) {
  const j = s.journey;
  return [
    ...s.campaign.defeatedBosses,
    ...CAMPAIGN_AGES.slice(0, CAMPAIGN_AGES.indexOf(s.campaign.age)).map(
      (age) => 'passed-' + age,
    ),
    ...j.ai.map((id) => 'ai-' + id),
    ...j.obligations.filter((o) => o.resolved).map((o) => o.id),
    ...(j.aurenMet ? ['auren'] : []),
    ...(j.ascended ? ['ascended'] : []),
    ...(j.escapeDestroyed ? ['escape-destroyed'] : []),
    ...(j.forwardOpen ? ['forward-open'] : []),
    ...(j.restored ? ['restored'] : []),
    ...(j.cityVisited ? ['city'] : []),
    ...Array.from({ length: j.refuge }, (_, i) => 'refuge-' + (i + 1)),
  ];
}
export function recordHarm(s: State, name: string) {
  if (!villagers.some((v) => v.name === name)) return;
  let obligation = s.journey.obligations.find(
    (o) => o.victim === name && !o.resolved,
  );
  if (!obligation) {
    obligation = {
      id: 'harm-' + (s.journey.obligations.length + 1),
      victim: name,
      generation: s.generation,
      incidents: 0,
      herbs: 0,
      service: 0,
      resolved: false,
    };
    s.journey.obligations.push(obligation);
  }
  obligation.incidents++;
}

export function advanceCalendar(s: State, simulationSeconds: number) {
  if (s.journey.location === 'refuge' || s.journey.summary || s.dead) return;
  s.journey.calendarSeconds += simulationSeconds * 20;
  const days = Math.floor(s.journey.calendarSeconds / 86400);
  s.journey.calendarSeconds %= 86400;
  s.day += days;
  s.journey.ageDays += days;
  while (s.journey.ageDays >= 365) {
    s.journey.ageDays -= 365;
    s.age = Math.min(100, s.age + 1);
    for (const child of s.children) {
      child.age++;
      if (child.age >= 100) child.alive = false;
    }
  }
  if (s.age >= 100 && !s.journey.ascended) {
    s.dead = true;
    s.deathReason =
      'This life ended before its breakthrough. Reload to continue; history has not advanced.';
  }
}

function beginRefuge(s: State, refuge: number) {
  const j = s.journey;
  j.refuge = refuge;
  j.location = 'refuge';
  Object.assign(s.player, ARENA.spawn);
  const id = (
    { 1: 'veyr-first', 3: 'veyr-second', 4: 'veyr-final' } as Record<
      number,
      string
    >
  )[refuge];
  const def = id && encounterDefinition(id);
  j.encounter = def ? { id: def.id, hp: def.hp, ...ARENA.boss } : null;
}

/** Mutates only the reducer's private copy; callers discard it on rejection. */
export function journeyAction(
  s: State,
  a: JourneyAction,
): { ok: boolean; message: string; refill?: boolean } {
  const j = s.journey;
  const fail = (message: string) => ({ ok: false, message });
  const ok = (message: string, refill = false) => ({
    ok: true,
    message,
    refill,
  });
  if (j.summary && a.type !== 'continueLineage')
    return fail('Continue the saved life summary before resuming the world.');
  switch (a.type) {
    case 'enterEncounter': {
      const def = encounterDefinition(a.id);
      if (
        !def ||
        def.role !== 'age-ending' ||
        def.age !== s.campaign.age ||
        j.location !== 'home' ||
        j.encounter ||
        s.campaign.pendingTransition ||
        s.campaign.defeatedBosses.includes(a.id)
      )
        return fail('That encounter is not available.');
      if (!s.campaign.defeatedBosses.includes(FIRST_REGIONAL_BOSS.id))
        return fail('Liberate the woodland approach first.');
      if (distance(s.player, WORKS_SITE) >= 1.9)
        return fail(
          'Enter from the mountain works approach south of the woodland.',
        );
      const plan = preservationPlan(s);
      if (!plan) return fail('This age has no descendant transition.');
      j.plan = plan;
      j.home = { x: s.player.x, y: s.player.y };
      j.location = 'arena';
      j.encounter = { id: a.id, hp: def.hp, ...ARENA.boss };
      Object.assign(s.player, ARENA.spawn);
      return ok(`Face the ${def.name}. Victory concludes this incarnation.`);
    }
    case 'leaveEncounter':
      if (j.location !== 'arena')
        return fail(
          'The finite pursuit continues through its remaining routes.',
        );
      j.location = 'home';
      j.encounter = null;
      j.plan = null;
      Object.assign(s.player, j.home);
      return ok('You withdraw to prepare. The guardian remains.');
    case 'damageEncounter': {
      const fight = j.encounter;
      if (
        !fight ||
        !Number.isFinite(a.amount) ||
        a.amount <= 0 ||
        !inEncounterArena(s.player) ||
        distance(s.player, fight) > SPELLS[a.spell ?? 'ember'].range
      )
        return fail('The encounter target is out of reach.');
      const def = encounterDefinition(fight.id)!;
      if (s.campaign.defeatedBosses.includes(def.id))
        return fail('This victory is already recorded.');
      fight.hp = Math.max(0, fight.hp - a.amount);
      if (fight.hp > 0) return ok('');
      if (def.role === 'age-ending') {
        if (
          !j.plan ||
          j.plan.from !== s.campaign.age ||
          s.inventory.coin < j.plan.spent
        )
          return fail(
            'The preservation plan is unavailable. Reload the encounter checkpoint.',
          );
        const victory = resolveBossVictory(s.campaign, {
          id: def.id,
          age: def.age,
          role: 'age-ending',
        });
        if (!victory.ok) return fail('This breakthrough has already resolved.');
        s.campaign = victory.campaign;
        j.summary = preserveLife(s, j.plan);
        j.lives.push(structuredClone(j.summary));
        j.plan = null;
        j.communityReputation = Math.max(
          -100,
          Math.min(100, (j.communityReputation + s.relations.trust) / 2),
        );
        j.location = 'home';
        Object.assign(s.player, j.home);
      } else {
        s.campaign.defeatedBosses.push(def.id);
        s.campaign.veyrWeakening++;
        j.wounds.push(def.id);
        if (j.refuge === 1) j.entryDestroyed = true;
        if (j.refuge === 4) j.victory = true;
      }
      j.encounter = null;
      awardPractice(s, 'combat', 20);
      return ok(def.breakthrough);
    }
    case 'continueLineage': {
      const summary = j.summary;
      if (
        !summary ||
        !s.campaign.pendingTransition ||
        s.campaign.pendingTransition.to !== summary.to
      )
        return fail('There is no unfinished life summary.');
      const name = a.name?.trim() || summary.successor;
      if (name.length > 24)
        return fail('Choose a name of up to 24 characters.');
      s.history.push(
        `${s.name} secured ${summary.to}; the family carried its learning and possessions forward.`,
      );
      s.name = name;
      s.age = 20;
      s.generation = summary.generation;
      s.day += summary.years * 365;
      j.ageDays = 0;
      s.campaign.age = summary.to;
      s.campaign.pendingTransition = null;
      s.spouse = null;
      s.children = [];
      s.relations = {
        affection: 10,
        trust: Math.max(15, j.communityReputation),
        respect: 5,
        fear: 0,
      };
      j.summary = null;
      return ok(
        `The same soul continues as ${name}. Your family's work endures.`,
        true,
      );
    }
    case 'secureAi': {
      const site = AI_SITES.find((site) => site.id === a.id);
      if (
        !site ||
        j.location !== 'home' ||
        s.campaign.age !== 'intelligence' ||
        s.campaign.pendingTransition ||
        j.ai.includes(a.id)
      )
        return fail('That installation is not available.');
      if (distance(s.player, site) >= 2)
        return fail('Move closer to the marked installation.');
      if (
        a.id === 'computing' &&
        (!j.ai.includes('knowledge') || !j.ai.includes('power'))
      )
        return fail(
          'Secure the archives and power feed before commissioning computing.',
        );
      j.ai.push(a.id);
      if (j.ai.length === 3) {
        const result = resolveBossVictory(s.campaign, {
          id: 'ai-breakthrough',
          role: 'final-technology',
          age: 'intelligence',
        });
        if (!result.ok) return fail('The breakthrough cannot resolve twice.');
        s.campaign = result.campaign;
        return ok(
          'You are the first to use the breakthrough. Auren appears at the legacy stone. No new incarnation begins.',
          true,
        );
      }
      return ok(site.name + ' secured.');
    }
    case 'meetAuren':
      if (
        !s.campaign.finalThreshold ||
        j.location !== 'home' ||
        distance(s.player, AUREN_SITE) >= 2
      )
        return fail(
          'Meet Auren at the legacy stone after the AI breakthrough.',
        );
      j.aurenMet = true;
      return ok(
        outstandingHarms(s).length
          ? 'Auren names the injuries still borne by others. Complete the visible amends before ascending.'
          : 'Auren recognizes your responsibility. You may ascend; no invented debt stands in your way.',
      );
    case 'ascend':
      if (
        !j.aurenMet ||
        !s.campaign.finalThreshold ||
        j.ascended ||
        j.location !== 'home' ||
        distance(s.player, AUREN_SITE) >= 2
      )
        return fail('Speak with Auren at the legacy stone first.');
      if (outstandingHarms(s).length)
        return fail(
          'Meaningful amends remain. See the obligations in your campaign journal.',
        );
      j.ascended = true;
      return ok(
        'You ascend. Flight, extraordinary speed and passage through matter are yours. Veyr can still wound you.',
        true,
      );
    case 'enterPursuit':
      if (
        !j.ascended ||
        j.refuge !== 0 ||
        j.location !== 'home' ||
        outstandingHarms(s).length ||
        distance(s.player, AUREN_SITE) >= 2
      )
        return fail(
          'The first rift opens only to the ascended, after responsibility is met.',
        );
      j.home = { x: s.player.x, y: s.player.y };
      j.departure = {
        day: s.day,
        calendarSeconds: j.calendarSeconds,
        clock: s.clock,
      };
      beginRefuge(s, 1);
      return ok(
        'You cross into the first severed refuge. Home waits moments behind you.',
        true,
      );
    case 'rift': {
      if (!j.ascended || j.location !== 'refuge' || j.encounter)
        return fail('Resolve the current confrontation first.');
      if (a.target === 'escape') {
        if (
          j.refuge !== 2 ||
          j.escapeDestroyed ||
          distance(s.player, REFUGE_SITES.escape) >= 1.8
        )
          return fail('Approach the escape anchor in the second refuge.');
        j.escapeDestroyed = true;
        return ok(
          'You sever Veyr’s escape anchor. That route is permanently destroyed.',
        );
      }
      if (a.target === 'forward') {
        if (
          j.refuge !== 2 ||
          !j.escapeDestroyed ||
          j.forwardOpen ||
          distance(s.player, REFUGE_SITES.forward) >= 1.8
        )
          return fail(
            'Sever the escape anchor, then perceive the dormant rift across the broken ground.',
          );
        j.forwardOpen = true;
        return ok(
          'The dormant forward rift opens. A way remains; the destroyed route stays closed.',
        );
      }
      if (a.target === 'restore') {
        if (
          !j.victory ||
          j.restored ||
          distance(s.player, REFUGE_SITES.portal) >= 1.8 ||
          !j.departure
        )
          return fail('Meet Auren beyond the final victory.');
        j.restored = true;
        j.location = 'home';
        Object.assign(s.player, j.home);
        s.day = j.departure.day;
        j.calendarSeconds = j.departure.calendarSeconds;
        s.clock = j.departure.clock;
        return ok(
          'Auren restores Veyr’s destruction and the severed places. You return moments after departure. History, loved ones lost to ordinary death, and everything earned remain.',
          true,
        );
      }
      if (distance(s.player, REFUGE_SITES.portal) >= 1.8)
        return fail('Approach the forward rift.');
      if (j.refuge === 1 && j.wounds.includes('veyr-first')) beginRefuge(s, 2);
      else if (j.refuge === 2 && j.escapeDestroyed && j.forwardOpen)
        beginRefuge(s, 3);
      else if (j.refuge === 3 && j.wounds.includes('veyr-second'))
        beginRefuge(s, 4);
      else
        return fail('The route is unavailable. Destroyed paths cannot reopen.');
      return ok('You follow the remaining route. Veyr’s wounds persist.', true);
    }
    case 'visitCity':
      if (
        !j.restored ||
        j.location !== 'home' ||
        distance(s.player, AUREN_SITE) >= 2
      )
        return fail(
          'Auren’s invitation waits at the legacy stone after restoration.',
        );
      j.cityVisited = true;
      return ok(
        'You accept the invitation. Your freed home and everything earned remain yours.',
      );
    case 'supplyAmends':
    case 'workAmends': {
      const obligation = j.obligations.find((o) => o.id === a.id);
      const person =
        obligation && villagers.find((v) => v.name === obligation.victim);
      if (
        !obligation ||
        obligation.resolved ||
        !person ||
        j.location !== 'home' ||
        distance(s.player, person) >= 2
      )
        return fail('Return to the affected person or family to make amends.');
      if (a.type === 'supplyAmends') {
        const needed = obligation.incidents * 2 - obligation.herbs;
        if (needed <= 0)
          return fail('The healing supplies are already delivered.');
        if (s.inventory.herbs < needed)
          return fail(`Bring ${needed} herbs for the injuries you caused.`);
        s.inventory.herbs -= needed;
        obligation.herbs += needed;
        return ok(
          'Healing supplies delivered. Help with recovery to finish these amends.',
        );
      }
      if (
        obligation.herbs < obligation.incidents * 2 ||
        !Number.isFinite(a.seconds) ||
        a.seconds <= 0 ||
        a.seconds > 0.1
      )
        return fail(
          'Deliver the healing supplies before beginning recovery work.',
        );
      obligation.service = Math.min(
        obligation.incidents * 5,
        obligation.service + a.seconds,
      );
      if (obligation.service >= obligation.incidents * 5 - 0.000001) {
        obligation.resolved = true;
        return ok(
          'These amends are complete. The harm and its repair remain part of your history.',
        );
      }
      return ok('');
    }
    case 'repairBuilding': {
      const b = s.buildings.find((b) => b.id === a.id);
      if (
        !b ||
        j.location !== 'home' ||
        distance(s.player, b) >= 2 ||
        !terrainReach(s.player, b, s.buildings) ||
        b.condition >= 100
      )
        return fail('Stand near a damaged family building.');
      if (s.inventory.wood < 1 || s.inventory.stone < 1)
        return fail('Repairs need one timber and one stone.');
      s.inventory.wood--;
      s.inventory.stone--;
      b.condition = 100;
      return ok('Your family building is restored.');
    }
  }
}

export function journeyObjective(s: State) {
  const j = s.journey;
  if (j.restored)
    return {
      title: 'Your world is free',
      detail: 'Veyr cannot reclaim it. Your history and possessions endure.',
      direction: 'Auren’s optional invitation waits at the legacy stone.',
    };
  if (j.victory)
    return {
      title: 'Return with Auren',
      detail: 'Veyr is defeated. His destruction can now be restored.',
      direction: 'Approach the white-gold light and press E.',
    };
  if (j.location === 'refuge')
    return {
      title: `Refuge ${j.refuge} of 4`,
      detail: j.encounter
        ? encounterDefinition(j.encounter.id)!.barrier
        : 'Completed wounds and destroyed routes remain permanent.',
      direction:
        j.refuge === 2
          ? !j.escapeDestroyed
            ? 'E at the eastern escape anchor; use ascended movement.'
            : !j.forwardOpen
              ? 'E at the dormant rift to the northwest.'
              : 'The forward rift is open. E at the northern threshold.'
          : j.encounter
            ? 'Avoid the marked attacks; strike during recovery.'
            : 'E at the northern rift to continue.',
    };
  if (j.summary)
    return {
      title: 'A life completed',
      detail: 'Your family carries its learning forward.',
      direction: 'Continue the saved life summary.',
    };
  if (j.location === 'arena' && j.encounter) {
    const encounter = encounterDefinition(j.encounter.id)!;
    const advice =
      encounter.id === 'grid-sentinel'
        ? 'Leave the discharge area, then close in during recovery.'
        : encounter.id === 'relay-warden'
          ? 'Change direction when the ground is marked; sidestep line strikes.'
          : 'Sidestep the charge and leave marked ground; strike during recovery.';
    return {
      title: `Face the ${encounter.name.toLowerCase()}`,
      detail: encounter.barrier,
      direction: `${advice} E opens the retreat option. Victory concludes this incarnation.`,
    };
  }
  if (j.ascended)
    return {
      title: 'Pursue Veyr',
      detail: 'You can cross ordinary matter. The adversary remains dangerous.',
      direction: 'E at the legacy stone to enter the first rift.',
    };
  if (s.campaign.finalThreshold)
    return {
      title: outstandingHarms(s).length
        ? 'Responsibility before ascension'
        : 'Meet Auren',
      detail: outstandingHarms(s).length
        ? 'Specific amends are recorded in your campaign journal.'
        : 'Technology opened the threshold. Auren waits.',
      direction: 'E at the legacy stone southeast of the village.',
    };
  if (s.campaign.age === 'intelligence')
    return {
      title: 'Complete the AI breakthrough',
      detail: `${j.ai.length} of 3 installations secured. You will be its first user.`,
      direction:
        'Archives: legacy stone. Power: smelter. Computing: workbench.',
    };
  if (!s.campaign.defeatedBosses.includes(FIRST_REGIONAL_BOSS.id))
    return {
      title: 'Break the woodland anchor',
      detail:
        'Prepare a weapon or ready Ember and challenge the Veyr-bound boar.',
      direction:
        'Follow the woodland trail southwest of the village. Dodge and use recovery windows.',
    };
  const next = ageEncounter(s.campaign.age)!;
  return {
    title: `Free the ${next.name.toLowerCase() === 'intake guardian' ? 'mountain works' : next.name === 'Grid sentinel' ? 'power grid' : 'knowledge relay'}`,
    detail: next.barrier,
    direction:
      'E at the mountain approach, south of the liberated woodland. Preview the life transition before entry.',
  };
}

/** Validate additive v8 state without treating missing/unknown data as defaults. */
export function validJourney(v: unknown, s: State): v is Journey {
  const obj = (x: unknown): x is Record<string, unknown> =>
    !!x && typeof x === 'object' && !Array.isArray(x);
  const num = (x: unknown, min = 0, max = 1e9): x is number =>
    typeof x === 'number' && Number.isFinite(x) && x >= min && x <= max;
  const strings = (x: unknown): x is string[] =>
    Array.isArray(x) &&
    x.every((e) => typeof e === 'string') &&
    new Set(x).size === x.length;
  const point = (x: unknown) =>
    obj(x) && num(x.x, 0, MAP_WIDTH) && num(x.y, 0, MAP_HEIGHT);
  const plan = (x: unknown): boolean =>
    obj(x) &&
    CAMPAIGN_AGES.includes(x.from as never) &&
    x.to === CAMPAIGN_AGES[CAMPAIGN_AGES.indexOf(x.from as never) + 1] &&
    num(x.years, 70, 170) &&
    num(x.cap) &&
    num(x.spent, 0, x.cap as number) &&
    typeof x.successor === 'string' &&
    x.successor.length <= 24 &&
    num(x.generation, 1, 10000) &&
    Array.isArray(x.lines) &&
    x.lines.length < 500 &&
    x.lines.every(
      (l) =>
        obj(l) &&
        typeof l.id === 'string' &&
        ['building', 'gear'].includes(l.kind as string) &&
        typeof l.label === 'string' &&
        num(l.need, 1) &&
        num(l.paid, 0, l.need as number) &&
        num(l.loss, 0, 20),
    ) &&
    Math.abs(
      (x.lines as { paid: number }[]).reduce((a, l) => a + l.paid, 0) -
        (x.spent as number),
    ) < 0.001;
  const life = (x: unknown) =>
    plan(x) &&
    obj(x) &&
    typeof x.name === 'string' &&
    x.name.length <= 24 &&
    x.race === s.race &&
    (x.spouse === null || typeof x.spouse === 'string') &&
    typeof x.familyFormedLater === 'boolean' &&
    num(x.previousGeneration, 1, 10000) &&
    Array.isArray(x.children) &&
    x.children.length <= 30 &&
    x.children.every(
      (c) =>
        obj(c) &&
        typeof c.name === 'string' &&
        typeof c.alive === 'boolean' &&
        num(c.age, 0, 200) &&
        ['son', 'daughter'].includes(c.sex as string),
    );
  if (
    !obj(v) ||
    !num(v.calendarSeconds, 0, 86400 - 0.000001) ||
    !num(v.ageDays, 0, 364) ||
    !['home', 'arena', 'refuge'].includes(v.location as string) ||
    !point(v.home) ||
    !num(v.communityReputation, -100, 100) ||
    !strings(v.ai) ||
    !v.ai.every((id) => AI_SITES.some((site) => site.id === id)) ||
    !strings(v.wounds) ||
    !v.wounds.every((id) =>
      ['veyr-first', 'veyr-second', 'veyr-final'].includes(id),
    ) ||
    !num(v.refuge, 0, 4) ||
    !Number.isInteger(v.refuge)
  )
    return false;
  if (
    ![
      'aurenMet',
      'ascended',
      'entryDestroyed',
      'escapeDestroyed',
      'forwardOpen',
      'victory',
      'restored',
      'cityVisited',
    ].every((key) => typeof v[key] === 'boolean')
  )
    return false;
  if (
    (v.plan !== null && !plan(v.plan)) ||
    (v.summary !== null && !life(v.summary)) ||
    !Array.isArray(v.lives) ||
    v.lives.length > 3 ||
    !v.lives.every(life)
  )
    return false;
  if (
    !Array.isArray(v.obligations) ||
    v.obligations.length > 1000 ||
    !v.obligations.every(
      (o) =>
        obj(o) &&
        typeof o.id === 'string' &&
        /^harm-\d+$/.test(o.id) &&
        villagers.some((p) => p.name === o.victim) &&
        num(o.generation, 1, 10000) &&
        Number.isInteger(o.incidents) &&
        num(o.incidents, 1, 100000) &&
        num(o.herbs, 0, (o.incidents as number) * 2) &&
        num(o.service, 0, (o.incidents as number) * 5) &&
        typeof o.resolved === 'boolean' &&
        (!o.resolved ||
          (o.herbs === (o.incidents as number) * 2 &&
            o.service >= (o.incidents as number) * 5 - 0.000001)),
    )
  )
    return false;
  if (
    new Set(v.obligations.map((o: Obligation) => o.id)).size !==
    v.obligations.length
  )
    return false;
  if (v.encounter !== null) {
    if (!obj(v.encounter) || typeof v.encounter.id !== 'string') return false;
    const def = encounterDefinition(v.encounter.id);
    if (
      !def ||
      !point(v.encounter) ||
      !inEncounterArena(v.encounter as { x: number; y: number }) ||
      !num(v.encounter.hp, 0.000001, def.hp) ||
      s.campaign.defeatedBosses.includes(def.id) ||
      def.age !== s.campaign.age ||
      (def.role === 'age-ending'
        ? v.location !== 'arena' || v.plan === null
        : v.location !== 'refuge' || v.refuge !== def.refuge)
    )
      return false;
  }
  if (
    (v.location === 'arena' && v.encounter === null) ||
    (v.location === 'home' && v.encounter !== null) ||
    (v.location === 'refuge' && (!v.ascended || v.refuge === 0 || v.restored))
  )
    return false;
  if (
    (v.summary !== null &&
      (!s.campaign.pendingTransition || v.location !== 'home')) ||
    (v.summary === null && s.campaign.pendingTransition !== null)
  )
    return false;
  if (
    (v.ai.includes('computing') && v.ai.length !== 3) ||
    s.campaign.finalThreshold !== (v.ai.length === 3) ||
    (v.aurenMet && !s.campaign.finalThreshold) ||
    (v.ascended && !v.aurenMet)
  )
    return false;
  const expectedWounds = ['veyr-first', 'veyr-second', 'veyr-final'].filter(
    (id) => s.campaign.defeatedBosses.includes(id),
  );
  if (
    JSON.stringify(v.wounds) !== JSON.stringify(expectedWounds) ||
    v.entryDestroyed !== v.wounds.includes('veyr-first') ||
    v.victory !== v.wounds.includes('veyr-final') ||
    (v.forwardOpen && !v.escapeDestroyed) ||
    (v.refuge >= 3 && !v.forwardOpen) ||
    (v.restored && !v.victory) ||
    (v.cityVisited && !v.restored)
  )
    return false;
  if (
    v.departure !== null &&
    (!obj(v.departure) ||
      !num(v.departure.day, 1) ||
      !num(v.departure.clock) ||
      !num(v.departure.calendarSeconds, 0, 86400 - 0.000001))
  )
    return false;
  if (v.refuge > 0 && (!v.ascended || v.departure === null)) return false;
  const ageIndex = CAMPAIGN_AGES.indexOf(s.campaign.age);
  if (v.lives.length !== ageIndex + (v.summary !== null ? 1 : 0)) return false;
  for (let i = 0; i < v.lives.length; i++) {
    const record = v.lives[i] as LifeRecord;
    const def = ageEncounter(CAMPAIGN_AGES[i]);
    if (
      record.from !== CAMPAIGN_AGES[i] ||
      record.to !== CAMPAIGN_AGES[i + 1] ||
      !def ||
      !s.campaign.defeatedBosses.includes(def.id)
    )
      return false;
  }
  if (
    v.summary !== null &&
    (!obj(v.summary) ||
      v.summary.from !== s.campaign.age ||
      JSON.stringify(v.summary) !== JSON.stringify(v.lives[v.lives.length - 1]))
  )
    return false;
  if (
    v.encounter !== null &&
    (!s.campaign.defeatedBosses.includes(FIRST_REGIONAL_BOSS.id) ||
      !inEncounterArena(s.player))
  )
    return false;
  if (
    (v.refuge >= 2 && !v.wounds.includes('veyr-first')) ||
    (v.refuge >= 4 && !v.wounds.includes('veyr-second')) ||
    (v.wounds.includes('veyr-second') && v.refuge < 3) ||
    (v.wounds.includes('veyr-final') && v.refuge < 4)
  )
    return false;
  if (
    v.location === 'refuge' &&
    v.encounter === null &&
    v.refuge !== 2 &&
    !v.wounds.includes(
      (
        { 1: 'veyr-first', 3: 'veyr-second', 4: 'veyr-final' } as Record<
          number,
          string
        >
      )[v.refuge],
    )
  )
    return false;
  if (v.ascended && v.obligations.some((o: Obligation) => !o.resolved))
    return false;
  return true;
}
