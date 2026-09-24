# Mechanics quality review — round 4

## Candidate and validation

| Date       | Origin / role                             | Record                                                                                                                                                                                                                              |
| ---------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-24 | Independent assistant critic              | Review the fourth candidate against the unchanged [round 1 rubric](mechanics-quality-round-1.md#stable-rubric).                                                                                                                     |
| 2026-09-24 | Main runner's reported execution evidence | 172 unit tests pass; full ESLint passes. Six focused browser cases pass. The extended fresh-character case fails on an incorrect generation assertion after the observed regional and Intake victories and descendant continuation. |
| 2026-09-24 | Independent critic's verification         | Re-ran the original 60-second Grid orbit probe and inspected the active warning screenshot at 1024×768. Both support the intended fixes.                                                                                            |

The fresh character reached Mechanization using earned supplies and real
inputs, but the test expected generation 2 rather than the documented generation 4. [Continuity](../campaign-poc.md#continuity) advances the generation by three,
including intervening descendants. The main runner restored that expectation
without changing runtime behavior. This round does **not** claim the entire
fresh test is green before its rerun.

The prepared complete campaign passed immediately before the fourth round's
Grid/physical-cover changes. A full 70-case final regression, including the
corrected fresh test, is now running and belongs to round 5's evidence. Its
result is not assumed here.

## Unchanged rubric and result

| Dimension                                   |   Weight | Round 3 | Round 4 | Assessment                                                                                                                                        |
| ------------------------------------------- | -------: | ------: | ------: | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fighting and encounter design               |      25% |     7.3 |     7.7 | Grid actively responds to ranged movement; cover and facing are consistent. The remaining breadth/build gaps are substantial.                     |
| XP, skills and meaningful build choices     |      20% |     3.4 |     3.4 | No new skill-tree, mastery-benefit or vital-growth decision has been implemented.                                                                 |
| Crafting, resources and preparation economy |      15% |     6.2 |     6.6 | Actual fresh play reaches the first descendant with earned supplies. Complete test acceptance and broader economic/build coverage remain limited. |
| Reliability and edge cases                  |      15% |     9.0 |     9.1 | 172 units and focused player-input tests support the fixes; the full final regression is still pending.                                           |
| Mechanical feedback and accessibility       |      10% |     8.4 |     8.9 | Independently inspected warning footprint is clear, and action/guard/obstruction explanations now match behavior.                                 |
| Specifications and story                    |       8% |     9.0 |     9.0 | The three-generation transition remains correct; the mistaken test assertion was corrected to the specification.                                  |
| Doubled-map flow                            |       7% |     8.8 |     8.8 | Existing service, preparation and boss routes remain coherent; no second doubling or rearrangement is needed.                                     |
| **Weighted overall**                        | **100%** | **7.0** | **7.2** | **Exact weighted sum 7.186. Below 9.5. One final review round remains.**                                                                          |

## Fixes verified

### Grid now creates avoidable pressure

The controller enters its warning in the same substep that approach movement
reaches the engagement range. If it cannot engage its close discharge after two
seconds of pursuit, it can select the existing fully warned line attack within
its ordinary range. Nearby targets still provoke the defining discharge.

Repeating the critic's original constant-angular-speed orbit from
[round 3](mechanics-quality-round-3.md#mq-12-follow-up--grid-can-remain-in-approach-indefinitely)
produced **12 line warnings, one blast warning and 584 active attack frames**
over 60 seconds, compared with no attacks before. The trajectory avoided damage;
that is acceptable evidence that movement remains a valid response, not a
reason to add unavoidable damage. Its distance from the boss now varied from
approximately 1.5 to 5.35 tiles instead of remaining indefinitely within Ember
range while the boss only followed.

The independent probe establishes this particular regression is fixed. It
does not prove universal encounter balance or a complete production moveset.

### Physical attacks and cover agree

[player-combat.ts](../../src/player-combat.ts) now owns one outgoing facing test
for home and campaign encounters. Melee and Ember both respect actual solid
cover, including owned buildings and scenery that yields to them. The ordinary
boar navigates instead of beginning a strike through an intervening obstacle,
and its incoming damage validates physical obstruction before stamina payment
or equipment wear.

This resolves the earlier asymmetry without redefining catalog damage, item
tiers, improvement XP or repair materials. No save-schema migration is needed
for these behavior changes.

### Warning and directions are readable in the running game

The critic inspected `test-results/guardian-warning-small.png` at 1024×768.
The filled capsule, rounded endpoints, boss label and player position clearly
show the threatened ground. The objective correctly explains the current
guardian response and withdrawal option. The browser case also checks that the
warning itself has not yet damaged the player.

Those are concrete improvements to mechanical readability. Major animation,
effects and character-art approval remain outside this pass.

## Remaining critiques for the final round

1. **MQ-01 — progression:** displayed levels and accumulated skill counters
   still lack the requested mastery choices, skill-tree development and explicit
   HP/mana/stamina growth contract. A passing combat suite cannot close this.
2. **MQ-03 — magic depth:** Ember remains the single fixed spell. Correct
   practice rewards do not provide new tactical purposes or magical mastery.
3. **MQ-07 — builds and economy:** weapon families still share reach, cadence
   and stamina cost; equipment purchasing is unavailable. Crafting and merchant
   preparation therefore do not have demonstrated parity. The fresh opening
   route is one useful data point, not a completed balance matrix.
4. **Validation:** complete the currently running regression, including the
   corrected fresh generation/possession assertions and the complete campaign
   on the final controller/cover implementation. Report failures honestly.
5. **Production tuning:** after the pending skill/purchase decisions, measure
   multiple melee/magic/race choices and recovery from defeat. Record active
   preparation time, resource spend, survivability and encounter duration rather
   than treating a scripted completion time as a new-player target.

No additional reproducible blocking runtime defect was found in this candidate
by this critic. The remaining depth findings are enough to prevent a 9.5
assessment without inventing defects or lowering the rubric. Round 5 should be
the final regression/evidence review and a clear handoff of unresolved mechanics
if the target is still unmet.
