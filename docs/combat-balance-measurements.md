# U008 controlled combat measurements

## Attribution and scope

| Date       | Origin                   | Record                                                                                                                                        |
| ---------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-24 | User                     | Continue implementation and use a critique helper. The existing mechanics-quality target remains in effect.                                   |
| 2026-09-24 | Assistant measurement    | Compare the committed U007 baseline with bounded Rime-reach and mana-recovery candidates, using production controller and resource functions. |
| 2026-09-24 | Assistant recommendation | Use 5.5-tile Rime reach and 6 mana/active second. Retain spell costs, damage, duration, recovery, guard restrictions and enemy attack timing. |
| 2026-12-12 | Assistant measurement    | Re-measured the Rime retreat after hero movement changed to one ground speed in every direction (Brandon's choice for the new jog sprites).   |

These measurements address the specific spell-value and resource-pacing gaps in
[U007 C06](reviews/mechanics-continuation-review.md) and
[U008 B01–B03](reviews/mechanics-balance-review.md). They supplement the
[combat contract](combat.md) and [mastery rules](mastery-and-builds.md).

All figures below are controlled local simulations with prepared states. They
are **unit-size** evidence: no browser, network, human participants or earned
equipment acquisition. They do not establish whole-campaign balance, unassisted
difficulty, aiming success or discovery of the mechanics. The separate
`tests/e2e/spell-tactics.spec.ts` is **large-size** integration coverage for a real
mouse-driven Rime hit beyond Ember reach; it uses an explicitly prepared save.
See [test sizes](testing.md).

## Rime: timing and repositioning

The baseline had 3.2-tile reach and a three-second slow affecting only approach
and return movement. Every campaign engagement radius is at least 3.2 tiles.
A close cast can therefore arrive after an attack is already committed.

For the late-cast comparison, each production controller begins its line warning
with the player 3.1 tiles away. The player follows the same bounded retreat in
both runs. The simulation advances `stepEncounter()` and `tickCombatEffects()`
in 0.01-second increments. During the three-second effect, slowed approach
movement occurred for **zero seconds** against Intake, Grid and all three Veyr
profiles, and only **0.13 seconds** against Relay. Warning, charge and recovery
remain unaffected. This is a meaningful timing limitation; the new reach does
not make a late cast interrupt a committed attack.

The initiation comparison starts each enemy at `(15, 12.5)` and the player at
`(15, 17.8)`: **5.3 tiles apart**, within proposed 5.5 reach and outside every
guardian's engagement radius. The player immediately retreats toward `(19, 19)`
at the hero's normal ground speed, then stops. Since December 12, 2026 that is
2.56 tiles a second in every direction (145 screen pixels a second across the
screen). The figures below were re-measured then; under the earlier rule of 145
screen pixels a second in every direction, this diagonal retreat ran at 3.96
tiles a second, and Rime's delay was 1.47–1.48 seconds instead of 1.46–1.47.
Both runs use the same path, controllers, timers and arena. The control has no
slow; the comparison applies the normal three-second 50% movement slow. No
windup, attack-speed, geometry or recovery parameter changes.

| Controller             | First warning, control | First warning, Rime | Additional repositioning time | Separation at 3 s, control / Rime |
| ---------------------- | ---------------------: | ------------------: | ----------------------------: | --------------------------------: |
| Intake guardian        |                 3.77 s |              5.23 s |                        1.46 s |               4.121 / 5.874 tiles |
| Grid sentinel          |                 2.99 s |              4.46 s |                        1.47 s |               4.000 / 5.801 tiles |
| Relay warden           |                 2.35 s |              3.81 s |                        1.46 s |               4.000 / 5.289 tiles |
| Veyr, first refuge     |                 2.45 s |              3.91 s |                        1.46 s |               4.200 / 5.509 tiles |
| Veyr, narrowing refuge |                 2.10 s |              3.56 s |                        1.46 s |               4.500 / 5.362 tiles |
| Veyr, last refuge      |                 1.80 s |              3.26 s |                        1.46 s |               3.726 / 5.216 tiles |

These figures measure the effect of an already successful cast; the old range
could not deliver that initial hit. The new unit test separately verifies that
the production attack profile and campaign reducer accept a paid hit at 5.3
tiles and reject one beyond 5.5. The browser test checks the scene-to-reducer path.
All six movement comparisons are encoded in `tests/unit/spell-tactics.test.ts`.

The result supports a **reach change alone**, retaining three active seconds and
the existing Winter Grip extension. It does not establish that Rime is optimal
in every phase or should replace Ember's higher damage.

## Mana: matched attack opportunities

The controlled resource test offers one attack every three active seconds for
60 seconds: 20 opportunities. Both prepared Human states start with their normal
full pools, no selected perks, consumables or XP gains. The physical state uses
a Basic stone axe at 100% condition; the caster uses Ember. Production attack
profiles, resource spending, weapon wear and recovery gating apply. Regeneration
is suspended throughout recovery. These are budgeted hypothetical hits, not
guaranteed hits on a stationary opponent or a completed fight.

For candidate exploration, an in-memory overlay varied only unguarded mana
regeneration between 3, 6 and 8 per second. It did not alter runtime source,
stamina regeneration, attack costs, cooldowns or damage. The final regression
uses the production six-per-second rule directly.

| Configuration             | Attacks funded / 20 | Resource-starved opportunities | First unfunded opportunity |      Potential damage | Ending relevant pool |
| ------------------------- | ------------------: | -----------------------------: | -------------------------: | --------------------: | -------------------: |
| Stone axe, 15 stamina/s   |                  20 |                              0 |                       None | 344 after normal wear |    100 / 100 stamina |
| Ember, baseline 3 mana/s  |                  13 |                              7 |                       18 s |                   260 |      21.96 / 60 mana |
| Ember, candidate 6 mana/s |                  20 |                              0 |                       None |                   400 |      49.14 / 60 mana |
| Ember, candidate 8 mana/s |                  20 |                              0 |                       None |                   400 |         60 / 60 mana |

Six per second supports deliberate casting windows while leaving visible mana
attrition in this workload. Eight returns to a full pool and adds no funded
opportunities here. This supports the smaller adjustment; it does not imply
equal sustained melee and spell damage.

From an empty pool, Ember still requires **2.5 seconds** of unguarded,
non-recovering regeneration to fund its 15-mana cost, followed by its committed
0.6-second recovery. Its ideal empty-pool cycle is therefore approximately
**3.1 seconds**, before aiming or movement. Holding a shield or recovering does
not accelerate that cycle. Tests retain those constraints.

## Ward: two-hit pressure

The pressure comparison starts a prepared, unarmored Human at **30 HP**, 60 mana
and 20 magic XP. The actual Intake controller begins 3.1 tiles from a stationary
player. One run takes the attacks directly; the other casts Ward once at the
start, paying 22 mana and committing to 0.8-second recovery. There is no healing,
second cast, shield block or manual damage scheduling. The controller produces
the two incoming impacts. The runtime test also ticks normal vital regeneration
with the committed recovery gate.

| Observation                           |                     No Ward |               One Ward |
| ------------------------------------- | --------------------------: | ---------------------: |
| Mana immediately after the decision   |                          60 |                     38 |
| First impact, before any lethal clamp |                       18 HP |                10.8 HP |
| HP prevented on the first impact      |                           0 |                 7.2 HP |
| Second impact                         | Lethal from 12 remaining HP |     18 HP, unprotected |
| Outcome after two impacts             |        Dead at about 4.81 s | Alive at 1.2 HP at 6 s |
| Magic practice earned                 |                           0 |                      1 |

Ward changes this wounded-state outcome, while its consumed protection leaves
the next hit fully dangerous. The mana payment and recovery compete with
offensive casting; no cost or mitigation adjustment was justified by this
comparison. Existing tests separately cover expiry, duplicate casts, menus and
hostile-only prevention.

## Acceptance limits

The unit tests establish causal repositioning benefit, consistent long-range
validation, defensive value and resource rules. The browser integration checks
that a real hand input can deliver the long-range spell and display its named
effect. A passing result is not evidence of human reaction time, perceived
fairness, optimal build choice, every equipment tier or economic preparation.
Whole-campaign earned routes and the independent review retain their own
evidence and limitations; these controlled comparisons do not replace them.

## Focused verification

On 2026-09-24, the candidate passed **11 unit tests** in
`tests/unit/spell-tactics.test.ts` and the **one large browser integration test**
in `tests/e2e/spell-tactics.spec.ts`. Typecheck and lint for the new files passed.
The browser case took 4.9 seconds and ran in an independent context during a
stable portion of the separate earned-route test; its wall-clock duration is
not a combat-performance or human-timing measurement. Its assertions confirm a
real Rime input beyond Ember reach caused the accepted hostile hit, paid mana,
earned one magic practice and displayed the active guardian slow.

## Prepared browser pacing comparison

The concluding U008 browser batch reran both prepared Intake builds from
`build-combat.spec.ts`, with matching armor, 120 general XP and 60 combat/magic
XP. Gear and perk choices differ; these fixtures do not represent equal earned
purchase investment. No player-state writes occur after fixture loading.

| Build            | U007 observed active seconds | U008 observed active seconds | U008 minimum HP | U008 minimum resource | U008 input counts                     |
| ---------------- | ---------------------------: | ---------------------------: | --------------: | --------------------- | ------------------------------------- |
| Sword and shield |                         7.85 |                         8.86 |    105.10 / 108 | 47.00 stamina         | 7 physical attacks; 5 guard responses |
| Ember and Rime   |                        39.06 |                        22.81 |       108 / 108 | 0.398 mana            | 11 Ember; 1 Rime                      |

Both U008 cases passed in the full batch's single worker. The caster still
nearly exhausts mana; improved recovery shortens waits rather than removing
resource management. Melee retains faster close-range damage, while the caster
took no observed HP loss in this scripted fight. Small run-to-run differences
in inputs and timing are expected, so exact clear times are observations, not
CI timing thresholds or human performance targets. Neither the prior nor the
current prepared comparison establishes whole-game balance by itself.

The retained JSON files are generated as `prepared-build-observations.json`
inside each test's output directory under `test-results/u008-full/`. Tests and
this evidence summary are versioned; transient browser artifacts remain ignored.
