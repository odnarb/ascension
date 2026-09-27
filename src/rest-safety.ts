type Point = { x: number; y: number };
type Threat = Point & { hp: number };

/** Preserve the current reducer boundary: a living threat closer than four tiles. */
export function safeToSleep(player: Point, threats: readonly Threat[]) {
  return threats.every(
    (threat) =>
      threat.hp <= 0 ||
      Math.hypot(player.x - threat.x, player.y - threat.y) >= 4,
  );
}
