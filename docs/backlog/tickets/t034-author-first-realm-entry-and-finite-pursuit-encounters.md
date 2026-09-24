# T034: Author first realm entry and finite pursuit encounters

- **Epic:** [E08: Finite pursuit and permanent victory](../epics/e08-finite-pursuit-and-permanent-victory.md)
- **Status:** Complete — POC 2026-09-24
- **Requirement source:** [story-and-progression.md](../../story-and-progression.md#the-first-direct-confrontation)
- **Dependencies:** [T033](t033-implement-finite-rift-graph-and-irreversible-route-states.md), [T032](t032-implement-ascended-movement-and-interaction-permissions.md), [T004](t004-define-and-migrate-campaign-state-from-prototype-progress.md)
- **Decision/evidence gates:** The bounded POC uses [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Remaining production content is identified below.

## Current boundary

Three direct Veyr encounters span four refuges. Each victory records a persistent wound; the first destroys entry, exploration severs escape and opens the remaining route, and the fourth refuge ends retreat permanently. Checkpoint death/retry retains prior wins/routes.

P004/P005 provide the first authored graph/checkpoints. Major refuge level design and distinct Veyr injury art remain deferred.

## Implementation scope

Implement the approved finite network and encounter sequence, starting through an existing route revealed by Auren.

## Acceptance criteria

- [x] First direct victory wounds Veyr; survival/escape consumes refuge resources and does not reset him.
- [x] Refuge exploration reveals the next route; persistent wounds/earned player power cross all encounters without restarting crafting.
- [x] Approved checkpoints restore consistent player, Veyr and route state; the last refuge offers no further retreat and permits permanent victory.

## Validation and completion

Delivered behavior is covered by [journey unit tests](../../../tests/unit/journey.test.ts)
and [large campaign flows](../../../tests/e2e/poc.spec.ts), alongside the existing
regional, equipment and save suites. [POC validation](../../campaign-poc.md#delivery-and-validation)
records actual commands and results. Checked criteria apply to the current POC
catalog and world; the deferred production content above is not claimed complete.
