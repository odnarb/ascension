# T015: Make terrain height agree with movement

- **Epic:** [E04: Connected terrain and regional world](../epics/e04-connected-terrain-and-regional-world.md)
- **Status:** Queued — follows world-layout work
- **Design notes:** [terrain-rendering.md](../../terrain-rendering.md#height-picking-and-traversability)
- **Needs first:** [T003](t003-version-world-layouts-and-preserve-occupied-parcels.md)
- **Waiting on:** No new design decision for this terrain model.

## What works today

The 45×40 map in `src/world.ts` and `src/scene.ts` is flat, 2D and isometric. Placement and collision share rules, but there is no shared terrain-height model, stair system or cliff traversal.

## What to do

Add the agreed terrain-height model inside the existing Phaser game. Each ground position has one walkable surface, and all systems must agree on its height.

## Done when

- [ ] Terrain drawing, feet, shadows, mouse selection and collision all use the same height data.
- [ ] Movement checks terrain edges and diagonal corners. Stairs connect levels, cliffs block movement, and static resources are grouped by nearby area for efficient lookup.
- [ ] Stations, doors and player parcels stay accessible, with existing object bases correctly anchored. This work adds neither overlapping walkable layers nor a replacement engine.

## How to check it

Test stairs, blocked cliffs, diagonal corners and mouse selection against the same height data. Inspect feet, shadows and access to doors, stations and saved parcels in the browser. Follow the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md). This height system is not yet delivered.
