# Ascension UI v0.4 Review and Recommended Next Step

## Overall Assessment

This is a strong pass.

The current build successfully implements most of the v0.3.1 architecture/refinement work and is now much closer to a production-capable UI foundation.

The biggest improvement is that the UI is no longer primarily one giant scene file.

The architecture is now good enough to build real gameplay systems on top of it, with a few small corrections first.

---

# What Improved

## 1. `UIScene.ts` Is Now an Orchestrator

`UIScene.ts` is down to roughly 182 lines.

That is a major improvement.

It is now functioning primarily as a coordinator rather than containing the entire UI implementation.

Keep this direction.

---

# 2. Screen Initialization Is Fixed

The initialization flow now correctly supports:

- creating screens
- hiding screens
- starting with no active screen
- explicitly opening Inventory

This resolves the previous problem where multiple screen containers could remain visible at startup.

---

# 3. Navigation State Is Much Better

The top navigation now has a reusable tab system.

The active tab and hover state are handled much more cleanly.

Enabled tabs can receive click handlers consistently rather than depending on whether they happened to be active during initial construction.

This is the correct architectural direction.

---

# 4. `scene.restart()` Is Gone From Normal UI Interaction

The current implementation no longer relies on scene restarts for ordinary interaction.

This is an important improvement.

Item selection, recipe selection, and screen navigation should continue using local UI state and component refreshes rather than rebuilding the Phaser scene.

---

# 5. Inventory Ownership Is Normalized

The current architecture now distinguishes between:

- stackable inventory entries
- unique equipment instances

This is the correct basis for Ascension.

Equipment now has persistent identity rather than being represented only as generic duplicate objects.

That will be important for:

- condition
- quality
- repair
- improvement
- trading
- equipping
- save persistence

---

# 6. Equipment Assignments Reference Item UIDs

Equipment slots now reference actual owned equipment identities.

This is much better than creating a separate duplicate "equipped item" object.

The equipped axe can now be the same actual item instance owned by the player.

Keep this model.

---

# 7. Equipped Gear Contributes to Carry Weight Once

The inventory structure now supports the correct model:

> carried inventory contains owned items  
> equipment slots reference those owned items

This avoids double-counting equipped items while still keeping equipped gear part of carried weight.

That matches the intended Ascension behavior.

---

# 8. Stackable Materials Are Consolidated

Materials are now represented as stackable inventory entries rather than repeated duplicate rows.

This is the correct direction.

For example:

```text
Stone × 13
```

is preferable to:

```text
Stone × 4
Stone × 9
```

---

# 9. Recipe Ownership Is Derived From Inventory

Recipe definitions no longer need to store hardcoded player-owned values like:

```ts
have: 5
```

The UI can now derive current ingredient counts from the player's actual inventory.

This removes a major duplicate source of truth.

Keep this rule:

> recipes define requirements  
> inventory defines ownership

---

# 10. Shared Components Have Been Added

The project now contains reusable components such as:

- QuickSlot
- ConditionBar
- WeightBar
- Tabs / TabBar
- ItemListRow

This is exactly the kind of extraction that was needed before Repair and Trader are implemented.

---

# 11. Tanning and Smelting Recipes Exist

The current data now includes the correct processing structure for:

## Tanning

```text
1 Hide
→ 1 Leather Sheet
```

```text
1 Hide
→ 4 Leather Strips
```

```text
1 Leather Sheet
→ 4 Leather Strips
```

## Smelting

```text
2 Copper Ore
→ 1 Copper Ingot
```

```text
2 Tin Ore
→ 1 Tin Ingot
```

```text
3 Copper Ingots + 1 Tin Ingot
→ 4 Bronze Ingots
```

```text
2 Iron Ore
→ 1 Iron Ingot
```

That prepares Crafting for the next gameplay pass.

---

# 12. Placeholder Content Is Better Identified

Prototype-only content is now more clearly marked as placeholder rather than silently being treated as canonical Ascension data.

That is an improvement.

Continue separating:

- canonical Ascension content
- temporary UI placeholder content
- future design concepts

---

# Remaining Corrections Before Repair / Improve

There are four important cleanup areas remaining.

---

# 1. Make `items.ts` Truly Canonical

The item data is much better structured now, but several values still do not match the current Ascension catalog.

Correct these before Repair, Improve, Trader, and item comparison start depending on them.

## Stone

Current prototype:

```text
Base Value: 1
```

Ascension:

```text
Base Value: 2
Weight: 2 lb
```

---

## Timber

Current prototype:

```text
Base Value: 3
```

Ascension:

```text
Base Value: 2
Weight: 2 lb
```

---

## Iron Ingot

Current prototype:

```text
Base Value: 8
```

Ascension:

```text
Base Value: 10
Weight: 1 lb
```

---

## Leather Helmet

Use:

```text
Weight: 1.5 lb
Base Value: 21
Armor: 4
```

---

## Leather Armor

Use:

```text
Weight: 5 lb
Base Value: 42
Armor: 10
```

---

## Leather Gloves

Use:

```text
Weight: 1 lb
Base Value: 18
Armor: 3
```

---

## Leather Leggings

Use:

```text
Weight: 3 lb
Base Value: 30
Armor: 6
```

---

## Leather Boots

Use:

```text
Weight: 2 lb
Base Value: 24
Armor: 4
```

---

# 2. Add Armor to `ItemDefinition`

The current item definition model needs to support armor values directly.

Add something conceptually like:

```ts
interface ItemDefinition {
  id: ItemId;
  name: string;
  category: ItemCategory;
  weight: number;
  baseValue: number;
  damage?: number;
  armor?: number;
  primarySlot?: EquipmentSlot;
  stackable: boolean;
}
```

Armor should not be inferred from UI labels.

It belongs in canonical item data.

This will be required for:

- character defense
- item comparison
- Repair
- Improve
- Trader
- combat integration

---

# 3. Add Missing Canonical Item Definitions Used by Recipes

Several recipes reference output or ingredient item IDs that do not yet exist in the item definition table.

Examples include:

```text
stone-axe
copper-ingot
tin-ingot
bronze-ingot
```

If a recipe references:

```ts
ITEM_DEFS[recipe.outputItemId]
```

that definition must exist.

Do not depend on UI fallbacks like:

```text
?
```

for canonical items.

Add all canonical item definitions required by active recipes.

---

# 4. Add a Small Inventory / Equipment Model API

The underlying data is now normalized, but screens still should not directly mutate exported arrays.

Before implementing real gameplay actions, introduce a small model/service layer.

Do not over-engineer this.

A simple class or module is sufficient.

Example conceptual API:

```ts
getStackQuantity(itemId)
addStack(itemId, quantity)
consumeStack(itemId, quantity)

getEquipment(uid)
addEquipment(itemId, quality, condition)
removeEquipment(uid)

equip(slot, uid)
unequip(slot)

setCondition(uid, condition)
repairEquipment(uid)
improveEquipment(uid)

getCarryWeight()
```

The exact method names may differ.

The important rule is:

> Screens call game-model operations.  
> Screens do not directly mutate raw arrays.

---

# Recommended Model Responsibility

A future structure could look approximately like:

```text
src/data/
  items.ts
  recipes.ts

src/model/
  PlayerInventory.ts
```

or equivalent repository naming.

The model owns:

- player inventory
- item quantities
- equipment identities
- equipment assignments
- condition
- quality
- carry weight
- inventory mutations

The UI reads and displays model state.

---

# 5. Add `refresh()` to the Common Screen Contract

Some screens already contain refresh behavior.

The root screen interface should include it.

Instead of:

```ts
interface Screen {
  show(): void;
  hide(): void;
}
```

prefer:

```ts
interface Screen {
  show(): void;
  hide(): void;
  refresh(): void;
}
```

Then opening a screen can update it from current model state.

For example:

```ts
private showScreen(key: ScreenKey): void {
  if (key === this.activeScreen) return;

  if (this.activeScreen) {
    this.screens[this.activeScreen]?.hide();
  }

  this.activeScreen = key;

  const screen = this.screens[key];

  screen?.refresh();
  screen?.show();

  this.navTabs?.setActive(key);
}
```

This will become important once Crafting, Repair, and Trader begin changing inventory state.

---

# 6. Eventually Prefer Events for Live Updates

For now, refresh-on-entry is sufficient.

Later, the inventory model may emit events such as:

```text
inventoryChanged
equipmentChanged
conditionChanged
goldChanged
```

Screens could subscribe to those changes.

Do not build a large reactive framework yet.

This is only a future direction.

---

# 7. Bread Is Not Currently Canonical

The current item data contains Bread.

The current Ascension catalog instead establishes items such as:

- Grain
- Berries
- Raw Meat

If Bread is intended as future content, mark it:

```text
Concept / Placeholder
```

Otherwise replace it with an existing canonical item.

Do not let UI prototypes silently redefine the item catalog.

---

# 8. Keep Placeholder Items Explicit

Items such as:

```text
Amber Amulet
Venison
```

may remain temporarily if clearly marked as placeholders.

Likewise, any prototype equipment that does not correspond to the canonical catalog should either:

1. be removed, or
2. be explicitly identified as prototype content

Do not treat temporary UI content as final balance data.

---

# 9. Remove Dead Code

Remove unused values such as the current:

```ts
const pinned = ...
```

or any equivalent dead prototype code.

Keep the refactored files clean before the next feature pass begins.

---

# 10. Disable Repair and Trader Navigation Until Functional

Repair and Trader currently appear as available navigation even though the screens are still placeholders.

Do not make unfinished features appear complete.

Until they work:

```text
Repair
Trader
```

should either:

- remain disabled, or
- be clearly marked as development placeholders

Preferred:

> keep them disabled until their implementation milestone is complete.

---

# Naming / Versioning Clarification

The uploaded ZIP is named:

> v0.4

However, functionally this build corresponds much more closely to the requested:

> **v0.3.1 architecture stabilization pass**

The current source itself still treats Repair as a future v0.4 feature.

That is fine.

Recommended internal milestone naming:

## Current Build

> **Ascension UI v0.3.1 — Architecture Stabilized**

## Next Build

> **Ascension UI v0.4 — Equipment Maintenance & Processing**

---

# v0.3.1 Final Cleanup Task

Before beginning the real v0.4 feature milestone, complete only the following.

## Canonical Data

- correct remaining item weights
- correct remaining base values
- add armor values
- add missing canonical item definitions
- keep prototype-only items explicitly marked

## Inventory Model

Create a small shared inventory/equipment model API.

Screens should no longer directly mutate raw item arrays.

## Screen Lifecycle

Add:

```ts
refresh()
```

to the common screen contract.

Refresh the destination screen before showing it.

## Navigation

Disable Repair and Trader until their gameplay is implemented.

## Cleanup

Remove unused prototype code.

---

# Acceptance Criteria Before v0.4

The foundation is ready for Repair / Improve when all of the following are true.

## Data

- Stone is 2 lb and value 2.
- Timber is 2 lb and value 2.
- Iron Ingot is 1 lb and value 10.
- Leather Helmet is 1.5 lb, value 21, armor 4.
- Leather Armor is 5 lb, value 42, armor 10.
- Leather Gloves are 1 lb, value 18, armor 3.
- Leather Leggings are 3 lb, value 30, armor 6.
- Leather Boots are 2 lb, value 24, armor 4.
- all active recipe outputs exist in `ITEM_DEFS`.
- materials do not use equipment quality.

## State

- stack quantities are owned by the inventory model.
- equipment instances have persistent UIDs.
- slot assignments reference equipment UIDs.
- carry weight is derived from owned inventory.
- screens do not directly edit raw arrays.

## Screens

- every screen implements `show()`.
- every screen implements `hide()`.
- every screen implements `refresh()`.
- Inventory refreshes from current model data.
- Crafting refreshes from current model data.
- Repair remains disabled until implemented.
- Trader remains disabled until implemented.

---

# Real v0.4 Scope

Once the cleanup above is complete, implement:

> **Equipment Maintenance & Processing**

This should include the systems below.

---

# Repair

Repair should:

- operate on an actual equipment UID
- preserve the same item identity
- restore condition to 100
- consume the appropriate maintenance material
- reject repair when already fully repaired

Display:

```text
Current Condition
Required Material
Repair Cost
```

Action:

```text
[ REPAIR ]
```

At 100%:

```text
Fully Repaired
```

and disable the button.

---

# Broken Equipment

At:

```text
Condition: 0%
```

show:

> **BROKEN**

Broken equipment should remain:

- owned
- equipped if it was already equipped
- identifiable
- repairable
- included in carry weight

Do not automatically delete or unequip it.

---

# Improvement

Improvement should:

- operate on an actual equipment UID
- restore condition
- advance quality one tier
- consume the appropriate maintenance material
- respect the documented improvement requirements

Quality progression:

```text
Basic
→ Fine
→ Superior
→ Exquisite
→ Masterwork
→ Epic
→ Legendary
```

Display:

```text
Current Quality
Next Quality
Required Materials
Requirements
```

Action:

```text
[ IMPROVE ]
```

Do not invent a new XP threshold table where the current Ascension documentation remains ambiguous.

---

# Workbench

Workbench should support:

- armor repair
- armor improvement

---

# Grindstone

Grindstone should support:

- weapon repair
- tool repair
- weapon improvement
- tool improvement

---

# Tanning Rack

Make the existing processing recipes functional.

Player action should:

1. validate ingredients
2. consume input
3. produce output
4. refresh current inventory
5. refresh recipe availability

Use:

```text
1 Hide
→ 1 Leather Sheet
```

```text
1 Hide
→ 4 Leather Strips
```

```text
1 Leather Sheet
→ 4 Leather Strips
```

---

# Smelter

Make the existing smelting recipes functional.

Use:

```text
2 Copper Ore
→ 1 Copper Ingot
```

```text
2 Tin Ore
→ 1 Tin Ingot
```

```text
3 Copper Ingots + 1 Tin Ingot
→ 4 Bronze Ingots
```

```text
2 Iron Ore
→ 1 Iron Ingot
```

Crafting / processing actions should update inventory through the shared model API.

Do not directly modify UI arrays.

---

# Do Not Add During v0.4

Do not add:

- Trader
- merchant stock
- Buy / Sell
- alchemy crafting
- enchanting
- new material tiers
- fuel simulation
- processing timers
- batch crafting unless specifically required
- final character artwork
- merchant portraits
- icon atlas
- final 9-slice graphics
- Phaser engine changes

Keep v0.4 focused on:

> equipment maintenance and functional processing

---

# After v0.4

## v0.5

Implement Trader:

- Toren
- Eira
- Sigrid
- Borin
- Buy
- Sell
- quantity transactions
- exact totals
- equipment condition / quality valuation
- stable scroll/focus
- player gold
- merchant stock

---

# v0.6

Production visual pass:

- actual Ascension adventurer art
- merchant portraits
- item iconography
- Ascension icon family
- production slot frames
- production buttons
- 9-slice panels
- typography cleanup
- responsive layout manager
- hover states
- selected states
- focus states

---

# Final Assessment

The v0.3 architecture refactor succeeded.

This is no longer the generic monolithic prototype from the early iterations.

The remaining architecture work is small.

The most important thing now is to avoid introducing bad state ownership when real gameplay actions begin.

The governing principle should remain:

> **Definitions describe the world.**

> **The player model describes what the player owns.**

> **Equipment assignments reference owned items.**

> **Recipes define requirements.**

> **The UI displays and invokes those systems.**

Once the remaining data and model cleanup is complete, Ascension is ready to move into its first real equipment-maintenance gameplay pass.
