import Phaser from 'phaser';
import { C, S, FONT_DISPLAY, FONT_BODY } from '../UITheme';
import { ItemIcon, iconFor } from './ItemIcon';
import { ITEM_DEFS } from '../../data/items';
import type { RecipeDefinition } from '../../data/recipes';

// A single row in the crafting recipe list. Selection highlight toggles in-place.
export class RecipeRow {
  private bg:       Phaser.GameObjects.Graphics;
  private nameTxt:  Phaser.GameObjects.Text;
  private selected: boolean;

  readonly rowH = 64;

  constructor(
    private scene: Phaser.Scene,
    cont:          Phaser.GameObjects.Container,
    private x:     number,
    private y:     number,
    private w:     number,
    recipe:        RecipeDefinition,
    selected:      boolean,
    onSelect:      () => void,
  ) {
    this.selected = selected;

    const stCol = this.stationColor(recipe.station);

    // Station stripe
    const stripe = scene.add.graphics();
    stripe.fillStyle(stCol, 0.55);
    stripe.fillRect(x, y, 3, this.rowH);
    cont.add(stripe);

    // Selectable background
    this.bg = scene.add.graphics();
    this.redrawBg();
    cont.add(this.bg);

    // Icon square
    const iconSz = 42;
    const iconX  = x + 10, iconY = y + (this.rowH - iconSz) / 2;
    const iconG  = scene.add.graphics();
    iconG.fillStyle(stCol, 0.1);
    iconG.fillRect(iconX, iconY, iconSz, iconSz);
    iconG.lineStyle(1, stCol, 0.45);
    iconG.strokeRect(iconX, iconY, iconSz, iconSz);
    cont.add(iconG);
    const outDef = ITEM_DEFS[recipe.outputItemId];
    ItemIcon.draw(scene, cont, iconX + iconSz / 2, iconY + iconSz / 2, iconSz * 0.66,
      outDef ? iconFor(outDef) : 'rune', outDef?.color ?? stCol);

    // Name + station
    const textX = iconX + iconSz + 10;
    this.nameTxt = scene.add.text(textX, y + 16, recipe.name, {
      fontFamily: FONT_DISPLAY, fontSize: '15px',
      color: selected ? S.gold : S.cream,
    });
    cont.add(this.nameTxt);
    cont.add(scene.add.text(textX, y + 38, recipe.station, {
      fontFamily: FONT_BODY, fontSize: '13px', color: S.dim,
    }));

    // Row divider
    const dg = scene.add.graphics();
    dg.lineStyle(1, C.border, 0.2);
    dg.lineBetween(x, y + this.rowH, x + w, y + this.rowH);
    cont.add(dg);

    // Hit area
    const hit = scene.add.rectangle(x + w / 2, y + this.rowH / 2, w, this.rowH)
      .setInteractive({ useHandCursor: true });
    hit.on('pointerover', () => { if (!this.selected) { this.bg.clear(); this.bg.fillStyle(0x1e1610); this.bg.fillRect(x, y, w, this.rowH); } });
    hit.on('pointerout',  () => { if (!this.selected) { this.bg.clear(); this.redrawBg(); } });
    hit.on('pointerdown', onSelect);
    cont.add(hit);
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

  private stationColor(station: string): number {
    switch (station) {
      case 'Forge':         return 0xc84020;
      case 'Hand Crafting': return C.greenBright;
      case 'Tanning Rack':  return 0xa07850;
      case 'Smelter':       return 0xe08030;
      default:              return C.gold;
    }
  }
}
