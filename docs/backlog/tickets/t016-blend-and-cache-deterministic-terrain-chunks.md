# T016: Blend terrain without seams or needless redraws

- **Epic:** [E04: Connected terrain and regional world](../epics/e04-connected-terrain-and-regional-world.md)
- **Status:** Blocked — the six-material terrain artwork is missing
- **Design notes:** [terrain-rendering.md](../../terrain-rendering.md#chunks-and-caching)
- **Needs first:** [T015](t015-unify-height-picking-movement-and-collision.md)
- **Waiting on:** Recover or create the six-material terrain atlas. See [open decisions](../../open-decisions.md).

## What works today

The world uses prototype floor colors, with shared height and stairs added by
[T015](../../terrain-height.md). The documented `terrain-materials.png` artwork
has not been recovered; its description alone is not the asset. The current
whole-map bake is not the chunk system requested here.

## What to do

Blend the six terrain materials in reusable map sections called chunks. Use the same world data at chunk edges, reuse finished textures, and remove unused off-screen chunks when needed.

## Done when

- [ ] Start from the documented layout: 8×8 tiles per chunk, 40 material pixels per tile, one extra tile around the edge, and a projected output of 644×604 pixels.
- [ ] Neighboring chunks have no visible seams. Zooming and redrawing reuse textures; removed chunks look the same when regenerated.
- [ ] Keep every visible chunk, aiming for the documented cache of 48 retained chunks. Release removed Phaser textures and keep feet and shadows aligned with the terrain.

## How to check it

Test repeatable chunk generation and matching edges. In the browser, travel across chunk boundaries, zoom, revisit removed chunks and check texture cleanup. Follow the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md). This terrain system is still planned.
