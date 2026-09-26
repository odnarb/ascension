# U010 earned recovery and funded preservation

## Attribution and scope

| Date       | Origin                   | Decision or evidence                                                                                                                                                                       |
| ---------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-09-26 | User request             | Fix the current mechanics critique and repeat independent critique until the requested threshold or iteration limit.                                                                       |
| 2026-09-26 | Assistant implementation | Add one fresh Human route that builds a cottage, stores an equipment UID, earns a regional victory, loses an age encounter to its real controller, retries, and pays nonzero preservation. |
| 2026-09-26 | Assistant limitation     | Use a modest earned estate with partial cottage funding. This does not represent a wealthy, fully funded property portfolio or unassisted human difficulty.                                |

This closes a gap identified in the [U008 review](reviews/mechanics-balance-review.md): its earned routes had zero retries and zero preservation caps. The [U010 continuation decisions](critique-continuation.md) own the broader changes; [continuity](progression-and-continuity.md) owns the preservation contract.

## Method

The [earned recovery test](../tests/e2e/earned-recovery.spec.ts) is a **large** localhost browser test under the [test-size policy](testing.md). It starts from normal Human character creation. Gathering, trading, construction, storage, combat, potion use, checkpoint retry, succession, saving and reloading all use ordinary player inputs. It does not seed wealth, items, XP, positions, time, damage, defeats or victories, and does not write browser storage or game state.

Read-only observation supplies route collision data, camera coordinates, checkpoint contents, and precise combat telegraphs. The existing earned combat driver provides assisted survival. The failed attempt deliberately spends an earned potion and wears equipment, then stops defending until actual guardian attacks cause death. This tests recovery after a genuine failed attempt; it is not a human difficulty measurement.

The prepared estate contains one player-built cottage, a stored original rough stone, and carried equipment. Before challenge, the test requires a positive preservation cap below the cottage's full need. The disclosed plan must allocate that cap to the building before any gear, leave the remaining assets present with their disclosed condition loss, and charge the exact amount once. Summary and descendant saves are reloaded to check that funding and inheritance do not apply again.

## Results

On 2026-09-26 the first executed browser run passed **1/1** on the frozen U010 runtime in **197.543 wall seconds** (Playwright reports 3.3 minutes), with zero page errors. An earlier launch executed no tests because the configured `npm` executable was unavailable; starting the existing Vite server directly resolved that tooling issue. No test-driver correction or gameplay change was needed for the passing route.

The retained artifact is `test-results/u010-earned-recovery/earned-recovery-earned-cot-4fb27-ded-preservation-and-reload/earned-recovery-metrics.json`. It includes all stage snapshots, inventory, UID-based equipment, storage, buildings, preservation plans, combat observations and the completion flag.

### Earned preparations

Nine herb collections produce 27 herbs, sold in nine bundles for **36 coin**. The route spends **18 coin on a Basic stone axe** and **18 coin on one mana potion**. Three trees supply nine timber; one rock supplies three stone, supplementing the three starting stones. Building at `(23, 33)` consumes eight timber and six stone. The cottage stores the remaining timber and the original rough stone, `equipment-1`. Purchased axe `equipment-3` remains equipped; all three equipment identities survive the route.

The woodland reward then supplies **20 coin**, four timber and two iron ore. The character rests before entering Intake with 108 HP, 64 mana, 114 stamina, one mana potion, and 88.2% axe condition. The test completes preparation through ordinary movement on the existing 45×40 map.

### Genuine defeat and retry

| Observed stage                                    |  HP | Mana potions | Axe condition | Coin | Generation | Earlier woodland victory |
| ------------------------------------------------- | --: | -----------: | ------------: | ---: | ---------: | ------------------------ |
| Saved living Intake checkpoint                    | 108 |            1 |         88.2% |   20 |          1 | Retained                 |
| Deliberate failed attempt after spending supplies | 108 |            0 |         87.4% |   20 |          1 | Retained                 |
| Death from actual guardian attacks                |   0 |            0 |         87.4% |   20 |          1 | Retained                 |
| Retry through the death dialog                    | 108 |            1 |         88.2% |   20 |          1 | Retained                 |

The failed attempt makes one physical swing and one Ember cast, drinks the earned mana potion, then stops moving or defending. Those opening attacks miss the distant guardian; its HP remains 220. Its actual attacks exhaust the player's 108 HP in approximately 20 seconds. The test does not reduce HP or dispatch a synthetic death.

Retry restores the saved inventory, both carried and stored equipment, equipment slots, next UID counter, buildings, all three vitals, XP, six skills, mastery, the full guardian HP, the frozen preservation plan and prior campaign progress. The failed attempt creates no life record and does not advance a generation. The subsequent successful attempt needs no further retry or potion.

### Funded preservation and persistence

The disclosed plan covers 132 years and caps spending at **two coin**, 10% of the earned 20-coin balance. It allocates those two coin to the cottage first. This is partial building funding; gear receives no funding.

| Asset                               |    Need |   Paid | Disclosed condition loss |    Condition after victory |
| ----------------------------------- | ------: | -----: | -----------------------: | -------------------------: |
| Player-built cottage                | 12 coin | 2 coin |             16.67 points |                     83.33% |
| Stored rough stone, `equipment-1`   |  6 coin | 0 coin |                20 points |                        80% |
| Carried woven shield, `equipment-2` |  6 coin | 0 coin |                20 points |                        80% |
| Equipped stone axe, `equipment-3`   |  6 coin | 0 coin |                20 points | 57%, including battle wear |

The winning Intake fight makes fourteen physical inputs, adding 11.2 condition points of battle wear before preservation. Thus axe condition changes from 88.2% to 77%, then to 57% after the disclosed 20-point loss. The test checks exact losses on the inert cottage, carried shield and stored stone; it permits additional battle wear on the actively used axe without prescribing a fixed hit count.

Coin changes **20 → 18 once**. Saving and reloading the life summary preserves the same holdings and single life record. Continuing as the generation-four descendant and saving/reloading again preserves those same 18 coin, all UIDs, stored timber, building condition and equipment condition. Both woodland and Intake victories remain recorded; no payment or inheritance loss repeats.

### Successful encounter observations

| Encounter                     | Observed active seconds | Wall seconds | Visible HP loss | Physical inputs | Evades | Potion uses | Additional retries |
| ----------------------------- | ----------------------: | -----------: | --------------: | --------------: | -----: | ----------: | -----------------: |
| Woodland                      |                  13.813 |       13.830 |               0 |              11 |      1 |           0 |                  0 |
| Intake after checkpoint retry |                  16.799 |       17.017 |              18 |              14 |      0 |           0 |                  0 |

These two successful fights are reported separately from the deliberate lethal attempt above. Exact-geometry responses and a deliberately inactive failed attempt do not measure natural failure rates. Fully funded estates, multiple simultaneous properties, human difficulty and broader race/build balance remain outside this route; deterministic [journey tests](../tests/unit/journey.test.ts) separately cover richer preservation and once-only inheritance. The user has not yet supplied human playtest results.
