# T015: Make terrain height agree with movement

- **Epic:** [E04: Connected terrain and regional world](../epics/e04-connected-terrain-and-regional-world.md)
- **Status:** Complete — shared height on the current home map
- **Design notes:** [Terrain rules](../../terrain-rendering.md#height-picking-and-traversability); [implemented layout and preservation](../../terrain-height.md)
- **Needs first:** [T003](t003-version-world-layouts-and-preserve-occupied-parcels.md)
- **Waiting on:** No new design decision for this terrain model.

## What works today

The 45×40 home map has a raised iron upland reached by stairs on its existing
supply road. Ground, characters, shadows, selection, movement and interaction
reach use one height model. The village stays level. Older property that would
cross the new slope or cliff keeps its coordinates and a level surrounding area.

## What to do

The agreed terrain-height foundation is delivered inside the existing Phaser
game. Each ground position has one walkable surface. Painted materials and
chunk caching remain [T016](t016-blend-and-cache-deterministic-terrain-chunks.md);
the connected Stonepass region remains [T017](t017-rebuild-the-connected-ember-glen-and-stonepass-slice.md).

## Done when

- [x] Terrain drawing, feet, shadows, mouse selection and collision all use the same height data.
- [x] Movement checks terrain edges and diagonal corners. Stairs connect levels, cliffs block movement, and static resources are grouped by nearby area for efficient lookup.
- [x] Stations, doors and player parcels stay accessible, with existing object bases correctly anchored. This work adds neither overlapping walkable layers nor a replacement engine.

## How to check it

The [verification record](../../terrain-height.md#verification) covers stairs,
blocked cliffs, diagonal corners, mouse selection, feet/shadows, saved property
and usable service routes. The [independent review](../../reviews/t015-terrain-height-review.md)
records its scoped critique. Follow the [shared completion checks](../README.md#completion-contract)
and [test sizes](../../testing.md). Human traversal feedback remains open.
