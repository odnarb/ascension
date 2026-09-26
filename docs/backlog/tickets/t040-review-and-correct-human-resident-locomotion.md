# T040: Fix the human resident's walk

- **Epic:** [E09: Appearance and animation acceptance](../epics/e09-appearance-and-animation-acceptance.md)
- **Status:** Blocked — needs approved resident source art
- **Design notes:** [known-issues.md](../../known-issues.md#movement-complete-gait-and-appearance-review)
- **Needs first:** [T037](t037-build-a-replayable-animation-acceptance-harness.md), [T029](t029-complete-protected-local-residents-and-decorative-horses.md)
- **Waiting on:** An approved human-resident source and reference. See [open decisions](../../open-decisions.md); use the actual source rather than an assumed layout.

## What works today

The existing villager and wildlife sheets and movement tests cover the surviving prototype, not the full planned cast.

## What to do

Review the human resident separately, using its active source artwork and real gameplay movement, then correct its walking animation.

## Done when

- [ ] Capture every front, rear, and mirrored walking pose during movement. Keep scale stable, preserve idle facing, and stop the animation while paused.
- [ ] Check the complete body, sprite-sheet edges, and foot contact with the ground. The resident's leading leg alternates correctly.
- [ ] Keep reference comparisons and replayable clips with an explicit visual decision for the human resident. Passing pixel checks does not replace that review.

## How to check it

Replay the resident's walk, stops, turns, and pauses at game size and enlarged size. Keep the reference comparisons, automated results, and visual decision. Follow the [shared completion checklist](../README.md#completion-contract), with save checks only if saved data changes. This review is not yet complete.
