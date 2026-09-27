import { describe, it, expect } from 'vitest';
import {
  newGame,
  applyAction,
  heir,
  canAdvance,
  parseSave,
  RACES,
  maxHp,
  type State,
  type Action,
} from '../../src/model';
import { trader } from '../../src/world';
import { standByResource } from './helpers/world-actions';
function act(s: State, a: Action) {
  const r = applyAction(s, a);
  expect(r.ok, r.message).toBe(true);
  return r.state;
}
function finish(s: State, id: string, seconds: number) {
  const building = s.buildings.find((b) => b.id === id)!;
  s.player.x = building.x;
  s.player.y = building.y - 1;
  for (let frame = 0; frame < seconds * 10; frame++)
    s = act(s, { type: 'workConstruction', id, seconds: 0.1 });
  return s;
}
function village() {
  let s = newGame();
  s.started = true;
  for (let i = 0; i < 20; i++) {
    standByResource(s, 'tree-' + i);
    s = act(s, { type: 'gather', kind: 'wood', id: 'tree-' + i });
  }
  for (let i = 0; i < 5; i++) {
    standByResource(s, 'rock-' + i);
    s = act(s, { type: 'gather', kind: 'stone', id: 'rock-' + i });
  }
  s = act(s, { type: 'craftRecipe', recipeId: 'wooden-club' });
  Object.assign(s.player, trader);
  for (let i = 0; i < 6; i++) s = act(s, { type: 'trade', offer: 'wood' });
  s = act(s, { type: 'trade', offer: 'grain' });
  s = act(s, { type: 'trade', offer: 'grain' });
  s = act(s, { type: 'build', kind: 'field', x: 23, y: 33 });
  s = act(s, { type: 'build', kind: 'cottage', x: 23, y: 35 });
  s = finish(s, 'field', 15);
  s = finish(s, 'cottage', 90);
  s = act(s, { type: 'build', kind: 'forge', x: 20, y: 33 });
  s = act(s, { type: 'trade', offer: 'donate' });
  s.clock += 26;
  Object.assign(s.player, { x: 23, y: 33.8 });
  s = act(s, { type: 'harvest', id: 'field' });
  return s;
}
describe('Ascension rules', () => {
  it('provides seven usable race starts', () => {
    expect(Object.keys(RACES)).toHaveLength(7);
    for (const race of Object.keys(RACES) as (keyof typeof RACES)[]) {
      const s = newGame(race);
      expect(s.player.hp).toBe(maxHp(s));
      expect(parseSave(JSON.stringify(s))).toEqual(s);
    }
  });
  it('gathering recovers on a timer and rejects duplicate harvests', () => {
    let s = newGame();
    standByResource(s, 'tree-1');
    s = act(s, { type: 'gather', kind: 'wood', id: 'tree-1' });
    expect(s.inventory.wood).toBe(3);
    expect(
      applyAction(s, { type: 'gather', kind: 'wood', id: 'tree-1' }).ok,
    ).toBe(false);
    s.clock = 21;
    s = act(s, { type: 'gather', kind: 'wood', id: 'tree-1' });
    expect(s.inventory.wood).toBe(6);
  });
  it('makes a new field grow before it can be harvested', () => {
    let s = newGame();
    s.inventory.wood = 4;
    s.inventory.grain = 2;
    s = act(s, { type: 'build', kind: 'field', x: 23, y: 33 });
    s = finish(s, 'field', 15);
    expect(applyAction(s, { type: 'harvest', id: 'field' }).ok).toBe(false);
    s.clock += 25;
    s = act(s, { type: 'harvest', id: 'field' });
    expect(s.inventory.grain).toBe(4);
  });
  it('does not charge or mutate the player when a purchase fails', () => {
    const s = newGame();
    Object.assign(s.player, trader);
    const before = structuredClone(s);
    const result = applyAction(s, { type: 'trade', offer: 'grain' });
    expect(result.ok).toBe(false);
    expect(result.state).toEqual(before);
    expect(s).toEqual(before);
  });
  it('keeps earned village achievements without using them as an age gate', () => {
    const s = village();
    expect(canAdvance(s)).toBe(false);
    expect(s.spouse).toBe('Mira');
    expect(s.children).toHaveLength(1);
    expect(applyAction(s, { type: 'rest', years: 10 }).state).toBe(s);
    expect(applyAction(s, { type: 'succeed', advance: true }).state).toBe(s);
    expect(s.campaign.age).toBe('foundations');
    expect(s.generation).toBe(1);
    expect(s.buildings).toHaveLength(3);
    expect(s.blessing).toBe(0);
    expect(s.dead).toBe(false);
  });
  it('blocks trade after destructive behavior, but supports restitution', () => {
    let s = village();
    Object.assign(s.player, trader);
    s.inventory.coin = 20;
    s = act(s, { type: 'harmNpc' });
    s = act(s, { type: 'harmNpc' });
    expect(canAdvance(s)).toBe(false);
    expect(applyAction(s, { type: 'trade', offer: 'wood' }).ok).toBe(false);
    s = act(s, { type: 'trade', offer: 'restitution' });
    expect(s.relations.trust).toBeGreaterThan(-33);
    s = act(s, { type: 'trade', offer: 'restitution' });
    expect(s.relations.trust).toBeGreaterThan(0);
  });
  it('prioritizes eldest surviving sons, otherwise eldest surviving children', () => {
    const s = newGame();
    s.children = [
      { name: 'Older daughter', sex: 'daughter', age: 28, alive: true },
      { name: 'Younger son', sex: 'son', age: 18, alive: true },
      { name: 'Older son', sex: 'son', age: 24, alive: true },
    ];
    expect(heir(s)?.name).toBe('Older son');
    s.children[2].alive = false;
    expect(heir(s)?.name).toBe('Younger son');
    s.children[1].alive = false;
    expect(heir(s)?.name).toBe('Older daughter');
  });
  it('does not allow death alone or living succession to unlock an age', () => {
    let s = newGame();
    s.children = [{ name: 'Rowan', age: 2, sex: 'son', alive: true }];
    expect(applyAction(s, { type: 'succeed', advance: false }).ok).toBe(false);
    s = act(s, { type: 'damage', amount: 1000 });
    expect(applyAction(s, { type: 'succeed', advance: true }).ok).toBe(false);
    expect(applyAction(s, { type: 'succeed', advance: false }).state).toBe(s);
    expect(s.era).toBe('stone');
    expect(s.age).toBe(18);
    expect(s.generation).toBe(1);
  });
  it('ends the family with no surviving children and allows the saved state to restore it', () => {
    const original = newGame();
    const saved = JSON.stringify(original);
    const dead = act(original, { type: 'damage', amount: 999 });
    expect(dead.dead).toBe(true);
    expect(applyAction(dead, { type: 'succeed', advance: false }).ok).toBe(
      false,
    );
    expect(parseSave(saved).dead).toBe(false);
    expect(parseSave(saved).player.hp).toBe(100);
  });
  it('keeps the internal lifespan cap without allowing long skips or succession', () => {
    const s = newGame();
    s.age = 99;
    expect(act(s, { type: 'year' }).dead).toBe(true);
    expect(applyAction(s, { type: 'rest', years: 10 }).state).toBe(s);
    expect(act(s, { type: 'sleep' }).age).toBe(99);
    expect(act(s, { type: 'sleep' }).dead).toBe(false);
  });
  it('preserves world resources, monster state, family and buildings through saving', () => {
    const s = village();
    s.boars[0] = { ...s.boars[0], x: 16, y: 12, hp: 12, looted: false };
    expect(parseSave(JSON.stringify(s))).toEqual(s);
  });
  it('rejects malformed, unsupported and prototype-named race saves', () => {
    expect(() => parseSave('{')).toThrow();
    for (const edit of [
      { version: 3 },
      { race: '__proto__' },
      { player: { x: Infinity, y: 2, hp: 2 } },
      { buildings: [{ kind: 'forge' }] },
      { children: [null] },
      { monster: { x: -1, y: 2, hp: 50 } },
    ])
      expect(() =>
        parseSave(JSON.stringify({ ...newGame(), ...edit })),
      ).toThrow();
  });
});
