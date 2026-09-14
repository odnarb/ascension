import Phaser from 'phaser';
import { C, S, FONT_DISPLAY, FONT_BODY, ihex } from '../UITheme';
import { Panel } from '../components/Panel';
import { Button } from '../components/Button';
import { TabBar } from '../components/Tabs';
import { RecipeRow } from '../components/RecipeRow';
import { IngredientCard } from '../components/IngredientCard';
import { RECIPES, STATIONS, filterByStation } from '../../data/recipes';
import { ITEM_DEFS } from '../../data/items';
import { iconFor } from '../components/ItemIcon';
import { playerInventory } from '../../model/PlayerInventory';
import type { Station } from '../../data/recipes';

export class CraftingScreen {
  readonly cont: Phaser.GameObjects.Container;

  private activeStation:  Station = 'All';
  private selectedRecipe  = 0;

  private listW: number;
  private listH: number;
  private detX:  number;
  private detW:  number;

  private stationTabs?: TabBar;
  private listCont!:    Phaser.GameObjects.Container;
  private detailCont!:  Phaser.GameObjects.Container;
  private recipeRows:   RecipeRow[] = [];

  private readonly HEADER_H = 56;
  private readonly FILTER_H = 38;

  constructor(
    private scene: Phaser.Scene,
    private W:     number,
    private H:     number,
    initStation: Station = 'All',
    initRecipe   = 0,
  ) {
    this.activeStation  = initStation;
    this.selectedRecipe = initRecipe;
    this.listW = Math.round(W * 0.3);
    this.listH = H - this.HEADER_H - this.FILTER_H;
    this.detX  = this.listW;
    this.detW  = W - this.listW;

    this.cont = scene.add.container(0, 0);
    this.buildBackground();
    this.buildHeader();
    this.buildStationTabs();
    this.buildRecipeList();
    this.buildRecipeDetail();
  }

  show(): void { this.cont.setVisible(true); }
  hide(): void { this.cont.setVisible(false); }
  refresh(): void {
    this.populateRecipeList();
    this.populateRecipeDetail();
  }

  // ── Layout ──────────────────────────────────────────────────────────────────

  private buildBackground(): void {
    const bg = this.scene.add.graphics();
    Panel.draw(bg, 0, 0, this.W, this.H, C.panelDark);
    this.cont.add(bg);
  }

  private buildHeader(): void {
    Panel.header(this.scene, this.cont, 0, 0, this.W, this.HEADER_H, 'Crafting');
  }

  private buildStationTabs(): void {
    const { scene, W, HEADER_H: hy, FILTER_H: fh, cont } = this;
    const y    = hy;
    const tabC = scene.add.container(0, 0);
    cont.add(tabC);

    const fbg = scene.add.graphics();
    fbg.fillStyle(0x0f0d09);
    fbg.fillRect(0, y, W, fh);
    Panel.divider(fbg, 0, y + fh, W, 0.3);
    tabC.add(fbg);

    // Reuse the Tabs component — onHover/out is handled internally and never corrupts active state
    this.stationTabs = new TabBar(
      scene, tabC, 0, y, W, fh,
      [...STATIONS].map(s => ({ key: s, label: s })),
      this.activeStation,
      (key) => this.selectStation(key as Station),
      'Georgia, serif', '13px',
    );
  }

  private buildRecipeList(): void {
    const { scene, listW, listH, HEADER_H, FILTER_H, cont } = this;
    const y = HEADER_H + FILTER_H;

    const lg = scene.add.graphics();
    lg.fillStyle(C.panelMid);
    lg.fillRect(0, y, listW, listH);
    Panel.divider(lg, listW - 0.5, y, listW - 0.5, 0.35);
    cont.add(lg);

    this.listCont = scene.add.container(0, 0);
    cont.add(this.listCont);
    this.populateRecipeList();
  }

  private populateRecipeList(): void {
    this.listCont.removeAll(true);
    this.recipeRows = [];

    const { scene, listW, HEADER_H, FILTER_H } = this;
    const recipes  = filterByStation(this.activeStation);
    const startY   = HEADER_H + FILTER_H;

    recipes.forEach((recipe, i) => {
      const row = new RecipeRow(
        scene, this.listCont, 0, startY + i * 64, listW, recipe,
        i === this.selectedRecipe,
        () => this.selectRecipe(i),
      );
      this.recipeRows.push(row);
    });
  }

  private buildRecipeDetail(): void {
    const { scene, detX, detW, H, HEADER_H, FILTER_H, cont } = this;
    const y = HEADER_H + FILTER_H;

    const bg = scene.add.graphics();
    Panel.draw(bg, detX, y, detW, H - y, C.panelDark);
    cont.add(bg);

    this.detailCont = scene.add.container(0, 0);
    cont.add(this.detailCont);
    this.populateRecipeDetail();
  }

  private populateRecipeDetail(): void {
    this.detailCont.removeAll(true);

    const recipes = filterByStation(this.activeStation);
    const recipe  = recipes[this.selectedRecipe] ?? null;
    const { scene, detX, detW, H, HEADER_H, FILTER_H } = this;
    const cont = this.detailCont;
    const y    = HEADER_H + FILTER_H;

    if (!recipe) {
      cont.add(scene.add.text(detX + detW / 2, y + (H - y) / 2, 'No recipes for this station', {
        fontFamily: FONT_BODY, fontSize: '16px', color: S.dim, fontStyle: 'italic',
      }).setOrigin(0.5));
      return;
    }

    let dy = y + 22;

    cont.add(scene.add.text(detX + 20, dy, recipe.name, {
      fontFamily: FONT_DISPLAY, fontSize: '30px', color: S.gold,
    }));
    dy += 38;

    const outputDef = ITEM_DEFS[recipe.outputItemId];
    cont.add(scene.add.text(detX + 20, dy, `${outputDef?.category ?? 'Item'}  •  yields ${recipe.outputQty}`, {
      fontFamily: FONT_BODY, fontSize: '15px', color: '#c8a030',
    }));
    dy += 22;

    const stCol = this.stationColor(recipe.station);
    const stG   = scene.add.graphics();
    stG.fillStyle(stCol, 0.13);
    stG.fillRect(detX + 20, dy, 170, 28);
    stG.lineStyle(1, stCol, 0.5);
    stG.strokeRect(detX + 20, dy, 170, 28);
    cont.add(stG);
    cont.add(scene.add.text(detX + 105, dy + 14, recipe.station, {
      fontFamily: FONT_DISPLAY, fontSize: '13px', color: ihex(stCol),
    }).setOrigin(0.5));
    dy += 40;

    const descT = scene.add.text(detX + 20, dy, recipe.desc, {
      fontFamily: FONT_BODY, fontSize: '15px', color: S.cream,
      wordWrap: { width: detW - 40 },
    });
    cont.add(descT);
    dy += descT.height + 16;

    const ddg = scene.add.graphics();
    Panel.divider(ddg, detX + 16, dy, detX + detW - 16, 0.4);
    cont.add(ddg);
    dy += 16;

    cont.add(scene.add.text(detX + 20, dy, 'Required Materials', {
      fontFamily: FONT_DISPLAY, fontSize: '18px', color: S.goldDim,
    }));
    dy += 30;

    // Derive owned counts from inventory — not from recipe data
    recipe.ingredients.forEach((ing, i) => {
      const def   = ITEM_DEFS[ing.itemId];
      const owned = playerInventory.getQuantity(ing.itemId);
      IngredientCard.draw(scene, cont, detX + 20 + i * 100, dy, {
        name:   def?.name   ?? ing.itemId,
        qty:    ing.quantity,
        have:   owned,
        color:  def?.color  ?? 0x888888,
        letter: def?.letter ?? '?',
        icon:   def ? iconFor(def) : 'rune',
      });
    });
    dy += 126;

    Panel.divider(ddg, detX + 16, dy, detX + detW - 16, 0.4);
    dy += 20;

    const canCraft = playerInventory.canCraft(recipe);
    Button.draw(scene, cont, {
      label: 'Craft', x: detX + 20, y: dy, w: 160, h: 52,
      enabled: canCraft,
      onClick: () => {
        const result = playerInventory.craftRecipe(recipe.ingredients, recipe.outputItemId, recipe.outputQty);
        if (result.ok) {
          this.scene.events.emit('inventoryChanged');
          this.refresh();
        }
      },
    });
  }

  // ── Selection ───────────────────────────────────────────────────────────────

  selectStation(station: Station): void {
    if (station === this.activeStation) return;
    this.activeStation  = station;
    this.selectedRecipe = 0;
    this.stationTabs?.setActive(station);
    this.populateRecipeList();
    this.populateRecipeDetail();
  }

  selectRecipe(idx: number): void {
    if (idx === this.selectedRecipe) return;
    this.recipeRows[this.selectedRecipe]?.setSelected(false);
    this.selectedRecipe = idx;
    this.recipeRows[idx]?.setSelected(true);
    this.populateRecipeDetail();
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
