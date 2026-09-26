# E02: Calendar and active local work

**Status:** Alpha delivery updated 2026-09-26; individual ticket rows distinguish completed mechanics from deferred artwork and wildlife scope.

Separate calendar and simulation time, then finish resumable construction and work feedback.

**Authority:** [world-interactions.md](../../world-interactions.md). The [master](../../story-and-progression.md) and explicit later user decisions remain authoritative.

## Implementation tickets

| Ticket                                                                                                                                      | Status                                         | Dependencies | Decision/evidence gates                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------ | ----------------------------------------------------------------------- |
| [T005: Separate the 20:1 calendar from simulation seconds](../tickets/t005-separate-the-20-1-calendar-from-simulation-seconds.md)           | Complete — POC 2026-09-24                      | T001         | POC choices; see ticket for deferred scope                              |
| [T006: Implement safe one-day sleep with independent recovery](../tickets/t006-implement-safe-one-day-sleep-with-independent-recovery.md)   | Staged — safe sleep and zero construction work | T005         | Expanded wildlife rules remain deferred                                 |
| [T007: Persist reserved construction sites and active progress](../tickets/t007-persist-reserved-construction-sites-and-active-progress.md) | Complete — bounded active construction alpha   | T001         | None                                                                    |
| [T008: Show construction and crop stages](../tickets/t008-show-construction-and-crop-stages.md)                                             | Staged — functional geometry                   | T007         | Final authored stage artwork remains deferred                           |
| [T009: Finish gathering and depleted-resource feedback](../tickets/t009-finish-gathering-and-depleted-resource-feedback.md)                 | Blocked — decision/evidence                    | None         | Evidence: work/depleted artwork is missing from the recovered asset set |
| [T010: Integrate lifespan and long skips with campaign failure](../tickets/t010-integrate-lifespan-and-long-skips-with-campaign-failure.md) | Complete — POC 2026-09-24                      | T005, T020   | See delivered/deferred scope in ticket                                  |

## Epic acceptance

Every child ticket's acceptance criteria must be satisfied, and integrated behavior must preserve the owning specification's rules. Decision-blocked or missing-art tickets remain open; fixtures or a single appearance cannot establish campaign, region or whole-cast completion. Reuse implemented foundations listed in the [baseline](../README.md#verified-baseline) and apply the [completion contract](../README.md#completion-contract).
