# T048: Add the female halfling appearance

- **Epic:** [E09: Appearance and animation acceptance](../epics/e09-appearance-and-animation-acceptance.md)
- **Status:** Blocked — needs approved female halfling art
- **Design notes:** [art-and-animation.md](../../art-and-animation.md#active-asset-references)
- **Needs first:** [T037](t037-build-a-replayable-animation-acceptance-harness.md)
- **Waiting on:** Approved female halfling reference art and source sprite sheets. These inputs still need to be verified; see [open decisions](../../open-decisions.md).

## What works today

All seven race choices currently use the same adventurer art. The separate
race and sex artwork is missing, so the female halfling appearance is not ready.

## What to do

Let the player choose the female halfling appearance and use that approved look
throughout play. Keep the costume and body size consistent when the character
moves, fights, casts or works. Equipment changes do not need to change the outfit.

## Done when

- [ ] Approved front and rear references are available. The female halfling has art for walking, idle, jumping, melee, casting and the available work actions. List any actions still missing.
- [ ] Use the poses actually present in the source art and its correct mirroring rules. Keep one world scale across actions and preserve the race's intended stature. Sex must not change gameplay statistics.
- [ ] Review this appearance through full animation loops and changes between actions. Check the whole body and foot contact, and record explicit visual approval.

## How to check it

Use T037 to replay the female halfling beside the approved references. Check both
ordinary movement and changes between work and combat. Tests can catch missing
frames, but they cannot approve the appearance.

Follow the [completion checklist](../README.md#completion-contract) and
[test-size guide](../../testing.md). If this work changes saved data, check that
existing saves still load correctly.
