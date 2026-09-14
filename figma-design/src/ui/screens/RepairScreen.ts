import Phaser from 'phaser';
import { C, S, QUALITY_C, QUALITY_S, FONT_DISPLAY, FONT_BODY } from '../UITheme';
import { Panel } from '../components/Panel';
import { Button } from '../components/Button';
import { TabBar } from '../components/Tabs';
import { ConditionBar } from '../components/ConditionBar';
import { ItemIcon, iconFor, type IconKey } from '../components/ItemIcon';
import { ITEM_DEFS } from '../../data/items';
import { playerInventory } from '../../model/PlayerInventory';
import type { EquipmentInstance } from '../../data/inventory';

type MaintenanceStation = 'Workbench' | 'Grindstone';
const STATIONS: MaintenanceStation[] = ['Workbench', 'Grindstone'];

const QUALITY_PROGRESSION = ['Basic','Fine','Superior','Exquisite','Masterwork','Epic','Legendary'] as const;

export class RepairScreen {
  readonly cont: Phaser.GameObjects.Container;

  private activeStation: MaintenanceStation = 'Workbench';
  private selectedUid: string | null = null;

  private readonly HEADER_H = 56;
  private readonly STATION_H = 38;
  private readonly listW: number;
  private readonly detX:  number;
  private readonly detW:  number;

  private stationTabs?: TabBar;
  private listCont!:    Phaser.GameObjects.Container;
  private detailCont!:  Phaser.GameObjects.Container;
  private listRows:     { uid: string; bg: Phaser.GameObjects.Graphics }[] = [];

  constructor(
    private scene: Phaser.Scene,
    private W:     number,
    private H:     number,
  ) {
    this.listW = Math.round(W * 0.3);
    this.detX  = this.listW;
    this.detW  = W - this.listW;

    this.cont = scene.add.container(0, 0);
    this.buildBackground();
    this.buildHeader();
    this.buildStationTabs();
    this.buildListPanel();
    this.buildDetailPanel();
  }

  show():    void { this.cont.setVisible(true); }
  hide():    void { this.cont.setVisible(false); }
  refresh(): void {
    this.populateList();
    this.populateDetail();
  }

  // ── Layout ──────────────────────────────────────────────────────────────────

  private buildBackground(): void {
    const bg = this.scene.add.graphics();
    Panel.draw(bg, 0, 0, this.W, this.H, C.panelDark);
    this.cont.add(bg);
  }

  private buildHeader(): void {
    Panel.header(this.scene, this.cont, 0, 0, this.W, this.HEADER_H, 'Repair & Improve');
  }

  private buildStationTabs(): void {
    const { scene, W, HEADER_H: hy, STATION_H: sh, cont } = this;
    const tabCont = scene.add.container(0, 0);
    cont.add(tabCont);

    const fbg = scene.add.graphics();
    fbg.fillStyle(0x0f0d09);
    fbg.fillRect(0, hy, W, sh);
    Panel.divider(fbg, 0, hy + sh, W, 0.3);
    tabCont.add(fbg);

    this.stationTabs = new TabBar(
      scene, tabCont, 0, hy, W, sh,
      STATIONS.map(s => ({ key: s, label: s })),
      this.activeStation,
      (key) => this.selectStation(key as MaintenanceStation),
      'Georgia, serif', '13px',
    );
  }

  private buildListPanel(): void {
    const { scene, listW, H, HEADER_H, STATION_H, cont } = this;
    const y = HEADER_H + STATION_H;

    const lg = scene.add.graphics();
    lg.fillStyle(C.panelMid);
    lg.fillRect(0, y, listW, H - y);
    Panel.divider(lg, listW - 0.5, y, listW - 0.5, 0.35);
    cont.add(lg);

    this.listCont = scene.add.container(0, 0);
    cont.add(this.listCont);
    this.populateList();
  }

  private buildDetailPanel(): void {
    const { scene, detX, detW, H, HEADER_H, STATION_H, cont } = this;
    const y = HEADER_H + STATION_H;

    const dbg = scene.add.graphics();
    Panel.draw(dbg, detX, y, detW, H - y, C.panelDark);
    cont.add(dbg);

    this.detailCont = scene.add.container(0, 0);
    cont.add(this.detailCont);
    this.populateDetail();
  }

  // ── List ─────────────────────────────────────────────────────────────────────

  private populateList(): void {
    this.listCont.removeAll(true);
    this.listRows = [];

    const { scene, listW, HEADER_H, STATION_H } = this;
    const startY = HEADER_H + STATION_H;
    const rowH   = 72;
    const items  = playerInventory.getEquipmentForStation(this.activeStation);

    if (items.length === 0) {
      this.listCont.add(scene.add.text(listW / 2, startY + 60, 'No items for this station', {
        fontFamily: FONT_BODY, fontSize: '14px', color: S.dim, fontStyle: 'italic',
      }).setOrigin(0.5, 0));

      // Clear selection if it doesn't belong to this station
      if (this.selectedUid) {
        const inst = playerInventory.getEquipment(this.selectedUid);
        const def  = inst ? ITEM_DEFS[inst.itemId] : null;
        if (!def || def.maintenanceStation !== this.activeStation) this.selectedUid = null;
      }
      return;
    }

    // Auto-select first item if current selection doesn't belong here
    const validUids = new Set(items.map(e => e.uid));
    if (!this.selectedUid || !validUids.has(this.selectedUid)) {
      this.selectedUid = items[0].uid;
    }

    items.forEach((inst, i) => {
      const def   = ITEM_DEFS[inst.itemId];
      const sel   = inst.uid === this.selectedUid;
      const rowY  = startY + i * rowH;
      const pct   = inst.condition / 100;

      // Row background
      const bg = scene.add.graphics();
      bg.fillStyle(sel ? C.teal : C.panelMid, sel ? 0.35 : 0.2);
      bg.fillRect(1, rowY, listW - 2, rowH - 1);
      if (sel) {
        bg.lineStyle(1, C.tealBorder, 0.6);
        bg.strokeRect(1, rowY, listW - 2, rowH - 1);
      }
      this.listCont.add(bg);
      this.listRows.push({ uid: inst.uid, bg });

      // Letter icon
      const iconSz = 36;
      const iconX  = 12, iconY = rowY + (rowH - iconSz) / 2;
      const ig = scene.add.graphics();
      ig.fillStyle(def?.color ?? 0x888888, 0.14);
      ig.fillRect(iconX, iconY, iconSz, iconSz);
      ig.lineStyle(1.5, QUALITY_C[inst.quality] ?? C.border, 0.6);
      ig.strokeRect(iconX, iconY, iconSz, iconSz);
      this.listCont.add(ig);
      ItemIcon.draw(scene, this.listCont, iconX + iconSz / 2, iconY + iconSz / 2, iconSz * 0.66,
        def ? iconFor(def) : 'rune', def?.color ?? 0x888888);

      // Name
      const textX = iconX + iconSz + 10;
      this.listCont.add(scene.add.text(textX, rowY + 14, def?.name ?? inst.itemId, {
        fontFamily: FONT_BODY, fontSize: '14px',
        color: inst.condition <= 0 ? S.red : S.cream,
      }));

      // Quality
      this.listCont.add(scene.add.text(textX, rowY + 32, inst.quality, {
        fontFamily: FONT_BODY, fontSize: '12px',
        color: QUALITY_S[inst.quality] ?? S.dim,
      }));

      // Compact condition bar
      const barW  = listW - textX - 12;
      const barX  = textX;
      const barY  = rowY + rowH - 20;
      const barH  = 5;
      const color = pct === 0 ? C.red : pct < 0.4 ? C.red : pct < 0.7 ? 0xe87820 : C.greenBright;
      const barBg = scene.add.graphics();
      barBg.fillStyle(0x080604);
      barBg.fillRect(barX, barY, barW, barH);
      if (pct > 0) { barBg.fillStyle(color); barBg.fillRect(barX, barY, barW * pct, barH); }
      if (pct === 0) {
        barBg.lineStyle(1, C.red, 0.5);
        barBg.strokeRect(barX, barY, barW, barH);
      }
      this.listCont.add(barBg);

      // Condition label
      const condStr = pct === 0 ? 'BROKEN' : `${inst.condition.toFixed(0)}%`;
      this.listCont.add(scene.add.text(listW - 10, rowY + rowH - 22, condStr, {
        fontFamily: FONT_BODY, fontSize: '12px',
        color: pct === 0 ? S.red : S.dim,
      }).setOrigin(1, 0));

      // Hit area
      const hit = scene.add.rectangle(listW / 2, rowY + rowH / 2, listW, rowH).setInteractive({ useHandCursor: true });
      hit.on('pointerup', () => this.selectItem(inst.uid));
      hit.on('pointerover', () => { if (!sel) { bg.clear(); bg.fillStyle(C.panelMid, 0.5); bg.fillRect(1, rowY, listW - 2, rowH - 1); } });
      hit.on('pointerout',  () => { if (!sel) { bg.clear(); bg.fillStyle(C.panelMid, 0.2); bg.fillRect(1, rowY, listW - 2, rowH - 1); } });
      this.listCont.add(hit);
    });
  }

  // ── Detail ────────────────────────────────────────────────────────────────────

  private populateDetail(): void {
    this.detailCont.removeAll(true);

    const { scene, detX, detW, H, HEADER_H, STATION_H } = this;
    const cont  = this.detailCont;
    const y     = HEADER_H + STATION_H;
    const padH  = H - y;

    const inst = this.selectedUid ? playerInventory.getEquipment(this.selectedUid) : null;

    if (!inst) {
      cont.add(scene.add.text(detX + detW / 2, y + padH / 2, 'Select an item\nfrom the list', {
        fontFamily: FONT_BODY, fontSize: '16px', color: S.dim,
        align: 'center', fontStyle: 'italic',
      }).setOrigin(0.5));
      return;
    }

    const def = ITEM_DEFS[inst.itemId];
    if (!def) return;

    const px = detX + 20;
    let dy = y + 24;

    // ── Item header ──
    // Icon
    const iconSz = 56, iconX = px, iconY = dy;
    const ig = scene.add.graphics();
    ig.fillStyle(def.color, 0.12);
    ig.fillRect(iconX, iconY, iconSz, iconSz);
    ig.lineStyle(2, QUALITY_C[inst.quality] ?? C.border, 0.7);
    ig.strokeRect(iconX, iconY, iconSz, iconSz);
    cont.add(ig);
    ItemIcon.draw(scene, cont, iconX + iconSz / 2, iconY + iconSz / 2, iconSz * 0.66, iconFor(def), def.color);

    const nameX = px + iconSz + 14;
    cont.add(scene.add.text(nameX, dy, def.name, {
      fontFamily: FONT_DISPLAY, fontSize: '20px', color: S.gold, fontStyle: 'bold',
    }));
    dy += 24;
    cont.add(scene.add.text(nameX, dy, inst.quality, {
      fontFamily: FONT_BODY, fontSize: '14px', color: QUALITY_S[inst.quality] ?? S.dim,
      fontStyle: 'italic',
    }));
    dy += 20;
    cont.add(scene.add.text(nameX, dy, def.category + (def.maintenanceStation ? `  •  ${def.maintenanceStation}` : ''), {
      fontFamily: FONT_BODY, fontSize: '13px', color: S.dim,
    }));
    dy = iconY + iconSz + 18;

    // Condition bar
    const bw = detW - 40;
    ConditionBar.draw(scene, cont, px, dy, bw, inst.condition, true, true);
    dy += 44;

    // ── Divider ──
    const ddg = scene.add.graphics();
    Panel.divider(ddg, px, dy, detX + detW - 20, 0.4);
    cont.add(ddg);
    dy += 20;

    // ── REPAIR section ──
    this.drawSectionHeader(cont, px, dy, 'REPAIR');
    dy += 28;

    if (inst.condition >= 100) {
      cont.add(scene.add.text(px, dy, 'Fully Repaired', {
        fontFamily: FONT_DISPLAY, fontSize: '15px', color: S.green,
      }));
      dy += 24;
    } else if (!def.repairMaterial) {
      cont.add(scene.add.text(px, dy, 'No repair data defined for this item.', {
        fontFamily: FONT_BODY, fontSize: '14px', color: S.dim,
      }));
      dy += 24;
    } else {
      const repCost = def.repairCost ?? 1;
      const matDef  = ITEM_DEFS[def.repairMaterial];
      const have    = playerInventory.getQuantity(def.repairMaterial);
      const canRep  = have >= repCost;

      dy = this.drawMaterialRow(cont, px, bw, dy, matDef?.name ?? def.repairMaterial, matDef ? iconFor(matDef) : 'rune', matDef?.color ?? 0x888888, repCost, have);

      Button.draw(scene, cont, {
        label: 'Repair', x: px, y: dy, w: 160, h: 44,
        enabled: canRep,
        onClick: () => {
          const result = playerInventory.repairItem(inst.uid);
          if (result.ok) {
            scene.events.emit('inventoryChanged');
            this.refresh();
          }
        },
      });
      dy += 56;
    }

    // ── Divider ──
    Panel.divider(ddg, px, dy, detX + detW - 20, 0.4);
    dy += 20;

    // ── IMPROVE section ──
    this.drawSectionHeader(cont, px, dy, 'IMPROVE');
    dy += 28;

    const qi = QUALITY_PROGRESSION.indexOf(inst.quality as typeof QUALITY_PROGRESSION[number]);
    const isLegendary = qi >= QUALITY_PROGRESSION.length - 1;

    if (isLegendary) {
      cont.add(scene.add.text(px, dy, 'Maximum Quality', {
        fontFamily: FONT_DISPLAY, fontSize: '15px', color: QUALITY_S['Legendary'],
      }));
      dy += 24;
    } else if (!def.improveMaterial) {
      cont.add(scene.add.text(px, dy, 'No improvement data defined for this item.', {
        fontFamily: FONT_BODY, fontSize: '14px', color: S.dim,
      }));
      dy += 24;
    } else {
      // Quality progression arrow
      const nextQuality = QUALITY_PROGRESSION[qi + 1];
      const qRow = scene.add.text(px, dy, `${inst.quality}`, {
        fontFamily: FONT_DISPLAY, fontSize: '14px', color: QUALITY_S[inst.quality] ?? S.dim,
      });
      cont.add(qRow);
      const arrow = scene.add.text(px + qRow.width + 10, dy, '→', {
        fontFamily: FONT_BODY, fontSize: '14px', color: S.dim,
      });
      cont.add(arrow);
      cont.add(scene.add.text(px + qRow.width + arrow.width + 18, dy, `${nextQuality}`, {
        fontFamily: FONT_DISPLAY, fontSize: '14px', color: QUALITY_S[nextQuality] ?? S.dim,
      }));
      dy += 24;

      const impCost  = def.improveCost ?? 2;
      const impMatDef = ITEM_DEFS[def.improveMaterial];
      const impHave   = playerInventory.getQuantity(def.improveMaterial);
      const canImp    = impHave >= impCost;

      dy = this.drawMaterialRow(cont, px, bw, dy, impMatDef?.name ?? def.improveMaterial, impMatDef ? iconFor(impMatDef) : 'rune', impMatDef?.color ?? 0x888888, impCost, impHave);

      Button.draw(scene, cont, {
        label: 'Improve', x: px, y: dy, w: 160, h: 44,
        enabled: canImp,
        onClick: () => {
          const result = playerInventory.improveItem(inst.uid);
          if (result.ok) {
            scene.events.emit('inventoryChanged');
            this.refresh();
          }
        },
      });
    }
  }

  private drawSectionHeader(cont: Phaser.GameObjects.Container, x: number, y: number, text: string): void {
    cont.add(this.scene.add.text(x, y, text, {
      fontFamily: FONT_DISPLAY, fontSize: '13px', color: S.goldDim,
      fontStyle: 'bold',
    }));
  }

  // Returns updated dy after the material row
  private drawMaterialRow(
    cont: Phaser.GameObjects.Container,
    px: number, bw: number, dy: number,
    matName: string, matIcon: IconKey, matColor: number,
    cost: number, have: number,
  ): number {
    const { scene } = this;
    const sufficient = have >= cost;
    const iconSz = 28;

    const ig = scene.add.graphics();
    ig.fillStyle(matColor, 0.14);
    ig.fillRect(px, dy, iconSz, iconSz);
    ig.lineStyle(1.5, matColor, sufficient ? 0.7 : 0.35);
    ig.strokeRect(px, dy, iconSz, iconSz);
    cont.add(ig);
    ItemIcon.draw(scene, cont, px + iconSz / 2, dy + iconSz / 2, iconSz * 0.62, matIcon, matColor);

    cont.add(scene.add.text(px + iconSz + 10, dy + 2, matName, {
      fontFamily: FONT_BODY, fontSize: '14px', color: S.cream,
    }));
    cont.add(scene.add.text(px + iconSz + 10, dy + 16, `Need ${cost}  •  Have ${have}`, {
      fontFamily: FONT_BODY, fontSize: '12px',
      color: sufficient ? S.green : S.red,
    }));
    return dy + iconSz + 10;
  }

  // ── Station / Item selection ──────────────────────────────────────────────────

  private selectStation(station: MaintenanceStation): void {
    if (station === this.activeStation) return;
    this.activeStation = station;
    this.selectedUid   = null;
    this.stationTabs?.setActive(station);
    this.populateList();
    this.populateDetail();
  }

  private selectItem(uid: string): void {
    if (uid === this.selectedUid) return;
    this.selectedUid = uid;
    this.populateList();
    this.populateDetail();
  }
}
