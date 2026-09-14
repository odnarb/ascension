# Ascension UI — Production Visual Pass Brief

## Objective

This pass is **purely visual**.

Do **not** spend this pass changing gameplay logic, data modeling, crafting rules, repair rules, economy rules, save behavior, or Phaser architecture.

The purpose of this pass is to turn the current functional UI prototype into a **production-quality visual UI system** for Ascension.

The correct boundary is:

> **Figma / design prototype owns visual direction and interaction presentation.**

> **The real Ascension repo owns gameplay rules and system logic.**

So this pass should improve what the player **sees, reads, clicks, and feels**, while using demo/mock state where needed.

---

# What This Pass Is Allowed To Change

This pass should focus on:

- layout polish
- screen composition
- final art direction
- panel design
- slot design
- button design
- tabs
- item icons
- merchant portraits
- character artwork
- typography
- visual hierarchy
- spacing
- hover / selected / disabled states
- quality and condition presentation
- tooltip presentation
- comparison presentation
- quantity modal design
- Quick Slot presentation
- responsive layout behavior
- visual consistency across all screens

This pass may use placeholder/mock values for display.

---

# What This Pass Must NOT Change

Do **not** treat the Figma prototype as the source of truth for:

- crafting formulas
- repair material rules
- improvement rules
- gold logic
- merchant stock logic
- combat formulas
- save compatibility
- item balance
- progression requirements
- inventory ownership model
- equipment identity model
- Phaser version choice
- actual game-state architecture

If a screen needs data to look complete, use representative mock data, but do not invent or lock in gameplay rules here.

---

# Visual Goal

Create a **final visual pass** that makes the UI feel like a finished Ascension interface rather than a prototype.

The UI should feel:

- grounded
- premium
- readable
- tactile
- old-world
- hand-crafted
- atmospheric
- coherent

The visual tone should communicate:

> **Survive → Craft → Build → Develop → Ascend**

not:

- flashy MMO UI
- mobile fantasy UI
- neon rarity UI
- generic dark dashboard
- direct Skyrim clone

---

# Core Visual Identity

Ascension should visually emphasize:

- dark forged iron
- weathered wood
- worn leather
- parchment
- muted teal cloth
- warm amber light
- restrained brass/gold accents
- rugged fantasy realism
- subtle mountain / ascent motifs

The UI should feel as if it belongs in the same world as the painted Ascension concept art.

---

# Style Guardrails

## Use

- layered dark panels
- soft warm highlights
- teal accents for selection/focus
- metal and leather framing
- parchment detail areas
- restrained ornament
- strong readability
- clean hierarchy
- selective glow only when truly needed
- subtle texture
- painted/fantasy iconography

## Avoid

- neon borders
- excessive bloom
- glossy game-store look
- giant ornamental clutter
- too much frame thickness
- generic web-app card layouts
- direct Elder Scrolls mimicry
- overuse of magical runes
- modern sci-fi UI
- tiny text
- icon inconsistency

---

# Primary Deliverable

Produce a **complete visual design pass** for Ascension UI using the current screen set, treating gameplay data as illustrative only.

The end result should look like a finished UI style system ready to be recreated inside Phaser.

---

# Required Screens

Create polished high-fidelity visual screens for the following.

## 1. Character / Inventory

This is the core identity screen.

It should visually communicate:

- the adventurer
- equipment
- carried possessions
- item details
- condition
- quality
- comparison
- weight burden

This screen should feel like the player is outfitting a real traveler.

### Must Visually Include

- large character presentation
- all required equipment slots
- inventory grid
- item details panel
- carry-weight panel
- quick-slot assignment zone
- item comparison area or comparison treatment
- condition visualization
- quality visualization

---

## 2. Crafting — Forge

This is the main creation screen.

It should feel like the player is standing at a forge and preparing crafted gear or materials.

### Must Visually Include

- strong forge identity/header
- station tabs or filters
- recipe category area
- recipe list
- selected recipe detail
- required ingredients
- output item preview
- craft action button
- availability / insufficiency styling

Make this feel tactile and production-worthy.

---

## 3. Processing — Tanning Rack / Smelter

These can share the same screen architecture as Crafting, but must have a distinct station identity.

### Tanning Rack Feel

- hide/leather processing
- organic material
- rugged workshop feel

### Smelter Feel

- ore/metal refinement
- heat/ember/metal feel
- slightly heavier industrial fantasy tone

You may create two separate polished frames, or one shared layout with clear station-specific variants.

---

## 4. Equipment Maintenance — Repair / Improve

This is one of the most important visual additions.

The maintenance screen should feel like equipment matters.

The player should immediately understand:

- what item is selected
- how damaged it is
- how much improvement it has
- what will happen after repair/improvement
- whether the item is broken
- what material is required

### Must Visually Include

- selected equipment display
- current quality
- next quality
- current condition
- repair material panel
- improvement material panel
- Repair action
- Improve action
- broken-state presentation
- fully repaired-state presentation

This screen should feel more premium and focused than the prototype.

---

## 5. Trader — Buy

This screen should feel like interacting with a merchant in a fantasy settlement.

It should not feel like an online store.

### Must Visually Include

- merchant portrait
- merchant identity block
- merchant specialization
- buy tab
- merchant stock list
- selected item detail
- unit price
- quantity selection
- total price
- player gold
- confirm / cancel or purchase controls

The merchant should feel like a person, not a database.

---

## 6. Trader — Sell

Same family as Buy, but clearly communicating:

- the player is offering goods
- stack quantity for materials
- unique equipment as single-item sales
- sale total
- player inventory context

Buy and Sell should feel like sibling modes of the same screen, not identical duplicates.

---

## 7. Minimal Gameplay HUD

Create a final visual pass for the in-game HUD.

This should remain restrained.

### Must Visually Include

- Health
- Mana
- Stamina
- Quick Slots
- contextual interaction prompt
- day/time display if shown
- optional minimal currency display only if appropriate

The HUD must not overwhelm the world art.

This should feel like a quiet companion to gameplay, not a dominant overlay.

---

# Character Visual Direction

Use the actual Ascension hero look rather than abstract geometry.

Preserve the established visual identity:

- teal cloak
- dark leather tunic
- hood
- belts
- bracers
- substantial boots
- broad lower body
- grounded proportions
- weathered adventurer look

Do not redesign the character into:

- a generic anime hero
- a thin rogue stereotype
- a shiny MMORPG avatar
- a hyper-armored knight unless specifically shown as equipment context

The character should feel like the same Ascension adventurer shown in the existing concept references.

---

# Merchant Visual Direction

Merchant portrait blocks should support distinct visual identities.

## Toren

General merchant.

Tone:
- practical
- trustworthy
- broad inventory

## Eira

Herbs / grain / gatherables.

Tone:
- natural
- apothecary / herbal
- plant-forward

## Sigrid

Potions.

Tone:
- more refined
- subtle alchemical feel
- not too magical/neon

## Borin

Tools / weapons / leatherworking goods.

Tone:
- rugged
- smith/tradesman
- practical strength

Each merchant screen should preserve the same layout framework while changing portrait treatment and header identity.

---

# Item Icon Direction

Replace letters and symbolic placeholders with a proper Ascension item icon family.

## Required Categories

- weapons
- tools
- armor
- food
- potions
- materials
- jewelry
- ore/ingots
- hides/leather

Icons should be:

- readable at small size
- stylistically unified
- painterly or textured where appropriate
- not emoji-like
- not generic mobile-game loot icons
- clear in silhouette first

The icon family should look coherent across all screens.

---

# Panel System

Create a production-looking panel family that can later be recreated as Phaser assets.

The visuals should suggest:

- reusable dark metal/leather containers
- parchment detail areas
- inset content zones
- consistent border logic
- restrained decoration

## Required Panel Families

- dark primary panel
- parchment info panel
- tooltip panel
- modal/confirmation panel
- selected detail panel
- merchant panel
- maintenance panel

Do not flatten the whole UI into one giant background painting.

Think in terms of modular panels even while producing high-fidelity mockups.

---

# Slots and Item Cells

Create a refined visual system for:

- inventory slots
- equipment slots
- quick slots
- crafting ingredient cells
- trader item rows

## Slot States

Each type should visually support:

- empty
- filled
- selected
- hover
- equipped
- broken
- disabled

The slot system should feel tactile and intentional.

Selected state should feel clear without being loud.

---

# Buttons and Tabs

Create a finished visual family for:

- primary action buttons
- secondary buttons
- destructive/cancel buttons if needed
- top-level navigation tabs
- category tabs
- station tabs
- Buy/Sell tabs

## States

Support visually:

- default
- hover
- pressed
- selected
- disabled

The button family should feel coherent with the slot and panel system.

---

# Typography

This pass should finally correct typography to a production-ready hierarchy.

The UI must be clearly readable.

## Visual Font Roles

Use one strong display/fantasy role for:

- screen titles
- important labels
- merchant names
- section headings

Use one readable body/UI role for:

- item details
- recipe requirements
- values
- inventory quantities
- tooltips
- descriptions

## Final Target Scale at 1920×1080

- screen titles: 32–40 px
- panel titles: 24–30 px
- item names: 20–24 px
- body text: 16–18 px
- metadata: 14–16 px

Important gameplay text should generally not go below **14 px**.

Do not solve density problems by shrinking text.

---

# Visual Hierarchy Rules

Every screen should clearly answer, at first glance:

1. What screen am I on?
2. What is currently selected?
3. What can I do next?
4. What does it cost / require?
5. What changes if I confirm?

This should be obvious before the player reads every number.

---

# Quality Presentation

Quality must be visually clear, but restrained.

Use the Ascension quality progression:

- Basic
- Fine
- Superior
- Exquisite
- Masterwork
- Epic
- Legendary

Do not default to generic bright MMO rarity colors.

Preferred escalation:

- subtle material refinement
- teal accent evolution
- brass/gold refinement
- slightly stronger premium treatment at higher tiers

The item itself should remain more important than the label.

---

# Condition Presentation

Condition should be visually excellent in this pass.

It needs to communicate at a glance:

- healthy
- worn
- damaged
- nearly broken
- broken

Use:

- a clean condition bar
- percentage treatment
- broken-state styling
- disabled/alert styling where appropriate

The broken state should feel visually serious.

---

# Item Comparison Presentation

Create a more polished comparison treatment.

The player should easily see:

- current item
- compared item
- what goes up
- what goes down

Use:

- visual grouping
- restrained color cues
- clear arrows/deltas
- readable stat layout

Avoid spreadsheet clutter.

---

# Weight / Carry Burden Presentation

Carry weight should feel like part of survival/crafting play, not an afterthought.

Create a clear, elegant visual treatment for:

- current weight
- max capacity
- burden state

Example styling goal:

```text
42.6 / 100 lb
```

with a bar/treatment that fits the rest of the UI.

---

# Quantity Modal

Create a polished modal/dialog for buy/sell and similar quantity interactions.

It should show:

- selected item
- unit price
- quantity stepper
- total price
- confirm
- cancel

This should feel production-ready and not like a prototype pop-up.

---

# Tooltips

Create final visual tooltips supporting:

- item name
- type
- slot
- quality
- damage/armor
- weight
- value
- condition
- short description

Keep tooltips readable and compact.

---

# Quick Slots

Create a polished quick-slot visual treatment.

These should feel integrated with the overall UI family.

Quick Slots should support:

- consumables
- tools
- weapons
- selected state
- empty state
- disabled state
- future cooldown overlay

The quick-slot bar should not dominate the rest of the interface.

---

# Responsive Visual Targets

Create visual behavior references for at least:

- 1920×1080
- 1600×900
- 1366×768

The UI should preserve hierarchy and readability across all three.

Do not simply scale everything down until it becomes cramped.

Show deliberate layout adaptation where needed.

---

# Deliverables

## Required Final Visual Frames

Create polished frames for:

1. Character / Inventory
2. Forge Crafting
3. Tanning Rack Processing
4. Smelter Processing
5. Repair / Improve
6. Trader — Buy
7. Trader — Sell
8. Minimal Gameplay HUD

## Required Visual System Frame

Also create one presentation frame that shows the visual system:

- panel styles
- slot styles
- button states
- tab states
- typography hierarchy
- icon samples
- quality examples
- condition examples

---

# Important Process Rule

This pass should ask:

> “Does this look and feel like finished Ascension?”

Not:

> “Did we invent more underlying game logic?”

Visual polish, clarity, and coherence are the entire goal.

---

# Definition of Success

This pass is successful when:

- the UI no longer looks like a prototype
- the screens feel cohesive
- the character feels like Ascension
- the merchants feel like real people in the world
- item icons are no longer placeholder letters
- paneling and slots look production-worthy
- typography is clearly readable
- quality and condition are clearly expressed
- Trader and Maintenance feel visually complete
- the HUD feels minimal and elegant
- the visual system feels ready to hand off for Phaser implementation

At that point, the Figma/design side of Ascension UI should be close to done.

The remaining work should then happen in the real Ascension repo during implementation and testing.
