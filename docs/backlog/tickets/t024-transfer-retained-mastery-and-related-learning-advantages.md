# T024: Pass skills on to the next character

- **Epic:** [E06: Campaign encounters and lineage](../epics/e06-campaign-encounters-and-lineage.md)
- **Status:** Staged — existing skills carry forward; delivered 2026-09-24
- **Design notes:** [progression-and-continuity.md](../../progression-and-continuity.md#accumulated-progress)
- **Needs first:** [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md)
- **Waiting on:** The prototype follows [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Learning bonuses for replacement skills need those skills and their rules to be defined; they do not hold up the prototype.

## What works today

The next character keeps XP in all six existing skills, along with race and its existing advantages. Reloading does not grant those advantages again. There are no replacement skills yet.

U007 also preserves selected [mastery perks](../../mastery-and-builds.md) and the learned spells assigned to each hand. Health, mana, and stamina capacity follow that XP and those perks; the descendant's refill happens once. Temporary combat effects end. Integration and save checks cover this behavior.

## What to do

Keep earned mastery when the same skill still applies. When a later age replaces a skill with a related one, define what carries over and the approved learning advantage. Do not invent a reset or bonus before that content exists.

## Done when

- [x] Every old skill has an explicit rule for what the next character keeps or learns instead; earned mastery never disappears silently.
- [ ] Replacement skills receive their approved learning advantage, rather than an invented fixed reset or bonus.
- [x] Repeating the transition or loading a save cannot apply a bonus twice. Race differences follow the agreed inheritance rule.

## How to check it

[Journey unit tests](../../../tests/unit/journey.test.ts) and [campaign playthrough checks](../../../tests/e2e/poc.spec.ts) verify retained XP and inheritance. [POC validation](../../campaign-poc.md#delivery-and-validation) records results alongside regional, equipment, and save checks. Replacement-skill bonuses remain deferred. Follow the [shared completion checklist](../README.md#completion-contract).
