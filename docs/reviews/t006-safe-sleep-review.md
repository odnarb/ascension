# T006 safe-sleep review

## Scope and status

**9.3/10 for the current-boar sleep and respawn slice; exact weighted score 9.32. No required fix remains within this bounded scope.**

| Date       | Origin / role                   | Record                                                                                                                                        |
| ---------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                    | Make another push on an implementation ticket with independent critique.                                                                      |
| 2026-09-26 | Assistant implementation choice | Harden one-day sleep and recovery of the existing boar. [Safe-sleep notes](../safe-sleep.md) record the choices and unchanged rules.          |
| 2026-09-26 | Independent assistant critic    | Read the owning specifications, source changes and focused tests. This critic writes the review, not runtime code, tests or browser captures. |

This review covers the current boar and sleep flow. It does not close
[T006](../backlog/tickets/t006-implement-safe-one-day-sleep-with-independent-recovery.md),
T026 or T027. Three independently saved boars, ordinary-animal lifecycles,
production habitat widths and full regional navigation remain separate work.
The proposed 12-tile buffer is not introduced.

## Fixed rubric

These weights were set before final browser evidence. Test counts support the
claims below; they do not determine the score.

| Dimension                         |   Weight | Score / 10 | Assessment                                                                                                                                                                                        |
| --------------------------------- | -------: | ---------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sleep and state preservation      |      30% |        9.5 | Existing day, timer, vital and construction rules remain intact; threat boundaries now agree and failed sleep preserves the encounter.                                                            |
| Respawn gates and camera behavior |      35% |        9.4 | Loot, elapsed time, player distance and complete sprite/shadow visibility all gate return. Current camera inputs avoid stale-view permission, and saved negative timestamps remain usable.        |
| Local home validity and caching   |      20% |        9.0 | Existing restrictions and bidirectional edges drive deterministic selection. A connected local walk is demonstrated; complete habitat navigation remains outside this slice.                      |
| Integration feedback and evidence |      15% |        9.2 | The retained dialog explains rejected sleep. Prepared camera probes and real sleep, combat, harvest and reload controls cover the integration boundaries without claiming an earned campaign run. |
| **Weighted score**                | **100%** |    **9.3** | **Exact total: 9.32.**                                                                                                                                                                            |

## Findings

The source uses one sleep-safety predicate in both the scene and reducer,
retaining the existing reducer boundary: a living threat closer than four tiles
prevents sleep. Failed sleep leaves the dialog open with its reason and avoids
the old unconditional scene reset.

Respawn now considers the translated bounds of both the boar image and its
Ellipse shadow. The camera rectangle is derived from current scroll, size and
zoom rather than the previous rendered `worldView`. This matches the current
unrotated, center-origin Phaser camera; its `centerOn` path clamps scroll before
the respawn check. The two-world-pixel margin covers rendering rounding without
changing a gameplay distance.

Home selection joins valid half-tile samples only through edges traversable in
both directions. It favors the largest connected group, with deterministic
nearest-home and coordinate ties. Requiring at least one edge eliminates an
isolated clear point; it does not prove a complete habitat or hunting route.
The cache key includes the property and campaign state that can change the
current restrictions.

| Required correction                                                                                                                                                                                                           | Resolution                                                                                                                                                                                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The first respawn helper rejected all negative defeat timestamps, although the save parser accepts `monsterDefeatedAt` down to -10000 and the initial sentinel is -9999. A valid loaded dead/looted state could wait forever. | The helper now accepts finite timestamps and lets elapsed time determine readiness. Three parseSave-backed cases at -10000, -9999 and -0.01 failed before the fix and passed afterward, as reported by the main runner. Source review confirms the other safety gates remain in place. |

## Evidence and limits

The critic inspected the three new helpers, model/scene/UI integration, four
focused unit files, browser tests and the local Phaser camera implementation.
Independent visual inspection covered `safe-sleep-rested.png`,
`safe-sleep-rejected.png`, `safe-sleep-near-player-900.png` and
`safe-sleep-returned-wildlife.png` in `test-results/`. The rejection reason is
readable inside the retained dialog. The other captures agree with the observed
rested, absent-boar and post-harvest states; screenshots alone do not establish
that rewards happened exactly once.

Execution was performed by the main runner and test worker, not rerun by this
critic:

- **Unit:** 581/581 across 38 files after the timestamp fix. The focused respawn
  suite reports 61 passing checks, including the three saved-state regressions.
- **Medium:** 4/4 existing local tracker checks passed; this slice adds no game
  network service.
- **Large:** The worker reported 4/4 new safe-sleep cases passing. Rejection and
  immediate camera-edge checks use explicitly paused, prepared probes. Sleep,
  movement, resize, save/reload and the returned animal's subsequent kill and
  one-time E harvest use ordinary controls. The main runner's final batch passed
  **15/15 on the final runtime**: safe sleep 4, boar 3, map layout 6 and
  construction 2. These include the four focused cases, rather than adding four
  more distinct tests. Results are recorded under `test-results/t006-final`.
- Final typecheck, lint and production build passed after the timestamp fix.

Prepared saves and camera/threat probes establish edge behavior rather than
earned progression or human difficulty. Follow the [test sizes](../testing.md).
Human feedback on sleep pacing and wildlife feel remains open; it is not used
as an automatic ceiling on this source-and-behavior score.
