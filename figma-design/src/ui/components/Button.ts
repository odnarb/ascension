import Phaser from 'phaser';
import { C, FONT_DISPLAY } from '../UITheme';

export interface ButtonConfig {
  label:      string;
  x: number; y: number; w: number; h: number;
  enabled?:   boolean;
  fill?:      number;
  fillHover?: number;
  border?:    number;
  textColor?: string;
  fontSize?:  string;
  onClick?:   () => void;
}

// Physically-integrated action button: dark body, a soft top highlight, a
// darker seated base, an engraved border, and a tactile press. Disabled reads
// as unlit metal. No rounded web-button styling.
export class Button {
  static draw(
    scene: Phaser.Scene,
    cont: Phaser.GameObjects.Container,
    cfg: ButtonConfig,
  ): void {
    const { x, y, w, h, label } = cfg;
    const enabled   = cfg.enabled   ?? true;
    const fill      = cfg.fill      ?? C.green;
    const fillHover = cfg.fillHover ?? C.greenMid;
    const border    = cfg.border    ?? C.greenBright;
    const textColor = cfg.textColor ?? '#d8f0b0';
    const fontSize  = cfg.fontSize  ?? '20px';

    const shade = (hex: number, f: number): number => {
      const r = Math.min(255, Math.round(((hex >> 16) & 0xff) * f));
      const g = Math.min(255, Math.round(((hex >> 8) & 0xff) * f));
      const b = Math.min(255, Math.round((hex & 0xff) * f));
      return (r << 16) | (g << 8) | b;
    };

    const bg = scene.add.graphics();
    const txt = scene.add.text(x + w / 2, y + h / 2, label, {
      fontFamily: FONT_DISPLAY, fontSize, fontStyle: 'bold',
      color: enabled ? textColor : '#4a3828',
    }).setOrigin(0.5);

    const redraw = (state: 'idle' | 'hover' | 'press') => {
      bg.clear();
      if (!enabled) {
        bg.fillStyle(0x18130c);
        bg.fillRect(x, y, w, h);
        bg.lineStyle(1, C.border, 0.45);
        bg.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
        return;
      }
      const body = state === 'hover' ? fillHover : fill;
      // seated base shadow
      bg.fillStyle(0x000000, 0.5);
      bg.fillRect(x, y + h - 3, w, 3);
      // body
      bg.fillStyle(shade(body, state === 'press' ? 0.8 : 1));
      bg.fillRect(x, y, w, h - (state === 'press' ? 1 : 3));
      // top highlight
      if (state !== 'press') {
        bg.fillStyle(shade(body, 1.35), 0.5);
        bg.fillRect(x + 1, y + 1, w - 2, 2);
      }
      // engraved border
      bg.lineStyle(1.5, border, state === 'idle' ? 0.75 : 0.95);
      bg.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      txt.setY(y + h / 2 + (state === 'press' ? 1 : -1));
    };
    redraw('idle');
    cont.add(bg);
    cont.add(txt);

    if (enabled && cfg.onClick) {
      const hit = scene.add.rectangle(x + w / 2, y + h / 2, w, h)
        .setInteractive({ useHandCursor: true });
      hit.on('pointerover', () => redraw('hover'));
      hit.on('pointerout',  () => redraw('idle'));
      hit.on('pointerdown', () => redraw('press'));
      hit.on('pointerup',   () => { redraw('hover'); cfg.onClick!(); });
      cont.add(hit);
    }
  }
}
