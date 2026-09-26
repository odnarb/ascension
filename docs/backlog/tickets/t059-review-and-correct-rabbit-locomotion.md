# T059: Fix the rabbit's movement

- **Epic:** [E09: Appearance and animation acceptance](../epics/e09-appearance-and-animation-acceptance.md)
- **Status:** Blocked — needs approved rabbit art
- **Design notes:** [known-issues.md](../../known-issues.md#movement-complete-gait-and-appearance-review)
- **Needs first:** [T037](t037-build-a-replayable-animation-acceptance-harness.md), [T028](t028-add-huntable-rabbit-fox-and-deer-lifecycles.md)
- **Waiting on:** Approved rabbit source art and reference. These inputs still need to be verified; see [open decisions](../../open-decisions.md).

## What works today

The existing villager and wildlife art and movement tests cover the surviving
prototype. They do not establish visual approval for the rabbit or the full
planned cast.

## What to do

Check the rabbit's movement in the game and fix any broken poses or hops.
Follow the takeoff, airborne motion and landing in the rabbit's actual source
art; another animal's passing review does not cover this one.

## Done when

- [ ] Actual game movement shows every front, rear and mirrored walk pose. Body size stays steady, stopping keeps the last facing direction, and pausing works correctly.
- [ ] Follow all four legs through each hop. Check takeoff and landing separately, the whole body, frame-edge clipping and contact with the ground.
- [ ] Save reference comparisons and replayable clips for the rabbit, and record explicit visual approval. Passing pixel tests alone does not count as approval.

## How to check it

Replay the rabbit facing each direction in T037. Slow down the hop to inspect
all four legs at takeoff and landing, then watch it at normal game speed.
Run the relevant automated animation checks as well; keep their results separate
from the visual review.

Follow the [completion checklist](../README.md#completion-contract) and
[test-size guide](../../testing.md). If this work changes saved data, check that
existing saves still load correctly.
