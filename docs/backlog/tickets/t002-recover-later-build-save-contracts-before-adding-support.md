# T002: Recover later-build save contracts before adding support

- **Epic:** [E01: Persistence and migration safety](../epics/e01-persistence-and-migration-safety.md)
- **Status:** Blocked — decision/evidence
- **Requirement source:** [save-compatibility.md](../../save-compatibility.md#recovered-later-build-formats-and-discovery)
- **Dependencies:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Decision/evidence gates:** Evidence: authentic recovered v2/v3/v4 schema or representative saves. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

Current parser intentionally rejects unrecognized recovered equipment/storage/project layouts; matching key suffixes are not schema evidence.

## Implementation scope

Obtain and document input schemas, then implement ordered adapters only for verified recovered formats.

## Acceptance criteria

- [ ] Distinguish local and recovered formats using validated structure, not key suffix alone.
- [ ] Preserve equipment, projects, negative coordinates, NPC homes and loot using frozen input/output fixtures.
- [ ] Retain source bytes and reject any still-unknown layout; never synthesize a supposed historical fixture from guesses.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
