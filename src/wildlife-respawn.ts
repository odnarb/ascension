export type WorldPoint = Readonly<{ x: number; y: number }>;
export type Rect = Readonly<{
  x: number;
  y: number;
  width: number;
  height: number;
}>;

export type CameraView = Readonly<{
  scrollX: number;
  scrollY: number;
  width: number;
  height: number;
  zoom: number;
}>;

export type WildlifeRespawnCheck = Readonly<{
  now: number;
  defeatedAt: number;
  delay: number;
  hp: number;
  looted: boolean;
  home: WorldPoint | null | undefined;
  player: WorldPoint;
  minPlayerDistance: number;
  homeValid: boolean;
  /** World-space union of the candidate sprite and its ground shadow. */
  spawnBounds: Rect;
  /** Camera view in the same projected coordinate space as spawnBounds. */
  view: Rect;
}>;

const nonnegative = (value: number) => Number.isFinite(value) && value >= 0;
const validPoint = (
  point: WorldPoint | null | undefined,
): point is WorldPoint =>
  !!point && Number.isFinite(point.x) && Number.isFinite(point.y);
const validRect = (rect: Rect) =>
  !!rect &&
  Number.isFinite(rect.x) &&
  Number.isFinite(rect.y) &&
  Number.isFinite(rect.width) &&
  rect.width > 0 &&
  Number.isFinite(rect.height) &&
  rect.height > 0 &&
  Number.isFinite(rect.x + rect.width) &&
  Number.isFinite(rect.y + rect.height);

/** Current unrotated, center-origin camera view; no cached worldView required. */
export function currentWorldView(camera: CameraView): Rect {
  const empty = { x: 0, y: 0, width: 0, height: 0 };
  if (
    !Number.isFinite(camera.scrollX) ||
    !Number.isFinite(camera.scrollY) ||
    !Number.isFinite(camera.width) ||
    camera.width <= 0 ||
    !Number.isFinite(camera.height) ||
    camera.height <= 0 ||
    !Number.isFinite(camera.zoom) ||
    camera.zoom <= 0
  )
    return empty;
  const width = camera.width / camera.zoom;
  const height = camera.height / camera.zoom;
  // Two world pixels cover rendering roundoff; this does not alter player reach.
  const view = {
    x: camera.scrollX + camera.width / 2 - width / 2 - 2,
    y: camera.scrollY + camera.height / 2 - height / 2 - 2,
    width: width + 4,
    height: height + 4,
  };
  // An unready or invalid camera must never grant off-camera respawn permission.
  return validRect(view) ? view : empty;
}

/** Only replaces recovered, looted wildlife when its whole appearance is unseen. */
export function canRespawnWildlife(check: WildlifeRespawnCheck): boolean {
  if (
    !nonnegative(check.now) ||
    // Accepted saves include negative timestamps (the initial sentinel is -9999).
    // Let elapsed time decide readiness rather than narrowing the save contract.
    !Number.isFinite(check.defeatedAt) ||
    !nonnegative(check.delay) ||
    !nonnegative(check.minPlayerDistance) ||
    !Number.isFinite(check.hp) ||
    check.hp > 0 ||
    check.looted !== true ||
    check.homeValid !== true ||
    !validPoint(check.home) ||
    !validPoint(check.player) ||
    !validRect(check.spawnBounds) ||
    !validRect(check.view) ||
    check.now - check.defeatedAt < check.delay
  )
    return false;

  const distance = Math.hypot(
    check.home.x - check.player.x,
    check.home.y - check.player.y,
  );
  if (!Number.isFinite(distance) || distance <= check.minPlayerDistance)
    return false;

  const spawn = check.spawnBounds,
    view = check.view;
  // Touching the camera edge is still visible, including the ground shadow.
  return (
    spawn.x + spawn.width < view.x ||
    spawn.x > view.x + view.width ||
    spawn.y + spawn.height < view.y ||
    spawn.y > view.y + view.height
  );
}
