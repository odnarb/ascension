# T001: Extend migration fixtures and failure coverage

- **Epic:** [E01: Persistence and migration safety](../epics/e01-persistence-and-migration-safety.md)
- **Status:** Complete — bounded local-format compatibility coverage
- **Requirement source:** [save-compatibility.md](../../save-compatibility.md#current-checkout-boundary)
- **Dependencies:** None
- **Decision/evidence gates:** None for this bounded scope.

## Delivered boundary

The September 26 alpha continuation freezes the missing representative local v5
fixture, adds a v10 fixture before the construction schema upgrade, and checks
all recognized historical local inputs (v1, v2, v5–v10) against v11. Existing
v6–v9 fixtures and preservation assertions remain. The loader was retained;
the related v11 construction migration belongs to [T007](t007-persist-reserved-construction-sites-and-active-progress.md).

This closes the bounded local-format inventory. Recovered later-build schemas,
negative-coordinate worlds, and additional boar territories are still
unsupported targets, not invented fixtures or claimed coverage.

## Dated decisions and provenance

| Date       | Origin                                                     | Decision or evidence                                                                            | Detail                                                                                                                                                                                       |
| ---------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                                               | Work through available tickets toward a workable alpha, with workers and an independent critic. | T001 supplies the persistence checks for that continuation.                                                                                                                                  |
| 2026-09-26 | Assistant implementation choice within the approved ticket | Freeze a representative local v5 reconstruction rather than derive it from today's `newGame()`. | `ee49bc8` explicitly recognizes the local v5 equipment layout; no standalone v5 release or authentic player save was recovered. See [fixture provenance](../../../tests/fixtures/README.md). |
| 2026-09-26 | Assistant implementation evidence                          | Freeze v10 through the still-unchanged committed v10 loader before the v11 model edit.          | The generator asserted version 10; the fixture retains the expanded-world coordinates and converts the existing v9 fixture.                                                                  |

The v5 reconstruction contains carried Fine/damaged and Epic/damaged equipment,
stable UIDs and slots, family, completed buildings, materials and resource/crop
deadlines. Its schema never had house storage, so it receives an empty container;
v6–v8 fixtures cover actual stored UID/content preservation. This distinction is
recorded in the fixture provenance rather than hidden by a current-state factory.

## Implementation scope

Freeze representative local v5 and v6 fixtures and extend the existing preservation tests; do not replace the working loader. The existing v6 fixture is retained verbatim.

## Acceptance criteria

- [x] Verify carried/stored UIDs, slots, materials, deadlines, family and buildings survive supported upgrades.
- [x] Verify exact backup conflicts, write failure rollback, invalid-newest blocking, future-version rejection and current-format no-op reload.
- [x] Repeated loads never duplicate equipment, loot or rewards; include browser reload coverage.

## Validation and completion

On 2026-09-26, **162 unit checks across seven persistence-related files passed**,
including the new 56-case matrix in
[`save-compatibility.test.ts`](../../../tests/unit/save-compatibility.test.ts).
The matrix runs every historical fixture through preservation/current-format
no-op reloads, harvest/reward idempotence, backup-write failure, commit failure,
backup conflict, invalid newest data and future newest data. Existing world and
checkpoint suites retain relocation and milestone guards. A failed commit may
leave the newly written exact original backup; it leaves the source, current
save and live state unchanged. A later successful load safely completes it.

The focused large browser spec is
[`save-compatibility.spec.ts`](../../../tests/e2e/save-compatibility.spec.ts):
v5 migration followed by actual menu crafting/equipping and three browser
reloads, plus unsupported-newest blocking through **Continue saved game**.
It seeds the frozen compatibility input in isolated browser storage; this is
migration evidence, not an earned campaign or human playtest.

Both browser checks passed on 2026-09-26 in 12.3 seconds. TypeScript and scoped
ESLint also passed after integration.
Unit means local deterministic functions with no external network; large means
real browser E2E against localhost. No new medium integration test is needed
for this browser-owned localStorage change. See [test sizes](../../testing.md).
