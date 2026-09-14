import Phaser from 'phaser';
import { C, S, FONT_DISPLAY, FONT_BODY } from '../../ui/UITheme';
import { TabBar } from '../../ui/components/Tabs';
import { QuickSlot } from '../../ui/components/QuickSlot';
import { CharacterScreen } from '../../ui/screens/CharacterScreen';
import { CraftingScreen }  from '../../ui/screens/CraftingScreen';
import { RepairScreen }    from '../../ui/screens/RepairScreen';
import { TraderScreen }    from '../../ui/screens/TraderScreen';
import { ITEM_DEFS } from '../../data/items';
import { iconFor } from '../../ui/components/ItemIcon';
import { playerInventory } from '../../model/PlayerInventory';
import { validateGameState } from '../../data/validateState';

interface Screen { show(): void; hide(): void; refresh(): void; }

// Quick slot definition: which items appear in which slot position.
const QUICK_SLOT_ITEMS: { itemId: string; isEquipment?: boolean }[] = [
  { itemId: 'iron-axe',              isEquipment: true },
  { itemId: 'herbal-healing-potion'                   },
  { itemId: 'bread'                                   },
];

// Thin orchestrator — nav bar, quick-slots bar, ambient dust, and screen instances.
export class UIScene extends Phaser.Scene {
  private readonly NAV_H   = 64;
  private readonly QUICK_H = 68;

  private activeScreen: string | null = null;
  private screens: Record<string, Screen> = {};
  private navTabs?: TabBar;

  // Quick slot layout stored for refresh
  private quickBarY    = 0;
  private quickBarH    = 0;
  private quickBarW    = 0;
  private quickDynCont!: Phaser.GameObjects.Container;

  constructor() { super('UIScene'); }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;
    const panelH = H - this.NAV_H - this.QUICK_H;

    this.add.rectangle(W / 2, H / 2, W, H, C.bg);
    this.spawnDust(W, H);

    // 1. Build screen instances
    const char   = new CharacterScreen(this, W, panelH);
    const craft  = new CraftingScreen(this, W, panelH);
    const repair = new RepairScreen(this, W, panelH);
    const trader = new TraderScreen(this, W, panelH);

    char.cont.setPosition(0, this.NAV_H);
    craft.cont.setPosition(0, this.NAV_H);
    repair.cont.setPosition(0, this.NAV_H);
    trader.cont.setPosition(0, this.NAV_H);

    this.screens = { inventory: char, crafting: craft, repair, trader };

    // 2. Hide all screens
    Object.values(this.screens).forEach(s => s.hide());

    // 3. Nav
    this.buildNav(W);

    // 4. Quick slots
    this.buildQuickSlots(W, H);

    // 5. Subscribe to inventory mutations so quick slots stay current
    this.events.on('inventoryChanged', () => this.refreshQuickSlots());

    // 6. Open starting screen
    this.showScreen('inventory');

    // 7. Development integrity check
    if (import.meta.env.DEV) validateGameState();
  }

  // ── Screen switching ─────────────────────────────────────────────────────────

  private showScreen(key: string): void {
    if (key === this.activeScreen) return;
    if (this.activeScreen) this.screens[this.activeScreen]?.hide();
    this.activeScreen = key;
    const screen = this.screens[key];
    screen?.refresh();
    screen?.show();
    this.navTabs?.setActive(key);
  }

  // ── Navigation ───────────────────────────────────────────────────────────────

  private buildNav(W: number): void {
    const H = this.NAV_H;
    const g = this.add.graphics();
    g.fillStyle(C.panelDark);
    g.fillRect(0, 0, W, H);
    g.lineStyle(1, C.border);
    g.lineBetween(0, H - 0.5, W, H - 0.5);
    g.lineStyle(2, C.gold, 0.35);
    g.lineBetween(0, 0, W, 0);

    this.add.text(20, H / 2 - 9, 'ASCENSION', {
      fontFamily: FONT_DISPLAY, fontSize: '20px', color: S.gold, fontStyle: 'bold',
    }).setOrigin(0, 0.5);
    this.add.text(20, H / 2 + 10, 'SURVIVE  •  EXPLORE  •  BUILD  •  BELONG', {
      fontFamily: FONT_DISPLAY, fontSize: '8px', color: '#6a5030',
    }).setOrigin(0, 0.5);

    const TABS = [
      { key: 'inventory', label: 'INVENTORY', enabled: true  },
      { key: 'crafting',  label: 'CRAFTING',  enabled: true  },
      { key: 'repair',    label: 'REPAIR',    enabled: true  },
      { key: 'trader',    label: 'TRADER',    enabled: false },
      { key: 'map',       label: 'MAP',       enabled: false },
    ];
    const tabsTotalW = TABS.length * 112;
    const tabsX      = W / 2 - tabsTotalW / 2;

    const navCont = this.add.container(0, 0);
    this.navTabs = new TabBar(
      this, navCont, tabsX, 0, tabsTotalW, H, TABS,
      '',
      (key) => this.showScreen(key),
    );

    this.add.text(W - 18, H / 2 - 9, 'Day 12  •  Morning', {
      fontFamily: FONT_DISPLAY, fontSize: '14px', color: S.gold,
    }).setOrigin(1, 0.5);
    this.add.text(W - 18, H / 2 + 10, 'Rivenbrook Camp', {
      fontFamily: FONT_BODY, fontSize: '13px', color: S.dim,
    }).setOrigin(1, 0.5);
  }

  // ── Quick Slots ───────────────────────────────────────────────────────────────

  private buildQuickSlots(W: number, H: number): void {
    this.quickBarY = H - this.QUICK_H;
    this.quickBarH = this.QUICK_H;
    this.quickBarW = W;

    const y = this.quickBarY, h = this.quickBarH;

    const g = this.add.graphics();
    g.fillStyle(C.panelDark);
    g.fillRect(0, y, W, h);
    g.lineStyle(1, C.border);
    g.lineBetween(0, y + 0.5, W, y + 0.5);
    g.lineStyle(1, C.gold, 0.2);
    g.lineBetween(0, H - 1, W, H - 1);

    this.add.text(16, y + h / 2, 'QUICK SLOTS', {
      fontFamily: FONT_DISPLAY, fontSize: '9px', color: '#4a3820',
    }).setOrigin(0, 0.5);

    this.add.text(W - 18, y + h / 2, 'Gold  917', {
      fontFamily: FONT_DISPLAY, fontSize: '18px', color: S.gold,
    }).setOrigin(1, 0.5);

    this.quickDynCont = this.add.container(0, 0);
    this.populateQuickSlots();
  }

  private populateQuickSlots(): void {
    this.quickDynCont.removeAll(true);
    const { quickBarY: y, quickBarH: h, quickBarW: W } = this;
    const slotSz = 54, gap = 8;
    const sx0 = W / 2 - (QUICK_SLOT_ITEMS.length * (slotSz + gap) - gap) / 2;

    QUICK_SLOT_ITEMS.forEach((qi, i) => {
      const def = ITEM_DEFS[qi.itemId];
      if (!def) return;
      // Unique equipment slots never show a count badge — they represent the assigned item, not a stack
      const qty = qi.isEquipment ? undefined : playerInventory.getQuantity(qi.itemId);
      const sx  = sx0 + i * (slotSz + gap);
      const sy  = y + (h - slotSz) / 2;
      new QuickSlot(this, this.quickDynCont, sx, sy, slotSz, i + 1, { letter: def.letter, color: def.color, icon: iconFor(def), qty });
    });
  }

  private refreshQuickSlots(): void {
    this.populateQuickSlots();
  }

  // ── Ambient dust ─────────────────────────────────────────────────────────────

  private spawnDust(W: number, H: number): void {
    const pg = this.make.graphics({}, false);
    pg.fillStyle(0xffffff);
    pg.fillCircle(3, 3, 3);
    pg.generateTexture('dust', 6, 6);
    pg.destroy();

    this.add.particles(0, H + 10, 'dust', {
      x: { min: 0, max: W }, lifespan: { min: 10000, max: 18000 },
      speedY: { min: -10, max: -4 }, speedX: { min: -2, max: 2 },
      scale: { start: 0.35, end: 0 }, alpha: { start: 0.2, end: 0 },
      tint: [0xc9a227, 0xd4c09a, 0xc4a070], frequency: 350, quantity: 1,
    });
  }
}
