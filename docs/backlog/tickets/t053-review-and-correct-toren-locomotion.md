# T053: Fix Toren's movement

- **Epic:** [E09: Appearance and animation acceptance](../epics/e09-appearance-and-animation-acceptance.md)
- **Status:** Blocked — needs approved Toren art
- **Design notes:** [known-issues.md](../../known-issues.md#movement-complete-gait-and-appearance-review)
- **Needs first:** [T037](t037-build-a-replayable-animation-acceptance-harness.md), [T029](t029-complete-protected-local-residents-and-decorative-horses.md)
- **Waiting on:** Approved Toren source art and reference. These inputs still need to be verified; see [open decisions](../../open-decisions.md).

## What works today

The existing villager and wildlife art and movement tests cover the surviving
prototype. They do not establish visual approval for Toren or the full
planned cast.

## What to do

Check how Toren moves in the game and fix any pose, facing or foot-contact
problems. Use Toren's actual source art, rather than assuming another
character's animation proves this one works.

## Done when

- [ ] Actual game movement shows every front, rear and mirrored walk pose. Body size stays steady, stopping keeps the last facing direction, and pausing works correctly.
- [ ] Check the whole body, including any pixels cut off at frame edges. Toren's leading leg should alternate, and each planted foot should meet the ground.
- [ ] Save reference comparisons and replayable clips for Toren, and record explicit visual approval. Passing pixel tests alone does not count as approval.

## How to check it

Replay Toren walking, turning, stopping and resuming in T037. Compare the
clips with the approved reference and inspect the foot contacts at game scale.
Run the relevant automated animation checks as well; keep their results separate
from the visual review.

Follow the [completion checklist](../README.md#completion-contract) and
[test-size guide](../../testing.md). If this work changes saved data, check that
existing saves still load correctly.
