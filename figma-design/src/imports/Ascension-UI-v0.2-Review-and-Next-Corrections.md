# Ascension UI v0.2 Review and Next Corrections

## Overall Assessment

v0.2 is meaningfully better than v0.1.

The Character / Inventory composition is moving in the correct direction, and several specific layout corrections were implemented.

However, the deeper issue remains:

> **v0.2 is still fundamentally the same monolithic Phaser prototype.**

The visual layout improved, but the requested production architecture was not implemented.

The most important finding from comparing v0.1 and v0.2 is:

> **The only implementation file changed was `src/game/scenes/UIScene.ts`.**

There were no new:

- reusable UI component files
- screen classes
- UI asset systems
- icon assets
- 9-slice panel assets
- dedicated data modules
- layout-management modules

So the next step should not be another broad visual polish pass.

The next step should be a focused architecture refactor.

---

# What v0.2 Improved

## 1. Character / Inventory Proportions Are Better

The Character screen now allocates approximately:

- 37% Character
- 42% Inventory
- 21% Item Details

This is much closer to the intended layout.

The Character section now feels more important instead of being a narrow sidebar.

Keep this general proportion.

---

# 2. Equipment Slots Are Larger

Equipment slots now scale to approximately:

> 52–68 px

This is much better than the tiny v0.1 slots.

The final target can still lean toward:

> 64–72 px at 1920×1080

but the direction is improved.

---

# 3. Required Equipment Slots Are Now Present

The current layout now includes the important core equipment slots:

- Head
- Chest
- Hands
- Legs
- Feet
- Necklace
- Ring 1
- Ring 2
- Right Hand
- Left Hand

This is a meaningful improvement.

Keep this equipment structure.

---

# 4. Equipment Labels Are Clearer

The interface now uses:

- Right Hand
- Left Hand
- Necklace
- Ring 1
- Ring 2

rather than abbreviated labels such as:

- R.Hand
- L.Hand
- Neck

Keep the clearer terminology.

---

# 5. Inventory / Crafting Top-Level Switching Improved

Switching between Inventory and Crafting now appears to hide/show UI containers rather than restarting the entire scene.

That is the correct general direction.

Screen switching should continue moving toward persistent UI containers and explicit state management.

---

# 6. Crafting Stations Are More Visible

The station navigation now exposes:

- All
- Hand Crafting
- Forge
- Workbench
- Grindstone
- Tanning Rack
- Smelter

This better reflects Ascension's actual station-oriented crafting model.

However, most of those stations are currently only labels and do not yet contain the required functionality.

---

# Major Remaining Problems

# 1. Repair Is Still Missing

The Repair tab is still disabled.

The current code contains a navigation entry approximately equivalent to:

```ts
{ key: 'repair', label: 'REPAIR', enabled: false }
```

Repair / Improvement was a required v0.2 deliverable.

It has not been implemented.

---

# 2. Trader Is Still Missing

The Trader tab is also still disabled.

The current code contains an entry approximately equivalent to:

```ts
{ key: 'trader', label: 'TRADER', enabled: false }
```

Trader was another required v0.2 deliverable.

There is still no:

- Buy screen
- Sell screen
- merchant stock
- player sale inventory
- quantity transaction
- exact transaction total
- merchant portrait interaction
- merchant identity panel
- trust / reputation presentation
- transaction confirmation

This remains a major missing feature.

---

# 3. Most Crafting Stations Are Cosmetic

The UI now displays the station tabs, but the underlying recipe data still only meaningfully supports:

- Hand Crafting
- Forge

Selecting:

- Workbench
- Grindstone
- Tanning Rack
- Smelter

currently leads to empty states such as:

> No recipes for this station

That means the station system is visually present but not actually implemented.

The next implementation should include real Ascension functions for those stations.

---

# 4. Workbench Must Support Armor Maintenance

Workbench should support:

- armor repair
- armor improvement

It should not simply be an empty crafting station.

---

# 5. Grindstone Must Support Weapon / Tool Maintenance

Grindstone should support:

- weapon repair
- tool repair
- weapon improvement
- tool improvement

Again, this should not be represented as an empty recipe list.

---

# 6. Tanning Rack Must Use Real Ascension Processing

Tanning Rack should support the documented conversions:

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

These should appear as actual processing options.

---

# 7. Smelter Must Use Real Ascension Processing

Smelter should support:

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

These should be visible, selectable processing recipes.

---

# 8. Architecture Is Still Monolithic

This remains the biggest technical issue.

`UIScene.ts` is still approximately:

> **1,095 lines**

The UI is still implemented primarily inside one scene class.

The requested component architecture was not created.

There are still no dedicated reusable classes such as:

```text
Panel
Button
Tabs
ItemSlot
EquipmentSlot
QuickSlot
ProgressBar
ConditionBar
WeightBar
QuantityStepper
Tooltip
ItemComparison
RecipeRow
ItemListRow
```

There are also no dedicated screen classes such as:

```text
CharacterScreen
CraftingScreen
RepairScreen
TraderScreen
```

This should be corrected before more systems are added.

---

# 9. Stop Expanding `UIScene.ts`

Do not continue adding more methods to the existing monolithic scene.

The next pass should extract functionality.

A target structure could look approximately like:

```text
src/ui/
  UITheme.ts
  UILayout.ts
  UIState.ts

  components/
    Panel.ts
    Button.ts
    Tabs.ts
    ItemSlot.ts
    EquipmentSlot.ts
    QuickSlot.ts
    ProgressBar.ts
    ConditionBar.ts
    WeightBar.ts
    QuantityStepper.ts
    Tooltip.ts
    ItemComparison.ts
    ItemListRow.ts
    RecipeRow.ts
    IngredientRow.ts

  screens/
    CharacterScreen.ts
    CraftingScreen.ts
    RepairScreen.ts
    TraderScreen.ts
```

Exact file names may follow the existing repository conventions.

The important requirement is:

> UI behaviors must become reusable components rather than remain duplicated scene methods.

---

# 10. Scene Restarts Still Exist During Ordinary Interaction

Although top-level Inventory / Crafting switching improved, ordinary interaction still contains uses of:

```ts
this.scene.restart(...)
```

for things such as:

- inventory item selection
- recipe selection
- crafting station changes

This should be removed.

Selecting an item should not rebuild the entire UI.

Selecting a recipe should not rebuild the entire UI.

Changing a station should not rebuild the entire UI.

---

# 11. Use Persistent Selection State

Introduce explicit state such as:

```ts
selectedInventoryItem
selectedEquipmentSlot
selectedRecipe
activeInventoryCategory
activeCraftingStation
activeCraftingCategory
activeScreen
activeTraderTab
selectedMerchantItem
selectedPlayerSaleItem
```

Then update only affected components.

Example:

Selecting an inventory item should update:

- inventory highlight
- selected item details
- comparison panel

Nothing else should need rebuilding.

---

# 12. Data Should Move Out of UIScene

Prototype item and recipe data should no longer live inside UI code.

Move data into dedicated modules.

For example:

```text
src/data/items.ts
src/data/recipes.ts
src/data/merchants.ts
```

or use the actual Ascension domain modules if they already exist.

The UI should consume data.

The UI should not define game balance.

---

# 13. Iron Axe Recipe Is Still Incorrect

The prototype still defines the Iron Axe recipe as approximately:

```text
3 Iron Ingots
1 Timber
2 Leather Strips
```

The current Ascension recipe is:

```text
2 Iron Ingots
1 Timber
1 Leather Strip
```

Use the documented Ascension values.

---

# 14. Crafted Iron Axe Quality Is Still Incorrect

The prototype still produces a:

> Fine Iron Axe

from normal crafting.

New crafted equipment should start at:

> **Basic**

Quality advancement comes through Improvement.

Do not skip quality tiers during ordinary crafting.

---

# 15. Material Weights Are Still Incorrect

Several prototype weights still do not match Ascension.

## Stone

Current prototype:

> 0.5 lb

Ascension:

> 2 lb

## Timber

Current prototype:

> 1 lb

Ascension:

> 2 lb

## Iron Ingot

Current prototype:

> 2 lb

Ascension:

> 1 lb

## Iron Axe

Ascension:

> 2.5 lb

Use game data directly rather than duplicating values inside UI code.

---

# 16. Materials Still Use Equipment Quality

The prototype still associates qualities such as:

- Basic
- Fine
- Superior

with things like materials or food.

This should stop.

Equipment quality applies to equipment.

Examples of material display:

```text
Iron Ingots
```

```text
Timber
```

```text
Stone
```

```text
Leather Sheets
```

not:

```text
Fine Iron Ingot
```

or:

```text
Superior Timber
```

---

# 17. Invented Items Are Still Present

The prototype still includes items not established in the current Ascension item catalog.

Examples include:

- Wild Apple
- Amethyst
- Mushroom
- Rope
- Wildflower
- Clay Jar
- Wolf Pelt
- Campfire
- Bandage

Some of these may eventually be useful additions.

But they should not silently become production game data because they were generated for a UI mockup.

For now:

> Prefer documented Ascension items.

If placeholder content is necessary, mark it explicitly as:

> Concept / Placeholder

---

# 18. Healing Potion Data Is Still Incorrect

The prototype still uses an invented Healing Potion effect around:

> 80 Health

The documented Herbal Healing Potion restores:

> up to 35 HP

Use the existing Ascension value.

Alchemy crafting itself is also future scope, so do not invent a full alchemy progression simply to populate the interface.

---

# 19. Actual Ascension Artwork Is Still Unused

The project package includes Ascension artwork under imports, but runtime code still does not appear to load or display those images.

There are no meaningful uses of things such as:

```ts
load.image(...)
```

or equivalent imported image assets for the primary UI.

The current character remains a programmatically drawn approximation.

Item icons remain placeholder letters.

This is still acceptable for architecture work, but it is not production visual implementation.

---

# 20. Do Not Prioritize Artwork Before Architecture

Do not immediately solve this by stuffing more imagery into the current monolithic scene.

First:

1. componentize
2. separate screens
3. remove scene restarts
4. move data out of UI
5. implement real station behavior

Then integrate production artwork.

---

# 21. Primitive Character Is Still Temporary

The current character is still created from Phaser geometry such as:

- triangles
- ellipses
- rectangles

This should eventually be replaced with the actual Ascension character artwork.

The production character display should preserve:

- teal cloak
- dark leather tunic
- broad build
- substantial boots
- hood
- belts
- bracers
- established Ascension proportions

Do not redesign the hero into a generic fantasy rogue.

---

# 22. Letter-Based Item Icons Are Still Temporary

Inventory icons are still represented by letters or simple placeholders.

Examples include things like:

```text
A
S
B
P
```

This is fine while refactoring.

It should not remain the final icon system.

Later, build or integrate a consistent Ascension item icon set.

---

# 23. No Real 9-Slice UI Asset System Exists Yet

Panel rendering is still primarily generated through Phaser Graphics.

The project still lacks production assets such as:

```text
ui/panel/dark/corner-tl
ui/panel/dark/corner-tr
ui/panel/dark/corner-bl
ui/panel/dark/corner-br

ui/panel/dark/edge-top
ui/panel/dark/edge-bottom
ui/panel/dark/edge-left
ui/panel/dark/edge-right

ui/panel/dark/center
```

Eventually add:

```text
ui/panel/parchment/
ui/panel/tooltip/
ui/panel/modal/
```

Do not create giant flattened full-screen textures.

---

# 24. Typography Is Still Too Small

The typography improved somewhat, but many values are still too small.

Current code still contains text around:

```text
8px
9px
10px
12px
13px
```

Examples include:

- tagline
- Quick Slots label
- quick-slot numbering
- ingredient labels
- secondary gameplay information

At 1920×1080, use approximately:

## Screen Title

32–40 px

## Panel Title

24–30 px

## Item Title

20–24 px

## Standard Text

16–18 px

## Secondary Metadata

14–16 px

Important gameplay information should generally not go below:

> **14 px**

If information does not fit:

> reduce information density instead of shrinking the text.

---

# 25. Quick Slots Are Still Too Small

Quick Slots remain around:

> 50×50

The intended target is closer to:

> 64–68 px

at 1920×1080.

However, do not spend much time polishing Quick Slots until the architecture refactor is done.

---

# 26. There Is Still No Real Layout Manager

The UI computes dimensions during scene creation, but there still does not appear to be a proper runtime layout manager.

The project should support:

- 1920×1080
- 1600×900
- 1366×768

using explicit anchors and UI scaling.

Suggested anchor concepts:

```text
TOP_LEFT
TOP_CENTER
TOP_RIGHT

CENTER_LEFT
CENTER
CENTER_RIGHT

BOTTOM_LEFT
BOTTOM_CENTER
BOTTOM_RIGHT
```

The UI should respond correctly when the Phaser canvas changes size.

---

# 27. Phaser Version Still Needs to Match Ascension

The prototype package still declares approximately:

```json
"phaser": "^4.2.1"
```

Do not assume this should be merged into the actual Ascension project.

The production UI must target:

> **the Phaser version already used by the real Ascension repository**

Do not upgrade or change the engine as a side effect of UI work.

---

# Current v0.2 Status

The progression so far can be summarized as:

## v0

Generic fantasy dashboard.

## v0.1

Ascension-flavored fantasy dashboard.

## v0.2

Better Character / Inventory composition and better station presentation, but still fundamentally the same monolithic prototype architecture.

The Character screen layout is now worth keeping.

The underlying architecture is not.

---

# Recommended Next Step

Do **not** send another giant visual / feature request.

The next pass should be deliberately narrow.

## v0.3 Goal

> **Architecture only.**

Do not implement Trader or Repair yet.

Do not add more artwork.

Do not add more decorative polish.

Do not add more invented items.

The sole objective is to make the UI architecture production-capable.

---

# Ascension UI v0.3 Task

## Primary Instruction

Refactor the existing Ascension UI prototype into reusable Phaser UI components and separate screen classes.

Do not add new gameplay features during this pass.

Do not visually redesign the screens unless required by the refactor.

Preserve the current v0.2 Character / Inventory proportions and equipment layout.

---

# v0.3 Required Architecture

Create dedicated reusable components.

At minimum:

```text
Panel
Button
Tabs
ItemSlot
EquipmentSlot
QuickSlot
ProgressBar
ConditionBar
WeightBar
ItemListRow
RecipeRow
IngredientRow
Tooltip
ItemComparison
```

Create separate screen modules.

At minimum:

```text
CharacterScreen
CraftingScreen
```

Prepare empty structural screen modules for:

```text
RepairScreen
TraderScreen
```

but do not implement their gameplay yet.

---

# Remove Scene Restart Behavior

Remove all ordinary interaction calls equivalent to:

```ts
this.scene.restart(...)
```

for:

- inventory selection
- recipe selection
- station changes
- category changes

Use state updates instead.

---

# Introduce UI State

Create explicit state for:

```ts
activeScreen
selectedInventoryItem
selectedEquipmentSlot
selectedRecipe
activeInventoryCategory
activeCraftingStation
activeCraftingCategory
```

Components should update from this state.

Do not rebuild the full scene for selection changes.

---

# Move Data Out of UI Code

Remove hardcoded item / recipe balance data from `UIScene`.

Create dedicated data modules or consume the actual Ascension data modules.

Use the exact documented Ascension values.

Do not invent replacement numbers.

---

# Correct Data During the Refactor

While moving data out of the UI, correct the known mismatches:

## Iron Axe Recipe

```text
2 Iron Ingots
1 Timber
1 Leather Strip
```

## Crafted Quality

```text
Basic
```

## Timber Weight

```text
2 lb
```

## Stone Weight

```text
2 lb
```

## Iron Ingot Weight

```text
1 lb
```

## Iron Axe Weight

```text
2.5 lb
```

## Herbal Healing Potion

```text
Restores up to 35 HP
```

Do not apply equipment quality to materials.

---

# Do Not Add New Content During v0.3

Do not add:

- new items
- new recipes
- new merchants
- alchemy
- enchanting
- extra statistics
- particle effects
- new tabs
- new animations
- new UI themes

The goal is architecture.

---

# Definition of Success for v0.3

v0.3 is complete when:

- `UIScene.ts` is no longer a ~1,000-line implementation containing the entire UI.
- Character and Crafting are separate screen modules.
- reusable UI components exist.
- item and recipe data are no longer hardcoded inside the UI scene.
- selecting items does not restart the scene.
- selecting recipes does not restart the scene.
- changing crafting stations does not restart the scene.
- the current Character / Equipment layout still works.
- the current Inventory layout still works.
- the current Crafting layout still works.
- documented Ascension item and recipe values are used.

The goal is not to make the UI prettier.

The goal is to make it safe to continue building.

---

# After v0.3

Once the architecture is stable:

## v0.4

Implement:

- Repair
- Improve
- Workbench behavior
- Grindstone behavior
- Tanning Rack processing
- Smelter processing

## v0.5

Implement:

- Trader
- Buy
- Sell
- quantity transactions
- merchant identities
- exact pricing presentation
- stable scrolling / focus

## v0.6

Production visual pass:

- actual Ascension character artwork
- merchant portraits
- item icons
- Ascension icon family
- 9-slice panels
- production buttons
- production slot frames
- typography cleanup
- responsive layout manager

---

# Final Direction

Keep the current v0.2 Character / Inventory layout direction.

Stop expanding the current implementation.

The next milestone is not:

> more features

It is:

> **a reusable Ascension UI framework that additional systems can safely be built on.**

Once that foundation exists, Repair, Improvement, Trading, production artwork, and final visual polish can be added without repeatedly rebuilding the entire UI.
