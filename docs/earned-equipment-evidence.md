# U011 earned equipment and build-path evidence

| Date       | Origin                                          | Scope                                                                                                                                             |
| ---------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                                    | Continue the next non-human mechanics critique work with independent checking.                                                                    |
| 2026-09-26 | Assistant measurement recommendation under U011 | Extend prepared equipment comparisons to fresh whole campaigns with earned purchases, retained identities, maintenance and alternate preparation. |

This bounded large-test sample uses `tests/e2e/earned-equipment.spec.ts`.
The Basic pair chooses a leather chest or iron cuirass after the same earned
herb-sale budget. A third route adds earned Fine quality and Steadfast to the
iron path. These are partial body loadouts, not complete armor sets or an
optimal-build search. No catalog, reward, encounter or perk values are tuned.

Every route starts through ordinary Human creation with zero general XP and
zero coin. It uses real keyboard/mouse controls to gather, trade, select
perks, equip, maintain, fight, inherit and return. The shared driver observes
exact state, collision and telegraph geometry to choose precise responses.
It never injects possessions, XP, positions or victories, accelerates the
clock, or resets a save into a richer fixture. This establishes assisted
feasibility; it is not a human playtest or a human difficulty measurement.

## Chosen preparation policy

All three routes gather 108 herbs in 36 ordinary harvests, allowing real
cooldowns to expire, then sell 36 three-herb bundles at four coin each.
The earned funding budget is 144 coin. Each purchases a Basic stone axe for
18 coin and one healing potion for 15 coin. No trade or gathering perk
changes those receipts. The original rough stone and woven shield remain
owned, and the shield remains active.

| Path                  | Chest purchase | Equipment purchase total | Coin after equipment and potion | Combat choices                 |
| --------------------- | -------------: | -----------------------: | ------------------------------: | ------------------------------ |
| Basic leather         |             53 |                       71 |                              58 | Measured Strikes, then Duelist |
| Basic iron            |            100 |                      118 |                              11 | Measured Strikes, then Duelist |
| Fine iron / Steadfast |            100 |                      118 |                              11 | Steadfast, then Duelist        |

The Fine path additionally gathers nine timber and three iron ore. Four
wooden clubs consume eight timber and earn five crafting XP each. Smelting
two ore makes one ingot and grants no crafting practice. At the workbench,
that ingot improves the purchased cuirass's existing UID from Basic to Fine
at the earned 20-XP threshold, leaving 22 crafting XP. The four clubs, one
timber and one ore remain owned. Their weight, preservation claims and the
extra practice/time are part of this route's cost. Timber gathering also
wears the equipped axe.

All routes rest before the woodland and again after that victory. They
repair the axe after each of the three age transitions, using the three
ordinary starter stones, and never repair the chest. The woodland reward
is retained for normal preservation. The game discloses each plan before
its age encounter and charges it once on victory; all plans and spending
are retained in the report. No extra healing or potion purchase is supplied
to rescue a route. The driver may use its earned healing potion or an
ordinary checkpoint retry, both recorded.

## Retained observations

**All three large cases passed on 2026-09-26**, serially in Chromium at
1440×900, in a 26.0-minute batch. Each earned the woodland, all three age
guardians, AI breakthrough and all three Veyr victories, then returned
permanently and passed save/reload checks. Each followed the 1→4→7→10
generation sequence and destroyed the escape route before advancing,
retaining three life records and three persistent wounds. No route needed
a retry, used its healing potion, or recorded a page error. No driver
correction was needed during this batch.

| Recorded measure                                 |   Basic leather |      Basic iron | Fine iron / Steadfast |
| ------------------------------------------------ | --------------: | --------------: | --------------------: |
| Creation through 144-coin funding, wall seconds  |          275.76 |          274.28 |                273.13 |
| Creation through pre-woodland rest, wall seconds |          277.90 |          276.39 |                316.94 |
| Complete campaign and reload, wall seconds       |          506.03 |          503.86 |                544.66 |
| General XP before woodland                       |             328 |             328 |                   371 |
| HP capacity before woodland                      |             120 |             120 |                   124 |
| Total armor before woodland, including shield    |              14 |              29 |                    34 |
| Carried weight before woodland                   |         18.5 lb |         23.5 lb |               37.5 lb |
| Final general / crafting XP                      |         489 / 6 |         489 / 6 |              532 / 28 |
| Final HP / mana / stamina capacities             | 172 / 106 / 126 | 172 / 106 / 126 |       189 / 107 / 127 |
| Seven-fight wall seconds                         |           78.27 |           75.92 |                 78.26 |
| Physical attack inputs                           |              69 |              71 |                    71 |
| Observed HP loss across fights                   |           15.87 |           36.44 |                 35.71 |
| Lowest observed fight HP / stamina               |   108.13 / 2.25 |    97.68 / 1.00 |         101.00 / 1.50 |

The repeated harvesting and sales already provide **324 general XP** before
buying equipment; the two purchases bring the Basic pair to 328. This is a
substantial preparation difference from the earlier lean campaign, not free
starting power. The Fine path adds 43 general XP through its extra gathering,
crafting and improvement. Final HP capacities include **40 from ascension**;
the Fine path also includes **15 from Steadfast**. Do not attribute the full
opening-to-final capacity change to level growth or equipment.

All first combat perks were selected at **32 combat XP**, after Intake and
before Grid. Duelist was selected at **72 combat XP**, after Relay and before
the pursuit. The selection checks verify that choosing a perk did not heal
the player. Thus Fine quality served all seven fights, while Steadfast served
the five fights beginning with Grid. Steadfast raises HP capacity while
forgoing Measured Strikes' two-point physical stamina-cost reduction; this
sample does not isolate that exchange from the extra preparation or quality.

| Encounter: observed HP loss             | Basic leather | Basic iron | Fine iron / Steadfast |
| --------------------------------------- | ------------: | ---------: | --------------------: |
| Woodland                                |             0 |      10.13 |                     0 |
| Intake                                  |             0 |          0 |                 10.71 |
| Grid                                    |         15.87 |      26.32 |                 25.00 |
| Relay and each of the three Veyr fights |             0 |          0 |                     0 |

Iron took more observed damage than leather in these independent runs,
despite its stronger armor. The driver encountered different attack
exposures and input timings. This retained counterexample prevents treating
route HP loss or clear time as a controlled armor ranking. Observed HP loss
sums visible health decreases between driver observations; it is not a
human error rate or a universal incoming-damage budget.

## Paid preservation and persistent equipment

| Final accounting                        | Basic leather |    Basic iron | Fine iron / Steadfast |
| --------------------------------------- | ------------: | ------------: | --------------------: |
| Earned coin: sales + woodland           |      144 + 20 |      144 + 20 |              144 + 20 |
| Equipment / potion purchase spending    |       71 / 15 |      118 / 15 |              118 / 15 |
| Upkeep: Intake + Grid + Relay           |     7 + 7 + 6 |     3 + 2 + 2 |             3 + 2 + 2 |
| Final coin                              |            58 |            24 |                    24 |
| Chest condition / quality               | 39.5% / Basic | 38.5% / Basic |          38.5% / Fine |
| Purchased axe condition / quality       | 83.2% / Basic | 83.2% / Basic |         82.4% / Basic |
| Original rough stone / shield condition | 100% / 46.66% |  63.34% / 40% |          63.34% / 40% |
| Final total armor / carried weight      |   9 / 24.5 lb |  19 / 29.5 lb |          22 / 43.5 lb |

The purchased axe retains **`equipment-3`**, and the purchased chest retains
**`equipment-4`**, through every inheritance and the final saved-world reload.
All three axe repairs restore the same UID to 100%, consume one starter stone
each and retain Basic quality; later combat produces the final wear above.
Fine remains on the original iron chest after return/reload. Its four crafted
clubs retain **`equipment-5` through `equipment-8`**, each at 40% condition.
Each purchased healing potion remains owned, and all starter stones have
been used.
The Basic pair retains the woodland's four timber and two iron ore; the Fine
path retains five timber and three ore including its preparation leftovers.

The larger leather reserve does **not** fund the newly purchased armor in this
sample. The existing stable-ID upkeep order pays the original rough stone
first: six coin at each leather transition, then one coin toward the shield
in each of the first two transitions. It pays zero toward the purchased axe
and chest. The iron routes' 3 + 2 + 2 coin goes entirely to the original rough
stone. Their shield, purchased gear and the Fine route's later clubs receive
no payment. This is the disclosed ordering's observed tradeoff, not a new
ordering defect inferred from the experiment.

Every chest therefore loses **60 condition points to succession**. Ordinary
combat adds 0.5 points of wear for leather and 1.5 for each iron chest. The
leather chest's extra wear occurs in Grid; the Basic iron chest wears in the
woodland and Grid, and the Fine chest in Intake and Grid. Higher purchase
price and quality do not remove maintenance or succession costs.

The reports retain snapshots at creation, acquisition, every encounter's
entry/victory, succession, repairs, ascension and permanent return/reload.
They include general/skill XP, perks, vitals/capacities, inventory, equipment
UID/quality/condition, armor, carried weight, purchase/maintenance inputs,
preservation plans and paid summaries. Fight reports retain inputs,
observed HP loss, minima, potion uses and retries. Stage reports are written
as the route proceeds; failed tests also retain their partial report.

The retained raw reports are `earned-leather-equipment-metrics.json`,
`earned-iron-equipment-metrics.json` and
`earned-iron-fine-steadfast-equipment-metrics.json`, within their individual
case directories under `test-results/u011-equipment/`. Their transaction
ledgers distinguish 36 bundle sales from the game's 38 total trades, recorded
as `final.tradeTransactions`, which also count the two equipment purchases.

## Interpretation limits and reproduction

The Basic pair shares funding effort and combat choices, but its reserves
and preservation spending differ. Its fights are independent observations,
not matched incoming attacks. The Fine route also changes preparation XP,
quality, first combat perk, axe wear and carried possessions together.
No outcome difference isolates the causal effect of armor, quality or a perk.
The [prepared controller comparisons](build-balance-evidence.md) own that
more controlled evidence.

Complete sets, wealthy fully funded estates, repeated runs, non-Human races,
other weapon paths and optimal acquisition remain unmeasured here. A
scripted repeated-harvest budget does not establish that a person will find
that preparation enjoyable or choose it naturally. Wall times include
observation, movement and menus. The world clock freezes in refuges, so
their zero clock delta is not zero-duration combat or an active fight timer.

Run the three large cases serially with a locally running game:

```text
npm run test:large -- tests/e2e/earned-equipment.spec.ts --output test-results/u011-equipment --workers=1
```

The run uses loopback only. JSON and failure traces/screenshots stay in the
ignored output directory. Assertions verify earned funding/material costs,
disclosed upkeep, identity/quality persistence, complete victories and
permanent return; they do not impose a numerical clear-time target.
TypeScript, focused ESLint and formatting checks also passed for this work.
These are three affected large cases, not a new full-suite browser result.
