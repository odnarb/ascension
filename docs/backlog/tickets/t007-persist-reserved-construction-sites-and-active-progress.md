# T007: Persist reserved construction sites and active progress

- **Epic:** [E02: Calendar and active local work](../epics/e02-calendar-and-active-local-work.md)
- **Status:** Complete — bounded active construction alpha, September 26
- **Requirement source:** [world-interactions.md](../../world-interactions.md#active-construction-and-crops)
- **Dependencies:** [T001](t001-extend-migration-fixtures-and-failure-coverage.md)
- **Decision/evidence gates:** None for this bounded scope.

## Current boundary

Version 11 saves add optional elapsed construction work to reserved field/cottage
sites. Existing completed structures migrate unchanged. Forge remains instant
until a duration is designed. See [active local work](../../world-interactions.md#active-construction-and-crops).

## Implementation scope

Replace instant field/cottage completion with a project lifecycle; keep existing completed structures completed during migration.

## Acceptance criteria

- [x] Reserve the existing recipe materials once when a valid site is created; field requires 15 active seconds and cottage 90.
- [x] Work requires the player within two tiles; interruption preserves progress and E resumes. Reload preserves progress without running unattended work.
- [x] Cottage placement uses valid clear ground with no land purchase; unfinished cottages do not expose storage. Existing stored gear and resource counts survive unchanged.

## Validation and completion

Unit checks in [construction.test.ts](../../../tests/unit/construction.test.ts)
cover exact work, single charges/rewards, sleep, storage gating, saved stages,
invalid work frames, v10/current checkpoints and unfinished investment through
an actual age-ending summary and handoff. Browser checks use ordinary E/menu/
movement/reload actions and real work time. Final validation is recorded in
[alpha readiness](../../alpha-readiness.md).

On September 26, the eight focused construction unit checks passed. Five large
checks across `construction.spec.ts` and `possessions.spec.ts` passed: a full
90-second cottage and storage/reload flow, the 15-second field and 25-second
first crop cycle, persisted stage rendering, food and village ownership.
The field case exercises menu, reload, blur, jump and movement interruption
with explicit E resumption. Stage screenshots use isolated saved fixtures and
do not claim earned campaign progression or human evaluation. The first field
attempt was interrupted by development hot reload; the second exposed a test
frontage outside the completed harvest range. The final corrected field run
passed without runtime balance changes. TypeScript and scoped ESLint passed.
