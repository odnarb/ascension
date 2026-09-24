# E08: Finite pursuit and permanent victory

**Status:** POC delivery updated 2026-09-24; individual ticket rows distinguish complete mechanics from staged or deferred production content.

Deliver persistent rift pursuit, non-rewinding restoration and optional reunion.

**Authority:** [story-and-progression.md](../../story-and-progression.md). The [master](../../story-and-progression.md) and explicit later user decisions remain authoritative.

## Implementation tickets

| Ticket                                                                                                                                          | Status                                              | Dependencies     | Decision/evidence gates                    |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ---------------- | ------------------------------------------ |
| [T033: Implement finite rift graph and irreversible route states](../tickets/t033-implement-finite-rift-graph-and-irreversible-route-states.md) | Complete — POC 2026-09-24                           | T020             | POC choices; see ticket for deferred scope |
| [T034: Author first realm entry and finite pursuit encounters](../tickets/t034-author-first-realm-entry-and-finite-pursuit-encounters.md)       | Complete — POC 2026-09-24                           | T033, T032, T004 | POC choices; see ticket for deferred scope |
| [T035: Restore Veyr's destruction without rewinding the campaign](../tickets/t035-restore-veyr-s-destruction-without-rewinding-the-campaign.md) | Staged — restoration mechanics delivered 2026-09-24 | T034             | POC choices; see ticket for deferred scope |
| [T036: Deliver optional ascended-city reunion and home access](../tickets/t036-deliver-optional-ascended-city-reunion-and-home-access.md)       | Staged — optional invitation delivered 2026-09-24   | T035             | POC choices; see ticket for deferred scope |

## Epic acceptance

Every child ticket's acceptance criteria must be satisfied, and integrated behavior must preserve the owning specification's rules. Decision-blocked or missing-art tickets remain open; fixtures or a single appearance cannot establish campaign, region or whole-cast completion. Reuse implemented foundations listed in the [baseline](../README.md#verified-baseline) and apply the [completion contract](../README.md#completion-contract).
