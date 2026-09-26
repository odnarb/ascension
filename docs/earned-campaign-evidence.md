# U008 earned campaign evidence

The later [U011 timing measurement](magic-milestone-evidence.md) separates the
second and final Veyr fights and records the exact pre-final build. The numbers
below remain evidence from this earlier run.

## Attribution and method

| Date       | Origin                   | Record                                                                                                                           |
| ---------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-24 | User request             | Continue implementation and use a critique helper.                                                                               |
| 2026-09-24 | Assistant measurements   | Run fresh Human melee and caster campaigns through permanent return using ordinary player controls.                              |
| 2026-09-24 | Assistant interpretation | Assess access, resource pressure and continuity; retain human difficulty, other races and equipment-tier incentives as unproven. |

These are **large-size**, localhost-only browser tests under the
[test-size policy](testing.md). They exercise the U008 runtime checkpoint
`ccfb36a` with reporting improvements and corrected test-driver boundary
recovery, using Chromium at 1440×900 and one worker. Runtime source stayed
frozen during the measurements. The [balance decision record](combat-balance.md) owns the
provisional mana/Rime tuning; the [independent review](reviews/mechanics-balance-review.md)
owns the critique and score. This report does not change either contract.

The [test](../tests/e2e/earned-campaign.spec.ts) starts through the normal
Human character-creation screen. It grants no wealth, gear, XP, position,
unlocks, time or victories. Keyboard, mouse and menus perform every change.
Its [driver](../tests/e2e/earned-campaign-helpers.ts) reads exact state,
collision and telegraph geometry to choose movement and attack timings.
This is assisted automated feasibility evidence, not unassisted human play.
Human-only creation remains approved scope; no earned racial comparison is
claimed.

Both routes gather five trees, sell fifteen timber for **20 coin**, then
make an **18-coin** first investment. Melee purchases and equips a Basic
stone axe; caster buys one mana potion and readies innate Ember. Each earns
the woodland reward, buys one **15-coin healing potion**, and sleeps at
the hearth twice across preparation. Melee repairs the inherited axe after
each of the three age transitions. Caster readies Rime after earning its
40-magic-XP threshold. Melee uses no offensive magic; caster uses no
physical attacks.

Both finish the three age guardians, three AI sites, ascension, the three
Veyr fights, the destroyed-route sequence and permanent return, then save
and reload. The generation sequence is 1→4→7→10. The test checks each
disclosed preservation plan against its actual result and retains equipment
UIDs, rather than skipping continuity to reach the final boss.

## Recorded results

Both routes completed all thirteen stages and seven fights, returned
permanently, and passed saved-world reload assertions. Both recorded zero
page errors and zero checkpoint retries. These tables use the final rerun's
retained JSON, rounded to two decimals.

| Encounter              |                       Melee active time | Melee wall time |                      Caster active time | Caster wall time | Observed HP loss, melee / caster |
| ---------------------- | --------------------------------------: | --------------: | --------------------------------------: | ---------------: | -------------------------------: |
| Woodland anchor        |                                 13.43 s |         13.45 s |                                 11.64 s |          11.75 s |                        14.81 / 0 |
| Intake guardian        |                                 19.08 s |         19.21 s |                                 23.97 s |          24.10 s |                            0 / 0 |
| Grid sentinel          |                                 12.68 s |         12.82 s |                                 19.88 s |          20.07 s |                        37.04 / 0 |
| Relay warden           |                                 13.88 s |         14.02 s |                                 19.63 s |          19.82 s |                            0 / 0 |
| Veyr, first refuge     |                             Unavailable |          5.26 s |                             Unavailable |           4.69 s |                            0 / 0 |
| Veyr, narrowing refuge |                             Unavailable |          6.02 s |                             Unavailable |           4.80 s |                            0 / 0 |
| Veyr, last refuge      |                             Unavailable |          7.63 s |                             Unavailable |           8.52 s |                            0 / 0 |
| **Seven-fight total**  | **Not comparable across frozen clocks** |     **78.41 s** | **Not comparable across frozen clocks** |      **93.76 s** |                 **51.85 / 0.00** |

| Recorded route measure                                       |    Melee |   Caster |
| ------------------------------------------------------------ | -------: | -------: |
| Thirteen-stage wall time, including travel, menus and reload | 294.98 s | 223.77 s |
| Initial gathering/purchase/hearth stage                      |  50.30 s |  50.92 s |
| Three post-age preparation stages, including repair travel   |  85.24 s |   0.39 s |
| Physical attack inputs                                       |       69 |        0 |
| Ember inputs                                                 |        0 |       64 |
| Rime inputs / observed applied slow effects                  |    0 / 0 |    1 / 1 |
| Evade inputs                                                 |        5 |       15 |
| Lowest observed fight HP                                     |    66.96 |   102.00 |
| Lowest observed fight stamina                                |     1.00 |    88.50 |
| Lowest observed fight mana                                   |    61.00 |     0.41 |
| Checkpoint retries                                           |        0 |        0 |

The caster's one Rime application occurred in the first Veyr encounter.
Its slow counter does not measure additional safe time or prove superiority
over Ember; the controlled comparison owns that evidence. Caster mana
dropped below one point in the woodland, all three age guardians and the
final Veyr encounter. Melee stamina dropped below two points in Intake and
Grid. Regeneration and movement let both drivers continue without an
additional resource purchase.

## Spending, equipment and continuity

| Resource or investment                     | Melee                                     | Caster                                                |
| ------------------------------------------ | ----------------------------------------- | ----------------------------------------------------- |
| Coin earned                                | 20 from timber sales + 20 woodland reward | 20 from timber sales + 20 woodland reward             |
| Equipment purchased                        | Basic stone axe, 18 coin                  | None                                                  |
| Potions purchased                          | One healing potion, 15 coin               | One mana potion, 18 coin; one healing potion, 15 coin |
| Potion uses / final supply                 | 0 uses; healing potion retained           | Mana used once in woodland; healing potion retained   |
| Net coin remaining                         | 7                                         | 7                                                     |
| Axe repair materials                       | Three starting stones, one after each age | None; three starting stones retained                  |
| Other retained regional resources          | Four timber and two iron ore              | Four timber and two iron ore                          |
| Final rough stone / woven shield condition | 40% / 40%                                 | 40% / 40%                                             |
| Final purchased axe condition / quality    | 83.2% / Basic                             | No purchased weapon                                   |

There were no retries, so no checkpoint supply refunds occurred in this
dataset. The one caster mana-potion use is also its net potion consumption.
Both purchased healing potions remained unused; that reflects these
observed evasions, not a finding that healing is unnecessary for people.

Each disclosed preservation plan had **7 coin**, a **0-coin cap** from
`floor(7 × 0.1)`, and **0 coin spent**. Zero payment did not mean free
maintenance: every retained piece lost **20 condition points per
transition**. The three melee pieces had an aggregate need of 18 coin per
transition; the two caster pieces needed 12. All equipment UIDs survived.

| Transition                                    | Rough stone and shield, each, both builds | Melee axe after combat and upkeep | Melee axe after paid-material repair |
| --------------------------------------------- | ----------------------------------------: | --------------------------------: | -----------------------------------: |
| Foundations → Mechanization, generation 4     |                                       80% |                               60% |                                 100% |
| Mechanization → Electrification, generation 7 |                                       60% |                             70.4% |                                 100% |
| Electrification → Intelligence, generation 10 |                                       40% |                             71.2% |                                 100% |

The axe had already fallen from 100% to 91.2% in the woodland before
Intake. Its 69 recorded physical inputs correspond to 55.2 condition points
of combat wear across the route; three inheritance deductions added 60
points, with the intervening repairs restoring the piece. The final
100%→83.2% pursuit loss remains after permanent return. All repairs used
the normal grindstone menu and consumed the specified stone.

## Practice and chosen build

| Earned milestone                                    | Melee                                       | Caster                                                            |
| --------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------- |
| First selected perk                                 | Measured Strikes after Intake, 32 combat XP | Conservation after Intake, 20 magic XP                            |
| Later selected perk                                 | Duelist after Relay, 72 combat XP           | None                                                              |
| Rime readiness                                      | Not used                                    | Readied after Relay, 42 magic XP; one observed use in the pursuit |
| Final general XP                                    | 208                                         | 327                                                               |
| Final combat / magic XP                             | 132 / 0                                     | 132 / 65                                                          |
| Final crafting / gathering / trade XP               | 6 / 15 / 21                                 | 0 / 15 / 20                                                       |
| Final maximum/current HP after restored return      | 152                                         | 160                                                               |
| Final maximum/current mana after restored return    | 96                                          | 100                                                               |
| Final maximum/current stamina after restored return | 116                                         | 120                                                               |

The caster earned offensive magic practice alongside the common combat
victory awards. Consequently these are distinct earned builds with
different XP and vital growth, not equal-level damage benchmarks. The
caster crossed the second magic milestone during the pursuit but did not
select a second perk afterward. No free respec or refund is exercised here.

## Practical findings

1. **A complete earned path exists for both choices.** A fixed initial
   five-tree investment, the regional reward and retained starting materials
   were sufficient for all campaign gates and permanent return. No later
   grant, hidden acquisition or forced grind was needed by these drivers.
2. **The resource tradeoff remains visible.** Caster age fights took about
   20–24 wall seconds versus melee's 13–19, and both builds spent most of
   their main combat resource. The caster's shorter whole-route time mostly
   reflects avoiding the three repair trips; it does not establish a higher
   combat damage rate. Prior prepared U007 timings use different equipment
   and setups and are not a direct before/after percentage comparison.
3. **Late pursuit pressure needs human evaluation.** Both starter-budget
   builds cleared individual Veyr fights in roughly 5–9 wall seconds,
   without observed HP loss there. Ascension, campaign bonuses and the
   ordinary refuge refills support this burst. This does not establish a
   rewarding final-boss challenge or a reason to invest in later armor and
   weapon tiers. Enemy tuning should not be set solely against an automated
   player that can read exact geometry.
4. **Maintenance has a real consequence, with limited economic coverage.**
   Unfunded upkeep degraded all holdings, and the melee route paid materials
   and travel to maintain damage. These runs validate the zero-cap path;
   they do not assess funded preservation priorities or building estates.
5. **Further comparison is still warranted.** Iron/armor investment,
   different perk choices, Ward-focused play, resource acquisition variety
   and the XP/vital difference between offensive magic and physical combat
   remain useful balance questions. No such alternative is declared worse
   or unnecessary from these two observations.

## Timing and measurement limits

Encounter active seconds use the observed game-clock difference in the
woodland and age arenas. The refuge clock is frozen, so refuge active time
is **unavailable**, represented by `null` in JSON. It is never reported as a
zero-second fight. Encounter wall seconds include observation overhead,
menus and any retries; they are not interchangeable with exact simulation
time. Preparation stage clocks subtract the explicit 4,320-second jump for
each slept day. Whole-route wall time includes walking, shopping, repair
trips, menus and reload.

Attack and potion counts are input/use observations. A cast input is not
proof that every attempted attack connected. Observed HP loss sums health
decreases between state reads, not a complete damage-event ledger. Potion
uses count actions across attempts; checkpoint restoration can refund
supplies, so net inventory spending must be read alongside retries and
before/after inventory. Minimum resource levels describe observed samples,
not the percentage of time spent waiting.

Neither route buys body armor, iron gear or quality upgrades. Melee retains
the starting woven shield but does not use deliberate held guarding in this
driver. Neither route builds property or forms a family through social play.
Thus these tests do not establish armor-tier incentives, funded building
upkeep, all perk alternatives, Ward selection, optimal strategies or social
progression. A successful no-defeat route does not exercise retry recovery;
the separate prepared checkpoint regressions retain that responsibility.
Human comprehension and challenge still require the
[human playtest protocol](mechanics-playtest.md). Prepared tactical evidence
for spell value remains separate in
[controlled measurements](combat-balance-measurements.md).

## Reproduction and artifacts

Run `npx playwright test tests/e2e/earned-campaign.spec.ts` against the local
game, or include the file in `npm run test:large`. The recorded dataset is
the final rerun of affected cases under `test-results/u008-boundary-final`.
Each route writes
`earned-<build>-campaign-metrics.json` and thirteen stage JSON files under
its Playwright test-output directory, then attaches those files to the test.
They contain before/after inventory, equipment, skills, vitals, perks,
upkeep records and fight counters. `test-results/` is intentionally ignored
by Git; the tables in this document preserve the selected measurements.

Earlier exploratory passes established that both drivers could finish, but
their body-only attachments were not persisted by the list reporter. They
are not the source of the numerical tables in this report. The selected final
rerun records one sample per build; it is not a distribution of player skill,
hardware performance or completion times.

## Earlier run and driver correction

Both earned routes also passed in the preceding `u008-full` batch. A
separate older fresh-purchase driver later stalled outside the regional
arena while already at its preferred firing distance. Its correction
required returning to a valid position before parking or attacking, with
traversable intermediate steps. The same latent boundary condition was
corrected in the earned driver, then both complete routes were rerun. The
earned cases had not reproduced that stall. This was a test-driver change;
no game boundary or combat rule was relaxed. The
[continuation record](combat-balance.md) owns the broader regression status.

The final dataset replaces the earlier numerical tables. Melee fight wall
time changed from 82.14 to 78.41 seconds, and observed HP loss changed
from 33.33 at Intake to 51.85 across woodland and Grid. Caster fight wall
time changed from 93.87 to 93.76 seconds and still recorded no HP loss.
Purchases, final possessions, XP, perks, potion consumption and zero
retries were unchanged. These are individual runs with different frame and
input paths; the differences are not a causal improvement percentage or a
statistical difficulty estimate.

## U010 fresh-route rerun — 2026-09-26

| Date       | Origin                 | Work                                                                                                   | Source                                                                |
| ---------- | ---------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| 2026-09-26 | User request           | Fix the current critique with an independent review loop.                                              | [U010 decisions](critique-continuation.md)                            |
| 2026-09-26 | Assistant verification | Rerun both fresh Human builds against the revised magic/general-XP and cleared-refuge selection rules. | Committed and pushed checkpoint `b652a70`; `test-results/u010-earned` |

**Both large E2E cases passed**, taking 8.3 wall minutes together with one
Chromium worker. Each completed all thirteen stages, seven fights and saved
permanent-return reload. Both reported zero page errors and zero checkpoint
retries. Runtime source stayed frozen throughout the run. The U008 data above
remains historical; these are new measurements, not replacements for it.

Creation, gathering, purchases, combat, preservation, repairs, descendant
choices, ascension and return still use ordinary keyboard, mouse and menus.
No saved state, XP, wealth, time, position or victory is injected. The only
route addition is attempting eligible perk selection after each cleared Veyr
encounter; the production rules determine whether a choice is earned. The
driver still observes exact state and telegraph geometry.

| Encounter              | Melee active / wall seconds | Caster active / wall seconds | Observed HP loss, melee / caster |
| ---------------------- | --------------------------: | ---------------------------: | -------------------------------: |
| Woodland anchor        |               12.07 / 12.06 |                11.56 / 11.69 |                            0 / 0 |
| Intake guardian        |               19.85 / 19.98 |                24.02 / 24.15 |                            0 / 0 |
| Grid sentinel          |               14.12 / 14.25 |                20.22 / 20.41 |                        18.52 / 0 |
| Relay warden           |               11.34 / 11.54 |                20.07 / 20.20 |                            0 / 0 |
| Veyr, first refuge     |          Unavailable / 5.41 |           Unavailable / 4.68 |                            0 / 0 |
| Veyr, narrowing refuge |          Unavailable / 5.10 |           Unavailable / 4.97 |                            0 / 0 |
| Veyr, final refuge     |          Unavailable / 8.02 |           Unavailable / 9.31 |                            0 / 0 |

Small differences between active and wall observations reflect separate sampled
clocks; they are not speed targets. Refuge active time is still `null`, because
the refuge world clock is frozen. The melee fights total **76.36 wall seconds**,
and caster fights total **95.42**. Thirteen-stage wall totals, including
preparation, walking, menus and reload, are **279.70 seconds** and **212.27
seconds** respectively. Caster avoids the three weapon-repair trips. Comparing
these one-off durations with U008 is not a causal tuning percentage or a human
performance estimate.

| Final observation                     | Melee                     | Caster                    |
| ------------------------------------- | ------------------------- | ------------------------- |
| General XP                            | 208                       | 197                       |
| Combat / magic practice               | 132 / 0                   | 132 / 65                  |
| Returned HP / mana / stamina          | 152 / 96 / 116            | 152 / 96 / 116            |
| Selected perks, retained after reload | Measured strikes; Duelist | Conservation; Winter grip |
| Physical / Ember / Rime inputs        | 70 / 0 / 0                | 0 / 64 / 1                |
| Observed Rime slow activations        | 0                         | 1                         |
| Evade inputs                          | 10                        | 15                        |
| Observed HP loss                      | 18.52                     | 0                         |
| Lowest observed combat stamina / mana | 0.74 / 61.00              | 98.25 / 0.40              |
| Healing / mana potions used           | 0 / 0                     | 0 / 1, during woodland    |
| Equipment / potion coin spent         | 18 / 15                   | 0 / 33                    |
| Coin remaining                        | 7                         | 7                         |
| Checkpoint retries                    | 0                         | 0                         |

The old caster's 327 general XP becomes **197**, while its 65 magic practice
remains intact. The removed 130 XP equals the former Human premium of two
general XP for each of those 65 successful magical hits. Melee remains at 208.
Its remaining 11-XP advantage comes from three repairs awarding nine general
XP in total and one equipment purchase awarding two. Those are actual extra
productive actions, not a per-hit combat premium. Both builds now return with
the same vital capacities in this route. Saved old characters retain their
earned XP; these runs create new characters and do not migrate old saves.

Both routes retain their starting rough stone and woven shield at 40%
condition after three unfunded transitions. Each disclosed upkeep plan has a
zero-coin cap and zero spending, with a twenty-point condition loss per piece.
Melee also preserves its purchased axe UID, pays three starting stones for
three repairs and finishes with its Basic axe at **83.2%**. Neither route uses
the purchased healing potion. No body armor, iron, quality improvements or
property is purchased here. The separate
[equipment/controller comparisons](build-balance-evidence.md) assess prepared
investment benefits; [earned recovery coverage](../tests/e2e/earned-recovery.spec.ts)
addresses funded preservation and actual defeat/retry. These zero-retry routes
do not substitute for that coverage.

### Perk timing remains distinct from selection access

| Caster observation                               | Magic XP | Recorded selected perks   |
| ------------------------------------------------ | -------: | ------------------------- |
| After woodland                                   |        9 | None                      |
| After Intake preparation                         |       20 | Conservation              |
| After Grid preparation                           |       31 | Conservation              |
| Before the finite pursuit                        |       42 | Conservation              |
| After the first Veyr and route-destruction stage |       49 | Conservation              |
| After the combined second/final Veyr stage       |       65 | Conservation; Winter grip |
| After permanent return and reload                |       65 | Conservation; Winter grip |

Winter grip can now be selected in a cleared refuge and survives permanent
return and reload. **This earned run does not establish that the second magic
tier was available before the final fight.** The retained snapshots bracket
the second and final fights together; there is no separate pre-final skill
snapshot. The direct route still has only 49 magic XP after the first Veyr
stage. No extra grinding was inserted to conceal late tier timing, and the
final selected perk alone is not evidence it affected the final battle.

The separate [refuge mastery E2E](../tests/e2e/refuge-mastery.spec.ts) uses an
explicit prepared threshold case to verify an actual earned crossing and
selection before the last encounter. That proves the location restriction is
fixed when a player earns the choice in time; it does not prove every fresh
build earns it before that encounter. Threshold pacing, human discovery and
the value of alternate preparations remain distinct questions.

This run's retained files are `earned-melee-campaign-metrics.json`,
`earned-caster-campaign-metrics.json` and their thirteen stage files under
`test-results/u010-earned/`. They use the same limitations and schema described
above. The user has not supplied a human play session; no human difficulty,
story comprehension, navigation success or AAA-quality conclusion is inferred.
