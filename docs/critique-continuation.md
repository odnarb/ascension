# Mechanics critique continuation

## Decisions and origin

| ID    | Date       | Origin                                             | Decision                                                                                                                                                              | Explanation                                                                                                                                                                                                                           |
| ----- | ---------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| U010  | 2026-09-26 | User request                                       | Fix the current critique; use an independent critic to assess mechanics, edge cases, specifications, story and the doubled map. Stop at 9/10 or after five rounds.    | Starts at `8c5a075`. This is a new loop; prior U006, U008 and U009 scores remain historical.                                                                                                                                          |
| CC001 | 2026-09-26 | Assistant scope interpretation                     | Review and improve the existing 45×40 map as needed; do not double it again.                                                                                          | It already contains twice the original 30×30 tile area. Preserve world revision 2 and existing property unless an evidenced map defect requires a change.                                                                             |
| CC002 | 2026-09-26 | Assistant implementation recommendation under U010 | Permit first-time selection of earned perks in a cleared refuge between encounters; keep free respec at the home legacy stone.                                        | Addresses the location restriction identified in open decision B08. Retain existing thresholds, prerequisites, exclusive choices and no-refill behavior. This alone does not prove a 60-XP tier arrives before the final encounter.   |
| CC003 | 2026-09-26 | Assistant verification plan                        | Add an earned route with real defeat/checkpoint retry and funded preservation; compare equipment and defensive builds under matched production rules.                 | Observe normal inputs and real resource/condition outcomes. Label prepared comparisons separately from earned routes.                                                                                                                 |
| CC004 | 2026-09-26 | Assistant evidence constraint                      | Investigate XP asymmetry and final-boss pressure before selecting further tuning.                                                                                     | Keep catalog values authoritative. Automated exact-state play is not human playtesting; actual user feedback is recorded separately if supplied.                                                                                      |
| CC005 | 2026-09-26 | Assistant implementation recommendation under U010 | Successful hostile spell hits and consumed Ward prevention award magic practice only; general XP remains attached to existing victories and other productive actions. | Removes extra vital growth from splitting identical hostile damage across more casts. Keep all previously earned XP, skill thresholds, victory rewards, race rounding on general rewards and save caps. No migration or free healing. |

CC002 permits choices after Veyr is defeated in refuges 1, 3 and 4, and in
the encounter-free second refuge after the first victory. Active encounters,
death and pending life summaries remain blocked. Home threat checks apply only
in the home world; respec still requires the actual home legacy stone.

On 2026-09-26 the user confirmed they have not played yet and will provide
feedback later. Human difficulty, comprehension and wayfinding remain pending.

The [story](story-and-progression.md), [campaign decisions](decisions/README.md),
[catalog](item-catalog.md) and approved mastery/free-respec direction govern
the work. Thresholds and encounter tuning are provisional implementation
choices, not permission to invent a new story, item scale or extra map expansion.

## Acceptance and review loop

Use the same seven dimensions and weights as the
[U008 review](reviews/mechanics-balance-review.md#final-stable-rubric-assessment).
Each numbered U010 report belongs to the independent critic. A score below nine
must include concrete findings and fixes; the main runner implements and verifies
them before requesting the next round. Stop on the first score of at least nine
or after round five, retaining the final score and unresolved work.

Human sessions cannot be manufactured. The [playtest protocol](mechanics-playtest.md)
remains a plan until a person supplies observations. The implementation can close
measured correctness and mechanics gaps while retaining that confidence limit.

## Verification

Follow the [test-size policy](testing.md): local unit tests for pure rules,
medium tests for relevant network integrations if any, and large browser tests
for player input, progression and persistence. Freeze runtime files during
browser batches. Keep prepared, earned and human evidence distinct.

The candidate implements CC002 and CC005. No catalog, world coordinates, save
format or boss numeric tuning changed. Source and deterministic comparisons
support retaining equipment and Veyr values pending human feedback.

- [Round 1](reviews/u010-review-round-1.md): **8.8/10** (8.810 exact), map **8.8**.
- [Matched equipment and Veyr comparisons](build-balance-evidence.md) include
  eighteen local unit cases and explicitly retain the stationary-caster win.
- [Earned funded recovery](earned-recovery-evidence.md) starts fresh and tests
  genuine failure, exact checkpoint restoration, paid upkeep and succession.

The full local unit suite passes **288 tests across 22 files**. Typecheck,
ESLint and the production build pass. Browser verification and the next
independent review are in progress; their results are recorded below when done.
