# E05: Wildlife and settlement actors

**Status:** Planned; child tickets control readiness. Sequence is a delivery recommendation, not a new design approval.

Extend the working single-boar loop into persistent habitats, safe respawning and protected residents.

**Authority:** [world-and-regions.md](../../world-and-regions.md). The [master](../../story-and-progression.md) and explicit later user decisions remain authoritative.

## Implementation tickets

| Ticket                                                                                                                                        | Status                      | Dependencies | Decision/evidence gates                       |
| --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | ------------ | --------------------------------------------- |
| [T026: Persist independent wildlife territories and remains](../tickets/t026-persist-independent-wildlife-territories-and-remains.md)         | Queued — dependencies       | T001         | None                                          |
| [T027: Enforce habitat paths and safe respawns](../tickets/t027-enforce-habitat-paths-and-safe-respawns.md)                                   | Blocked — decision/evidence | T026, T015   | W03: production corridor widths and distances |
| [T028: Add huntable rabbit, fox and deer lifecycles](../tickets/t028-add-huntable-rabbit-fox-and-deer-lifecycles.md)                          | Queued — dependencies       | T026, T027   | None                                          |
| [T029: Complete protected local residents and decorative horses](../tickets/t029-complete-protected-local-residents-and-decorative-horses.md) | Blocked — decision/evidence | T015, T017   | Evidence: resident/horse animation assets     |

## Epic acceptance

Every child ticket's acceptance criteria must be satisfied, and integrated behavior must preserve the owning specification's rules. Decision-blocked or missing-art tickets remain open; fixtures or a single appearance cannot establish campaign, region or whole-cast completion. Reuse implemented foundations listed in the [baseline](../README.md#verified-baseline) and apply the [completion contract](../README.md#completion-contract).
