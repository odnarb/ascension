# Mechanics quality review — round 5, final

## Outcome

**Final mechanics quality score: 7.3/10. Map arrangement: 8.8/10.**
The requested **9.5/10 target was not reached**. Stop this review loop at its
five-round limit and retain the actionable remaining work below. Do not describe
the implementation as finished AAA-quality mechanics.

The candidate is substantially more reliable, readable and tactically coherent
than round 1. All final automated checks pass. Missing progression and build
systems remain real quality gaps even when existing behavior is correct.

| Date       | Origin / role                | Record                                                                                                                                                                 |
| ---------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-24 | User request                 | Review mechanics and the already-doubled map, stop at 9.5/10 or after five rounds, and retain the last score and critiques if the target remains unmet.                |
| 2026-09-24 | Independent assistant critic | Final rating, evidence assessment and recommended remaining work. Ratings and recommendations are not user-authored decisions or implicit approval of pending systems. |

## Final evidence

The main runner supplied the completed results below. Runtime source has not
changed since the fourth candidate. The critic additionally inspected code,
reproduced the Relay and Grid controller defects and fixes, and reviewed the
active-warning screenshot during earlier rounds.

| Test size / check | Final result                                                                   | What it establishes                                                                                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit              | **172 passed across 14 files**                                                 | Shared combat resources, warning geometry/timing, encounter boundaries, reward atomicity, story/continuity, equipment and migration invariants. Local functions; no external network. |
| Large             | **70/70 E2E tests passed in one completed run**, exit code 0; 10.4 minutes     | Existing gameplay plus the changed combat, fresh preparation, complete campaign, map, saved parcels, storage, reload and retry flows.                                                 |
| Medium            | No dedicated medium suite introduced                                           | This change has no new remote-service integration; no artificial network dependency is required to claim coverage.                                                                    |
| Static/build      | Typecheck, full ESLint and production build passed                             | Source validity and buildability. These do not substitute for gameplay evidence.                                                                                                      |
| Formatting/docs   | Source/test formatting passed; local document links checked by the main runner | Documentation is navigable and changes are reviewable. This final report itself must be included in the concluding link check.                                                        |

The fresh-character browser route passes using normal input and earned
resources: gather, craft a club, hunt, process hides, craft an axe, reach the
approved 20 crafting XP threshold, improve to Fine, defeat the regional boss
and Intake guardian, and continue as generation 4 in Mechanization while
retaining gear/mastery. Its approximately 1.6-minute automated duration is not
a claimed first-time human completion time. The observation-guided driver can
inspect exact simulation state and attack geometry; it proves feasibility, not
unassisted player comprehension or representative difficulty.

The prepared complete-campaign route also passes on the final code, taking
approximately 3.3 minutes in this run. It earns its victories through player
inputs but begins with supplied equipment/consumables, so it is not a substitute
for a complete fresh-character economy test. The earlier wrong-generation
assertion was corrected to the documented three-generation succession rule;
the final fresh test now passes in full.

## Stable rubric and five-round record

Weights are unchanged from [round 1](mechanics-quality-round-1.md#stable-rubric).
The modest final increase reflects completed validation, not invented feature
depth or a smaller interpretation of the user's request.

| Dimension                                   |   Weight | Final / 10 | Remaining limit                                                                                                                                                   |
| ------------------------------------------- | -------: | ---------: | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fighting and encounter design               |      25% |        7.7 | Clear costs, defense, cover and differentiated boss responses; limited player moveset and weapon roles.                                                           |
| XP, skills and meaningful build choices     |      20% |        3.4 | Displayed levels and most skill counters still lack meaningful mastery benefits, selectable progression and explicit vital growth.                                |
| Crafting, resources and preparation economy |      15% |        6.8 | Earned opening preparation is feasible; equipment purchase parity and sustained multi-build economy are not delivered.                                            |
| Reliability and edge cases                  |      15% |        9.4 | Strong final local regression evidence; no additional reproducible blocking runtime defect found in this review. This is not proof against every possible defect. |
| Mechanical feedback and accessibility       |      10% |        8.9 | Accurate warning footprints, costs, guard outcomes, failure reasons and encounter directions; broader human usability validation remains.                         |
| Specifications and story                    |       8% |        9.0 | Approved continuity, responsibility, finite pursuit and victory remain coherent; tuning is honestly attributed.                                                   |
| Doubled-map flow                            |       7% |        8.8 | Connected service/preparation/boss routes and property preservation work; broader regional and first-time navigation studies remain outside the evidence.         |
| **Weighted overall**                        | **100%** |    **7.3** | **Exact weighted sum 7.261. Below 9.5.**                                                                                                                          |

| Round                             | Score / 10 | Main result                                                                                                                                                |
| --------------------------------- | ---------: | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [1](mechanics-quality-round-1.md) |        5.9 | Established the broader rubric and exposed missing progression depth, defense economy and combat feedback problems.                                        |
| [2](mechanics-quality-round-2.md) |        6.6 | Shared resource rules, hit-based magic learning and distinct encounter responses; full route exposed Relay's numeric approach stall.                       |
| [3](mechanics-quality-round-3.md) |        7.0 | Fixed the stall, obstruction/reward integrity and arena feedback; identified Grid's moving-target pursuit deadlock.                                        |
| [4](mechanics-quality-round-4.md) |        7.2 | Grid counterplay and shared physical targeting verified; fresh play achieved its opening boss route, with final assertion/regression verification pending. |
| **5**                             |    **7.3** | **All final tests pass. Five-round limit reached; remaining systemic gaps stay open.**                                                                     |

The map remains **45×40 tiles**, twice the former tile area. It was not doubled
again during this review. No additional map rearrangement is necessary to
address the remaining progression, spell and economy gaps.

## Actionable remaining work

| Priority / finding                         | Concrete next implementation                                                                                                                                                                                                 | Decision or existing owner                                                                                                                                                                                                                          | Required evidence before closure                                                                                                                                                                  |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **High — MQ-01: progression and vitals**   | Implement the chosen mastery/skill-tree model with visible benefits, prerequisites/limits, choice/refund behavior and explicit HP/mana/stamina growth. Preserve existing XP and descendants through versioned state changes. | The proposed use-based mastery, milestone perks and legacy-stone respec remain pending in [Q003](../mechanics-quality.md#scope-and-attribution). Select the model and its tuning before claiming it approved.                                       | Threshold and spending/refund tests; retained choices/mastery across save/load and succession; player-input acquisition of at least two meaningfully different supported builds.                  |
| **High — MQ-03: magical development**      | Add agreed spell purposes and magical mastery effects so development changes tactical choices instead of only recording Ember hits. Explain cost, range, recovery and interactions with equipment.                           | New spell roles and mastery effects require an explicit design contract. Existing damage, item scale and documented constraints remain the baseline.                                                                                                | Hit/miss/cover/defeat/pause boundary tests; actual encounter completion with distinct spell approaches; no air-cast or duplicate-reward advancement loopholes.                                    |
| **High — MQ-07: weapon identity**          | Give approved weapon families different tactical roles through reach, cadence, commitment or stamina tradeoffs. Keep catalog damage/material/quality values unless a separately recorded balance change replaces them.       | Weapon role rules are not settled by this review; spear reach and two-handed constraints are still listed as deferred in [open decisions](../open-decisions.md#deferred-subsystem-scope).                                                           | Range and timing boundary tests, hand/shield interactions, broken equipment and weight; real melee encounters demonstrating a reason to choose more than the highest damage number.               |
| **High — MQ-07: purchase preparation**     | Deliver UID-safe equipment buying/selling and approved stock so a wealthy character can purchase readiness without mastering every craft.                                                                                    | Continue [T011](../backlog/tickets/t011-implement-identity-safe-equipment-trade-transactions.md) and [T014](../backlog/tickets/t014-populate-specialist-shops-and-approved-opening-access.md); their pricing/access evidence gates remain explicit. | Atomic quantity/UID transactions, insufficient funds/stock, equipped/stored gear, trust/proximity and reload; an earned-wealth purchase route through meaningful combat.                          |
| **Medium — balance and human playtesting** | Measure preparation, combat and recovery for multiple melee/magic/race choices across the whole campaign. Adjust provisional tuning against those results, then rerun the affected tests.                                    | [Combat tuning](../combat.md) and [testing policy](../testing.md). Choose target pacing/difficulty explicitly; automated run time is not a player target.                                                                                           | Active preparation time, gathering/hunt requirements, currency and consumables spent, damage taken, encounter duration, defeat recovery and inheritance costs. Include unassisted human feedback. |

Existing explicit requirements remain intact: Basic → Fine requires 20 crafting
XP; early armor repair consumes one leather sheet; creation recipes do not gain
an invented crafting-skill gate; iron already exists in the opening civilization;
and cottage construction does not require purchasing land.

No extra visual production, side quests or character types are prerequisites
for these remaining mechanics. Conversely, adding those assets would not close
the missing progression, build-choice or economic systems.

## Stop condition

This is the **fifth and final scored round** of U006. The implementation is
validated as an improved playable POC, and the remaining fixes are documented.
The 9.5 target is unmet; neither pending questions nor passing regression tests
constitute approval or delivery of the missing systems. Further implementation
should begin from the decisions and acceptance evidence above, not from a claim
that AAA mechanical quality has already been achieved.
