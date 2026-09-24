# T024: Transfer retained mastery and related learning advantages

- **Epic:** [E06: Campaign encounters and lineage](../epics/e06-campaign-encounters-and-lineage.md)
- **Status:** Staged — retained mastery delivered 2026-09-24
- **Requirement source:** [progression-and-continuity.md](../../progression-and-continuity.md#accumulated-progress)
- **Dependencies:** [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md)
- **Decision/evidence gates:** The bounded POC uses [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Remaining production content is identified below.

## Current boundary

All six existing skills explicitly map to retained XP. Race and its existing advantages carry forward unchanged, with no bonus replay. No transformed skills currently exist.

U007 also retains selected [mastery perks](../../mastery-and-builds.md) and
per-hand learned spell assignments. Derived vital capacity follows the retained
XP/perks; the existing descendant refill happens once. Temporary combat effects
clear. The integration and save suites cover this extension without inventing
transformed-skill bonuses.

Transformed-skill mappings and related-learning bonuses remain deferred until that content is defined; they are not gates on the POC.

## Implementation scope

Implement the approved per-skill mappings and related-learning bonuses, keeping directly applicable mastery unchanged.

## Acceptance criteria

- [x] Every old skill has an explicit retained/transformed mapping; no earned mastery silently disappears.
- [ ] New equivalents receive the approved learning advantage, not an invented fixed reset or bonus.
- [x] Repeated handoff/load cannot apply bonuses twice; race differences follow the resolved inheritance rule.

## Validation and completion

Delivered behavior is covered by [journey unit tests](../../../tests/unit/journey.test.ts)
and [large campaign flows](../../../tests/e2e/poc.spec.ts), alongside the existing
regional, equipment and save suites. [POC validation](../../campaign-poc.md#delivery-and-validation)
records actual commands and results. Checked criteria apply to the current POC
catalog and world; the deferred production content above is not claimed complete.
