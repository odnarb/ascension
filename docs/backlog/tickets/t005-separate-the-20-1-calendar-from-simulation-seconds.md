# T005: Keep calendar time separate from action time

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Complete — POC, 2026-09-24
- **Design notes:** [time-and-calendar.md](../../time-and-calendar.md#two-clocks-distinct-responsibilities)
- **Needs first:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Waiting on:** Nothing for the first playable campaign in [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Later production content is separate.

## What works today

Each active second at home or in a guardian fight advances 20 calendar seconds. Menus pause both clocks, and pursuit freezes time at home. Save conversion preserves the old clock, day and age, adding only the new time-of-day field.

This local conversion uses the relevant save checks from T001; it does not wait for every future save format. More advanced construction and wildlife systems have their own tickets.

## What to do

Track calendar time separately from the seconds used by actions and recovery timers. Keep the character's age internal.

## Done when

- [x] One active real second advances 20 calendar seconds. A day has 86400 calendar seconds and a year has 365 days.
- [x] Movement, combat, gathering, cooldowns and animation keep their action timing. Pause stops both clocks, and nothing progresses while the game is closed.
- [x] Save conversion documents the actual old format. Some recovered older saves used 600 action seconds per day and need a one-time conversion; apply that only after verifying the format. It does not change today's day length, and reload never applies aging or timer expiry twice.

## How to check it

[Journey unit tests](../../../tests/unit/journey.test.ts), [large campaign flows](../../../tests/e2e/poc.spec.ts), and the regional, equipment and save tests cover the current POC. [Recorded results](../../campaign-poc.md#delivery-and-validation) list the commands and outcomes.

Check both clocks, pause, reload and existing action timers after changes. Follow the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md). Future production systems are not included in this completed work.
