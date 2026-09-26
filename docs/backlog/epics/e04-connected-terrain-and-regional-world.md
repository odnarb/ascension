# E04: Connected terrain and regional world

**Status:** Planned; child tickets control readiness. Sequence is a delivery recommendation, not a new design approval.

Rebuild shared terrain/navigation and a connected region while keeping large-scale proposals gated.

**Authority:** [terrain-rendering.md](../../terrain-rendering.md). The [master](../../story-and-progression.md) and explicit later user decisions remain authoritative.

## Implementation tickets

| Ticket                                                                                                                                    | Status                      | Dependencies | Decision/evidence gates                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | ------------ | ----------------------------------------------------------------- |
| [T015: Unify height, picking, movement and collision](../tickets/t015-unify-height-picking-movement-and-collision.md)                     | Queued — dependencies       | T003         | None                                                              |
| [T016: Blend and cache deterministic terrain chunks](../tickets/t016-blend-and-cache-deterministic-terrain-chunks.md)                     | Blocked — decision/evidence | T015         | Evidence: six-material terrain atlas must be recovered or created |
| [T017: Rebuild the connected Ember Glen and Stonepass slice](../tickets/t017-rebuild-the-connected-ember-glen-and-stonepass-slice.md)     | Blocked — decision/evidence | T015, T016   | Evidence: missing village/gate artwork must be available          |
| [T018: Implement approved regional expansion content](../tickets/t018-implement-approved-regional-expansion-content.md)                   | Blocked — decision/evidence | T017         | W01; W02; W03                                                     |
| [T019: Verify terrain performance on a second physical device](../tickets/t019-verify-terrain-performance-on-a-second-physical-device.md) | Blocked — decision/evidence | T016         | Evidence: access to a second physical LAN device                  |

## Epic acceptance

The [45×40 map continuation](../../map-layout.md) advances T017's village-flow
portion using existing art. Stonepass, shared elevation, terrain chunks and the
broader regional proposals remain governed by their individual gates above.
The [U013 map readability pass](../../map-wayfinding.md) adds route hierarchy,
junction signs and a named destination map within the same footprint.

Every child ticket's acceptance criteria must be satisfied, and integrated behavior must preserve the owning specification's rules. Decision-blocked or missing-art tickets remain open; fixtures or a single appearance cannot establish campaign, region or whole-cast completion. Reuse implemented foundations listed in the [baseline](../README.md#verified-baseline) and apply the [completion contract](../README.md#completion-contract).
