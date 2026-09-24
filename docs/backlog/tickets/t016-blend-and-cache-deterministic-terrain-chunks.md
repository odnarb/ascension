# T016: Blend and cache deterministic terrain chunks

- **Epic:** [E04: Connected terrain and regional world](../epics/e04-connected-terrain-and-regional-world.md)
- **Status:** Blocked — decision/evidence
- **Requirement source:** [terrain-rendering.md](../../terrain-rendering.md#chunks-and-caching)
- **Dependencies:** [T015](t015-unify-height-picking-movement-and-collision.md)
- **Decision/evidence gates:** Evidence: six-material terrain atlas must be recovered or created. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

Current world floor is the flat prototype; the documented terrain-materials.png is not restored by the docs.

## Implementation scope

Implement six-material chunk blending with shared world sampling and bounded hidden-chunk eviction.

## Acceptance criteria

- [ ] Use documented 8×8 tiles, 40 material pixels/tile, one-tile overscan and 644×604 projected output as the retained reconstruction baseline.
- [ ] Adjacent chunks remain seam-free; zoom/redraw reuse textures and evicted chunks regenerate deterministically.
- [ ] Keep at least the visible working set, with 48 retained chunks as the documented target; release evicted Phaser textures and verify feet/shadows on projected terrain.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
