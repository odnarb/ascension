# T035: Restore what Veyr destroyed

- **Epic:** [E08: Finite pursuit and permanent victory](../epics/e08-finite-pursuit-and-permanent-victory.md)
- **Status:** Staged — restoration rules delivered 2026-09-24
- **Design notes:** [story-and-progression.md](../../story-and-progression.md#return-and-restoration)
- **Needs first:** [T034](t034-author-first-realm-entry-and-finite-pursuit-encounters.md)
- **Waiting on:** The prototype follows [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Rebuilt regions and freed inhabitants need their future levels and actors.

## What works today

After final victory, Auren can restore Veyr's destruction once and return the player to the recorded departure time. Earned progress, possessions, household history, ordinary deaths, amends, and route history stay intact. A saved restoration flag currently represents the severed places being restored.

Destroyed and rebuilt regional scenes, along with freed inhabitants, still need future level and actor content. The prototype describes their restoration without inventing NPC records or rewinding the campaign.

## What to do

Distinguish losses caused by Veyr from ordinary consequences. Restore only Veyr's destruction after victory, then return the player to the fixed time.

## Done when

- [x] Return moments after departure while keeping pursuit gains and the civilization, history, and amends that existed before leaving.
- [ ] Restore Veyr's destruction and the severed regions he consumed, and release their inhabitants into the restored present.
- [x] Ordinary deaths, aging, and unrelated consequences remain; civilization does not reset. Repeating victory or reloading cannot duplicate restoration rewards or people.

## How to check it

[Journey unit tests](../../../tests/unit/journey.test.ts) and [campaign playthrough checks](../../../tests/e2e/poc.spec.ts) cover the saved restoration state, fixed return, and preserved history. [POC validation](../../campaign-poc.md#delivery-and-validation) records results alongside regional, equipment, and save checks. Inhabitant release and rebuilt scenes are still unfinished. Follow the [shared completion checklist](../README.md#completion-contract).
