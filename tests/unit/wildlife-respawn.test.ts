import { describe, expect, it } from 'vitest';
import { newGame, parseSave } from '../../src/model';
import {
  canRespawnWildlife,
  currentWorldView,
  type CameraView,
  type Rect,
  type WildlifeRespawnCheck,
} from '../../src/wildlife-respawn';

const ready = (): WildlifeRespawnCheck => ({
  now: 45,
  defeatedAt: 10,
  delay: 35,
  hp: 0,
  looted: true,
  home: { x: 10, y: 10 },
  player: { x: 0, y: 0 },
  minPlayerDistance: 5,
  homeValid: true,
  spawnBounds: { x: 400, y: 160, width: 80, height: 100 },
  view: { x: 100, y: 100, width: 200, height: 120 },
});

describe('current camera view', () => {
  it('uses the current center and zoom with two world pixels of padding on every side', () => {
    expect(
      currentWorldView({
        scrollX: 100,
        scrollY: 200,
        width: 200,
        height: 100,
        zoom: 2,
      }),
    ).toEqual({
      x: 148,
      y: 223,
      width: 104,
      height: 54,
    });
    expect(
      currentWorldView({
        scrollX: -100,
        scrollY: -50,
        width: 200,
        height: 100,
        zoom: 1,
      }),
    ).toEqual({
      x: -102,
      y: -52,
      width: 204,
      height: 104,
    });
  });

  it('immediately changes respawn permission after centerOn changes scroll', () => {
    const camera = {
      scrollX: 100,
      scrollY: 100,
      width: 200,
      height: 120,
      zoom: 1,
    };
    expect(
      canRespawnWildlife({ ...ready(), view: currentWorldView(camera) }),
    ).toBe(true);
    // centerOn(500,160) updates scroll to (400,100) for this camera size.
    expect(
      canRespawnWildlife({
        ...ready(),
        view: currentWorldView({ ...camera, scrollX: 400 }),
      }),
    ).toBe(false);
    expect(
      canRespawnWildlife({
        ...ready(),
        view: currentWorldView({ ...camera, scrollY: 400 }),
      }),
    ).toBe(true);
  });

  it('immediately includes a previously unseen spawn when zooming out', () => {
    const camera = { scrollX: 0, scrollY: 0, width: 200, height: 120, zoom: 1 };
    const check = {
      ...ready(),
      spawnBounds: { x: 230, y: 40, width: 20, height: 40 },
    };
    expect(
      canRespawnWildlife({ ...check, view: currentWorldView(camera) }),
    ).toBe(true);
    expect(
      canRespawnWildlife({
        ...check,
        view: currentWorldView({ ...camera, zoom: 0.5 }),
      }),
    ).toBe(false);
    const beside = {
      ...check,
      spawnBounds: { x: 185, y: 40, width: 10, height: 30 },
    };
    expect(
      canRespawnWildlife({ ...beside, view: currentWorldView(camera) }),
    ).toBe(false);
    expect(
      canRespawnWildlife({
        ...beside,
        view: currentWorldView({ ...camera, zoom: 2 }),
      }),
    ).toBe(true);
  });

  it.each([
    [{ x: 200.5, y: 20, width: 10, height: 20 }, false],
    [{ x: 202, y: 20, width: 10, height: 20 }, false],
    [{ x: 202.001, y: 20, width: 10, height: 20 }, true],
    [{ x: -12, y: 20, width: 10, height: 20 }, false],
    [{ x: -12.001, y: 20, width: 10, height: 20 }, true],
  ] satisfies [Rect, boolean][])(
    'keeps the padded camera edge conservative for %j',
    (spawnBounds, expected) => {
      const view = currentWorldView({
        scrollX: 0,
        scrollY: 0,
        width: 200,
        height: 120,
        zoom: 1,
      });
      expect(canRespawnWildlife({ ...ready(), spawnBounds, view })).toBe(
        expected,
      );
    },
  );

  it.each([
    { zoom: 0 },
    { zoom: -1 },
    { zoom: NaN },
    { zoom: Infinity },
    { width: 0 },
    { width: -1 },
    { height: 0 },
    { height: -1 },
    { scrollX: Infinity },
    { scrollY: NaN },
    { width: 1e308, zoom: 0.001 },
  ] satisfies Partial<CameraView>[])(
    'rejects unready or invalid camera inputs %j',
    (change) => {
      const view = currentWorldView({
        scrollX: 0,
        scrollY: 0,
        width: 200,
        height: 120,
        zoom: 1,
        ...change,
      });
      expect(view).toEqual({ x: 0, y: 0, width: 0, height: 0 });
      expect(canRespawnWildlife({ ...ready(), view })).toBe(false);
    },
  );
});

describe('wildlife respawn policy (unit; no clock, scene or network)', () => {
  it.each([
    [44.999, false],
    [45, true],
    [46, true],
    [4330, true],
  ])(
    'uses supplied elapsed time at %s seconds, including a sleep jump',
    (now, expected) => {
      expect(canRespawnWildlife({ ...ready(), now })).toBe(expected);
    },
  );

  it('does not treat elapsed sleep time as permission to replace visible or unlooted remains', () => {
    const slept = { ...ready(), now: 4330 };
    expect(canRespawnWildlife({ ...slept, looted: false })).toBe(false);
    expect(
      canRespawnWildlife({
        ...slept,
        spawnBounds: { x: 140, y: 120, width: 80, height: 60 },
      }),
    ).toBe(false);
    expect(canRespawnWildlife({ ...slept, player: { x: 9, y: 9 } })).toBe(
      false,
    );
  });

  it.each([
    [0, true],
    [-1, true],
    [0.001, false],
    [50, false],
  ])('requires a defeated animal, hp=%s', (hp, expected) => {
    expect(canRespawnWildlife({ ...ready(), hp })).toBe(expected);
  });

  it.each([null, undefined])('rejects a missing home: %s', (home) => {
    expect(canRespawnWildlife({ ...ready(), home })).toBe(false);
  });

  it('requires a valid home and looted remains independently of the timer', () => {
    expect(canRespawnWildlife({ ...ready(), homeValid: false })).toBe(false);
    expect(canRespawnWildlife({ ...ready(), looted: false })).toBe(false);
  });

  it.each([
    [{ x: 10, y: 10 }, false],
    [{ x: 7, y: 6 }, false],
    [{ x: 10, y: 5.001 }, false],
    [{ x: 10, y: 4.999 }, true],
  ])(
    'requires strictly more than the player-distance limit at %j',
    (player, expected) => {
      expect(canRespawnWildlife({ ...ready(), player })).toBe(expected);
    },
  );

  it.each([
    ['left', { x: 19.999, y: 120, width: 80, height: 60 }],
    ['right', { x: 300.001, y: 120, width: 80, height: 60 }],
    ['top', { x: 140, y: 39.999, width: 80, height: 60 }],
    ['bottom', { x: 140, y: 220.001, width: 80, height: 60 }],
  ] satisfies [string, Rect][])(
    'allows a full rectangle strictly beyond the %s edge',
    (_edge, spawnBounds) => {
      expect(canRespawnWildlife({ ...ready(), spawnBounds })).toBe(true);
    },
  );

  it.each([
    ['left', { x: 20, y: 120, width: 80, height: 60 }],
    ['right', { x: 300, y: 120, width: 80, height: 60 }],
    ['top', { x: 140, y: 40, width: 80, height: 60 }],
    ['bottom', { x: 140, y: 220, width: 80, height: 60 }],
    ['corner', { x: 300, y: 220, width: 80, height: 60 }],
  ] satisfies [string, Rect][])(
    'treats contact with the %s edge as visible',
    (_edge, spawnBounds) => {
      expect(canRespawnWildlife({ ...ready(), spawnBounds })).toBe(false);
    },
  );

  it.each([
    { x: 295, y: 120, width: 80, height: 60 },
    { x: 140, y: 215, width: 80, height: 60 },
    { x: 140, y: 120, width: 80, height: 60 },
    { x: 0, y: 0, width: 500, height: 500 },
  ])(
    'rejects any overlap of the full sprite/shadow union %j',
    (spawnBounds) => {
      expect(canRespawnWildlife({ ...ready(), spawnBounds })).toBe(false);
    },
  );

  it('lets the caller include a shadow extending into view even when the sprite is outside', () => {
    expect(
      canRespawnWildlife({
        ...ready(),
        spawnBounds: { x: 301, y: 130, width: 80, height: 70 },
      }),
    ).toBe(true);
    expect(
      canRespawnWildlife({
        ...ready(),
        spawnBounds: { x: 296, y: 130, width: 85, height: 90 },
      }),
    ).toBe(false);
  });

  it.each(['now', 'delay', 'minPlayerDistance'] as const)(
    'rejects invalid %s',
    (field) => {
      for (const value of [NaN, Infinity, -Infinity, -0.01])
        expect(canRespawnWildlife({ ...ready(), [field]: value })).toBe(false);
    },
  );

  it.each([-10000, -9999, -0.01])(
    'preserves recovery from a valid saved defeat timestamp of %s',
    (defeatedAt) => {
      const state = newGame();
      state.clock = 100;
      state.boars[0].hp = 0;
      state.boars[0].looted = true;
      state.boars[0].defeatedAt = defeatedAt;
      const loaded = parseSave(JSON.stringify(state));
      expect(loaded).toEqual(state);
      const check = {
        ...ready(),
        now: loaded!.clock,
        defeatedAt: loaded!.boars[0].defeatedAt,
        hp: loaded!.boars[0].hp,
        looted: loaded!.boars[0].looted,
      };
      expect(canRespawnWildlife(check)).toBe(true);
      expect(canRespawnWildlife({ ...check, looted: false })).toBe(false);
      expect(canRespawnWildlife({ ...check, view: check.spawnBounds })).toBe(
        false,
      );
    },
  );

  it('rejects nonfinite defeat timestamps', () => {
    for (const defeatedAt of [NaN, Infinity, -Infinity])
      expect(canRespawnWildlife({ ...ready(), defeatedAt })).toBe(false);
  });

  it('rejects nonfinite health, positions and overflowed position differences', () => {
    for (const value of [NaN, Infinity, -Infinity]) {
      expect(canRespawnWildlife({ ...ready(), hp: value })).toBe(false);
      expect(
        canRespawnWildlife({ ...ready(), home: { x: value, y: 10 } }),
      ).toBe(false);
      expect(
        canRespawnWildlife({ ...ready(), player: { x: 0, y: value } }),
      ).toBe(false);
    }
    expect(
      canRespawnWildlife({
        ...ready(),
        home: { x: 1e308, y: 0 },
        player: { x: -1e308, y: 0 },
      }),
    ).toBe(false);
  });

  it.each(['spawnBounds', 'view'] as const)(
    'rejects invalid or empty %s',
    (field) => {
      for (const rect of [
        { x: NaN, y: 0, width: 1, height: 1 },
        { x: 0, y: Infinity, width: 1, height: 1 },
        { x: 0, y: 0, width: 0, height: 1 },
        { x: 0, y: 0, width: -1, height: 1 },
        { x: 0, y: 0, width: 1, height: 0 },
        { x: 0, y: 0, width: 1, height: -1 },
        { x: 0, y: 0, width: Infinity, height: 1 },
        { x: 0, y: 0, width: 1, height: NaN },
        { x: 1e308, y: 0, width: 1e308, height: 1 },
      ])
        expect(canRespawnWildlife({ ...ready(), [field]: rect })).toBe(false);
    },
  );

  it('supports a zero delay but rejects backwards time and player contact', () => {
    expect(canRespawnWildlife({ ...ready(), now: 10, delay: 0 })).toBe(true);
    expect(canRespawnWildlife({ ...ready(), now: 9, delay: 0 })).toBe(false);
    expect(
      canRespawnWildlife({
        ...ready(),
        player: { x: 10, y: 10 },
        minPlayerDistance: 0,
      }),
    ).toBe(false);
  });

  it('is deterministic and leaves all supplied state and bounds untouched', () => {
    const input = ready();
    const before = structuredClone(input);
    Object.freeze(input.home);
    Object.freeze(input.player);
    Object.freeze(input.spawnBounds);
    Object.freeze(input.view);
    Object.freeze(input);
    expect(canRespawnWildlife(input)).toBe(true);
    expect(canRespawnWildlife(input)).toBe(true);
    expect(input).toEqual(before);
    // Committing a new living animal prevents another respawn decision.
    expect(canRespawnWildlife({ ...input, hp: 50, looted: false })).toBe(false);
  });
});
