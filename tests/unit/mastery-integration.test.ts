import { describe, expect, it } from 'vitest';
import {
  applyAction,
  newGame,
  maxHp,
  maxMana,
  maxStamina,
  type State,
  type Action,
} from '../../src/model';
import { AUREN_SITE, WORKS_SITE, ARENA } from '../../src/encounters';
import { attackProfile, tickCombatEffects } from '../../src/player-combat';
import {
  carryCapacity,
  carrySpeed,
  carryWeight,
  createEquipment,
} from '../../src/equipment';
import { preservationPlan } from '../../src/continuity';
import { trader } from '../../src/world';
import { standByResource } from './helpers/world-actions';
import { equipmentBuyPrice, equipmentSalePrice } from '../../src/trading';

function act(s: State, action: Action) {
  const result = applyAction(s, action);
  expect(result.ok, result.message).toBe(true);
  return result.state;
}
function practiced() {
  const s = newGame();
  Object.assign(s.player, AUREN_SITE);
  for (const skill of Object.keys(s.skills) as (keyof State['skills'])[])
    s.skills[skill] = 60;
  s.xp = 360;
  return s;
}

describe('mastery consumers (unit; no network)', () => {
  it('grows capacity without healing, clamps a refund and cannot refill by reselecting', () => {
    let s = practiced();
    const original = structuredClone(s);
    s = act(s, { type: 'choosePerk', id: 'steadfast' });
    s = act(s, { type: 'choosePerk', id: 'deep-well' });
    expect(maxHp(s)).toBe(139);
    expect(maxMana(s)).toBe(87);
    expect(maxStamina(s)).toBe(112);
    expect(s.player).toEqual(original.player);
    s.player.hp = maxHp(s);
    s.player.mana = maxMana(s);
    s = act(s, { type: 'respecMastery' });
    expect(s.player.hp).toBe(124);
    expect(s.player.mana).toBe(72);
    s = act(s, { type: 'choosePerk', id: 'steadfast' });
    s = act(s, { type: 'choosePerk', id: 'deep-well' });
    expect(s.player.hp).toBe(124);
    expect(s.player.mana).toBe(72);
    expect(s.xp).toBe(original.xp);
    expect(s.skills).toEqual(original.skills);
  });

  it('applies capacity, yield and tool wear without changing original recipes', () => {
    let s = practiced();
    s.mastery.selected = [
      'forest-lore',
      'burden-bearer',
      'fair-seller',
      'traveling-merchant',
      'tempered-edge',
      'seasoned-tools',
    ];
    const tool = createEquipment(s, 'stone-axe');
    s.equipmentSlots.rightHand = tool.uid;
    const before = s.inventory.wood;
    standByResource(s, 'tree-1');
    s = act(s, { type: 'gather', kind: 'wood', id: 'tree-1' });
    expect(s.inventory.wood).toBe(before + 4);
    expect(s.equipment.find((e) => e.uid === tool.uid)!.condition).toBe(99.5);
    expect(carryCapacity(s)).toBe(150);
    s.inventory.stone = 100;
    expect(carrySpeed(s)).toBeCloseTo(
      Math.max(0.35, Math.min(1, 150 / carryWeight(s))),
    );
    expect(
      applyAction(s, { type: 'gather', kind: 'wood', id: 'tree-1' }).state,
    ).toBe(s);
  });

  it('makes building practice renewable with harvest and repairs, retaining general XP rules', () => {
    let s = practiced();
    s.mastery.selected = ['cultivator', 'crop-rotation'];
    s.buildings = [
      {
        id: 'field',
        kind: 'field',
        x: s.player.x,
        y: s.player.y,
        condition: 70,
      },
    ];
    s.inventory.wood = 2;
    s.inventory.stone = 2;
    const xp = s.xp;
    s = act(s, { type: 'harvest', id: 'field' });
    expect(s.inventory.grain).toBe(6);
    expect(s.resources['harvest:field']).toBe(s.clock + 20);
    expect(s.skills.building).toBe(61);
    expect(s.xp).toBe(xp + 5);
    s = act(s, { type: 'repairBuilding', id: 'field' });
    expect(s.skills.building).toBe(63);
    expect(s.xp).toBe(xp + 5);
    expect(applyAction(s, { type: 'repairBuilding', id: 'field' }).state).toBe(
      s,
    );
  });

  it('feeds to the grown stamina cap and applies upkeep reductions within the unchanged family cap', () => {
    let s = practiced();
    s.mastery.selected = [
      'hearthkeeper',
      'steward',
      'fitted-armor',
      'heirloom-care',
    ];
    s.inventory.grain = 2;
    s.player.stamina = 85;
    s = act(s, { type: 'eat', item: 'grain' });
    expect(s.player.stamina).toBe(105);
    s = act(s, { type: 'eat', item: 'grain' });
    expect(s.player.stamina).toBe(112);
    s.inventory.coin = 50;
    s.buildings = [
      { id: 'cottage', kind: 'cottage', x: 23, y: 5, condition: 100 },
    ];
    const discounted = preservationPlan(s)!;
    const base = preservationPlan({ ...s, mastery: { selected: [] } })!;
    expect(discounted.cap).toBe(base.cap);
    expect(discounted.spent).toBeLessThanOrEqual(5);
    discounted.lines.forEach((line, i) =>
      expect(line.need).toBe(Math.max(1, base.lines[i].need - 1)),
    );
  });

  it('awards exactly one trade practice for purchases and UID resale, with no duplicate reward', () => {
    let s = practiced();
    Object.assign(s.player, trader);
    s.inventory.coin = 1000;
    const price = equipmentBuyPrice(s, 'iron-sword');
    s = act(s, { type: 'buyEquipment', itemId: 'iron-sword', quantity: 1 });
    expect(s.inventory.coin).toBe(1000 - price);
    expect(s.skills.trade).toBe(61);
    expect(s.xp).toBe(362);
    expect(s.trades).toBe(1);
    const piece = s.equipment.at(-1)!;
    const resale = equipmentSalePrice(s, piece);
    s = act(s, { type: 'sellEquipment', uid: piece.uid, quantity: 1 });
    expect(s.inventory.coin).toBe(1000 - price + resale);
    expect(s.skills.trade).toBe(62);
    expect(
      applyAction(s, { type: 'sellEquipment', uid: piece.uid, quantity: 1 })
        .state,
    ).toBe(s);
  });

  it('blocks mastery changes amid nearby wildlife or the living regional arena', () => {
    const s = practiced();
    Object.assign(s.player, s.boars[0]);
    expect(applyAction(s, { type: 'choosePerk', id: 'steadfast' }).state).toBe(
      s,
    );
    Object.assign(s.player, s.campaign.regionalBoss);
    expect(applyAction(s, { type: 'choosePerk', id: 'steadfast' }).state).toBe(
      s,
    );
  });
});

describe('spell resolution and continuity (unit; no network)', () => {
  it('pays Ward once, earns no cast practice, and protects exactly one real hostile impact', () => {
    let s = practiced();
    s.mastery.selected = ['conservation', 'lasting-ward'];
    s = act(s, { type: 'selectSpell', hand: 'leftHand', spell: 'ward' });
    expect(s.leftHand).toBe('ember');
    const mana = s.player.mana,
      xp = s.skills.magic;
    s = act(s, { type: 'castWard', hand: 'leftHand' });
    expect(s.player.mana).toBe(mana - 20);
    expect(s.combatEffects.ward).toBe(5);
    expect(s.skills.magic).toBe(xp);
    expect(applyAction(s, { type: 'castWard', hand: 'leftHand' }).state).toBe(
      s,
    );
    s = act(s, { type: 'damage', amount: 0, hostile: true });
    expect(s.combatEffects.ward).toBe(5);
    s = act(s, { type: 'damage', amount: 5 });
    expect(s.combatEffects.ward).toBe(5);
    const hp = s.player.hp;
    s = act(s, { type: 'damage', amount: 20, hostile: true });
    expect(s.player.hp).toBe(hp - 12);
    expect(s.combatEffects.ward).toBe(0);
    expect(s.skills.magic).toBe(xp + 1);
    s = act(s, { type: 'damage', amount: 20, hostile: true });
    expect(s.player.hp).toBe(hp - 32);
    expect(s.skills.magic).toBe(xp + 1);
  });

  it('rejects locked/insufficient Ward without spending and expires its protection on active time', () => {
    let s = newGame();
    expect(
      applyAction(s, { type: 'selectSpell', hand: 'rightHand', spell: 'ward' })
        .state,
    ).toBe(s);
    s.skills.magic = 20;
    s = act(s, { type: 'selectSpell', hand: 'rightHand', spell: 'ward' });
    s.player.mana = 21;
    expect(applyAction(s, { type: 'castWard', hand: 'rightHand' }).state).toBe(
      s,
    );
    s.player.mana = 22;
    s = act(s, { type: 'castWard', hand: 'rightHand' });
    tickCombatEffects(s, 0);
    expect(s.combatEffects.ward).toBe(3);
    tickCombatEffects(s, 3);
    expect(s.combatEffects.ward).toBe(0);
    expect(s.skills.magic).toBe(20);
  });

  it('slows only an accepted living hostile hit and never uses Ward as offensive damage', () => {
    let s = practiced();
    Object.assign(s.player, { x: 36.8, y: 27 });
    s.mastery.selected = ['deep-well', 'winter-grip'];
    s = act(s, { type: 'damageBoar', amount: 10, spell: 'rime' });
    expect(s.boars[0].slow).toBe(6);
    expect(s.skills.magic).toBe(61);
    expect(
      applyAction(s, { type: 'damageBoar', amount: 10, spell: 'ward' }).state,
    ).toBe(s);
    s = act(s, { type: 'damageBoar', amount: 100, spell: 'rime' });
    expect(s.boars[0].slow).toBe(0);
    expect(
      applyAction(s, { type: 'damageBoar', amount: 10, spell: 'rime' }).state,
    ).toBe(s);
  });

  it('retains build and hand assignments through a boss-driven descendant while clearing effects', () => {
    let s = practiced();
    s.mastery.selected = [
      'measured-strikes',
      'duelist',
      'conservation',
      'winter-grip',
    ];
    s.spellAssignments.leftHand = 'rime';
    s.leftHand = 'ember';
    Object.assign(s.player, { x: 12, y: 31.7 });
    s = act(s, { type: 'damageRegionalBoss', amount: 180 });
    Object.assign(s.player, WORKS_SITE);
    s.combatEffects.ward = 3;
    s = act(s, { type: 'enterEncounter', id: 'intake-guardian' });
    expect(s.combatEffects.ward).toBe(0);
    Object.assign(s.player, ARENA.boss);
    s = act(s, { type: 'damageEncounter', amount: 1000 });
    const build = structuredClone(s.mastery),
      spells = { ...s.spellAssignments };
    s = act(s, { type: 'continueLineage' });
    expect(s.mastery).toEqual(build);
    expect(s.spellAssignments).toEqual(spells);
    expect(s.player.hp).toBe(maxHp(s));
    expect(s.player.mana).toBe(maxMana(s));
    expect(s.combatEffects).toEqual({
      ward: 0,
      regionalSlow: 0,
      encounterSlow: 0,
    });
    expect(s.boars.every((b) => b.slow === 0)).toBe(true);
    expect(attackProfile(s, 'leftHand').cost).toBe(16);
  });
});
