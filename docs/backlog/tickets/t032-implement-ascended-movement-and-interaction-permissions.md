# T032: Implement ascended movement and interaction permissions

- **Epic:** [E07: Responsibility and ascension](../epics/e07-responsibility-and-ascension.md)
- **Status:** Complete — POC 2026-09-24
- **Requirement source:** [progression-and-continuity.md](../../progression-and-continuity.md#ascension-gate)
- **Dependencies:** [T031](t031-deliver-final-technological-breakthrough-and-auren-s-gate.md)
- **Decision/evidence gates:** The bounded POC uses [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Remaining production content is identified below.

## Current boundary

Ascension grants faster movement, flight and ordinary-matter traversal. Technology alone grants none of these permissions. Veyr remains dangerous; arena bounds and finite rift rules still apply. Ascended characters cannot harm protected villagers.

T015’s expanded height system is removed as a POC prerequisite. Existing flat-world traversal is sufficient; P001/P004 document provisional values and encounter retries.

## Implementation scope

Add flight, extraordinary speed and matter traversal for the ascended state within the existing world model.

## Acceptance criteria

- [x] Mortal actors do not gain ascended permissions from technology alone; ascended player can traverse the intended former physical barriers.
- [x] Veyr can still damage the player; interaction, picking, camera and combat stay coherent through ascended traversal.
- [x] No arbitrary portals, date selection, history rewriting or personal restoration is introduced. Tune movement parameters as implementation proposals, not undocumented approved numbers.

## Validation and completion

Delivered behavior is covered by [journey unit tests](../../../tests/unit/journey.test.ts)
and [large campaign flows](../../../tests/e2e/poc.spec.ts), alongside the existing
regional, equipment and save suites. [POC validation](../../campaign-poc.md#delivery-and-validation)
records actual commands and results. Checked criteria apply to the current POC
catalog and world; the deferred production content above is not claimed complete.
