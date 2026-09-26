# T022: Defeat the guardian and unlock the next age

- **Epic:** [E06: Campaign encounters and lineage](../epics/e06-campaign-encounters-and-lineage.md)
- **Status:** Complete — playable prototype, 2026-09-24
- **Design notes:** [story-and-progression.md](../../story-and-progression.md#mini-bosses-and-age-ending-bosses)
- **Needs first:** [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md), [T021](t021-author-the-first-regional-liberation-encounter.md)
- **Waiting on:** Nothing for the prototype covered by [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Finished guardian art and age-level design remain later work.

## What works today

The intake guardian blocks the water intake and workshops. Players must free the woodland before entering. Before the fight, they see the upkeep cost and learn that victory will end this character's life. Victory immediately saves the life summary. The grid and relay guardians use the same process for later ages.

P001/P002 set provisional combat, layout, and inheritance rules. They do not finish the guardian art or age-level design.

## What to do

Make the breakthrough follow the removal of a real obstacle to mechanization. Require woodland liberation, without adding a crafting or household checklist for everyone. Connect victory directly to the next-life process in T023.

## Done when

- [x] Removing the guardian's obstacle unlocks the breakthrough; killing an unrelated enemy cannot do it.
- [x] A non-final victory immediately starts the next-life process, without a separate retirement action.
- [x] Only the approved prerequisites apply. Replaying the fight cannot repeat unlocks or rewards, and the saved life transition ships with it.

## How to check it

[Journey unit tests](../../../tests/unit/journey.test.ts) and [campaign playthrough checks](../../../tests/e2e/poc.spec.ts) cover the prerequisite, victory, and saved transition. [POC validation](../../campaign-poc.md#delivery-and-validation) records the results, including related regional, equipment, and save checks. These results cover the prototype, not deferred production content. Follow the [shared completion checklist](../README.md#completion-contract).
