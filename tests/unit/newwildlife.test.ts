import { describe, expect, it } from 'vitest';
import { applyAction, newGame, type State } from '../../src/model';
import { BOAR_DEFINITIONS, boarById, newBoars } from '../../src/wildlife';
import { clearCombatEffects, tickCombatEffects } from '../../src/player-combat';
import { WORKS_SITE } from '../../src/world';

function target(id: string) {
  const state = newGame('dwarf');
  state.started = true;
  state.clock = 120;
  const boar = boarById(state, id)!;
  boar.hp = 50;
  boar.looted = false;
  Object.assign(state.player, { x: boar.x, y: boar.y });
  return state;
}

describe('independent ordinary boars (unit; no network)', () => {
  it('keeps the original alive and gives new territories no first-arrival exemption', () => {
    const boars = newBoars();
    expect(boars.map(({ id, home }) => ({ id, home }))).toEqual(
      BOAR_DEFINITIONS.map(({ id, home }) => ({ id, home })),
    );
    expect(boars[0]).toMatchObject({ id: 'boar', hp: 50, looted: false });
    for (const boar of boars.slice(1))
      expect(boar).toMatchObject({
        hp: 0,
        looted: true,
        defeatedAt: -9999,
        slow: 0,
      });
    boars[1].home.x++;
    expect(newBoars()[1].home).toEqual(BOAR_DEFINITIONS[1].home);
    expect(boarById({ boars }, 'missing')).toBeUndefined();
  });

  it.each(BOAR_DEFINITIONS)(
    'awards $id once and leaves the other two records unchanged',
    ({ id }) => {
      const state = target(id);
      const before = structuredClone(state);
      const hit = applyAction(state, { type: 'damageBoar', id, amount: 500 });
      expect(hit.ok, hit.message).toBe(true);
      const fallen = boarById(hit.state, id)!;
      expect(fallen).toMatchObject({
        hp: 0,
        looted: false,
        defeatedAt: 120,
        slow: 0,
      });
      expect(hit.state.boars.filter((boar) => boar.id !== id)).toEqual(
        before.boars.filter((boar) => boar.id !== id),
      );
      expect(hit.state.kills).toBe(1);
      expect(hit.state.inventory.coin).toBe(3);
      expect(hit.state.xp).toBe(12);
      expect(hit.state.skills.combat).toBe(12);
      expect(hit.state.civ.safety).toBe(before.civ.safety + 10);
      expect(hit.state.greatness).toBe(5);
      const repeat = applyAction(hit.state, {
        type: 'damageBoar',
        id,
        amount: 500,
      });
      expect(repeat.ok).toBe(false);
      expect(repeat.state).toBe(hit.state);
      const harvest = applyAction(hit.state, { type: 'harvestRemains', id });
      expect(harvest.ok).toBe(true);
      expect(harvest.state.inventory).toMatchObject({
        meat: 3,
        hide: 2,
        coin: 3,
      });
      expect(boarById(harvest.state, id)!.looted).toBe(true);
      const harvestedAgain = applyAction(harvest.state, {
        type: 'harvestRemains',
        id,
      });
      expect(harvestedAgain.ok).toBe(false);
      expect(harvestedAgain.state).toBe(harvest.state);
      expect(state).toEqual(before);
    },
  );

  it('preserves the historical human experience bonus and optional original-boar action ID', () => {
    const state = target('boar');
    state.race = 'human';
    expect(
      applyAction(state, { type: 'damageBoar', amount: 50 }).state.xp,
    ).toBe(14);
  });

  it('a final hit creates fresh remains even when an accepted legacy record was alive and looted', () => {
    const state = target('boar-north');
    state.boars[1].looted = true;
    const result = applyAction(state, {
      type: 'damageBoar',
      id: 'boar-north',
      amount: 50,
    });
    expect(result.ok).toBe(true);
    expect(result.state.boars[1].looted).toBe(false);
  });

  it.each(['unknown', 'remote', 'cliff', 'away'] as const)(
    'rejects a %s harvest without changing any state',
    (failure) => {
      const state = target('boar-north');
      state.boars[1].hp = 0;
      let id = 'boar-north';
      if (failure === 'unknown') id = 'missing';
      if (failure === 'remote') state.player.x += 2;
      if (failure === 'cliff') {
        Object.assign(state.player, { x: 37.4, y: 14 });
        Object.assign(state.boars[1], { x: 38.2, y: 14 });
      }
      if (failure === 'away') state.journey.location = 'arena';
      const before = structuredClone(state);
      const result = applyAction(state, { type: 'harvestRemains', id });
      expect(result.ok).toBe(false);
      expect(result.state).toBe(state);
      expect(state).toEqual(before);
    },
  );

  it('rejects an unknown damage ID instead of falling back to the nearby original', () => {
    const state = target('boar');
    const result = applyAction(state, {
      type: 'damageBoar',
      id: 'missing',
      amount: 50,
    });
    expect(result.ok).toBe(false);
    expect(result.state).toBe(state);
  });

  it('applies Rime only to its target and ticks and clears every individual timer', () => {
    let state = target('boar-west');
    state.skills.magic = 40;
    state.boars[0].slow = 2;
    state.boars[1].slow = 3;
    state = applyAction(state, {
      type: 'damageBoar',
      id: 'boar-west',
      spell: 'rime',
      amount: 1,
    }).state;
    expect(state.boars.map(({ slow }) => slow)).toEqual([2, 3, 3]);
    expect(state.skills.magic).toBe(41);
    tickCombatEffects(state, 1);
    expect(state.boars.map(({ slow }) => slow)).toEqual([1, 2, 2]);
    state.combatEffects.ward = 2;
    clearCombatEffects(state);
    expect(state.boars.map(({ slow }) => slow)).toEqual([0, 0, 0]);
    expect(Object.values(state.combatEffects)).toEqual([0, 0, 0]);
  });

  it.each(BOAR_DEFINITIONS)(
    'includes $id in sleep and mastery threats',
    ({ id }) => {
      const state = target(id);
      state.skills.combat = 30;
      state.player.hp = 1;
      for (const action of [
        { type: 'sleep' },
        { type: 'choosePerk', id: 'steadfast' },
        { type: 'respecMastery' },
      ] as const) {
        const result = applyAction(state, action);
        expect(result.ok).toBe(false);
        expect(result.state).toBe(state);
        expect(result.message).toMatch(/nearby threats/);
      }
    },
  );

  it('safe sleep retains all remains and clocks while clearing all slow effects', () => {
    const state: State = newGame();
    for (const boar of state.boars) {
      boar.hp = 0;
      boar.looted = false;
      boar.slow = 2;
    }
    const slept = applyAction(state, { type: 'sleep' });
    expect(slept.ok).toBe(true);
    expect(slept.state.boars).toEqual(
      state.boars.map((boar) => ({ ...boar, slow: 0 })),
    );
    expect(slept.state.clock).toBe(4320);
  });

  it('clears individual slow effects when entering an encounter', () => {
    let state = newGame();
    Object.assign(state.player, state.campaign.regionalBoss);
    const victory = applyAction(state, {
      type: 'damageRegionalBoss',
      amount: 180,
    });
    expect(victory.ok, victory.message).toBe(true);
    state = victory.state;
    Object.assign(state.player, WORKS_SITE);
    state.boars.forEach((boar) => {
      boar.slow = 3;
    });
    state.combatEffects.ward = 2;
    const entered = applyAction(state, {
      type: 'enterEncounter',
      id: 'intake-guardian',
    });
    expect(entered.ok, entered.message).toBe(true);
    expect(entered.state.boars.map(({ slow }) => slow)).toEqual([0, 0, 0]);
    expect(entered.state.combatEffects.ward).toBe(0);
    expect(state.boars.map(({ slow }) => slow)).toEqual([3, 3, 3]);
  });
});
