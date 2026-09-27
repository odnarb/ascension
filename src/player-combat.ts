import type { State } from './model';
import {
  activeEquipment,
  attackDamage,
  effectiveStat,
  wear,
} from './equipment';
import { journeyDamageBonus } from './journey';
import { iso, fixturesForBuildings, fixtureRadius } from './world';
import { perkBonus } from './mastery';
import { awardPractice } from './experience';
import { SPELLS, type SpellId } from './spells';
import { terrainReach } from './home-terrain';

export type CombatHand = 'leftHand' | 'rightHand';
export const VITAL_RECOVERY = { mana: 6, stamina: 15 } as const;
export { SPELLS, type SpellId } from './spells';
export type SpellAssignments = Record<CombatHand, SpellId>;
export type CombatEffects = {
  ward: number;
  regionalSlow: number;
  encounterSlow: number;
};
export const defaultSpellAssignments = (): SpellAssignments => ({
  leftHand: 'ember',
  rightHand: 'ember',
});
export const defaultCombatEffects = (): CombatEffects => ({
  ward: 0,
  regionalSlow: 0,
  encounterSlow: 0,
});
export const isSpellId = (id: unknown): id is SpellId =>
  typeof id === 'string' && Object.hasOwn(SPELLS, id);
export function validSpellAssignments(
  value: unknown,
): value is SpellAssignments {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const v = value as SpellAssignments;
  return (
    Object.keys(v).length === 2 &&
    isSpellId(v.leftHand) &&
    isSpellId(v.rightHand)
  );
}
export function validCombatEffects(value: unknown): value is CombatEffects {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const v = value as CombatEffects;
  return (
    Object.keys(v).length === 3 &&
    Object.entries(defaultCombatEffects()).every(([key]) => {
      const n = v[key as keyof CombatEffects];
      return (
        typeof n === 'number' &&
        Number.isFinite(n) &&
        n >= 0 &&
        n <= (key === 'ward' ? 5 : 6)
      );
    })
  );
}
export const spellUnlocked = (s: Pick<State, 'skills'>, id: SpellId) =>
  s.skills.magic >= SPELLS[id].requiredXp;
export const selectedSpell = (s: State, hand: CombatHand): SpellId =>
  s.spellAssignments?.[hand] ?? 'ember';
export function tickCombatEffects(s: State, dt: number) {
  if (!Number.isFinite(dt) || dt <= 0 || s.dead) return;
  for (const key of Object.keys(s.combatEffects) as (keyof CombatEffects)[])
    s.combatEffects[key] = Math.max(0, s.combatEffects[key] - dt);
  for (const boar of s.boars) boar.slow = Math.max(0, boar.slow - dt);
}

export function clearCombatEffects(s: State) {
  s.combatEffects = defaultCombatEffects();
  for (const boar of s.boars) boar.slow = 0;
}
export const WEAPON_PROFILES = {
  unarmed: { cost: 6, cooldown: 0.35, range: 0.8, aimHalfAngle: 85 },
  stone: { cost: 10, cooldown: 0.5, range: 1, aimHalfAngle: 85 },
  club: { cost: 10, cooldown: 0.5, range: 1.4, aimHalfAngle: 85 },
  knife: { cost: 8, cooldown: 0.32, range: 1.1, aimHalfAngle: 65 },
  sword: { cost: 12, cooldown: 0.45, range: 1.5, aimHalfAngle: 85 },
  axe: { cost: 16, cooldown: 0.6, range: 1.4, aimHalfAngle: 85 },
  pickaxe: { cost: 16, cooldown: 0.7, range: 1.2, aimHalfAngle: 75 },
  spear: { cost: 16, cooldown: 0.65, range: 2.2, aimHalfAngle: 25 },
} as const;
export type WeaponFamily = keyof typeof WEAPON_PROFILES;
export function weaponFamily(s: State, hand: CombatHand): WeaponFamily {
  const item = activeEquipment(s, hand);
  if (!item || item.condition <= 0 || effectiveStat(item, 'damage') <= 0)
    return 'unarmed';
  if (item.itemId === 'rough-stone') return 'stone';
  const family = item.itemId.split('-').at(-1);
  return family && Object.hasOwn(WEAPON_PROFILES, family)
    ? (family as WeaponFamily)
    : 'unarmed';
}
export const JUMP = {
  cost: 15,
  duration: 0.65,
  vulnerableRecovery: 0.15,
} as const;
export const jumpEvades = (remaining: number) =>
  remaining > JUMP.vulnerableRecovery;
type Point = { x: number; y: number };
export type AttackProfile = {
  hand: CombatHand;
  magic: boolean;
  vital: 'mana' | 'stamina';
  cost: number;
  damage: number;
  range: number;
  cooldown: number;
  aimHalfAngle: number;
  spell?: SpellId;
  family?: WeaponFamily;
};

/** Shared existing attack tuning; catalogue stats and earned mastery are retained. */
export function attackProfile(s: State, hand: CombatHand): AttackProfile {
  const magic = (hand === 'leftHand' ? s.leftHand : s.rightHand) === 'ember';
  const spell = magic ? selectedSpell(s, hand) : undefined;
  const family = magic ? undefined : weaponFamily(s, hand);
  const tuning = spell ? SPELLS[spell] : WEAPON_PROFILES[family!];
  return {
    hand,
    magic,
    vital: magic ? 'mana' : 'stamina',
    cost: Math.max(
      1,
      tuning.cost - perkBonus(s, magic ? 'spellCost' : 'physicalCost'),
    ),
    damage:
      spell === 'ward'
        ? 0
        : (magic
            ? SPELLS[spell!].damage
            : attackDamage(s, hand) +
              (s.race === 'orc' ? 4 : 0) +
              Math.floor(s.skills.combat / 30) * 2) + journeyDamageBonus(s),
    range: tuning.range,
    cooldown:
      tuning.cooldown *
      (magic ? 1 : 1 - perkBonus(s, 'physicalRecoveryReduction')),
    aimHalfAngle: magic
      ? (Math.acos(-0.1) * 180) / Math.PI
      : WEAPON_PROFILES[family!].aimHalfAngle,
    spell,
    family,
  };
}

/** Failure has no resource, wear or practice side effect. */
export function spendAttack(s: State, attack: AttackProfile) {
  if (
    s.dead ||
    s.journey.summary ||
    s.player[attack.vital] < attack.cost ||
    (attack.spell &&
      (!spellUnlocked(s, attack.spell) || attack.spell === 'ward'))
  )
    return false;
  s.player[attack.vital] -= attack.cost;
  if (!attack.magic)
    wear(
      activeEquipment(s, attack.hand),
      0.8 * (1 - perkBonus(s, 'weaponWearReduction')),
    );
  return true;
}

/** Call only with the health of an actual hostile target before/after resolution. */
export function awardMagicHit(s: State, beforeHp: number, afterHp: number) {
  if (
    !Number.isFinite(beforeHp) ||
    !Number.isFinite(afterHp) ||
    beforeHp <= 0 ||
    afterHp < 0 ||
    afterHp >= beforeHp
  )
    return false;
  awardPractice(s, 'magic', 1, false);
  return true;
}

/** Share each weapon's screen-space aiming cone across home and campaign combat. */
export function attackFacesTarget(
  player: Point,
  facing: Point,
  target: Point,
  profile: Pick<AttackProfile, 'aimHalfAngle'>,
  project: (point: Point) => Point = (point) => iso(point.x, point.y),
) {
  const start = project(player),
    end = project(target),
    direction = { x: end.x - start.x, y: end.y - start.y };
  const length = Math.hypot(direction.x, direction.y);
  const facingLength = Math.hypot(facing.x, facing.y);
  return (
    length < 1 ||
    (facingLength > 0 &&
      (direction.x * facing.x + direction.y * facing.y) /
        (length * facingLength) >
        Math.cos((profile.aimHalfAngle * Math.PI) / 180))
  );
}

/** Guard uses the same screen-space facing as aimed hand actions. */
export function guardFacesAttacker(
  player: Point,
  facing: Point,
  attacker: Point,
  project: (point: Point) => Point = (point) => iso(point.x, point.y),
) {
  const start = project(player),
    end = project(attacker),
    direction = { x: end.x - start.x, y: end.y - start.y };
  const length = Math.hypot(direction.x, direction.y);
  return (
    Math.hypot(facing.x, facing.y) > 0 &&
    (length < 0.001 || direction.x * facing.x + direction.y * facing.y >= 0)
  );
}

export const guardImpactCost = (rawDamage: number, s?: State) =>
  Math.max(8, rawDamage * 0.5) *
  (1 - (s ? perkBonus(s, 'guardImpactReduction') : 0));

/** Home attacks respect cliffs and solid footprints; plants, crops and water are not cover. */
export function hasAttackLineOfSight(
  from: Point,
  to: Point,
  buildings: State['buildings'],
) {
  if (!terrainReach(from, to, buildings)) return false;
  const obstacles = [
    ...fixturesForBuildings(buildings)
      .filter((f) => !['camp', 'berries', 'herbs'].includes(f.kind))
      .map((f) => ({ x: f.x, y: f.y, radius: fixtureRadius(f) })),
    ...buildings
      .filter((b) => b.kind !== 'field')
      .map((b) => ({ x: b.x, y: b.y, radius: 0.7 })),
  ];
  const dx = to.x - from.x,
    dy = to.y - from.y,
    lengthSquared = dx * dx + dy * dy;
  return obstacles.every((obstacle) => {
    const t =
      lengthSquared > 0
        ? Math.max(
            0,
            Math.min(
              1,
              ((obstacle.x - from.x) * dx + (obstacle.y - from.y) * dy) /
                lengthSquared,
            ),
          )
        : 0;
    return (
      Math.hypot(obstacle.x - from.x - t * dx, obstacle.y - from.y - t * dy) >
      obstacle.radius
    );
  });
}

/** Reducer-owned impact payment: an exhausted or broken shield never mitigates. */
export function absorbGuardImpact(
  s: State,
  hand: CombatHand,
  rawDamage: number,
) {
  if (
    !Number.isFinite(rawDamage) ||
    rawDamage <= 0 ||
    effectiveStat(activeEquipment(s, hand), 'armor') <= 0
  )
    return false;
  const cost = guardImpactCost(rawDamage, s);
  if (s.player.stamina < cost) {
    s.player.stamina = 0;
    return false;
  }
  s.player.stamina -= cost;
  return true;
}

export function tickCombatVitals(
  s: State,
  dt: number,
  options: {
    guarding: boolean;
    recovering: boolean;
    manaMax: number;
    staminaMax: number;
  },
) {
  if (!Number.isFinite(dt) || dt <= 0 || s.dead) return;
  if (options.recovering) return;
  if (options.guarding) {
    s.player.stamina = Math.max(0, s.player.stamina - dt * 5);
    return;
  }
  s.player.mana = Math.min(
    options.manaMax,
    s.player.mana + dt * VITAL_RECOVERY.mana,
  );
  s.player.stamina = Math.min(
    options.staminaMax,
    s.player.stamina + dt * VITAL_RECOVERY.stamina,
  );
}
