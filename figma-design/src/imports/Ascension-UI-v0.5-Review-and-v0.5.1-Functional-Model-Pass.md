# Ascension UI v0.5 Review and v0.5.1 Functional Model Pass

## Overall Assessment

v0.5 is another strong architectural step.

The project now has a much better model foundation, and most of the data-structure work requested in the previous review has been implemented.

However, there is an important distinction:

> **The model layer now exists, but the UI is not consistently using it yet.**

So this build should be treated as:

> **Ascension UI v0.5 — Model Scaffold Complete**

rather than:

> **Functional gameplay integration complete**

The next pass should focus on wiring the current UI to the shared model, validating real state mutations, and removing the remaining direct-array/data shortcuts before Repair and Trader are expanded.

---

# What v0.5 Improved

## 1. Canonical Item Data Is Much Better

The project now includes more complete canonical item definitions.

Important improvements include:

- armor support added to `ItemDefinition`
- corrected leather armor definitions
- corrected Stone / Timber / Iron Ingot values
- missing item definitions added for recipe outputs
- recipe IDs now map more reliably to actual item definitions

This is a substantial improvement.

---

# 2. `ItemDefinition` Now Supports Armor

The item model now has a place for:

```ts
armor?: number
```

This is necessary for:

- item comparison
- character defense
- Repair
- Improve
- Trader
- combat integration

Keep armor as canonical item-definition data rather than calculating it inside UI code.

---

# 3. Missing Recipe Item Definitions Were Added

Previously, recipes referenced canonical IDs such as:

```text
stone-axe
copper-ingot
tin-ingot
bronze-ingot
```

without corresponding `ITEM_DEFS`.

Those gaps have now been addressed.

That removes a major source of undefined recipe output data.

---

# 4. `PlayerInventory` Model Exists

The project now has a dedicated inventory model API.

This is the right architectural direction.

The model is now positioned to own:

- stack quantities
- equipment instances
- equipment assignments
- carry weight
- crafting mutations
- condition
- quality
- future trading operations

This is the most important architectural addition in v0.5.

---

# 5. Screen Lifecycle Includes `refresh()`

Screens now support:

```ts
show()
hide()
refresh()
```

This is a strong improvement.

It creates a clear path for screens to update from current model state when entered.

Keep this contract.

---

# 6. Repair and Trader Remain Disabled

Repair and Trader are still disabled rather than appearing as finished features.

That is correct.

Do not enable navigation until those systems actually work.

---

# 7. Dead Prototype Code Was Cleaned Up

Unused prototype variables and some leftover dead code were removed.

Keep the refactored codebase clean as new gameplay logic is added.

---

# Main Remaining Problem

The model now exists, but several screens still bypass it.

The next pass should establish the rule:

> **The UI reads and mutates player state through `PlayerInventory`.**

Not:

> UI reads some state from arrays, some from helpers, some from the model, and mutates elsewhere.

The project is very close to having a clean:

```text
definitions
→ model
→ UI
```

architecture.

v0.5.1 should finish that transition.

---

# 1. Make `PlayerInventory` the Public State Boundary

Current UI code still appears to read directly from exported structures such as:

```ts
PLAYER_STACKS
PLAYER_EQUIPMENT
EQUIPMENT_ASSIGNMENTS
```

or helper functions built around them.

These should stop being the normal UI-facing API.

They may remain internal implementation details for the current prototype.

But UI code should access state through something like:

```ts
playerInventory.getQuantity(itemId)
playerInventory.getEquipment(uid)
playerInventory.getEquipmentInSlot(slot)
playerInventory.getCarryWeight()
playerInventory.getInventoryEntries()
```

The exact method names can differ.

The architectural rule matters more than the names.

---

# 2. CraftingScreen Should Use `PlayerInventory`

`CraftingScreen` currently still derives some ingredient ownership through direct data helpers rather than the shared inventory model.

Change it so recipe availability comes from:

```ts
playerInventory.getQuantity(itemId)
```

or equivalent.

Recipe definitions provide:

```text
required quantity
```

The inventory model provides:

```text
owned quantity
```

The UI only combines them for presentation.

---

# 3. CharacterScreen Should Use `PlayerInventory`

CharacterScreen should stop treating exported arrays as its state source.

It should query:

- equipment assignments
- equipment instances
- stack entries
- carry weight
- derived character stats

through the shared model.

This becomes critical once Repair and Trader mutate equipment state.

---

# 4. Quick Slots Should Use Model Queries

Quick Slots are still built from static backing data.

They need a refresh path.

For example:

```ts
playerInventory.getQuantity('herbal-healing-potion')
```

If the player:

- consumes a potion
- buys a potion
- sells a potion
- crafts a potion later

the Quick Slot count should update.

Quick Slots should not be permanently frozen at construction time.

---

# 5. Fix `craftRecipe()` for Equipment Outputs

This is the most important gameplay bug to correct before wiring the Craft button.

The current crafting model always behaves approximately like:

```ts
addStack(outputItemId, outputQty)
```

That works for stackable outputs.

It is wrong for equipment.

If the player crafts:

```text
Iron Axe
```

the result must be a unique equipment instance.

It must not become:

```text
Iron Axe ×1
```

inside a material-style stack.

---

# Correct Crafting Output Logic

Crafting should inspect the item definition:

```ts
const outputDef = ITEM_DEFS[recipe.outputItemId];
```

Then:

## Stackable Output

Use:

```ts
addStack(...)
```

Examples:

- Iron Ingots
- Leather Strips
- Leather Sheets
- Bronze Ingots

## Equipment Output

Create a unique equipment instance.

Example:

```ts
addEquipment({
  itemId: 'iron-axe',
  quality: 'Basic',
  condition: 100
});
```

Every crafted equipment item needs a unique UID.

---

# 6. Newly Crafted Equipment Must Be Basic / 100%

Normal creation should produce:

```text
Quality: Basic
Condition: 100%
```

unless a future explicit mechanic says otherwise.

Do not use:

```text
Fine
```

or any other higher quality as a default crafted result.

Improvement is the system that advances quality.

---

# 7. Wire the Craft Button

The Craft button is currently still effectively a placeholder.

The UI currently contains behavior equivalent to:

```ts
onClick: () => {
  // wire to game model in future
}
```

v0.5.1 should make Craft actually work.

---

# Craft Action Flow

When Craft is clicked:

1. validate the selected recipe
2. verify sufficient ingredients
3. consume required ingredients
4. produce output
5. refresh inventory state
6. refresh recipe availability
7. refresh carry weight
8. refresh any affected detail panels

Do not restart the scene.

---

# 8. Crafting Failure Should Be Safe

If ingredients are insufficient:

- do not consume anything
- do not create output
- keep UI state intact
- show unavailable / insufficient state

Do not partially process a recipe.

---

# 9. CharacterScreen `refresh()` Must Become Functional

CharacterScreen currently has a refresh method, but it does not fully rebuild or update its content from live model state.

That will become a problem immediately after real crafting or repair begins.

`refresh()` should update at minimum:

- inventory grid
- equipment slots
- selected item detail
- carry weight
- equipped markers
- stack quantities
- character stats

If the selected item no longer exists, clear or safely replace the selection.

---

# 10. CraftingScreen `refresh()` Should Refresh All Dynamic State

Crafting refresh should update:

- ingredient ownership
- recipe availability
- selected recipe output
- craft-button enabled state
- item output details
- inventory-dependent quantities

Do not only refresh one subsection if inventory has changed.

---

# 11. Quick Slots Need Refresh Support

Quick Slots should update when relevant inventory changes.

At minimum, support refreshing:

- item quantity
- empty state
- assignment state

The Quick Slot component itself can remain reusable and visually unchanged.

---

# 12. Correct Remaining Canonical Item Drift

Several values are still not aligned with the current Ascension catalog.

Correct these now so the canonical data layer stops drifting.

---

# Stone Axe

Current prototype values still differ.

Use:

```text
Weight: 3 lb
Base Value: 14
Damage: 18
Slot: Right Hand
Category: Tool
```

---

# Copper Ingots

Use:

```text
Weight: 1 lb
Base Value: 8
```

---

# Tin Ingots

Use:

```text
Weight: 1 lb
Base Value: 8
```

---

# Grain

Use:

```text
Weight: 0.1 lb
Base Value: 1
```

---

# Berries

Use:

```text
Weight: 0.1 lb
Base Value: 1
```

---

# Raw Meat

Use:

```text
Weight: 1 lb
Base Value: 3
```

---

# 13. Continue Validating Other Canonical Values

Do a full pass over the currently active item definitions.

Compare against the current Ascension item catalog.

Do not continue discovering one incorrect value per iteration.

At minimum validate:

- weight
- base value
- damage
- armor
- category
- equipment slot
- stackability

for every active canonical item.

---

# 14. Display Armor in Item Details

The data model now supports armor, but the UI does not appear to use it consistently.

If:

```ts
def.armor
```

exists, item details should display:

```text
Armor 10
```

or equivalent.

Do not only display Damage.

---

# 15. Character Stats Should Be Derived

CharacterScreen still contains hardcoded values such as:

```text
ATK 28
DEF 14
```

These should become derived values.

At minimum:

## Attack

Derive from the active Right Hand equipment.

## Defense

Derive from equipped armor and shield.

Do not hardcode player combat stats inside the UI.

---

# 16. Condition and Quality Must Affect Derived Stats

Ascension's documented provisional equipment formula is:

```text
round(
  base_stat
  × (1 + 0.2 × quality_index)
  × (0.4 + 0.6 × condition / 100)
)
```

for positive condition.

At:

```text
Condition = 0
```

the equipment contributes zero damage or armor.

Before Repair makes condition interactive, derived UI stats should use the same logic.

Do not show a damaged item at full effective strength.

---

# 17. Add Shared Effective-Stat Helpers

Avoid reproducing the quality / condition formula in multiple screens.

Create shared model/domain helpers such as:

```ts
getEffectiveDamage(equipmentUid)
getEffectiveArmor(equipmentUid)
getTotalEquippedArmor()
getEquippedAttackDamage()
```

or equivalent.

CharacterScreen and Item Comparison can then reuse them.

---

# 18. Shields Contribute Armor

The currently documented rules say equipped shields contribute armor.

When deriving defense:

- Head
- Chest
- Hands
- Legs
- Feet
- Shield

should all contribute where applicable.

Do not treat shields only as visual off-hand equipment.

---

# 19. Broken Equipment Contributes Zero Stats

At:

```text
Condition: 0%
```

equipment remains:

- owned
- equipped
- weighted
- repairable

but contributes:

```text
0 damage
```

or:

```text
0 armor
```

as appropriate.

Derived stats should reflect this before the Repair screen is enabled.

---

# 20. Repair / Improve Model Methods Need Validation

The model currently has low-level methods for condition and quality changes.

That is a good start.

But before enabling Repair, those operations should become validated game actions rather than unconditional setters.

---

# Repair Should Eventually Validate

Repair should reject when:

- equipment UID does not exist
- item is already at 100% condition
- required material is unavailable
- item has no documented maintenance workflow

Repair should:

- consume the required material
- restore the same item to 100% condition
- preserve UID
- preserve equipment assignment
- preserve quality

---

# Improve Should Eventually Validate

Improve should reject when:

- equipment UID does not exist
- item is already Legendary
- required materials are unavailable
- crafting requirement is not met

Improve should:

- consume required materials
- restore condition
- advance quality one tier
- preserve UID
- preserve equipment assignment

Do not create a new item identity.

---

# 21. Do Not Enable Repair Yet

Repair should remain disabled until those validated operations exist.

The current low-level helpers are not yet enough to expose a real Repair screen.

---

# 22. Add a Development-Time State Validator

At this point the model is complex enough that a small validator would save a lot of debugging.

Create a development/test function that verifies the integrity of the current definitions and player state.

It does not need to run in production.

---

# Validate Recipe IDs

Every:

```text
recipe ingredient ID
recipe output ID
```

must exist in `ITEM_DEFS`.

---

# Validate Stack Entries

Every stack entry must:

- reference an existing item definition
- reference a stackable definition
- have quantity >= 0

A non-stackable Iron Axe must never appear in stack entries.

---

# Validate Equipment Instances

Every equipment instance must:

- have a unique UID
- reference an existing item definition
- reference a non-stackable item
- have a valid quality
- have condition between 0 and 100

---

# Validate Equipment Assignments

Every assignment must:

- reference an existing equipment UID
- reference compatible equipment
- not assign one UID to incompatible slots

Example:

```text
Leather Helmet
```

must not be assigned to:

```text
Right Hand
```

---

# Validate Recipe Outputs

If a recipe outputs:

```text
stackable item
```

it may produce a stack quantity.

If a recipe outputs:

```text
equipment
```

it must create equipment instances.

This validator would catch the current `craftRecipe()` problem automatically.

---

# Validate Duplicate Item IDs

Ensure all `ITEM_DEFS` IDs are unique.

---

# Validate Canonical Slot Compatibility

Where item definitions specify primary slots, validate that equipment assignments agree.

---

# 23. Keep Mutable Backing Arrays Private

The project currently still exports player-state arrays that UI code can read directly.

Refine this.

Backing state may remain internally array-based.

But external code should preferably use the model.

For example:

```ts
playerInventory.getQuantity(itemId)
playerInventory.getEquipment(uid)
playerInventory.getEquipmentInSlot(slot)
playerInventory.getInventoryEntries()
playerInventory.getCarryWeight()
```

This keeps future behavior centralized.

---

# 24. Avoid Multiple State APIs

Do not end up with:

```text
PLAYER_STACKS
getOwnedQuantity()
playerInventory.getQuantity()
CraftingScreen custom count logic
```

all being equally valid ways to read the same state.

Pick one public model API.

Prefer:

> `PlayerInventory`

---

# 25. Suggested Model API for v0.5.1

A minimal useful API could contain:

```ts
getQuantity(itemId)
getStacks()
getEquipmentList()
getEquipment(uid)
getEquipmentInSlot(slot)
getAssignment(slot)

getCarryWeight()

addStack(itemId, quantity)
consumeStack(itemId, quantity)

createEquipment(itemId, quality, condition)
removeEquipment(uid)

equip(slot, uid)
unequip(slot)

craftRecipe(recipeId)

getEffectiveDamage(uid)
getEffectiveArmor(uid)
getTotalEquippedArmor()
```

Repair / Improve can be expanded in the next milestone.

---

# 26. Do Not Add More Architecture Than Needed

Do not introduce:

- Redux
- MobX
- RxJS
- global event frameworks
- dependency injection frameworks

A small game-domain model is enough.

This is a Phaser RPG prototype, not a web enterprise application.

---

# v0.5.1 Scope

The next pass should be:

> **Functional Model Integration**

Do not add major new screens yet.

---

# Required v0.5.1 Work

## PlayerInventory

- make it the public UI state boundary
- move direct-array reads behind model queries
- add safe query helpers

## Crafting

- wire Craft button
- consume ingredients
- produce outputs
- create unique equipment instances for equipment outputs
- create Basic / 100% equipment
- refresh UI after crafting

## Character

- make `refresh()` rebuild dynamic inventory/equipment state
- derive carry weight
- derive attack
- derive defense
- display armor in item details

## Quick Slots

- refresh counts from the inventory model

## Data

Correct remaining canonical values, including:

- Stone Axe
- Copper Ingots
- Tin Ingots
- Grain
- Berries
- Raw Meat

Then validate all active canonical item definitions.

## Validation

Add development-time integrity validation for:

- recipes
- stacks
- equipment
- assignments
- item IDs
- slot compatibility
- output type

---

# v0.5.1 Acceptance Criteria

The pass is complete when all of the following are true.

## State Ownership

- UI screens do not directly depend on mutable player arrays.
- `PlayerInventory` is the normal read/write boundary.
- recipes contain no player-owned state.

## Crafting

- Craft button performs a real transaction.
- insufficient ingredients prevent crafting.
- ingredients are consumed exactly once.
- stackable outputs increase stack quantities.
- equipment outputs create unique equipment UIDs.
- newly crafted equipment is Basic.
- newly crafted equipment is 100% condition.
- scene restart is not used.

## Refresh

After crafting:

- ingredient counts update
- carry weight updates
- recipe availability updates
- inventory grid updates
- quick-slot quantities update if relevant

## Character Stats

- Attack is derived from equipment.
- Defense is derived from equipment.
- shields contribute armor.
- quality affects effective stats.
- condition affects effective stats.
- broken equipment contributes zero effective stat.

## Data

- Stone Axe uses canonical values.
- Copper Ingots use canonical values.
- Tin Ingots use canonical values.
- Grain uses canonical values.
- Berries use canonical values.
- Raw Meat uses canonical values.
- armor displays where applicable.

## Validation

A state/catalog validator detects:

- missing item IDs
- invalid stack types
- duplicate equipment UIDs
- invalid condition values
- invalid equipment assignments
- equipment accidentally created as stacks

---

# Do Not Add During v0.5.1

Do not add:

- Trader
- merchant inventory
- Buy / Sell
- Repair UI
- Improve UI
- final artwork
- icon atlas
- 9-slice UI textures
- alchemy
- enchanting
- new crafting stations
- fuel
- crafting timers
- processing timers
- batch queues
- Phaser upgrades

Keep this pass focused on making the existing architecture function correctly.

---

# After v0.5.1

Once the model is genuinely driving the UI:

## Next Milestone — Equipment Maintenance

Implement:

- Repair
- Improve
- Workbench
- Grindstone
- condition costs
- material consumption
- Broken state
- Fully Repaired state
- quality advancement

At that point the maintenance screen can safely operate on real unique equipment instances.

---

# Following Milestone — Trader

Then implement:

- Toren
- Eira
- Sigrid
- Borin
- Buy
- Sell
- quantity transactions
- exact totals
- equipment identity
- condition / quality valuation
- player gold
- merchant stock
- stable scrolling

---

# Production Visual Pass Later

Continue deferring:

- final adventurer artwork
- merchant portraits
- item art
- icon family
- production slot frames
- 9-slice panels
- typography cleanup
- responsive layout manager
- final hover/focus polish

The current architecture and gameplay model should be proven before investing heavily in presentation assets.

---

# Final Assessment

v0.5 has moved Ascension into a much healthier place.

The project now has:

- reusable screens
- reusable components
- normalized inventory concepts
- persistent equipment identity
- a shared inventory model
- canonical recipe structures
- a better data layer

The next challenge is no longer architecture.

It is:

> **making the UI actually operate through the model that now exists.**

The key rule for v0.5.1 should be:

> **Definitions describe items and recipes.**

> **PlayerInventory owns player state.**

> **Screens query and invoke PlayerInventory.**

> **UI elements never become an alternate source of gameplay truth.**

Once that is true, Repair, Improvement, Trading, saves, and later production visuals will have a reliable foundation.
