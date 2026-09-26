# T058: Fix the fox's movement

- **Epic:** [E09: Appearance and animation acceptance](../epics/e09-appearance-and-animation-acceptance.md)
- **Status:** Blocked — needs approved fox art
- **Design notes:** [known-issues.md](../../known-issues.md#movement-complete-gait-and-appearance-review)
- **Needs first:** [T037](t037-build-a-replayable-animation-acceptance-harness.md), [T028](t028-add-huntable-rabbit-fox-and-deer-lifecycles.md)
- **Waiting on:** Approved fox source art and reference. These inputs still need to be verified; see [open decisions](../../open-decisions.md).

## What works today

The existing villager and wildlife art and movement tests cover the surviving
prototype. They do not establish visual approval for the fox or the full
planned cast.

## What to do

Check the fox's movement in the game and fix any broken poses, facing
changes or foot contacts. Use this animal's actual source art and review it
separately from the other wildlife.

## Done when

- [ ] Actual game movement shows every front, rear and mirrored walk pose. Body size stays steady, stopping keeps the last facing direction, and pausing works correctly.
- [ ] Follow all four legs through the fox's gait. Check the whole body, any pixels cut off at frame edges and each foot's contact with the ground.
- [ ] Save reference comparisons and replayable clips for the fox, and record explicit visual approval. Passing pixel tests alone does not count as approval.

## How to check it

Replay the fox facing each direction in T037. Watch all four feet
through a full movement cycle, then check stopping and starting at game speed.
Run the relevant automated animation checks as well; keep their results separate
from the visual review.

Follow the [completion checklist](../README.md#completion-contract) and
[test-size guide](../../testing.md). If this work changes saved data, check that
existing saves still load correctly.
