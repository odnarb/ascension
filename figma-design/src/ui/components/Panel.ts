import Phaser from 'phaser';
import { C, FONT_DISPLAY, S } from '../UITheme';

// Stateless drawing helpers for the Ascension panel material system.
// Panels read as blackened-iron containers: a recessed centre, a soft warm
// highlight along the top-left, a darker lower-right edge, a thin engraved
// border, and restrained brass corner ornament. No thick bevels or gloss.
export class Panel {
  static draw(
    g: Phaser.GameObjects.Graphics,
    x: number, y: number, w: number, h: number,
    fill: number = C.panelMid, border: number = C.border,
  ): void {
    // Base fill
    g.fillStyle(fill);
    g.fillRect(x, y, w, h);

    // Recessed centre — a fraction darker than the frame, inset from the edge
    const pad = 3;
    g.fillStyle(Panel.shade(fill, 0.82));
    g.fillRect(x + pad, y + pad, w - pad * 2, h - pad * 2);

    // Warm highlight along top + left (inside the frame)
    g.lineStyle(1, C.gold, 0.12);
    g.lineBetween(x + 1.5, y + 1.5, x + w - 1.5, y + 1.5);
    g.lineBetween(x + 1.5, y + 1.5, x + 1.5, y + h - 1.5);

    // Darker shadow along bottom + right
    g.lineStyle(1, 0x000000, 0.4);
    g.lineBetween(x + 1.5, y + h - 1.5, x + w - 1.5, y + h - 1.5);
    g.lineBetween(x + w - 1.5, y + 1.5, x + w - 1.5, y + h - 1.5);

    // Thin engraved outer border
    g.lineStyle(1, border, 0.9);
    g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

    Panel.corners(g, x, y, w, h);
  }

  // Restrained brass corner brackets.
  static corners(
    g: Phaser.GameObjects.Graphics,
    x: number, y: number, w: number, h: number,
    cs = 9, color = C.gold, alpha = 0.5,
  ): void {
    g.lineStyle(1, color, alpha);
    for (const [cx, cy, dx, dy] of [
      [x + 2,     y + 2,     1,  1],
      [x + w - 2, y + 2,    -1,  1],
      [x + 2,     y + h - 2, 1, -1],
      [x + w - 2, y + h - 2,-1, -1],
    ] as [number, number, number, number][]) {
      g.lineBetween(cx, cy, cx + dx * cs, cy);
      g.lineBetween(cx, cy, cx, cy + dy * cs);
    }
  }

  static divider(
    g: Phaser.GameObjects.Graphics,
    x1: number, y: number, x2: number, alpha = 0.35,
  ): void {
    // Engraved groove: a dark line with a faint light line beneath it.
    g.lineStyle(1, 0x000000, alpha * 0.8);
    g.lineBetween(x1, y, x2, y);
    g.lineStyle(1, C.gold, alpha * 0.28);
    g.lineBetween(x1, y + 1, x2, y + 1);
  }

  // Small summit / mountain mark — the Ascension signature motif.
  static summitMark(
    scene: Phaser.Scene,
    cont: Phaser.GameObjects.Container,
    cx: number, cy: number, s: number,
    color = C.gold, alpha = 0.9,
  ): void {
    const g = scene.add.graphics();
    g.lineStyle(Math.max(1.5, s * 0.14), color, alpha);
    g.beginPath();
    g.moveTo(cx - s, cy + s * 0.55);
    g.lineTo(cx - s * 0.3, cy - s * 0.55);
    g.lineTo(cx + s * 0.1, cy + s * 0.05);
    g.lineTo(cx + s * 0.5, cy - s * 0.85);
    g.lineTo(cx + s, cy + s * 0.55);
    g.strokePath();
    cont.add(g);
  }

  static header(
    scene: Phaser.Scene,
    cont: Phaser.GameObjects.Container,
    x: number, y: number, w: number, h: number,
    title: string,
  ): void {
    const hg = scene.add.graphics();
    // Header ribbon — a touch lighter than the panel body
    hg.fillStyle(C.panelMid);
    hg.fillRect(x, y, w, h);
    hg.fillStyle(0x000000, 0.25);
    hg.fillRect(x, y + h - 3, w, 3);
    Panel.divider(hg, x, y + h, x + w, 0.55);
    cont.add(hg);

    // Summit mark to the left of the title
    Panel.summitMark(scene, cont, x + 26, y + h / 2, 9, C.gold, 0.75);

    cont.add(scene.add.text(x + 46, y + h / 2, title.toUpperCase(), {
      fontFamily: FONT_DISPLAY, fontSize: '26px', color: S.gold, fontStyle: 'bold',
    }).setOrigin(0, 0.5));
  }

  static shade(hex: number, f: number): number {
    const r = Math.min(255, Math.round(((hex >> 16) & 0xff) * f));
    const g = Math.min(255, Math.round(((hex >> 8) & 0xff) * f));
    const b = Math.min(255, Math.round((hex & 0xff) * f));
    return (r << 16) | (g << 8) | b;
  }
}
