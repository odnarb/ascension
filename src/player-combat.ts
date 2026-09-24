import type { State } from './model';
import {
  activeEquipment,
  attackDamage,
  effectiveStat,
  wear,
} from './equipment';
import { journeyDamageBonus } from './journey';
import { iso, fixturesForBuildings, fixtureRadius } from './world';

export type CombatHand = 'leftHand' | 'rightHand';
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
};

/** Shared existing attack tuning; catalogue stats and earned mastery are retained. */
export function attackProfile(s: State, hand: CombatHand): AttackProfile {
  const magic = (hand === 'leftHand' ? s.leftHand : s.rightHand) === 'ember';
  return {
    hand,
    magic,
    vital: magic ? 'mana' : 'stamina',
    cost: magic ? 15 : 12,
    damage:
      (magic
        ? 20
        : attackDamage(s, hand) +
          (s.race === 'orc' ? 4 : 0) +
          Math.floor(s.skills.combat / 30) * 2) + journeyDamageBonus(s),
    range: magic ? 3.6 : 1.5,
    cooldown: magic ? 0.6 : 0.35,
  };
}

/** Failure has no resource, wear or practice side effect. */
export function spendAttack(s: State, attack: AttackProfile) {
  if (s.dead || s.player[attack.vital] < attack.cost) return false;
  s.player[attack.vital] -= attack.cost;
  if (!attack.magic) wear(activeEquipment(s, attack.hand), 0.8);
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
  s.skills.magic++;
  s.xp += s.race === 'human' ? 2 : 1;
  return true;
}

/** Preserve the opening attack cones consistently in home and campaign combat. */
export function attackFacesTarget(
  player: Point,
  facing: Point,
  target: Point,
  magic: boolean,
) {
  const direction = iso(target.x - player.x, target.y - player.y);
  const length = Math.hypot(direction.x, direction.y);
  const facingLength = Math.hypot(facing.x, facing.y);
  return (
    length < 1 ||
    (facingLength > 0 &&
      (direction.x * facing.x + direction.y * facing.y) /
        (length * facingLength) >
        (magic ? -0.1 : -0.2))
  );
}

/** Guard uses the same screen-space facing as aimed hand actions. */
export function guardFacesAttacker(
  player: Point,
  facing: Point,
  attacker: Point,
) {
  const direction = iso(attacker.x - player.x, attacker.y - player.y);
  const length = Math.hypot(direction.x, direction.y);
  return (
    Math.hypot(facing.x, facing.y) > 0 &&
    (length < 0.001 || direction.x * facing.x + direction.y * facing.y >= 0)
  );
}

export const guardImpactCost = (rawDamage: number) =>
  Math.max(8, rawDamage * 0.5);

/** Normal attacks respect solid footprints; plants, crops and water are not cover. */
export function hasAttackLineOfSight(
  from: Point,
  to: Point,
  buildings: State['buildings'],
) {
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
  const cost = guardImpactCost(rawDamage);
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
  s.player.mana = Math.min(options.manaMax, s.player.mana + dt * 3);
  s.player.stamina = Math.min(options.staminaMax, s.player.stamina + dt * 15);
}
