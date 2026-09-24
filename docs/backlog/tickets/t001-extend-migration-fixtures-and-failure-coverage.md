# T001: Extend migration fixtures and failure coverage

- **Epic:** [E01: Persistence and migration safety](../epics/e01-persistence-and-migration-safety.md)
- **Status:** Ready
- **Requirement source:** [save-compatibility.md](../../save-compatibility.md#current-checkout-boundary)
- **Dependencies:** None
- **Decision/evidence gates:** None for this bounded scope.

## Current boundary

The September 24 regional slice adds local v7 and a frozen representative v6 fixture, with exact backups, preservation and failure coverage alongside existing v1/v2 fixtures. This ticket remains open for the frozen v5 fixture and the broader migration inventory; it does not block the already-tested regional subset of T004.

## Implementation scope

Freeze representative local v5 and v6 fixtures and extend the existing preservation tests; do not replace the working loader.

## Acceptance criteria

- [ ] Verify carried/stored UIDs, slots, materials, deadlines, family and buildings survive supported upgrades.
- [ ] Verify exact backup conflicts, write failure rollback, invalid-newest blocking, future-version rejection and current-format no-op reload.
- [ ] Repeated loads never duplicate equipment, loot or rewards; include browser reload coverage.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
