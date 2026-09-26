# T007: Save and resume building work

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Complete — active construction alpha, September 26
- **Design notes:** [world-interactions.md](../../world-interactions.md#active-construction-and-crops)
- **Needs first:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Waiting on:** Nothing for fields and cottages.

## What works today

Fields and cottages save their unfinished work in v11. Completed buildings from older saves stay completed. Forges still finish instantly; a work duration has not been designed for them. See [construction rules](../../world-interactions.md#active-construction-and-crops).

## What to do

Replace instant field and cottage completion with work the player can pause and resume. Keep existing completed buildings and stored belongings intact.

## Done when

- [x] Choosing a valid site takes the existing recipe materials once. A field needs 15 active seconds of work; a cottage needs 90.
- [x] Work requires the player to stay within two tiles. Interruptions retain progress, E resumes it, and reload never resumes work automatically.
- [x] Cottages can be placed on valid clear ground without buying land. Unfinished cottages have no storage access; existing stored gear and resource quantities survive unchanged.

## How to check it

[Construction unit tests](../../../tests/unit/construction.test.ts) check work time, one-time costs and rewards, sleep, storage access, saved stages, invalid work updates, v10/current checkpoints, and unfinished projects carried through an age-ending summary and descendant handoff. Browser checks use real E, menu, movement and reload actions and wait for actual construction time. [Alpha readiness](../../alpha-readiness.md) records the final results.

On September 26, all eight focused unit checks and five large checks across `construction.spec.ts` and `possessions.spec.ts` passed. They cover a 90-second cottage with storage/reload, a 15-second field with its first 25-second crop cycle, saved stage rendering, food and village ownership.

The field test pauses for menus, reload, lost window focus, jumping and movement, then resumes with E. One earlier attempt was interrupted by a development reload; another stood too far away to harvest. The corrected test passed without changing balance. Stage screenshots use prepared saves, not earned campaign progress or human feedback. TypeScript and the relevant ESLint checks passed.

See the [shared completion checks](../README.md#completion-contract) and [test sizes](../../testing.md).
