# T032: Let ascended characters fly and pass through matter

- **Epic:** [E07: Responsibility and ascension](../epics/e07-responsibility-and-ascension.md)
- **Status:** Complete — playable prototype, 2026-09-24
- **Design notes:** [progression-and-continuity.md](../../progression-and-continuity.md#ascension-gate)
- **Needs first:** [T031](t031-deliver-final-technological-breakthrough-and-auren-s-gate.md)
- **Waiting on:** Nothing for the prototype covered by [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). The larger terrain system is not required here.

## What works today

Ascension grants faster movement, flight, and passage through ordinary matter. Technology alone grants none of these abilities. Veyr can still hurt the player, and arena limits and rift rules still apply. Ascended characters cannot harm protected villagers.

The prototype no longer needs T015's expanded height system first. It uses the existing flat world; P001/P004 record provisional movement values and encounter retries.

## What to do

Make ascended movement work with the existing world, camera, interactions, and combat.

## Done when

- [x] Technology alone does not give mortal characters ascended abilities. Ascended players can cross the intended physical barriers.
- [x] Veyr can still damage the player. Interaction targets, mouse selection, camera movement, and combat keep working while flying or crossing matter.
- [x] Do not add arbitrary portals, date selection, rewritten history, or personal restoration. Record movement tuning as implementation proposals, rather than implying its numbers were approved.

## How to check it

[Journey unit tests](../../../tests/unit/journey.test.ts) and [campaign playthrough checks](../../../tests/e2e/poc.spec.ts) cover ascension, traversal, and combat limits. [POC validation](../../campaign-poc.md#delivery-and-validation) records results alongside regional, equipment, and save checks. These checks cover the existing world. Follow the [shared completion checklist](../README.md#completion-contract).
