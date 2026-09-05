import { describe, expect, it } from 'vitest';
import { MovementAnimation } from '../../src/movement-animation';

describe('movement animation', () => {
  it('keeps the same gait at different render rates and slows with travel speed', () => {
    const fast = new MovementAnimation();
    const slow = new MovementAnimation();
    const a = fast.sample(36, 0, 1, 0, false);
    for (let i = 0; i < 5; i++) slow.sample(6, 0, 1, 0, false);
    expect(slow.sample(6, 0, 1, 0, false)).toEqual(a);
    expect(
      new MovementAnimation().sample(18, 0, 1, 0, false).frame,
    ).toBeLessThan(a.frame);
  });
  it('rests when blocked and holds an airborne pose instead of walking in the air', () => {
    const gait = new MovementAnimation();
    gait.sample(30, 0, 1, 0, false);
    const stopped = gait.sample(0, 0, 1, 0, false);
    expect(gait.sample(0, 0, 1, 0, false)).toEqual(stopped);
    const jump = gait.sample(10, 0, 1, 0, true);
    expect(gait.sample(40, 0, 1, 0, true)).toEqual(jump);
    expect(jump).not.toEqual(stopped);
  });
  it('uses the back view going north and preserves left facing for vertical movement', () => {
    const gait = new MovementAnimation();
    expect(gait.sample(-10, -10, -1, -1, false)).toMatchObject({ flipX: true });
    const north = gait.sample(0, -10, 0, -1, false);
    expect(north.frame).toBeGreaterThanOrEqual(8);
    expect(north.flipX).toBe(true);
    expect(gait.sample(0, 10, 0, 1, false).frame).toBeLessThan(8);
    gait.reset();
    expect(gait.sample(0, 0, 1, 0, false).flipX).toBe(false);
  });
});
