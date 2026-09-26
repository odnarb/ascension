# Gathering feedback

This is the implementation record for [T009](backlog/tickets/t009-finish-gathering-and-depleted-resource-feedback.md).
The [world interaction rules](world-interactions.md#gathering) still own gathering times,
tool bonuses, rewards and recovery.

## Decisions and origin

| Date       | Origin                          | Decision                                                                          | Explanation                                                                                                                           |
| ---------- | ------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                    | Implement T009.                                                                   | Finish the gathering and used-up resource feedback described in the ticket.                                                           |
| 2026-09-26 | Assistant implementation choice | Add painted depleted sprites, short work motions and material-specific particles. | [Presentation](#presentation) explains the first-pass scope. These are not new gathering mechanics or a full character animation set. |
| 2026-09-26 | Existing documented rules       | Keep gathering times, tool efficiency, rewards and 20-second recovery.            | Use the existing equipped-tool and mastery rules. Effects never award items, XP or tool wear.                                         |

## Presentation

Trees leave a stump after a short fall. Stone and iron deposits become low piles
of rubble. Picked plants keep their roots and a few stems, without ripe berries
or a full crop of herbs. These stay visible at normal opacity until their existing
recovery timer expires. The nearby prompt shows how long remains.

Chopping produces chips, mining produces stone fragments, and picking produces
small leaves. A light working motion faces the resource. Bespoke character clips
and visible equipped-tool models remain part of the later character-art work.

The resource's saved recovery timestamp controls its appearance. Loading a save
rebuilds that appearance without replaying a fall or granting anything. Particles
and the fall are temporary presentation only. They pause with the world and are
cleared when loading or leaving it.

## Interruptions and tools

Moving, damage, jumping, Escape, opening a menu, losing focus or leaving home
ends unfinished gathering. Starting again begins a new action. Pressing E again
on the same target does not restart the timer.

The action remembers which gathering tool supplied its speed bonus. Changing
that tool or switching its hand to magic cancels work. This closes a loophole
found during review: previously, switching to magic could keep the faster timer
while avoiding the tool's completion wear. Switching from magic back to a tool
also requires a fresh action. No interrupted action grants items, XP or wear.

Artwork sources, prompts and grounding are recorded in the
[asset notes](depleted-resource-art-prompts.md).

## Verification

Checks completed on 2026-09-26, using the project's [test sizes](testing.md):

| Size or check         | Result                                                     | What it covers                                                                                                                                                                                                    |
| --------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit                  | 444 passing across 30 files, including 22 gathering checks | Base times, tool quality/condition, broken or inactive tools, mastery, rewards, one wear charge and saved 20-second recovery boundaries. No external network.                                                     |
| Medium                | 4 passing                                                  | Existing tracker HTTP/Markdown integration after reconciling B06. No new game network integration was introduced.                                                                                                 |
| Large — gathering     | 8 passing                                                  | Movement, damage, jump, Escape, dialogs, blur and reload cancellation; HUD tool/magic switching; repeated E; paused effects; all five resource types; completion, depletion, saved recovery and restored artwork. |
| Static and production | TypeScript, ESLint and game build pass                     | New presentation module, scene integration and tests.                                                                                                                                                             |

The related game, construction, equipment and map suites add **28 passing browser
checks**, for **36 distinct large checks** in this pass. The first regression run
had one construction-test timing failure: its fixed 700-millisecond wait ended
before the character had landed in simulation time. The test now observes the
jump start and landing before pressing E again, while still checking that work
stays paused. The construction cases were rerun successfully; no construction
gameplay change was needed.

The browser tests use prepared positions and tools. Damage is injected through
the normal game action to isolate interruption from enemy AI. The recovery check
loads a timer near expiry; the unit tests verify the full 20-second rule. These
checks do not substitute for a fresh-character balance run or human feedback.

The [independent review](gathering-feedback-review.md) scored this bounded slice
**9.3/10** after the tool-switching loophole was fixed. Normal-zoom captures show
each resource before, during and after gathering, plus wood chips and a falling
tree. Screenshots are reproducible from `tests/e2e/gathering.spec.ts` and are
written to the ignored `test-results/t009-*.png` files.
