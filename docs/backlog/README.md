# Implementation backlog

## Reading a ticket

Use the tracker's [Work queue](../project-tracker/work-queue.md) to see tickets
across every area in one list. Saved Next and Deferred choices determine the
planning groups; each original ticket still owns its delivery state and gates.

Each ticket explains **what works today**, **what to do**, **what needs to happen
first**, and **how to tell when it is done**. “How to check it” lists the relevant
tests and links to past results. A completed ticket covers the work listed in
that ticket; it does not mean the entire game feature is finished.

The ticket wording was simplified on September 26, 2026 at the user's request.
Ticket IDs, saved priorities, requirements and completion states stay the same.

## Recent work

**First-age loops · September 27, 2026:** [four bounded improvements](../first-age-loops.md)
advance T027's walking recovery for the current boars and harden the delivered
gathering, crop, crafting and hunting loops. Action checks now use current map
identities and reachable nearby ground; output checks prevent successful work
from exceeding supported save limits. New solid buildings cannot enclose living
boars, and remains sharing old property can still be collected. T027's production habitat gate remains
open, as do specialist stock, later species and missing assets.

**T026 independent wildlife · September 26, 2026:** three boars now retain their
own damage, remains and recovery timers. Combat, Rime, rest checks, health bars
and map markers use stable animal IDs. [The implementation record](../independent-wildlife.md)
owns the provisional forest homes, v12 conversion and verification. T027 stays
blocked on W03's production habitat choices. The September 27 continuation
adds walking recovery for these current boars.

**T006 safe sleep · September 26, 2026:** rejected rest keeps its explanation
and encounter state. The current boar waits for a connected home, an expired
timer, player clearance and its whole body/shadow to be off camera before it
returns. [The delivery record](../safe-sleep.md) separates these improvements
from T026's independent populations and T027's pending habitat rules. T006
remains staged for that wider work.

**T015 terrain height · September 26, 2026:** the iron upland now has a raised
shelf and stairs. Drawing, feet, shadows, picking, movement and interaction reach
share its height data. Saved property takes priority over the new terrain, and
cliffs cannot be crossed by walking or jumping. See the [layout and checks](../terrain-height.md).
The existing map size and world identities are retained; T016 materials/chunks
and T017 Stonepass remain separate work.

**T009 gathering feedback · September 26, 2026:** trees now fall and leave stumps;
mined rocks and picked plants keep visible remains until they recover. Work
produces matching chips, fragments or leaves. Interruption and reload checks
preserve rewards and tool wear, including the reviewed tool-to-magic loophole.
See the [implementation and verification](../gathering-feedback.md). The user's
tracker choice also confirms B06: broken gear stays equipped until repaired or
manually removed. Full character work clips and human playtesting remain later work.

**Alpha continuation · September 26, 2026:** [scope and decisions](../alpha-readiness.md)
advance T001's supported local-save matrix and T007's reserved active field/
cottage construction under v11. T006 now verifies sleep supplies no work;
T008 has functional saved-stage indicators with final artwork still deferred.
Unfinished investment survives disclosed upkeep and descendant transitions.
T012's quantity confirmation is also complete for existing Toren offers. This
does not close the human-playtesting, recovered-format or production-art gates.

**U010 critique fixes · September 26, 2026:** [decisions and review loop](../critique-continuation.md)
resolve first-time perk selection in cleared refuges and separate magic practice
from general victory XP. Matched equipment/controller comparisons and earned
funded recovery extend evidence for T024/T025/T033. Existing ticket IDs and
deferred production scope remain intact; no additional map expansion is needed.

**U008 balance continuation · September 24, 2026:** [measured combat refinements](../combat-balance.md)
and XP save-boundary corrections extend the delivered mechanics. Earned
whole-campaign validation is tracked separately from the historical prepared
fixtures. Existing ticket scope remains intact; no new races, specialists,
story gates or asset obligations were introduced by this balance pass.

**U007 continuation · September 24, 2026:** user approval now covers selectable
mastery perks/free legacy-stone respec and Toren's starter/leather/iron equipment
market. [Mastery](../mastery-and-builds.md) owns the former; the
[market contract](../items-and-equipment.md#u007-equipment-market--2026-09-24)
owns the latter. B02 is resolved. T011 delivers fixed-one equipment transactions;
T014 is partial for Toren; wider specialists remain deferred. Quantity dialogs
were deferred at U007 and are now delivered by U012.
T024 additionally retains selected perks and learned spells through descendants.
Version 10 extends the existing version-9 map without repeating its relocation.
[Mechanics quality](../mechanics-quality.md#u007-implementation-continuation)
owns current validation and remaining whole-campaign balance work. The dated
baseline below is retained for historical planning, not current feature discovery.

**Prepared September 14, 2026 against commit `8b93c35`.** This local backlog translates settled master rules and retained subsystem requirements into **9 epics and 62 individual implementation tickets**. No GitHub issues have been created. Delivery updates below retain the original ticket IDs and source links.

**Priority revision · September 24, 2026:** after approving D001–D009, the user
requested a complete mechanical POC (U003), deferring major art, animation,
character, level and effects design. [P001–P005](../campaign-poc.md#first-pass-decisions)
record attributed provisional implementation choices; they do not pretend that
the user individually authored or approved each number.

| Items                        | Current treatment                                                                                                                             | Superseded or deferred scope                                                               |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| T020/T021                    | Regional contract and liberation delivered.                                                                                                   | Regional-only boundary superseded.                                                         |
| T004/T005/T013               | v8 migration, 20:1 active calendar and potions delivered.                                                                                     | Unknown recovered formats, specialist shops and broader fixture inventory remain separate. |
| T022/T023/T025               | Three age guardians, resumable descendants and one-time upkeep delivered for current assets; v11 retains unfinished field/cottage investment. | Production encounter/level art and businesses remain future work.                          |
| T024                         | Current skills/race retained.                                                                                                                 | Transformed-skill content and learning bonuses deferred.                                   |
| T030–T034                    | Authored amends, AI/Auren, ascension and finite pursuit delivered.                                                                            | Broad harm roster, terrain expansion and production presentation deferred.                 |
| T035                         | Permanent victory, restoration state and fixed return delivered.                                                                              | Simulated regional destruction/inhabitant-release scenes deferred.                         |
| T036                         | Optional celebration and retained home access delivered.                                                                                      | Named guest continuity and a playable city deferred.                                       |
| T015/T017/appearance tickets | T015 shared home height delivered September 26; T017 and remaining appearance scope retained.                                                 | Expanded regions and production assets are not prerequisites for the POC.                  |

See [POC rules and evidence](../campaign-poc.md), [test sizes](../testing.md),
and the individual tickets below. The 9 epics and 62 ticket IDs are retained;
no external issues have been published.

**Map continuation · September 24, 2026:** [U004/U005](../map-layout.md#scope-and-decisions)
authorize the bounded expansion and critique loop. The 45×40 layout, v9/world
revision 2 migration and shared placement rules advance T003 and the village-flow
portion of T017. Validation and critique evidence live in [the map record](../map-layout.md),
not the older POC counts above. T003 is complete for the bounded local v9 layout
with its documented habitat mapping; recovered Stonepass, height/chunk rendering and large regional
proposals remain deferred or gated. The older 30×30 baseline below is historical.

The [story master](../story-and-progression.md) governs intended behavior. The [open-decision register](../open-decisions.md) governs unresolved details. Explicit later user decisions take precedence: iron is the next implemented armor material after leather; Basic → Fine requires 20 crafting XP; early armor repair costs one leather sheet; cottages need no land purchase; character age is retained internally without broadcasting it; current fixed controls remain and remapping is deferred.

This is an execution index, not a second specification. Ticket ordering, decomposition and suggested module boundaries are implementation recommendations. Source links on each ticket identify the actual requirement. Existing numerical rules retain their documented provisional-balance status; this backlog does not approve new numbers.

## Readiness

- **Complete:** the ticket's bounded criteria have delivery evidence. This does not complete its whole epic.
- **Staged:** a named portion is delivered; remaining scope stays open.
- **Ready:** bounded work can start without a new design decision or an unfinished ticket dependency. This does not mean implemented or tested.
- **Queued:** no direct decision gate, but listed prerequisite tickets must complete. Their transitive blockers still apply.
- **Blocked:** a named design decision or missing evidence/asset must be resolved before this ticket's dependent scope can ship. Independent contract tests may use clearly labeled fixtures; fixtures do not settle production content.

Decision IDs such as C06 refer to [open decisions](../open-decisions.md). Evidence gates identify missing source layouts, source artwork or a physical device, not missing lore. Do not silently resolve a gate to make a ticket look ready. Estimates and owners are intentionally unassigned; no sprint capacity or delivery dates were supplied.

## Suggested delivery order

The list below is the historical September 14 recommendation. The September 24
table above supersedes its initial ordering and first-encounter dependencies.

1. Start [T001 save coverage](tickets/t001-extend-migration-fixtures-and-failure-coverage.md), [T013 potion use](tickets/t013-enable-catalog-potion-consumption.md), [T020 campaign rule contract](tickets/t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md) and [T037 animation harness](tickets/t037-build-a-replayable-animation-acceptance-harness.md). They are independent, bounded starting points.
2. Build calendar and active construction on the existing save foundation. Resolve trade pricing/row/access decisions before shipping equipment shops. Keep existing equipment, iron, food and cottage storage working throughout.
3. Add world-revision preservation, shared terrain/navigation and chunk rendering, then the retained connected region and expanded habitats. Large-map scope stays blocked on W01–W03.
4. Resolve the opening encounter, age/descendant, skill and preservation decisions; deliver the first regional encounter and complete non-final transition as an integrated campaign slice. T020's fixture coverage alone is not a playable campaign.
5. Deliver responsibility/AI/ascension, then the finite pursuit, restoration and optional reunion. Advance appearance work per individual asset as references become available.

These are sequencing recommendations. Follow each ticket's explicit dependency list rather than treating every earlier-numbered ticket as a prerequisite. Ticket IDs are stable identifiers, not priority scores.

## Epics

| Epic                                                                                           | Outcome                                                                                                    | Tickets |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------: |
| [E01: Persistence and migration safety](epics/e01-persistence-and-migration-safety.md)         | Preserve existing local stories as clocks, projects, actors and campaign state evolve.                     |       4 |
| [E02: Calendar and active local work](epics/e02-calendar-and-active-local-work.md)             | Separate calendar and simulation time, then finish resumable construction and work feedback.               |       6 |
| [E03: Trading and consumables](epics/e03-trading-and-consumables.md)                           | Complete the buy-or-craft preparation loop without changing catalog balance or inventing access rules.     |       4 |
| [E04: Connected terrain and regional world](epics/e04-connected-terrain-and-regional-world.md) | Rebuild shared terrain/navigation and a connected region while keeping large-scale proposals gated.        |       5 |
| [E05: Wildlife and settlement actors](epics/e05-wildlife-and-settlement-actors.md)             | Extend the working single-boar loop into persistent habitats, safe respawning and protected residents.     |       4 |
| [E06: Campaign encounters and lineage](epics/e06-campaign-encounters-and-lineage.md)           | Replace prototype milestone succession with boss-driven age progression and preserved family progress.     |       6 |
| [E07: Responsibility and ascension](epics/e07-responsibility-and-ascension.md)                 | Implement the settled AI-to-Auren-to-amends-to-ascension sequence after its domain decisions are resolved. |       3 |
| [E08: Finite pursuit and permanent victory](epics/e08-finite-pursuit-and-permanent-victory.md) | Deliver persistent rift pursuit, non-rewinding restoration and optional reunion.                           |       4 |
| [E09: Appearance and animation acceptance](epics/e09-appearance-and-animation-acceptance.md)   | Rebuild missing appearance/work coverage and approve movement through replayable visual review.            |      26 |

## Verified baseline

Inspected source and existing test files for planning; no new gameplay test run was needed or performed for this documentation change. Historical September 12/13 checkout tables elsewhere in the pack predate subsequent reconstruction and must not be used to recreate already-delivered features.

| Area                  | Present at 8b93c35                                                                                                                                              | Remaining boundary                                                                                                                                                                                              |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Equipment             | [items.ts](../../src/items.ts), [equipment.ts](../../src/equipment.ts): catalog, UIDs, slots, quality/condition, repair/improvement, tool/carry/combat effects. | Equipment trade and broader approved access remain unfinished. Do not recreate inventory or rebalance catalog values.                                                                                           |
| Iron and storage      | [possessions.ts](../../src/possessions.ts), current world/recipes: iron supply/crafting, player-cottage transfers, food consumption.                            | Potion consumption and timed construction remain missing; village cottage stays villager-owned.                                                                                                                 |
| Gathering and boar    | [scene.ts](../../src/scene.ts): timed gathering, progress indicator, single-boar aggression/leash; [model.ts](../../src/model.ts): separate remains harvest.    | Depleted/work feedback, independent territories and full safe-respawn conditions need work.                                                                                                                     |
| Time and construction | Model has clock/day and instant building placement.                                                                                                             | Separate 20:1 calendar and resumable active projects are not present.                                                                                                                                           |
| Campaign              | Model still has stone/bronze era, readiness/death-driven succeed action and prototype social actions.                                                           | Boss-driven transitions, preservation, restitution, ascension, rifts and ending are targets. Existing succession contradicts the master; replace only with explicit migration and integrated campaign behavior. |
| Saves                 | Local v6 with supported older-local migration, backups and equipment/storage validation; frozen v1/v2 fixtures.                                                 | Recovered later-build layouts are not automatically supported; future schema changes need their own mappings.                                                                                                   |
| World and art         | Flat 30×30 Phaser isometric world; custom station/resource sprites and grounded atlas objects, including the refined workbench; walking/combat controllers.     | Shared height/chunks, recovered region, expanded appearance/work/horse sheets and full acceptance harness are absent. Retain the current custom station art.                                                    |
| Input/UI              | WASD/arrows, E, two mouse hands, Space/I/J/B/Escape and implemented fantasy menus.                                                                              | Remapping is deferred; do not open a new controls/UI-redesign epic.                                                                                                                                             |

Existing checks live in [tests/unit](../../tests/unit) and [tests/e2e](../../tests/e2e). Prior test results are evidence of those earlier changes, not fresh validation of the tickets listed here.

## Decision handoffs

Keep resolutions in their owning specification and [open decisions](../open-decisions.md), then update the affected ticket's gates. These are decision handoffs, not approval to implement the proposed answers.

| Decision group | Tickets affected directly                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C01            | [T004](tickets/t004-define-and-migrate-campaign-state-from-prototype-progress.md), [T014](tickets/t014-populate-specialist-shops-and-approved-opening-access.md), [T021](tickets/t021-author-the-first-regional-liberation-encounter.md), [T022](tickets/t022-author-the-first-age-ending-barrier-and-breakthrough.md)                                                                                               |
| C02            | [T021](tickets/t021-author-the-first-regional-liberation-encounter.md), [T022](tickets/t022-author-the-first-age-ending-barrier-and-breakthrough.md)                                                                                                                                                                                                                                                                 |
| C03            | [T004](tickets/t004-define-and-migrate-campaign-state-from-prototype-progress.md), [T023](tickets/t023-deliver-resumable-age-transition-and-descendant-handoff.md), [T025](tickets/t025-resolve-one-time-preservation-spending-and-condition.md)                                                                                                                                                                     |
| C04            | [T010](tickets/t010-integrate-lifespan-and-long-skips-with-campaign-failure.md)                                                                                                                                                                                                                                                                                                                                      |
| C05            | [T004](tickets/t004-define-and-migrate-campaign-state-from-prototype-progress.md), [T024](tickets/t024-transfer-retained-mastery-and-related-learning-advantages.md)                                                                                                                                                                                                                                                 |
| C06            | [T004](tickets/t004-define-and-migrate-campaign-state-from-prototype-progress.md), [T025](tickets/t025-resolve-one-time-preservation-spending-and-condition.md)                                                                                                                                                                                                                                                      |
| C07            | [T004](tickets/t004-define-and-migrate-campaign-state-from-prototype-progress.md), [T023](tickets/t023-deliver-resumable-age-transition-and-descendant-handoff.md), [T025](tickets/t025-resolve-one-time-preservation-spending-and-condition.md), [T030](tickets/t030-track-significant-harms-and-completed-restitution.md)                                                                                          |
| C08            | [T030](tickets/t030-track-significant-harms-and-completed-restitution.md)                                                                                                                                                                                                                                                                                                                                            |
| C09            | [T031](tickets/t031-deliver-final-technological-breakthrough-and-auren-s-gate.md), [T032](tickets/t032-implement-ascended-movement-and-interaction-permissions.md)                                                                                                                                                                                                                                                   |
| C10            | [T034](tickets/t034-author-first-realm-entry-and-finite-pursuit-encounters.md)                                                                                                                                                                                                                                                                                                                                       |
| C11            | [T004](tickets/t004-define-and-migrate-campaign-state-from-prototype-progress.md), [T010](tickets/t010-integrate-lifespan-and-long-skips-with-campaign-failure.md), [T023](tickets/t023-deliver-resumable-age-transition-and-descendant-handoff.md), [T032](tickets/t032-implement-ascended-movement-and-interaction-permissions.md), [T034](tickets/t034-author-first-realm-entry-and-finite-pursuit-encounters.md) |
| C12            | [T036](tickets/t036-deliver-optional-ascended-city-reunion-and-home-access.md)                                                                                                                                                                                                                                                                                                                                       |
| W01            | [T018](tickets/t018-implement-approved-regional-expansion-content.md)                                                                                                                                                                                                                                                                                                                                                |
| W02            | [T018](tickets/t018-implement-approved-regional-expansion-content.md)                                                                                                                                                                                                                                                                                                                                                |
| W03            | [T018](tickets/t018-implement-approved-regional-expansion-content.md), [T027](tickets/t027-enforce-habitat-paths-and-safe-respawns.md)                                                                                                                                                                                                                                                                               |
| B02            | [T011](tickets/t011-implement-identity-safe-equipment-trade-transactions.md)                                                                                                                                                                                                                                                                                                                                         |
| B03            | [T014](tickets/t014-populate-specialist-shops-and-approved-opening-access.md)                                                                                                                                                                                                                                                                                                                                        |
| B05            | [T012](tickets/t012-build-quantity-trade-dialogs-with-stable-focus.md)                                                                                                                                                                                                                                                                                                                                               |
| B07            | [T014](tickets/t014-populate-specialist-shops-and-approved-opening-access.md)                                                                                                                                                                                                                                                                                                                                        |

B01 is already resolved. B04 later-tool bonuses and B06 automatic broken-item removal are not added: retain the documented formula and broken-but-equipped default. W04/W05 travel/overlapping-surface choices are not prerequisites for the retained single-surface world. Authentic recovered-save schemas, missing art and second-device access are evidence gates on their individual tickets.

## Deliberately outside this approved backlog

No land-purchase system, additional personal station types beyond the existing forge, standalone chests, two-handed restrictions, spear reach, equipped-outfit swaps, enchanting/alchemy crafting, mounts, fuel/batch/processing-time systems, accounts/cloud saves/sync, fog of war, fast travel, overlapping walkable levels, playable underground city, institution-control simulation, full distant economy, unrestricted time travel or mandatory endless dimensions is authorized by these tickets. These remain deferred or undecided in the source docs. Larger regional-map dimensions beyond the bounded 45×40 continuation, cultural territory counts, travel times and 12-tile wildlife buffers remain proposals behind explicit gates. Deliberate cosmological mysteries do not become implementation blockers.

## Completion contract

Use the project's [unit, medium and large test sizes](../testing.md) when planning
and reporting ticket validation. Large means E2E even on localhost; medium tests
are required only when there is a meaningful integration boundary to exercise.

Every implementation ticket must:

- Cite and satisfy its owning source and listed acceptance criteria; resolve its decision/evidence gates before shipping dependent scope.
- Preserve current playable equipment, iron access, controls, cottage ownership/storage and internal-only age handling unless explicitly superseded by an approved decision.
- For any saved-state/layout change, document input recognition, ordered conversion, exact backups, validation, idempotence and failure rollback. Exercise existing local v6 and supported older fixtures; never clear or reinterpret unknown saves.
- Run focused unit/browser checks appropriate to the change, plus applicable type/lint/build checks using actual package scripts. Capture visual evidence for changed rendering and explicit appearance approval where required.
- Record actual validation and limitations; fixtures do not prove an authored campaign, full playthrough, whole-cast approval or physical-device performance.
- Update the existing owning spec and relevant known issue/open-decision entry with delivered behavior. Mark the ticket complete only with evidence, retaining its ID and source traceability.

The documented `test:animations` command remains a target for T037, not a runnable current script. Current campaign delivery and actual validation are recorded in [the POC specification](../campaign-poc.md#delivery-and-validation). No external issues have been published.
