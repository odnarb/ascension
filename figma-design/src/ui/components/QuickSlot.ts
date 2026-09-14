import Phaser from 'phaser';
import { C, S, FONT_BODY } from '../UITheme';
import { ItemIcon, type IconKey } from './ItemIcon';

export interface QuickSlotData {
  letter: string;
  color:  number;
  icon?:  IconKey;
  qty?:   number;
}

// A single quick-access slot for the bottom bar.
// Supports: slot number, icon, quantity, selected state.
// Future: cooldown overlay, disabled state.
export class QuickSlot {
  private bg: Phaser.GameObjects.Graphics;
  private selected: boolean;

  constructor(
    private scene:    Phaser.Scene,
    cont:             Phaser.GameObjects.Container,
    private x:        number,
    private y:        number,
    private sz:        number,
    slotNum:          number,
    item:             QuickSlotData | null,
    selected          = false,
    onSelect?:        () => void,
  ) {
    this.selected = selected;

    this.bg = scene.add.graphics();
    this.redrawBg();
    cont.add(this.bg);

    if (item) {
      const iconG = scene.add.graphics();
      iconG.fillStyle(item.color, 0.14);
      iconG.fillRect(x + 4, y + 4, sz - 8, sz - 8);
      cont.add(iconG);

      ItemIcon.draw(scene, cont, x + sz / 2, y + sz / 2, sz * 0.6, item.icon ?? 'rune', item.color);

      if (item.qty && item.qty > 1) {
        cont.add(scene.add.text(x + sz - 3, y + sz - 3, String(item.qty), {
          fontFamily: FONT_BODY, fontSize: '13px', color: S.cream,
        }).setOrigin(1));
      }
    }

    cont.add(scene.add.text(x + 4, y + 3, String(slotNum), {
      fontFamily: FONT_BODY, fontSize: '11px', color: '#4a3820',
    }));

    if (onSelect) {
      const hit = scene.add.rectangle(x + sz / 2, y + sz / 2, sz, sz)
        .setInteractive({ useHandCursor: true });
      hit.on('pointerdown', onSelect);
      cont.add(hit);
    }
  }

  setSelected(sel: boolean): void {
    this.selected = sel;
    this.bg.clear();
    this.redrawBg();
  }

  private redrawBg(): void {
    const { x, y, sz, selected: sel } = this;
    const g = this.bg;
    g.fillStyle(sel ? 0x143038 : 0x181210);
    g.fillRect(x, y, sz, sz);
    g.fillStyle(0x000000, sel ? 0.15 : 0.3);
    g.fillRect(x + 2, y + 2, sz - 4, sz - 4);
    g.lineStyle(1, sel ? C.tealBorder : C.gold, sel ? 0.4 : 0.14);
    g.lineBetween(x + 1.5, y + 1.5, x + sz - 1.5, y + 1.5);
    g.lineBetween(x + 1.5, y + 1.5, x + 1.5, y + sz - 1.5);
    g.lineStyle(sel ? 1.5 : 1, sel ? C.tealBorder : C.gold, sel ? 0.9 : 0.3);
    g.strokeRect(x + 0.5, y + 0.5, sz - 1, sz - 1);
  }
}
