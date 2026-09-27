# T026 independent-wildlife review

## Verdict and scope

**9.3/10 for the three-boar implementation; exact weighted score 9.33. No required fix remains in the reviewed T026 scope.**

| Date       | Origin / role                   | Record                                                                                                                                                                                 |
| ---------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                    | Continue the next implementation ticket with independent critique.                                                                                                                     |
| 2026-09-26 | Assistant implementation choice | Extend the existing boar loop to three separately saved territories. [Implementation notes](../independent-wildlife.md) record the choices, provisional locations and unchanged rules. |
| 2026-09-26 | Independent assistant critic    | Reviewed specifications, source, tests and screenshots. This critic did not implement the feature or produce its browser evidence.                                                     |

This verdict covers [T026](../backlog/tickets/t026-persist-independent-wildlife-territories-and-remains.md): independent identity, combat, rewards, remains, persistence and integration with the existing map and safety checks. It does not certify the whole game, production habitats, animal animations or final combat balance. [T027](../backlog/tickets/t027-enforce-habitat-paths-and-safe-respawns.md) and W03 remain separate work; no 12-tile rule is approved here.

## Fixed rubric

The weights were set before implementation evidence was complete. Test totals support the assessment; they do not generate the score.

| Dimension                 |   Weight | Score / 10 | Assessment                                                                                                                                                                                                                             |
| ------------------------- | -------: | ---------: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Persistence and migration |      30% |        9.6 | One canonical collection preserves the original boar after the existing coordinate conversion. Exact backups, failed-write recovery, accepted legacy states and ID-based lookup are covered.                                           |
| Targeted combat and loot  |      25% |        9.4 | Damage, Rime and harvest affect the selected animal. Death and harvesting remain separate, and repeat actions cannot duplicate rewards. The hit-flash regression is corrected.                                                         |
| Rest and respawn safety   |      25% |        9.1 | All living boars affect sleep and perk safety. Each return, including first arrival, uses its own loot state, timer, valid home, player distance and complete off-camera bounds. Property recovery retains the prior temporary policy. |
| Map and UI integration    |      15% |        9.0 | Separate woodland homes leave services and protected approaches usable. Live markers, readable health labels and explicit remains labels distinguish the animals. Compact-camera text now keeps its screen size.                       |
| Documented scope          |       5% |        9.5 | Dated choices distinguish user direction from assistant implementation choices. Provisional placement, immediate property recovery and remaining habitat work are stated clearly.                                                      |
| **Weighted score**        | **100%** |    **9.3** | **Exact total: 9.33.**                                                                                                                                                                                                                 |

## Findings and corrections

The v12 collection has three known, unique IDs with fixed territory anchors. Runtime movement is matched by ID rather than array order. The original animal keeps its damage, location, loot state and defeat timestamp through conversion, including accepted negative timestamps and unusual legacy loot/slow combinations. Explicit restoration clears temporary slow effects without rewriting the source save.

The two added animals begin awaiting a safe first arrival. They do not invent a previous kill or award materials. Normal respawn checks determine when each can appear. Unharvested bodies stay at their saved locations; another animal's death or recovery cannot consume them.

| Required correction found during review                                                                                                                                                                 | Resolution                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Removing the old per-frame position recovery could strand a living boar inside newly built property. Building updates do not perform a full scene sync, and traversal rejects a blocked starting point. | A living animal again recovers to a valid resting spot within its own territory. If none exists, it stays inert. The dead branch returns first, preserving remains. A prepared build-action browser case exercises the update without hiding the problem behind a full scene sync. Walking recovery remains T027. |
| The new draw routine immediately cleared the 100 ms hit tint set by the attack handler.                                                                                                                 | Each runtime now keeps its own hit-flash deadline. Drawing respects that deadline and gives death and attack-warning states explicit treatment. Source review confirms the correction.                                                                                                                            |
| At 900×700, camera scaling reduced the new 12 px caption to roughly 7 screen pixels. Text assertions passed despite an unreadable health fraction.                                                      | Captions use 13 screen pixels through inverse camera scaling; the bar and its spacing keep a readable screen size too. Both refreshed compact captures were inspected, and browser assertions now cover font and bar scaling.                                                                                     |
| The later save-compatibility section still described legacy monster fields and proposed loot flags as the current representation.                                                                       | It now identifies canonical v12 boar records and marks that older representation as superseded.                                                                                                                                                                                                                   |

The northern arrival test also initially assumed that walking to the village spawn would put the replacement home off camera. The responsive camera still included it. The corrected test checks actual visibility and continues walking along the existing road before expecting an arrival. This was a test assumption, not permission to weaken the camera gate.

## Evidence

Independent source inspection covered the owning ticket and specifications, `wildlife.ts`, model and world migration, player combat, scene behavior, map markers, effect UI and the focused tests. Independent image inspection covered the three desktop health captures, the three-boar overview, both refreshed 900×700 safe-arrival captures and `t026-unharvested-remains.png` under `test-results/`.

The map shows three separate ordinary threats and the distinct regional threat. Health text is readable at the inspected sizes. The remaining unharvested body is still, dimmed and labeled “Remains,” with a nearby harvest prompt. This is sufficient placeholder feedback for this mechanics ticket; it is not a finished death pose.

Execution was reported by the main runner and test worker, not rerun by this critic:

- **Unit:** 650/650 across 42 files, including per-ID rewards, malformed and reordered records, migration, backup failures, independent slow effects, safety and map placement.
- **Medium:** 4/4 existing tracker integration checks. This feature adds no game network service.
- **Large:** The final focused suite passed **7/7** on the final runtime in 1.7 minutes. It covers real casts against each animal, pause/save/reload, map markers, selecting between prepared remains, safe first arrivals beside old cottages and the live-property recovery boundary.
- Final TypeScript, ESLint and production build checks passed.

The main runner also reported **18 distinct related browser cases passing**, bringing the total to **25 distinct large cases**: the seven new cases, 15 boar/sleep/map/save regressions and three combat regressions. The first 15-case batch passed 14; its v5 crafting case sent the next keyboard inputs before confirming the preceding dialog state. Explicit visible/hidden waits corrected that test synchronization without changing runtime behavior or removing assertions. Its rerun passed alongside Rime casting and pause, heavy-weapon recovery across hands, and guard/magic/melee checks. The v5 case retains its crafting, equipment-conversion and three-reload checks.

These browser runs begin from isolated prepared saves. The property case deliberately invokes the normal build action while paused, then resumes without a full scene reset. They establish integration and preservation behavior, not a naturally earned campaign or human difficulty assessment. See [test sizes](../testing.md).

## Remaining work

The two added homes are provisional. Wider protected corridors, final habitat policy, walking recovery around new property and ordinary-animal lifecycles remain outside this ticket. The inherited immediate recovery can visibly move a living boar when a player reserves its position; the documentation does not present that as finished navigation.

Human feedback is still needed on hunting pressure, encounter readability during movement and reward pacing. It is not used as an automatic ceiling on this bounded implementation score. Character design, death poses and animation remain later production work.
