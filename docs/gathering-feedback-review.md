# T009 gathering feedback review

**Result: 9.3/10.** The first-pass gathering feedback meets T009's scope after
fixing the tool-switching issue below. No required fixes remain in this review.
This score covers this ticket, not the whole game or production animation quality.

| Date       | Reviewer                    | Scope                                                                           | Method                                                                                                                                               |
| ---------- | --------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | Independent critique helper | [T009](backlog/tickets/t009-finish-gathering-and-depleted-resource-feedback.md) | Read the ticket, rules, implementation and tests; inspect current normal-zoom browser captures; check the implementer's reported validation results. |

The reviewer did not write the implementation or tests. Browser evidence came
from the test worker; this was not a separate human play session. The owning
rules remain in [world interactions](world-interactions.md#gathering), with
delivery choices recorded in [gathering feedback](gathering-feedback.md).

## Score

The weights were fixed before final visual inspection. Automated checks support
the behavior assessment; they do not establish visual quality or player enjoyment.

| Area                                            | Weight   | Score    | Assessment                                                                                                                                                          |
| ----------------------------------------------- | -------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Preserve gathering rules and rewards            | 30%      | 9.5      | Base times, tool efficiency, mastery modifiers, yields and wear remain intact. Only successful completion grants rewards.                                           |
| Interruptions, saves and recovery               | 30%      | 9.5      | Unfinished work cancels cleanly. Saved recovery deadlines restore depleted appearances without replaying completion. Effects pause with the world.                  |
| Visual recognition, grounding and work feedback | 25%      | 8.7      | Stumps, lower rubble and picked plants read as changed resources. Progress and recovery are clear; the character motion and particles remain modest.                |
| Integration, scope and validation               | 15%      | 9.3      | The change preserves fixture IDs, locations and save rules. Focused browser checks cover actual input, with prepared states and injected damage clearly identified. |
| **Weighted total**                              | **100%** | **9.27** | **Reported as 9.3/10; clears the 9/10 review threshold.**                                                                                                           |

## What the review found and fixed

The initial source pass found a tool-switching exploit. Gathering kept the speed
calculated when work started, but completion charged wear to the tool active at
the end. Clicking the HUD hand slot to use magic could therefore keep the tool's
speed bonus without paying its wear.

The scene now remembers the matching tool's unique ID and cancels work if that
tool changes or becomes inactive. The added browser test clicks the actual HUD
control in both directions, verifies that neither canceled attempt pays a reward
or charges wear, and then completes a fresh attempt with one wear charge.

The first working captures did not clearly show the fragments, and the first fall
capture showed a nearly upright tree. The test worker added
captures with active fragments and a fall angle greater than 10 degrees. This
closed an evidence gap; it did not require another visual redesign.

## What holds up

- The presentation code cannot grant items, XP or tool wear. Those remain in the
  existing gather action. The repeated-E and recovery checks prevent a second
  completion during the same recovery period.
- Movement, damage, jumping, Escape, dialogs, focus loss and reload cancel
  unfinished work. Loading reconstructs the depleted appearance from the saved
  deadline and clears temporary particles and falling trees.
- Recovery remains 20 seconds of simulation time. The unit checks cover the exact
  boundary; the browser checks verify that the original appearance returns without
  granting anything or replaying a fall.
- Trees leave a grounded stump. Stone and iron become lower, distinguishable
  rubble piles. Berries lose their fruit, and herbs become a clipped cluster.
  The remains stay opaque, and the nearby prompt explains when gathering returns.
- The change does not move fixtures, alter the map, or rename saved resource IDs.
  The historical `copper-6` ID still refers to its current iron deposit, and the
  existing property-aware fixture visibility remains in use.

## Evidence

The reviewer inspected the before, working and depleted captures for tree,
stone, iron, berries and herbs at the normal 1440 × 900 game viewport, plus the
tree completion and motion captures. The assets sit on the same ground plane as
their original fixtures. The tree pivots away from the player, and chips appear
at its trunk while the progress label remains readable.

| Evidence                                                                      | Coverage                                                                                                                   |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `test-results/t009-before-*.png`, `t009-working-*.png`, `t009-depleted-*.png` | All five resource types before work, during work and after completion.                                                     |
| `test-results/t009-work-motion.png`                                           | A live chip burst at normal zoom.                                                                                          |
| `test-results/t009-fall-motion.png`                                           | A tree partway through its fall, beyond the upright starting frame.                                                        |
| [Unit tests](../tests/unit/gathering.test.ts)                                 | 22 new local checks: base times, tool factors, active/broken tools, perks, yields, wear, reload and the recovery boundary. |
| [Large browser tests](../tests/e2e/gathering.spec.ts)                         | 8 passing cases: interruptions, HUD tool switching, all five resource completions, and saved recovery.                     |

The implementer reported the full 444-test unit suite, 4 existing medium tests,
type checking, lint and production build passing. The final 8-case gathering
browser run passed after the tool-ID fix. These results were reported by the
runner and test worker, not independently rerun by the reviewer. Wider gameplay
regression results belong in the [feature verification record](gathering-feedback.md#verification).

The browser tests use prepared positions and equipment to isolate gathering;
the damage case injects a real reducer damage event. They are not a fresh
campaign playthrough. See [test sizes](testing.md) for the distinction between
unit, medium and large tests. This ticket adds no network integration requiring
a new medium test.

## Remaining limits

The character uses a small facing and working motion. Full chopping, mining and
picking clips with visible tools remain later character-animation work. This
delivery does not claim those production assets are finished.

Small plant remains and individual particles are subtle at normal zoom. The
progress bar, changed silhouette and recovery prompt carry most of the state
information. Stronger hand-to-tool motion and more expressive effects can improve
the eventual production pass; they are not blockers for this ticket.

Actual player feedback is still needed on gathering pace, interruption feel and
how quickly the depleted states become familiar. Human testing remains open and
was neither completed nor used as an arbitrary ceiling on this scoped score.
