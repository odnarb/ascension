# E05: Wildlife and settlement actors

**Status:** Three-boar implementation added September 26; wider habitats and other species remain open. Child tickets control readiness.

Extend the independently saved boars into wider habitats, safe respawning and protected residents.

[September 27 walking recovery](../../first-age-loops.md) advances the current
three-boar portion of T027. Its production corridor/habitat decisions remain
open; this does not unblock later species or missing resident artwork.

**Authority:** [world-and-regions.md](../../world-and-regions.md). The [master](../../story-and-progression.md) and explicit later user decisions remain authoritative.

## Implementation tickets

| Ticket                                                                                                                             | Status                       | Needs first | Waiting on                                    |
| ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ----------- | --------------------------------------------- |
| [T026: Save each boar and its unharvested remains](../tickets/t026-persist-independent-wildlife-territories-and-remains.md)        | Complete — three saved boars | T001        | None                                          |
| [T027: Keep wildlife and respawns in safe places](../tickets/t027-enforce-habitat-paths-and-safe-respawns.md)                      | Blocked — decision/evidence  | T026, T015  | W03: production corridor widths and distances |
| [T028: Make rabbits, foxes, and deer huntable](../tickets/t028-add-huntable-rabbit-fox-and-deer-lifecycles.md)                     | Queued — dependencies        | T026, T027  | None                                          |
| [T029: Let villagers and stable horses wander safely](../tickets/t029-complete-protected-local-residents-and-decorative-horses.md) | Blocked — decision/evidence  | T015, T017  | Evidence: resident/horse animation assets     |

## Epic acceptance

Every child ticket's acceptance criteria must be satisfied, and integrated behavior must preserve the owning specification's rules. Decision-blocked or missing-art tickets remain open; fixtures or a single appearance cannot establish campaign, region or whole-cast completion. Reuse implemented foundations listed in the [baseline](../README.md#verified-baseline) and apply the [completion contract](../README.md#completion-contract).
