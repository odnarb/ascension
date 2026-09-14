import Phaser from 'phaser';
import type { ItemDefinition, ItemCategory } from '../../data/items';

// ── Painted vector item-icon family ──────────────────────────────────────────
// Replaces the letter placeholders across every slot, cell, and row. Each icon
// is drawn from primitives so it stays crisp at any size and reads by silhouette
// first. Icons derive a small tonal ramp (shadow / base / highlight) from the
// item's display color so the family feels hand-forged rather than flat.

export type IconKey =
  | 'axe' | 'helmet' | 'chest' | 'gloves' | 'leggings' | 'boots' | 'amulet'
  | 'stone' | 'timber' | 'herb' | 'strip' | 'sheet' | 'hide'
  | 'ingot' | 'ore' | 'grain' | 'berries' | 'meat' | 'bread' | 'potion'
  | 'shield' | 'rune';

// Resolve the best icon for an item from its id / category.
export function iconFor(def: Pick<ItemDefinition, 'id' | 'category'>): IconKey {
  const id = def.id;
  if (id.includes('axe'))       return 'axe';
  if (id.includes('helmet'))    return 'helmet';
  if (id.includes('gloves'))    return 'gloves';
  if (id.includes('leggings'))  return 'leggings';
  if (id.includes('boots'))     return 'boots';
  if (id.includes('armor'))     return 'chest';
  if (id.includes('amulet') || id.includes('ring')) return 'amulet';
  if (id === 'stone')           return 'stone';
  if (id === 'timber')          return 'timber';
  if (id === 'herbs')           return 'herb';
  if (id === 'leather-strip')   return 'strip';
  if (id === 'leather-sheet')   return 'sheet';
  if (id === 'hide')            return 'hide';
  if (id.includes('ingot'))     return 'ingot';
  if (id.includes('ore'))       return 'ore';
  if (id === 'grain')           return 'grain';
  if (id === 'berries')         return 'berries';
  if (id.includes('meat') || id === 'venison') return 'meat';
  if (id === 'bread')           return 'bread';
  if (id.includes('potion'))    return 'potion';

  const byCat: Record<ItemCategory, IconKey> = {
    Weapon: 'axe', Tool: 'axe', Armor: 'chest', Material: 'stone',
    Food: 'bread', Consumable: 'potion', Jewelry: 'amulet',
  };
  return byCat[def.category] ?? 'rune';
}

// ── Tone helpers ─────────────────────────────────────────────────────────────

function shade(hex: number, f: number): number {
  const r = Math.min(255, Math.round(((hex >> 16) & 0xff) * f));
  const g = Math.min(255, Math.round(((hex >> 8) & 0xff) * f));
  const b = Math.min(255, Math.round((hex & 0xff) * f));
  return (r << 16) | (g << 8) | b;
}

interface Tones { dark: number; base: number; lite: number; }
function tones(color: number): Tones {
  return { dark: shade(color, 0.55), base: color, lite: shade(color, 1.35) };
}

// ── Public draw ──────────────────────────────────────────────────────────────
// (cx, cy) is the icon centre; `s` is the footprint the icon draws within.

export class ItemIcon {
  static draw(
    scene: Phaser.Scene,
    cont:  Phaser.GameObjects.Container,
    cx:    number,
    cy:    number,
    s:     number,
    key:   IconKey,
    color: number,
    alpha: number = 1,
  ): void {
    const g = scene.add.graphics();
    g.setPosition(cx, cy);
    if (alpha !== 1) g.setAlpha(alpha);
    const t = tones(color);
    (DRAWERS[key] ?? DRAWERS.rune)(g, s, t);
    cont.add(g);
  }
}

// Phaser's fillPoints/strokePoints typings ask for Vector2[]; they accept plain
// {x,y} points at runtime, so these thin wrappers cast the polygon literals.
type Pt = { x: number; y: number };
const fp = (g: Phaser.GameObjects.Graphics, pts: Pt[], closed = true) =>
  g.fillPoints(pts as unknown as Phaser.Math.Vector2[], closed);
const sp = (g: Phaser.GameObjects.Graphics, pts: Pt[], closed = true) =>
  g.strokePoints(pts as unknown as Phaser.Math.Vector2[], closed);

// Each drawer works in a local space centred at (0,0), sized to roughly [-s/2, s/2].
type Drawer = (g: Phaser.GameObjects.Graphics, s: number, t: Tones) => void;

const iron = { dark: 0x2b3138, base: 0x6a7683, lite: 0x9aa6b2 };
const wood = { dark: 0x3a2612, base: 0x6a4322, lite: 0x8a5a30 };

const DRAWERS: Record<IconKey, Drawer> = {
  // Bit-headed axe on a wooden haft
  axe: (g, s) => {
    const u = s / 2;
    g.lineStyle(Math.max(2, u * 0.16), wood.dark);
    g.lineBetween(-u * 0.45, u * 0.9, u * 0.5, -u * 0.85);
    g.lineStyle(Math.max(1.5, u * 0.1), wood.base);
    g.lineBetween(-u * 0.45, u * 0.9, u * 0.5, -u * 0.85);
    g.fillStyle(iron.base);
    fp(g, [
      { x: u * 0.15, y: -u * 0.95 }, { x: u * 0.95, y: -u * 0.6 },
      { x: u * 0.9, y: u * 0.05 }, { x: u * 0.2, y: -u * 0.35 },
    ], true);
    g.fillStyle(iron.lite, 0.7);
    fp(g, [
      { x: u * 0.15, y: -u * 0.95 }, { x: u * 0.95, y: -u * 0.6 },
      { x: u * 0.7, y: -u * 0.5 }, { x: u * 0.2, y: -u * 0.7 },
    ], true);
    g.lineStyle(1, iron.dark, 0.6);
    sp(g, [
      { x: u * 0.15, y: -u * 0.95 }, { x: u * 0.95, y: -u * 0.6 },
      { x: u * 0.9, y: u * 0.05 }, { x: u * 0.2, y: -u * 0.35 },
    ], true);
  },

  // Rounded helm with brow band
  helmet: (g, s, t) => {
    const u = s / 2;
    g.fillStyle(t.base);
    g.beginPath();
    g.arc(0, u * 0.05, u * 0.78, Math.PI, 0, false);
    g.lineTo(u * 0.78, u * 0.55);
    g.lineTo(-u * 0.78, u * 0.55);
    g.closePath();
    g.fillPath();
    g.fillStyle(t.lite, 0.6);
    g.fillRect(-u * 0.7, -u * 0.35, u * 0.28, u * 0.7);
    g.fillStyle(t.dark);
    g.fillRect(-u * 0.8, u * 0.5, u * 1.6, u * 0.22);
    g.fillStyle(0x0a0806, 0.7);
    g.fillRect(-u * 0.16, -u * 0.4, u * 0.32, u * 0.85);
  },

  // Cuirass / chest plate
  chest: (g, s, t) => {
    const u = s / 2;
    g.fillStyle(t.base);
    fp(g, [
      { x: -u * 0.75, y: -u * 0.7 }, { x: u * 0.75, y: -u * 0.7 },
      { x: u * 0.62, y: u * 0.85 }, { x: 0, y: u * 0.55 }, { x: -u * 0.62, y: u * 0.85 },
    ], true);
    g.fillStyle(t.dark);
    fp(g, [
      { x: -u * 0.75, y: -u * 0.7 }, { x: -u * 0.35, y: -u * 0.7 },
      { x: -u * 0.2, y: 0 }, { x: -u * 0.62, y: u * 0.85 },
    ], true);
    g.lineStyle(1.5, t.lite, 0.5);
    g.lineBetween(0, -u * 0.5, 0, u * 0.5);
    g.fillStyle(t.lite, 0.5);
    g.fillRect(-u * 0.55, -u * 0.6, u * 0.16, u * 0.5);
  },

  // Gauntlet
  gloves: (g, s, t) => {
    const u = s / 2;
    g.fillStyle(t.base);
    g.fillRoundedRect(-u * 0.5, -u * 0.55, u * 1.0, u * 1.1, u * 0.18);
    g.fillStyle(t.base);
    g.fillRect(-u * 0.85, -u * 0.5, u * 0.4, u * 0.55);
    g.fillStyle(t.dark);
    for (let i = 0; i < 4; i++) g.fillRect(-u * 0.42 + i * u * 0.26, -u * 0.62, u * 0.16, u * 0.22);
    g.fillStyle(t.lite, 0.45);
    g.fillRect(-u * 0.4, -u * 0.3, u * 0.5, u * 0.18);
  },

  // Leggings / greaves
  leggings: (g, s, t) => {
    const u = s / 2;
    g.fillStyle(t.base);
    g.fillRect(-u * 0.6, -u * 0.8, u * 1.2, u * 0.4);
    fp(g, [{ x: -u * 0.6, y: -u * 0.45 }, { x: -u * 0.12, y: -u * 0.45 }, { x: -u * 0.2, y: u * 0.9 }, { x: -u * 0.55, y: u * 0.9 }], true);
    fp(g, [{ x: u * 0.6, y: -u * 0.45 }, { x: u * 0.12, y: -u * 0.45 }, { x: u * 0.2, y: u * 0.9 }, { x: u * 0.55, y: u * 0.9 }], true);
    g.fillStyle(t.lite, 0.45);
    g.fillRect(-u * 0.5, -u * 0.4, u * 0.12, u * 1.2);
  },

  // Boot
  boots: (g, s, t) => {
    const u = s / 2;
    g.fillStyle(t.base);
    g.fillRect(-u * 0.2, -u * 0.85, u * 0.5, u * 1.3);
    fp(g, [{ x: -u * 0.2, y: u * 0.1 }, { x: u * 0.3, y: u * 0.1 }, { x: u * 0.85, y: u * 0.45 }, { x: -u * 0.2, y: u * 0.45 }], true);
    g.fillStyle(t.dark);
    g.fillRect(-u * 0.25, u * 0.45, u * 1.15, u * 0.2);
    g.fillStyle(t.lite, 0.4);
    g.fillRect(-u * 0.12, -u * 0.7, u * 0.12, u * 1.0);
  },

  // Amulet — chain + gemstone pendant
  amulet: (g, s, t) => {
    const u = s / 2;
    g.lineStyle(Math.max(2, u * 0.12), 0xb89040, 0.9);
    g.beginPath();
    g.arc(0, -u * 0.1, u * 0.62, Math.PI * 0.9, Math.PI * 0.1, false);
    g.strokePath();
    g.fillStyle(0xb89040);
    g.fillCircle(0, u * 0.15, u * 0.14);
    g.fillStyle(t.base);
    fp(g, [{ x: 0, y: u * 0.15 }, { x: u * 0.4, y: u * 0.5 }, { x: 0, y: u * 0.9 }, { x: -u * 0.4, y: u * 0.5 }], true);
    g.fillStyle(t.lite, 0.7);
    fp(g, [{ x: 0, y: u * 0.15 }, { x: u * 0.2, y: u * 0.4 }, { x: 0, y: u * 0.5 }, { x: -u * 0.2, y: u * 0.4 }], true);
  },

  // Rough stone
  stone: (g, s, t) => {
    const u = s / 2;
    g.fillStyle(t.base);
    fp(g, [{ x: -u * 0.8, y: u * 0.1 }, { x: -u * 0.35, y: -u * 0.65 }, { x: u * 0.5, y: -u * 0.6 }, { x: u * 0.82, y: u * 0.2 }, { x: u * 0.3, y: u * 0.75 }, { x: -u * 0.5, y: u * 0.6 }], true);
    g.fillStyle(t.lite, 0.55);
    fp(g, [{ x: -u * 0.35, y: -u * 0.65 }, { x: u * 0.5, y: -u * 0.6 }, { x: u * 0.1, y: -u * 0.1 }, { x: -u * 0.4, y: -u * 0.1 }], true);
    g.fillStyle(t.dark, 0.7);
    fp(g, [{ x: u * 0.82, y: u * 0.2 }, { x: u * 0.3, y: u * 0.75 }, { x: 0, y: u * 0.25 }], true);
  },

  // Stacked timber logs (end-on)
  timber: (g, s) => {
    const u = s / 2;
    const logs: [number, number][] = [[-u * 0.4, -u * 0.25], [u * 0.4, -u * 0.25], [0, u * 0.4]];
    for (const [x, y] of logs) {
      g.fillStyle(wood.base);
      g.fillCircle(x, y, u * 0.42);
      g.fillStyle(wood.lite);
      g.fillCircle(x, y, u * 0.3);
      g.fillStyle(wood.dark);
      g.fillCircle(x, y, u * 0.14);
      g.lineStyle(1.5, wood.dark, 0.7);
      g.strokeCircle(x, y, u * 0.42);
    }
  },

  // Sprig of herbs
  herb: (g, s, t) => {
    const u = s / 2;
    g.lineStyle(Math.max(1.5, u * 0.1), shade(t.base, 0.7));
    g.lineBetween(0, u * 0.9, 0, -u * 0.7);
    for (const yy of [-u * 0.4, u * 0.0, u * 0.4]) {
      g.fillStyle(t.base);
      g.fillEllipse(-u * 0.3, yy, u * 0.5, u * 0.22);
      g.fillEllipse(u * 0.3, yy, u * 0.5, u * 0.22);
    }
    g.fillStyle(t.lite, 0.8);
    g.fillCircle(0, -u * 0.75, u * 0.16);
  },

  // Coiled leather strip
  strip: (g, s, t) => {
    const u = s / 2;
    g.lineStyle(Math.max(3, u * 0.32), t.base);
    g.beginPath();
    g.arc(0, 0, u * 0.55, 0, Math.PI * 1.7, false);
    g.strokePath();
    g.lineStyle(Math.max(1, u * 0.1), t.lite, 0.5);
    g.beginPath();
    g.arc(0, 0, u * 0.62, 0, Math.PI * 1.7, false);
    g.strokePath();
    g.fillStyle(t.dark);
    g.fillRect(u * 0.4, -u * 0.15, u * 0.5, u * 0.3);
  },

  // Folded leather sheet
  sheet: (g, s, t) => {
    const u = s / 2;
    g.fillStyle(t.base);
    fp(g, [{ x: -u * 0.75, y: -u * 0.55 }, { x: u * 0.7, y: -u * 0.7 }, { x: u * 0.75, y: u * 0.6 }, { x: -u * 0.7, y: u * 0.7 }], true);
    g.fillStyle(t.dark, 0.6);
    fp(g, [{ x: -u * 0.7, y: u * 0.7 }, { x: u * 0.75, y: u * 0.6 }, { x: u * 0.4, y: u * 0.2 }, { x: -u * 0.5, y: u * 0.3 }], true);
    g.fillStyle(t.lite, 0.4);
    fp(g, [{ x: -u * 0.75, y: -u * 0.55 }, { x: u * 0.7, y: -u * 0.7 }, { x: u * 0.3, y: -u * 0.3 }, { x: -u * 0.5, y: -u * 0.2 }], true);
  },

  // Rolled hide with fur edge
  hide: (g, s, t) => {
    const u = s / 2;
    g.fillStyle(t.base);
    g.fillEllipse(0, 0, u * 1.4, u * 1.1);
    g.fillStyle(t.dark);
    g.fillEllipse(-u * 0.6, 0, u * 0.35, u * 1.1);
    g.fillStyle(t.lite, 0.5);
    g.fillEllipse(u * 0.25, -u * 0.25, u * 0.6, u * 0.4);
    g.lineStyle(1.5, shade(t.base, 0.75), 0.6);
    g.strokeEllipse(0, 0, u * 1.4, u * 1.1);
  },

  // Metal ingot (trapezoid block)
  ingot: (g, s, t) => {
    const u = s / 2;
    g.fillStyle(t.base);
    fp(g, [{ x: -u * 0.85, y: u * 0.45 }, { x: u * 0.85, y: u * 0.45 }, { x: u * 0.55, y: -u * 0.35 }, { x: -u * 0.55, y: -u * 0.35 }], true);
    g.fillStyle(t.lite, 0.75);
    fp(g, [{ x: -u * 0.55, y: -u * 0.35 }, { x: u * 0.55, y: -u * 0.35 }, { x: u * 0.4, y: -u * 0.55 }, { x: -u * 0.4, y: -u * 0.55 }], true);
    g.fillStyle(t.dark);
    fp(g, [{ x: u * 0.85, y: u * 0.45 }, { x: u * 0.55, y: -u * 0.35 }, { x: u * 0.4, y: -u * 0.55 }, { x: u * 0.68, y: u * 0.35 }], true);
  },

  // Chunk of ore with mineral flecks
  ore: (g, s, t) => {
    const u = s / 2;
    g.fillStyle(0x555b5f);
    fp(g, [{ x: -u * 0.75, y: u * 0.2 }, { x: -u * 0.3, y: -u * 0.6 }, { x: u * 0.55, y: -u * 0.5 }, { x: u * 0.78, y: u * 0.35 }, { x: u * 0.1, y: u * 0.72 }], true);
    g.fillStyle(t.base);
    fp(g, [{ x: -u * 0.1, y: -u * 0.25 }, { x: u * 0.35, y: -u * 0.05 }, { x: u * 0.1, y: u * 0.3 }, { x: -u * 0.3, y: u * 0.1 }], true);
    g.fillStyle(t.lite, 0.9);
    g.fillCircle(-u * 0.35, -u * 0.25, u * 0.09);
    g.fillCircle(u * 0.3, u * 0.35, u * 0.07);
  },

  // Bundle of grain
  grain: (g, s, t) => {
    const u = s / 2;
    g.lineStyle(Math.max(1.5, u * 0.09), shade(t.base, 0.7));
    for (const dx of [-u * 0.3, 0, u * 0.3]) g.lineBetween(dx * 0.5, u * 0.85, dx, -u * 0.55);
    g.fillStyle(t.base);
    for (const dx of [-u * 0.3, 0, u * 0.3]) {
      for (let i = 0; i < 4; i++) {
        const yy = -u * 0.55 + i * u * 0.22;
        g.fillEllipse(dx - u * 0.14, yy, u * 0.2, u * 0.12);
        g.fillEllipse(dx + u * 0.14, yy, u * 0.2, u * 0.12);
      }
    }
    g.fillStyle(0x6a4a20);
    g.fillRect(-u * 0.4, u * 0.55, u * 0.8, u * 0.14);
  },

  // Cluster of berries
  berries: (g, s, t) => {
    const u = s / 2;
    g.fillStyle(0x2e5028);
    g.fillEllipse(u * 0.1, -u * 0.55, u * 0.5, u * 0.22);
    const pos: [number, number][] = [[-u * 0.3, u * 0.0], [u * 0.25, -u * 0.05], [0, u * 0.35], [u * 0.45, u * 0.4], [-u * 0.15, u * 0.6]];
    for (const [x, y] of pos) {
      g.fillStyle(t.base);
      g.fillCircle(x, y, u * 0.28);
      g.fillStyle(t.lite, 0.8);
      g.fillCircle(x - u * 0.09, y - u * 0.09, u * 0.09);
    }
  },

  // Cut of meat on the bone
  meat: (g, s, t) => {
    const u = s / 2;
    g.fillStyle(0xefe4d0);
    g.fillCircle(-u * 0.55, -u * 0.5, u * 0.16);
    g.fillCircle(-u * 0.4, -u * 0.65, u * 0.16);
    g.lineStyle(u * 0.16, 0xefe4d0);
    g.lineBetween(-u * 0.45, -u * 0.55, u * 0.1, u * 0.0);
    g.fillStyle(t.base);
    g.fillEllipse(u * 0.2, u * 0.25, u * 1.1, u * 0.95);
    g.fillStyle(t.lite, 0.55);
    g.fillEllipse(u * 0.05, u * 0.05, u * 0.5, u * 0.35);
    g.fillStyle(t.dark, 0.6);
    g.fillEllipse(u * 0.45, u * 0.5, u * 0.4, u * 0.3);
  },

  // Loaf of bread
  bread: (g, s, t) => {
    const u = s / 2;
    g.fillStyle(t.base);
    g.beginPath();
    g.arc(0, u * 0.1, u * 0.8, Math.PI, 0, false);
    g.lineTo(u * 0.8, u * 0.5);
    g.lineTo(-u * 0.8, u * 0.5);
    g.closePath();
    g.fillPath();
    g.fillStyle(t.dark);
    g.fillRect(-u * 0.85, u * 0.42, u * 1.7, u * 0.2);
    g.lineStyle(Math.max(1.5, u * 0.08), t.dark, 0.7);
    for (const dx of [-u * 0.35, 0, u * 0.35]) g.lineBetween(dx, -u * 0.45, dx + u * 0.15, u * 0.2);
    g.fillStyle(t.lite, 0.5);
    g.fillEllipse(-u * 0.25, -u * 0.2, u * 0.4, u * 0.2);
  },

  // Potion flask
  potion: (g, s, t) => {
    const u = s / 2;
    g.fillStyle(0x2a2018);
    g.fillRect(-u * 0.18, -u * 0.9, u * 0.36, u * 0.35);
    g.fillStyle(0x6a4a28);
    g.fillRect(-u * 0.22, -u * 0.95, u * 0.44, u * 0.14);
    g.fillStyle(0x1b1410);
    g.beginPath();
    g.arc(0, u * 0.2, u * 0.62, 0, Math.PI * 2, false);
    g.fillPath();
    g.fillRect(-u * 0.16, -u * 0.62, u * 0.32, u * 0.5);
    g.fillStyle(t.base);
    g.beginPath();
    g.arc(0, u * 0.24, u * 0.5, 0, Math.PI * 2, false);
    g.fillPath();
    g.fillStyle(t.lite, 0.85);
    g.fillEllipse(-u * 0.18, u * 0.05, u * 0.22, u * 0.3);
    g.fillStyle(0xffffff, 0.5);
    g.fillEllipse(-u * 0.2, -u * 0.02, u * 0.1, u * 0.16);
  },

  // Heater shield (used mainly as an off-hand slot silhouette)
  shield: (g, s, t) => {
    const u = s / 2;
    g.fillStyle(t.base);
    fp(g, [
      { x: -u * 0.7, y: -u * 0.8 }, { x: u * 0.7, y: -u * 0.8 },
      { x: u * 0.7, y: u * 0.15 }, { x: 0, y: u * 0.9 }, { x: -u * 0.7, y: u * 0.15 },
    ], true);
    g.fillStyle(t.dark);
    fp(g, [{ x: 0, y: -u * 0.8 }, { x: u * 0.7, y: -u * 0.8 }, { x: u * 0.7, y: u * 0.15 }, { x: 0, y: u * 0.9 }], true);
    g.lineStyle(Math.max(1.5, u * 0.1), shade(t.base, 1.3), 0.6);
    g.lineBetween(0, -u * 0.7, 0, u * 0.75);
    g.lineBetween(-u * 0.55, -u * 0.35, u * 0.55, -u * 0.35);
  },

  // Fallback — engraved rune tile
  rune: (g, s, t) => {
    const u = s / 2;
    g.lineStyle(Math.max(2, u * 0.14), t.base);
    g.lineBetween(-u * 0.35, -u * 0.6, u * 0.1, u * 0.6);
    g.lineBetween(-u * 0.35, -u * 0.6, u * 0.35, -u * 0.2);
    g.lineBetween(u * 0.1, u * 0.6, u * 0.4, u * 0.15);
  },
};
