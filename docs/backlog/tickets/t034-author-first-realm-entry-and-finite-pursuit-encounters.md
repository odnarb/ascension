# T034: Pursue Veyr through the four refuges

- **Epic:** [E08: Finite pursuit and permanent victory](../epics/e08-finite-pursuit-and-permanent-victory.md)
- **Status:** Complete — playable prototype, 2026-09-24
- **Design notes:** [story-and-progression.md](../../story-and-progression.md#the-first-direct-confrontation)
- **Needs first:** [T033](t033-implement-finite-rift-graph-and-irreversible-route-states.md), [T032](t032-implement-ascended-movement-and-interaction-permissions.md), [T004](t004-define-and-migrate-campaign-state-from-prototype-progress.md)
- **Waiting on:** Nothing for the prototype covered by [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Finished refuge levels and distinct injury art remain later work.

## What works today

Three direct fights with Veyr take place across four refuges. Each victory leaves a saved wound. The first destroys the entry route; exploration severs the escape route and opens the remaining way forward. The fourth refuge ends Veyr's retreat permanently. Dying and retrying from a checkpoint keeps earlier wins and route changes.

P004/P005 define these first routes and checkpoints. Finished refuge levels and distinct artwork for Veyr's injuries remain deferred.

## What to do

Start the pursuit through the existing route Auren reveals. Link exploration and combat so each escape costs Veyr ground and brings the player closer to a final victory.

## Done when

- [x] The first direct victory wounds Veyr. Surviving and escaping uses refuge resources instead of resetting him.
- [x] Exploring a refuge reveals the next route. Veyr's wounds and the player's earned power carry between fights without restarting crafting.
- [x] Approved checkpoints restore matching player, Veyr, and route states. The last refuge offers no further retreat and allows permanent victory.

## How to check it

[Journey unit tests](../../../tests/unit/journey.test.ts) and [campaign playthrough checks](../../../tests/e2e/poc.spec.ts) cover fights, exploration, checkpoints, and the final refuge. [POC validation](../../campaign-poc.md#delivery-and-validation) records results alongside regional, equipment, and save checks. Finished level and injury art remain deferred. Follow the [shared completion checklist](../README.md#completion-contract).
