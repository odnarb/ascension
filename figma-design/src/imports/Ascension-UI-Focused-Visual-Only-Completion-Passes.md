# Ascension UI — Focused Visual-Only Completion Passes

## Objective

The latest iteration improved the icon system, but it did not complete the production visual pass.

Do **not** send another giant all-in-one visual brief.

Use the remaining Figma credits in **three tightly constrained visual passes**.

The rule for all three passes is:

> **DO NOT MODIFY `src/model`, `src/data`, crafting logic, inventory logic, recipes, item balance, save logic, or game rules.**

This is now a visual-design prototype only.

The real Ascension repository will own gameplay behavior.

---

# Current Assessment

The latest build made one meaningful visual improvement:

> the letter-based placeholders were replaced by a reusable item icon system.

That is useful and should be kept.

However, most of the broader visual goals remain unfinished.

Current approximate status:

- Item icon system: 8/10
- Character presentation: 3/10
- Panel/material system: 3/10
- Typography: 4/10
- Repair visual polish: 5/10
- Trader visuals: 1/10
- Ascension-specific identity: 4/10
- Overall production visual pass: ~4/10

The next work should focus entirely on visual quality.

---

# Important Boundary

Figma should own:

- layout
- visual hierarchy
- art direction
- panel treatment
- icon presentation
- typography
- states
- spacing
- merchant presentation
- HUD presentation
- responsive composition

Figma should **not** own:

- crafting rules
- repair rules
- improvement rules
- merchant economy
- player inventory truth
- item balance
- combat formulas
- save compatibility
- equipment ownership architecture
- Phaser engine version

If mock data is needed to demonstrate a visual state, use representative demo values only.

---

# PASS 1 — Character + Global Visual System

## Goal

Establish the final Ascension visual language.

This pass should affect the Character / Inventory screen and the shared visual component system only.

Do not work on Trader yet.

Do not modify game logic.

---

# 1. Use the Actual Ascension Adventurer Art

The current character is still built from Phaser geometry.

Replace the primitive character representation with the actual Ascension adventurer artwork already available in the project/reference material.

Preserve:

- teal cloak
- dark brown leather tunic
- hood
- belts
- bracers
- substantial boots
- broad proportions
- grounded fantasy realism

Do not redesign the hero into:

- a generic rogue
- a thin MMO character
- a shiny armored hero
- an anime avatar

The character should become the visual centerpiece of Character / Inventory.

---

# 2. Improve Character Composition

Make the adventurer larger and more visually dominant.

Use:

- warm upper-left lighting
- subtle vignette
- depth behind the character
- restrained overlap with the equipment area

Do not place the character in a sterile empty box.

The player should feel like they are outfitting a traveler, not looking at a technical diagram.

---

# 3. Create a Real Panel Material System

The current flat `fillRect()` / `strokeRect()` panel style is not enough.

Create a coherent visual family based on:

- blackened iron
- dark weathered wood
- worn leather
- parchment
- muted teal cloth
- restrained brass

Use:

- inset centers
- subtle top-left highlights
- darker lower-right edges
- thin engraved borders
- restrained corner ornament

Avoid:

- giant bevels
- thick MMO frames
- glossy gradients
- neon outlines

---

# 4. Establish the Ascension Signature Motif

Introduce a subtle visual motif connected to the name **Ascension**.

Possible motifs:

- mountain silhouettes
- stepped vertical shapes
- rising-line engravings
- summit marks
- upward tapering ornament
- restrained chevrons

Use them sparingly.

Do not cover the interface in mountains.

The goal is a recognizable identity, not decoration overload.

---

# 5. Create Final Slot Styling

Refine:

- inventory slots
- equipment slots
- quick slots

Required states:

- empty
- filled
- hover
- selected
- equipped
- broken
- disabled

Use a consistent visual language.

Empty equipment slots may contain low-contrast slot-type silhouettes.

Examples:

- helmet
- chest
- glove
- boot
- sword
- shield
- ring

Filled items should visually dominate the placeholder symbol.

---

# 6. Refine Selected State

Selected items should be obvious without becoming loud.

Use a combination of:

- muted teal inner border
- slight raised/elevated effect
- stronger icon contrast
- subtle corner detail
- restrained glow

Do not rely on bright color alone.

---

# 7. Improve Typography

The current UI still uses many 8–13px labels.

Correct this.

At 1920×1080 target:

## Screen Titles

```text
32–40 px
```

## Panel Titles

```text
24–30 px
```

## Item Names

```text
20–24 px
```

## Body Text

```text
16–18 px
```

## Metadata

```text
14–16 px
```

Important gameplay text should generally not go below:

```text
14 px
```

Reduce density before reducing readability.

---

# 8. Improve Item Detail Panel

The item detail panel should feel like a premium artifact card, not a debug panel.

Suggested hierarchy:

```text
IRON AXE
Fine • Tool

large item icon

Damage
Condition
Weight
Value

short description

comparison / equipped status
```

Important stats should be visually prominent.

Metadata should recede.

---

# 9. Refine Quality Styling

Keep the exact Ascension quality names:

```text
Basic
Fine
Superior
Exquisite
Masterwork
Epic
Legendary
```

Do not use conventional MMO rainbow rarity styling.

Express quality primarily through craftsmanship:

- cleaner metal edges
- refined border treatment
- engraving
- restrained teal/brass evolution
- richer but controlled Legendary framing

Legendary may use restrained gold/brass.

Epic should not simply become bright purple.

---

# 10. Refine Condition Styling

Condition should visually communicate:

- healthy
- worn
- damaged
- nearly broken
- broken

At Broken:

```text
BROKEN
```

must be unmistakable.

Use:

- condition bar
- texture wear
- crack/fracture treatment
- restrained warning color

Do not flash the whole interface red.

---

# 11. Create Final Button Family

Buttons should feel physically integrated with the rest of the UI.

Required states:

- default
- hover
- pressed
- selected where applicable
- disabled

Use:

- dark metal/leather body
- subtle highlight
- clear text
- restrained warm accent for major confirmation actions

Avoid generic rounded web buttons.

---

# 12. Create Final Tab Family

Tabs should appear physically connected to their panel.

Selected tabs should appear:

- slightly raised
- clearer
- visually connected to the content below

Inactive tabs recede.

Disabled tabs remain legible but unavailable.

---

# 13. Create the Visual Style Sheet

Create one dedicated visual reference frame containing:

## Colors

- background
- panel
- parchment
- teal focus
- amber
- brass/gold
- warning
- broken
- disabled

## Typography

- screen title
- panel title
- item title
- body
- metadata

## Components

- button states
- tab states
- slot states
- condition states
- quality states
- tooltip
- scrollbar
- modal

This should become the visual source of truth for later Phaser implementation.

---

# 14. Create a Component Showcase Frame

Show side-by-side examples of:

- inventory slot
- equipment slot
- quick slot
- item list row
- recipe row
- item detail card
- condition bar
- weight bar
- button
- tab
- tooltip
- modal

Use the same visual system as the actual screens.

---

# PASS 1 Deliverables

Produce:

1. Character / Inventory — final hero version
2. Character / Inventory — selected equipment state
3. Character / Inventory — broken equipment example
4. Global Visual Style Sheet
5. Component Showcase

Do not work on Trader or HUD in this pass.

Do not touch gameplay/model files.

---

# PASS 2 — Repair + Trader Visual Pass

## Goal

Make Repair / Improve and Trader feel production-ready.

This pass is still visual only.

Do not change game rules.

---

# 1. Repair / Improve Hero Screen

Create a polished maintenance screen.

Recommended demo state:

```text
Iron Axe
Fine
Condition 42%
```

Show:

- selected item
- current quality
- next quality
- current condition
- repair requirement
- improvement requirement
- Repair action
- Improve action

The screen should feel like equipment is sitting on a real work surface.

---

# 2. Give Repair a Workbench Feel

Use:

- dark wood
- worn leather
- metal hardware
- tool marks
- restrained warm light

The item should feel physically placed in a maintenance workspace.

Do not turn it into a generic settings panel.

---

# 3. Differentiate Repair and Improve

Repair should feel:

- practical
- restorative
- grounded

Improve should feel:

- aspirational
- refined
- one step upward

Show quality progression visually:

```text
Fine → Superior
```

without using a flashy loot-upgrade effect.

---

# 4. Improve Broken State

Design a dedicated broken-item presentation.

Use:

- fractured condition bar
- damaged frame
- strong `BROKEN` label
- muted alert treatment

Keep it grounded.

No arcade flashing.

---

# 5. Build a Real Trader Screen

The current Trader placeholder must be replaced by a polished visual concept.

Start with:

> **Borin — Smith & Leatherworker**

Use:

- real merchant portrait
- merchant identity block
- Buy / Sell tabs
- merchant stock
- selected item
- price
- player gold
- quantity
- total
- purchase action

The screen should feel like talking to a person in a settlement, not using an online shop.

---

# 6. Merchant Identity Block

Recommended hierarchy:

```text
BORIN
Smith & Leatherworker
```

Include a small subtitle or descriptor.

Give the merchant portrait visual presence without consuming the entire screen.

---

# 7. Buy Mode

Focus visually on:

- merchant stock
- player gold
- selected item
- quantity
- total cost

The player should immediately understand:

> what am I buying and how much will it cost?

---

# 8. Sell Mode

Keep the same visual family, but shift emphasis toward:

- player inventory
- item being offered
- quantity for stackables
- sale total

Buy and Sell should feel related but not visually identical.

---

# 9. Quantity Modal

Create a compact production-ready quantity dialog.

Show:

- item
- unit price
- quantity stepper
- total
- confirm
- cancel

The total should be visually strongest.

The modal may resemble a small trade ledger or parchment slip.

---

# 10. Coin Presentation

Use a small restrained coin icon.

Avoid giant shiny gold values.

Currency should feel physical, not flashy.

---

# 11. Merchant Visual Identity

The screen architecture should support other merchants later.

## Borin

- smith tools
- leather/metal context
- rugged trade identity

## Eira

- herbs
- grain
- natural materials

## Sigrid

- potions
- subtle alchemical treatment

## Toren

- broad general trade identity

Do not create four completely different interfaces.

Reuse the same framework and vary portrait/header treatment.

---

# PASS 2 Deliverables

Produce:

1. Repair / Improve — Hero Version
2. Repair — Broken Item State
3. Repair — Maximum / Fully Repaired State
4. Trader Buy — Borin Hero Version
5. Trader Sell
6. Quantity Modal

Do not modify gameplay/model code.

---

# PASS 3 — HUD + Responsive + Final Consistency

## Goal

Finish the remaining presentation layer and make the entire UI system consistent.

This should be the last Figma visual pass unless a specific visual problem remains afterward.

---

# 1. Minimal HUD

Create a restrained gameplay HUD.

Include:

- Health
- Mana
- Stamina
- Quick Slots
- contextual interaction prompt
- optional day/time treatment if needed

The HUD should support the world rather than dominate it.

---

# 2. HUD Material Style

Use:

- compact crafted frames
- subtle dark backing
- restrained transparency
- thin bars
- small icons

Avoid:

- large MMORPG bars
- giant character portrait
- excessive ornament

---

# 3. Interaction Prompt

Create a small reusable prompt.

Examples:

```text
[E] Talk to Borin
```

```text
[E] Use Forge
```

Use:

- key-cap treatment
- concise action text
- small dark backing

Avoid giant banners.

---

# 4. Refine Quick Slots

Quick Slots should feel integrated with the HUD.

Support visual examples for:

- consumable
- weapon/tool
- empty
- selected
- disabled
- future cooldown overlay

They should remain readable without becoming the dominant visual element.

---

# 5. Tooltips

Create a final tooltip treatment for:

- item name
- type
- slot
- quality
- damage/armor
- weight
- value
- condition
- short description

Keep it compact and readable.

---

# 6. Item Comparison

Create a clear comparison treatment.

Example:

```text
Damage       28 → 34
Armor         4 → 6
Weight        3
Condition    83%
```

Use restrained up/down indicators.

Do not turn it into a financial dashboard.

---

# 7. Custom Scrollbars

Create a scrollbar style consistent with Ascension.

Use:

- thin carved track
- metal/leather thumb
- subtle hover state

Do not use default browser-style visuals.

---

# 8. Empty States

Create intentional empty-state text.

Examples:

```text
No items carried.
```

```text
No recipes available.
```

```text
Nothing here to sell.
```

Keep them brief and atmospheric.

---

# 9. Responsive 1920×1080

This is the primary full layout.

Use full spacing and complete composition.

---

# 10. Responsive 1600×900

Reduce:

- margins
- decorative whitespace
- optional ornament

Preserve:

- readable text
- major panels
- character presence
- action buttons

---

# 11. Responsive 1366×768

Do not simply shrink the entire 1920 layout.

Reduce decoration first.

Preserve:

- text readability
- icon readability
- character visibility
- action controls
- important stats

Show at least one actual 1366×768 adaptation.

---

# 12. Final Consistency Sweep

Verify the same visual rules are used across:

- Character
- Crafting
- Repair
- Trader
- HUD
- Tooltip
- Modal

Check:

- border thickness
- corner treatment
- typography
- button height
- slot size
- selected state
- disabled state
- scrollbar style
- parchment usage

The UI should feel like one system.

---

# 13. Motion Direction Reference

Provide visual/annotation guidance only.

Recommended feel:

## Screen Open

- soft fade
- slight upward motion
- restrained 150–250ms feel

## Item Selection

- small highlight transition

## Tooltip

- fast fade

## Craft / Repair Confirmation

- restrained pulse or flash

Avoid:

- bouncing
- elastic motion
- spinning
- exaggerated particle effects

---

# PASS 3 Deliverables

Produce:

1. Minimal Gameplay HUD
2. Interaction Prompt
3. Tooltip Examples
4. Item Comparison Example
5. 1920×1080 Character screen
6. 1600×900 Character screen
7. 1366×768 Character screen
8. Final cross-screen consistency presentation

---

# Hard Rule for All Passes

Do not modify:

```text
src/model
src/data
recipes
crafting logic
inventory logic
equipment ownership
combat formulas
save logic
merchant economy
Phaser version
```

If a screen needs data, use display-only mock state.

This effort is now about:

> **what Ascension looks like**

not:

> **how Ascension calculates gameplay**

---

# Final Visual Definition of Done

The Figma/design phase is complete when:

- actual Ascension character art is used
- letter placeholders are gone
- item icon family is coherent
- panel system feels finished
- typography is readable
- quality styling is restrained and distinctive
- condition styling is clear
- Repair looks production-ready
- Trader looks production-ready
- merchant identity is visible
- quantity modal is polished
- HUD is restrained
- responsive layouts are demonstrated
- style sheet exists
- component showcase exists
- all screens visually belong to the same game
- the design looks specifically like Ascension rather than generic fantasy UI

At that point, stop iterating in Figma.

Use the resulting visual system as a handoff/reference for implementation in the real Ascension repository.
