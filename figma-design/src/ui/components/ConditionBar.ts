import Phaser from 'phaser';
import { C, S, FONT_BODY } from '../UITheme';

// Displays an equipment condition value (0–100).
// Color transitions: normal → damaged → broken.
export class ConditionBar {
  static draw(
    scene:       Phaser.Scene,
    cont:        Phaser.GameObjects.Container,
    x:           number,
    y:           number,
    w:           number,
    condition:   number,   // 0–100
    showLabel    = true,
    showPercent  = true,
  ): void {
    const pct   = Math.max(0, Math.min(1, condition / 100));
    const color = ConditionBar.conditionColor(pct);
    const label = ConditionBar.conditionLabel(pct);

    if (showLabel) {
      cont.add(scene.add.text(x, y, 'Condition', {
        fontFamily: FONT_BODY, fontSize: '14px', color: S.dim,
      }));
    }
    if (showPercent) {
      const pctStr = pct === 0 ? 'BROKEN' : `${condition.toFixed(1)}%`;
      cont.add(scene.add.text(x + w, y, pctStr, {
        fontFamily: FONT_BODY, fontSize: '14px',
        color: pct === 0 ? S.red : (showLabel ? S.cream : S.dim),
      }).setOrigin(1, 0));
    }

    const barY = y + (showLabel ? 20 : 0);
    const bg   = scene.add.graphics();
    bg.fillStyle(0x080604);
    bg.fillRect(x, barY, w, 8);
    if (pct > 0) {
      bg.fillStyle(color);
      bg.fillRect(x, barY, w * pct, 8);
    }
    bg.lineStyle(1, 0x1e1a10, 0.4);
    bg.strokeRect(x, barY, w, 8);
    cont.add(bg);

    // Broken overlay stripe pattern
    if (pct === 0) {
      const sg = scene.add.graphics();
      sg.lineStyle(1, C.red, 0.4);
      for (let dx = 0; dx < w; dx += 6) sg.lineBetween(x + dx, barY, x + dx + 4, barY + 8);
      cont.add(sg);
    }
  }

  static conditionColor(pct: number): number {
    if (pct >= 0.7) return C.greenBright;
    if (pct >= 0.4) return 0xe87820;
    if (pct >  0)   return C.red;
    return C.red;
  }

  static conditionLabel(pct: number): string {
    if (pct === 0)   return 'BROKEN';
    if (pct < 0.3)   return 'Damaged';
    if (pct < 0.6)   return 'Worn';
    if (pct < 0.9)   return 'Good';
    return 'Pristine';
  }
}
