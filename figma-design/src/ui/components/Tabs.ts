import Phaser from 'phaser';
import { C, S, FONT_DISPLAY, FONT_BODY } from '../UITheme';

export interface TabConfig {
  key:      string;
  label:    string;
  enabled?: boolean;
}

// Reusable horizontal tab bar.
// Hover state never corrupts the active-tab visual — pointerout always restores
// the correct state for every tab by calling refresh().
export class TabBar {
  private bgs:    Record<string, Phaser.GameObjects.Rectangle>  = {};
  private txts:   Record<string, Phaser.GameObjects.Text>       = {};
  private active  = '';

  constructor(
    private scene:    Phaser.Scene,
    cont:             Phaser.GameObjects.Container,
    x: number, y: number, w: number, h: number,
    tabs:             TabConfig[],
    activeKey:        string,
    onSelect:         (key: string) => void,
    fontFamily        = FONT_DISPLAY,
    fontSize          = '13px',
  ) {
    const tabW = Math.floor(w / tabs.length);

    tabs.forEach((tab, i) => {
      const tx  = x + i * tabW;
      const bg  = scene.add.rectangle(tx + tabW / 2, y + h / 2, tabW - 4, h - 4, C.panelDark)
        .setOrigin(0.5);
      const txt = scene.add.text(tx + tabW / 2, y + h / 2, tab.label, {
        fontFamily, fontSize, color: S.dim,
      }).setOrigin(0.5);

      this.bgs[tab.key]  = bg;
      this.txts[tab.key] = txt;
      cont.add(bg);
      cont.add(txt);

      if (tab.enabled !== false) {
        bg.setInteractive({ useHandCursor: true });
        // All enabled tabs always receive a click handler
        bg.on('pointerup', () => onSelect(tab.key));
        bg.on('pointerover', () => {
          if (tab.key !== this.active) {
            bg.setFillStyle(0x251c12);
            txt.setColor(S.goldDim);
          }
        });
        bg.on('pointerout', () => this.refresh());
      } else {
        txt.setColor('#3a2e1c');
      }
    });

    this.setActive(activeKey);
  }

  setActive(key: string): void {
    this.active = key;
    this.refresh();
  }

  getActive(): string { return this.active; }

  private refresh(): void {
    for (const [key, bg] of Object.entries(this.bgs)) {
      const isActive = key === this.active;
      bg.setFillStyle(isActive ? C.teal : C.panelDark);
      this.txts[key]?.setColor(isActive ? S.gold : S.dim);
    }
  }
}
