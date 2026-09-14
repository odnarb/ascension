PROJECT
Ascension — Game UI System

TARGET
Desktop-first fantasy RPG interface intended to be implemented in Phaser 3 + TypeScript.

The UI must not be designed like a website or ordinary application.
It should feel like a premium fantasy RPG interface inspired by the usability and restraint of games such as Skyrim, while having an original Ascension identity.

Do not directly copy Skyrim layouts, ornamentation, icons, typography, or interaction patterns.

ART DIRECTION

Ascension uses detailed painted isometric fantasy art with:

- grounded natural materials
- dark wood
- worn leather
- forged iron
- parchment
- stone
- muted teal cloth
- warm amber firelight
- restrained gold/brass details
- subtle cool blue/teal interaction highlights

The UI should look handcrafted rather than magical-tech.

Avoid:
- excessive glowing borders
- neon fantasy colors
- glossy mobile-game UI
- overly ornate MMORPG framing
- giant decorative frames that consume playable space
- modern SaaS-looking cards
- glassmorphism
- excessive gradients
- excessive particle effects

The primary impression should be:
rugged, grounded, old-world, readable, tactile, lived-in.

LIGHTING
Assume warm upper-left environmental lighting consistent with the game's artwork.

BASE CANVAS

Create the primary desktop design at:

1920 × 1080
16:9

Also create responsive layout references for:

1600 × 900
1366 × 768

Keep the game HUD and interactive controls within a safe region approximately 48 px from the outer edge at 1920 × 1080.

Design using modular panels so Phaser can scale and reposition them without stretching painted decoration.

Do NOT rely on browser-style responsive reflow.
Think in terms of anchored game UI regions.

--------------------------------------------------
FIGMA FILE STRUCTURE
--------------------------------------------------

Create pages:

00 — Foundations
01 — Components
02 — Character + Inventory
03 — Crafting
04 — Trading
05 — Item Inspection
06 — HUD + Quick Slots
07 — Interaction States
08 — Phaser Export Reference

--------------------------------------------------
FOUNDATIONS
--------------------------------------------------

Create Figma variables/tokens for:

COLORS

Background / Void
#0B0D0D

Panel Dark
#141817

Panel Raised
#1B211F

Iron Dark
#242725

Iron Mid
#3A3E39

Parchment Base
#D8C6A2

Parchment Light
#E7D7B8

Leather Dark
#3B281C

Leather Mid
#65442D

Ascension Teal Dark
#183A3D

Ascension Teal
#28636A

Ascension Teal Highlight
#4A9294

Warm Gold
#C59A55

Fire Amber
#D98631

Positive
#6FA45E

Negative
#B95648

Warning
#C49242

Text Primary Light
#E8DEC9

Text Secondary Light
#BEB39D

Text Dark
#29251E

Disabled
#6D6C64

Do not treat item quality as generic MMO rarity unless specifically required.
Quality is a separate equipment attribute.

--------------------------------------------------
TYPOGRAPHY
--------------------------------------------------

Use two font roles:

DISPLAY / FANTASY
A readable old-style serif suitable for:
- screen titles
- section titles
- item names
- major labels

BODY / UI
A highly readable serif or humanist font suitable for:
- stats
- descriptions
- quantities
- controls
- tooltips

Minimum practical target sizes at 1920 × 1080:

Screen title: 32–40
Panel title: 24–30
Item title: 20–24
Body: 16–18
Metadata: 14–16
Do not design important gameplay text below 14 px.

Text must remain readable over game art.

--------------------------------------------------
SPACING
--------------------------------------------------

Base spacing scale:

4
8
12
16
24
32
48

Common UI hit target:
minimum 44 × 44

Inventory slot:
64 × 64 default

Large equipment slot:
72 × 72

Quick slot:
68 × 68

Use larger slots for primary weapons where appropriate.

--------------------------------------------------
BORDERS AND PANELS
--------------------------------------------------

Build panels from reusable pieces.

Do not create every panel as one flattened painting.

Create:

Panel / Dark
Panel / Parchment
Panel / Merchant
Panel / Tooltip
Panel / Modal

Use:
- 9-slice-compatible corners
- separate edge decoration
- separate corner decoration
- separate background fill

The Phaser implementation should be able to use:
NineSlice
or
repeatable center/edge textures.

Do not stretch engraved corners.

Decorative corners should be optional.

--------------------------------------------------
CORE COMPONENT LIBRARY
--------------------------------------------------

Build reusable Figma components for:

Button / Primary
Button / Secondary
Button / Destructive
Button / Icon
Button / Tab

States:
Default
Hover
Pressed
Disabled
Focused
Selected

Slot / Empty
Slot / Filled
Slot / Equipped
Slot / Selected
Slot / Broken
Slot / Disabled

Slot content must support:

Item icon
Stack count
Quality marker
Condition indicator
Equipped marker

Build:

Equipment Slot
Inventory Slot
Quick Slot
Recipe Row
Merchant Row
Ingredient Requirement
Stat Row
Comparison Stat Row
Progress Bar
Condition Bar
Weight Bar
Quantity Stepper
Tabs
Category Row
Tooltip
Context Menu
Confirmation Modal

--------------------------------------------------
CHARACTER + EQUIPMENT SCREEN
--------------------------------------------------

Design this as the primary character management interface.

Overall layout:

LEFT 35–40%
Character paper doll

CENTER 35–40%
Inventory

RIGHT 20–30%
Selected item information

Character should be a large painted Ascension character, not a tiny avatar.

Surround the character with equipment slots.

CORE IMPLEMENTED SLOT MODEL:

Head
Chest
Hands
Legs
Feet
Right Hand
Left Hand
Necklace
Ring 1
Ring 2

Support visual concepts for future slots without making them mandatory:

Cloak
Belt
Backpack
Trinket

Clearly distinguish:

BODY EQUIPMENT

from

ACTION HANDS

Hands armor is not the same thing as left/right hand action slots.

A shield belongs in the Left Hand action slot.

Weapons/tools/spells may be assigned to hand slots.

Character screen should show:

Name
Race
Level
Health
Mana
Stamina
Armor
Damage
Carry Weight

Do not overwhelm the character panel with secondary numbers.

--------------------------------------------------
INVENTORY
--------------------------------------------------

Inventory should use a grid.

Include category tabs:

All
Weapons
Armor
Tools
Materials
Food
Jewelry

Support:

Search
Sort
Carry weight
Current / maximum weight

Base carry capacity should visually support:

100 lb

Inventory materials stack.

Equipment pieces remain individually identifiable even when similar pieces are visually grouped.

Selected item details should support:

Item Name
Quality
Condition
Count
Unit Weight
Total Weight
Coin Value
Damage
Armor
Equipment Slot
Equipped status

Condition:

0–100%

At 0:
display BROKEN

Broken items remain visible and identifiable.

--------------------------------------------------
QUALITY
--------------------------------------------------

Support these equipment quality levels:

Basic
Fine
Superior
Exquisite
Masterwork
Epic
Legendary

Do NOT automatically use bright MMO rarity colors.

Prefer subtle visual escalation:

Basic
simple iron/neutral

Fine
small teal accent

Superior
stronger teal detail

Exquisite
brass/gold accent

Masterwork
more refined engraved treatment

Epic
subtle luminous accent

Legendary
distinct but restrained premium treatment

The item icon and name should remain more important than the quality decoration.

--------------------------------------------------
ITEM COMPARISON
--------------------------------------------------

When inspecting compatible equipment, display:

EQUIPPED

versus

SELECTED

Show only meaningful differences.

Examples:

Damage
Armor
Weight
Condition
Quality

Use:

green upward values
red downward values
neutral unchanged values

Avoid giant spreadsheet-style comparison panels.

--------------------------------------------------
QUICK SLOTS
--------------------------------------------------

Create a persistent quick-slot component.

Desktop reference:

1 2 3 4 5 6 7 8

Support:

weapon
tool
potion
food
utility item
spell/ability

Selected slot receives restrained teal highlight.

Cooldown/status overlays should be possible.

--------------------------------------------------
CRAFTING
--------------------------------------------------

Crafting should feel contextual to a physical station.

Create separate station identity while reusing the same UI architecture.

Stations:

Hand Crafting
Forge / Anvil
Workbench
Grindstone
Tanning Rack
Smelter

Future-compatible:

Alchemy Table
Arcane Table

Main crafting layout:

LEFT
Recipe categories

CENTER
Recipe list

RIGHT
Selected recipe / output

Selected recipe should display:

Item image
Item name
Description
Output quantity
Required station
Required ingredients
Owned / Required quantity
Resulting quality
Relevant damage / armor
Weight
Craft button

Ingredient row example:

Iron Ingots
2 / 2

Timber
5 / 1

Leather Strips
0 / 1

Green = sufficient
Red = insufficient

The craft action should be visually obvious.

Do not show fake crafting timers.

Crafting occurs per action/click in the current design.

--------------------------------------------------
PROCESSING
--------------------------------------------------

Use the same architecture for:

Tanning

Hide → Leather Sheet

Hide → Leather Strips

Leather Sheet → Leather Strips


Smelting

Copper Ore → Copper Ingot

Tin Ore → Tin Ingot

Copper + Tin → Bronze

Iron Ore → Iron Ingot

Make the conversion relationship obvious.

--------------------------------------------------
REPAIR + IMPROVEMENT
--------------------------------------------------

Create an equipment maintenance view.

For selected equipment show:

Current Quality
Current Condition
Repair Material
Repair Cost
Improvement Material
Next Quality
Requirements

Actions:

Repair
Improve

Repair restores condition.

Improve:
restores condition
and advances quality one tier

At full condition:
Repair button disabled
Label:
Fully repaired

Broken equipment must still be shown as repairable.

--------------------------------------------------
TRADER
--------------------------------------------------

Trader UI should feel like interacting with a person, not opening an online shop.

Layout:

LEFT
Merchant identity / portrait

CENTER
Merchant stock

RIGHT
Player inventory / transaction information

Merchant portrait should use Ascension's painted NPC style.

Support tabs:

Buy
Sell

Potential Buyback area may be visually reserved but should not dominate.

Trader list row:

Item icon
Item name
Quality if equipment
Condition if equipment
Available quantity
Unit price

Player money should always be visible.

Selecting Buy or Sell opens a quantity interaction.

Quantity control displays:

Quantity
Unit price
Exact total

Buttons:

Confirm
Cancel

Buying defaults to:
1

Selling stackable materials can default toward held quantity.

Unique equipment sells one piece at a time.

The UI must retain list position and not jump unpredictably after a transaction.

--------------------------------------------------
MERCHANT PERSONALITY
--------------------------------------------------

Allow merchant-specific header art.

Examples from Ascension include:

Toren
General goods

Eira
Herbs / food resources

Sigrid
Potions

Borin
Weapons / tools / leatherworking supplies

Merchant identity should be visible,
but the functional trade UI should remain reusable.

--------------------------------------------------
TOOLTIPS
--------------------------------------------------

Tooltip must support:

Name
Quality
Type
Slot
Damage / Armor
Weight
Value
Condition
Short flavor description

Tooltip width:

320–380 px

Avoid giant tooltip walls.

Advanced information can open in a larger inspection panel.

--------------------------------------------------
INTERACTION MODEL
--------------------------------------------------

Character / Inventory:

Single click:
inspect

Double click inventory equipment:
equip primary compatible slot

Double click equipped gear:
unequip

Drag-and-drop:
may be visually supported,
but do not make it the only interaction.

Keyboard/controller interaction must remain possible.

Escape:
close panel / cancel transaction

Selected UI control should have a visible focus state.

--------------------------------------------------
HUD
--------------------------------------------------

Create a restrained gameplay HUD separate from menu screens.

HUD components:

Health
Mana
Stamina

Quick Slots

Optional contextual interaction prompt

Day / Time

Do not cover large areas of the game world.

The world art should remain dominant during normal gameplay.

--------------------------------------------------
ASCENSION-SPECIFIC VISUAL IDENTITY
--------------------------------------------------

Develop a visual motif that belongs specifically to Ascension.

Use:

mountain / ascending-line motifs
subtle split-ray or rising geometry
teal textile accents
brass navigation markers
forged iron structure

Avoid:
dragons
Nordic knotwork copied from existing franchises
Skyrim-style compass replicas
Elder Scrolls iconography
generic glowing runes everywhere

Ascension should read as:
survival → craft → develop → ascend

rather than:
ancient magic everywhere.

--------------------------------------------------
PHASER IMPLEMENTATION CONSTRAINTS
--------------------------------------------------

This design will be recreated in Phaser.

Therefore:

1. Every functional component should be separable.

2. Avoid baking text into textures.

3. Avoid baking item icons into frames.

4. Avoid giant full-screen flattened UI images.

5. Decorative panel artwork should have transparent backgrounds where practical.

6. Panel chrome should be exportable as:
corner
edge
center

7. Use 9-slice-compatible geometry.

8. Icons should fit consistent square bounds.

9. Design at whole-number pixel dimensions where practical.

10. Avoid one-pixel detail that disappears during scaling.

11. Allow UI scale adjustments without breaking hierarchy.

12. Create hover/selected/disabled states explicitly.

13. Do not assume CSS blur, backdrop filters, or DOM effects.

14. Anything visually important must be achievable using:
sprites
nine-slice textures
bitmap/vector-like icons
text
containers
masks
simple tweening
simple shaders only if absolutely necessary.

--------------------------------------------------
EXPORT GROUPS
--------------------------------------------------

Mark exportable art using naming conventions such as:

ui/panel/dark/corner-tl
ui/panel/dark/corner-tr
ui/panel/dark/edge-top
ui/panel/dark/edge-left

ui/slot/default
ui/slot/hover
ui/slot/selected
ui/slot/equipped
ui/slot/broken

ui/button/primary/default
ui/button/primary/hover
ui/button/primary/pressed
ui/button/primary/disabled

ui/icons/categories/weapons
ui/icons/categories/armor
ui/icons/categories/tools
ui/icons/categories/materials
ui/icons/categories/food
ui/icons/categories/jewelry

Do not export labels or numbers as artwork.

--------------------------------------------------
CREATE THESE FINAL SCREENS
--------------------------------------------------

Create polished 1920×1080 screens for:

Character + Inventory

Forge Crafting

Smelting / Processing

Repair + Improvement

Trader — Buy

Trader — Sell

Item Comparison

Minimal Gameplay HUD

Also create one presentation frame that shows the complete component library.

--------------------------------------------------
DESIGN PRIORITY

The order of importance is:

1. readability
2. interaction clarity
3. reusable system
4. Ascension identity
5. atmosphere
6. decoration

The UI should look beautiful because the system is coherent, not because every empty area is decorated.