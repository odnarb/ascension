import { describe, it, expect } from 'vitest';
import {
  WAYFINDING_SIGNS,
  roadPresentation,
  signVisibleAt,
} from '../../src/map-presentation';
import {
  roads,
  roadAt,
  water,
  fixtures,
  fixtureRadius,
  distance,
  WORLD_REVISION,
} from '../../src/world';
import { newGame, parseSave } from '../../src/model';

describe('compact map presentation (unit; no network)', () => {
  it('distinguishes inhabited lanes from service lanes and woodland tracks without changing the world revision', () => {
    const style = (id: string) =>
      roadPresentation(roads.find((road) => road.id === id)!);
    expect(style('village-lane').radius).toBeGreaterThan(
      style('craft-lane').radius,
    );
    expect(style('craft-lane').radius).toBeGreaterThan(
      style('woodland-trail').radius,
    );
    expect(style('homestead-lane').kind).toBe('trail');
    expect(WORLD_REVISION).toBe(2);
  });
  it('points each sign along a connected, collision-free immediate road leg', () => {
    for (const sign of WAYFINDING_SIGNS)
      for (const entry of sign.entries) {
        for (let step = 0; step <= 40; step++) {
          const t = step / 40,
            p = {
              x: sign.junction.x + (entry.next.x - sign.junction.x) * t,
              y: sign.junction.y + (entry.next.y - sign.junction.y) * t,
            };
          expect(roadAt(p.x, p.y), `${sign.id}: ${entry.label}`).toBe(true);
          expect(water(p.x, p.y)).toBe(false);
          expect(
            fixtures.some(
              (f) =>
                fixtureRadius(f) > 0 && distance(p, f) < fixtureRadius(f) + 0.2,
            ),
            `${sign.id}: ${entry.label}`,
          ).toBe(false);
        }
      }
  });
  it('yields decorative signs to saved property without changing that property or saved work', () => {
    for (const sign of WAYFINDING_SIGNS) {
      const s = newGame();
      s.buildings.push({
        id: 'cottage',
        kind: 'cottage',
        x: sign.point.x,
        y: sign.point.y,
        condition: 71,
        construction: { workSeconds: 31.5 },
      });
      const raw = JSON.stringify(s),
        loaded = parseSave(raw);
      expect(loaded).toEqual(s);
      expect(signVisibleAt(sign, loaded.buildings)).toBe(false);
      expect(signVisibleAt(sign, [])).toBe(true);
      expect(JSON.stringify(loaded)).toBe(raw);
    }
  });
});
