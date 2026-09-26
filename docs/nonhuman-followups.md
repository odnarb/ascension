# U011: earned progression and preservation follow-ups

## Decisions and origin

| Date       | Origin                                                                | Decision / work                                                        | Detail                                                                                                                                                  |
| ---------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                                                          | Work on the next critique items and use an independent checking agent. | Continue F01–F03 from the tracker; human playtesting remains pending.                                                                                   |
| 2026-09-26 | Assistant recommendation, accepted by the user's continuation request | Measure second-tier magic timing first.                                | Observe the earned 60-XP crossing, separate the second and final Veyr stages, and record the first legal selection opportunity.                         |
| 2026-09-26 | Assistant measurement choice under that request                       | Extend earned equipment and fully funded estate coverage.              | Use bounded fresh-player routes with real resource costs, ordinary inputs, succession and reload checks. Report each sampled scope explicitly.          |
| 2026-09-26 | Assistant measurement constraint                                      | Preserve current game values while gathering evidence.                 | No XP grants, extra grinding hidden in the caster route, state injection, teleports, accelerated clocks, numeric tuning or invented human observations. |

The first browser startup encountered a Vite `504 Outdated Optimize Dep` for
Phaser before character creation. The game and tracker now use separate dependency
cache directories so their different dependency graphs do not invalidate each
other. Both local services responded after this infrastructure fix; measurements
restart from fresh characters. No gameplay result is claimed from that startup.

## Scope and acceptance

This extends the [closed U010 critique](reviews/u010-review-round-2.md); it does
not reopen that review's score or change the game rules. The tracker catalog's
F01–F03 identify evidence gaps, rather than reproduced blocking gameplay bugs.

- **F01:** retain the actual spell-practice crossing and an independent snapshot
  before final Veyr. Distinguish earning a perk, being able to select it, selecting
  it, and having remaining encounters in which to use it. Do not force a favorable result.
- **F02:** exercise a bounded earned equipment comparison. Record purchase/craft
  inputs, resource effort, quality, chosen perks, maintenance and campaign outcomes.
  Do not equate a scripted route with optimal or universally affordable progression.
- **F03:** fully fund a disclosed estate plan across earned age victories and
  confirm exact once-only charges, asset identity/condition and save/reload continuity.
  A tested cottage and gear portfolio does not establish future business simulation.

All campaign changes in earned routes must use ordinary controls. Read-only
observation of exact state, geometry and collision supports the existing automated
driver and remains disclosed. It does not measure human difficulty or wayfinding.

## Verification plan

Follow the [unit / medium / large policy](testing.md). The new earned browser
routes are **large**, use isolated browser storage and localhost, and run serially
against unchanged runtime code. Add focused unit checks only for meaningful new
pure behavior. No external service is introduced, so no artificial medium suite
is required for these game-evidence additions. Existing tracker integration tests
remain separate.

Retain JSON snapshots and metrics in ignored `test-results/u011-*` directories;
the evidence documents preserve selected observations and reproduction commands.
An independent agent checks provenance, assertions, specifications, claims and
remaining boundaries before follow-ups are marked answered in the tracker.

## Current checkpoint

[F01 timing](magic-milestone-evidence.md) is measured: both affected full campaign
tests pass. The direct caster enters final Veyr at 56 magic XP, crosses 60 during
that fight, and first selects Winter Grip after victory with no encounters left.
This answers the missing observation without choosing new balance numbers.

[F03 estate preservation](earned-estate-evidence.md) passed its earned browser
route: three fully funded transitions, six reloads, 30 coin charged per transition
and zero preservation loss. Its balance moved 361 → 331 → 301 → 271. This route's
substantial savings effort also earned general XP; its fights are not a matched
difficulty comparison with the direct campaign routes.

F02 equipment browser measurements are still in progress.
The first estate attempt stopped on a test accounting error after funding:
its trade count included the purchased axe as well as herb sales. Exact coin
checks passed. That failed attempt is retained separately and the corrected
route restarted from a fresh character; that first attempt is not a completed
estate result.
The independent final review and human playtesting remain pending. The current
309 unit tests, 4 existing tracker medium tests, typecheck, lint and both builds
pass; final evidence-run results will be recorded here when complete.
