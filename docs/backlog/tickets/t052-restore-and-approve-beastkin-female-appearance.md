# T052: Restore and approve beastkin female appearance

- **Epic:** [E09: Appearance and animation acceptance](../epics/e09-appearance-and-animation-acceptance.md)
- **Status:** Blocked — decision/evidence
- **Requirement source:** [art-and-animation.md](../../art-and-animation.md#active-asset-references)
- **Dependencies:** [T037](t037-build-a-replayable-animation-acceptance-harness.md)
- **Decision/evidence gates:** Evidence: approved beastkin female reference and source sheets. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

Seven race choices currently share the surviving adventurer appearance; the expanded race/sex sources are not present.

## Implementation scope

Implement beastkin female selection and gameplay appearance with a consistent costume and body scale across actions.

## Acceptance criteria

- [ ] Provide approved front/rear references and beastkin female coverage for walking, idle, jump, melee, casting and available work actions; missing actions remain explicit gaps.
- [ ] Use actual source pose counts/mirroring and fixed world scale; follow the female-orc exception only where applicable to this source. Race stature stays meaningful and sex does not change statistics.
- [ ] Run replayable per-appearance review across loops/transitions, complete anatomy and foot contacts; record explicit visual sign-off. No equipment-driven outfit system is included.

## Validation and completion

Run the per-appearance replay and automated coverage appropriate to this ticket; retain explicit visual review evidence. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
