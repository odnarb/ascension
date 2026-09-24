# T026: Persist independent wildlife territories and remains

- **Epic:** [E05: Wildlife and settlement actors](../epics/e05-wildlife-and-settlement-actors.md)
- **Status:** Queued — dependencies
- **Requirement source:** [world-interactions.md](../../world-interactions.md#hunting-and-remains)
- **Dependencies:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Decision/evidence gates:** None for this bounded scope.

## Current boundary

One monster record and one boar harvest flow exist in src/model.ts; current boar pursuit is already implemented.

## Implementation scope

Generalize actor records to stable territory IDs while preserving the existing boar and its loot state; use test habitats until regional placement is ready.

## Acceptance criteria

- [ ] Each of three boar territories has independent HP, home, defeat deadline and pending harvest state.
- [ ] All boars participate in combat, rest checks, health bars and minimap; old credited kills never gain a second material reward.
- [ ] A kill and E harvest remain distinct; harvest gives 3 meat/2 hide once. Preserve existing XP/safety behavior until its balance is explicitly settled, and retain the documented 3-coin default for the expanded contract.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
