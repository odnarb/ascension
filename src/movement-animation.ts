/** Eight poses per view; advance by ground distance, not render frame rate. */
export class MovementAnimation {
  private phase = 0;
  private back = false;
  private flipped = false;

  reset() {
    this.phase = 0;
    this.back = false;
    this.flipped = false;
  }

  sample(
    dx: number,
    dy: number,
    facingX: number,
    facingY: number,
    airborne: boolean,
  ) {
    if (facingY !== 0) this.back = facingY < 0;
    if (facingX !== 0) this.flipped = facingX < 0;
    const distance = Math.hypot(dx, dy);
    if (airborne || distance < 0.001) this.phase = 0;
    else this.phase = (this.phase + distance / 96) % 1;
    const pose = airborne
      ? 2
      : distance < 0.001
        ? 3
        : Math.floor(this.phase * 8);
    return { frame: (this.back ? 8 : 0) + pose, flipX: this.flipped };
  }
}
