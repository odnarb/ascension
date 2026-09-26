# T031: Reach the final breakthrough and meet Auren

- **Epic:** [E07: Responsibility and ascension](../epics/e07-responsibility-and-ascension.md)
- **Status:** Complete — playable prototype, 2026-09-24
- **Design notes:** [story-and-progression.md](../../story-and-progression.md#technology-makes-the-threshold-reachable)
- **Needs first:** [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md), [T030](t030-track-significant-harms-and-completed-restitution.md)
- **Waiting on:** Nothing for the prototype covered by [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Finished AI-installation and Auren presentation remain later work.

## What works today

In the Intelligence age, players secure archives, power, and computing at existing landmarks. First use of the breakthrough reveals Auren. Unresolved harm prevents ascension and the pursuit of Veyr. This age does not create another descendant, and each objective's progress is saved.

P003 supplied the content needed for the prototype; the finished AI installations and Auren presentation are still deferred.

## What to do

Let the player secure and first use the AI breakthrough, then make the requirements for ascension clear.

## Done when

- [x] The player controls the AI breakthrough or secures access to it, and is its first user. Auren appears before the first portal entry.
- [x] Completed amends do not create new obligations. Unresolved significant harm still prevents ascension and direct combat with Veyr, even with technological enhancements.
- [x] Completing the final age does not create a new descendant. Reload preserves progress and Auren's appearance.

## How to check it

[Journey unit tests](../../../tests/unit/journey.test.ts) and [campaign playthrough checks](../../../tests/e2e/poc.spec.ts) cover the AI objectives, Auren, and unresolved amends. [POC validation](../../campaign-poc.md#delivery-and-validation) records results alongside regional, equipment, and save checks. Production presentation remains deferred. Follow the [shared completion checklist](../README.md#completion-contract).
