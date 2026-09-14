# Ascension UI Review & Corrections

## Overall Assessment

The Figma output is useful as an **interactive UI direction prototype**, but it should not yet be treated as the production Ascension UI system.

It did several things well:

- Established a dark fantasy visual direction.
- Used iron, leather, parchment, teal, and warm amber tones effectively.
- Created a functioning Phaser-rendered interface rather than relying on HTML overlays.
- Established basic inventory and crafting interaction.
- Demonstrated that this style can work inside the game engine.

However, the current result is closer to a **UI prototype / proof of concept** than a reusable Ascension design system.

It should be preserved as:

> **Ascension UI Prototype v0**

The next pass should focus on the real Ascension mechanics, reusable Phaser components, actual game assets, larger typography, and task-focused screens.

---

# 1. Character Equipment Must Be the Centerpiece

The Character screen should place much more emphasis on the player's equipment.

The current version mostly shows:

- character
- basic stats
- inventory

Instead, the player character should be surrounded by visible equipment slots.

## Required Core Slots

- Head
- Chest
- Hands
- Legs
- Feet
- Right Hand
- Left Hand
- Necklace
- Ring 1
- Ring 2

Future-compatible slots can also be visually accounted for:

- Cloak
- Belt
- Backpack
- Trinket

The character should be significantly larger on screen.

Equipment slots should visually surround the character so the relationship between the character and the equipped item is obvious.

### Important distinction

**Hands armor is not the same thing as Left Hand / Right Hand.**

For example:

- Gloves → Hands armor slot
- Axe → Right Hand
- Shield → Left Hand

Spells or abilities may also eventually occupy hand assignments without being physical inventory objects.

---

# 2. Remove the Invented MMO Rarity System

The current prototype defines:

- Common
- Uncommon
- Rare
- Epic

This should be removed.

Ascension already has an equipment quality system:

1. Basic
2. Fine
3. Superior
4. Exquisite
5. Masterwork
6. Epic
7. Legendary

Quality should remain separate from:

- rarity
- enchantment
- condition
- item type

Do not turn Ascension into a generic green / blue / purple loot system.

## Suggested visual treatment

Quality should escalate subtly.

### Basic
Plain iron / neutral border.

### Fine
Small teal accent.

### Superior
Stronger teal detailing.

### Exquisite
Brass or gold detail.

### Masterwork
Refined engraved treatment.

### Epic
Very subtle luminous accent.

### Legendary
Distinct premium treatment without becoming neon.

The actual item artwork and name should remain more visually important than its quality decoration.

---

# 3. Use Actual Ascension Item Data

The current prototype invents several items and statistics.

For example, it currently contains things such as:

> Iron Woodcutter's Axe  
> Attack +12  
> Gathering +25

That does not match the current Ascension data.

The UI should use real items from the Ascension item catalog wherever practical.

For example:

## Iron Axe

- Category: Tool
- Slot: Right Hand
- Weight: 2.5 lb
- Base value: 58
- Damage: 28

The same principle applies to recipes.

The prototype currently invents crafting ingredients such as:

- Pine Logs
- Granite
- Rope

Instead, use the actual recipe definitions.

Example:

## Stone Axe

Requires:

- 2 Stone
- 1 Timber
- 1 Leather Strip

Station:

- Hand Crafting

Using real game data now will make the UI prototype much more useful when it is transferred into the actual Ascension codebase.

---

# 4. Use Pounds, Not Kilograms

The current prototype shows:

> 42.6 / 85 kg

Ascension currently uses **pounds**.

The base carrying capacity is:

> **100 lb**

Item catalog weights are also defined in pounds.

The UI should therefore use:

> 42.6 / 100 lb

or another value coming directly from the game model.

Do not introduce unit conversions only for UI presentation.

---

# 5. Crafting Should Be Station-Oriented

The current Crafting screen behaves too much like one universal crafting menu.

Ascension already has distinct crafting stations.

## Current Stations

### Hand Crafting
Used for basic items and starter equipment.

### Forge / Anvil
Used to create:

- weapons
- armor
- jewelry
- building fittings

### Workbench
Used for:

- armor repair
- armor improvement

### Grindstone
Used for:

- weapon repair
- tool repair
- weapon improvement
- tool improvement

### Tanning Rack
Used for:

- hides → leather sheets
- hides → leather strips
- leather sheets → leather strips

### Smelter
Used for:

- ore → ingots
- bronze processing
- iron processing

Future systems may include:

- Alchemy Table
- Arcane Table

Each physical crafting station should open the appropriate interface.

This creates a stronger sense that the player is interacting with the actual world rather than opening a universal crafting database.

---

# 6. Add Repair and Improvement

Repair and improvement are important parts of the Ascension equipment loop and are currently missing.

Equipment should visually support:

- Quality
- Condition
- Broken state
- Repair
- Improvement

## Condition

Range:

> 0–100%

Examples:

> Condition: 100%

> Condition: 74.3%

> BROKEN

Do not visually round something like 99.9% to 100%.

## Broken Equipment

Broken equipment should:

- remain equipped
- remain in inventory
- retain its identity
- retain its weight
- remain repairable

It should not silently disappear or unequip.

## Repair Interface

Show:

- Current Condition
- Required Material
- Repair Cost
- Repair button

At full condition:

> Fully Repaired

The Repair button should be disabled.

## Improvement Interface

Show:

- Current Quality
- Next Quality
- Required Material
- Crafting requirement
- Improve button

Improving an item should also restore its condition.

This could become one of Ascension's strongest character progression interfaces.

---

# 7. Trader UI Still Needs to Be Implemented

The prototype includes a Trader tab, but it does not currently implement the trader system.

Trading is a major Ascension interface and should get its own focused screen.

## Trader Layout

### Left
Merchant identity.

Include:

- portrait
- name
- role
- trust / relationship information if relevant

### Center
Merchant inventory.

### Right
Player inventory / transaction panel.

## Required Tabs

- Buy
- Sell

Potential future:

- Buyback

## Merchant Roles

Ascension already has different merchant identities.

### Toren
General merchant.

### Eira
Herbs, berries, and grain.

### Sigrid
Healing and mana potions.

### Borin
Tools, weapons, and leatherworking materials.

The functional trade interface should be reusable while merchant presentation changes.

---

# 8. Trading Needs Quantity Transactions

Selecting an item should not immediately buy or sell it.

Instead, open a quantity control.

Example:

## Buy Iron Ingots

Quantity:

`[-] 4 [+]`

Unit Price:

`13 coin`

Total:

`52 coin`

Buttons:

- Confirm
- Cancel

Buying should default to:

> 1

Selling stackable items can default toward the amount held.

Unique equipment should sell one identified item at a time.

The trader UI should maintain scroll position and focus after a transaction instead of jumping the entire list.

---

# 9. Typography Is Too Small

This is one of the clearest visual problems in the current implementation.

The prototype contains many text sizes around:

- 7 px
- 8 px
- 9 px
- 10 px
- 11 px
- 12 px

That is much too small for a desktop game targeting 1920×1080.

## Recommended minimums

### Screen title
32–40 px

### Panel title
24–30 px

### Item title
20–24 px

### Normal UI text
16–18 px

### Secondary metadata
14–16 px

Important gameplay information should generally not fall below:

> **14 px at 1920×1080**

Rather than shrinking the text to fit more information, reduce the amount of information shown simultaneously.

---

# 10. Use Actual Ascension Artwork

The prototype includes some Ascension concept images, but the runtime interface does not actually use the character artwork.

The current player representation is mostly made from simple Phaser primitives.

That is acceptable for a functional prototype, but the next visual pass should use the actual Ascension visual identity.

Use the existing painted character art as the reference for:

- proportions
- clothing
- teal cloak
- leather equipment
- boots
- body mass
- character silhouette

The current male human appearance should remain consistent with the approved adventurer artwork.

Do not redesign the character simply because the UI needs a paper doll.

---

# 11. Replace Emoji With Real UI Icons

The prototype currently uses text / emoji symbols for many interface elements.

Examples include symbols for:

- attack
- armor
- movement
- weight
- crafting

These should eventually be replaced.

Emoji:

- vary across operating systems
- vary across fonts
- do not visually match Ascension
- are difficult to control stylistically

Ascension should have its own icon family.

Suggested categories:

- Damage
- Armor
- Health
- Mana
- Stamina
- Weight
- Gold
- Weapon
- Shield
- Tool
- Food
- Materials
- Jewelry
- Crafting
- Repair
- Improve
- Condition
- Quality

Icons should share:

- line weight
- silhouette language
- proportions
- tonal treatment

A restrained forged-metal / parchment icon family would fit the game well.

---

# 12. Build Real Phaser UI Assets

The current interface is primarily drawn using Phaser graphics primitives.

That is good for prototyping, but the production UI needs reusable texture assets.

Create exportable components for:

## Panels

- Dark panel
- Parchment panel
- Tooltip panel
- Modal panel

Each should support 9-slice construction.

For example:

```text
panel-dark/
  corner-tl
  corner-tr
  corner-bl
  corner-br
  edge-top
  edge-bottom
  edge-left
  edge-right
  center