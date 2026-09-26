# T017: Connect Ember Glen to Stonepass

- **Epic:** [E04: Connected terrain and regional world](../epics/e04-connected-terrain-and-regional-world.md)
- **Status:** Blocked — Stonepass terrain and missing village/gate artwork are still needed
- **Design notes:** [world-and-regions.md](../../world-and-regions.md#ember-glen)
- **Needs first:** [T015](t015-unify-height-picking-movement-and-collision.md), [T016](t016-blend-and-cache-deterministic-terrain-chunks.md)
- **Waiting on:** The missing village and gate artwork. See [open decisions](../../open-decisions.md).

## What works today

The [September 24 map update](../../map-layout.md) expands the playable village and its resource/campaign routes to 45×40 tiles using existing assets. It improves streets and access, but does not build the larger recovered human region, Stonepass canyon, stairs or gate.

[U013](../../map-wayfinding.md) improves the same village with distinct lanes and tracks, open working areas, junction signs and a named map. It leaves road collision and property locations unchanged. The Stonepass work below is still unfinished.

## What to do

Build the documented region and canyon before considering a speculative 10× expansion. Keep the current rules for iron access and cottage ownership.

## Done when

- [ ] Routes, bridges, gates, doors and crafting areas are usable. Noisy craft stations sit away from homes and wells, and gathering resources stay out of inhabited yards.
- [ ] Stonepass has two stair sections, a landing, a 96-pixel upper route, a closed gate and two protected guards. Players cannot enter beyond the gate.
- [ ] T003 preserves existing player parcels, and starter timber, stone and iron remain reachable. Do not add land purchases, tin/copper supplies or settlements without approval.

## How to check it

Walk the connected routes and test stairs, doors, blocked gates, guards and crafting access. Reload saves with existing property and confirm starter resources remain reachable. See the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md). The village improvements do not complete the larger region or Stonepass.
