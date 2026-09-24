# Perk readiness review

## Scope and evidence

This independent review covers the September 24, 2026
[U009 perk readiness slice](../perk-readiness.md): discovering earned,
unselected mastery tiers and understanding whether they can be selected now.
It does not rescore the campaign, map, combat balance, or overall mechanics.
The preceding [U008 review](mechanics-balance-review.md) remains the source
for the overall 8.7/10 mechanics assessment.

The reviewer did not implement the feature. Review includes source and test
inspection plus an independent local run of the readiness and existing mastery
unit files: **27 tests passed**. The first new browser batch passed three of
four cases and exposed an inconsistent campaign keyboard binding. That defect
was corrected and the affected flows rerun; no human playtest is claimed.

Final verification reported by the implementation runner is **268 unit tests
across 21 files**, **33 distinct large browser cases**, and passing typecheck,
full ESLint and production build. The 33 browser cases comprise 22 existing
menu, mastery and control checks plus an 11-case final batch containing the
four new readiness cases, five campaign cases and two campaign-resume cases.
The reviewer confirmed both retained final batch manifests report success,
inspected the new test assertions and source correction, and viewed the
900×700 and 1440×900 HUD and journal screenshots. The initial failed batch is
not counted as a clean pass. No medium suite or remote integration was added.

## Acceptance checks

| Concern                         | Reviewed behavior                                                                                                                                                                                                       | Status                                                                                                                                                          |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Counts and prerequisites        | Counts a skill tier once, regardless of its two alternatives. At 60 XP with neither tier selected, two choices are earned and only one is immediately selectable.                                                       | Source and unit checks pass.                                                                                                                                    |
| Selection and refund            | Selected tiers stop counting. Free respec restores earned choices without spending XP or changing the selection contract.                                                                                               | Source and unit checks pass.                                                                                                                                    |
| Location and safety             | Earned choices remain discoverable when death, a life summary, an encounter, a non-home location, or nearby threats prevent selection. Existing validation supplies the reasons.                                        | Source and unit checks pass.                                                                                                                                    |
| State and persistence           | Readiness is derived without mutating state or introducing saved notification flags. Parsed saves and resets recompute the counts.                                                                                      | Source and unit checks pass.                                                                                                                                    |
| Navigation and focus            | Journal skill actions open the matching mastery skill. Updating the cue retains the existing button and does not automatically open a menu or move focus. J now opens that journal both at home and in campaign scenes. | Browser checks pass, including earning a threshold through gathering, focus preservation, menu pause and returning home through the existing E/withdrawal flow. |
| Accessible and compact feedback | Cues use text as well as color. Skill links expose explanatory descriptions; the header has an accessible description and tooltip.                                                                                      | Independently inspected 900×700 and 1440×900 HUD and journal screenshots: readable without horizontal clipping, including the maximum 12-tier count.            |

## Finding and correction

| ID       | Finding                                                                                                                                                                                                               | Required correction                                                                                                                                                                                                       | Status                                                                                                                                                                                                                               |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| U009-R01 | In campaign scenes, pressing J opened the campaign page, while the HUD cue and documented binding identify J as the skills journal. The new location test could not reach the promised skill row using that shortcut. | Use the same skills-journal handler as the overworld. Preserve E as the encounter interaction/retreat route and preserve the home-only selection rule. Rerun the location test plus affected campaign and control checks. | Resolved: the one-line handler correction passed the final four readiness cases and seven campaign/resume regressions. The location test retains its original assertions and additionally verifies pause plus E/withdrawal behavior. |

## Assessment

**9.5/10 for this bounded slice. No required code fixes remain.** This is an
independent implementation assessment, not a whole-game quality score or a
measured human-usability rating.

The cues correctly distinguish earned, unselected tiers from immediately
selectable choices. Prerequisites and unsafe locations remain visible rather
than silently hiding earned progression. Selection, respec, reload and the
newly corrected campaign shortcut work through ordinary inputs. The feedback
is readable at both inspected sizes, supplies accessible descriptions and
does not force a menu or steal focus when practice crosses a threshold.

The implementation preserves the
[mastery contract](../mastery-and-builds.md), including no free healing, no XP
spending and no selection during an encounter. Automated focus and text checks
do not replace testing with a screen reader or observing unaided players;
those are the remaining confidence limits for this small feature, rather than
reasons to expand its scope.

This slice does not resolve late mastery timing during the pursuit, expand
selection locations, or establish unaided human discovery. Those remain
separate decisions or playtesting work.
