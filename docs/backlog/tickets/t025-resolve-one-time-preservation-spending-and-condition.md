# T025: Resolve one-time preservation spending and condition

- **Epic:** [E06: Campaign encounters and lineage](../epics/e06-campaign-encounters-and-lineage.md)
- **Status:** Complete — POC 2026-09-24
- **Requirement source:** [progression-and-continuity.md](../../progression-and-continuity.md#accumulated-progress)
- **Dependencies:** [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md)
- **Decision/evidence gates:** The bounded POC uses [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Remaining production content is identified below.

## Current boundary

A frozen deterministic plan pays property, jewelry and remaining gear in order, capped at 10% of family coin. Needs depend on elapsed years and asset type; unfunded care reduces condition by up to 20. Actual spend is applied once and shown before entry.

P002 supplies provisional rates and rounding. Current items do not become obsolete; no speculative business or obsolescence simulation is introduced.

## Implementation scope

Implement the approved preservation rules as a deterministic transition calculation, separate from ordinary sleep/recovery.

## Acceptance criteria

- [x] Prioritize property/businesses, then heirlooms, then ordinary gear; never exceed approved wealth share or available funds and deduct only actual spend.
- [x] Identical assets and elapsed time have identical upkeep needs before affordability limits; poorer maintenance causes approved deterioration.
- [x] Track obsolescence separately from condition and apply upkeep once across interruption/reload; no speculative business simulation or wealth-scaled maintenance costs.

## Validation and completion

Delivered behavior is covered by [journey unit tests](../../../tests/unit/journey.test.ts)
and [large campaign flows](../../../tests/e2e/poc.spec.ts), alongside the existing
regional, equipment and save suites. [POC validation](../../campaign-poc.md#delivery-and-validation)
records actual commands and results. Checked criteria apply to the current POC
catalog and world; the deferred production content above is not claimed complete.
