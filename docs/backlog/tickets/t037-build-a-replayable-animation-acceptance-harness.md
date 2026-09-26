# T037: Add replayable animation reviews

- **Epic:** [E09: Appearance and animation acceptance](../epics/e09-appearance-and-animation-acceptance.md)
- **Status:** Ready
- **Design notes:** [art-and-animation.md](../../art-and-animation.md#required-animation-review)
- **Needs first:** None
- **Waiting on:** No additional decision is needed for this work.

## What works today

Walking and combat unit tests exist. The documented `test:animations` command and full appearance review are still missing.

## What to do

Build a repeatable way to capture and review the current animations. List missing appearances or actions clearly instead of treating them as passed.

## Done when

- [ ] Capture front, rear, and mirrored movement cycles and action changes during real gameplay movement, at game size and enlarged size. Include references, sprite origins, and fixed scales.
- [ ] Check alternating foot contacts for people, all four legs for four-legged animals, rabbit takeoff and landing, facing, complete bodies, and feet meeting the ground.
- [ ] Automated pixel or pose checks cannot approve the art. Changes to reference captures need deliberate visual review, and missing assets never count as passing appearances.

## How to check it

Run the replay and automated checks for each appearance, then keep the clips and the visual review result. Follow the [shared completion checklist](../README.md#completion-contract), including save checks if any saved data changes. This review tool and its checks are still to be completed.
