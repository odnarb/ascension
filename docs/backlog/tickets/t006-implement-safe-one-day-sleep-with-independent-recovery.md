# T006: Make a night's sleep safe and predictable

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Staged — safe sleep covers three boars; broader habitat rules remain
- **Design notes:** [time-and-calendar.md](../../time-and-calendar.md#sleep-and-deliberate-skips)
- **Needs first:** [T005](t005-separate-the-20-1-calendar-from-simulation-seconds.md)
- **Waiting on:** No new sleep decision. Wider wildlife needs T027's habitat decision W03.

## What works today

Safe sleep advances one day, keeps the same time of day, restores health, mana and stamina, and refuses rest near threats. Resource and crop timers advance. Construction receives no work during sleep.

The current boar now waits for its whole body and shadow to leave the camera
before respawning. Its replacement home must have a walkable connection and
respect the existing roads, village and property buffers. Unharvested remains
survive sleep and reload. A rejected rest keeps the menu open with a reason
and leaves the encounter alone. See the [September 26 changes](../../safe-sleep.md).

[T026](../../independent-wildlife.md) extends these checks to all three saved
boars. This ticket stays open for T027's wider habitat rules and future huntable
animal populations.

## What to do

Apply the agreed one-day sleep rules through both clocks and the threat checks. Finish the wildlife safety checks before closing this ticket.

## Done when

- [x] Sleep advances one calendar day and 4320 action-timer seconds, keeps the time of day, and restores HP, mana and stamina to their maxima.
- [x] Resources and crops may recover during sleep, but construction gains no work. Unit tests cover this.
- [x] Unsafe rest is rejected consistently by the menu and game rules, including the four-tile boundary. A failed attempt does not reset an encounter.
- [x] The current boar cannot respawn over unharvested remains, on camera, within five tiles of the player, or at an invalid/isolated home. Sleep, reload and resize preserve these checks.
- [x] Apply the existing checks to each independent boar from T026.
- [ ] Cover the agreed wider habitat rules from T027 and later huntable species.

## How to check it

[Campaign](../../../tests/unit/campaign.test.ts) and [journey](../../../tests/unit/journey.test.ts) unit tests cover sleep, calendar changes, lifespan limits and persistence. Large tests cover the hearth, paused menus, death/retry and keeping age out of the UI. See [POC results](../../campaign-poc.md#delivery-and-validation).

The [safe-sleep record](../../safe-sleep.md#verification) owns the current unit,
browser and independent-review results. Tests distinguish prepared boundary
fixtures from real sleep, hunting and harvesting controls. Follow the
[shared completion checks](../README.md#completion-contract) and
[test sizes](../../testing.md).
