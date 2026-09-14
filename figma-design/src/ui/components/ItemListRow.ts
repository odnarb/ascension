import Phaser from 'phaser';
import { C, S, FONT_DISPLAY, FONT_BODY, ihex } from '../UITheme';

export interface ItemListRowData {
  letter:      string;
  color:       number;
  name:        string;
  secondary?:  string;   // type, quality, station label, etc.
  qty?:        number;
  value?:      number;   // coin
  disabled?:   boolean;
}

// A single reusable row for item lists in Repair, Trader, and similar screens.
// Selection highlight can be toggled in-place.
export class ItemListRow {
  private bg: Phaser.GameObjects.Graphics;
  private nameTxt: Phaser.GameObjects.Text;
  private selected: boolean;

  readonly rowH: number;

  constructor(
    private scene:  Phaser.Scene,
    cont:           Phaser.GameObjects.Container,
    private x:      number,
    private y:      number,
    private w:      number,
    h:              number,
    data:           ItemListRowData,
    selected        = false,
    onSelect?:      () => void,
  ) {
    this.rowH     = h;
    this.selected = selected;

    // Background
    this.bg = scene.add.graphics();
    this.redrawBg();
    cont.add(this.bg);

    // Icon
    const iconSz = Math.round(h * 0.65);
    const iconX  = x + 10;
    const iconY  = y + (h - iconSz) / 2;
    const iconG  = scene.add.graphics();
    iconG.fillStyle(data.color, 0.12);
    iconG.fillRect(iconX, iconY, iconSz, iconSz);
    iconG.lineStyle(1, data.color, 0.4);
    iconG.strokeRect(iconX, iconY, iconSz, iconSz);
    cont.add(iconG);
    cont.add(scene.add.text(iconX + iconSz / 2, iconY + iconSz / 2, data.letter, {
      fontFamily: FONT_DISPLAY, fontSize: `${Math.round(iconSz * 0.5)}px`,
      color: ihex(data.color), fontStyle: 'bold',
    }).setOrigin(0.5));

    // Text
    const textX = iconX + iconSz + 10;
    this.nameTxt = scene.add.text(textX, y + h * 0.28, data.name, {
      fontFamily: FONT_DISPLAY, fontSize: '15px',
      color: data.disabled ? S.dim : (selected ? S.gold : S.cream),
    });
    cont.add(this.nameTxt);

    if (data.secondary) {
      cont.add(scene.add.text(textX, y + h * 0.57, data.secondary, {
        fontFamily: FONT_BODY, fontSize: '13px', color: S.dim,
      }));
    }

    // Right-side labels
    if (data.qty !== undefined) {
      cont.add(scene.add.text(x + w - 10, y + h * 0.28, `×${data.qty}`, {
        fontFamily: FONT_BODY, fontSize: '14px', color: S.cream,
      }).setOrigin(1, 0));
    }
    if (data.value !== undefined) {
      cont.add(scene.add.text(x + w - 10, y + h * 0.57, `${data.value} coin`, {
        fontFamily: FONT_BODY, fontSize: '13px', color: S.goldDim,
      }).setOrigin(1, 0));
    }

    // Divider
    const dg = scene.add.graphics();
    dg.lineStyle(1, C.border, 0.2);
    dg.lineBetween(x, y + h, x + w, y + h);
    cont.add(dg);

    // Hit area
    if (!data.disabled && onSelect) {
      const hit = scene.add.rectangle(x + w / 2, y + h / 2, w, h)
        .setInteractive({ useHandCursor: true });
      hit.on('pointerover', () => { if (!this.selected) { this.bg.clear(); this.bg.fillStyle(0x1e1610); this.bg.fillRect(x, y, w, h); } });
      hit.on('pointerout',  () => { if (!this.selected) { this.bg.clear(); this.redrawBg(); } });
      hit.on('pointerup', onSelect);
      cont.add(hit);
    }
  }

  setSelected(sel: boolean): void {
    this.selected = sel;
    this.bg.clear();
    this.redrawBg();
    this.nameTxt.setColor(sel ? S.gold : S.cream);
  }

  private redrawBg(): void {
    if (this.selected) {
      this.bg.fillStyle(C.teal);
      this.bg.fillRect(this.x, this.y, this.w, this.rowH);
      this.bg.lineStyle(1, C.tealBorder, 0.4);
      this.bg.strokeRect(this.x, this.y, this.w, this.rowH);
    }
  }
}
