# T033: Implement finite rift graph and irreversible route states

- **Epic:** [E08: Finite pursuit and permanent victory](../epics/e08-finite-pursuit-and-permanent-victory.md)
- **Status:** Complete — POC 2026-09-24
- **Requirement source:** [story-and-progression.md](../../story-and-progression.md#veyrs-rifts)
- **Dependencies:** [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md)
- **Decision/evidence gates:** The bounded POC uses [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Remaining production content is identified below.

## Current boundary

Four refuges use a finite route sequence with open, dormant and permanently destroyed states. The second refuge requires severing an escape anchor and reopening the forward rift. Only the ascended can enter; completed wounds and history persist.

The original synthetic-only boundary is superseded by the integrated compact POC network in P004. No inhabitant actor or arbitrary destination control is exposed.

## Implementation scope

Implement the finite graph together with the compact encounters and persistence in T034/T004; retain the production-content boundary above.

## Acceptance criteria

- [x] Distinguish open/dormant/destroyed routes; only ascended actors perceive/reopen dormant routes and destroyed routes never reopen.
- [x] Retreat consumes existing refuges/connections with a discoverable forward path; arbitrary new destinations cannot extend the hunt indefinitely.
- [x] Player progression and Veyr wounds remain continuous; inhabitants cannot escape their severed regions through rifts; no completed-history mutation.

## Validation and completion

Delivered behavior is covered by [journey unit tests](../../../tests/unit/journey.test.ts)
and [large campaign flows](../../../tests/e2e/poc.spec.ts), alongside the existing
regional, equipment and save suites. [POC validation](../../campaign-poc.md#delivery-and-validation)
records actual commands and results. Checked criteria apply to the current POC
catalog and world; the deferred production content above is not claimed complete.
