import { describe, expect, it } from 'vitest';
import {
  applyAction,
  maxHp,
  maxMana,
  maxStamina,
  newGame,
  parseSave,
} from '../../src/model';
import {
  activeEquipment,
  armorMultiplier,
  effectiveStat,
} from '../../src/equipment';
import { type ItemId } from '../../src/items';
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
  defaultCombatEffects,
  defaultSpellAssignments,
  SPELLS,
  spellUnlocked,
  tickCombatEffects,
  tickCombatVitals,
  validCombatEffects,
  validSpellAssignments,
  WEAPON_PROFILES,
  weaponFamily,
} from '../../src/player-combat';
import { WORKS_SITE, uniso } from '../../src/world';

describe('shared combat resources', () => {
  it('changes weapon reach and recovery by family while keeping catalog damage and quality', () => {
    const s = newGame();
    const item = activeEquipment(s, 'rightHand')!;
    for (const [id, family, cost, cooldown, range, angle] of [
      ['rough-stone', 'stone', 10, 0.5, 1, 85],
      ['wooden-club', 'club', 10, 0.5, 1.4, 85],
      ['stone-knife', 'knife', 8, 0.32, 1.1, 65],
      ['bronze-sword', 'sword', 12, 0.45, 1.5, 85],
      ['iron-axe', 'axe', 16, 0.6, 1.4, 85],
      ['stone-pickaxe', 'pickaxe', 16, 0.7, 1.2, 75],
      ['iron-spear', 'spear', 16, 0.65, 2.2, 25],
    ] as const) {
      item.itemId = id satisfies ItemId;
      item.quality = 'Fine';
      item.condition = 65;
      expect(weaponFamily(s, 'rightHand')).toBe(family);
      expect(attackProfile(s, 'rightHand')).toMatchObject({
        family,
        cost,
        cooldown,
        range,
        aimHalfAngle: angle,
        damage: effectiveStat(item, 'damage'),
      });
    }
    item.condition = 0;
    expect(attackProfile(s, 'rightHand')).toMatchObject({
      family: 'unarmed',
      damage: 4,
      cost: 6,
      cooldown: 0.35,
      range: 0.8,
    });
    delete s.equipmentSlots.rightHand;
    expect(weaponFamily(s, 'rightHand')).toBe('unarmed');
  });

  it('makes selected combat and conservation perks affect actual spend, recovery and wear', () => {
    const s = newGame();
    s.mastery.selected = [
      'measured-strikes',
      'duelist',
      'tempered-edge',
      'conservation',
    ];
    const physical = attackProfile(s, 'rightHand');
    expect(physical.cost).toBe(8);
    expect(physical.cooldown).toBeCloseTo(0.425);
    expect(spendAttack(s, physical)).toBe(true);
    expect(s.player.stamina).toBe(92);
    expect(activeEquipment(s, 'rightHand')!.condition).toBe(99.4);
    s.leftHand = 'ember';
    expect(attackProfile(s, 'leftHand')).toMatchObject({
      cost: 13,
      cooldown: 0.6,
    });
    s.mastery.selected = ['measured-strikes', 'bulwark'];
    s.leftHand = 'shield';
    s.player.stamina = 6;
    expect(guardImpactCost(14, s)).toBe(6);
    expect(absorbGuardImpact(s, 'leftHand', 14)).toBe(true);
    expect(s.player.stamina).toBe(0);
  });

  it('gates tactical spells by earned magic XP and leaves locked or self-only offensive attempts untouched', () => {
    const s = newGame();
    s.leftHand = 'ember';
    s.spellAssignments.leftHand = 'rime';
    s.skills.magic = 39;
    expect(spellUnlocked(s, 'rime')).toBe(false);
    const before = structuredClone(s);
    expect(spendAttack(s, attackProfile(s, 'leftHand'))).toBe(false);
    expect(s).toEqual(before);
    s.skills.magic = 40;
    expect(spellUnlocked(s, 'rime')).toBe(true);
    expect(attackProfile(s, 'leftHand')).toMatchObject({
      spell: 'rime',
      damage: 10,
      cost: 18,
      cooldown: 0.8,
      range: 5.5,
    });
    expect(spendAttack(s, attackProfile(s, 'leftHand'))).toBe(true);
    expect(s.skills.magic).toBe(40);
    expect(s.player.mana).toBe(before.player.mana - 18);
    s.spellAssignments.leftHand = 'ward';
    const wardBefore = structuredClone(s);
    expect(spendAttack(s, attackProfile(s, 'leftHand'))).toBe(false);
    expect(s).toEqual(wardBefore);
    s.skills.magic = 19;
    expect(spellUnlocked(s, 'ward')).toBe(false);
    s.skills.magic = 20;
    expect(spellUnlocked(s, 'ward')).toBe(true);
    expect(SPELLS.ward.duration).toBe(3);
  });

  it('validates saved spell choices and bounded remaining effect durations', () => {
    expect(validSpellAssignments(defaultSpellAssignments())).toBe(true);
    expect(validSpellAssignments({ leftHand: 'ward', rightHand: 'rime' })).toBe(
      true,
    );
    for (const invalid of [
      null,
      [],
      { leftHand: 'ember' },
      { leftHand: 'other', rightHand: 'ember' },
      { ...defaultSpellAssignments(), extra: 'ember' },
    ])
      expect(validSpellAssignments(invalid)).toBe(false);
    expect(validCombatEffects(defaultCombatEffects())).toBe(true);
    expect(
      validCombatEffects({
        ward: 5,
        regionalSlow: 6,
        encounterSlow: 6,
      }),
    ).toBe(true);
    for (const invalid of [
      null,
      [],
      {},
      { ...defaultCombatEffects(), ward: 5.001 },
      { ...defaultCombatEffects(), boarSlow: 6.001 },
      { ...defaultCombatEffects(), encounterSlow: -1 },
      { ...defaultCombatEffects(), regionalSlow: NaN },
      { ...defaultCombatEffects(), ward: Infinity },
    ])
      expect(validCombatEffects(invalid)).toBe(false);
  });

  it('expires temporary effects by active delta even when the campaign refuge clock is frozen', () => {
    const s = newGame();
    s.journey.location = 'refuge';
    s.combatEffects = {
      ward: 3,
      regionalSlow: 3,
      encounterSlow: 6,
    };
    s.boars[0].slow = 3;
    const clock = s.clock;
    for (const dt of [0, -1, NaN, Infinity]) tickCombatEffects(s, dt);
    expect(s.combatEffects.ward).toBe(3);
    tickCombatEffects(s, 2);
    expect(s.combatEffects).toEqual({
      ward: 1,
      regionalSlow: 1,
      encounterSlow: 4,
    });
    expect(s.clock).toBe(clock);
    expect(s.boars[0].slow).toBe(1);
    tickCombatEffects(s, 3);
    expect(s.combatEffects).toEqual({
      ward: 0,
      regionalSlow: 0,
      encounterSlow: 1,
    });
    expect(s.boars[0].slow).toBe(0);
    s.dead = true;
    tickCombatEffects(s, 1);
    expect(s.combatEffects.encounterSlow).toBe(1);
  });

  it('makes the spear a precise thrust while broad weapons and Ember retain their own cones', () => {
    const player = { x: 0, y: 0 };
    const facing = { x: 1, y: 0 };
    const atAngle = (degrees: number) =>
      uniso(
        Math.cos((degrees * Math.PI) / 180) * 100,
        Math.sin((degrees * Math.PI) / 180) * 100,
      );
    expect(
      attackFacesTarget(player, facing, atAngle(24.99), WEAPON_PROFILES.spear),
    ).toBe(true);
    expect(
      attackFacesTarget(player, facing, atAngle(25.01), WEAPON_PROFILES.spear),
    ).toBe(false);
    expect(
      attackFacesTarget(player, facing, atAngle(84.99), WEAPON_PROFILES.sword),
    ).toBe(true);
    expect(
      attackFacesTarget(player, facing, atAngle(85.01), WEAPON_PROFILES.sword),
    ).toBe(false);
    const s = newGame();
    s.leftHand = 'ember';
    expect(
      attackFacesTarget(
        player,
        facing,
        atAngle(95),
        attackProfile(s, 'leftHand'),
      ),
    ).toBe(true);
    expect(
      attackFacesTarget(
        player,
        facing,
        atAngle(96),
        attackProfile(s, 'leftHand'),
      ),
    ).toBe(false);
    expect(
      attackFacesTarget(
        player,
        { x: 0, y: 0 },
        { x: 1, y: 1 },
        WEAPON_PROFILES.sword,
      ),
    ).toBe(false);
  });

  it('rejects melee through cover and incoming boar damage before spending guard stamina or wearing gear', () => {
    const s = newGame();
    Object.assign(s.player, { x: 31.5, y: 26 });
    Object.assign(s.boars[0], { x: 32.5, y: 26 });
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
    Object.assign(s.boars[0], { x: 33, y: 26 });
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
      x: initial.boars[0].x - 1,
      y: initial.boars[0].y,
    });
    const first = applyAction(initial, {
      type: 'damageBoar',
      amount: 20,
      magic: true,
    });
    expect(first.ok).toBe(true);
    expect(first.state.boars[0].hp).toBe(30);
    expect(first.state.skills.magic).toBe(1);
    expect(first.state.xp).toBe(0);
    expect(first.state.kills).toBe(0);
    expect(initial.boars[0].hp).toBe(50);
    const won = applyAction(first.state, {
      type: 'damageBoar',
      amount: 30,
      magic: true,
    }).state;
    expect(won.boars[0].hp).toBe(0);
    expect(won.boars[0].looted).toBe(false);
    expect(won.kills).toBe(1);
    expect(won.inventory.coin).toBe(initial.inventory.coin + 3);
    expect(won.skills.combat).toBe(12);
    expect(won.skills.magic).toBe(2);
    expect(won.xp).toBe(14);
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
    Object.assign(s.player, { x: s.boars[0].x, y: s.boars[0].y });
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
    expect(first.state.xp).toBe(0);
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
    expect(hit.state.xp).toBe(arena.xp);
    expect(
      applyAction(hit.state, {
        type: 'damageEncounter',
        amount: 0,
        magic: true,
      }).state,
    ).toBe(hit.state);
  });
  it('rewards the same victory equally regardless of spell hit splitting, while retaining skill practice', () => {
    for (const race of ['human', 'elf'] as const) {
      const outcomes = [1, 2, 10].map((hits) => {
        let s = newGame(race);
        s.xp = 119;
        Object.assign(s.player, { x: s.boars[0].x, y: s.boars[0].y });
        for (let i = 0; i < hits; i++) {
          const result = applyAction(s, {
            type: 'damageBoar',
            amount: 50 / hits,
            magic: true,
          });
          expect(result.ok).toBe(true);
          s = result.state;
        }
        expect(s.skills.magic).toBe(hits);
        expect(s.player.hp).toBe(newGame(race).player.hp);
        expect(parseSave(JSON.stringify(s))).toEqual(s);
        return {
          xp: s.xp,
          combat: s.skills.combat,
          kills: s.kills,
          hpMax: maxHp(s),
        };
      });
      expect(outcomes[0]).toEqual(outcomes[1]);
      expect(outcomes[0]).toEqual(outcomes[2]);
      expect(outcomes[0].xp).toBe(119 + (race === 'human' ? 14 : 12));
    }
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
      cost: 10,
      damage: 18,
      range: 1,
      cooldown: 0.5,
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
    expect(human.xp).toBe(100);
    const elf = newGame('elf');
    awardMagicHit(elf, 10, 1);
    expect(elf.xp).toBe(0);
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
    expect(s.player.mana).toBe(16);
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
