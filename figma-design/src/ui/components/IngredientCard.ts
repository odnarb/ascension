import Phaser from 'phaser';
import { C, FONT_BODY } from '../UITheme';
import { ItemIcon, type IconKey } from './ItemIcon';

// View data for one ingredient tile — owned count is derived from inventory,
// not stored in recipe definitions.
export interface IngredientView {
  name:   string;
  qty:    number;   // required by recipe
  have:   number;   // owned, derived from inventory at display time
  color:  number;
  letter: string;
  icon?:  IconKey;
}

export class IngredientCard {
  static draw(
    scene:  Phaser.Scene,
    cont:   Phaser.GameObjects.Container,
    x:      number,
    y:      number,
    ing:    IngredientView,
  ): void {
    const sz      = 70;
    const canMake = ing.have >= ing.qty;

    const bg = scene.add.graphics();
    bg.fillStyle(ing.color, 0.11);
    bg.fillRect(x, y, sz, sz);
    bg.lineStyle(1.5, canMake ? C.greenBright : C.red, 0.75);
    bg.strokeRect(x, y, sz, sz);
    cont.add(bg);

    ItemIcon.draw(scene, cont, x + sz / 2, y + sz / 2, sz * 0.56, ing.icon ?? 'rune', ing.color);

    cont.add(scene.add.text(x + sz / 2, y + sz + 4, `${ing.have} / ${ing.qty}`, {
      fontFamily: FONT_BODY, fontSize: '14px',
      color: canMake ? '#4a8a3d' : '#c43030',
    }).setOrigin(0.5, 0));

    cont.add(scene.add.text(x + sz / 2, y + sz + 22, ing.name, {
      fontFamily: FONT_BODY, fontSize: '12px', color: '#a89070',
      wordWrap: { width: sz + 20 }, align: 'center',
    }).setOrigin(0.5, 0));
  }
}
