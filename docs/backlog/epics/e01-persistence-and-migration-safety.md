# E01: Persistence and migration safety

**Status:** Alpha delivery updated 2026-09-26; local compatibility coverage is complete while recovered-format evidence remains gated.

Preserve existing local stories as clocks, projects, actors and campaign state evolve.

**Authority:** [save-compatibility.md](../../save-compatibility.md). The [master](../../story-and-progression.md) and explicit later user decisions remain authoritative.

## Implementation tickets

| Ticket                                                                                                                                          | Status                           | Dependencies | Decision/evidence gates                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ------------ | --------------------------------------------------------------------- |
| [T001: Extend migration fixtures and failure coverage](../tickets/t001-extend-migration-fixtures-and-failure-coverage.md)                       | Complete — bounded local formats | None         | None                                                                  |
| [T002: Recover later-build save contracts before adding support](../tickets/t002-recover-later-build-save-contracts-before-adding-support.md)   | Blocked — decision/evidence      | T001         | Evidence: authentic recovered v2/v3/v4 schema or representative saves |
| [T003: Version world layouts and preserve occupied parcels](../tickets/t003-version-world-layouts-and-preserve-occupied-parcels.md)             | Complete — bounded local v9      | T001 subset  | Map review passed 9.1/10                                              |
| [T004: Define and migrate campaign state from prototype progress](../tickets/t004-define-and-migrate-campaign-state-from-prototype-progress.md) | Complete — POC 2026-09-24        | T001         | POC choices; see ticket for deferred scope                            |

## Epic acceptance

T003's [bounded expanded-world implementation](../tickets/t003-version-world-layouts-and-preserve-occupied-parcels.md)
is complete, with the explicit habitat-migration qualification and evidence in
the [map review](../../map-layout.md). T001's recognized local v1/v2/v5–v10
fixture matrix is complete against v11. T002's authentic recovered-format
evidence remains open; the whole epic is not complete.

Every child ticket's acceptance criteria must be satisfied, and integrated behavior must preserve the owning specification's rules. Decision-blocked or missing-art tickets remain open; fixtures or a single appearance cannot establish campaign, region or whole-cast completion. Reuse implemented foundations listed in the [baseline](../README.md#verified-baseline) and apply the [completion contract](../README.md#completion-contract).
