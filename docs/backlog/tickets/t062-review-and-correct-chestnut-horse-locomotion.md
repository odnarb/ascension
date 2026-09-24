# T062: Review and correct chestnut horse locomotion

- **Epic:** [E09: Appearance and animation acceptance](../epics/e09-appearance-and-animation-acceptance.md)
- **Status:** Blocked — decision/evidence
- **Requirement source:** [known-issues.md](../../known-issues.md#movement-complete-gait-and-appearance-review)
- **Dependencies:** [T037](t037-build-a-replayable-animation-acceptance-harness.md), [T029](t029-complete-protected-local-residents-and-decorative-horses.md)
- **Decision/evidence gates:** Evidence: approved chestnut horse source/reference. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

Existing villager/wildlife sheets and movement tests cover only the surviving prototype, not the full documented cast.

## Implementation scope

Review and correct chestnut horse independently using its actual active source and gameplay movement.

## Acceptance criteria

- [ ] Capture every front/rear/mirrored walk pose through actual movement, with stable scale, retained idle facing and pause behavior.
- [ ] Check complete anatomy, source boundaries and ground contact; bipeds alternate leading legs, quadrupeds trace all four legs, and rabbit takeoff/landing is reviewed where applicable.
- [ ] Keep reference comparisons and replayable clips with an explicit visual decision for chestnut horse; passing pixel tests cannot stand in for approval.

## Validation and completion

Run the per-appearance replay and automated coverage appropriate to this ticket; retain explicit visual review evidence. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
