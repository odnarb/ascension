import Phaser from 'phaser';
import { C, S, FONT_BODY } from '../UITheme';

// Carry-weight progress bar.
// Turns red when the player is overloaded (≥ capacity).
export class WeightBar {
  static draw(
    scene:    Phaser.Scene,
    cont:     Phaser.GameObjects.Container,
    x:        number,
    y:        number,
    w:        number,
    current:  number,   // lb
    capacity: number,   // lb
    showBar   = true,
  ): void {
    const pct        = Math.min(1, current / capacity);
    const overloaded = current >= capacity;
    const color      = overloaded ? C.red : C.gold;
    const label      = `${current.toFixed(1)} / ${capacity} lb`;

    cont.add(scene.add.text(x, y, 'Carry Weight', {
      fontFamily: FONT_BODY, fontSize: '14px', color: S.dim,
    }));
    cont.add(scene.add.text(x + w, y, label, {
      fontFamily: FONT_BODY, fontSize: '14px',
      color: overloaded ? S.red : S.cream,
    }).setOrigin(1, 0));

    if (showBar) {
      const barY = y + 20;
      const bg   = scene.add.graphics();
      bg.fillStyle(0x080604);
      bg.fillRect(x, barY, w, 7);
      bg.fillStyle(color);
      bg.fillRect(x, barY, w * pct, 7);
      bg.lineStyle(1, 0x1e1a10, 0.4);
      bg.strokeRect(x, barY, w, 7);
      cont.add(bg);
    }
  }
}
