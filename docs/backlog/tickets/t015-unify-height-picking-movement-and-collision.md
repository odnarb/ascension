# T015: Unify height, picking, movement and collision

- **Epic:** [E04: Connected terrain and regional world](../epics/e04-connected-terrain-and-regional-world.md)
- **Status:** Queued — dependencies
- **Requirement source:** [terrain-rendering.md](../../terrain-rendering.md#height-picking-and-traversability)
- **Dependencies:** [T003](t003-version-world-layouts-and-preserve-occupied-parcels.md)
- **Decision/evidence gates:** None for this bounded scope.

## Current boundary

src/world.ts/scene.ts implement the expanded flat 45×40 2D isometric map with
shared placement/collision rules. No shared height field, stairs or cliff
traversal system is present; the height-related scope below remains uncompleted.

## Implementation scope

Implement the retained single-walkable-surface terrain model inside the existing Phaser runtime.

## Acceptance criteria

- [ ] Rendering, feet, shadows, pointer picking and collision use the same height data.
- [ ] Navigation checks terrain edges and diagonal corners; stairs connect levels and cliffs block traversal; static-resource lookups use spatial buckets.
- [ ] Preserve valid station/door/parcel access and existing footprint anchors. No overlapping walkable layers or engine rewrite is included.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
