import { describe, expect, it } from 'vitest';
import {
  applyAction,
  maxHp,
  maxMana,
  maxStamina,
  newGame,
  type State,
} from '../../src/model';
import {
  activeEquipment,
  carrySpeed,
  createEquipment,
  equipmentAction,
  totalArmor,
} from '../../src/equipment';
import { ITEM_DEFS, type ItemId, type Quality } from '../../src/items';
import { equipmentBuyPrice } from '../../src/trading';
import { encounterDefinition } from '../../src/encounters';
import {
  attackContains,
  encounterAttackGeometry,
  newEncounterMotion,
  stepEncounter,
} from '../../src/encounter-combat';
import {
  attackProfile,
  spendAttack,
  tickCombatEffects,
  tickCombatVitals,
} from '../../src/player-combat';
import { fixtures, groundStep, HERO_GROUND_SPEED } from '../../src/world';

const DT = 0.01;
const BODY = {
  leather: [
    'leather-helmet',
    'leather-armor',
    'leather-gloves',
    'leather-leggings',
    'leather-boots',
  ],
  iron: [
    'iron-helmet',
    'iron-cuirass',
    'iron-gauntlets',
    'iron-greaves',
    'iron-boots',
  ],
} as const;

// Prepared comparisons, not earned acquisition or a simulated human player.
// All builds have the same race, XP, skills, pools, absence of perks and shields.
function prepared(): State {
  const s = newGame();
  s.xp = 120;
  s.skills.combat = 60;
  s.skills.magic = 60;
  s.skills.crafting = 20;
  s.campaign.age = 'intelligence';
  s.journey.ascended = true;
  s.leftHand = 'ember';
  s.player.hp = maxHp(s);
  s.player.mana = maxMana(s);
  s.player.stamina = maxStamina(s);
  return s;
}

function dress(s: State, tier: keyof typeof BODY, quality: Quality) {
  for (const id of BODY[tier]) {
    const item = createEquipment(s, id);
    item.quality = quality;
    expect(
      equipmentAction(s, {
        type: 'equip',
        uid: item.uid,
        slot: ITEM_DEFS[id].primarySlot,
      }).ok,
    ).toBe(true);
  }
}

function bodyPressure(
  tier?: keyof typeof BODY,
  quality: Quality = 'Basic',
  ward = false,
  condition = 100,
) {
  let s = prepared();
  if (tier) dress(s, tier, quality);
  for (const item of s.equipment)
    if (tier && BODY[tier].some((id) => id === item.itemId))
      item.condition = condition;
  const cost = tier
    ? BODY[tier].reduce((total, id) => total + equipmentBuyPrice(s, id), 0)
    : 0;
  const initialArmor = totalArmor(s);
  const hpStart = s.player.hp;
  let recovery = 0;
  if (ward) {
    s.spellAssignments.leftHand = 'ward';
    const cast = applyAction(s, { type: 'castWard', hand: 'leftHand' });
    expect(cast.ok).toBe(true);
    s = cast.state;
    recovery = attackProfile(s, 'leftHand').cooldown;
  }
  const paidMana = maxMana(s) - s.player.mana;
  let motion = newEncounterMotion({ x: 15, y: 13 });
  const impacts: number[] = [];
  let elapsed = 0;
  for (let frame = 1; frame <= 3000 && impacts.length < 4; frame++) {
    elapsed = frame * DT;
    tickCombatEffects(s, DT);
    tickCombatVitals(s, DT, {
      guarding: false,
      recovering: recovery > 0,
      manaMax: maxMana(s),
      staminaMax: maxStamina(s),
    });
    recovery = Math.max(0, recovery - DT);
    const next = stepEncounter(
      motion,
      { x: 15, y: 16.1 },
      DT,
      false,
      'veyr-final',
    );
    motion = next.motion;
    for (let hit = 0; hit < next.hits; hit++) {
      const before = s.player.hp;
      const result = applyAction(s, {
        type: 'damage',
        amount: encounterDefinition('veyr-final')!.damage,
        hostile: true,
      });
      expect(result.ok).toBe(true);
      s = result.state;
      impacts.push(before - s.player.hp);
    }
  }
  const armor = s.equipment.filter(
    (item) => tier && BODY[tier].some((id) => id === item.itemId),
  );
  return {
    s,
    cost,
    initialArmor,
    hpLost: hpStart - s.player.hp,
    impacts,
    elapsed,
    paidMana,
    conditions: armor.map((item) => item.condition),
  };
}

// An unopposed budget with guaranteed hits once per second. It deliberately
// excludes travel, aim, evasion and enemy damage, so it is not a fight clear time
// or an optimal damage-per-second claim.
function attackBudget(weapon: ItemId | 'ember', quality: Quality = 'Basic') {
  let s = prepared();
  const magic = weapon === 'ember';
  if (!magic) {
    const item = createEquipment(s, weapon);
    item.quality = quality;
    expect(
      equipmentAction(s, { type: 'equip', uid: item.uid, slot: 'rightHand' })
        .ok,
    ).toBe(true);
  }
  s.journey.location = 'refuge';
  s.journey.refuge = 4;
  s.journey.encounter = {
    id: 'veyr-final',
    hp: encounterDefinition('veyr-final')!.hp,
    x: 15,
    y: 13,
  };
  Object.assign(s.player, { x: 15, y: 13.5 });
  const hand = magic ? 'leftHand' : 'rightHand';
  const firstDamage = attackProfile(s, hand).damage;
  let recovery = 0,
    hits = 0,
    starved = 0,
    elapsed = 0,
    paid = 0;
  for (let frame = 0; frame < 10000 && s.journey.encounter; frame++) {
    elapsed = frame * DT;
    if (frame > 0) {
      tickCombatVitals(s, DT, {
        guarding: false,
        recovering: recovery > 0,
        manaMax: maxMana(s),
        staminaMax: maxStamina(s),
      });
      recovery = Math.max(0, recovery - DT);
    }
    if (frame % 100 !== 0) continue;
    const profile = attackProfile(s, hand);
    if (!spendAttack(s, profile)) {
      starved++;
      continue;
    }
    paid += profile.cost;
    recovery = profile.cooldown;
    const result = applyAction(s, {
      type: 'damageEncounter',
      amount: profile.damage,
      ...(magic ? { spell: 'ember' as const } : {}),
    });
    expect(result.ok).toBe(true);
    s = result.state;
    hits++;
  }
  return {
    s,
    firstDamage,
    hits,
    elapsed,
    starved,
    paid,
    remaining: s.player[magic ? 'mana' : 'stamina'],
    condition: magic ? null : activeEquipment(s, 'rightHand')!.condition,
  };
}

function controllerFight(
  weapon: ItemId | 'ember',
  responsive: boolean,
  body?: keyof typeof BODY,
  startDistance = 3.1,
) {
  let s = prepared();
  if (body) dress(s, body, 'Basic');
  const magic = weapon === 'ember';
  if (!magic) {
    const item = createEquipment(s, weapon);
    equipmentAction(s, { type: 'equip', uid: item.uid, slot: 'rightHand' });
  }
  s.journey.location = 'refuge';
  s.journey.refuge = 4;
  const def = encounterDefinition('veyr-final')!;
  s.journey.encounter = { id: def.id, hp: def.hp, x: 15, y: 13 };
  Object.assign(s.player, { x: 15, y: 13 + startDistance });
  let motion = newEncounterMotion({ x: 15, y: 13 }),
    recovery = 0;
  let seconds = 0,
    strikes = 0,
    misses = 0,
    incoming = 0,
    paid = 0;
  const warnings: string[] = [];
  const hand = magic ? 'leftHand' : 'rightHand';
  for (
    let frame = 1;
    frame <= 10000 && !s.dead && s.journey.encounter;
    frame++
  ) {
    seconds = frame * DT;
    tickCombatEffects(s, DT);
    recovery = Math.max(0, recovery - DT);
    tickCombatVitals(s, DT, {
      guarding: false,
      recovering: recovery > 0,
      manaMax: maxMana(s),
      staminaMax: maxStamina(s),
    });
    const profile = attackProfile(s, hand);
    const old = { x: s.player.x, y: s.player.y };
    if (responsive) {
      // Observe the same locked telegraph visible to a player, choose one of
      // eight WASD directions, and move at the documented ascended speed.
      // Exact observation is deliberately stronger than human reaction time.
      const shape = encounterAttackGeometry(motion, def.id);
      const hazard = (p: { x: number; y: number }) =>
        shape && attackContains({ ...shape, radius: shape.radius + 0.15 }, p);
      const rangeError = (p: { x: number; y: number }) =>
        Math.abs(
          Math.hypot(p.x - motion.x, p.y - motion.y) - (profile.range - 0.25),
        );
      const speed = HERO_GROUND_SPEED * carrySpeed(s) * 1.65;
      const options = Array.from({ length: 9 }, (_, i) => {
        const { x: dx, y: dy } =
          i === 8
            ? { x: 0, y: 0 }
            : groundStep(
                Math.cos((i * Math.PI) / 4),
                Math.sin((i * Math.PI) / 4),
                speed,
              );
        const end = { x: old.x + dx * 0.18, y: old.y + dy * 0.18 };
        return {
          dx,
          dy,
          end,
          score: (hazard(end) ? 100 : 0) + rangeError(end),
        };
      })
        .filter(
          ({ end }) =>
            end.x >= 10.15 &&
            end.x <= 19.85 &&
            end.y >= 10.15 &&
            end.y <= 19.85,
        )
        .sort((a, b) => a.score - b.score);
      const best = options[0];
      if (best) {
        s.player.x += best.dx * DT;
        s.player.y += best.dy * DT;
      }
    }
    const inRange =
      Math.hypot(s.player.x - motion.x, s.player.y - motion.y) < profile.range;
    if (recovery <= 0 && (!responsive || inRange) && spendAttack(s, profile)) {
      paid += profile.cost;
      recovery = profile.cooldown;
      if (inRange) {
        const hit = applyAction(s, {
          type: 'damageEncounter',
          amount: profile.damage,
          ...(magic ? { spell: 'ember' as const } : {}),
        });
        expect(hit.ok).toBe(true);
        s = hit.state;
        strikes++;
      } else misses++;
    }
    if (!s.journey.encounter) break;
    const previous = motion.phase;
    const next = stepEncounter(
      motion,
      s.player,
      DT,
      s.journey.encounter.hp < def.hp / 2,
      def.id,
      { x: (s.player.x - old.x) / DT, y: (s.player.y - old.y) / DT },
    );
    motion = next.motion;
    Object.assign(s.journey.encounter, { x: motion.x, y: motion.y });
    if (motion.phase !== previous && motion.phase.endsWith('Warning'))
      warnings.push(motion.phase);
    for (let n = 0; n < next.hits; n++) {
      const hit = applyAction(s, {
        type: 'damage',
        amount: def.damage,
        hostile: true,
      });
      expect(hit.ok).toBe(true);
      s = hit.state;
      incoming++;
    }
  }
  return {
    victory: s.journey.victory,
    dead: s.dead,
    seconds,
    hp: s.player.hp,
    bossHp: s.journey.encounter?.hp ?? 0,
    incoming,
    strikes,
    misses,
    paid,
    remaining: s.player[magic ? 'mana' : 'stamina'],
    warnings,
  };
}

function warningsDuring(seconds: number) {
  let motion = newEncounterMotion({ x: 15, y: 13 });
  const warnings: string[] = [];
  let hits = 0;
  for (let frame = 1; frame <= seconds / DT; frame++) {
    const before = motion.phase;
    const next = stepEncounter(
      motion,
      { x: 15, y: 16.1 },
      DT,
      false,
      'veyr-final',
    );
    motion = next.motion;
    if (motion.phase !== before && motion.phase.endsWith('Warning'))
      warnings.push(motion.phase);
    hits += next.hits;
  }
  return { warnings, hits };
}

describe('matched build investment and final-encounter pressure (unit, local only)', () => {
  it('gives leather and iron successively useful protection against identical real Veyr impacts', () => {
    const naked = bodyPressure(),
      leather = bodyPressure('leather'),
      iron = bodyPressure('iron');
    for (const sample of [naked, leather, iron]) {
      expect(sample.impacts).toHaveLength(4);
      expect(sample.elapsed).toBe(naked.elapsed);
      expect(sample.s.dead).toBe(false);
    }
    expect(naked.hpLost).toBe(128);
    expect(leather.hpLost).toBeLessThan(naked.hpLost * 0.67);
    expect(iron.hpLost).toBeLessThan(leather.hpLost * 0.61);
    expect(leather.conditions).toEqual([98, 98, 98, 98, 98]);
    expect(iron.conditions).toEqual(leather.conditions);
    expect(iron.cost).toBeGreaterThan(leather.cost);
  });

  it.each(['leather', 'iron'] as const)(
    'Fine %s improves protection but retains five-piece material upkeep',
    (tier) => {
      const basic = bodyPressure(tier),
        fine = bodyPressure(tier, 'Fine');
      expect(fine.hpLost).toBeLessThan(basic.hpLost);
      expect(fine.conditions).toEqual(basic.conditions);
      const material = tier === 'leather' ? 'leatherSheet' : 'ironIngot';
      fine.s.inventory[material] = 5;
      Object.assign(
        fine.s.player,
        fixtures.find((f) => f.kind === 'workbench')!,
      );
      for (const id of BODY[tier]) {
        const item = fine.s.equipment.find((e) => e.itemId === id)!;
        const repaired = applyAction(fine.s, {
          type: 'maintain',
          uid: item.uid,
          operation: 'repair',
        });
        expect(repaired.ok).toBe(true);
        fine.s = repaired.state;
      }
      expect(fine.s.inventory[material]).toBe(0);
      expect(
        fine.s.equipment
          .filter((e) => BODY[tier].some((id) => id === e.itemId))
          .every((e) => e.condition === 100 && e.quality === 'Fine'),
      ).toBe(true);
    },
  );

  it.each([undefined, 'leather', 'iron'] as const)(
    'a paid Ward saves the first impact after %s armor and leaves the next three unprotected',
    (tier) => {
      const control = bodyPressure(tier),
        ward = bodyPressure(tier, 'Basic', true);
      expect(ward.paidMana).toBe(22);
      expect(ward.impacts[0]).toBeCloseTo(control.impacts[0] * 0.6);
      expect(ward.impacts.slice(1)).toEqual(control.impacts.slice(1));
      expect(ward.s.skills.magic).toBe(61);
      expect(ward.conditions).toEqual(control.conditions);
    },
  );

  it('iron weapons reduce funded hits while quality alone need not cross a kill breakpoint', () => {
    const rough = attackBudget('rough-stone'),
      stone = attackBudget('stone-axe'),
      fineStone = attackBudget('stone-axe', 'Fine');
    const iron = attackBudget('iron-sword'),
      fineIron = attackBudget('iron-sword', 'Fine');
    expect(stone.hits).toBeLessThan(rough.hits);
    expect(fineStone.firstDamage).toBeGreaterThan(stone.firstDamage);
    expect(fineStone.hits).toBe(stone.hits);
    expect(iron.hits).toBeLessThan(stone.hits);
    expect(fineIron.hits).toBeLessThan(iron.hits);
    for (const result of [rough, stone, fineStone, iron, fineIron]) {
      expect(result.s.journey.victory).toBe(true);
      expect(result.starved).toBe(0);
      expect(result.condition).toBeCloseTo(100 - result.hits * 0.8);
      expect(result.s.skills.combat).toBe(80);
    }
  });

  it.each(['stone-axe', 'iron-sword'] as const)(
    'repairs the same %s after the budget for one appropriate material',
    (weapon) => {
      const result = attackBudget(weapon, 'Fine');
      const item = activeEquipment(result.s, 'rightHand')!;
      const material = weapon === 'stone-axe' ? 'stone' : 'ironIngot';
      result.s.journey.location = 'home';
      Object.assign(
        result.s.player,
        fixtures.find((f) => f.kind === 'grindstone')!,
      );
      result.s.inventory[material] = 1;
      const repaired = applyAction(result.s, {
        type: 'maintain',
        uid: item.uid,
        operation: 'repair',
      });
      expect(repaired.ok).toBe(true);
      expect(repaired.state.inventory[material]).toBe(0);
      expect(activeEquipment(repaired.state, 'rightHand')).toMatchObject({
        uid: item.uid,
        itemId: weapon,
        quality: 'Fine',
        condition: 100,
      });
    },
  );

  it('retains condition costs: damaged iron protects less and broken iron protects no more than bare skin', () => {
    const full = bodyPressure('iron'),
      damaged = bodyPressure('iron', 'Basic', false, 50);
    const broken = bodyPressure('iron', 'Basic', false, 0),
      naked = bodyPressure();
    expect(damaged.hpLost).toBeGreaterThan(full.hpLost);
    expect(damaged.hpLost).toBeLessThan(naked.hpLost);
    expect(broken.hpLost).toBe(naked.hpLost);
    expect(broken.conditions).toEqual([0, 0, 0, 0, 0]);
    expect(
      broken.s.equipment.filter((item) =>
        BODY.iron.some((id) => id === item.itemId),
      ),
    ).toHaveLength(5);
  });

  it('keeps magic practice while both builds receive the same general XP for victory', () => {
    const melee = attackBudget('stone-axe'),
      caster = attackBudget('ember');
    expect(melee.s.xp).toBe(143); // Human ceil(20 * 1.15), once for victory.
    expect(caster.s.xp).toBe(melee.s.xp);
    expect(caster.s.skills.magic - 60).toBe(caster.hits);
    expect(caster.s.skills.combat).toBe(melee.s.skills.combat);
    expect(caster.s.player.hp).toBe(148); // Capacity growth is not free healing.
    expect(maxHp(caster.s)).toBe(maxHp(melee.s));
  });

  it('already presents both attack families in the five-to-nine-second observed Veyr clear interval', () => {
    for (const time of [5, 9]) {
      const pressure = warningsDuring(time);
      expect(pressure.warnings).toContain('lineWarning');
      expect(pressure.warnings).toContain('blastWarning');
      expect(pressure.hits).toBeGreaterThanOrEqual(2);
    }
  });

  it.each(
    [0.9, 3.1].flatMap((distance) =>
      (['rough-stone', 'stone-axe', 'ember'] as const).map((weapon) => ({
        distance,
        weapon,
      })),
    ),
  )(
    'responding to final Veyr improves $weapon survival at $distance tiles with the same build',
    ({ distance, weapon }) => {
      const stationary = controllerFight(weapon, false, undefined, distance);
      const responsive = controllerFight(weapon, true, undefined, distance);
      expect(responsive.victory).toBe(true);
      expect(responsive.dead).toBe(false);
      expect(responsive.hp).toBeGreaterThan(stationary.hp);
      expect(responsive.incoming).toBeLessThan(stationary.incoming);
      expect(responsive.misses).toBe(0);
      expect(responsive.warnings).toContain('lineWarning');
      expect(responsive.warnings).toContain('blastWarning');
      if (weapon === 'ember' && distance === 3.1) {
        // Preserve the inconvenient counterexample: ideal aim at this spacing
        // can trade most of its health for a narrow, resource-starved victory.
        expect(stationary.victory).toBe(true);
        expect(stationary.hp).toBe(20);
        expect(stationary.remaining).toBeLessThan(1);
      } else expect(stationary.dead).toBe(true);
    },
  );

  if (process.env.ASCENSION_BALANCE_REPORT === '1') {
    it('prints the reproducible prepared measurements for the evidence document', () => {
      const armor = [
        ['none', undefined, 'Basic'],
        ['leather', 'leather', 'Basic'],
        ['leather Fine', 'leather', 'Fine'],
        ['iron', 'iron', 'Basic'],
        ['iron Fine', 'iron', 'Fine'],
      ] as const;
      console.info(
        JSON.stringify(
          {
            armor: armor.map(([name, tier, quality]) => {
              const m = bodyPressure(tier, quality),
                w = bodyPressure(tier, quality, true);
              return {
                name,
                basicPurchase: m.cost,
                armor: m.initialArmor,
                hpLost: m.hpLost,
                hpSavedByWard: m.hpLost - w.hpLost,
                seconds: m.elapsed,
                remainingConditions: m.conditions,
              };
            }),
            offense: (
              [
                ['rough-stone', 'Basic'],
                ['stone-axe', 'Basic'],
                ['stone-axe', 'Fine'],
                ['iron-sword', 'Basic'],
                ['iron-sword', 'Fine'],
                ['ember', 'Basic'],
              ] as const
            ).map(([weapon, quality]) => {
              const m = attackBudget(weapon, quality);
              return {
                weapon,
                quality,
                firstDamage: m.firstDamage,
                hits: m.hits,
                secondsAtCadence: m.elapsed,
                starved: m.starved,
                paid: m.paid,
                remaining: m.remaining,
                condition: m.condition,
                generalXpGain: m.s.xp - 120,
                maxHp: maxHp(m.s),
                magicPractice: m.s.skills.magic - 60,
              };
            }),
            pressure: [5, 9].map((seconds) => ({
              seconds,
              ...warningsDuring(seconds),
            })),
            fights: [0.9, 3.1].flatMap((startDistance) =>
              (['rough-stone', 'stone-axe', 'ember'] as const).flatMap(
                (weapon) =>
                  [false, true].map((responsive) => ({
                    weapon,
                    responsive,
                    startDistance,
                    ...controllerFight(
                      weapon,
                      responsive,
                      undefined,
                      startDistance,
                    ),
                  })),
              ),
            ),
          },
          null,
          2,
        ),
      );
    });
  }
});
