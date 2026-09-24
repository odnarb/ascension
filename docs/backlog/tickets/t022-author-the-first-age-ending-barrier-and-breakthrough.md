# T022: Author the first age-ending barrier and breakthrough

- **Epic:** [E06: Campaign encounters and lineage](../epics/e06-campaign-encounters-and-lineage.md)
- **Status:** Complete — POC 2026-09-24
- **Requirement source:** [story-and-progression.md](../../story-and-progression.md#mini-bosses-and-age-ending-bosses)
- **Dependencies:** [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md), [T021](t021-author-the-first-regional-liberation-encounter.md)
- **Decision/evidence gates:** The bounded POC uses [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Remaining production content is identified below.

## Current boundary

The intake guardian blocks the water intake/workshops and requires woodland liberation. Pre-entry upkeep/life-transition preview and immediate persisted summary are integrated. Grid and relay guardians continue the same mechanical path into the later ages.

P001/P002 provide explicit provisional combat/layout/continuity rules under U003. Major guardian/age level design remains deferred.

## Implementation scope

After the regional slice, implement the corrupted guardian occupying the water intake/workshops required for mechanization. Require the first regional liberation; add no universal crafting or household checklist. Warn before entry that victory concludes this incarnation. Author the encounter and integrate its breakthrough with the immediate transition through T023 before release.

## Acceptance criteria

- [x] The breakthrough follows removal of its concrete obstacle, rather than generic enemy death.
- [x] Non-final victory starts transition immediately; no separate retirement action is required.
- [x] Approved prerequisites are enforced without a universal crafting gate; replay cannot repeat unlocks or rewards. Release together with persistent transition support.

## Validation and completion

Delivered behavior is covered by [journey unit tests](../../../tests/unit/journey.test.ts)
and [large campaign flows](../../../tests/e2e/poc.spec.ts), alongside the existing
regional, equipment and save suites. [POC validation](../../campaign-poc.md#delivery-and-validation)
records actual commands and results. Checked criteria apply to the current POC
catalog and world; the deferred production content above is not claimed complete.
