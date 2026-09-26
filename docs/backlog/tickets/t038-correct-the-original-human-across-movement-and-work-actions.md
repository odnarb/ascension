# T038: Fix the original human's movement and work animations

- **Epic:** [E09: Appearance and animation acceptance](../epics/e09-appearance-and-animation-acceptance.md)
- **Status:** Blocked — needs approved work-action artwork
- **Design notes:** [art-and-animation.md](../../art-and-animation.md#one-appearance-across-every-action)
- **Needs first:** [T037](t037-build-a-replayable-animation-acceptance-harness.md)
- **Waiting on:** Approved work-action artwork. See [open decisions](../../open-decisions.md); do not substitute guessed source art.

## What works today

Movement and combat use the existing source sheets. The recovered articulated rig and work-action sources are missing.

## What to do

Finish the original male human's walking and work actions. Use combat recovery frames 3/7 as the appearance references, and keep the working renderer where it fits.

## Done when

- [ ] Walking, idle, jumping, melee, casting, chopping, mining, gathering, and building keep the same costume, body mass, and proportions across available views.
- [ ] Walking follows distance traveled, alternates the leading leg, keeps its phase and facing when stopped, and freezes while paused.
- [ ] Replayable clips show complete limbs, planted and swinging feet, tools, and changes between actions. Passing tests alone does not mean the artwork is visually approved.

## How to check it

Replay every available action at game size and enlarged size, comparing it with the approved reference. Keep the clips and the visual decision alongside automated results. Follow the [shared completion checklist](../README.md#completion-contract), with save checks only if saved data changes. This work is not yet delivered.
