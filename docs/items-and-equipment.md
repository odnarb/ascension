# Items, Equipment, Inventory, and Crafting

**Status:** retained subsystem requirements and documented prototype behavior. Numerical rules are provisional balance. The [master](story-and-progression.md) governs access and progression; [the catalog](item-catalog.md) holds item statistics and recipe quantities.

## Current implementation — September 13, 2026

`src/items.ts` contains the 59 documented items and 45 recipes. `src/equipment.ts` adapts the useful Figma Make inventory, stat, crafting, and maintenance patterns into the existing game state; no Figma screens or artwork are imported. Owned equipment has persistent UIDs, quality, condition, compatible slots, and weight. Inventory groups identical pieces without losing their identities. Its detail actions support alternate hands and rings.

The current playable recipe subset includes handcrafting, tanning, leather equipment, iron smelting, and iron equipment at the public forge. The September 13 decision replaces the three map copper deposits with iron, making iron armor the next material upgrade after leather. Two iron ore produce one ingot; existing catalog recipes, stats, weights, and maintenance costs remain authoritative. Iron crafting has the catalog's normal material requirements and no added creation-skill gate. Existing copper possessions, trading, and copper smelting are retained for older saves. Bronze/tin supply and broader shop access remain unfinished. Known equipment already present in a save remains usable and maintainable regardless of recipe visibility.

Workbench/grindstone actions validate proximity, materials, full repair, quality limits, and improvement XP in the model. Creation grants 5 crafting XP, processing grants none, and maintenance grants 2. The build menu exposes handcrafting and the catalog-correct stone axe; clubs and knives avoid a leather-dependent first weapon. Combat uses derived damage/armor and condition wear; carrying and matching-tool gathering use the documented formulas. The existing shield guard factor of `3 / 14` is retained from the surviving combat code, alongside armor mitigation; it is not newly settled balance.

Existing resource identifiers are preserved. Legacy rough-stone/shield/axe hand representations migrate to unique equipment, with exact save backups; see [save compatibility](save-compatibility.md). Spells remain separate hand modes, suspending a readied physical item's contribution until switched back. The September 24 campaign POC now retains possessions and mastery through boss-driven descendants and applies the documented provisional upkeep once. Death-driven prototype succession is disabled.

Cottage storage and food consumption are now implemented. Use E near a player-built cottage to transfer resource quantities or individual equipment; deposited equipment is unequipped, keeps its identity/quality/condition, and no longer contributes carried weight. Withdrawn equipment returns to the satchel. Grain, berries, and meat each restore up to 15 stamina from inventory (20 with Hearthkeeper); full stamina rejects consumption without spending food.

The September 24 continuation adds potion consumption, the campaign POC and U007’s approved Toren equipment market. Wider specialist shops and final recipe access remain unfinished. September 26 construction reserves field/cottage materials once and unlocks completion/storage after active work; see [world interactions](world-interactions.md#active-construction-and-crops). The following sections describe the broader intended subsystem, not a claim that every feature is delivered.

## Role in progression

The equipment loop is **gather → hunt → process → craft or buy → equip → repair/improve → trade**. Crafting is an available route to readiness, not a compulsory path for every character. Wealth can secure equipment and supplies while skills and the adventure still matter.

Iron is already known in the opening civilization. Material names do not define the campaign's age sequence. Opening recipe access, shop stock, deposit placement, personal skill access, and later technology unlocks still need a compatible design. No replacement unlock table is supplied here. Owned equipment and heirlooms remain accessible independently of recipe visibility.

## Statistics and terminology

| Category                  | Required data                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------------ |
| Armor                     | Armor points, weight in pounds, base coin value.                                                 |
| Weapons                   | Damage per hit, weight in pounds, base coin value.                                               |
| Tools                     | Damage per hit, weight in pounds, base coin value; gathering efficiency is separate.             |
| Materials and consumables | Stack count, weight per unit, base coin value per unit.                                          |
| Jewelry                   | Weight and base coin value; enchantment bonuses are not implemented in the documented prototype. |

Use **Damage** for offensive damage, **HP** for a living actor's health, and **Condition** or **Durability** for wear. Armor points are not attack damage. Quality, rarity, condition, and enchantment are separate concepts. Better equipment is not automatically lighter; weight belongs to the item definition.

## Inventory and carrying

The [September 27 output checks](first-age-loops.md) keep production within
existing save-format bounds: one billion per carried resource stack and 10,000
equipment identities across carried and stored items together. These are
technical limits; normal carrying weight and cottage-storage rules still apply.
Recipes check the whole output before consuming materials or allocating an ID.
Gathering, crop harvests, remains and first-age combat rewards likewise refuse
an output that cannot be retained, with no partial reducer reward. No items are
silently discarded. Ordinary attack costs already paid before a rejected damage
action are not refunded.

Inventory shows item types, quantities, individual details, comparison against the primary compatible slot, and total carried weight. Materials stack. Equipment retains unique identity, quality, and condition even when matching pieces are grouped for browsing.

Use `item name (quality) (count)`, such as `leather armor (basic) (2)` and `bronze axe (fine) (1)`. Materials use `leather sheets (6)` without an invented quality tier. Groups match item, quality, and condition; different condition values remain separate. Transfers and equipment changes act on an identified piece.

Carrying capacity starts at **100 lb**. Equipped gear contributes once to inventory counts and weight. Coins are weightless. Below or at capacity, movement has no overload penalty. Above capacity, the documented speed multiplier is `100 / carried_weight`, bounded to **35–100%** of normal speed.

Categories include weapons, armor, tools, materials, food, and jewelry. Selected details show count, unit and total weight, coin value, applicable damage/armor, quality, and condition. Equipping affects statistics but does not change in-world outfit artwork in the documented prototype.

## Equipment slots and interaction

| Slot                       | Equipment                                                          |
| -------------------------- | ------------------------------------------------------------------ |
| Head                       | Leather, bronze, or iron helmet.                                   |
| Chest                      | Leather tunic, displayed as Leather armor; bronze or iron cuirass. |
| Hands                      | Leather gloves or metal gauntlets.                                 |
| Legs                       | Leather leggings or metal greaves.                                 |
| Feet                       | Leather or metal boots.                                            |
| Left hand / right hand     | Compatible weapon, tool, shield, or assigned spell.                |
| Necklace / ring 1 / ring 2 | Jewelry.                                                           |

Gloves and boots are pairs occupying one armor slot. Armor hands are distinct from left/right action slots. A spell is an assigned ability, not a physical inventory item. Belts/cloaks as additional equipment slots, spear reach, and two-handed restrictions remain future work; documented weapons and spears use one hand.

Single-click to inspect. Double-click backpack equipment to equip its primary slot, replacing the prior piece; double-click equipped gear or a filled paper-doll slot to unequip. Replaced items remain in the pack. Equipped pieces show **Equipped · slot** and receive inspection priority in a matching group. Explicit detail buttons support keyboard users and alternate hand/ring slots.

## Quality and condition

Player-facing quality progression:

**Basic → Fine → Superior → Exquisite → Masterwork → Epic → Legendary**

Indices run from 0 through 6. Standard is an equivalent name for Basic, not another tier. New crafted or purchased equipment has Basic quality and 100% condition.

Condition ranges from 0 to 100. Show pristine condition as 100%; truncate worn condition to one decimal so 99.9% is not displayed as 100%. Fully repaired equipment has a disabled Repair button and a Fully repaired status; model-level validation must also reject unnecessary repair.

### Provisional combat and wear rules

For positive condition, effective armor or damage is:

```text
round(base_stat × (1 + 0.2 × quality_index) × (0.4 + 0.6 × condition / 100))
```

At 0% condition the item's contribution becomes zero. Incoming damage is multiplied by:

```text
100 / (100 + 2 × total_equipped_armor)
```

Equipped shields contribute armor. Active guarding also reduces boar damage; its exact additional reduction is not specified in the supplied documents.

| Action                            | Condition cost                         |
| --------------------------------- | -------------------------------------- |
| Weapon attack                     | 0.8 on the used weapon.                |
| Taking damage                     | 0.5 on each equipped body-armor piece. |
| Successful shield block           | 0.8 on the shield.                     |
| Completed matching-tool gathering | 1 on the used tool.                    |

These are base wear costs; [selected mastery perks](mastery-and-builds.md) can reduce the relevant wear without changing repair materials.

At zero condition, gear is **Broken** but stays equipped, identifiable, repairable, and included in weight and salvage value. It supplies no armor, shield block, or tool-speed bonus. Weapon actions fall back to unarmed damage, documented as 4 before character bonuses. Repair restores the same item in its slot. The user confirmed this existing behavior on 2026-09-26 through tracker decision B06; see the [recorded choice](project-tracker/actions.md). Gear does not automatically unequip.

## Repair and improvement

Repair restores condition to 100 and costs one appropriate material. Improvement restores condition and advances one quality tier. Both operations award 2 crafting XP. They do not recreate the item or charge the full creation recipe by default.

Maintenance materials are matching metal ingots for metal equipment, leather for early armor/shields, timber for clubs, and stone for stone gear. Early armor repair specifically consumes **one leather sheet**. Jewelry has no documented maintenance workflow.

Improvement costs `current quality index + 1` appropriate materials and requires `20 × target quality index` crafting XP. Basic → Fine therefore requires 20 crafting XP and one material; Fine → Superior requires 40 crafting XP and two materials. The XP requirement is an eligibility threshold, not an XP expenditure. The target-tier interpretation and early armor repair material were confirmed September 13, 2026 and are used by the current implementation.

## Crafting and processing

| Station           | Function                                                                                                 |
| ----------------- | -------------------------------------------------------------------------------------------------------- |
| Forge/anvil       | Create weapons, armor, jewelry, and building fittings; cold assembly surface supports nonmetal assembly. |
| Workbench         | Repair/improve armor.                                                                                    |
| Grindstone        | Repair/improve weapons and tools.                                                                        |
| Tanning rack      | Convert hides into leather sheets or strips.                                                             |
| Smelter           | Process ore into ingots and combine bronze ingredients.                                                  |
| Arcane table      | Enchanting; future implementation.                                                                       |
| Alchemy table/lab | Potion crafting; future implementation.                                                                  |

Stations are public. A buildable family forge is also available; additional personal station types remain future work. The forge is a round fire pit with bellows and anvil; sleeping uses a separate public bedroll. Accessible handcrafting must permit the first basic weapon without requiring a hide that the weapon is needed to obtain.

Crafting/processing completes per click, consumes ingredients, and has no fuel or processing-time simulation. Tanning and smelting require no crafting skill and grant no crafting XP. Other supplied creation recipes grant 5 crafting XP and have no creation-skill threshold. Improvement is skill-gated. Batch processing, fuel, and processing times remain open.

Creation makes one Basic item unless the catalog specifies a larger yield. The recipe quantities are gameplay values, not exact manufacturing or alloy ratios. Bronze and iron recipes consume their own metal's ingots; they are not interchangeable.

One hide can become one leather sheet **or** four strips, not both. One sheet can become four strips; the reverse is not a recipe. New leather armor is assembled through the forge interface, not the repair workbench. Four building fittings cost one bronze ingot; no building recipe consumer is established.

## House storage and continuity

A completed player cottage provides storage through E near its entrance. The village cottage belongs to villagers and does not unlock the player's storage. House storage is separate from carried inventory, has quantity transfers, and is unlimited in the documented one-house prototype. Standalone chests remain future work.

Family possessions and applicable mastery carry forward under [progression and continuity](progression-and-continuity.md). Preservation spends wealth and may reduce item/property condition under the
[provisional POC upkeep rules](campaign-poc.md#continuity). Storage destruction/loss, incomplete projects, and multi-property business management need explicit rules. Save upgrades must preserve existing records rather than silently deleting them.

## Trading

Base coin value belongs to the item definition. Offers are derived from value and applicable trading/trust rules, not item rarity.

Documented equipment valuation is:

```text
max(1, round(base_value × quality_multiplier × (0.3 + 0.7 × condition / 100)))
```

B02 was resolved by the user on 2026-09-24: equipment prices use `quality_multiplier = 1 + 0.2 × quality index`. This reuses the existing stat factor as explicitly approved for pricing; the separate price-condition factor remains as written. See E002 below.

Toren purchases from the player at 60% of item value, or 75% for Halflings, rounded down with a one-coin minimum. Stock purchase prices are 125% of value, rounded up. Positive trust is required. All carried materials and equipment may be sold. Other shops share village trust and proximity requirements; their full price schedules are not independently specified here.

U012 adds a quantity confirmation to Toren's existing material bundles and potion offers. Buy defaults to one bundle or potion and is limited by affordability; sell defaults to the maximum held within 10,000 items per transaction (at most 3,333 three-item bundles). Existing bundle prices and per-bundle practice/XP rounding are preserved. Unique equipment still transfers one identified piece at a time, clearing an assigned slot when sold. Cancel, Escape or backdrop returns to the shop without a transaction.

Inventory/trade dialogs have a fixed viewport height. Trade panes scroll independently and retain their scroll through transactions. Exhausted goods and sold equipment remain disabled until the shop session closes; keyboard focus moves to the next usable offer or back to a stable shop control. The interface never alters item counts to suit the view. This resolves B05 as an assistant implementation choice on 2026-09-26 under the requested alpha pass, not a separate user-authored design decision; see [origin and scope](alpha-readiness.md).

All quantity trades revalidate positive trust, a living player at home outside a life summary, proximity to Toren within 1.7 tiles, whole quantities, funds, held counts and supported numeric limits before any mutation. A stale quote is rejected safely. Donation/restitution retain their existing fixed amounts and are not batch trades. Specialist stock and additional sale-price schedules remain outside this slice.

## Shop roles and consumables

Toren is the general merchant for grain, timber, stone, hides, and herbs. Eira sells herbs, berries, and grain. Sigrid sells healing and mana potions. Borin supplies tools, weapons, and leatherworking materials. The exact opening metal stock and its access conditions are not finalized.

**September 24 POC:** inventory potion consumption is implemented. Toren
temporarily stocks the documented healing/mana potions at 15/18 coin so the
campaign has an accessible resupply loop; the specialist-shop rollout remains
separate.

Herbal potions weigh 0.5 lb. Healing restores up to 35 HP and mana restores up to 35 mana without exceeding the respective maximum. Base values are 12 and 14 coin; documented purchase prices are 15 and 18. Consumption at the respective full stat is rejected without spending the potion. Alchemy crafting remains future work.

One grain, berries, or meat restores 15 stamina in the documented prototype. Safe sleep restores all vitals. These are current consumable rules, not a complete future food or alchemy system.

## U007 equipment market — 2026-09-24

| ID   | Date       | Origin                                  | Decision                                                                                                                                                                                    | Status                                                                                                 |
| ---- | ---------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| E001 | 2026-09-24 | Assistant recommendation; user approved | Toren stocks starter tools/weapons/shield, leather armor and iron gear; purchases and UID-based resale use the documented margins.                                                          | Approved first-pass scope.                                                                             |
| E002 | 2026-09-24 | Assistant recommendation; user approved | Adopt `1 + 0.2 × quality index` as the equipment price multiplier.                                                                                                                          | Resolves B02 for this implementation. This factor previously existed for stats, not equipment pricing. |
| E003 | 2026-09-24 | Assistant implementation tuning         | Opening equipment catalog has unlimited replenishment; unavailable catalog entries cannot be purchased. Each equipment transaction transfers exactly one UID and grants one trade practice. | Provisional; no finite-stock counter or restock fiction.                                               |
| E004 | 2026-09-24 | Assistant implementation tuning         | Retain current resource-bundle offers and consumable prices. Add equipment trade separately; do not mix in new per-unit material sale prices.                                               | Prevents accidental arbitrage between old and new quantity systems.                                    |

Equipment value uses the existing symbolic condition formula with E002's now
approved factor. Purchases are Basic/100%; 125% buy, 60% sell (75% Halfling),
existing rounding/minimums, and [selected mastery](mastery-and-builds.md) apply.
Buying then immediately reselling must always lose coin. Trust must be positive,
the player must be at Toren within 1.7 tiles, alive, at home and outside a life
summary. The reducer rechecks the quote, item identity and funds before mutation.

Resale accepts any known carried equipment UID, including old metal heirlooms,
broken gear and equipped items. It removes exactly that piece and clears all of
its slot references. Stored, missing and duplicate sales fail without mutation.
Equipment purchases use the existing monotonically increasing UID allocator;
container-count and numeric limits still apply. No new creation-XP gate is added.

The equipment confirmation dialog shows the specific piece, condition, quality
and exact total. Quantity is one because each item has its own identity. Cancel,
Escape and backdrop exit without a transaction. Quote confirmation reruns model
validation, and the market retains useful focus/scroll after a completed trade.
T011 is the equipment transaction owner; T014's wider specialist rollout remains
separate. This historical U007 scope did not include quantity dialogs (added in U012), specialist
price schedules, finite inventories or their unrelated evidence gates are done.
