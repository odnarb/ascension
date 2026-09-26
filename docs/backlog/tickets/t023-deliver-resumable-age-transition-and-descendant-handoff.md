# T023: Continue as the next descendant

- **Epic:** [E06: Campaign encounters and lineage](../epics/e06-campaign-encounters-and-lineage.md)
- **Status:** Complete — playable prototype, 2026-09-24
- **Design notes:** [progression-and-continuity.md](../../progression-and-continuity.md#age-transition-sequence)
- **Needs first:** [T004](t004-define-and-migrate-campaign-state-from-prototype-progress.md), [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md), [T024](t024-transfer-retained-mastery-and-related-learning-advantages.md), [T025](t025-resolve-one-time-preservation-spending-and-condition.md)
- **Waiting on:** Nothing for the prototype covered by [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Businesses remain future work.

## What works today

Victory saves one life record and charges upkeep once. Reloading returns to the saved summary. The player can name the next descendant, then continue three generations later in the next age. Households, skills, possessions, and community standing carry forward. The Intelligence age does not create another descendant.

P002 sets the prototype's elapsed time and descendant-selection rules. The September 26 [U012 update](../../alpha-readiness.md) also carries unfinished field and cottage work forward through [T007](t007-persist-reserved-construction-sites-and-active-progress.md). Businesses are still outside the supported content.

## What to do

Show what the family achieved, explain the years that pass, and introduce the next playable descendant. Save each step so a player can leave and resume without losing their choice or paying twice.

## Done when

- [x] The summary recognizes the family's achievement, covers the remaining life and intervening generations, and introduces one playable descendant for the next age.
- [x] Interruption or reload preserves the selected descendant and completed steps, without repeating the transition or upkeep charge.
- [x] Projects, property, storage, and reputation follow their approved inheritance rules; existing records are kept. The final technological age skips this process.

## How to check it

[Journey unit tests](../../../tests/unit/journey.test.ts) and [campaign playthrough checks](../../../tests/e2e/poc.spec.ts) cover inheritance, interruption, and reload. [POC validation](../../campaign-poc.md#delivery-and-validation) records the September 24 results alongside regional, equipment, and save checks; U012 records the later construction support. Use the [shared completion checklist](../README.md#completion-contract) when extending the supported content.
