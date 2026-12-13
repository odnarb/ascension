import { describe, expect, it } from 'vitest';
import { applyAction, maxMana, maxStamina, newGame } from '../../src/model';
import { activeEquipment } from '../../src/equipment';
import {
  ENCOUNTERS,
  WORKS_SITE,
  encounterCombatProfile,
} from '../../src/encounters';
import { newEncounterMotion, stepEncounter } from '../../src/encounter-combat';
import { HERO_GROUND_SPEED } from '../../src/world';
import {
  attackProfile,
  spendAttack,
  SPELLS,
  tickCombatEffects,
  tickCombatVitals,
} from '../../src/player-combat';

// Unit comparisons use prepared local states and the actual controllers and
// resource helpers. No network, simulation speed changes, victory grants or
// claims about earned acquisition/human difficulty are involved.
const DT = 0.01;

function preparedIntake() {
  const s = newGame();
  s.skills.magic = 40;
  s.leftHand = 'ember';
  s.spellAssignments.leftHand = 'rime';
  s.campaign.defeatedBosses = ['woodland-anchor'];
  s.campaign.liberatedRegions = ['woodland-approach'];
  s.campaign.veyrWeakening = 1;
  s.campaign.regionalBoss.hp = 0;
  Object.assign(s.player, WORKS_SITE);
  const entered = applyAction(s, {
    type: 'enterEncounter',
    id: 'intake-guardian',
  });
  expect(entered.ok).toBe(true);
  Object.assign(entered.state.player, { x: 15, y: 17.8 });
  return entered.state;
}

function retreat(id: string, slowSeconds: number) {
  const s = newGame();
  s.combatEffects.encounterSlow = slowSeconds;
  const start = { x: 15, y: 17.8 },
    goal = { x: 19, y: 19 };
  const groundDistance = Math.hypot(goal.x - start.x, goal.y - start.y);
  let motion = newEncounterMotion({ x: 15, y: 12.5 });
  let firstWarning = 0,
    distanceAtThree = 0,
    slowMovementSeconds = 0;
  for (let frame = 1; frame <= 1500; frame++) {
    const time = frame * DT,
      progress = Math.min(1, (time * HERO_GROUND_SPEED) / groundDistance);
    const player = {
      x: start.x + (goal.x - start.x) * progress,
      y: start.y + (goal.y - start.y) * progress,
    };
    tickCombatEffects(s, DT);
    const before = motion;
    motion = stepEncounter(
      motion,
      player,
      DT,
      false,
      id,
      { x: 0, y: 0 },
      s.combatEffects.encounterSlow > 0 ? 0.5 : 1,
    ).motion;
    if (
      s.combatEffects.encounterSlow > 0 &&
      before.phase === 'approach' &&
      Math.hypot(motion.x - before.x, motion.y - before.y) > 0
    )
      slowMovementSeconds += DT;
    if (!firstWarning && motion.phase.endsWith('Warning')) firstWarning = time;
    if (frame === 300)
      distanceAtThree = Math.hypot(motion.x - player.x, motion.y - player.y);
    if (firstWarning && frame >= 500) break;
  }
  return { firstWarning, distanceAtThree, slowMovementSeconds };
}

function wardPressure(withWard: boolean) {
  let s = newGame();
  s.skills.magic = 20;
  s.leftHand = 'ember';
  s.spellAssignments.leftHand = 'ward';
  s.player.hp = 30;
  let cooldown = 0;
  if (withWard) {
    const result = applyAction(s, { type: 'castWard', hand: 'leftHand' });
    expect(result.ok).toBe(true);
    s = result.state;
    cooldown = attackProfile(s, 'leftHand').cooldown;
  }
  const manaAfterCast = s.player.mana;
  let motion = newEncounterMotion({ x: 15, y: 13 });
  const player = { x: 15, y: 16.1 },
    impacts: number[] = [];
  for (let frame = 1; frame <= 600 && !s.dead; frame++) {
    cooldown = Math.max(0, cooldown - DT);
    tickCombatEffects(s, DT);
    tickCombatVitals(s, DT, {
      guarding: false,
      recovering: cooldown > 0,
      manaMax: maxMana(s),
      staminaMax: maxStamina(s),
    });
    const next = stepEncounter(motion, player, DT, false, 'intake-guardian');
    motion = next.motion;
    for (let hit = 0; hit < next.hits; hit++) {
      const before = s.player.hp;
      const result = applyAction(s, {
        type: 'damage',
        amount: 18,
        hostile: true,
      });
      expect(result.ok).toBe(true);
      s = result.state;
      impacts.push(before - s.player.hp);
    }
  }
  return { state: s, manaAfterCast, impacts };
}

function matchedOpportunities(magic: boolean) {
  const s = newGame();
  s.leftHand = 'ember';
  activeEquipment(s, 'rightHand')!.itemId = 'stone-axe';
  let cooldown = 0,
    attacks = 0,
    starved = 0,
    potentialDamage = 0;
  // One opportunity per 3 seconds, for 60 seconds. These are hypothetical hits
  // for budget comparison, not damage applied to an immobile target or XP earned.
  for (let frame = 0; frame < 6000; frame++) {
    cooldown = Math.max(0, cooldown - DT);
    tickCombatVitals(s, DT, {
      guarding: false,
      recovering: cooldown > 0,
      manaMax: maxMana(s),
      staminaMax: maxStamina(s),
    });
    if (frame % 300 !== 0) continue;
    const profile = attackProfile(s, magic ? 'leftHand' : 'rightHand');
    if (spendAttack(s, profile)) {
      attacks++;
      potentialDamage += profile.damage;
      cooldown = profile.cooldown;
    } else starved++;
  }
  return { s, attacks, starved, potentialDamage };
}

describe('controlled spell tactics (unit, local functions only)', () => {
  it('accepts a paid Rime hit beyond every guardian engagement radius while Ember stays shorter', () => {
    const s = preparedIntake();
    const profile = attackProfile(s, 'leftHand');
    expect(profile.range).toBe(5.5);
    for (const encounter of ENCOUNTERS)
      expect(profile.range).toBeGreaterThan(
        encounterCombatProfile(encounter.id).engageRange,
      );
    expect(SPELLS.ember.range).toBe(3.6);
    expect(spendAttack(s, profile)).toBe(true);
    const result = applyAction(s, {
      type: 'damageEncounter',
      amount: profile.damage,
      spell: 'rime',
    });
    expect(result.ok).toBe(true);
    expect(result.state.journey.encounter!.hp).toBe(210);
    expect(result.state.combatEffects.encounterSlow).toBe(3);
    expect(result.state.player.mana).toBe(42);
    expect(result.state.skills.magic).toBe(41);
    const distant = preparedIntake();
    distant.player.y = 18.001; // 5.501 tiles from the boss: outside Rime reach.
    expect(
      applyAction(distant, {
        type: 'damageEncounter',
        amount: 10,
        spell: 'rime',
      }).state,
    ).toBe(distant);
  });

  it.each(ENCOUNTERS.map((encounter) => encounter.id))(
    'Rime buys measurable retreat time against %s without changing its attack geometry',
    (id) => {
      const control = retreat(id, 0),
        rime = retreat(id, SPELLS.rime.duration);
      expect(control.firstWarning).toBeGreaterThan(0);
      expect(rime.firstWarning - control.firstWarning).toBeGreaterThan(1.4);
      expect(rime.firstWarning - control.firstWarning).toBeLessThan(1.6);
      expect(rime.slowMovementSeconds).toBeGreaterThan(2.9);
      expect(rime.distanceAtThree).toBeGreaterThan(
        control.distanceAtThree + 0.8,
      );
    },
  );

  it('a late Intake cast can still expire entirely during committed warning, charge and recovery', () => {
    const initial = stepEncounter(
      newEncounterMotion({ x: 15, y: 13 }),
      { x: 15, y: 16.1 },
      0.001,
    ).motion;
    expect(initial.phase).toBe('lineWarning');
    const run = (slow: number) => {
      const state = newGame();
      state.combatEffects.encounterSlow = slow;
      let motion = initial;
      for (let frame = 1; frame <= 300; frame++) {
        const progress = Math.min(1, (frame * DT) / 1.02);
        const player = { x: 15 + 4 * progress, y: 16.1 + 2.9 * progress };
        tickCombatEffects(state, DT);
        motion = stepEncounter(
          motion,
          player,
          DT,
          false,
          'intake-guardian',
          { x: 0, y: 0 },
          state.combatEffects.encounterSlow > 0 ? 0.5 : 1,
        ).motion;
      }
      return { motion, remaining: state.combatEffects.encounterSlow };
    };
    const control = run(0),
      late = run(SPELLS.rime.duration);
    expect(late.motion).toEqual(control.motion);
    expect(late.motion.phase).toBe('recover');
    expect(late.remaining).toBeLessThan(1e-10);
  });

  it('one costly Ward changes the outcome of two real controller impacts but leaves the second hit unprotected', () => {
    const control = wardPressure(false),
      ward = wardPressure(true);
    expect(control.impacts).toHaveLength(2);
    expect(control.state.dead).toBe(true);
    expect(ward.impacts).toHaveLength(2);
    expect(ward.impacts[0]).toBeCloseTo(10.8, 8);
    expect(ward.impacts[1]).toBe(18);
    expect(ward.state.player.hp).toBeCloseTo(1.2);
    expect(ward.state.dead).toBe(false);
    expect(ward.manaAfterCast).toBe(control.manaAfterCast - 22);
    expect(ward.state.combatEffects.ward).toBe(0);
    expect(ward.state.skills.magic).toBe(21);
    expect(ward.state.xp).toBe(0);
  });

  it('supports the same deliberate attack windows while retaining mana pressure, wear and unchanged damage rules', () => {
    const melee = matchedOpportunities(false),
      caster = matchedOpportunities(true);
    expect(melee.attacks).toBe(20);
    expect(caster.attacks).toBe(20);
    expect(melee.starved).toBe(0);
    expect(caster.starved).toBe(0);
    expect(caster.s.player.mana).toBeGreaterThan(40);
    expect(caster.s.player.mana).toBeLessThan(55);
    expect(melee.s.player.stamina).toBe(100);
    expect(activeEquipment(melee.s, 'rightHand')!.condition).toBe(84);
    expect(melee.potentialDamage).toBe(344);
    expect(caster.potentialDamage).toBe(400);
    expect(caster.s.skills.magic).toBe(0);
    expect(caster.s.xp).toBe(0);
  });

  it('an exhausted caster still pays regeneration time and recovery; holding guard does not replenish mana', () => {
    const s = newGame();
    s.leftHand = 'ember';
    s.player.mana = 0;
    const options = {
      guarding: false,
      recovering: false,
      manaMax: maxMana(s),
      staminaMax: maxStamina(s),
    };
    const ember = attackProfile(s, 'leftHand');
    tickCombatVitals(s, 2.49, options);
    expect(spendAttack(s, ember)).toBe(false);
    tickCombatVitals(s, 0.01, options);
    expect(spendAttack(s, ember)).toBe(true);
    expect(s.player.mana).toBeCloseTo(0);
    tickCombatVitals(s, ember.cooldown, { ...options, recovering: true });
    expect(s.player.mana).toBeCloseTo(0);
    tickCombatVitals(s, 2, { ...options, guarding: true });
    expect(s.player.mana).toBeCloseTo(0);
    expect(s.player.stamina).toBe(90);
  });
});
