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

## Results — 2026-09-26

[F01 timing](magic-milestone-evidence.md) is measured: both affected full campaign
tests pass. The direct caster enters final Veyr at 56 magic XP, crosses 60 during
that fight, and first selects Winter Grip after victory with no encounters left.
This answers the missing observation without choosing new balance numbers.

[F02 equipment](earned-equipment-evidence.md) passed three fresh campaigns:
Basic leather, Basic iron, and Fine iron with Steadfast. Each earns its purchases,
finishes all seven fights and verifies permanent-return reload. The Fine route
earns its crafting practice and smelted ingot, upgrades the same chest UID and
retains its four crafted clubs. All three finish without retries or potion use.
Their acquisition effort, XP, wear and upkeep are disclosed; independent fight
exposure and the Fine route's additional preparation prevent a causal ranking.

[F03 estate preservation](earned-estate-evidence.md) passed its earned browser
route: three fully funded transitions, six reloads, 30 coin charged per transition
and zero preservation loss. Its balance moved 361 → 331 → 301 → 271. This route's
substantial savings effort also earned general XP; its fights are not a matched
difficulty comparison with the direct campaign routes.

The first estate attempt stopped on a test accounting error after funding:
its trade count included the purchased axe as well as herb sales. Exact coin
checks passed. That failed attempt is retained separately and the corrected
route restarted from a fresh character; that first attempt is not a completed
estate result.

The independent agent has reconciled all six earned-route artifacts. Its final
[evidence review](reviews/u011-evidence-review.md) assesses this bounded work;
it scores the evidence extension **9.2/10** with no blocking discrepancy.
It does not replace U010's game score of 9.1/10 or map score of 8.8/10.
The tracker moves F01–F03 to its completed measurements and leaves F04, human
play feedback, open. No human result is inferred from these automated runs.

| Size / check            | Result                 | Scope                                                                                                                     |
| ----------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Unit                    | 309 passed             | Existing local behavior suite; 13 tracker units also rerun after separating their prepared fixture from the live catalog. |
| Medium                  | 4 passed               | Tracker HTTP/filesystem integration with temporary documents and no external requests.                                    |
| Large: milestone routes | 2 passed, 8.5 minutes  | Direct melee/caster campaigns, separate pre-final snapshot and magic milestone observations.                              |
| Large: equipment routes | 3 passed, 26.0 minutes | Earned leather, iron and Fine/Steadfast campaigns with original equipment identities and final reload.                    |
| Large: estate route     | 1 passed, 10.6 minutes | Fully funded cottage and gear, three successions and six reloads. Failed first attempt is disclosed above.                |
| Large: tracker          | 8 passed, 9.8 seconds  | Isolated document navigation, decisions, persistence, source refresh/removal, errors, keyboard and mobile flows.          |
| Static / production     | Passed                 | Typecheck, lint, game build and tracker build.                                                                            |

The tracker regression fixtures are now frozen separately from current project
status. Its browser refresh test removes the first actual open follow-up, so
closing real measurements does not invalidate the prepared test scenarios.
The live decision ledger and the user's game save remain untouched.
