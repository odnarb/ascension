import { describe, expect, it } from 'vitest';
import { safeToSleep } from '../../src/rest-safety';
import {
  applyAction,
  newGame,
  maxHp,
  maxMana,
  maxStamina,
} from '../../src/model';

describe('safe one-day rest', () => {
  for (const kind of ['ordinary', 'regional'] as const) {
    for (const offset of [3.999, 4, 4.001]) {
      it(`${kind} threat uses the same four-tile boundary at ${offset}`, () => {
        const state = newGame();
        state.started = true;
        const threat =
          kind === 'ordinary' ? state.boars[0] : state.campaign.regionalBoss;
        Object.assign(threat, {
          x: state.player.x + offset,
          y: state.player.y,
        });
        const before = structuredClone(state);
        const safe = safeToSleep(state.player, [
          state.boars[0],
          state.campaign.regionalBoss,
        ]);
        const result = applyAction(state, { type: 'sleep' });
        expect(safe).toBe(offset >= 4);
        expect(result.ok).toBe(safe);
        expect(state).toEqual(before);
        if (!safe) {
          expect(result.state).toBe(state);
          expect(result.message).toContain('nearby threats');
        }
      });
    }
  }

  it('ignores a defeated nearby threat, preserves remains and supplies no work', () => {
    const state = newGame();
    state.started = true;
    Object.assign(state.boars[0], {
      x: state.player.x,
      y: state.player.y,
      hp: 0,
      looted: false,
    });
    state.boars[0].defeatedAt = state.clock;
    state.buildings.push({
      id: 'in-progress',
      kind: 'field',
      x: 15,
      y: 21,
      condition: 100,
      construction: { workSeconds: 6 },
    });
    state.player.hp = state.player.mana = state.player.stamina = 1;
    state.resources['tree-0'] = state.clock + 20;
    const result = applyAction(state, { type: 'sleep' });
    expect(result.ok).toBe(true);
    expect(result.state.clock - state.clock).toBe(4320);
    expect(result.state.day - state.day).toBe(1);
    expect(result.state.journey.calendarSeconds).toBe(
      state.journey.calendarSeconds,
    );
    expect(result.state.player).toMatchObject({
      hp: maxHp(state),
      mana: maxMana(state),
      stamina: maxStamina(state),
    });
    expect(result.state.boars[0]).toEqual(state.boars[0]);
    expect(result.state.boars[0].defeatedAt).toBe(state.boars[0].defeatedAt);
    expect(result.state.buildings).toEqual(state.buildings);
    expect(result.state.resources).toEqual(state.resources);
    expect(result.state.resources['tree-0']).toBeLessThan(result.state.clock);
    expect(result.state.campaign).toEqual(state.campaign);
  });

  it('cannot use sleep outside home or during a terminal life', () => {
    for (const dead of [false, true]) {
      const state = newGame();
      state.dead = dead;
      if (!dead) state.journey.location = 'arena';
      const result = applyAction(state, { type: 'sleep' });
      expect(result.ok).toBe(false);
      expect(result.state).toBe(state);
    }
  });

  it('lifespan expiry during sleep does not unlock a boss or create a descendant', () => {
    const state = newGame();
    state.age = 99;
    state.journey.ageDays = 364;
    const result = applyAction(state, { type: 'sleep' });
    expect(result.ok).toBe(true);
    expect(result.state.dead).toBe(true);
    expect(result.state.campaign).toEqual(state.campaign);
    expect(result.state.journey.summary).toBeNull();
    expect(result.state.name).toBe(state.name);
  });
});
