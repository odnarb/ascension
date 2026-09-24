# T018: Implement approved regional expansion content

- **Epic:** [E04: Connected terrain and regional world](../epics/e04-connected-terrain-and-regional-world.md)
- **Status:** Blocked — decision/evidence
- **Requirement source:** [world-and-regions.md](../../world-and-regions.md#expansion-scale-and-settlement-direction)
- **Dependencies:** [T017](t017-rebuild-the-connected-ember-glen-and-stonepass-slice.md)
- **Decision/evidence gates:** W01; W02; W03. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

Large-area dimensions, cultural-territory interpretation and route targets are explicitly proposals.

## Implementation scope

After scope approval, author terrain, waterways, settlements, connected roads, resource districts and safe habitats using stable IDs.

## Acceptance criteria

- [ ] Use the approved reachable-area target; do not silently choose 260×260, 60000 tiles or 21 settlements.
- [ ] Respect user direction for a major city/castle and two villages per approved region, distinct racial capitals, mountain/gully geography and pass towers.
- [ ] Measure approved travel targets and preserve player parcels; fog of war, fast travel and overlapping/underground surfaces require separate decisions.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
