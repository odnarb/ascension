# T036: Offer the city reunion without taking away home

- **Epic:** [E08: Finite pursuit and permanent victory](../epics/e08-finite-pursuit-and-permanent-victory.md)
- **Status:** Staged — optional invitation delivered 2026-09-24
- **Design notes:** [story-and-progression.md](../../story-and-progression.md#the-reunion)
- **Needs first:** [T035](t035-restore-veyr-s-destruction-without-rewinding-the-campaign.md)
- **Waiting on:** The prototype follows [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). C12 still needs the named guest roster; a playable city remains deferred.

## What works today

After restoration, Auren offers an optional celebration through dialogue. Accepting is saved and returns the player immediately to the freed home. Victory is already complete; there is no required endless campaign afterward.

The named helpers and guests, their continuing identities, and a playable ascended city are still deferred under C12 and the user's content and presentation limits. Generic guests do not complete that work.

## What to do

Add the agreed guests and invitation while keeping the freed home and earned possessions accessible.

## Done when

- [x] Auren's second portal invites the player rather than forcing city entry. Home and earned assets remain accessible.
- [ ] Guests are the same individuals previously seen in limited local forms, each having won in their own dimension. They are not resurrected ordinary residents or copies.
- [x] Victory is complete before optional help elsewhere is offered. Veyr cannot reclaim the freed world, and an endless-dimension game system is not required.

## How to check it

[Journey unit tests](../../../tests/unit/journey.test.ts) and [campaign playthrough checks](../../../tests/e2e/poc.spec.ts) cover the optional invitation, saved acceptance, and return home. [POC validation](../../campaign-poc.md#delivery-and-validation) records results alongside regional, equipment, and save checks. The named reunion and playable city remain unfinished. Follow the [shared completion checklist](../README.md#completion-contract).
