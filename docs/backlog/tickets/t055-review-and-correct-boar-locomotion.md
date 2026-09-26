# T055: Fix the boar's movement

- **Epic:** [E09: Appearance and animation acceptance](../epics/e09-appearance-and-animation-acceptance.md)
- **Status:** Blocked — needs approved boar art
- **Design notes:** [known-issues.md](../../known-issues.md#movement-complete-gait-and-appearance-review)
- **Needs first:** [T037](t037-build-a-replayable-animation-acceptance-harness.md), [T026](t026-persist-independent-wildlife-territories-and-remains.md)
- **Waiting on:** Approved boar source art and reference. These inputs still need to be verified; see [open decisions](../../open-decisions.md).

## What works today

The existing villager and wildlife art and movement tests cover the surviving
prototype. They do not establish visual approval for the boar or the full
planned cast.

## What to do

Check the boar's movement in the game and fix any broken poses, facing
changes or foot contacts. Use this animal's actual source art and review it
separately from the other wildlife.

## Done when

- [ ] Actual game movement shows every front, rear and mirrored walk pose. Body size stays steady, stopping keeps the last facing direction, and pausing works correctly.
- [ ] Follow all four legs through the boar's gait. Check the whole body, any pixels cut off at frame edges and each foot's contact with the ground.
- [ ] Save reference comparisons and replayable clips for the boar, and record explicit visual approval. Passing pixel tests alone does not count as approval.

## How to check it

Replay the boar facing each direction in T037. Watch all four feet
through a full movement cycle, then check stopping and starting at game speed.
Run the relevant automated animation checks as well; keep their results separate
from the visual review.

Follow the [completion checklist](../README.md#completion-contract) and
[test-size guide](../../testing.md). If this work changes saved data, check that
existing saves still load correctly.
