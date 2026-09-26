# U010 mechanics critique — round 1

## Scope and provenance

| Date       | Origin / role                | Record                                                                                                                                                                           |
| ---------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                 | Fix the current critique and independently reassess mechanics, edge cases, specifications, story and the doubled map. Stop at an overall 9/10 or after five scored rounds.       |
| 2026-09-26 | Independent assistant critic | Establish this continuation's baseline, preserve the existing weighted rubric, and specify bounded fixes and acceptance evidence. The reviewer does not implement the candidate. |

The baseline is `8c5a075`, including U009's perk-readiness delivery. This is
round 1 of a **new U010 loop**, not a sixth round of the closed U006 loop.
The [U008 assessment](mechanics-balance-review.md) remains historical at
8.740 overall; [U009's 9.5](perk-readiness-review.md) is a small-feature score,
not a replacement whole-game rating.

The map is already **45×40 = 1,800 tiles**, twice the original 30×30 area.
Another doubling is not requested by this continuation. Major assets,
animation, new characters and expanded authored levels remain deferred.
The governing [story](../story-and-progression.md),
[equipment rules](../items-and-equipment.md), and
[mastery contract](../mastery-and-builds.md) remain authoritative. Any changed
rule needs a dated, attributed decision before implementation.

## Stable-rubric score

**Round 1: 8.8/10 overall; map arrangement: 8.8/10.** The exact weighted sum
is **8.810**, below this loop's 9/10 stop threshold.

| Dimension                                   |   Weight | Round 1 / 10 | Assessment                                                                                                                                                                       |
| ------------------------------------------- | -------: | -----------: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fighting and encounter design               |      25% |          8.7 | Earned melee/caster completion and causal Rime/Ward checks remain strong. Veyr pressure and equipment-dependent counterplay need comparison.                                     |
| XP, skills and meaningful build choices     |      20% |          8.2 | Earned-choice feedback now exposes available progression. Late pursuit choices and uneven general-XP sources still affect build pacing.                                          |
| Crafting, resources and preparation economy |      15% |          8.4 | Earned purchase, craft, repairs and unfunded inheritance are established. Funded preservation and the value of optional armor/iron/quality investments lack measured acceptance. |
| Reliability and edge cases                  |      15% |          9.5 | Shared limits, save restoration, state validation and historical regression are strong. Earned defeat/retry remains a specific evidence gap.                                     |
| Mechanical feedback and accessibility       |      10% |          9.5 | U009 gives accurate, non-disruptive readiness counts, prerequisites, restrictions and direct skill navigation, including campaign J. Human comprehension remains unobserved.     |
| Specifications and story                    |       8% |          9.3 | Boss-led ages, lineage, responsibility, finite pursuit and permanent return remain coherent. Provisional rules and evidence limits are attributed.                               |
| Doubled-map flow                            |       7% |          8.8 | Connected service districts, starter-resource routes, campaign frontages and preserved property remain intact. No new unassisted wayfinding evidence raises this dimension.      |
| **Weighted overall**                        | **100%** |      **8.8** | **Exact weighted sum 8.810; fixes and another review required.**                                                                                                                 |

Weights are unchanged from the
[original seven-dimension rubric](mechanics-quality-round-1.md#stable-rubric).
The U009 increase reflects usable progression feedback, not additional build
depth or a fabricated player study. A test count does not itself earn a higher
mechanics score.

## Findings and acceptance

| ID      | Priority       | Finding                                                                                                                                                                                                                                                                                                                                                                       | Bounded remedy and acceptance                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| U010-01 | High           | The direct earned caster reaches the second magic tier during pursuit. `choosePerk()` rejects every non-home location, so the new readiness indicator can advertise a choice that remains unavailable until the final return. This follows the old contract rather than violating it.                                                                                         | Record the scope change, then permit first-time selection in a cleared, encounter-free refuge. Keep tier prerequisites, one selection per tier, no XP spending or vital refill, and legacy-stone-only respec. Test active encounters, ended lives, life summaries, already-chosen tiers, no overworld safety-coordinate leakage, save/reload and next-refuge carryover. Do not lower the 60-XP milestone merely to fit one route.                                                                                                                         |
| U010-02 | High           | Both complete earned routes had zero retries and zero-coin preservation caps. Existing prepared checkpoint tests cannot establish an earned player's funded plan and failed-attempt recovery.                                                                                                                                                                                 | Start fresh, earn enough money for a positive preservation cap, acquire/use an ordinary supply, enter an age encounter, sustain an actual fatal attempt, and retry through the checkpoint UI. Verify original inventory, equipment UID/condition, XP, prior victory, and disclosed plan are restored. Win afterward and verify exact plan spending once, partial/full funding effects, unchanged asset identities and post-descendant reload. Retain separate deterministic priority/property boundary tests.                                             |
| U010-03 | Medium         | The measured starter-budget routes omit body armor, iron and quality upgrades. Completing without them does not prove that those investments lack value, but there is no comparative evidence that the preparation economy creates useful alternatives.                                                                                                                       | Compare approved starter/leather/iron and at least one quality upgrade using matched race, XP, selected perks, resource state and enemy controller. Record purchase/material costs, damage per opportunity, armor prevention, wear/repair burden and resulting survival under actual incoming hits. Keep prepared comparisons explicitly separate from earned preparation. Add a real-input purchase/craft/equip flow where a comparison alone would bypass integration. Preserve catalog values unless evidence supports a separately documented change. |
| U010-04 | High           | Both starter-budget builds clear Veyr fights in roughly five to nine scripted wall seconds with no observed HP loss. `journeyDamageBonus()` supplies technological growth plus 12 ascension damage, while pursuit HP ranges from 260 to 360. The controller has no requirement that the player answer a threat before dealing damage.                                         | First compare a stationary attack-spam approach with a responsive approach under the same earned or clearly prepared loadout. If ignoring the threat wins trivially, add a bounded, readable pressure/counterplay rule using existing attack families, keeping ascension powerful and preserving accumulated wounds and one-time victories. Verify warning timing, valid damage windows, ranged/melee utility, death retry and final return. Avoid compulsory iron gear or arbitrary HP inflation solely to make a stopwatch larger.                      |
| U010-05 | Medium         | A successful damaging spell earns magic practice and general XP, while physical hits do not earn an equivalent per-hit general reward. Both approaches also earn victory combat/general XP. The measured caster ends at 327 general XP versus melee's 208 and gains extra maximum vitals. Smaller hits can therefore produce more general growth for the same defeated enemy. | State the intended distinction between skill practice and character growth before changing rewards. Compare equal hostile damage/victories, hit splitting and non-hostile/failed casts. A bounded option is keeping actual-hit magic practice while removing its additional general reward, consistent with the existing practice-only building paths; this is an assistant recommendation, not an original user number. Retain existing earned XP and normal victory rewards, cap saturation, skill thresholds and no free healing.                      |
| U010-06 | Evidence limit | Automated players observe exact state and warning geometry. No human participant has established first-time difficulty, warning comprehension, navigation or progression discovery.                                                                                                                                                                                           | Preserve the existing honest playtest protocol and record real observations only when available. Do not invent participants or hold unrelated implementation fixes hostage to unavailable participants. Any final score remains a code/design and automated-evidence assessment, not certification of human difficulty or finished AAA production.                                                                                                                                                                                                        |

These remedies target the current critique. They do not require additional
quests, races, stock systems, property production or another map expansion.
If the measured pressure or equipment comparison does not justify tuning,
report that result rather than changing approved values for appearance.

## Independent checks and limits

The critic read the implementation of mastery selection/readiness, attack and
resource profiles, encounter motion and damage, continuity plans, equipment
statistics, world layout, and the earned-route tests. Source inspection
confirms the old home-only choice rule, per-hit magic/general reward, current
Veyr profiles, and deterministic property/heirloom/gear upkeep ordering.

The critic independently executed **56/56 local unit tests in five files**:
`world-layout`, `world-migration`, `mastery-readiness`,
`experience-boundaries`, and `encounter-combat`. This includes quarter-tile
collision-aware access to services and campaign destinations, all connected
roads, preserved original resource identities, safe parcels, occupied-parcel
migration and XP/save boundaries. No external network was used.

Previous large-test and route measurements are read as historical evidence;
the critic has not run a fresh browser campaign in this round. Test sizes
remain [unit, medium and large](../testing.md). No separate medium service
integration is implied by this review.

Map score remains 8.8: there is no independently reproduced map defect that
requires changing the established arrangement. Fresh large verification of
the affected travel/preparation routes should accompany implementation, while
saved property and resource identities remain protected.

## Outcome

Proceed with the bounded remedies, record changed rules before code, and submit
the frozen candidate with actual validation results for round 2. Stop this new
loop at overall 9/10 or after round 5. Report unresolved limitations and the
last score if the threshold is not reached.
