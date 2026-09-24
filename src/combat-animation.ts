/** A successful hand action temporarily takes visual priority over walking. */
export class CombatAnimation {
  private elapsed = 0;
  private duration = 0;
  private offset = 0;
  private flipX = false;

  start(
    magic: boolean,
    back: boolean,
    flipX: boolean,
    duration = magic ? 0.6 : 0.35,
  ) {
    this.elapsed = 0;
    this.duration =
      Number.isFinite(duration) && duration > 0 ? duration : magic ? 0.6 : 0.35;
    this.offset = (magic ? 8 : 0) + (back ? 4 : 0);
    this.flipX = flipX;
  }
  advance(dt: number) {
    this.elapsed += Math.max(0, dt);
  }
  reset() {
    this.duration = 0;
    this.elapsed = 0;
  }
  get pose() {
    if (this.elapsed >= this.duration) return null;
    return {
      frame:
        this.offset +
        Math.min(3, Math.floor((this.elapsed / this.duration) * 4)),
      flipX: this.flipX,
    };
  }
}
