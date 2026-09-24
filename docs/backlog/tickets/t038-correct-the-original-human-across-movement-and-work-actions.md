# T038: Correct the original human across movement and work actions

- **Epic:** [E09: Appearance and animation acceptance](../epics/e09-appearance-and-animation-acceptance.md)
- **Status:** Blocked — decision/evidence
- **Requirement source:** [art-and-animation.md](../../art-and-animation.md#one-appearance-across-every-action)
- **Dependencies:** [T037](t037-build-a-replayable-animation-acceptance-harness.md)
- **Decision/evidence gates:** Evidence: approved work-action artwork. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

Current movement/combat use existing source sheets; recovered articulated-rig and work source are absent.

## Implementation scope

Complete the original male-human gait and work actions using combat recovery frames 3/7 as appearance references; preserve the working renderer where suitable.

## Acceptance criteria

- [ ] Walk/idle/jump/melee/cast/chop/mine/gather/build retain costume, body mass and proportions across available views.
- [ ] Gait follows traveled distance, preserves phase/facing when stopped, alternates leading legs and freezes while paused.
- [ ] Review complete limbs, contact/swing, tools and transitions in replayable clips; do not claim visual approval merely because tests pass.

## Validation and completion

Run the per-appearance replay and automated coverage appropriate to this ticket; retain explicit visual review evidence. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
