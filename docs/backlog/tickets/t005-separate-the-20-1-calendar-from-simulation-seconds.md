# T005: Separate the 20:1 calendar from simulation seconds

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Complete — POC 2026-09-24
- **Requirement source:** [time-and-calendar.md](../../time-and-calendar.md#two-clocks-distinct-responsibilities)
- **Dependencies:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Decision/evidence gates:** The bounded POC uses [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Remaining production content is identified below.

## Current boundary

Active home and guardian play advances 20 calendar seconds per simulation second. Menus pause both; pursuit freezes home time. Conversion preserves old clock/day/age and initializes only the new time-of-day field.

T001’s entire future fixture inventory is not a prerequisite for this tested local conversion. Advanced project/wildlife systems remain separate.

## Implementation scope

Introduce explicit calendar time while retaining simulation-second action and recovery deadlines. Preserve internal age without broadcasting it.

## Acceptance criteria

- [x] One active real second advances 20 calendar seconds; a day is 86400 calendar seconds and a year is 365 days.
- [x] Movement, combat, gathering, cooldowns and animation retain simulation timing; pause stops both clocks and there is no offline progression.
- [x] Document the actual local input conversion before migration; use the recovered 600-second divisor only for a verified input with that encoding. Reload does not age or expire deadlines twice.

## Validation and completion

Delivered behavior is covered by [journey unit tests](../../../tests/unit/journey.test.ts)
and [large campaign flows](../../../tests/e2e/poc.spec.ts), alongside the existing
regional, equipment and save suites. [POC validation](../../campaign-poc.md#delivery-and-validation)
records actual commands and results. Checked criteria apply to the current POC
catalog and world; the deferred production content above is not claimed complete.
