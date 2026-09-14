import Phaser from 'phaser';
import { C, S, QUALITY_C, QUALITY_S, FONT_DISPLAY, FONT_BODY } from '../UITheme';
import { Panel } from '../components/Panel';
import { ProgressBar } from '../components/ProgressBar';
import { EquipmentSlot } from '../components/EquipmentSlot';
import { ItemSlot } from '../components/ItemSlot';
import { ConditionBar } from '../components/ConditionBar';
import { WeightBar } from '../components/WeightBar';
import { ItemIcon, iconFor, type IconKey } from '../components/ItemIcon';
import { LEFT_SLOT_KEYS, RIGHT_SLOT_KEYS, SLOT_LABELS, SlotKey, GridEntry } from '../../data/inventory';
import { ITEM_DEFS } from '../../data/items';
import type { Quality } from '../../data/items';
import { playerInventory } from '../../model/PlayerInventory';

interface SlotDisplay {
  letter:     string;
  color:      number;
  icon?:      IconKey;
  qty?:       number;
  quality?:   Quality;
  condition?: number;
}

function gridEntryToDisplay(entry: GridEntry): SlotDisplay | null {
  if (!entry) return null;
  const def = ITEM_DEFS[entry.itemId];
  if (!def) return null;
  if (entry.kind === 'equipment') {
    return { letter: def.letter, color: def.color, icon: iconFor(def), quality: entry.quality, condition: entry.condition };
  }
  return { letter: def.letter, color: def.color, icon: iconFor(def), qty: entry.qty };
}

export class CharacterScreen {
  readonly cont: Phaser.GameObjects.Container;

  private selectedIdx = 0;
  private equipW: number;
  private invW:   number;
  private detW:   number;

  // Grid layout constants (computed once)
  private readonly gridMargin = 18;
  private readonly gridGap    = 8;
  private readonly gridCols   = 7;
  private gridCellSz = 0;
  private gridX      = 0;
  private gridY      = 0;
  private gridRows   = 0;
  private gridTotal  = 0;

  // Equipment zone layout constants
  private slotSz      = 0;
  private slotPitch   = 0;
  private slotsStartY = 0;
  private leftSlotX   = 0;
  private rightSlotX  = 0;
  private readonly statsH   = 172;
  private statsY      = 0;
  private bw          = 0;  // bar width

  // Dynamic sub-containers — cleared and rebuilt on refresh()
  private equipDynCont!: Phaser.GameObjects.Container;
  private invDynCont!:   Phaser.GameObjects.Container;
  private detailCont!:   Phaser.GameObjects.Container;

  // Item slots in the grid — refreshed alongside invDynCont
  private itemSlots:   ItemSlot[] = [];
  private gridEntries: GridEntry[] = [];

  constructor(
    private scene: Phaser.Scene,
    private W:     number,
    private H:     number,
    initIdx = 0,
  ) {
    this.selectedIdx = initIdx;
    this.equipW = Math.round(W * 0.37);
    this.invW   = Math.round(W * 0.42);
    this.detW   = W - this.equipW - this.invW;

    // Precompute grid layout
    const headerH = 56;
    const { gridMargin: mg, gridGap: gap, gridCols: cols } = this;
    this.gridCellSz = Math.min(82, Math.floor((this.invW - 2 * mg - (cols - 1) * gap) / cols));
    this.gridX      = this.equipW + mg;
    this.gridY      = headerH + 14;
    this.gridRows   = Math.floor((H - headerH - 20) / (this.gridCellSz + gap));
    this.gridTotal  = this.gridRows * cols;

    // Precompute equipment zone layout
    const slotSz    = Math.round(Math.min(68, Math.max(52, this.equipW * 0.18)));
    const infoY     = 70;
    const totalSlotsH = LEFT_SLOT_KEYS.length * (slotSz + 14) - 14;
    const zoneTop   = infoY + 56;
    const zoneH     = H - zoneTop - this.statsH;
    this.slotSz      = slotSz;
    this.slotPitch   = slotSz + 14;
    this.slotsStartY = zoneTop + (zoneH - totalSlotsH) / 2;
    this.leftSlotX   = 14;
    this.rightSlotX  = this.equipW - 14 - slotSz;
    this.statsY      = H - this.statsH + 6;
    this.bw          = this.equipW - 28;

    this.cont = scene.add.container(0, 0);
    this.buildEquipmentZone();
    this.buildInventoryZone();
    this.buildDetailZone();
  }

  show():  void { this.cont.setVisible(true); }
  hide():  void { this.cont.setVisible(false); }

  refresh(): void {
    this.equipDynCont.removeAll(true);
    this.invDynCont.removeAll(true);
    this.gridEntries = playerInventory.getInventoryEntries(this.gridTotal);
    // Clamp selection if it no longer refers to a valid entry
    if (this.selectedIdx >= this.gridTotal || !this.gridEntries[this.selectedIdx]) {
      this.selectedIdx = this.gridEntries.findIndex(e => e !== null);
      if (this.selectedIdx < 0) this.selectedIdx = 0;
    }
    this.itemSlots = [];
    this.populateEquipSlots();
    this.populateStats();
    this.populateInvGrid();
    this.populateDetail(this.gridEntries[this.selectedIdx] ?? null);
  }

  // ── Equipment Zone ──────────────────────────────────────────────────────────

  private buildEquipmentZone(): void {
    const { scene, equipW: w, H, cont } = this;
    const x = 0, y = 0;

    const bg = scene.add.graphics();
    Panel.draw(bg, x, y, w, H, C.panelDark);
    cont.add(bg);

    Panel.header(scene, cont, x, y, w, 56, 'Character');

    const infoY = y + 70;
    cont.add(scene.add.text(x + w / 2, infoY, 'ELDRIC', {
      fontFamily: FONT_DISPLAY, fontSize: '24px', color: S.gold, fontStyle: 'bold',
    }).setOrigin(0.5, 0));
    cont.add(scene.add.text(x + w / 2, infoY + 30, 'Wanderer  •  Level 8', {
      fontFamily: FONT_BODY, fontSize: '15px', color: S.dim,
    }).setOrigin(0.5, 0));

    const zoneTop = infoY + 56;
    const zoneH   = H - zoneTop - this.statsH;
    this.drawBackdrop(x, zoneTop, w, zoneH);
    this.drawAdventurer(x + w / 2, zoneTop + zoneH / 2 + 6, zoneH * 0.96);

    // Static stat area: divider + HP/Stamina bars
    const { statsY, bw } = this;
    const dg = scene.add.graphics();
    Panel.divider(dg, x + 14, statsY - 6, x + w - 14);
    cont.add(dg);
    ProgressBar.draw(scene, cont, x + 14, statsY,      bw, 'Health',  142, 142, C.red);
    ProgressBar.draw(scene, cont, x + 14, statsY + 36, bw, 'Stamina', 120, 120, 0xe87820);

    // Dynamic equipment content
    this.equipDynCont = scene.add.container(0, 0);
    cont.add(this.equipDynCont);
    this.populateEquipSlots();
    this.populateStats();
  }

  private populateEquipSlots(): void {
    const { scene, equipDynCont: dc, slotSz, slotPitch, slotsStartY, leftSlotX, rightSlotX } = this;
    LEFT_SLOT_KEYS.forEach((key: SlotKey, i) => {
      new EquipmentSlot(scene, dc, leftSlotX, slotsStartY + i * slotPitch, slotSz,
        SLOT_LABELS[key], playerInventory.getEquipSlotDisplay(key), 'right');
    });
    RIGHT_SLOT_KEYS.forEach((key: SlotKey, i) => {
      new EquipmentSlot(scene, dc, rightSlotX, slotsStartY + i * slotPitch, slotSz,
        SLOT_LABELS[key], playerInventory.getEquipSlotDisplay(key), 'left');
    });
  }

  private populateStats(): void {
    const { scene, equipW: w, equipDynCont: dc, statsY, bw } = this;
    const x = 0;

    const atk = playerInventory.getEquippedAttackDamage();
    const def = playerInventory.getTotalEquippedArmor();
    const attrY = statsY + 76;
    const attrW = bw / 3;

    const dg = scene.add.graphics();
    Panel.divider(dg, x + 14, attrY - 4, x + w - 14);
    dc.add(dg);

    [['ATK', String(atk)], ['DEF', String(def)], ['SPD', '100']].forEach(([lbl, val], i) => {
      const ax = x + 14 + i * attrW + attrW / 2;
      dc.add(scene.add.text(ax, attrY,      lbl, { fontFamily: FONT_BODY,    fontSize: '13px', color: S.dim   }).setOrigin(0.5, 0));
      dc.add(scene.add.text(ax, attrY + 16, val, { fontFamily: FONT_DISPLAY, fontSize: '17px', color: S.cream }).setOrigin(0.5, 0));
    });

    const goldY = attrY + 42;
    Panel.divider(dg, x + 14, goldY - 4, x + w - 14);
    dc.add(scene.add.text(x + 14,     goldY + 4, 'Gold',  { fontFamily: FONT_BODY,    fontSize: '14px', color: S.dim  }));
    dc.add(scene.add.text(x + w - 14, goldY + 4, '917',  { fontFamily: FONT_DISPLAY, fontSize: '16px', color: S.gold }).setOrigin(1, 0));

    const weight = playerInventory.getCarryWeight();
    const cap    = playerInventory.getCarryCapacity();
    WeightBar.draw(scene, dc, x + 14, goldY + 28, bw, weight, cap, false);
  }

  // Atmospheric stage behind the adventurer: warm upper-left light, a distant
  // summit motif for depth, and a vignette that seats the figure in the world.
  private drawBackdrop(x: number, y: number, w: number, h: number): void {
    const g = this.scene.add.graphics();
    const cx = x + w / 2;

    // Cool depth base
    g.fillStyle(0x0f141a, 0.55);
    g.fillRect(x + 8, y, w - 16, h);

    // Distant summit silhouettes (Ascension motif), receding
    g.fillStyle(0x141b22, 0.7);
    g.fillTriangle(x + w * 0.16, y + h * 0.72, x + w * 0.40, y + h * 0.30, x + w * 0.64, y + h * 0.72);
    g.fillStyle(0x10161c, 0.7);
    g.fillTriangle(x + w * 0.44, y + h * 0.72, x + w * 0.70, y + h * 0.22, x + w * 0.96, y + h * 0.72);
    // Snow caps
    g.fillStyle(0x2a3a44, 0.5);
    g.fillTriangle(x + w * 0.70, y + h * 0.22, x + w * 0.635, y + h * 0.33, x + w * 0.765, y + h * 0.33);

    // Warm light spill from upper-left
    for (let i = 0; i < 5; i++) {
      g.fillStyle(0xe8b860, 0.05 - i * 0.008);
      g.fillEllipse(x + w * 0.32, y + h * 0.26, (w * 0.5) * (1 + i * 0.4), (h * 0.5) * (1 + i * 0.4));
    }

    // Vignette — darken lower + right
    g.fillStyle(0x060402, 0.5);
    g.fillEllipse(cx, y + h * 1.15, w * 1.4, h * 0.8);
    g.fillStyle(0x060402, 0.25);
    g.fillRect(x + w - 40, y, 40, h);

    // Grounding shadow
    g.fillStyle(0x000000, 0.45);
    g.fillEllipse(cx, y + h - 10, w * 0.42, h * 0.06);

    this.cont.add(g);
  }

  // Painted Ascension adventurer — teal hooded cloak, leather tunic, bracers,
  // belts, substantial boots, broad grounded stance, axe held at the side.
  private drawAdventurer(cx: number, cy: number, height: number): void {
    const s = Math.min(height / 300, 2.6);
    const g = this.scene.add.graphics();

    const TEAL   = 0x1e5560, TEAL_D = 0x123c46, TEAL_L = 0x2f7683;
    const LEATH  = 0x5a3d22, LEATH_D = 0x3a2614, LEATH_L = 0x7a5330;
    const TROUS  = 0x463625, BOOT = 0x3a2a1a, BOOT_L = 0x5a4028;
    const SKIN   = 0xc7a483, BEARD = 0x5f4a30;
    const STEEL  = 0x717d88, STEEL_L = 0x9aa6b0, STEEL_D = 0x30363c;
    const BELT   = 0x2a1c0f, BRASS = 0xb08a3a;

    const P = (px: number, py: number) => ({ x: cx + px * s, y: cy + py * s });
    const poly = (fill: number, alpha: number, pts: { x: number; y: number }[]) => {
      g.fillStyle(fill, alpha);
      g.fillPoints(pts as unknown as Phaser.Math.Vector2[], true);
    };

    // ── Cloak behind the body (broad drape) ──
    poly(TEAL_D, 1, [P(-58, -78), P(-78, 40), P(-40, 118), P(40, 118), P(78, 40), P(58, -78)]);
    poly(TEAL, 1, [P(-52, -74), P(-64, 36), P(-34, 108), P(-6, 108), P(-10, -40), P(-40, -70)]);
    poly(TEAL_L, 0.55, [P(-40, -70), P(-52, 10), P(-30, 60), P(-16, 0), P(-16, -56)]);

    // ── Legs / trousers ──
    poly(TROUS, 1, [P(-28, 30), P(-4, 30), P(-8, 108), P(-30, 108)]);
    poly(TROUS, 1, [P(4, 30), P(28, 30), P(30, 108), P(8, 108)]);
    g.fillStyle(0x2e2418, 0.6);
    g.fillRect(cx - 6 * s, cy + 34 * s, 12 * s, 74 * s);

    // ── Boots ──
    for (const dir of [-1, 1] as const) {
      poly(BOOT, 1, [P(dir * 8, 96), P(dir * 32, 96), P(dir * 36, 128), P(dir * 4, 128)]);
      g.fillStyle(BOOT_L, 0.5);
      g.fillRect((dir < 0 ? cx - 30 * s : cx + 18 * s), cy + 100 * s, 12 * s, 5 * s);
      g.fillStyle(0x161009, 1);
      g.fillRect((dir < 0 ? cx - 37 * s : cx + 4 * s), cy + 126 * s, 33 * s, 6 * s);
    }

    // ── Torso: leather tunic ──
    poly(LEATH, 1, [P(-32, -50), P(32, -50), P(28, 40), P(-28, 40)]);
    poly(LEATH_D, 1, [P(2, -50), P(32, -50), P(28, 40), P(2, 40)]);
    poly(LEATH_L, 0.6, [P(-30, -46), P(-8, -46), P(-10, 20), P(-28, 24)]);
    // Undershirt V
    poly(0xcdbca9, 1, [P(-10, -46), P(10, -46), P(0, -6)]);

    // Belts + brass buckle
    g.fillStyle(BELT, 1);
    g.fillRect(cx - 30 * s, cy + 20 * s, 60 * s, 9 * s);
    g.fillRect(cx - 30 * s, cy + 4 * s, 60 * s, 5 * s);
    g.fillStyle(BRASS, 1);
    g.fillRect(cx - 6 * s, cy + 19 * s, 12 * s, 11 * s);
    g.fillStyle(0x7a5e24, 1);
    g.fillRect(cx - 3 * s, cy + 22 * s, 6 * s, 5 * s);

    // ── Shoulders / cloak clasp ──
    poly(TEAL_L, 1, [P(-40, -70), P(-12, -60), P(-16, -44), P(-42, -52)]);
    poly(TEAL_L, 1, [P(40, -70), P(12, -60), P(16, -44), P(42, -52)]);
    g.fillStyle(BRASS, 1);
    g.fillCircle(cx - 18 * s, cy - 54 * s, 4 * s);
    g.fillCircle(cx + 18 * s, cy - 54 * s, 4 * s);

    // ── Left arm + bracer (viewer left, holding nothing) ──
    poly(LEATH_D, 1, [P(-32, -46), P(-46, -8), P(-36, 6), P(-24, -40)]);
    g.fillStyle(0x2e1f10, 1);
    g.fillRect(cx - 48 * s, cy - 12 * s, 16 * s, 16 * s); // bracer
    g.fillStyle(SKIN, 1);
    g.fillCircle(cx - 40 * s, cy + 8 * s, 6 * s);

    // ── Right arm crossing down to the axe haft ──
    poly(LEATH_D, 1, [P(32, -44), P(46, -6), P(40, 10), P(24, -38)]);
    g.fillStyle(0x2e1f10, 1);
    g.fillRect(cx + 34 * s, cy - 10 * s, 16 * s, 16 * s);
    g.fillStyle(SKIN, 1);
    g.fillCircle(cx + 42 * s, cy + 12 * s, 6 * s);

    // ── Axe: wooden haft + steel head, resting head-down at right ──
    g.lineStyle(6 * s, 0x5a3a1c, 1);
    g.lineBetween(cx + 42 * s, cy + 4 * s, cx + 50 * s, cy + 96 * s);
    g.lineStyle(2 * s, 0x784e26, 1);
    g.lineBetween(cx + 42 * s, cy + 4 * s, cx + 50 * s, cy + 96 * s);
    poly(STEEL, 1, [P(40, 60), P(64, 68), P(62, 96), P(44, 90)]);
    poly(STEEL_L, 0.7, [P(40, 60), P(64, 68), P(56, 74), P(42, 68)]);
    g.lineStyle(1, STEEL_D, 0.7);
    g.strokePoints([P(40, 60), P(64, 68), P(62, 96), P(44, 90)] as unknown as Phaser.Math.Vector2[], true);

    // ── Hood + head ──
    poly(TEAL_D, 1, [P(-30, -108), P(30, -108), P(34, -60), P(-34, -60)]);
    poly(TEAL, 1, [P(-26, -110), P(26, -110), P(22, -74), P(-22, -74)]);
    // Hood opening shadow
    g.fillStyle(0x0a0f12, 1);
    g.fillEllipse(cx, cy - 90 * s, 30 * s, 34 * s);
    // Face
    g.fillStyle(SKIN, 1);
    g.fillEllipse(cx + 1 * s, cy - 86 * s, 19 * s, 24 * s);
    g.fillStyle(0x0a0f12, 0.5);
    g.fillEllipse(cx - 9 * s, cy - 90 * s, 8 * s, 22 * s); // side shadow inside hood
    // Beard + brow
    g.fillStyle(BEARD, 1);
    g.fillEllipse(cx + 1 * s, cy - 74 * s, 15 * s, 12 * s);
    g.fillStyle(0x2a1c10, 1);
    g.fillRect(cx - 8 * s, cy - 92 * s, 18 * s, 3 * s);
    // Warm rim light on hood (upper-left)
    g.lineStyle(2 * s, TEAL_L, 0.7);
    g.beginPath();
    g.moveTo(cx - 24 * s, cy - 96 * s);
    g.lineTo(cx - 12 * s, cy - 112 * s);
    g.lineTo(cx + 8 * s, cy - 112 * s);
    g.strokePath();

    this.cont.add(g);
  }

  // ── Inventory Zone ──────────────────────────────────────────────────────────

  private buildInventoryZone(): void {
    const { scene, equipW, invW: w, H, cont } = this;
    const x = equipW, y = 0;
    const headerH = 56;

    const bg = scene.add.graphics();
    Panel.draw(bg, x, y, w, H, C.panelDark);
    cont.add(bg);

    Panel.header(scene, cont, x, y, w, headerH, 'Inventory');

    this.invDynCont = scene.add.container(0, 0);
    cont.add(this.invDynCont);

    this.gridEntries = playerInventory.getInventoryEntries(this.gridTotal);
    this.populateInvGrid();
  }

  private populateInvGrid(): void {
    const { scene, equipW, invW: w, H, invDynCont: dc } = this;
    const x = equipW;
    const headerH = 56;
    const { gridMargin: mg, gridGap: gap, gridCols: cols, gridCellSz: cellSz, gridRows: rows } = this;

    // Weight in header
    const weight = playerInventory.getCarryWeight();
    const cap    = playerInventory.getCarryCapacity();
    const pct    = weight / cap;
    const wbW    = 140;
    const wg = scene.add.graphics();
    wg.fillStyle(0x080604);
    wg.fillRect(x + w - 20 - wbW, 26, wbW, 7);
    wg.fillStyle(pct >= 1 ? C.red : C.gold);
    wg.fillRect(x + w - 20 - wbW, 26, wbW * Math.min(1, pct), 7);
    dc.add(wg);
    dc.add(scene.add.text(x + w - 26 - wbW, headerH / 2, `${weight.toFixed(1)} / ${cap} lb`, {
      fontFamily: FONT_BODY, fontSize: '13px', color: pct >= 1 ? S.red : S.dim,
    }).setOrigin(1, 0.5));

    // Refresh grid entries from model
    this.gridEntries = playerInventory.getInventoryEntries(rows * cols);
    this.itemSlots   = [];

    for (let i = 0; i < rows * cols; i++) {
      const col   = i % cols;
      const row   = Math.floor(i / cols);
      const cx    = this.gridX + col * (cellSz + gap);
      const cy    = this.gridY + row * (cellSz + gap);
      const entry = this.gridEntries[i] ?? null;
      const disp  = gridEntryToDisplay(entry);
      const sel   = i === this.selectedIdx && entry !== null;

      const slot = new ItemSlot(
        scene, dc, cx, cy, cellSz, disp, sel,
        entry ? () => this.selectItem(i) : undefined,
      );
      this.itemSlots.push(slot);
    }
  }

  // ── Detail Zone ─────────────────────────────────────────────────────────────

  private buildDetailZone(): void {
    const { scene, equipW, invW, detW: w, H, cont } = this;
    const x = equipW + invW;

    const bg = scene.add.graphics();
    Panel.draw(bg, x, 0, w, H, C.panelDark);
    cont.add(bg);

    this.detailCont = scene.add.container(0, 0);
    cont.add(this.detailCont);
    this.populateDetail(this.gridEntries[this.selectedIdx] ?? null);
  }

  private populateDetail(entry: GridEntry): void {
    this.detailCont.removeAll(true);
    const { scene, equipW, invW, detW: w, H } = this;
    const x = equipW + invW, y = 0;
    const cont = this.detailCont;

    if (!entry) {
      cont.add(scene.add.text(x + w / 2, y + H / 2, 'Select an item\nto inspect', {
        fontFamily: FONT_BODY, fontSize: '16px', color: S.dim,
        align: 'center', fontStyle: 'italic',
      }).setOrigin(0.5));
      return;
    }

    const def = ITEM_DEFS[entry.itemId];
    if (!def) return;

    // Parchment card
    const px = x + 12, py = y + 12, pw = w - 24, ph = H - 24;
    const pg = scene.add.graphics();
    pg.fillStyle(C.parchment);
    pg.fillRect(px, py, pw, ph);
    pg.lineStyle(2, C.parchDark);
    pg.strokeRect(px, py, pw, ph);
    pg.lineStyle(1, C.parchDark, 0.28);
    pg.strokeRect(px + 5, py + 5, pw - 10, ph - 10);
    const cs = 8;
    pg.lineStyle(1, C.parchDark, 0.48);
    for (const [cx2, cy2, dx, dy] of [[px,py,1,1],[px+pw,py,-1,1],[px,py+ph,1,-1],[px+pw,py+ph,-1,-1]] as [number,number,number,number][]) {
      pg.lineBetween(cx2, cy2, cx2+dx*cs, cy2); pg.lineBetween(cx2, cy2, cx2, cy2+dy*cs);
    }
    cont.add(pg);

    // Icon
    const isz = 72, iconX = px + (pw - isz) / 2, iconY = py + 20;
    const ig  = scene.add.graphics();
    ig.fillStyle(def.color, 0.12);
    ig.fillRect(iconX, iconY, isz, isz);
    ig.lineStyle(2, C.parchDark, 0.55);
    ig.strokeRect(iconX, iconY, isz, isz);
    cont.add(ig);
    ItemIcon.draw(scene, cont, iconX + isz / 2, iconY + isz / 2, isz * 0.68, iconFor(def), def.color);

    let ry = iconY + isz + 14;

    const nameT = scene.add.text(px + pw / 2, ry, def.name, {
      fontFamily: FONT_DISPLAY, fontSize: '22px', color: '#1e1208',
      fontStyle: 'bold', wordWrap: { width: pw - 20 }, align: 'center',
    }).setOrigin(0.5, 0);
    cont.add(nameT);
    ry += nameT.height + 6;

    const ddg = scene.add.graphics();
    Panel.divider(ddg, px + 16, ry + 2, px + pw - 16, 0.38);
    cont.add(ddg);
    ry += 12;

    if (entry.kind === 'equipment') {
      cont.add(scene.add.text(px + pw / 2, ry, entry.quality, {
        fontFamily: FONT_BODY, fontSize: '16px',
        color: QUALITY_S[entry.quality] ?? S.dim, fontStyle: 'italic',
      }).setOrigin(0.5, 0));
      ry += 22;

      cont.add(scene.add.text(px + pw / 2, ry, def.category + (def.primarySlot ? `  •  ${SLOT_LABELS[def.primarySlot as SlotKey] ?? def.primarySlot}` : ''), {
        fontFamily: FONT_BODY, fontSize: '13px', color: '#7a5a30',
      }).setOrigin(0.5, 0));
      ry += 18;

      Panel.divider(ddg, px + 16, ry, px + pw - 16, 0.38);
      ry += 10;

      if (def.desc) {
        const dt = scene.add.text(px + 14, ry, def.desc, { fontFamily: FONT_BODY, fontSize: '14px', color: '#3a2510', wordWrap: { width: pw - 28 } });
        cont.add(dt);
        ry += dt.height + 10;
      }

      Panel.divider(ddg, px + 16, ry, px + pw - 16, 0.38);
      ry += 10;

      const stats: [string, string][] = [];
      if (def.damage !== undefined) {
        const effDmg = playerInventory.getEffectiveDamage(entry.uid);
        stats.push(['Damage', String(effDmg)]);
        if (effDmg !== def.damage) stats.push(['Base Damage', String(def.damage)]);
      }
      if (def.armor !== undefined) {
        const effArmor = playerInventory.getEffectiveArmor(entry.uid);
        stats.push(['Armor', String(effArmor)]);
        if (effArmor !== def.armor) stats.push(['Base Armor', String(def.armor)]);
      }
      stats.push(['Weight',    `${def.weight} lb`]);
      stats.push(['Value',     `${def.baseValue} coin`]);
      stats.push(['Condition', entry.condition <= 0 ? 'BROKEN' : `${entry.condition.toFixed(1)}%`]);
      if (def.placeholder) stats.push(['Note', 'Concept / Placeholder']);
      stats.forEach(([k, v]) => {
        cont.add(scene.add.text(px + 14,      ry, k, { fontFamily: FONT_BODY, fontSize: '15px', color: '#5a3a18' }));
        cont.add(scene.add.text(px + pw - 14, ry, v, { fontFamily: FONT_BODY, fontSize: '16px', fontStyle: 'bold', color: '#2a4a28' }).setOrigin(1, 0));
        ry += 22;
      });

      ry += 4;
      ConditionBar.draw(scene, cont, px + 14, ry, pw - 28, entry.condition, false, false);
      ry += 16;

      if (def.quote) {
        Panel.divider(ddg, px + 16, ry + 4, px + pw - 16, 0.38);
        ry += 14;
        cont.add(scene.add.text(px + pw / 2, ry, def.quote, {
          fontFamily: FONT_BODY, fontSize: '12px', color: '#7a5a30',
          fontStyle: 'italic', wordWrap: { width: pw - 24 }, align: 'center',
        }).setOrigin(0.5, 0));
      }
    } else {
      // Stack
      cont.add(scene.add.text(px + pw / 2, ry, def.category, {
        fontFamily: FONT_BODY, fontSize: '13px', color: '#7a5a30',
      }).setOrigin(0.5, 0));
      ry += 18;

      Panel.divider(ddg, px + 16, ry, px + pw - 16, 0.38);
      ry += 10;

      if (def.desc) {
        const dt = scene.add.text(px + 14, ry, def.desc, { fontFamily: FONT_BODY, fontSize: '14px', color: '#3a2510', wordWrap: { width: pw - 28 } });
        cont.add(dt);
        ry += dt.height + 10;
      }

      Panel.divider(ddg, px + 16, ry, px + pw - 16, 0.38);
      ry += 10;

      const stackStats: [string, string][] = [
        ['Quantity',     `${entry.qty}`],
        ['Weight each',  `${def.weight} lb`],
        ['Total weight', `${(def.weight * entry.qty).toFixed(1)} lb`],
        ['Value each',   `${def.baseValue} coin`],
      ];
      if (def.placeholder) stackStats.push(['Note', 'Concept / Placeholder']);
      stackStats.forEach(([k, v]) => {
        cont.add(scene.add.text(px + 14,      ry, k, { fontFamily: FONT_BODY, fontSize: '15px', color: '#5a3a18' }));
        cont.add(scene.add.text(px + pw - 14, ry, v, { fontFamily: FONT_BODY, fontSize: '16px', fontStyle: 'bold', color: '#2a4a28' }).setOrigin(1, 0));
        ry += 22;
      });
    }
  }

  // ── Selection ───────────────────────────────────────────────────────────────

  selectItem(idx: number): void {
    if (idx === this.selectedIdx) return;
    const prevEntry = this.gridEntries[this.selectedIdx];
    if (prevEntry !== null && this.itemSlots[this.selectedIdx]) {
      this.itemSlots[this.selectedIdx].setSelected(false);
    }
    this.selectedIdx = idx;
    this.itemSlots[idx]?.setSelected(true);
    this.populateDetail(this.gridEntries[idx] ?? null);
  }
}
