# T029: Complete protected local residents and decorative horses

- **Epic:** [E05: Wildlife and settlement actors](../epics/e05-wildlife-and-settlement-actors.md)
- **Status:** Blocked — decision/evidence
- **Requirement source:** [world-interactions.md](../../world-interactions.md#residents-visitors-and-horses)
- **Dependencies:** [T015](t015-unify-height-picking-movement-and-collision.md), [T017](t017-rebuild-the-connected-ember-glen-and-stonepass-slice.md)
- **Decision/evidence gates:** Evidence: resident/horse animation assets. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

Existing resident/wildlife animation modules are present, but the expanded specialist/horse cast and its source sheets are not.

## Implementation scope

Implement local wandering and protection for the retained village cast and three decorative horse coats.

## Acceptance criteria

- [ ] NPC movement uses the documented 0.55 tiles/second and roughly 1.3-tile workplace radius with pauses near players and collision checks.
- [ ] NPCs survive player/world damage while attacks affect reputation; this does not claim to implement campaign restitution.
- [ ] Bay/grey/chestnut horses remain protected, decorative stable residents. No riding/ownership/equipment is included; stationary actors retain facing.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
