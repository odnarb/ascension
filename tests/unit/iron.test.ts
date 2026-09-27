import { describe, expect, it } from 'vitest';
import {
  applyAction,
  newGame,
  parseSave,
  type State,
  type Action,
} from '../../src/model';
import { fixtures } from '../../src/world';
import { standByResource } from './helpers/world-actions';
import { ITEM_DEFS, RECIPES } from '../../src/items';
import {
  recipeAvailable,
  effectiveStat,
  toolFactor,
} from '../../src/equipment';

function act(s: State, action: Action) {
  const result = applyAction(s, action);
  expect(result.ok, result.message).toBe(true);
  return result.state;
}
function at(s: State, kind: 'smelter' | 'forge' | 'workbench') {
  const f = fixtures.find((f) => f.kind === kind)!;
  s.player.x = f.x - 0.9;
  s.player.y = f.y;
  return s;
}
describe('opening iron progression', () => {
  it('replaces the three copper deposits while retaining depletion identities', () => {
    const deposits = fixtures.filter((f) => f.kind === 'iron');
    expect(deposits.map(({ id }) => id)).toEqual([
      'copper-6',
      'copper-7',
      'copper-8',
    ]);
    expect(fixtures.some((f) => (f.kind as string) === 'copper')).toBe(false);
    let s = newGame();
    s.inventory.copper = 9;
    s.inventory.copperIngot = 4;
    s.resources[deposits[0].id] = 20;
    s = parseSave(JSON.stringify(s));
    standByResource(s, deposits[0].id);
    expect(
      applyAction(s, { type: 'gather', kind: 'iron', id: deposits[0].id }).ok,
    ).toBe(false);
    s.clock = 21;
    s = act(s, { type: 'gather', kind: 'iron', id: deposits[0].id });
    expect(s.inventory.iron).toBe(3);
    expect(s.inventory.copper).toBe(9);
    expect(s.inventory.copperIngot).toBe(4);
  });
  it('turns ore into ingots, forges stronger armor, and repairs it with one iron ingot', () => {
    let s = newGame();
    s.inventory.iron = 6;
    s.inventory.leatherStrip = 1;
    s = at(s, 'smelter');
    for (let i = 0; i < 3; i++)
      s = act(s, { type: 'craftRecipe', recipeId: 'smeltIron' });
    expect(s.inventory.ironIngot).toBe(3);
    expect(s.inventory.iron).toBe(0);
    expect(s.skills.crafting).toBe(0);
    s = act(at(s, 'forge'), { type: 'craftRecipe', recipeId: 'iron-helmet' });
    const helmet = s.equipment.at(-1)!;
    expect(helmet).toMatchObject({
      itemId: 'iron-helmet',
      quality: 'Basic',
      condition: 100,
    });
    expect(effectiveStat(helmet, 'armor')).toBe(13);
    expect(ITEM_DEFS['iron-helmet'].armor).toBeGreaterThan(
      ITEM_DEFS['leather-helmet'].armor!,
    );
    expect(s.skills.crafting).toBe(5);
    s = act(s, { type: 'equip', uid: helmet.uid, slot: 'head' });
    s = act(s, { type: 'damage', amount: 10 });
    s = act(at(s, 'workbench'), {
      type: 'maintain',
      uid: helmet.uid,
      operation: 'repair',
    });
    expect(s.inventory.ironIngot).toBe(0);
    expect(s.equipment.find((e) => e.uid === helmet.uid)?.condition).toBe(100);
    expect(parseSave(JSON.stringify(s))).toEqual(s);
  });
  it('enables the existing iron recipes without granting bronze access or changing their material costs', () => {
    const iron = RECIPES.filter((r) => r.outputItemId.startsWith('iron-'));
    expect(iron).toHaveLength(13);
    for (const recipe of iron) {
      expect(recipeAvailable(recipe)).toBe(true);
      let s = at(newGame(), 'forge');
      for (const ingredient of recipe.ingredients)
        s.inventory[ingredient.itemId] = ingredient.quantity;
      s = act(s, { type: 'craftRecipe', recipeId: recipe.id });
      expect(s.equipment.at(-1)?.itemId).toBe(recipe.outputItemId);
      for (const ingredient of recipe.ingredients)
        expect(s.inventory[ingredient.itemId]).toBe(0);
    }
    expect(recipeAvailable(RECIPES.find((r) => r.id === 'alloyBronze')!)).toBe(
      false,
    );
    expect(recipeAvailable(RECIPES.find((r) => r.id === 'bronze-sword')!)).toBe(
      false,
    );
  });
  it('retains the documented tool factor without inventing an iron speed bonus', () => {
    const s = newGame();
    s.equipment[0].itemId = 'iron-pickaxe';
    expect(toolFactor(s, 'iron')).toBe(1.35);
    s.equipment[0].condition = 0;
    expect(toolFactor(s, 'iron')).toBe(1);
  });
});
