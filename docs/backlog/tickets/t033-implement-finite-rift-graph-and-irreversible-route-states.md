# T033: Keep the rift hunt finite

- **Epic:** [E08: Finite pursuit and permanent victory](../epics/e08-finite-pursuit-and-permanent-victory.md)
- **Status:** Complete — playable prototype, 2026-09-24
- **Design notes:** [story-and-progression.md](../../story-and-progression.md#veyrs-rifts)
- **Needs first:** [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md)
- **Waiting on:** Nothing for the prototype covered by [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Additional production content remains separate.

## What works today

Four refuges form a finite route. Each connection can be open, dormant, or permanently destroyed. In the second refuge, the player must sever an escape anchor and reopen the way forward. Only ascended characters can enter. Veyr's wounds and completed events stay saved.

P004 replaced the earlier test-only plan with a playable route through the prototype. There are no inhabitant actors or controls for choosing arbitrary destinations.

## What to do

Connect the finite routes to the fights in T034 and the saves in T004. Keep the player moving toward a reachable ending, without inventing new refuges whenever Veyr retreats.

## Done when

- [x] Open, dormant, and destroyed routes behave differently. Only ascended characters can see or reopen dormant routes; destroyed routes never reopen.
- [x] Retreat uses up existing refuges and connections while leaving a discoverable way forward. Arbitrary new destinations cannot prolong the hunt indefinitely.
- [x] Player progress and Veyr's wounds carry through the pursuit. Inhabitants cannot use rifts to escape severed regions, and completed history cannot be changed.

## How to check it

[Journey unit tests](../../../tests/unit/journey.test.ts) and [campaign playthrough checks](../../../tests/e2e/poc.spec.ts) cover route changes, saved wounds, and the finite ending. [POC validation](../../campaign-poc.md#delivery-and-validation) records results alongside regional, equipment, and save checks. Inhabitant gameplay is not claimed complete. Follow the [shared completion checklist](../README.md#completion-contract).
