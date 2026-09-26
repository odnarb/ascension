# T010: Keep death and time skips from bypassing bosses

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Complete — POC, 2026-09-24
- **Design notes:** [time-and-calendar.md](../../time-and-calendar.md#aging-and-campaign-continuity)
- **Needs first:** [T005](t005-separate-the-20-1-calendar-from-simulation-seconds.md), [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md)
- **Waiting on:** Longer time-skip controls remain deferred. Current POC choices are P002/P005 in the [campaign specification](../../campaign-poc.md).

## What works today

Birthdays follow the 365-day calendar. The internal lifespan limit is 100; dying before the age's breakthrough requires a reload and never creates a descendant. Year and decade controls remain deferred under D004.

New characters start at the existing internal age of 18, and descendants at the provisional age of 20. The UI does not announce these ages.

## What to do

Apply the agreed starting ages, lifespan and time rules while keeping succession tied to the required campaign victory.

## Done when

- [x] If year/decade skips are retained, they use 365-day years and the matching action-timer seconds. They cannot unlock an age.
- [x] Death before age completion requires reloading an earlier save, never starting a new playable descendant.
- [x] Age stays out of the HUD and annual announcements. Tests cover pause, birthdays and skips that cross the lifespan limit.

## How to check it

[Campaign](../../../tests/unit/campaign.test.ts) and [journey](../../../tests/unit/journey.test.ts) unit tests cover sleep, calendar changes, lifespan failure and persistence. Large tests cover the hearth, paused menus, death/retry and keeping age internal. See [POC results](../../campaign-poc.md#delivery-and-validation), [test sizes](../../testing.md) and the [shared completion checks](../README.md#completion-contract).
