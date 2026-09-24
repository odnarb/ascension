# T035: Restore Veyr's destruction without rewinding the campaign

- **Epic:** [E08: Finite pursuit and permanent victory](../epics/e08-finite-pursuit-and-permanent-victory.md)
- **Status:** Staged — restoration mechanics delivered 2026-09-24
- **Requirement source:** [story-and-progression.md](../../story-and-progression.md#return-and-restoration)
- **Dependencies:** [T034](t034-author-first-realm-entry-and-finite-pursuit-encounters.md)
- **Decision/evidence gates:** The bounded POC uses [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Remaining production content is identified below.

## Current boundary

Final victory enables Auren’s one-time restoration and fixed return to the departure time. Earned progress, possessions, household history, ordinary deaths, restitution and route history remain. The restored flag represents restoration of the abstract severed places.

Simulated destruction/inhabitant release and rebuilt regional scenes need future level/actor content. The POC communicates restoration without fabricating NPC records or rewinding the campaign.

## Implementation scope

Record which losses are caused directly by Veyr, then implement fixed return and Auren's restoration after victory.

## Acceptance criteria

- [x] Return moments after departure, retaining pursuit gains and pre-departure civilization/history/restitution.
- [ ] Restore Veyr's destruction and consumed severed regions; release their inhabitants into the restored present.
- [x] Do not reverse ordinary deaths/aging/unrelated consequences or reset civilization; repeated victory/reload cannot duplicate restoration rewards or people.

## Validation and completion

Delivered behavior is covered by [journey unit tests](../../../tests/unit/journey.test.ts)
and [large campaign flows](../../../tests/e2e/poc.spec.ts), alongside the existing
regional, equipment and save suites. [POC validation](../../campaign-poc.md#delivery-and-validation)
records actual commands and results. Checked criteria apply to the current POC
catalog and world; the deferred production content above is not claimed complete.
