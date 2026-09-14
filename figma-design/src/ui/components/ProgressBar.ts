import Phaser from 'phaser';
import { S, FONT_BODY } from '../UITheme';

export class ProgressBar {
  static draw(
    scene: Phaser.Scene,
    cont: Phaser.GameObjects.Container,
    x: number, y: number, w: number,
    label: string, val: number, max: number,
    color: number,
    fontSize = '15px',
  ): void {
    cont.add(scene.add.text(x, y, label, {
      fontFamily: FONT_BODY, fontSize, color: S.dim,
    }));
    cont.add(scene.add.text(x + w, y, `${val} / ${max}`, {
      fontFamily: FONT_BODY, fontSize, color: S.cream,
    }).setOrigin(1, 0));

    const barY = y + 20;
    const g = scene.add.graphics();
    g.fillStyle(0x080604);
    g.fillRect(x, barY, w, 8);
    g.fillStyle(color);
    g.fillRect(x, barY, Math.max(0, w * (val / max)), 8);
    g.lineStyle(1, 0x1e1a10, 0.4);
    g.strokeRect(x, barY, w, 8);
    cont.add(g);
  }
}
