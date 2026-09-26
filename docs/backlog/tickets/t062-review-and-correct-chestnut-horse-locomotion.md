# T062: Fix the chestnut horse's movement

- **Epic:** [E09: Appearance and animation acceptance](../epics/e09-appearance-and-animation-acceptance.md)
- **Status:** Blocked — needs approved chestnut horse art
- **Design notes:** [known-issues.md](../../known-issues.md#movement-complete-gait-and-appearance-review)
- **Needs first:** [T037](t037-build-a-replayable-animation-acceptance-harness.md), [T029](t029-complete-protected-local-residents-and-decorative-horses.md)
- **Waiting on:** Approved chestnut horse source art and reference. These inputs still need to be verified; see [open decisions](../../open-decisions.md).

## What works today

The existing villager and wildlife art and movement tests cover the surviving
prototype. They do not establish visual approval for the chestnut horse or the full
planned cast.

## What to do

Check the chestnut horse's movement using its own source art. Fix any broken
poses, facing changes or foot contacts. Review this coat separately even if
another horse's animation already passes.

## Done when

- [ ] Actual game movement shows every front, rear and mirrored walk pose. Body size stays steady, stopping keeps the last facing direction, and pausing works correctly.
- [ ] Follow all four legs through the chestnut horse's gait. Check the whole body, any pixels cut off at frame edges and each foot's contact with the ground.
- [ ] Save reference comparisons and replayable clips for the chestnut horse, and record explicit visual approval. Passing pixel tests alone does not count as approval.

## How to check it

Replay the chestnut horse facing each direction in T037. Watch all four feet
through a full walk cycle and compare this coat with its own approved reference.
Run the relevant automated animation checks as well; keep their results separate
from the visual review.

Follow the [completion checklist](../README.md#completion-contract) and
[test-size guide](../../testing.md). If this work changes saved data, check that
existing saves still load correctly.
