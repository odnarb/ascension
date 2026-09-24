# T023: Deliver resumable age transition and descendant handoff

- **Epic:** [E06: Campaign encounters and lineage](../epics/e06-campaign-encounters-and-lineage.md)
- **Status:** Complete — POC 2026-09-24
- **Requirement source:** [progression-and-continuity.md](../../progression-and-continuity.md#age-transition-sequence)
- **Dependencies:** [T004](t004-define-and-migrate-campaign-state-from-prototype-progress.md), [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md), [T024](t024-transfer-retained-mastery-and-related-learning-advantages.md), [T025](t025-resolve-one-time-preservation-spending-and-condition.md)
- **Decision/evidence gates:** The bounded POC uses [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Remaining production content is identified below.

## Current boundary

Victory persists one life record and one upkeep payment. The saved summary resumes after reload, accepts an optional descendant name and advances three generations into the next age. Old households, skills, possessions and community standing endure. Intelligence bypasses succession.

P002 resolves the POC elapsed-time and selection rules. Businesses and unfinished construction projects do not exist in this supported schema and are not claimed delivered.

## Implementation scope

Implement the approved life summary, elapsed generations and next-descendant selection with explicit resumption points.

## Acceptance criteria

- [x] Recognize family achievement, summarize remaining life/intervening generations and introduce one playable descendant for the next age.
- [x] Interruption/reload preserves selected descendant and completion steps without a second handoff or charge.
- [x] Apply approved unfinished-project, property/storage and reputation treatment; retain existing records rather than clearing them. Final technological age bypasses this path.

## Validation and completion

Delivered behavior is covered by [journey unit tests](../../../tests/unit/journey.test.ts)
and [large campaign flows](../../../tests/e2e/poc.spec.ts), alongside the existing
regional, equipment and save suites. [POC validation](../../campaign-poc.md#delivery-and-validation)
records actual commands and results. Checked criteria apply to the current POC
catalog and world; the deferred production content above is not claimed complete.
