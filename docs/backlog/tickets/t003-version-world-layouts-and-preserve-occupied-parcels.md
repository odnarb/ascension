# T003: Version world layouts and preserve occupied parcels

- **Epic:** [E01: Persistence and migration safety](../epics/e01-persistence-and-migration-safety.md)
- **Status:** Queued — dependencies
- **Requirement source:** [save-compatibility.md](../../save-compatibility.md#world-and-loot-conversion)
- **Dependencies:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Decision/evidence gates:** None for this bounded scope.

## Current boundary

src/world.ts uses stable fixture IDs; src/model.ts has no independent world-revision field.

## Implementation scope

Add explicit world-layout revision handling for future terrain/actor changes, preserving existing layout data until a revision needs conversion.

## Acceptance criteria

- [ ] Unobstructed saved buildings and roaming positions remain unchanged.
- [ ] Obstructed parcels relocate deterministically to valid nearby ground with ID, condition, ownership, contents and project progress intact; decorative scenery yields first.
- [ ] Migration logs necessary relocation once; dead remains stay recoverable; repeated reload is a no-op.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
