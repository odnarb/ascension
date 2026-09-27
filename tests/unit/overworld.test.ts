import { describe, expect, it } from 'vitest';
import { applyAction, newGame, parseSave } from '../../src/model';
import { standByResource } from './helpers/world-actions';
import {
  fixtures,
  wildlifeHomes,
  MAP_SIZE,
  water,
  distance,
  trader,
} from '../../src/world';

describe('expanded overworld', () => {
  it('keeps every resource and wildlife home on reachable, sparsely occupied land', () => {
    const visited = new Set<string>();
    const queue = [{ x: 10, y: 12 }];
    while (queue.length) {
      const p = queue.pop()!;
      const key = `${p.x},${p.y}`;
      if (visited.has(key) || water(p.x, p.y)) continue;
      visited.add(key);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        queue.push({ x: p.x + dx, y: p.y + dy });
    }
    for (const f of [...fixtures, ...wildlifeHomes]) {
      expect(water(f.x, f.y), f.id).toBe(false);
      expect(visited.has(`${f.x},${f.y}`), f.id).toBe(true);
    }
    for (const a of wildlifeHomes)
      expect(
        fixtures.every((f) => distance(a, f) > 0.72),
        a.id,
      ).toBe(true);
    expect(fixtures.length / visited.size).toBeLessThan(0.12);
    expect(wildlifeHomes.length).toBe(6);
    expect(visited.has('26,26')).toBe(true);
    expect(water(MAP_SIZE, 10)).toBe(true);
  });

  it.each(['berries', 'herbs', 'copper'] as const)(
    'gathers, recovers, trades and saves %s',
    (kind) => {
      // Copper is retained old inventory, not a current map deposit.
      const state = newGame();
      const id = kind === 'berries' ? 'berries-9' : 'herbs-10';
      if (kind === 'copper') state.inventory.copper = 3;
      else standByResource(state, id);
      const gathered =
        kind === 'copper'
          ? { ok: true, state }
          : applyAction(state, { type: 'gather', kind, id });
      expect(gathered.ok).toBe(true);
      expect(gathered.state.inventory[kind]).toBe(3);
      expect(
        applyAction(gathered.state, {
          type: 'gather',
          kind,
          id,
        }).ok,
      ).toBe(false);
      const loaded = parseSave(JSON.stringify(gathered.state));
      Object.assign(loaded.player, trader);
      const sold = applyAction(loaded, { type: 'trade', offer: kind });
      expect(sold.ok).toBe(true);
      expect(sold.state.inventory[kind]).toBe(0);
      expect(sold.state.inventory.coin).toBe(
        kind === 'copper' ? 6 : kind === 'berries' ? 3 : 4,
      );
      expect(applyAction(sold.state, { type: 'trade', offer: kind }).ok).toBe(
        false,
      );
      sold.state.clock = 21;
      if (kind !== 'copper') standByResource(sold.state, id);
      expect(applyAction(sold.state, { type: 'gather', kind, id }).ok).toBe(
        kind !== 'copper',
      );
    },
  );

  it('loads existing saves with empty new resource entries and rejects corrupt new values', () => {
    const old = JSON.parse(JSON.stringify(newGame()));
    old.version = 1;
    old.monster = {
      x: 22,
      y: 18,
      hp: old.boars[0].hp,
      looted: old.boars[0].looted,
    };
    old.monsterDefeatedAt = old.boars[0].defeatedAt;
    delete old.boars;
    old.monster.x = 22;
    old.monster.y = 18;
    delete old.worldRevision;
    delete old.mastery;
    delete old.spellAssignments;
    delete old.combatEffects;
    delete old.campaign;
    delete old.journey;
    delete old.storage;
    delete old.equipment;
    delete old.equipmentSlots;
    delete old.nextEquipmentId;
    delete old.inventory.berries;
    delete old.inventory.herbs;
    delete old.inventory.copper;
    expect(parseSave(JSON.stringify(old)).inventory).toEqual(
      newGame().inventory,
    );
    old.inventory.herbs = -1;
    expect(() => parseSave(JSON.stringify(old))).toThrow();
  });

  it('builds and saves in the expanded area, but rejects the pond and map edge', () => {
    const s = newGame();
    s.inventory.wood = 20;
    s.inventory.stone = 20;
    for (const [x, y] of [
      [36, 30],
      [44, 10],
    ])
      expect(applyAction(s, { type: 'build', kind: 'cottage', x, y }).ok).toBe(
        false,
      );
    const built = applyAction(s, {
      type: 'build',
      kind: 'cottage',
      x: 40,
      y: 33,
    });
    expect(built.ok).toBe(true);
    built.state.player.x = 39;
    built.state.player.y = 33;
    expect(parseSave(JSON.stringify(built.state))).toEqual(built.state);
  });
});
