import { expect, it } from 'vitest';
import { CombatAnimation } from '../../src/combat-animation';
it('plays each melee phase and releases the walking pose at the attack cooldown', () => {
  const animation = new CombatAnimation();
  animation.start(false, false, false);
  animation.advance(0.04); // Sample inside each pose, away from floating-point boundaries.
  const frames = [];
  for (let i = 0; i < 4; i++) {
    frames.push(animation.pose?.frame);
    animation.advance(0.35 / 4);
  }
  expect(frames).toEqual([0, 1, 2, 3]);
  expect(animation.pose).toBeNull();
});
it('keeps casting direction fixed and clears transient poses on loading', () => {
  const animation = new CombatAnimation();
  animation.start(true, true, true);
  expect(animation.pose).toEqual({ frame: 12, flipX: true });
  animation.advance(0.4);
  expect(animation.pose).toEqual({ frame: 14, flipX: true });
  animation.reset();
  expect(animation.pose).toBeNull();
  animation.start(false, false, false);
  expect(animation.pose).toEqual({ frame: 0, flipX: false });
});
