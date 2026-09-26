# T025: Pay upkeep once between lives

- **Epic:** [E06: Campaign encounters and lineage](../epics/e06-campaign-encounters-and-lineage.md)
- **Status:** Complete — playable prototype, 2026-09-24
- **Design notes:** [progression-and-continuity.md](../../progression-and-continuity.md#accumulated-progress)
- **Needs first:** [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md)
- **Waiting on:** Nothing for the prototype covered by [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Businesses and item obsolescence are not included.

## What works today

Before the age-ending fight, the player sees a saved upkeep plan. It pays for property, then jewelry, then other gear, spending no more than 10% of family coin. Needs depend on the years passed and the type of asset. Unpaid upkeep can reduce condition by up to 20 points. The game deducts only the amount actually spent, once.

P002 sets provisional rates and rounding. Current items do not become obsolete, and there is no business or obsolescence simulation.

## What to do

Calculate the cost of caring for inherited possessions separately from ordinary sleep and recovery. The same assets and elapsed years must have the same upkeep needs before considering what the family can afford.

## Done when

- [x] Pay for property/businesses first, heirlooms second, and ordinary gear last. Never exceed the approved share of wealth or available money; deduct only actual spending.
- [x] Identical assets and elapsed time produce identical upkeep needs. Unpaid care causes only the approved loss of condition.
- [x] Treat obsolescence separately from wear. Apply upkeep once across interruption or reload, without inventing business behavior or making maintenance needs depend on wealth.

## How to check it

[Journey unit tests](../../../tests/unit/journey.test.ts) and [campaign playthrough checks](../../../tests/e2e/poc.spec.ts) cover spending order, affordability, condition, and duplicate-charge prevention. [POC validation](../../campaign-poc.md#delivery-and-validation) records results alongside regional, equipment, and save checks. Checked items cover existing assets, not future businesses or obsolete items. Follow the [shared completion checklist](../README.md#completion-contract).
