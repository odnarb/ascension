import Phaser from 'phaser';
import { C, S, FONT_DISPLAY, FONT_BODY } from '../UITheme';
import { Panel } from '../components/Panel';

// Placeholder screen for v0.5 — Trading.
// Will expose: merchant identity panel, Buy/Sell tabs, merchant stock,
// player sale inventory, and quantity transaction flow.
export class TraderScreen {
  readonly cont: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, W: number, H: number) {
    this.cont = scene.add.container(0, 0);

    const bg = scene.add.graphics();
    Panel.draw(bg, 0, 0, W, H, C.panelDark);
    this.cont.add(bg);

    Panel.header(scene, this.cont, 0, 0, W, 56, 'Trader');

    this.cont.add(scene.add.text(W / 2, H / 2 - 20, 'Coming in v0.5', {
      fontFamily: FONT_DISPLAY, fontSize: '24px', color: S.goldDim,
    }).setOrigin(0.5));
    this.cont.add(scene.add.text(W / 2, H / 2 + 14, 'Toren  •  Eira  •  Sigrid  •  Borin', {
      fontFamily: FONT_BODY, fontSize: '16px', color: S.dim,
    }).setOrigin(0.5));
    this.cont.add(scene.add.text(W / 2, H / 2 + 38, 'Buy  •  Sell  •  Quantity Transactions  •  Trust', {
      fontFamily: FONT_BODY, fontSize: '14px', color: '#6a5030',
    }).setOrigin(0.5));
  }

  show(): void { this.cont.setVisible(true); }
  hide(): void { this.cont.setVisible(false); }
  refresh(): void { /* no-op until Trader is implemented in v0.5 */ }
}
