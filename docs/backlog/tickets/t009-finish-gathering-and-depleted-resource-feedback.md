# T009: Finish gathering and depleted-resource feedback

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Blocked — decision/evidence
- **Requirement source:** [world-interactions.md](../../world-interactions.md#gathering)
- **Dependencies:** None
- **Decision/evidence gates:** Evidence: work/depleted artwork is missing from the recovered asset set. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

src/scene.ts already has timed gathering and target-following progress; tool wear and speed exist in src/equipment.ts. Depletion currently relies on existing sprite treatment.

## Implementation scope

Add chopping/mining/picking feedback and depleted art around the existing gathering behavior.

## Acceptance criteria

- [ ] A completed tree gather tips the tree away and leaves a stump; depleted rocks/plants remain identifiable until recovery.
- [ ] Wood chips, stone fragments and leaves accompany matching work actions without granting extra rewards.
- [ ] Movement, damage, jump, Escape and dialogs cancel unearned progress; loading never resumes gathering. Retain 2/5/7-second base timing, tool formula and one completed-action wear.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
