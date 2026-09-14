import Phaser from 'phaser';
import { C, QUALITY_C, FONT_BODY, S } from '../UITheme';
import { ItemIcon, type IconKey } from './ItemIcon';
import type { EquipSlotDisplay } from '../../data/inventory';

// Low-contrast silhouette shown in an empty slot, keyed off the slot label.
const SLOT_SILHOUETTE: Record<string, IconKey> = {
  Head: 'helmet', Chest: 'chest', Hands: 'gloves', Legs: 'leggings', Feet: 'boots',
  Necklace: 'amulet', 'Ring 1': 'amulet', 'Ring 2': 'amulet',
  'Right Hand': 'axe', 'Left Hand': 'shield',
};

// Renders a single equipment slot with a label on either side.
// Accepts EquipSlotDisplay | null — derived from inventory at construction time.
export class EquipmentSlot {
  constructor(
    scene:     Phaser.Scene,
    cont:      Phaser.GameObjects.Container,
    x:         number,
    y:         number,
    sz:        number,
    slotLabel: string,
    item:      EquipSlotDisplay | null,
    labelSide: 'left' | 'right',
    onClick?:  (label: string) => void,
  ) {
    const broken = !!item && item.condition <= 0;
    const qc = item ? QUALITY_C[item.quality] : C.border;
    const frame = broken ? C.red : qc;

    const bg = scene.add.graphics();
    // Recessed metal cell
    bg.fillStyle(item ? 0x1a1310 : 0x0d0b07);
    bg.fillRect(x, y, sz, sz);
    bg.fillStyle(0x000000, 0.35);
    bg.fillRect(x + 2, y + 2, sz - 4, sz - 4);
    // Top-left highlight
    bg.lineStyle(1, C.gold, item ? 0.14 : 0.06);
    bg.lineBetween(x + 1.5, y + 1.5, x + sz - 1.5, y + 1.5);
    bg.lineBetween(x + 1.5, y + 1.5, x + 1.5, y + sz - 1.5);
    // Frame
    bg.lineStyle(item ? 1.5 : 1, frame, item ? (broken ? 0.85 : 0.7) : 0.28);
    bg.strokeRect(x + 0.5, y + 0.5, sz - 1, sz - 1);
    cont.add(bg);

    if (item) {
      const iconBg = scene.add.graphics();
      iconBg.fillStyle(item.color, broken ? 0.06 : 0.12);
      iconBg.fillRect(x + 3, y + 3, sz - 6, sz - 6);
      cont.add(iconBg);

      ItemIcon.draw(scene, cont, x + sz / 2, y + sz / 2, sz * 0.62,
        item.icon ?? 'rune', item.color, broken ? 0.5 : 1);

      if (broken) {
        // Fracture across the icon
        const cr = scene.add.graphics();
        cr.lineStyle(1.5, C.red, 0.8);
        cr.lineBetween(x + sz * 0.28, y + sz * 0.3, x + sz * 0.5, y + sz * 0.52);
        cr.lineBetween(x + sz * 0.5, y + sz * 0.52, x + sz * 0.4, y + sz * 0.66);
        cr.lineBetween(x + sz * 0.5, y + sz * 0.52, x + sz * 0.7, y + sz * 0.7);
        cont.add(cr);
      } else {
        // Quality pip
        const pip = scene.add.graphics();
        pip.fillStyle(qc);
        pip.fillCircle(x + sz - 6, y + 6, 4);
        cont.add(pip);
      }
    } else {
      // Low-contrast slot-type silhouette
      const sil = SLOT_SILHOUETTE[slotLabel] ?? 'rune';
      ItemIcon.draw(scene, cont, x + sz / 2, y + sz / 2, sz * 0.5, sil, 0x6a5a44, 0.16);
    }

    const lx = labelSide === 'right' ? x + sz + 10 : x - 10;
    const ox = labelSide === 'right' ? 0 : 1;
    cont.add(scene.add.text(lx, y + sz / 2, slotLabel, {
      fontFamily: FONT_BODY, fontSize: '15px',
      color: broken ? S.red : (item ? S.cream : S.dim),
    }).setOrigin(ox, 0.5));

    if (onClick) {
      const hit = scene.add.rectangle(x + sz / 2, y + sz / 2, sz, sz)
        .setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => onClick(slotLabel));
      cont.add(hit);
    }
  }
}
