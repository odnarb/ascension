import Phaser from 'phaser';
import { C, QUALITY_C, FONT_BODY } from '../UITheme';
import { ItemIcon, type IconKey } from './ItemIcon';
import type { Quality } from '../../data/items';

// Display data for a single inventory cell — decoupled from the data model.
export interface SlotDisplay {
  letter:     string;
  color:      number;
  icon?:      IconKey;
  qty?:       number;
  quality?:   Quality;
  condition?: number; // 0–100, optional condition pip
}

// Inventory grid cell. The selection highlight can be updated in-place
// without destroying the cell's other GameObjects.
export class ItemSlot {
  private bg:       Phaser.GameObjects.Graphics;
  private selected: boolean;
  private hasItem:  boolean;
  private broken:   boolean;

  constructor(
    private scene:    Phaser.Scene,
    cont:             Phaser.GameObjects.Container,
    private x:        number,
    private y:        number,
    private sz:       number,
    item:             SlotDisplay | null,
    selected:         boolean,
    onSelect?:        () => void,
  ) {
    this.selected = selected;
    this.hasItem  = !!item;
    this.broken   = !!item && item.condition !== undefined && item.condition <= 0;
    this.bg       = scene.add.graphics();
    this.redrawBg();
    cont.add(this.bg);

    if (item) {
      const qc = item.quality ? (QUALITY_C[item.quality] ?? 0) : 0;

      const iconBg = scene.add.graphics();
      iconBg.fillStyle(item.color, this.broken ? 0.06 : 0.13);
      iconBg.fillRect(x + 4, y + 4, sz - 8, sz - 22);
      if (qc) { iconBg.lineStyle(1, qc, 0.3); iconBg.strokeRect(x + 4, y + 4, sz - 8, sz - 22); }
      cont.add(iconBg);

      ItemIcon.draw(scene, cont, x + sz / 2, y + (sz - 18) / 2, (sz - 20) * 0.78,
        item.icon ?? 'rune', item.color, this.broken ? 0.45 : 1);

      if (this.broken) {
        const cr = scene.add.graphics();
        cr.lineStyle(1.5, C.red, 0.85);
        cr.lineBetween(x + sz * 0.3, y + sz * 0.22, x + sz * 0.52, y + sz * 0.42);
        cr.lineBetween(x + sz * 0.52, y + sz * 0.42, x + sz * 0.42, y + sz * 0.52);
        cr.lineBetween(x + sz * 0.52, y + sz * 0.42, x + sz * 0.7, y + sz * 0.56);
        cont.add(cr);
      } else if (qc) {
        const pip = scene.add.graphics();
        pip.fillStyle(qc);
        pip.fillCircle(x + sz - 7, y + 7, 4);
        cont.add(pip);
      }

      if (item.qty && item.qty > 1) {
        cont.add(scene.add.text(x + sz - 4, y + sz - 4, String(item.qty), {
          fontFamily: FONT_BODY, fontSize: '13px', color: '#e0cfa6',
        }).setOrigin(1));
      }

      if (onSelect) {
        const hit = scene.add.rectangle(x + sz / 2, y + sz / 2, sz, sz)
          .setInteractive({ useHandCursor: true });
        hit.on('pointerdown', onSelect);
        cont.add(hit);
      }
    } else {
      const emptyG = scene.add.graphics();
      emptyG.fillStyle(0x000000, 0.25);
      emptyG.fillCircle(x + sz / 2, y + sz / 2, sz * 0.14);
      cont.add(emptyG);
    }
  }

  setSelected(sel: boolean): void {
    this.selected = sel;
    this.bg.clear();
    this.redrawBg();
  }

  private redrawBg(): void {
    const { x, y, sz, selected: sel, hasItem, broken } = this;
    const g = this.bg;

    // Cell body
    g.fillStyle(sel ? 0x143038 : (hasItem ? 0x181210 : 0x0e0b07));
    g.fillRect(x, y, sz, sz);
    // Recessed centre
    g.fillStyle(0x000000, sel ? 0.15 : 0.3);
    g.fillRect(x + 2, y + 2, sz - 4, sz - 4);
    // Top-left highlight (raised feel; brighter when selected)
    g.lineStyle(1, sel ? C.tealBorder : C.gold, sel ? 0.4 : (hasItem ? 0.12 : 0.05));
    g.lineBetween(x + 1.5, y + 1.5, x + sz - 1.5, y + 1.5);
    g.lineBetween(x + 1.5, y + 1.5, x + 1.5, y + sz - 1.5);

    // Frame
    const frame = sel ? C.tealBorder : (broken ? C.red : (hasItem ? C.border : 0x1e1810));
    g.lineStyle(sel ? 1.5 : 1, frame, sel ? 0.9 : (broken ? 0.7 : 1));
    g.strokeRect(x + 0.5, y + 0.5, sz - 1, sz - 1);

    if (sel) {
      // Corner ticks
      g.lineStyle(1.5, C.goldBright, 0.85);
      const t = 6;
      for (const [cx, cy, dx, dy] of [
        [x + 2, y + 2, 1, 1], [x + sz - 2, y + 2, -1, 1],
        [x + 2, y + sz - 2, 1, -1], [x + sz - 2, y + sz - 2, -1, -1],
      ] as [number, number, number, number][]) {
        g.lineBetween(cx, cy, cx + dx * t, cy);
        g.lineBetween(cx, cy, cx, cy + dy * t);
      }
    }
  }
}
