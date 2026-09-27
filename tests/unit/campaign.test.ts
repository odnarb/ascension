import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CAMPAIGN_AGES,
  FIRST_REGIONAL_BOSS,
  newCampaign,
  resolveBossVictory,
} from '../../src/campaign';
import {
  applyAction,
  CHECKPOINT_KEY,
  GameStore,
  maxStamina,
  newGame,
  parseSave,
  SAVE_KEY,
  type State,
} from '../../src/model';
import v6 from '../fixtures/save-v6.json';
import {
  boarHome,
  WORKS_SITE,
  WOODLAND_BOSS_HOME,
  staticPlacementBlocked,
} from '../../src/world';

function inArena() {
  const s = newGame();
  s.started = true;
  s.player.x = 12;
  s.player.y = 30;
  return s;
}
function win(s = inArena()) {
  const result = applyAction(s, { type: 'damageRegionalBoss', amount: 180 });
  expect(result.ok, result.message).toBe(true);
  return result.state;
}
function storage(entries: Record<string, string> = {}) {
  const data = new Map(Object.entries(entries));
  const setItem = vi.fn((key: string, value: string) => data.set(key, value));
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem,
  });
  return { data, setItem };
}
afterEach(() => vi.unstubAllGlobals());

describe('regional campaign rules', () => {
  it('liberates and rewards once without advancing the age or touching ordinary wildlife', () => {
    const initial = inArena();
    initial.inventory.coin = 7;
    const s = win(initial);
    expect(s.campaign.defeatedBosses).toEqual([FIRST_REGIONAL_BOSS.id]);
    expect(s.campaign.liberatedRegions).toEqual([FIRST_REGIONAL_BOSS.regionId]);
    expect(s.campaign.veyrWeakening).toBe(1);
    expect(s.campaign.regionalBoss.hp).toBe(0);
    expect(s.campaign.pendingTransition).toBeNull();
    expect(s.campaign.age).toBe('foundations');
    expect(s.campaign.finalThreshold).toBe(false);
    expect(s.generation).toBe(initial.generation);
    expect(s.inventory).toMatchObject({ coin: 27, wood: 4, iron: 2 });
    expect(s.boars[0]).toEqual(initial.boars[0]);
    expect(s.kills).toBe(0);
    expect(s.skills.combat).toBe(initial.skills.combat + 12);
    expect(maxStamina(s)).toBe(110);
    expect(initial.inventory.coin).toBe(7);
    for (let loaded = s, i = 0; i < 3; i++) {
      loaded = parseSave(JSON.stringify(loaded));
      expect(
        applyAction(loaded, { type: 'damageRegionalBoss', amount: 180 }).state,
      ).toBe(loaded);
      expect(loaded.inventory.coin).toBe(27);
      expect(maxStamina(loaded)).toBe(110);
    }
  });
  it('does not classify ordinary wildlife kills as regional victories', () => {
    const initial = newGame();
    Object.assign(initial.player, {
      x: initial.boars[0].x,
      y: initial.boars[0].y,
    });
    const s = applyAction(initial, { type: 'damageBoar', amount: 50 }).state;
    expect(s.kills).toBe(1);
    expect(s.campaign.defeatedBosses).toEqual([]);
    expect(s.campaign.liberatedRegions).toEqual([]);
    expect(s.campaign.regionalBoss.hp).toBe(180);
    expect(maxStamina(s)).toBe(100);
  });
  it('retains partial boss wounds without rewarding damage and rejects invalid or remote hits', () => {
    const initial = inArena();
    const s = applyAction(initial, {
      type: 'damageRegionalBoss',
      amount: 31.5,
    }).state;
    expect(parseSave(JSON.stringify(s)).campaign.regionalBoss.hp).toBe(148.5);
    expect(s.inventory).toEqual(initial.inventory);
    for (const amount of [NaN, Infinity, 0, -1])
      expect(applyAction(s, { type: 'damageRegionalBoss', amount }).state).toBe(
        s,
      );
    for (const invalid of [newGame(), { ...s, dead: true }])
      expect(
        applyAction(invalid, { type: 'damageRegionalBoss', amount: 30 }).state,
      ).toBe(invalid);
    s.player = { ...s.player, x: 10, y: 31.7 };
    expect(
      applyAction(s, { type: 'damageRegionalBoss', amount: 30 }).state,
    ).toBe(s);
  });
  it('food and safe sleep honor the earned stamina maximum', () => {
    let s = win();
    s.inventory.berries = 2;
    s.player.stamina = 98;
    s = applyAction(s, { type: 'eat', item: 'berries' }).state;
    expect(s.player.stamina).toBe(110);
    expect(s.inventory.berries).toBe(1);
    expect(applyAction(s, { type: 'eat', item: 'berries' }).state).toBe(s);
    s.player.stamina = 2;
    const slept = applyAction(s, { type: 'sleep' });
    expect(slept.ok).toBe(true);
    expect(slept.state.player.stamina).toBe(110);
    expect(slept.state.clock - s.clock).toBe(4320);
    expect(slept.state.day - s.day).toBe(1);
    expect(slept.state.age).toBe(s.age);
    expect(slept.state.campaign).toEqual(s.campaign);
  });
  it('rejects sleeping near either living threat and cannot skip into succession', () => {
    const boss = inArena();
    const ordinary = newGame();
    ordinary.player.x = ordinary.boars[0].x;
    ordinary.player.y = ordinary.boars[0].y;
    for (const s of [boss, ordinary])
      expect(applyAction(s, { type: 'sleep' }).state).toBe(s);
    for (const s of [newGame(), { ...newGame(), dead: true }]) {
      for (const years of [1, 10, Infinity])
        expect(applyAction(s, { type: 'rest', years }).state).toBe(s);
      for (const advance of [true, false])
        expect(applyAction(s, { type: 'succeed', advance }).state).toBe(s);
      expect(s.campaign.pendingTransition).toBeNull();
    }
  });
  it('reserves the arena and mountain approach without charging construction materials', () => {
    const s = newGame();
    s.inventory.wood = 100;
    s.inventory.stone = 100;
    for (const { x, y } of [WOODLAND_BOSS_HOME, WORKS_SITE])
      expect(
        applyAction(s, { type: 'build', kind: 'cottage', x, y }).state,
      ).toBe(s);
  });
});

describe('synthetic encounter fixtures: role dispatch, not playable age content', () => {
  it.each(CAMPAIGN_AGES.slice(0, -1))(
    'requests the next age once from %s without performing a handoff',
    (age) => {
      const campaign = { ...newCampaign(), age };
      const encounter = {
        id: 'fixture-age-barrier',
        role: 'age-ending' as const,
        age,
      };
      const result = resolveBossVictory(campaign, encounter);
      expect(result.ok).toBe(true);
      expect(result.effect).toBe('transition-request');
      expect(result.campaign.age).toBe(age);
      expect(result.campaign.pendingTransition).toEqual({
        bossId: encounter.id,
        from: age,
        to: CAMPAIGN_AGES[CAMPAIGN_AGES.indexOf(age) + 1],
      });
      expect(resolveBossVictory(result.campaign, encounter).campaign).toBe(
        result.campaign,
      );
      expect(campaign.defeatedBosses).toEqual([]);
    },
  );
  it('routes Intelligence to the final threshold, never another descendant request', () => {
    const campaign = { ...newCampaign(), age: 'intelligence' as const };
    expect(
      resolveBossVictory(campaign, {
        id: 'fixture-final',
        role: 'age-ending',
        age: 'intelligence',
      }).ok,
    ).toBe(false);
    const encounter = {
      id: 'fixture-ai',
      role: 'final-technology' as const,
      age: 'intelligence' as const,
    };
    const result = resolveBossVictory(campaign, encounter);
    expect(result.effect).toBe('final-threshold');
    expect(result.campaign.finalThreshold).toBe(true);
    expect(result.campaign.pendingTransition).toBeNull();
    expect(resolveBossVictory(result.campaign, encounter).ok).toBe(false);
    expect(resolveBossVictory(newCampaign(), encounter).ok).toBe(false);
  });
});

describe('campaign version 7 persistence', () => {
  it('creates separate journey identities on HTTP LAN origins without randomUUID', () => {
    const getRandomValues = crypto.getRandomValues.bind(crypto);
    vi.stubGlobal('crypto', { getRandomValues });
    const first = newGame();
    const second = newGame();
    expect(first.campaign.runId).toMatch(/^[a-f0-9]{32}$/);
    expect(first.campaign.runId).not.toBe(second.campaign.runId);
    expect(parseSave(JSON.stringify(first))).toEqual(first);
  });
  it('migrates frozen v6 Bronze progress as legacy data without erasing or reinterpreting any achievement', () => {
    const raw = JSON.stringify(v6, null, 2);
    const s = parseSave(raw);
    for (const [key, value] of Object.entries(v6))
      if (
        ![
          'version',
          'buildings',
          'monster',
          'monsterDefeatedAt',
          'history',
        ].includes(key)
      )
        expect(s[key as keyof State]).toEqual(value);
    expect(s.boars[0]).toEqual({
      ...v6.monster,
      ...boarHome,
      id: 'boar',
      home: boarHome,
      defeatedAt: v6.monsterDefeatedAt,
      slow: 0,
    });
    expect(s.history.slice(0, v6.history.length)).toEqual(v6.history);
    expect(
      s.buildings.map(({ id, kind, condition }) => ({ id, kind, condition })),
    ).toEqual(
      v6.buildings.map(({ id, kind, condition }) => ({ id, kind, condition })),
    );
    for (let i = 0; i < s.buildings.length; i++) {
      const b = s.buildings[i];
      expect(
        staticPlacementBlocked(b.x, b.y, s.buildings.slice(0, i), true),
      ).toBe(false);
    }
    expect(s.version).toBe(12);
    expect(s.campaign.age).toBe('foundations');
    expect(s.campaign.legacyEra).toBe('bronze');
    expect(s.campaign.defeatedBosses).toEqual([]);
    expect(parseSave(raw).campaign.runId).toBe(s.campaign.runId);
    expect(parseSave(JSON.stringify(s))).toEqual(s);
  });
  it('backs up exact v6 text once, keeps old keys and backups, and performs no writes on a current reload', () => {
    const raw = JSON.stringify(v6, null, 4);
    const { data, setItem } = storage({
      'ascension.save.v6': raw,
      'ascension.save.v5.backup.storage-v6': 'older original',
    });
    const store = new GameStore();
    expect(store.load()).toBe(true);
    expect(data.get('ascension.save.v6')).toBe(raw);
    expect(data.get('ascension.save.v6.backup.wildlife-v12')).toBe(raw);
    expect(data.get('ascension.save.v5.backup.storage-v6')).toBe(
      'older original',
    );
    const saved = data.get(SAVE_KEY);
    setItem.mockClear();
    expect(store.load()).toBe(true);
    expect(data.get(SAVE_KEY)).toBe(saved);
    expect(setItem).not.toHaveBeenCalled();
  });
  it('preserves a legacy dead life and refuses succession instead of resetting its family', () => {
    const s = parseSave(
      JSON.stringify({ ...v6, dead: true, player: { ...v6.player, hp: 0 } }),
    );
    expect(s.dead).toBe(true);
    expect(s.children).toEqual(v6.children);
    expect(s.generation).toBe(2);
    expect(applyAction(s, { type: 'succeed', advance: true }).state).toBe(s);
  });
  it('rejects inconsistent completion, invalid arena positions, duplicate rewards and missing campaign data', () => {
    for (const mutate of [
      (s: State) => {
        s.campaign.regionalBoss.hp = 0;
      },
      (s: State) => {
        s.campaign.regionalBoss.x = 2;
      },
      (s: State) => {
        s.campaign.age = 'bronze' as never;
      },
      (s: State) => {
        s.campaign.liberatedRegions = [FIRST_REGIONAL_BOSS.regionId];
      },
      (s: State) => {
        s.campaign.defeatedBosses = ['duplicate', 'duplicate'];
      },
      (s: State) => {
        s.campaign.finalThreshold = true;
      },
      (s: State) => {
        s.campaign = undefined as never;
      },
    ]) {
      const s = newGame();
      mutate(s);
      expect(() => parseSave(JSON.stringify(s))).toThrow();
    }
    expect(() =>
      parseSave(JSON.stringify({ ...v6, campaign: newCampaign() })),
    ).toThrow(/unrecognized campaign/);
    for (const version of [3, 4, 9, 999])
      expect(() => parseSave(JSON.stringify({ ...v6, version }))).toThrow(
        /Unsupported/,
      );
  });
  it('does not overwrite a conflicting migration backup or fall back past invalid current data', () => {
    const cases: Record<string, string>[] = [
      {
        'ascension.save.v6': JSON.stringify(v6),
        'ascension.save.v6.backup.wildlife-v12': 'different',
      },
      { 'ascension.save.v6': JSON.stringify(v6), [SAVE_KEY]: '{' },
    ];
    for (const entries of cases) {
      const { data, setItem } = storage(entries);
      const original = new Map(data);
      const store = new GameStore();
      const state = store.state;
      expect(store.load()).toBe(false);
      expect(store.state).toBe(state);
      expect(data).toEqual(original);
      expect(setItem).not.toHaveBeenCalled();
    }
  });
});

describe('isolated regional encounter checkpoints', () => {
  it('does not erase a known victory by retrying a stale checkpoint after a failed save', () => {
    const { data } = storage();
    const store = new GameStore();
    store.state = inArena();
    expect(store.saveCheckpoint()).toBe(true);
    const before = data.get(CHECKPOINT_KEY);
    store.state = win(store.state);
    store.act({ type: 'damage', amount: 999 });
    const original = store.state;
    expect(store.hasCheckpoint()).toBe(false);
    expect(store.loadCheckpoint()).toBe(false);
    expect(store.message).toContain('predates a completed victory');
    expect(store.state).toBe(original);
    expect(store.state.campaign.liberatedRegions).toEqual([
      FIRST_REGIONAL_BOSS.regionId,
    ]);
    expect(data.get(CHECKPOINT_KEY)).toBe(before);
  });
  it('repairs a failed victory checkpoint through Save before a later death retry', () => {
    const { data, setItem } = storage();
    const store = new GameStore();
    store.state = inArena();
    expect(store.save()).toBe(true);
    expect(store.saveCheckpoint()).toBe(true);
    const before = data.get(SAVE_KEY);
    const checkpoint = data.get(CHECKPOINT_KEY);
    store.state = win(store.state);
    setItem.mockImplementation((key, value) => {
      if (key === CHECKPOINT_KEY) throw Error('Checkpoint write failed');
      return data.set(key, value);
    });
    expect(store.save()).toBe(false);
    expect(store.message).toContain('Victory could not be fully saved');
    expect(data.get(SAVE_KEY)).toBe(before);
    expect(data.get(CHECKPOINT_KEY)).toBe(checkpoint);
    setItem.mockImplementation((key, value) => data.set(key, value));
    expect(store.save()).toBe(true);
    const victory = structuredClone(store.state);
    expect(
      JSON.parse(data.get(CHECKPOINT_KEY)!).campaign.defeatedBosses,
    ).toEqual([FIRST_REGIONAL_BOSS.id]);
    store.act({ type: 'damage', amount: 999 });
    expect(store.loadCheckpoint()).toBe(true);
    expect(store.state).toEqual(victory);
    expect(store.act({ type: 'damageRegionalBoss', amount: 180 }).ok).toBe(
      false,
    );
    expect(store.state.inventory).toEqual(victory.inventory);
  });
  it('keeps the pre-fight checkpoint when manually saving an unfinished encounter', () => {
    const { data } = storage();
    const store = new GameStore();
    store.state = inArena();
    expect(store.saveCheckpoint()).toBe(true);
    const checkpoint = data.get(CHECKPOINT_KEY);
    store.act({ type: 'damageRegionalBoss', amount: 20 });
    store.state.player.hp = 40;
    expect(store.save()).toBe(true);
    expect(data.get(CHECKPOINT_KEY)).toBe(checkpoint);
    expect(JSON.parse(data.get(SAVE_KEY)!).campaign.regionalBoss.hp).toBe(160);
  });
  it('reports a partial victory save when the main write fails and permits a later retry', () => {
    const { data, setItem } = storage();
    const store = new GameStore();
    store.state = inArena();
    expect(store.save()).toBe(true);
    const original = data.get(SAVE_KEY);
    store.state = win(store.state);
    setItem.mockImplementation((key, value) => {
      if (key === SAVE_KEY) throw Error('Main write failed');
      return data.set(key, value);
    });
    expect(store.save()).toBe(false);
    expect(store.message).toContain(
      'victory checkpoint is saved, but the main save failed',
    );
    expect(data.get(SAVE_KEY)).toBe(original);
    expect(JSON.parse(data.get(CHECKPOINT_KEY)!).campaign.regionalBoss.hp).toBe(
      0,
    );
    setItem.mockImplementation((key, value) => data.set(key, value));
    expect(store.save()).toBe(true);
    expect(JSON.parse(data.get(SAVE_KEY)!).campaign.regionalBoss.hp).toBe(0);
  });
  it.each(['{', '{"version":99}', JSON.stringify({ version: 8 })])(
    'preserves an invalid checkpoint during victory Save: %s',
    (raw) => {
      const original = JSON.stringify(inArena());
      const { data } = storage({ [CHECKPOINT_KEY]: raw, [SAVE_KEY]: original });
      const store = new GameStore();
      store.state = win();
      expect(store.save()).toBe(false);
      expect(store.message).toContain('was preserved');
      expect(data.get(CHECKPOINT_KEY)).toBe(raw);
      expect(data.get(SAVE_KEY)).toBe(original);
    },
  );
  it('restores a living same-journey checkpoint after death without overwriting the manual save', () => {
    const { data, setItem } = storage({ [SAVE_KEY]: 'manual unchanged' });
    const store = new GameStore();
    store.state = inArena();
    const initial = structuredClone(store.state);
    expect(store.saveCheckpoint()).toBe(true);
    expect(store.hasCheckpoint()).toBe(true);
    store.act({ type: 'damage', amount: 999 });
    expect(store.state.dead).toBe(true);
    setItem.mockClear();
    expect(store.loadCheckpoint()).toBe(true);
    expect(store.state).toEqual(initial);
    expect(data.get(SAVE_KEY)).toBe('manual unchanged');
    expect(setItem).not.toHaveBeenCalled();
  });
  it('preserves malformed checkpoints and reports write failures without claiming success', () => {
    const { data, setItem } = storage({ [CHECKPOINT_KEY]: '{' });
    const store = new GameStore();
    store.state = inArena();
    const original = store.state;
    expect(store.saveCheckpoint()).toBe(false);
    expect(store.loadCheckpoint()).toBe(false);
    expect(store.state).toBe(original);
    expect(data.get(CHECKPOINT_KEY)).toBe('{');
    expect(setItem).not.toHaveBeenCalled();
    data.clear();
    setItem.mockImplementation(() => {
      throw Error('Storage full');
    });
    expect(store.saveCheckpoint()).toBe(false);
    expect(store.message).toContain('could not be saved');
    expect(store.hasCheckpoint()).toBe(false);
  });
  it('hides and rejects a previous journey checkpoint but can replace that valid checkpoint for a new encounter', () => {
    const { data } = storage();
    const store = new GameStore();
    store.state = inArena();
    expect(store.saveCheckpoint()).toBe(true);
    const original = data.get(CHECKPOINT_KEY);
    store.start('human', 'Another adventurer');
    expect(store.hasCheckpoint()).toBe(false);
    expect(store.loadCheckpoint()).toBe(false);
    expect(data.get(CHECKPOINT_KEY)).toBe(original);
    expect(store.saveCheckpoint()).toBe(true);
    expect(store.hasCheckpoint()).toBe(true);
    expect(data.get(CHECKPOINT_KEY)).not.toBe(original);
  });
});
