# T027: Enforce habitat paths and safe respawns

- **Epic:** [E05: Wildlife and settlement actors](../epics/e05-wildlife-and-settlement-actors.md)
- **Status:** Blocked — decision/evidence
- **Requirement source:** [world-and-regions.md](../../world-and-regions.md#wildlife-and-safe-areas)
- **Dependencies:** [T026](t026-persist-independent-wildlife-territories-and-remains.md), [T015](t015-unify-height-picking-movement-and-collision.md)
- **Decision/evidence gates:** W03: production corridor widths and distances. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

Current boar uses a home leash and protected village/building checks, but respawn in src/scene.ts is driven by its timer.

## Implementation scope

Implement connected habitats, protected corridors and spawn eligibility around the approved region.

## Acceptance criteria

- [ ] No spawn or movement path enters villages, active farms, paddocks or protected approaches; live returning actors walk home.
- [ ] Expired 35-second boar/120-second ordinary-wildlife timers still require valid reachable home, off-camera placement and distance from the player.
- [ ] Use stable spawn groups and caps; sleep/reload cannot force an unsafe spawn. Do not assume the proposed 12-tile buffer is approved.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
