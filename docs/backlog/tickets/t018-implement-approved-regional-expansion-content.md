# T018: Build the agreed larger regions

- **Epic:** [E04: Connected terrain and regional world](../epics/e04-connected-terrain-and-regional-world.md)
- **Status:** Blocked — region size, territory and travel targets need decisions
- **Design notes:** [world-and-regions.md](../../world-and-regions.md#expansion-scale-and-settlement-direction)
- **Needs first:** [T017](t017-rebuild-the-connected-ember-glen-and-stonepass-slice.md)
- **Waiting on:** W01, W02 and W03 in [open decisions](../../open-decisions.md).

## What works today

The larger map dimensions, meaning of cultural territories and travel targets are proposals. They have not been settled for implementation.

## What to do

Once the scope is approved, build terrain, waterways, settlements, roads, resource areas and safe wildlife habitats. Give them stable IDs so later changes can preserve saved progress.

## Done when

- [ ] The reachable map area matches the approved target. Do not assume 260×260, 60000 tiles or 21 settlements.
- [ ] Follow the user's direction for a major city/castle and two villages per approved region, distinct racial capitals, mountains and gullies, and towers at passes.
- [ ] Measure the agreed travel targets and preserve player parcels. Fog of war, fast travel, overlapping surfaces and underground areas each need separate decisions.

## How to check it

Check connected routes, resource and settlement access, travel times and saved property across the approved area. Follow the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md). The larger expansion is still planned.
