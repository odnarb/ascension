import { describe, expect, it } from 'vitest';
import {
  applyAction,
  maxMana,
  maxStamina,
  newGame,
  parseSave,
} from '../../src/model';
import { activeEquipment, armorMultiplier } from '../../src/equipment';
import {
  absorbGuardImpact,
  attackProfile,
  attackFacesTarget,
  awardMagicHit,
  guardFacesAttacker,
  guardImpactCost,
  hasAttackLineOfSight,
  JUMP,
  jumpEvades,
  spendAttack,
  tickCombatVitals,
} from '../../src/player-combat';
import { WORKS_SITE, uniso } from '../../src/world';

describe('shared combat resources', () => {
  it('uses the same near-edge attack facing in every scene, without changing opening cones', () => {
    const player = { x: 0, y: 0 };
    const facing = { x: 1, y: 0 };
    const atDot = (dot: number) =>
      uniso(dot * 100, Math.sqrt(1 - dot * dot) * 100);
    expect(attackFacesTarget(player, facing, atDot(-0.15), false)).toBe(true);
    expect(attackFacesTarget(player, facing, atDot(-0.15), true)).toBe(false);
    expect(attackFacesTarget(player, facing, atDot(-0.19), false)).toBe(true);
    expect(attackFacesTarget(player, facing, atDot(-0.21), false)).toBe(false);
    expect(attackFacesTarget(player, facing, atDot(-0.09), true)).toBe(true);
    expect(attackFacesTarget(player, facing, atDot(-0.11), true)).toBe(false);
    expect(
      attackFacesTarget(player, { x: 0, y: 0 }, { x: 1, y: 1 }, false),
    ).toBe(false);
  });

  it('rejects melee through cover and incoming boar damage before spending guard stamina or wearing gear', () => {
    const s = newGame();
    Object.assign(s.player, { x: 31.5, y: 26 });
    Object.assign(s.monster, { x: 32.5, y: 26 });
    const before = structuredClone(s);
    const outgoing = applyAction(s, { type: 'damageBoar', amount: 10 });
    expect(outgoing.ok).toBe(false);
    expect(outgoing.state).toBe(s);
    const incoming = applyAction(s, {
      type: 'damage',
      amount: 14,
      blocked: true,
      physicalOrigin: { x: 32.5, y: 26 },
    });
    expect(incoming.ok).toBe(false);
    expect(incoming.state).toBe(s);
    expect(s).toEqual(before);
    const clear = applyAction(s, {
      type: 'damage',
      amount: 14,
      physicalOrigin: { x: 31.5, y: 25 },
    });
    expect(clear.ok).toBe(true);
    expect(clear.state.player.hp).toBeLessThan(s.player.hp);
    for (const x of [NaN, Infinity])
      expect(
        applyAction(s, {
          type: 'damage',
          amount: 14,
          physicalOrigin: { x, y: 26 },
        }).state,
      ).toBe(s);
  });

  it('blocks Ember on actual tree, rock, station and house footprints', () => {
    for (const center of [
      { x: 32, y: 26 },
      { x: 29, y: 25 },
      { x: 28, y: 12 },
      { x: 14, y: 12 },
    ]) {
      expect(
        hasAttackLineOfSight(
          { x: center.x - 1, y: center.y },
          { x: center.x + 1, y: center.y },
          [],
        ),
      ).toBe(false);
    }
    expect(
      hasAttackLineOfSight({ x: 31, y: 26.5 }, { x: 33, y: 26.5 }, []),
    ).toBe(true);
    expect(
      hasAttackLineOfSight({ x: 22, y: 31 }, { x: 24, y: 31 }, [
        { id: 'cottage', kind: 'cottage', x: 23, y: 31, condition: 100 },
      ]),
    ).toBe(false);
  });

  it('does not turn plants, crops, water or scenery yielding to property into invisible spell walls', () => {
    for (const center of [
      { x: 10, y: 17 },
      { x: 23, y: 29 },
      { x: 20, y: 16 },
      { x: 36, y: 30 },
    ]) {
      expect(
        hasAttackLineOfSight(
          { x: center.x - 0.5, y: center.y },
          { x: center.x + 0.5, y: center.y },
          [],
        ),
      ).toBe(true);
    }
    const field = {
      id: 'legacy-field',
      kind: 'field' as const,
      x: 5,
      y: 8,
      condition: 100,
    };
    expect(hasAttackLineOfSight({ x: 4, y: 8 }, { x: 6, y: 8 }, [])).toBe(
      false,
    );
    expect(hasAttackLineOfSight({ x: 4, y: 8 }, { x: 6, y: 8 }, [field])).toBe(
      true,
    );
  });

  it('rejects obstructed hostile casts without applying damage or practice', () => {
    const s = newGame();
    Object.assign(s.player, { x: 31, y: 26 });
    Object.assign(s.monster, { x: 33, y: 26 });
    const before = structuredClone(s);
    const result = applyAction(s, {
      type: 'damageBoar',
      amount: 20,
      magic: true,
    });
    expect(result.ok).toBe(false);
    expect(result.message).toContain('Path blocked');
    expect(result.state).toBe(s);
    expect(s).toEqual(before);
  });

  it('awards ordinary defeat and hit practice atomically once, including across reload', () => {
    const initial = newGame();
    Object.assign(initial.player, {
      x: initial.monster.x - 1,
      y: initial.monster.y,
    });
    const first = applyAction(initial, {
      type: 'damageBoar',
      amount: 20,
      magic: true,
    });
    expect(first.ok).toBe(true);
    expect(first.state.monster.hp).toBe(30);
    expect(first.state.skills.magic).toBe(1);
    expect(first.state.xp).toBe(2);
    expect(first.state.kills).toBe(0);
    expect(initial.monster.hp).toBe(50);
    const won = applyAction(first.state, {
      type: 'damageBoar',
      amount: 30,
      magic: true,
    }).state;
    expect(won.monster.hp).toBe(0);
    expect(won.monster.looted).toBe(false);
    expect(won.kills).toBe(1);
    expect(won.inventory.coin).toBe(initial.inventory.coin + 3);
    expect(won.skills.combat).toBe(12);
    expect(won.skills.magic).toBe(2);
    expect(won.xp).toBe(18);
    const loaded = parseSave(JSON.stringify(won));
    for (const state of [won, loaded]) {
      const repeated = applyAction(state, {
        type: 'damageBoar',
        amount: 50,
        magic: true,
      });
      expect(repeated.ok).toBe(false);
      expect(repeated.state).toBe(state);
      expect(applyAction(state, { type: 'kill' }).state).toBe(state);
    }
  });

  it('rejects invalid, remote and standalone ordinary kills without reward', () => {
    const s = newGame();
    expect(applyAction(s, { type: 'kill' }).ok).toBe(false);
    expect(applyAction(s, { type: 'damageBoar', amount: 50 }).state).toBe(s);
    Object.assign(s.player, { x: s.monster.x, y: s.monster.y });
    for (const amount of [0, -1, NaN, Infinity]) {
      const result = applyAction(s, {
        type: 'damageBoar',
        amount,
        magic: true,
      });
      expect(result.ok).toBe(false);
      expect(result.state).toBe(s);
    }
  });

  it('awards regional and arena magic practice inside the accepted damage transaction', () => {
    const initial = newGame();
    Object.assign(initial.player, {
      x: initial.campaign.regionalBoss.x,
      y: initial.campaign.regionalBoss.y - 0.5,
    });
    const first = applyAction(initial, {
      type: 'damageRegionalBoss',
      amount: 10,
      magic: true,
    });
    expect(first.state.skills.magic).toBe(1);
    expect(first.state.xp).toBe(2);
    const liberated = applyAction(first.state, {
      type: 'damageRegionalBoss',
      amount: 170,
    }).state;
    Object.assign(liberated.player, WORKS_SITE);
    const arena = applyAction(liberated, {
      type: 'enterEncounter',
      id: 'intake-guardian',
    }).state;
    Object.assign(arena.player, {
      x: arena.journey.encounter!.x,
      y: arena.journey.encounter!.y + 0.5,
    });
    const hit = applyAction(arena, {
      type: 'damageEncounter',
      amount: 1,
      magic: true,
    });
    expect(hit.ok).toBe(true);
    expect(hit.state.skills.magic).toBe(arena.skills.magic + 1);
    expect(hit.state.xp).toBe(arena.xp + 2);
    expect(
      applyAction(hit.state, {
        type: 'damageEncounter',
        amount: 0,
        magic: true,
      }).state,
    ).toBe(hit.state);
  });
  it('shares the same jump protection window, with a vulnerable landing', () => {
    expect(JUMP).toEqual({
      cost: 15,
      duration: 0.65,
      vulnerableRecovery: 0.15,
    });
    expect(jumpEvades(0.65)).toBe(true);
    expect(jumpEvades(0.150001)).toBe(true);
    expect(jumpEvades(0.15)).toBe(false);
    expect(jumpEvades(0)).toBe(false);
  });
  it('preserves documented hand damage, costs and character bonuses', () => {
    const s = newGame('orc');
    s.skills.combat = 60;
    expect(attackProfile(s, 'rightHand')).toMatchObject({
      magic: false,
      vital: 'stamina',
      cost: 12,
      damage: 18,
      range: 1.5,
      cooldown: 0.35,
    });
    s.leftHand = 'ember';
    expect(attackProfile(s, 'leftHand')).toMatchObject({
      magic: true,
      vital: 'mana',
      cost: 15,
      damage: 20,
      range: 3.6,
      cooldown: 0.6,
    });
  });

  it.each(['leftHand', 'rightHand'] as const)(
    'rejects insufficient %s resources without wear or XP',
    (hand) => {
      const s = newGame();
      if (hand === 'leftHand') s.leftHand = 'ember';
      const profile = attackProfile(s, hand);
      s.player[profile.vital] = profile.cost - 0.001;
      const before = structuredClone(s);
      expect(spendAttack(s, profile)).toBe(false);
      expect(s).toEqual(before);
      s.player[profile.vital] = profile.cost;
      expect(spendAttack(s, profile)).toBe(true);
      expect(s.player[profile.vital]).toBe(0);
      expect(s.xp).toBe(0);
      expect(s.skills.magic).toBe(0);
      if (!profile.magic)
        expect(activeEquipment(s, hand)?.condition).toBe(99.2);
    },
  );

  it('awards magic practice only for a positive hostile health reduction', () => {
    for (const [before, after] of [
      [0, 0],
      [50, 50],
      [50, 51],
      [50, -1],
      [NaN, 0],
    ]) {
      const s = newGame();
      expect(awardMagicHit(s, before, after)).toBe(false);
      expect(s.skills.magic).toBe(0);
      expect(s.xp).toBe(0);
    }
    const human = newGame();
    human.skills.magic = 40;
    human.xp = 100;
    expect(awardMagicHit(human, 10, 0)).toBe(true);
    expect(human.skills.magic).toBe(41);
    expect(human.xp).toBe(102);
    const elf = newGame('elf');
    awardMagicHit(elf, 10, 1);
    expect(elf.xp).toBe(1);
  });

  it('guard drains stamina, blocks regeneration and requires releasing to recover', () => {
    const s = newGame();
    s.player.mana = 10;
    s.player.stamina = 4;
    const limits = { manaMax: maxMana(s), staminaMax: maxStamina(s) };
    tickCombatVitals(s, 1, { ...limits, guarding: true, recovering: false });
    expect(s.player.stamina).toBe(0);
    expect(s.player.mana).toBe(10);
    tickCombatVitals(s, 1, { ...limits, guarding: true, recovering: false });
    expect(s.player.stamina).toBe(0);
    tickCombatVitals(s, 1, { ...limits, guarding: false, recovering: true });
    expect(s.player.stamina).toBe(0);
    expect(s.player.mana).toBe(10);
    tickCombatVitals(s, 1, { ...limits, guarding: false, recovering: false });
    expect(s.player.stamina).toBe(15);
    expect(s.player.mana).toBe(13);
    tickCombatVitals(s, 100, { ...limits, guarding: false, recovering: false });
    expect(s.player.stamina).toBe(limits.staminaMax);
    expect(s.player.mana).toBe(limits.manaMax);
  });

  it('does not tick dead players, paused time or invalid delta', () => {
    const s = newGame();
    s.player.stamina = 20;
    const options = {
      guarding: false,
      recovering: false,
      manaMax: 60,
      staminaMax: 100,
    };
    for (const dt of [0, -1, NaN, Infinity]) tickCombatVitals(s, dt, options);
    expect(s.player.stamina).toBe(20);
    s.dead = true;
    expect(spendAttack(s, attackProfile(s, 'rightHand'))).toBe(false);
    tickCombatVitals(s, 1, options);
    expect(s.player.stamina).toBe(20);
  });

  it('uses isometric cursor direction and rejects attacks behind the guard', () => {
    const player = { x: 15, y: 15 };
    const right = { x: 1, y: 0 };
    expect(guardFacesAttacker(player, right, { x: 16, y: 15 })).toBe(true);
    expect(guardFacesAttacker(player, right, { x: 15, y: 16 })).toBe(false);
    expect(guardFacesAttacker(player, { x: 0, y: 0 }, player)).toBe(false);
  });

  it('charges each impact atomically, breaks insufficient guard and preserves the original state', () => {
    const initial = newGame();
    initial.player.stamina = 8;
    const multiplier = armorMultiplier(initial);
    const hit = applyAction(initial, {
      type: 'damage',
      amount: 14,
      blocked: true,
    });
    expect(hit.ok).toBe(true);
    expect(hit.state.player.stamina).toBe(0);
    expect(hit.state.player.hp).toBeCloseTo(100 - (14 * multiplier * 3) / 14);
    expect(initial.player.stamina).toBe(8);
    const again = applyAction(hit.state, {
      type: 'damage',
      amount: 14,
      blocked: true,
    });
    expect(again.state.player.hp).toBeCloseTo(
      hit.state.player.hp - 14 * armorMultiplier(hit.state),
    );
    for (const stamina of [0, 7.999]) {
      const s = newGame();
      s.player.stamina = stamina;
      const broken = applyAction(s, {
        type: 'damage',
        amount: 14,
        blocked: true,
      });
      expect(broken.state.player.stamina).toBe(0);
      expect(broken.state.player.hp).toBeCloseTo(100 - 14 * armorMultiplier(s));
    }
    expect(guardImpactCost(30)).toBe(15);
    const s = newGame();
    s.player.stamina = 15;
    expect(absorbGuardImpact(s, 'leftHand', 30)).toBe(true);
    expect(s.player.stamina).toBe(0);
  });

  it('broken shields and zero/invalid damage never pay impact cost or mitigate', () => {
    const s = newGame();
    activeEquipment(s, 'leftHand')!.condition = 0;
    const hit = applyAction(s, { type: 'damage', amount: 14, blocked: true });
    expect(hit.state.player.hp).toBe(86);
    expect(hit.state.player.stamina).toBe(100);
    const intact = newGame();
    expect(
      applyAction(intact, { type: 'damage', amount: 0, blocked: true }).state
        .player.stamina,
    ).toBe(100);
    for (const amount of [-1, NaN, Infinity]) {
      const result = applyAction(intact, {
        type: 'damage',
        amount,
        blocked: true,
      });
      expect(result.ok).toBe(false);
      expect(result.state).toBe(intact);
    }
  });
});
