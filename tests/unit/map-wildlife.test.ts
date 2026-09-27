import { describe, expect, it } from 'vitest';
import { localMapThreats } from '../../src/map-renderer';
import { newGame } from '../../src/model';

describe('per-boar map markers (unit; pure functions, no network)', () => {
  it('shows each living boar at its own saved position, plus the regional boss', () => {
    const state = newGame();
    state.boars.forEach((boar, index) => {
      boar.hp = 50;
      boar.x = 10 + index;
      boar.y = 20 + index;
    });
    const threats = localMapThreats(state);
    expect(threats.map((threat) => threat.id)).toEqual([
      'boar',
      'boar-north',
      'boar-west',
      'regional-boss',
    ]);
    state.boars.forEach((boar) => {
      expect(
        threats.find((threat) => threat.id === boar.id)?.position,
      ).toMatchObject({ x: boar.x, y: boar.y });
    });
    expect(new Set(threats.map((threat) => threat.id)).size).toBe(
      threats.length,
    );
  });

  it('matches live movement by ID despite different array order and missing live entries', () => {
    const state = newGame();
    state.boars.forEach((boar) => {
      boar.hp = 50;
    });
    const live = {
      ordinary: [
        { id: 'boar-west', x: 6, y: 26 },
        { id: 'boar', x: 34, y: 26 },
        { id: 'unknown', x: 1, y: 1 },
      ],
      regional: { x: 12.1, y: 31.2 },
    };
    const markers = new Map(
      localMapThreats(state, live).map((threat) => [
        threat.id,
        threat.position,
      ]),
    );
    expect(markers.get('boar')).toEqual(live.ordinary[1]);
    expect(markers.get('boar-west')).toEqual(live.ordinary[0]);
    expect(markers.get('boar-north')).toMatchObject(
      state.boars.find((boar) => boar.id === 'boar-north')!,
    );
    expect(markers.get('regional-boss')).toEqual(live.regional);
    expect(markers.has('unknown')).toBe(false);
  });

  it('hides dead and pending boars independently, even if a stale live position remains', () => {
    const state = newGame();
    const north = state.boars.find((boar) => boar.id === 'boar-north')!;
    const west = state.boars.find((boar) => boar.id === 'boar-west')!;
    state.boars[0].hp = 0;
    state.boars[0].looted = false;
    north.hp = 25;
    west.hp = 0;
    west.looted = true;
    state.campaign.regionalBoss.hp = 0;
    expect(
      localMapThreats(state, {
        ordinary: state.boars.map(({ id, x, y }) => ({ id, x, y })),
        regional: state.campaign.regionalBoss,
      }).map((threat) => threat.id),
    ).toEqual(['boar-north']);
  });

  it('keeps pending first arrivals off the map until their individual safe-spawn gate succeeds', () => {
    const state = newGame();
    expect(localMapThreats(state).map((threat) => threat.id)).toEqual([
      'boar',
      'regional-boss',
    ]);
    state.boars.find((boar) => boar.id === 'boar-west')!.hp = 50;
    expect(localMapThreats(state).map((threat) => threat.id)).toEqual([
      'boar',
      'boar-west',
      'regional-boss',
    ]);
  });

  it('uses saved motion when only the regional live position is available without changing state', () => {
    const state = newGame();
    const before = structuredClone(state);
    const live = { regional: { x: 12.4, y: 31.3 } };
    const threats = localMapThreats(state, live);
    expect(
      threats.find((threat) => threat.id === 'boar')?.position,
    ).toMatchObject(state.boars[0]);
    expect(
      threats.find((threat) => threat.id === 'regional-boss')?.position,
    ).toEqual(live.regional);
    expect(state).toEqual(before);
  });
});
