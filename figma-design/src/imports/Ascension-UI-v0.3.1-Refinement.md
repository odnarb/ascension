# Ascension UI v0.3.1 Refinement Pass

## Objective

v0.3 is the first version that successfully moved Ascension away from a monolithic Phaser UI prototype and toward a reusable production architecture.

The next pass should be intentionally small.

Do **not** add Repair, Trader, more artwork, more effects, or more content yet.

The purpose of v0.3.1 is to:

> **stabilize navigation, normalize UI state and item ownership, remove duplicate sources of truth, and clean up the remaining shared architecture before v0.4 begins.**

This is a refinement pass, not a feature pass.

---

# Current Status

v0.3 successfully improved the architecture in several important ways.

## Keep These Improvements

- `UIScene.ts` is substantially smaller.
- Character and Crafting are separated into screen modules.
- Repair and Trader have structural placeholders.
- reusable UI components now exist.
- item and recipe data have moved out of `UIScene`.
- ordinary item and recipe selection no longer depends on `scene.restart()`.
- the Character / Inventory layout is moving in the right direction.
- required equipment slots are present.
- crafting stations are represented.
- several Ascension item values and recipes were corrected.

Do not undo this work.

The goal of v0.3.1 is to make this foundation safer before more systems depend on it.

---

# 1. Fix Initial Screen Visibility

There is a likely initialization bug in the current screen setup.

All screen containers appear to be created visible.

The current active tab is initialized as:

```ts
private activeTab = 'inventory';
```

and then initialization calls:

```ts
this.showScreen('inventory');
```

but `showScreen()` contains behavior equivalent to:

```ts
if (key === this.activeTab) return;
```

That means the first `showScreen('inventory')` call may return immediately without hiding the other screen containers.

This can result in:

- Crafting still visible
- Repair placeholder still visible
- Trader placeholder still visible
- whichever screen was created last potentially appearing above Inventory

## Required Fix

Do not begin with a screen already considered active.

Prefer:

```ts
private activeTab: ScreenKey | null = null;
```

Then:

1. create all screens
2. hide all screen containers
3. build navigation
4. call `showScreen('inventory')`
5. let `showScreen()` explicitly reveal Inventory and update navigation

The screen state should have one authoritative initialization path.

---

# 2. Fix Tab Navigation

The initial Inventory tab appears to have special behavior because it starts as active before navigation handlers are fully established.

All enabled tabs should always receive click handlers.

Do not conditionally attach click handlers only to tabs that happen to be inactive when the navigation is first built.

## Required Behavior

Every enabled top-level tab should be clickable whenever navigation permits it.

Example:

```ts
tab.on('pointerup', () => {
  this.showScreen(tab.key);
});
```

Then visual state should be derived separately.

Do not use click-handler existence as active-state logic.

---

# 3. Centralize Navigation Visual State

Hover and pointer-out behavior should not accidentally erase the selected state of the active tab.

For example:

- Inventory selected
- cursor enters another tab
- cursor leaves
- active visual state should remain on Inventory

Create a single navigation refresh method.

Example concept:

```ts
private refreshNavigation(): void {
  for (const tab of this.navTabs) {
    tab.setSelected(tab.key === this.activeTab);
  }
}
```

Hover may temporarily alter appearance, but pointer-out should return to either:

- selected state
- default state

depending on actual navigation state.

Do not let hover handlers become another source of truth.

---

# 4. Use One Screen-State Source of Truth

The active screen should exist in one authoritative state location.

Avoid having:

- navigation assume one screen is active
- screen containers assume another
- initialization implicitly assume Inventory
- hover styling track its own state

Use:

```ts
activeScreen
```

or equivalent.

All of the following should derive from it:

- visible screen
- selected top navigation
- keyboard navigation target
- controller navigation target
- focus restoration

---

# 5. Inventory Must Be the Source of Truth for Owned Quantities

Recipe definitions currently contain values similar to:

```ts
{
  name: 'Iron Ingot',
  qty: 2,
  have: 5
}
```

`have` does **not** belong in recipe definition data.

That duplicates inventory state.

A recipe should only define what it requires.

Example:

```ts
{
  itemId: 'iron-ingot',
  quantity: 2
}
```

The current owned count should be calculated from the player's inventory.

Example:

```ts
const owned = inventory.getQuantity('iron-ingot');
```

Then the UI displays:

```text
Iron Ingots
5 / 2
```

The `5` comes from inventory.

The `2` comes from the recipe.

---

# 6. Remove All `have` Fields From Recipe Data

Recipe data should never need updating when the player:

- crafts an item
- sells a material
- drops a material
- transfers materials to storage
- consumes a material
- receives materials

If recipe data contains player-owned quantities, those values will become stale.

## Required Recipe Shape

Prefer something conceptually similar to:

```ts
interface RecipeIngredient {
  itemId: ItemId;
  quantity: number;
}
```

Not:

```ts
interface RecipeIngredient {
  name: string;
  quantity: number;
  have: number;
}
```

---

# 7. Equipment Must Reference Actual Inventory Item Identity

The current equipment representation should not contain disconnected duplicate item objects.

Ascension equipment has:

- identity
- quality
- condition
- slot assignment

Those properties need to remain attached to the same item instance.

A stronger model is:

```ts
interface InventoryEquipment {
  uid: string;
  itemId: ItemId;
  quality: EquipmentQuality;
  condition: number;
}
```

Then equipment assignment references the item's UID.

Example:

```ts
equipment = {
  head: 'item-014',
  chest: 'item-018',
  hands: 'item-021',
  rightHand: 'item-001',
  leftHand: 'item-006'
};
```

This means:

> the equipped axe is the same axe that exists in inventory.

Do not create a second "equipped axe" object.

---

# 8. Equipped Gear Remains Part of Inventory

Ascension's current equipment model requires equipped gear to:

- remain owned
- remain identifiable
- contribute to carried weight once
- retain condition
- retain quality

Equipping something should change:

```text
slot assignment
```

not remove it from the player's item ownership model.

This becomes especially important for:

- Repair
- Improve
- Trader
- condition damage
- broken equipment
- save persistence
- item comparison

v0.3.1 should establish this correctly before v0.4 builds maintenance on top of it.

---

# 9. Prevent Double-Counting Equipped Weight

Carry weight should count every owned carried item exactly once.

Do not:

- count the inventory item
- then count its equipped copy again

Do not:

- exclude equipment because it is equipped

Correct model:

```text
carried inventory = all carried possessions

equipment = references into carried inventory
```

Then carry weight can simply sum the carried items.

---

# 10. Materials Should Stack

The current mock inventory still contains duplicate material stacks such as multiple Stone or Timber entries.

Materials should stack by item type.

For example, instead of:

```text
Stone × 4
Stone × 9
```

represent:

```text
Stone × 13
```

Likewise:

```text
Timber × 5
Timber × 8
```

becomes:

```text
Timber × 13
```

Equipment is different because equipment has unique identity, quality, and condition.

---

# 11. Distinguish Stackable Items From Unique Equipment

The data model should explicitly support both.

## Stackable

Examples:

- Timber
- Stone
- Herbs
- Ore
- Ingots
- Leather Sheets
- Leather Strips
- food
- potions

Suggested shape:

```ts
{
  itemId: 'iron-ingot',
  quantity: 5
}
```

## Unique Equipment

Example:

```ts
{
  uid: 'item-001',
  itemId: 'iron-axe',
  quality: 'Fine',
  condition: 87
}
```

Do not force these into the same simplistic representation if doing so loses equipment identity.

---

# 12. Equipment Groups Must Preserve Individual Identity

The UI may group similar equipment for browsing.

For example:

```text
Iron Axe (Fine) ×2
```

But the underlying items must remain identifiable individually if condition differs.

Example:

```text
Iron Axe
Fine
Condition 87%

Iron Axe
Fine
Condition 41%
```

These are two separate equipment instances.

This matters later for:

- equipping
- repairing
- improving
- selling
- breaking
- preserving heirlooms

---

# 13. Correct Remaining Canonical Item Data

Now that item data lives in a dedicated file, it should be aligned with the current Ascension catalog rather than continuing to contain prototype approximations.

Correct the following known mismatches.

## Leather Strips

Use:

```text
Weight: 0.2 lb
Base Value: 2
```

## Leather Sheets

Use:

```text
Weight: 1 lb
Base Value: 6
```

## Hide

Use:

```text
Weight: 2 lb
Base Value: 5
```

## Herbal Healing Potion

Use:

```text
Weight: 0.5 lb
Base Value: 12
Restores up to 35 HP
```

## Herbal Mana Potion

Use:

```text
Weight: 0.5 lb
Base Value: 14
Restores up to 35 Mana
```

Maintain already-corrected values such as:

## Timber

```text
2 lb
```

## Stone

```text
2 lb
```

## Iron Ingot

```text
1 lb
```

## Iron Axe

```text
2.5 lb
Damage 28
Base Value 58
```

---

# 14. Use Canonical Item Names

Prefer the names established in the current Ascension catalog.

Examples:

```text
Herbs
```

not:

```text
Healing Herb
```

Use:

```text
Leather Helmet
Leather Armor
Leather Gloves
Leather Leggings
Leather Boots
```

rather than silently replacing them with invented names such as:

```text
Leather Hood
Leather Vest
Traveler Pants
Hide Boots
```

unless those items are intentionally being proposed as new content.

---

# 15. Remove or Clearly Mark Non-Canonical Prototype Items

The current prototype still contains content that does not correspond cleanly to the current Ascension item catalog.

Examples may include:

- Gold Ring
- Venison
- Amber Amulet
- Leather Hood
- Leather Vest
- Traveler Pants
- Hide Boots
- other prototype-only items

For v0.3.1, choose one of two options.

## Preferred

Remove them and use existing Ascension catalog items.

## Acceptable

Keep them temporarily but explicitly mark them in data/comments as:

```text
Concept / Placeholder
```

Do not present prototype inventions as canonical game data.

---

# 16. Do Not Invent Quality for Materials

Continue enforcing the rule:

> Equipment quality applies to equipment, not generic materials.

Do not store:

```ts
quality: 'Basic'
```

on:

- Timber
- Stone
- ore
- ingots
- Herbs
- Leather Sheets
- Leather Strips
- food

Quality belongs on equipment instances.

---

# 17. Extract `QuickSlot`

Quick-slot drawing and behavior should become a reusable component before more screens depend on it.

Create something conceptually similar to:

```text
QuickSlot
```

It should support:

- slot number
- assigned item / ability
- item icon
- quantity
- selected state
- disabled state
- future cooldown overlay

Do not leave Quick Slot rendering embedded inside one screen.

---

# 18. Extract `ConditionBar`

Repair / Improve will depend heavily on condition.

Create a reusable:

```text
ConditionBar
```

before v0.4.

It should support:

- 0–100 condition
- normal state
- damaged state
- broken state
- percentage text
- disabled / hidden label variants where appropriate

Do not bake maintenance-specific logic into the bar itself.

It should simply display condition state.

---

# 19. Extract `WeightBar`

Carry weight appears in Character / Inventory and may also matter during Trader interactions.

Create a reusable:

```text
WeightBar
```

It should support:

- current weight
- capacity
- normal state
- overloaded state
- display in pounds

Example:

```text
42.6 / 100 lb
```

---

# 20. Extract `Tabs`

There are now multiple tab systems:

- top navigation
- inventory category tabs
- crafting station tabs
- future Trader Buy/Sell
- future maintenance tabs if needed

Do not independently implement each one.

Create a reusable:

```text
Tabs
```

or:

```text
TabBar
```

component supporting:

- options
- selected key
- disabled state
- hover
- selected
- click callback

This will also help eliminate the current navigation-state issue.

---

# 21. Consider Extracting `ItemListRow`

Repair and Trader will both need repeated item rows.

If practical during v0.3.1, create:

```text
ItemListRow
```

Support:

- icon
- name
- secondary label
- quantity
- value
- selected state
- disabled state

Do not over-engineer this component yet.

It only needs to establish shared row behavior.

---

# 22. Keep Repair and Trader as Placeholders

Do not implement their gameplay in this pass.

RepairScreen and TraderScreen may remain structural placeholders.

They should compile and follow the common Screen interface, but no new game logic should be added yet.

The point of v0.3.1 is to make sure v0.4 and v0.5 can build on stable state.

---

# 23. Do Not Begin the Production Art Pass Yet

Continue using temporary artwork where necessary.

Do not spend this pass implementing:

- final adventurer portrait
- final merchant portraits
- 9-slice textures
- item icon atlas
- production button textures
- ornamental UI frames

Those belong later.

Architecture and data correctness still take priority.

---

# 24. Do Not Spend This Pass on Typography Polish

Small typography still exists.

That is known.

Do not let typography polishing distract from:

- navigation bugs
- ownership model
- recipe quantities
- equipment identity
- shared state

Typography can be corrected during the production visual pass.

---

# 25. Do Not Change Phaser Version

The prototype package still needs eventual integration with the actual Ascension repository.

Do not upgrade, downgrade, or otherwise change Phaser during v0.3.1.

Engine compatibility should be handled when integrating the UI framework into the real project.

---

# Suggested Data Architecture

The exact implementation can follow repository conventions, but the conceptual ownership should be similar to this.

## Item Definitions

Static information:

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

---

# Stackable Inventory Entry

Player-owned quantity:

```ts
interface StackEntry {
  itemId: ItemId;
  quantity: number;
}
```

---

# Equipment Instance

Player-owned unique equipment:

```ts
interface EquipmentInstance {
  uid: string;
  itemId: ItemId;
  quality: EquipmentQuality;
  condition: number;
}
```

---

# Equipment Assignments

References to existing equipment identities:

```ts
interface EquipmentAssignments {
  head?: string;
  chest?: string;
  hands?: string;
  legs?: string;
  feet?: string;
  rightHand?: string;
  leftHand?: string;
  necklace?: string;
  ring1?: string;
  ring2?: string;
}
```

Values are equipment UIDs.

---

# Recipe Definition

Static requirements:

```ts
interface RecipeDefinition {
  id: string;
  name: string;
  station: CraftingStation;
  output: {
    itemId: ItemId;
    quantity: number;
  };
  ingredients: Array<{
    itemId: ItemId;
    quantity: number;
  }>;
}
```

Do not include player-owned counts.

---

# Derived Recipe View State

The UI may calculate:

```ts
{
  itemId: 'iron-ingot',
  required: 2,
  owned: 5,
  sufficient: true
}
```

But this is derived view data.

It is not stored in the recipe definition.

---

# Suggested Screen Lifecycle

All screens should follow a predictable contract.

For example:

```ts
interface UIScreen {
  show(): void;
  hide(): void;
  refresh(): void;
  destroy(): void;
}
```

Optional:

```ts
onResize(layout: UILayout): void;
```

The exact interface may differ, but the goal is consistency.

---

# Suggested Navigation Flow

Initialization should conceptually behave like:

```ts
create() {
  this.buildScreens();
  this.hideAllScreens();
  this.buildNavigation();

  this.activeScreen = null;
  this.showScreen('inventory');
}
```

Then:

```ts
showScreen(key) {
  if (this.activeScreen === key) return;

  this.hideAllScreens();

  this.screens[key].show();
  this.activeScreen = key;

  this.refreshNavigation();
}
```

All enabled tabs should always have click handlers.

---

# v0.3.1 Required Work

Complete the following before v0.4.

## Navigation

- Fix initial multi-screen visibility.
- Ensure Inventory displays correctly on startup.
- Ensure all enabled tabs remain clickable.
- Ensure the user can navigate away from and back to Inventory.
- Prevent hover states from erasing selected-state visuals.
- Use one authoritative active-screen value.

## Inventory State

- Make inventory the source of truth for owned quantities.
- Remove `have` from recipes.
- Derive recipe owned counts from inventory.
- Consolidate duplicate material stacks.

## Equipment State

- Give equipment unique identity.
- Make equipment slots reference owned item UIDs.
- Keep equipped gear in the carried inventory model.
- Ensure equipped gear contributes to carry weight exactly once.

## Data

- Correct remaining canonical weights and values.
- Correct item names.
- Remove equipment quality from materials.
- remove or explicitly label non-canonical placeholders.

## Components

Extract at minimum:

```text
QuickSlot
ConditionBar
WeightBar
Tabs
```

If practical:

```text
ItemListRow
```

## Screens

Keep:

```text
CharacterScreen
CraftingScreen
```

Keep structural placeholders:

```text
RepairScreen
TraderScreen
```

Do not implement Repair or Trader gameplay yet.

---

# v0.3.1 Acceptance Criteria

v0.3.1 is complete when all of the following are true.

## Navigation

- Startup displays only Inventory / Character.
- Crafting is hidden on startup.
- Repair is hidden on startup.
- Trader is hidden on startup.
- Inventory tab is visibly selected on startup.
- Clicking Crafting opens Crafting.
- Clicking Inventory after visiting Crafting returns to Inventory.
- selected-tab styling remains correct after hover and pointer-out.

## Selection

- Item selection does not restart the Phaser scene.
- Recipe selection does not restart the Phaser scene.
- Station changes do not restart the Phaser scene.

## Inventory

- Stackable materials are consolidated.
- Recipes contain requirements only.
- owned ingredient values are derived from inventory.
- changing inventory automatically changes displayed recipe availability.

## Equipment

- every equipment instance has unique identity.
- equipped slots reference actual owned items.
- equipping does not create duplicate items.
- unequipping does not create duplicate items.
- equipped gear contributes to carry weight once.
- condition and quality remain attached to the item instance.

## Data

- Leather Strips are 0.2 lb.
- Leather Sheets are 1 lb.
- Hide is 2 lb.
- Herbal Healing Potion is 0.5 lb and restores up to 35 HP.
- Herbal Mana Potion is 0.5 lb and restores up to 35 Mana.
- canonical Ascension names are preferred.
- materials do not contain equipment quality.

## Architecture

Reusable components exist for at least:

```text
QuickSlot
ConditionBar
WeightBar
Tabs
```

and the UI still compiles and behaves correctly after extraction.

---

# Do Not Add During v0.3.1

Do not add:

- Repair gameplay
- Improve gameplay
- Trader gameplay
- new merchants
- new recipes beyond established Ascension data
- new item categories
- new potion systems
- enchanting
- alchemy crafting
- production character artwork
- merchant artwork
- item icon atlases
- 9-slice textures
- particle effects
- new UI themes
- additional top-level screens
- Phaser upgrades

Stay focused.

---

# After v0.3.1

Once this cleanup passes:

## v0.4

Implement Equipment Maintenance:

- Repair
- Improve
- Workbench
- Grindstone
- Condition
- Broken state
- Fully Repaired state
- quality advancement

Also implement processing behavior for:

- Tanning Rack
- Smelter

These systems can then safely use the normalized inventory/equipment model.

---

# v0.5

Implement Trader:

- Toren
- Eira
- Sigrid
- Borin
- Buy
- Sell
- quantity selection
- exact transaction totals
- equipment identity
- stable list state
- player gold
- merchant stock

Because equipment now has unique identity, Trader can safely sell one actual equipment piece rather than an abstract duplicate.

---

# v0.6

Production visual pass:

- actual Ascension adventurer artwork
- merchant portraits
- item artwork
- Ascension icon family
- slot artwork
- buttons
- 9-slice panels
- typography correction
- UI scale
- responsive layout manager
- final hover / focus states

---

# Final Direction

v0.3 was a successful architectural turn.

Do not discard it.

The purpose of v0.3.1 is simply to remove the remaining structural traps before more gameplay systems are layered on top.

The key principle is:

> **one source of truth for player state**

Recipes define requirements.

Inventory defines what the player owns.

Equipment defines where owned equipment is assigned.

The UI displays those systems.

It should not duplicate them.

Once that is true, Ascension will have a much stronger foundation for Repair, Improvement, Trading, save persistence, and eventually the full production visual system.
