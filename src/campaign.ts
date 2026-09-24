import { MAP_WIDTH, MAP_HEIGHT, WOODLAND_BOSS_HOME } from './world';
import { bossInArena } from './regional-boss';

export const CAMPAIGN_AGES = [
  'foundations',
  'mechanization',
  'electrification',
  'intelligence',
] as const;
export type CampaignAge = (typeof CAMPAIGN_AGES)[number];
export const AGE_NAMES: Record<CampaignAge, string> = {
  foundations: 'Foundations',
  mechanization: 'Mechanization',
  electrification: 'Electrification',
  intelligence: 'Intelligence',
};

// Numerical encounter/reward values are provisional tuning, not story gates.
export const FIRST_REGIONAL_BOSS = {
  id: 'woodland-anchor',
  regionId: 'woodland-approach',
  name: 'Veyr-bound boar',
  home: WOODLAND_BOSS_HOME,
  maxHp: 180,
  reward: { stamina: 10, coin: 20, wood: 4, iron: 2 },
} as const;

export type CampaignState = {
  runId: string;
  age: CampaignAge;
  // Retain obsolete prototype progress without calling Bronze Mechanization.
  legacyEra: 'stone' | 'bronze' | null;
  defeatedBosses: string[];
  liberatedRegions: string[];
  veyrWeakening: number;
  pendingTransition: null | {
    bossId: string;
    from: CampaignAge;
    to: CampaignAge;
  };
  finalThreshold: boolean;
  regionalBoss: { x: number; y: number; hp: number };
};

function newRunId() {
  // getRandomValues also works on HTTP LAN origins; randomUUID requires HTTPS.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(
    '',
  );
}

export function newCampaign(
  legacyEra: CampaignState['legacyEra'] = null,
  runId: string = newRunId(),
): CampaignState {
  return {
    runId,
    age: 'foundations',
    legacyEra,
    defeatedBosses: [],
    liberatedRegions: [],
    veyrWeakening: 0,
    pendingTransition: null,
    finalThreshold: false,
    regionalBoss: {
      ...FIRST_REGIONAL_BOSS.home,
      hp: FIRST_REGIONAL_BOSS.maxHp,
    },
  };
}

// Stable local identity for exact legacy input. This is not a security token.
export function legacyRunId(raw: string) {
  let hash = 0x6c62272e07bb014262b821756295c58dn;
  const prime = 0x0000000001000000000000000000013bn;
  for (let i = 0; i < raw.length; i++) {
    hash ^= BigInt(raw.charCodeAt(i));
    hash = BigInt.asUintN(128, hash * prime);
  }
  return 'legacy-' + hash.toString(16).padStart(32, '0');
}

export const campaignStaminaMax = (s: CampaignState) =>
  100 +
  (s.defeatedBosses.includes(FIRST_REGIONAL_BOSS.id)
    ? FIRST_REGIONAL_BOSS.reward.stamina
    : 0);

export type CampaignEncounter =
  | { id: string; role: 'regional'; age: CampaignAge; regionId: string }
  | { id: string; role: 'age-ending'; age: CampaignAge }
  | { id: string; role: 'final-technology'; age: CampaignAge };
export type VictoryEffect =
  | 'liberation'
  | 'transition-request'
  | 'final-threshold';

// Pure role contract. Journey mechanics own descendant handoffs and pursuit;
// resolving an encounter here never fabricates a successor.
export function resolveBossVictory(
  original: CampaignState,
  encounter: CampaignEncounter,
): { ok: boolean; campaign: CampaignState; effect: VictoryEffect | null } {
  const fail = () => ({ ok: false, campaign: original, effect: null });
  if (
    encounter.age !== original.age ||
    original.defeatedBosses.includes(encounter.id) ||
    original.pendingTransition ||
    original.finalThreshold
  )
    return fail();
  const campaign = structuredClone(original);
  let effect: VictoryEffect;
  if (encounter.role === 'regional') {
    if (campaign.liberatedRegions.includes(encounter.regionId)) return fail();
    campaign.liberatedRegions.push(encounter.regionId);
    effect = 'liberation';
  } else if (encounter.role === 'age-ending') {
    const next = CAMPAIGN_AGES[CAMPAIGN_AGES.indexOf(campaign.age) + 1];
    if (!next) return fail();
    campaign.pendingTransition = {
      bossId: encounter.id,
      from: campaign.age,
      to: next,
    };
    effect = 'transition-request';
  } else {
    if (campaign.age !== 'intelligence') return fail();
    campaign.finalThreshold = true;
    effect = 'final-threshold';
  }
  campaign.defeatedBosses.push(encounter.id);
  campaign.veyrWeakening++;
  return { ok: true, campaign, effect };
}

export function validCampaign(value: unknown): value is CampaignState {
  const object = (v: unknown): v is Record<string, unknown> =>
    !!v && typeof v === 'object' && !Array.isArray(v);
  const finite = (n: unknown, min: number, max: number) =>
    typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
  const identifier = (v: unknown): v is string =>
    typeof v === 'string' && /^[a-z0-9-]{1,80}$/.test(v);
  const ids = (v: unknown): v is string[] =>
    Array.isArray(v) &&
    v.length <= 100 &&
    v.every(identifier) &&
    new Set(v).size === v.length;
  if (!object(value)) return false;
  const c = value;
  if (
    !identifier(c.runId) ||
    !CAMPAIGN_AGES.includes(c.age as CampaignAge) ||
    ![null, 'stone', 'bronze'].includes(c.legacyEra as null | string) ||
    !ids(c.defeatedBosses) ||
    !ids(c.liberatedRegions) ||
    c.veyrWeakening !== c.defeatedBosses.length ||
    typeof c.finalThreshold !== 'boolean' ||
    !object(c.regionalBoss) ||
    !finite(c.regionalBoss.x, 0, MAP_WIDTH) ||
    !finite(c.regionalBoss.y, 0, MAP_HEIGHT) ||
    !finite(c.regionalBoss.hp, 0, FIRST_REGIONAL_BOSS.maxHp)
  )
    return false;
  if (
    !bossInArena({
      x: c.regionalBoss.x as number,
      y: c.regionalBoss.y as number,
    })
  )
    return false;
  const liberated = c.defeatedBosses.includes(FIRST_REGIONAL_BOSS.id);
  if (
    liberated !== c.liberatedRegions.includes(FIRST_REGIONAL_BOSS.regionId) ||
    liberated !== (c.regionalBoss.hp === 0)
  )
    return false;
  if (
    c.finalThreshold &&
    (c.age !== 'intelligence' || c.pendingTransition !== null)
  )
    return false;
  if (c.pendingTransition !== null) {
    const t = c.pendingTransition;
    if (
      !object(t) ||
      !identifier(t.bossId) ||
      !c.defeatedBosses.includes(t.bossId) ||
      t.from !== c.age ||
      !CAMPAIGN_AGES.includes(t.to as CampaignAge) ||
      t.to !== CAMPAIGN_AGES[CAMPAIGN_AGES.indexOf(c.age as CampaignAge) + 1]
    )
      return false;
  }
  return true;
}
