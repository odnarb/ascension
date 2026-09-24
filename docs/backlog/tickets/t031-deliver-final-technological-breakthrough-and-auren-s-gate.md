# T031: Deliver final technological breakthrough and Auren's gate

- **Epic:** [E07: Responsibility and ascension](../epics/e07-responsibility-and-ascension.md)
- **Status:** Complete — POC 2026-09-24
- **Requirement source:** [story-and-progression.md](../../story-and-progression.md#technology-makes-the-threshold-reachable)
- **Dependencies:** [T020](t020-enforce-boss-role-and-succession-boundaries-in-the-campaign-model.md), [T030](t030-track-significant-harms-and-completed-restitution.md)
- **Decision/evidence gates:** The bounded POC uses [U003 / P001–P005](../../campaign-poc.md#first-pass-decisions). Remaining production content is identified below.

## Current boundary

Intelligence objectives secure archives, power and computing through existing landmarks. The first use reveals Auren. Specific unresolved harms block ascension and pursuit; no new descendant is created. Every objective/gate persists.

P003 replaces the former content gate for the bounded POC. Major AI installation/Auren presentation remains deferred.

## Implementation scope

Implement approved AI access and final-age structure, then expose the settled ascension eligibility sequence.

## Acceptance criteria

- [x] Player controls or secures access to the AI breakthrough and is its first user; Auren appears before first portal entry.
- [x] Already-resolved harms do not produce invented new obligations. Unresolved significant harm blocks ascension/direct Veyr combat despite technological enhancements.
- [x] Final-age completion never creates a new descendant; reload preserves gate state and Auren's appearance.

## Validation and completion

Delivered behavior is covered by [journey unit tests](../../../tests/unit/journey.test.ts)
and [large campaign flows](../../../tests/e2e/poc.spec.ts), alongside the existing
regional, equipment and save suites. [POC validation](../../campaign-poc.md#delivery-and-validation)
records actual commands and results. Checked criteria apply to the current POC
catalog and world; the deferred production content above is not claimed complete.
