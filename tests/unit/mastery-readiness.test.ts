import { describe, expect, it } from 'vitest';
import { AUREN_SITE } from '../../src/encounters';
import { PERKS } from '../../src/mastery';
import { masteryReadiness } from '../../src/mastery-readiness';
import { applyAction, newGame, parseSave, type State } from '../../src/model';
import { preservationPlan, preserveLife } from '../../src/continuity';
import { boarHome, WOODLAND_ARENA } from '../../src/world';

function practiced() {
  const s = newGame();
  Object.assign(s.player, AUREN_SITE);
  s.skills.combat = 60;
  return s;
}

describe('derived mastery readiness (unit; no network)', () => {
  it.each([
    [19, 0, 0],
    [20, 1, 1],
    [59, 1, 1],
    [60, 2, 1],
  ])('counts earned tiers at %i XP', (xp, earned, ready) => {
    const s = practiced();
    s.skills.combat = xp;
    expect(masteryReadiness(s)).toMatchObject({
      earned,
      ready,
      skills: {
        combat: {
          earned,
          ready,
          reason: xp === 60 ? 'Select a 20-XP combat perk first.' : '',
        },
        magic: { earned: 0, ready: 0, reason: '' },
      },
    });
  });

  it.each(['steadfast', 'measured-strikes'] as const)(
    'treats %s as the first-tier selection and derives its prerequisite',
    (id) => {
      const s = practiced();
      s.mastery.selected = [id];
      s.skills.combat = 59;
      expect(masteryReadiness(s).skills.combat).toEqual({
        earned: 0,
        ready: 0,
        reason: '',
      });
      s.skills.combat = 60;
      expect(masteryReadiness(s).skills.combat).toEqual({
        earned: 1,
        ready: 1,
        reason: '',
      });
      s.mastery.selected.push('duelist');
      expect(masteryReadiness(s)).toMatchObject({ earned: 0, ready: 0 });
    },
  );

  it('counts each skill tier once, rather than each offered alternative', () => {
    const s = practiced();
    for (const skill of Object.keys(s.skills) as (keyof State['skills'])[])
      s.skills[skill] = 60;
    const result = masteryReadiness(s);
    expect(result.earned).toBe(12);
    expect(result.ready).toBe(6);
    for (const skill of Object.values(result.skills))
      expect(skill).toMatchObject({ earned: 2, ready: 1 });
    s.mastery.selected = PERKS.filter(
      (perk, index) =>
        perk.threshold === 20 &&
        PERKS.findIndex((other) => other.skill === perk.skill) === index,
    ).map((perk) => perk.id);
    expect(masteryReadiness(s)).toMatchObject({ earned: 6, ready: 6 });
  });

  it('explains death and saved summaries before nearby overworld threats', () => {
    const s = practiced();
    Object.assign(s.player, boarHome);
    s.journey.summary = preserveLife(s, preservationPlan(s)!);
    s.dead = true;
    expect(masteryReadiness(s).skills.combat).toEqual({
      earned: 2,
      ready: 0,
      reason: 'This life has ended.',
    });
    s.dead = false;
    expect(masteryReadiness(s).skills.combat.reason).toBe(
      'Continue the saved life summary first.',
    );
  });

  it.each(['arena', 'refuge'] as const)(
    'explains the %s location restriction before stale overworld threats',
    (location) => {
      const s = practiced();
      s.journey.location = location;
      Object.assign(s.player, boarHome);
      expect(masteryReadiness(s).skills.combat).toEqual({
        earned: 2,
        ready: 0,
        reason: 'Return home or clear this refuge to select earned perks.',
      });
    },
  );

  it('blocks readiness during an encounter even with a home location', () => {
    const s = practiced();
    s.journey.encounter = {
      id: 'intake-guardian',
      hp: 100,
      x: 15,
      y: 12.5,
    };
    expect(masteryReadiness(s).skills.combat).toEqual({
      earned: 2,
      ready: 0,
      reason: 'Return home or clear this refuge to select earned perks.',
    });
  });

  it('retains earned choices while the nearby boar blocks selection', () => {
    const s = practiced();
    Object.assign(s.player, boarHome);
    expect(masteryReadiness(s).skills.combat).toEqual({
      earned: 2,
      ready: 0,
      reason: 'Move away from nearby threats to change mastery.',
    });
    expect(applyAction(s, { type: 'choosePerk', id: 'steadfast' }).ok).toBe(
      false,
    );
    s.boars[0].hp = 0;
    expect(masteryReadiness(s)).toMatchObject({ earned: 2, ready: 1 });
    expect(applyAction(s, { type: 'choosePerk', id: 'steadfast' }).ok).toBe(
      true,
    );
  });

  it('restores readiness when the regional threat is defeated', () => {
    const s = practiced();
    s.player.x = (WOODLAND_ARENA.minX + WOODLAND_ARENA.maxX) / 2;
    s.player.y = (WOODLAND_ARENA.minY + WOODLAND_ARENA.maxY) / 2;
    expect(masteryReadiness(s).skills.combat).toEqual({
      earned: 2,
      ready: 0,
      reason: 'Move away from nearby threats to change mastery.',
    });
    s.campaign.regionalBoss.hp = 0;
    expect(masteryReadiness(s)).toMatchObject({ earned: 2, ready: 1 });
  });

  it('recomputes after selection, free respec and parsed save reload', () => {
    let s = practiced();
    for (const id of ['measured-strikes', 'duelist'] as const) {
      const result = applyAction(s, { type: 'choosePerk', id });
      expect(result.ok, result.message).toBe(true);
      s = result.state;
    }
    expect(masteryReadiness(parseSave(JSON.stringify(s)))).toMatchObject({
      earned: 0,
      ready: 0,
    });
    const reset = applyAction(s, { type: 'respecMastery' });
    expect(reset.ok, reset.message).toBe(true);
    const reloaded = parseSave(JSON.stringify(reset.state));
    expect(masteryReadiness(reloaded)).toMatchObject({ earned: 2, ready: 1 });
    expect(reloaded.skills.combat).toBe(60);
    expect(reloaded.mastery.selected).toEqual([]);
  });

  it('does not mutate state, selected choices or nested objects when probing', () => {
    const s = practiced();
    s.skills.magic = 60;
    s.mastery.selected.push('deep-well');
    const before = structuredClone(s);
    Object.freeze(s.mastery.selected);
    Object.freeze(s.mastery);
    Object.freeze(s.skills);
    Object.freeze(s.journey);
    Object.freeze(s.player);
    Object.freeze(s);
    const first = masteryReadiness(s);
    expect(first).toMatchObject({ earned: 3, ready: 2 });
    expect(masteryReadiness(s)).toEqual(first);
    expect(s).toEqual(before);
  });
});
