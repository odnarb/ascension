# T004: Define and migrate campaign state from prototype progress

- **Epic:** [E01: Persistence and migration safety](../epics/e01-persistence-and-migration-safety.md)
- **Status:** Complete — POC 2026-09-24
- **Requirement source:** [save-compatibility.md](../../save-compatibility.md#campaign-integration-requirements)
- **Dependencies:** The regional subset of [T001](t001-extend-migration-fixtures-and-failure-coverage.md) is covered by this delivery; its broader fixture work remains open.
- **Decision/evidence gates:** The bounded POC uses [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Remaining production content is identified below.

## Current boundary

Local v8 preserves recognized older campaign/state fields and adds the journey, frozen transition plan, life record, obligations, AI, ascension, routes and restoration. Exact originals and supported v7 checkpoints are backed up. Unknown recovered formats remain unsupported and preserved.

Regional-only v7 staging is superseded by v8. The broader frozen-fixture inventory in T001 remains separate.

## Implementation scope

Stage migration with the campaign feature it supports. First add approved age identity, regional liberation and once-only reward records while preserving all prototype progress. Retain old stone/bronze markers as legacy history rather than claiming a historical age transition. Save the original source before conversion and test repeated loads. Integrate this bounded stage with T020/T021; do not wait for a complete final-boss schema.

The v8 stage now includes the descendant, resumable summary and actual upkeep payment, plus responsibility and pursuit state.

## Acceptance criteria

- [x] Preserve existing mastery, wealth, equipment, storage, family history, reputation and buildings; do not equate bronze with an invented campaign age.
- [x] Persist regional liberation/reward completion without replay and retain original prototype accomplishments.
- [x] Later stage: persist selected descendant, transition phase and actual upkeep spend without replay.
- [x] Preserve unmapped legacy accomplishments explicitly. Block a conversion that would discard or silently reinterpret them; unresolved future mechanics do not prevent safe additive regional state.

## Validation and completion

Delivered behavior is covered by [journey unit tests](../../../tests/unit/journey.test.ts)
and [large campaign flows](../../../tests/e2e/poc.spec.ts), alongside the existing
regional, equipment and save suites. [POC validation](../../campaign-poc.md#delivery-and-validation)
records actual commands and results. Checked criteria apply to the current POC
catalog and world; the deferred production content above is not claimed complete.
