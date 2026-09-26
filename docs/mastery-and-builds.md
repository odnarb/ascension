# Mastery and build choices

## Decisions and origin

| ID   | Date       | Origin                                  | Decision                                                                                                                                                                               | Status                                                                   |
| ---- | ---------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| U007 | 2026-09-24 | User request                            | Resume implementation from the five-round critique's remaining mechanics.                                                                                                              | Validated continuation delivered; broader balance remains open.          |
| M001 | 2026-09-24 | Assistant recommendation; user approved | Practice-earned mastery, selectable milestone perks and free respec at the legacy stone.                                                                                               | Approved direction.                                                      |
| M002 | 2026-09-24 | Assistant implementation tuning         | Two choices per skill at 20 and 60 skill XP; one selection per tier, with the first tier required before the second. Existing XP is retained and never spent.                          | Provisional first-pass values.                                           |
| M003 | 2026-09-24 | Assistant implementation tuning         | Keep a level every 30 general XP. Each of the first 20 level increases adds 2 maximum HP, 1 maximum mana and 1 maximum stamina. Gains increase capacity without healing.               | Provisional; growth caps at level 21, earned levels continue to display. |
| M004 | 2026-09-24 | Assistant implementation tuning         | Ward unlocks at 20 magic XP; Rime at 40. Spell assignments, perks and XP persist through descendants. Timed combat effects clear on succession and encounter transitions.              | Provisional; [combat](combat.md) owns spell behavior.                    |
| M005 | 2026-09-24 | Assistant implementation tuning         | Field harvests additionally award one building practice; successful structural repairs award two. This makes both building milestones reachable with the current three-property scope. | No extra general XP from this practice.                                  |

The [story](story-and-progression.md), [catalog](item-catalog.md),
[crafting thresholds](items-and-equipment.md#repair-and-improvement), and
[continuity](campaign-poc.md#continuity) remain authoritative. These additions
carry family learning forward; they do not substitute XP or skill choices for
boss-driven age transitions. This is a first implementation, not a claim that
all builds or human pacing have been balanced.

## Choice and refund contract

Each of the six skills has a 20-XP tier and a 60-XP tier, with two alternatives
per tier. The second tier requires a selected first-tier perk in that skill;
it can complement either first-tier choice. A tier cannot be selected twice.
The journal shows current benefits, thresholds, available choices and the next
milestone. Under [CC002](critique-continuation.md#decisions-and-origin), first-time
selection is available at home away from threats and in cleared, encounter-free
refuges (including the quiet second refuge). Selection is unavailable during an
encounter, a life summary or after death. XP is an eligibility threshold, never currency.

[Perk readiness feedback](perk-readiness.md) records the approved journal cues
for earned, unselected tiers and the difference between earned and selectable
choices. CC002 extends that feedback and first-time selection to cleared refuges.

Respec removes all selections for free only at the home legacy stone, within the
same 1.7-tile interaction distance as stations. It retains XP, spells learned,
possessions and campaign wins. Maximum-vital reductions clamp current vitals;
reselecting a perk does not restore health, mana or stamina. Spell assignment
never resets attack recovery. A character with no selections cannot repeatedly
perform an empty respec. No land purchase or new station is introduced.

## Perks

All modifiers below are assistant-authored provisional tuning under U007.
Catalog damage, quality, weights and creation/repair material quantities remain
unchanged. Bonuses apply only while the named perk is selected.

| Skill / XP     | Choice A                                                                               | Choice B                                                                                                                                |
| -------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Combat / 20    | Steadfast (`steadfast`): +15 maximum HP.                                               | Measured strikes (`measured-strikes`): physical attacks cost 2 less stamina.                                                            |
| Combat / 60    | Bulwark (`bulwark`): guard impact cost is 25% lower.                                   | Duelist (`duelist`): physical recovery is 15% shorter.                                                                                  |
| Magic / 20     | Deep well (`deep-well`): +15 maximum mana.                                             | Conservation (`conservation`): spells cost 2 less mana.                                                                                 |
| Magic / 60     | Lasting ward (`lasting-ward`): Ward lasts 2 seconds longer.                            | Winter grip (`winter-grip`): Rime's movement slow lasts 3 seconds longer.                                                               |
| Gathering / 20 | Forest lore (`forest-lore`): +1 timber, herbs or berries per gathering action.         | Quarry lore (`quarry-lore`): +1 stone or ore per gathering action.                                                                      |
| Gathering / 60 | Trailwise (`trailwise`): gathering takes 20% less active time.                         | Burden bearer (`burden-bearer`): +25 lb carrying capacity.                                                                              |
| Trade / 20     | Keen buyer (`keen-buyer`): equipment purchase margin falls from 125% to 115%.          | Fair seller (`fair-seller`): equipment sale factor gains 10 percentage points (60→70%, Halfling 75→85%).                                |
| Trade / 60     | Village partner (`village-partner`): +1 coin per existing resource-bundle sale.        | Traveling merchant (`traveling-merchant`): +25 lb carrying capacity.                                                                    |
| Building / 20  | Cultivator (`cultivator`): +2 grain per field harvest.                                 | Hearthkeeper (`hearthkeeper`): food restores up to 5 additional stamina.                                                                |
| Building / 60  | Crop rotation (`crop-rotation`): field regrowth takes 20 active seconds instead of 25. | Steward (`steward`): building upkeep needs one fewer coin per structure, minimum one, within the existing family spending cap.          |
| Crafting / 20  | Tempered edge (`tempered-edge`): physical weapon wear is 25% lower.                    | Fitted armor (`fitted-armor`): body-armor and successful shield-block wear are 50% lower.                                               |
| Crafting / 60  | Seasoned tools (`seasoned-tools`): gathering-tool wear is 50% lower.                   | Heirloom care (`heirloom-care`): equipment upkeep needs one fewer coin per piece, minimum one, within the existing family spending cap. |

The base carry limit remains 100 lb; selected capacity bonuses add to it. Above
capacity, speed uses `capacity / weight`, bounded to 35–100%. Quality and
condition are still separate from mastery. Creating an item always begins at
Basic/100%, gives the existing five crafting XP, and requires no invented
creation-skill gate. Basic → Fine still requires 20 crafting XP; early armor
repair still consumes one leather sheet.

## Persistence and verification

Save version 10 adds explicit mastery selections, per-hand spell assignments and
remaining combat-effect timers. Version-9 saves retain world revision 2 and all
45×40 coordinates; they must not rerun the old 30×30 world migration. Older
source bytes are backed up exactly before conversion. New malformed selections,
locked spell assignments, duplicate tiers and invalid timers are rejected.
Explicit save/checkpoint restoration clears transient combat effects; it retains
learned XP, selections and spell assignments. Plain parsing validates stored
timers without changing them. [Save compatibility](save-compatibility.md) owns
the exact backup and activation rules.

Unit checks cover thresholds/prerequisites, exclusive choices, respec location,
no free healing, stacking/caps, valid/invalid upgrades, succession and modifier
consumers. Large tests separate prepared eligible states for precise menu and
combat checks from fresh earned-crafting and earned-purchase routes. They use
player inputs to select/refund perks, assign spells, save/reload and complete
encounters. [Test sizes](testing.md)
retain their existing definitions. Human difficulty testing remains a separate
requirement; automated victory is not an AAA-quality certificate.
