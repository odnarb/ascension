# Safe sleep and boar recovery

This is a bounded continuation of [T006](backlog/tickets/t006-implement-safe-one-day-sleep-with-independent-recovery.md).
It records the original single-boar hardening. The later
[T026 continuation](independent-wildlife.md) applies that foundation to three
independently saved boars. T006 stays staged for broader habitat/species scope.

## Decisions and origin

| Date       | Origin                          | Decision                                                                                                    | Explanation                                                                                                                                                                                                                                         |
| ---------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                    | Make another push on a ticket.                                                                              | Continue implementation with documented results and independent critique.                                                                                                                                                                           |
| 2026-09-26 | Assistant selection             | Harden T006's current sleep and boar recovery path.                                                         | This can improve the playable build without inventing production habitats or changing balance.                                                                                                                                                      |
| 2026-09-26 | Existing game rules             | Retain one day, 4,320 action seconds, the 35-second boar delay, and the existing threat/habitat distances.  | [Sleep rules](time-and-calendar.md#sleep-and-deliberate-skips) and [current hunting behavior](world-interactions.md#hunting-and-remains) remain authoritative. The reducer's existing sleep boundary rejects living threats closer than four tiles. |
| 2026-09-26 | Assistant implementation choice | Test the complete boar and shadow against the current camera view, with a two-world-pixel rendering margin. | A ground point outside the frame does not prove the animal is invisible. The margin covers rendering rounding; it does not enlarge a gameplay safety distance.                                                                                      |
| 2026-09-26 | Assistant implementation choice | Prefer a connected part of the existing habitat when choosing a replacement home.                           | [Home selection](#home-selection) avoids isolated clear points without defining a new habitat.                                                                                                                                                      |

## Sleep

The scene and reducer use the same four-tile threat rule. A rejected rest leaves
the dialog open with its reason and does not reset the live encounter. A
successful rest advances the existing clocks, restores maximum vitals, expires
eligible recovery timers, and supplies no construction work. Unharvested remains
keep their location and loot state. Sleep never creates a descendant or bypasses
an unfinished boss.

## Home selection

Use the existing half-tile candidate grid and current five-tile territory,
protected roads/village, collision, terrain and two-tile property exclusions.
Join neighboring candidates only when movement can traverse the edge in both
directions. Choose the largest connected group, then the point nearest the
original home, breaking equal-distance ties by y and x. At least one traversable
edge is required; an isolated clear point is insufficient. This proves a local
walk is possible, not that an entire production region is connected.

Recompute when property or terrain-affecting state changes. If no candidate is
valid, defer respawn. A harvested boar can return only after its existing delay,
more than five tiles from the player, with its whole displayed body and shadow
outside the actual current viewport. Sleep, reload and resize do not bypass
these checks. A saved unharvested boar never respawns over its remains.

## Verification

Checks use the [documented test sizes](testing.md). The September 26 full unit
run passes **581 tests across 38 files**, including 86 new sleep, respawn,
camera and connected-home checks. The existing tracker medium suite passes
**4/4**. Typecheck, lint and the production build pass. No new game service or
save format is introduced.

All **15 large browser tests** pass after the compatibility correction: four
dedicated safe-sleep cases, three boar cases, six map-layout cases and two
construction cases. These ran serially against the final runtime.
Prepared isolated saves establish the test conditions; actual controls exercise
sleep, movement, resizing, saving/reloading, and a respawned boar's combat and
once-only harvest. The exact camera-edge/zoom checks use an explicit paused
fixture and one scene update. Failed-rest coverage injects a threat after the
real hearth menu opens, because ordinary wildlife cannot enter that protected
site. These cases establish behavior, not fresh-character balance or human
difficulty. Captures cover the rejected-rest explanation and 1440×900/900×700
views.

The independent review caught an accepted-save edge case: negative defeat
timestamps, including the initial -9999 sentinel, must remain eligible under
the elapsed-time rule. Three parse/save regressions failed before the fix and
pass afterward; unharvested or visible remains still prevent spawning. The
[review](reviews/t006-safe-sleep-review.md) scores this current-boar slice
**9.3/10** (exact 9.32), with no required fix left. That score does not close
the wider wildlife ticket or rate the whole game.

Three independently saved boars were subsequently added in
[T026](independent-wildlife.md). Ordinary-animal lifecycles, full production
habitat/corridor rules and human playtesting remain separate work. T006 stays
staged for that wider scope.
