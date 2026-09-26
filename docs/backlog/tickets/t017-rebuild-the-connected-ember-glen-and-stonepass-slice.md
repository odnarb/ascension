# T017: Rebuild the connected Ember Glen and Stonepass slice

- **Epic:** [E04: Connected terrain and regional world](../epics/e04-connected-terrain-and-regional-world.md)
- **Status:** Blocked — decision/evidence
- **Requirement source:** [world-and-regions.md](../../world-and-regions.md#ember-glen)
- **Dependencies:** [T015](t015-unify-height-picking-movement-and-collision.md), [T016](t016-blend-and-cache-deterministic-terrain-chunks.md)
- **Decision/evidence gates:** Evidence: missing village/gate artwork must be available. See [open decisions](../../open-decisions.md); evidence gates require verified inputs, not invented defaults.

## Current boundary

The [September 24 continuation](../../map-layout.md) expands the live village and
resource/campaign routes to 45×40 tiles using existing assets. It advances the
street-plan and access portion of this ticket. The recovered larger human region,
Stonepass canyon, stairs and gate remain unimplemented; this bounded map change
does not close their asset/terrain gates or the whole ticket.

[U013](../../map-wayfinding.md) further improves this bounded village with
continuous lane/track hierarchy, clear working ground, junction signs and a named
map. Its guidance does not change road collision, property locations or the
unimplemented Stonepass acceptance below.

## Implementation scope

Reconstruct the retained region/canyon scope before any speculative 10× expansion; keep current iron access and cottage ownership decisions.

## Acceptance criteria

- [ ] Validate routes, bridges, gates, doors and craft workspaces; place noisy craft stations away from residential/well space and resources away from inhabited yards.
- [ ] Stonepass has two stair sections, a landing, a 96-pixel upper route, closed gate and two protected guards; the gate interior is not playable.
- [ ] Preserve existing player parcels via T003 and validate starter timber/stone/iron access; do not add land purchases, tin/copper supply or unapproved settlement rollout.

## Validation and completion

Add or extend focused model tests for the stated acceptance cases and a browser check where a player-facing action changes. Follow the [shared completion contract](../README.md#completion-contract), including save preservation whenever persistent data changes. These criteria are planned checks, not a claim that tests ran or the feature is delivered.
