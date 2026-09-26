# T030: Remember harm and the work needed to make amends

- **Epic:** [E07: Responsibility and ascension](../epics/e07-responsibility-and-ascension.md)
- **Status:** Complete — playable prototype, 2026-09-24
- **Design notes:** [story-and-progression.md](../../story-and-progression.md#responsibility-before-ascension)
- **Needs first:** [T004](t004-define-and-migrate-campaign-state-from-prototype-progress.md)
- **Waiting on:** Nothing for the prototype covered by [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). A wider set of harms and remedies remains later work.

## What works today

New attacks on Toren or Mira create visible, saved injuries the player must put right. Each incident needs two herbs and five seconds of active recovery work; menus pause the work. Donations repair trading trust only. Unfinished and completed amends carry forward to descendants.

P003 defines these first harms and remedies, not every harm in the finished game. Old reputation values do not invent past injuries.

## What to do

Record who was harmed, the consequences, what the player needs to do, and whether it is finished. Apply the approved rules when adding affected people, descendants, or communities.

## Done when

- [x] Players see recognizable consequences and unfinished amends during the campaign, rather than discovering them only at the final doorway.
- [x] Amends follow the approved actions, without an unexplained morality score or a requirement to complete every optional request.
- [x] Finished and unfinished amends survive new lives and reload. The protected prototype residents do not define the full future range of harm.

## How to check it

[Journey unit tests](../../../tests/unit/journey.test.ts) and [campaign playthrough checks](../../../tests/e2e/poc.spec.ts) cover injuries, recovery work, and saved amends. [POC validation](../../campaign-poc.md#delivery-and-validation) records results alongside regional, equipment, and save checks. Broader harm content remains deferred. Follow the [shared completion checklist](../README.md#completion-contract).
