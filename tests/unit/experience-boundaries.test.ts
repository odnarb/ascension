import { describe, expect, it } from 'vitest';
import { awardPractice, MAX_EXPERIENCE } from '../../src/experience';
import {
  applyAction,
  newGame,
  parseSave,
  type Action,
  type State,
} from '../../src/model';
import { boarHome, trader } from '../../src/world';
import { standByResource } from './helpers/world-actions';
import { ARENA, WORKS_SITE } from '../../src/encounters';

const limit = MAX_EXPERIENCE;
function act(s: State, action: Action) {
  const result = applyAction(s, action);
  expect(result.ok, result.message).toBe(true);
  expect(parseSave(JSON.stringify(result.state))).toEqual(result.state);
  return result.state;
}
function capped() {
  const s = newGame();
  s.xp = limit;
  for (const skill of Object.keys(s.skills) as (keyof State['skills'])[])
    s.skills[skill] = limit;
  return s;
}

describe('experience boundaries (unit; no network)', () => {
  it('preserves every race reward below the save cap and allows practice without general XP', () => {
    for (const race of [
      'human',
      'elf',
      'dwarf',
      'orc',
      'halfling',
      'gnome',
      'beastkin',
    ] as const) {
      const s = newGame(race);
      awardPractice(s, 'combat', 20);
      awardPractice(s, 'magic', 1);
      awardPractice(s, 'building', 2, false);
      expect(s.xp).toBe(race === 'human' ? 25 : 21);
      expect(s.skills).toMatchObject({ combat: 20, magic: 1, building: 2 });
    }
  });

  it('saturates partial headroom without wrapping and ignores invalid practice amounts', () => {
    const s = newGame();
    s.xp = limit - 1;
    s.skills.crafting = limit - 1;
    awardPractice(s, 'crafting', 5);
    expect(s.xp).toBe(limit);
    expect(s.skills.crafting).toBe(limit);
    const before = structuredClone(s);
    for (const amount of [-1, 0, 0.5, NaN, Infinity])
      awardPractice(s, 'crafting', amount);
    expect(s).toEqual(before);
  });

  it('keeps a valid maximum-XP save loadable after an offensive hit and a kill', () => {
    let s = capped();
    Object.assign(s.player, { x: boarHome.x - 0.6, y: boarHome.y });
    expect(parseSave(JSON.stringify(s))).toEqual(s);
    const original = structuredClone(s);
    s = act(s, { type: 'damageBoar', amount: 1, spell: 'ember' });
    expect(s.boars[0].hp).toBe(49);
    expect(s.xp).toBe(limit);
    expect(s.skills.magic).toBe(limit);
    expect(original.boars[0].hp).toBe(50);
    s = act(s, { type: 'damageBoar', amount: 49, spell: 'rime' });
    expect(s.kills).toBe(1);
    expect(s.skills.combat).toBe(limit);
    expect(s.skills.magic).toBe(limit);
  });

  it('keeps crafting and gathering usable when XP and greatness are already capped', () => {
    let s = capped();
    s.greatness = limit;
    s.inventory.wood = 3;
    s = act(s, { type: 'craftRecipe', recipeId: 'wooden-club' });
    expect(s.inventory.wood).toBe(1);
    expect(s.equipment.some((e) => e.itemId === 'wooden-club')).toBe(true);
    standByResource(s, 'tree-1');
    s = act(s, { type: 'gather', kind: 'wood', id: 'tree-1' });
    expect(s.inventory.wood).toBeGreaterThan(1);
    expect(s.skills.gathering).toBe(limit);
    expect(s.greatness).toBe(limit);
  });

  it('allows equipment purchase and exact-UID resale at the XP cap while retaining count guards', () => {
    let s = capped();
    Object.assign(s.player, trader);
    s.inventory.coin = 100;
    s = act(s, { type: 'buyEquipment', itemId: 'wooden-club', quantity: 1 });
    const uid = s.equipment.find((e) => e.itemId === 'wooden-club')!.uid;
    s = act(s, { type: 'sellEquipment', uid, quantity: 1 });
    expect(s.trades).toBe(2);
    expect(s.xp).toBe(limit);
    expect(s.skills.trade).toBe(limit);
    expect(s.equipment.some((e) => e.uid === uid)).toBe(false);
  });

  it('keeps Ward prevention loadable and rewards a real consumed effect only once', () => {
    let s = capped();
    s = act(s, { type: 'selectSpell', hand: 'leftHand', spell: 'ward' });
    s = act(s, { type: 'castWard', hand: 'leftHand' });
    s = act(s, { type: 'damage', amount: 10, hostile: true });
    expect(s.combatEffects.ward).toBe(0);
    expect(s.skills.magic).toBe(limit);
    s = act(s, { type: 'damage', amount: 10, hostile: true });
    expect(s.xp).toBe(limit);
  });

  it('preserves an age victory and its descendant at the XP cap', () => {
    let s = capped();
    Object.assign(s.player, { x: 12, y: 31.7 });
    s = act(s, { type: 'damageRegionalBoss', amount: 180 });
    Object.assign(s.player, WORKS_SITE);
    s = act(s, { type: 'enterEncounter', id: 'intake-guardian' });
    Object.assign(s.player, ARENA.boss);
    s = act(s, { type: 'damageEncounter', amount: 1000, spell: 'ember' });
    expect(s.journey.summary).not.toBeNull();
    s = act(s, { type: 'continueLineage' });
    expect(s.campaign.age).toBe('mechanization');
    expect(s.skills.combat).toBe(limit);
    expect(s.skills.magic).toBe(limit);
    expect(s.xp).toBe(limit);
  });
});
