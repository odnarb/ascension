# T036: Deliver optional ascended-city reunion and home access

- **Epic:** [E08: Finite pursuit and permanent victory](../epics/e08-finite-pursuit-and-permanent-victory.md)
- **Status:** Staged — optional invitation delivered 2026-09-24
- **Requirement source:** [story-and-progression.md](../../story-and-progression.md#the-reunion)
- **Dependencies:** [T035](t035-restore-veyr-s-destruction-without-rewinding-the-campaign.md)
- **Decision/evidence gates:** The bounded POC uses [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Remaining production content is identified below.

## Current boundary

After restoration, Auren offers an optional celebration dialogue. Acceptance is saved and returns immediately to the freed home. Victory is already complete; no endless new campaign is required.

Named helper/guest identity continuity and a playable ascended-city level remain deferred under C12 and the user’s presentation/content boundary. Generic guests are not claimed to resolve that roster.

## Implementation scope

Implement the approved guests and invitation, retaining persistent access to the freed home world.

## Acceptance criteria

- [x] Auren's second portal invites rather than forces city entry; home and earned assets remain accessible.
- [ ] Guests are the same individuals from limited local forms who won in their native dimensions, not resurrected ordinary residents or copies.
- [x] Victory is complete before optional help elsewhere is offered; Veyr cannot reclaim the freed world. No endless-dimension gameplay system is required.

## Validation and completion

Delivered behavior is covered by [journey unit tests](../../../tests/unit/journey.test.ts)
and [large campaign flows](../../../tests/e2e/poc.spec.ts), alongside the existing
regional, equipment and save suites. [POC validation](../../campaign-poc.md#delivery-and-validation)
records actual commands and results. Checked criteria apply to the current POC
catalog and world; the deferred production content above is not claimed complete.
