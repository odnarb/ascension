# T028: Add huntable rabbit, fox and deer lifecycles

- **Epic:** [E05: Wildlife and settlement actors](../epics/e05-wildlife-and-settlement-actors.md)
- **Status:** Queued — dependencies
- **Requirement source:** [world-interactions.md](../../world-interactions.md#hunting-and-remains)
- **Dependencies:** [T026](t026-persist-independent-wildlife-territories-and-remains.md), [T027](t027-enforce-habitat-paths-and-safe-respawns.md)
- **Decision/evidence gates:** None for this bounded scope.

## Current boundary

The current game has ambient wildlife images/behavior; these species lack the complete documented saved hunting lifecycle.

## Implementation scope

Add fleeing, HP/level feedback, death, remains harvesting and safe respawn for the documented species.

## Acceptance criteria

- [ ] Rabbit harvest yields 1 meat/1 hide, fox 2/2 and deer 3/2; no unsupported pelt conversions.
- [ ] Each actor's movement stays in connected habitat; depleted populations respect cooldowns/caps.
- [ ] Save before/after kill and harvest cannot duplicate rewards or lose pending remains; all-species combat and rest integration is exercised.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
