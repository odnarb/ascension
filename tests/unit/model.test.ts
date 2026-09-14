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
function act(s: State, a: Action) {
  const r = applyAction(s, a);
  expect(r.ok, r.message).toBe(true);
  return r.state;
}
function village() {
  let s = newGame();
  s.started = true;
  for (let i = 0; i < 20; i++)
    s = act(s, { type: 'gather', kind: 'wood', id: 'tree-' + i });
  for (let i = 0; i < 5; i++)
    s = act(s, { type: 'gather', kind: 'stone', id: 'rock-' + i });
  s = act(s, { type: 'craftRecipe', recipeId: 'wooden-club' });
  for (let i = 0; i < 6; i++) s = act(s, { type: 'trade', offer: 'wood' });
  s = act(s, { type: 'trade', offer: 'grain' });
  s = act(s, { type: 'trade', offer: 'grain' });
  s = act(s, { type: 'build', kind: 'field', x: 11, y: 15 });
  s = act(s, { type: 'build', kind: 'cottage', x: 7, y: 10 });
  s = act(s, { type: 'build', kind: 'forge', x: 15, y: 10 });
  s = act(s, { type: 'trade', offer: 'donate' });
  s.clock += 26;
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
    s = act(s, { type: 'build', kind: 'field', x: 11, y: 15 });
    expect(applyAction(s, { type: 'harvest', id: 'field' }).ok).toBe(false);
    s.clock += 25;
    s = act(s, { type: 'harvest', id: 'field' });
    expect(s.inventory.grain).toBe(4);
  });
  it('does not charge or mutate the player when a purchase fails', () => {
    const s = newGame();
    const before = structuredClone(s);
    const result = applyAction(s, { type: 'trade', offer: 'grain' });
    expect(result.ok).toBe(false);
    expect(result.state).toEqual(before);
    expect(s).toEqual(before);
  });
  it('supports a resource-to-village-to-next-age loop without free materials', () => {
    let s = village();
    expect(canAdvance(s)).toBe(true);
    expect(s.spouse).toBe('Mira');
    expect(s.children).toHaveLength(1);
    const possessions = structuredClone(s.inventory),
      equipment = structuredClone(s.equipment),
      skills = structuredClone(s.skills);
    for (let i = 0; i < 9; i++) s = act(s, { type: 'rest', years: 10 });
    expect(s.dead).toBe(true);
    s = act(s, { type: 'succeed', advance: true });
    expect(s.era).toBe('bronze');
    expect(s.generation).toBe(2);
    expect(s.greatness).toBe(0);
    expect(s.inventory).toEqual(possessions);
    expect(s.equipment).toEqual(equipment);
    expect(s.skills).toEqual(skills);
    expect(s.buildings).toHaveLength(3);
    expect(s.blessing).toBe(1);
    expect(s.dead).toBe(false);
  });
  it('blocks advancement after destructive behavior, but supports restitution', () => {
    let s = village();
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
    s = act(s, { type: 'succeed', advance: false });
    expect(s.era).toBe('stone');
    expect(s.age).toBe(18);
    expect(s.generation).toBe(2);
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
  it('kills at the 100-year cap during both rest and ordinary time', () => {
    const s = newGame();
    s.age = 99;
    expect(act(s, { type: 'year' }).dead).toBe(true);
    expect(act(s, { type: 'rest', years: 10 }).age).toBe(100);
    expect(act(s, { type: 'rest', years: 10 }).dead).toBe(true);
  });
  it('preserves world resources, monster state, family and buildings through saving', () => {
    const s = village();
    s.monster = { x: 16, y: 12, hp: 12, looted: false };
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
