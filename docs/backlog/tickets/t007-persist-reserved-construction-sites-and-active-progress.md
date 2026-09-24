# T007: Persist reserved construction sites and active progress

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Queued — dependencies
- **Requirement source:** [world-interactions.md](../../world-interactions.md#active-construction-and-crops)
- **Dependencies:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Decision/evidence gates:** None for this bounded scope.

## Current boundary

Building has id/kind/x/y/condition only; placement in src/model.ts completes immediately. Cottage storage already works.

## Implementation scope

Replace instant field/cottage completion with a project lifecycle; keep existing completed structures completed during migration.

## Acceptance criteria

- [ ] Reserve the existing recipe materials once when a valid site is created; field requires 15 active seconds and cottage 90.
- [ ] Work requires the player within two tiles; interruption preserves progress and E resumes. Reload preserves progress without running unattended work.
- [ ] Cottage placement uses valid clear ground with no land purchase; unfinished cottages do not expose storage. Existing stored gear and resource counts survive unchanged.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
