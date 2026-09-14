# Ascension UI — Final Completion Plan

## How Many More Passes?

**Three more passes.**

Do not keep doing tiny `v0.x.1` cleanup cycles.

The current UI architecture is good enough to finish the system. From here, combine related cleanup with feature implementation and drive directly toward a finished production-ready UI.

Recommended path:

```text
Current: v0.6

Pass 1 → v0.7  Core Gameplay Systems
Pass 2 → v0.8  Trader + Economy
Pass 3 → v1.0  Production Visuals + Integration + Final QA
```

After v1.0, stop redesigning the UI unless actual gameplay testing exposes a problem.

---

# Current State

The current build already has the important foundation:

- modular screens
- reusable components
- `PlayerInventory`
- unique equipment identity
- stackable inventory
- recipe definitions
- real crafting transactions
- Basic / 100% crafted equipment
- model-derived carry weight
- model-derived attack and defense
- quality and condition stat effects
- Quick Slot refresh
- canonical item definitions substantially corrected
- development validation framework
- no scene-restart interaction model

The architecture does **not** need another broad rewrite.

There are some remaining hardening issues, but they should be fixed while implementing the remaining gameplay systems rather than creating another standalone architecture pass.

---

# PASS 1 — v0.7 Core Gameplay Systems

## Goal

Finish the remaining inventory/equipment gameplay loop.

This pass includes:

- final model hardening
- Repair
- Improve
- Workbench
- Grindstone
- functional processing
- remaining stat/display corrections

Do all of this in one pass.

---

## 1. Harden `PlayerInventory`

Before adding Repair actions, make the model reject invalid state.

### `addStack()`

Reject:

- unknown item IDs
- non-stackable items
- quantity <= 0

### `consumeStack()`

Reject:

- unknown item IDs
- non-stackable items
- quantity <= 0
- insufficient quantity

Never allow negative quantities to increase inventory.

### `createEquipment()`

Reject:

- unknown item IDs
- stackable items
- invalid quality
- condition outside 0–100

Generated equipment must receive a unique UID.

### `equip()`

Reject:

- unknown equipment UID
- incompatible slot
- nonexistent equipment
- duplicate incompatible assignments

### `craftRecipe()`

Reject:

- unknown recipe
- missing output definition
- missing ingredient definition
- invalid quantities

Aggregate duplicate ingredient IDs before validation and consumption.

Crafting must remain transactional:

> either the complete recipe succeeds or nothing changes.

---

# 2. Remove Remaining Parallel State APIs

UI screens should use:

```ts
playerInventory
```

as the normal player-state boundary.

Do not maintain competing gameplay APIs such as:

```text
PLAYER_STACKS
getOwnedQuantity()
playerInventory.getQuantity()
screen-specific quantity logic
```

Backing arrays may remain private implementation details.

Remove or stop exporting obsolete helper APIs where practical.

---

# 3. Fix Effective Item Stat Display

Item details must show effective stats based on:

- base stat
- quality
- condition

Do not show base damage as though it were effective damage simply because condition is 100%.

Example:

```text
Iron Axe
Fine
Condition 100%

Damage: 34
Base Damage: 28
```

If effective and base values are identical, the secondary base line may be omitted.

Apply the same behavior to armor.

---

# 4. Unarmed Damage Fallback

Broken or absent weapons should not make the character's attack display incorrectly as zero if Ascension's current combat rules use unarmed damage.

Use:

```text
Unarmed Damage: 4
```

as the fallback when no usable weapon contributes damage.

A broken weapon remains equipped but contributes zero weapon damage.

---

# 5. Repair

Implement the Repair screen fully.

Repair operates on an actual equipment UID.

Repair must:

- preserve UID
- preserve slot assignment
- preserve quality
- restore condition to 100
- consume the appropriate material
- reject repair if already at 100%
- reject repair if required material is unavailable

Display:

```text
Item
Current Condition
Required Material
Available Material
Result
```

Action:

```text
REPAIR
```

At 100% condition:

```text
Fully Repaired
```

and disable the action.

---

# 6. Broken Equipment

At:

```text
Condition: 0%
```

display:

```text
BROKEN
```

Broken equipment must remain:

- owned
- identifiable
- equipped if already equipped
- repairable
- part of carry weight

It contributes:

```text
0 damage
```

or:

```text
0 armor
```

as appropriate.

Do not automatically delete or unequip it.

---

# 7. Improve

Implement equipment improvement.

Quality progression is exactly:

```text
Basic
→ Fine
→ Superior
→ Exquisite
→ Masterwork
→ Epic
→ Legendary
```

Improvement must:

- operate on the same equipment UID
- consume required material
- restore condition
- advance exactly one quality tier
- preserve equipment assignment

At Legendary:

```text
Maximum Quality
```

Disable Improve.

Do not create a replacement equipment object.

---

# 8. Workbench

Workbench owns maintenance for armor.

Support:

- armor repair
- armor improvement

Eligible equipment includes the documented armor slots.

---

# 9. Grindstone

Grindstone owns maintenance for:

- weapons
- tools

Support:

- repair
- improvement

---

# 10. Remove Workbench and Grindstone From Creation Recipes

Once Repair / Improve owns these stations, the Crafting screen should focus on creation and processing.

Crafting station filters should be:

```text
All
Hand Crafting
Forge
Tanning Rack
Smelter
```

Maintenance should own:

```text
Workbench
Grindstone
```

Do not leave empty Workbench / Grindstone recipe tabs in Crafting.

---

# 11. Make Tanning Fully Functional

Required conversions:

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

Each click processes one recipe execution.

No timers.

No fuel.

No invented batch queue.

---

# 12. Make Smelting Fully Functional

Required conversions:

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

Again:

- one execution per click
- no fuel
- no timer
- no invented automation

---

# 13. Quick Slot Equipment Behavior

Consumables may display quantity.

Unique equipment should not display inventory count as though it were a stack.

Example:

```text
Healing Potion ×4
```

is valid.

But:

```text
Iron Axe ×2
```

should not appear merely because two unique Iron Axes are owned.

Weapon/tool Quick Slots should represent the assigned/equipped item.

---

# 14. Run the Validator During Development

Run validation automatically in development builds.

Conceptually:

```ts
if (import.meta.env.DEV) {
  validateGameState();
}
```

Extend validation to detect:

- missing item IDs
- invalid recipe IDs
- duplicate stack entries
- non-stackable items inside stacks
- duplicate equipment UIDs
- invalid condition
- invalid quality
- invalid slot assignments
- incompatible slots
- the same UID assigned incorrectly to multiple slots
- equipment recipe outputs accidentally stored as stacks

Validation failures should be obvious during development.

---

# v0.7 Acceptance Criteria

Pass 1 is complete when:

- Repair works.
- Improve works.
- Workbench works.
- Grindstone works.
- Tanning works.
- Smelting works.
- broken items behave correctly.
- Legendary items cannot improve further.
- repair consumes material.
- improve consumes material.
- equipment identity is preserved.
- effective item stats display correctly.
- player attack uses the unarmed fallback where appropriate.
- Quick Slots distinguish consumables from unique equipment.
- model methods prevent invalid state.
- validation runs in development.
- no `scene.restart()` interaction behavior returns.

When these are satisfied, move on.

Do **not** create another cleanup-only pass.

---

# PASS 2 — v0.8 Trader + Economy

## Goal

Finish the buying/selling loop.

This pass should implement the complete Trader system.

---

# 1. Move Gold Into Player State

Remove hardcoded:

```text
Gold 917
```

from UI code.

Gold should belong to player model state.

Provide operations such as:

```ts
getGold()
canAfford(amount)
addGold(amount)
spendGold(amount)
```

The UI displays model state.

It does not own gold.

---

# 2. Implement Merchant Model

Support merchant identity and inventory.

Current documented merchants:

## Toren

General merchant.

## Eira

Focuses on:

- herbs
- berries
- grain

## Sigrid

Potion merchant.

## Borin

Focuses on:

- tools
- weapons
- leatherworking goods

Do not invent additional merchants in this pass.

---

# 3. Trader Screen

Implement:

```text
BUY
SELL
```

modes.

The screen should show:

- merchant identity
- merchant stock or player inventory
- selected item
- quantity
- unit price
- exact total
- player gold
- transaction action

---

# 4. Buy Transactions

Default quantity:

```text
1
```

Validate:

- merchant stock
- player gold
- requested quantity
- item definition

Transaction should:

1. calculate exact total
2. spend gold
3. remove merchant stock
4. add player item(s)
5. refresh UI

For equipment:

- create actual unique equipment instances
- purchased equipment begins Basic / 100% condition unless documented otherwise

---

# 5. Sell Transactions

For stackables:

Default sell quantity should be:

```text
maximum currently held
```

up to the documented quantity cap.

For unique equipment:

> sell one actual equipment instance at a time.

Selling equipment must operate on a UID.

Do not sell an abstract equipment definition.

If equipped-item selling is allowed, handle assignment consistently.

Do not leave an equipment slot pointing at a removed UID.

---

# 6. Quantity Dialog

Implement a reusable quantity transaction component.

Support:

```text
-
quantity
+
```

Display:

```text
Unit Price
Quantity
Total
```

The total must update exactly.

Use the same component for Buy and stackable Sell.

Unique equipment selling does not require stack quantity selection.

---

# 7. Stable Trader Scrolling

Buying or selling should not unnecessarily reset:

- selected merchant tab
- scroll position
- active item category
- selected row

Refresh the data without rebuilding the entire scene.

---

# 8. Trader Acceptance Criteria

Pass 2 is complete when:

- Toren works.
- Eira works.
- Sigrid works.
- Borin works.
- Buy works.
- Sell works.
- gold is model state.
- exact transaction totals work.
- stack quantities work.
- equipment sells by UID.
- merchant stock updates.
- player inventory updates.
- carry weight updates.
- Quick Slots update where relevant.
- no stale equipment assignments remain after sale.
- scrolling/state remain stable.

When those are satisfied, stop adding gameplay systems to the UI project.

Move to the final pass.

---

# PASS 3 — v1.0 Production UI + Integration + QA

## Goal

Turn the functioning UI system into the finished Ascension interface.

This is the final pass.

Do not redesign the architecture again.

---

# 1. Integrate Actual Ascension Artwork

Use the established Ascension visual direction:

> detailed painted isometric fantasy  
> grounded natural materials  
> muted teal  
> leather  
> iron  
> parchment  
> warm amber  
> restrained brass/gold

Do not turn the interface into:

- high-saturation MMO UI
- neon rarity UI
- generic mobile fantasy UI
- direct Skyrim imitation

---

# 2. Character Art

Replace temporary Phaser geometry with the actual Ascension adventurer artwork.

Preserve established visual identity:

- teal cloak
- dark brown leather tunic
- broad thighs
- substantial boots
- hood
- belts
- bracers
- established head/body proportions

Equipment currently changes stats rather than visible in-world outfit art.

Do not invent a dynamic paper-doll armor rendering system unless separately requested.

---

# 3. Item Icon System

Replace letter placeholders with an Ascension item icon family.

Required categories include:

- materials
- food
- potions
- tools
- weapons
- armor
- jewelry

Icons should remain readable at inventory-slot scale.

---

# 4. Production Panels

Implement reusable production panel assets.

Use 9-slice-compatible construction.

Avoid giant flattened full-screen images.

Required panel families may include:

```text
dark panel
parchment panel
tooltip
modal
selected slot
button
tab
```

---

# 5. Typography

Final target ranges at 1920×1080:

## Screen Titles

```text
32–40 px
```

## Panel Titles

```text
24–30 px
```

## Item Titles

```text
20–24 px
```

## Body

```text
16–18 px
```

## Metadata

```text
14–16 px
```

Important gameplay text should generally not be below:

```text
14 px
```

Do not solve layout pressure by shrinking essential text.

---

# 6. Final Slot Sizes

Target approximately:

```text
Inventory: 64–72 px+
Equipment: 64–72 px
Quick Slots: 64–68 px
```

Adjust based on actual supported resolutions.

---

# 7. Responsive Layout

Implement real layout response for at least:

```text
1920×1080
1600×900
1366×768
```

The interface should preserve hierarchy and usability across these sizes.

Do not merely calculate layout once during scene creation.

Support resize/re-layout.

---

# 8. Production Hover / Selected / Disabled States

Every interactive control should have clear:

- default
- hover
- selected
- disabled

states.

Include:

- buttons
- tabs
- inventory slots
- equipment slots
- recipe rows
- trader rows
- quantity controls

---

# 9. Tooltips and Comparison

Finalize:

- item tooltip
- equipped comparison
- damage
- armor
- quality
- condition
- weight
- value

Do not overload every inventory cell with text.

Use the detail panel and tooltip system appropriately.

---

# 10. Phaser Integration

Use the Phaser version already used by the actual Ascension repository.

Do not upgrade the engine merely because the Figma prototype uses a different dependency.

Integrate the UI into the existing Ascension codebase rather than replacing game architecture wholesale.

---

# 11. Save Compatibility

Preserve existing save behavior.

Current documented save key:

```text
ascension.save.v1
```

Do not casually invalidate existing saves.

If new UI/model state requires save migration, preserve:

- equipment identity
- equipment assignments
- quality
- condition
- inventory quantities
- gold

---

# 12. Final Functional QA

Test at minimum:

## Inventory

- stack display
- equipment identity
- equip
- unequip
- carry weight
- broken equipment
- comparison

## Crafting

- insufficient materials
- exact material consumption
- equipment creation
- stack output
- tanning
- smelting

## Repair

- partial condition
- broken equipment
- fully repaired item
- missing material

## Improve

- each quality tier
- Legendary cap
- condition restoration
- material consumption

## Trader

- Buy
- Sell
- insufficient gold
- exact total
- stack quantities
- unique equipment
- equipped-item handling
- merchant stock

## UI

- hover
- selection
- switching screens
- resize
- scrolling
- empty lists
- full lists
- quick slots

---

# 13. Build Verification

The final delivery should actually install dependencies and pass the project build.

At minimum:

```bash
npm install
npm run build
```

Resolve TypeScript or Vite errors.

Do not consider the UI complete solely from source inspection.

---

# v1.0 Definition of Done

Ascension UI v1.0 is done when:

- Inventory is functional.
- Equipment is functional.
- Crafting is functional.
- Tanning is functional.
- Smelting is functional.
- Repair is functional.
- Improve is functional.
- Workbench is functional.
- Grindstone is functional.
- Trader is functional.
- Gold is functional.
- all current canonical equipment has identity.
- condition works.
- quality works.
- carry weight works.
- effective combat stats work.
- production artwork is integrated.
- placeholder item letters are gone.
- production panel assets are used.
- text is readable.
- supported resolutions work.
- save compatibility is preserved.
- the build passes.
- no normal UI interaction restarts the Phaser scene.

At that point:

> **Stop iterating on the UI as a design exercise.**

Put it into the real game and let gameplay testing determine future changes.

---

# Final Recommendation

We do **not** need another six or ten iterations.

We need:

```text
3 focused passes
```

from the current build.

## Pass 1

```text
v0.7 — Repair / Improve / Processing + Model Hardening
```

## Pass 2

```text
v0.8 — Trader + Economy
```

## Pass 3

```text
v1.0 — Production Visual Integration + QA
```

The important change now is procedural:

> **No more micro-passes unless something is actually broken.**

Do not create:

```text
v0.6.1
v0.6.2
v0.7.1
v0.7.2
```

for issues that can be fixed inside the next milestone.

The architecture is mature enough.

Finish the feature set, finish the visual system, verify the build, and ship the UI into Ascension.
