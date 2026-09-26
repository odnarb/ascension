# T006: Make a night's sleep safe and predictable

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Staged — safe sleep delivered 2026-09-24; wider wildlife checks remain
- **Design notes:** [time-and-calendar.md](../../time-and-calendar.md#sleep-and-deliberate-skips)
- **Needs first:** [T005](t005-separate-the-20-1-calendar-from-simulation-seconds.md)
- **Waiting on:** No new decision for the sleep rules below.

## What works today

Safe sleep advances one day, keeps the same time of day, restores health, mana and stamina, and refuses rest near threats. Resource and crop timers advance. V11 construction receives no work during sleep.

The wider rules for wildlife habitats and reappearing off camera still need their own implementation.

## What to do

Apply the agreed one-day sleep rules through both clocks and the threat checks. Finish the wildlife safety checks before closing this ticket.

## Done when

- [x] Sleep advances one calendar day and 4320 action-timer seconds, keeps the time of day, and restores HP, mana and stamina to their maxima.
- [x] Resources and crops may recover during sleep, but construction gains no work. V11 unit tests cover this.
- [ ] Unsafe rest is rejected. An expired wildlife timer cannot make an animal reappear on camera, too close to the player, outside its habitat or inside a protected area.

## How to check it

[Campaign](../../../tests/unit/campaign.test.ts) and [journey](../../../tests/unit/journey.test.ts) unit tests cover sleep, calendar changes, lifespan limits and persistence. Large tests cover the hearth, paused menus, death/retry and keeping age out of the UI. See [POC results](../../campaign-poc.md#delivery-and-validation).

Add wildlife respawn cases when that system is ready. Follow the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md).
