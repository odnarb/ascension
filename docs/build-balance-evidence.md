# U010 equipment, practice and final-encounter evidence

## Scope and origin

| Date       | Origin                                             | Work                                                                                                                                     | Decision reference                |
| ---------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| 2026-09-26 | User request                                       | Fix the current critique and reassess mechanics, story and the expanded map.                                                             | [U010](critique-continuation.md)  |
| 2026-09-26 | Assistant measurement recommendation               | Compare equipment, Ward and actual Veyr-controller outcomes with matched preparation before changing catalog values or encounter health. | CC003–CC004                       |
| 2026-09-26 | Assistant implementation recommendation under U010 | Keep magic practice on successful hits/prevention, but remove their additional general XP. Keep normal victory rewards.                  | CC005                             |
| 2026-12-12 | Assistant measurement                              | Re-measured the responsive Veyr runs after hero movement changed to one ground speed in every direction.                                 | [Hero brief](character-design.md) |

These are **unit-sized, prepared local comparisons**, implemented in
`tests/unit/build-balance.test.ts`. They call the production equipment,
attack/resource, damage reducer and encounter-controller functions without a
browser or network. They are not earned purchases, optimal builds or human
playtests. The [earned campaign](earned-campaign-evidence.md),
[U008 tactical measurements](combat-balance-measurements.md) and
[human test protocol](mechanics-playtest.md) retain their separate scopes.

Every comparison uses a Human with 120 general XP, 60 combat and magic XP,
20 crafting XP, no selected perks, Intelligence and ascension. Starting pools
are full: **148 HP, 94 mana and 104 stamina**. A shield is not active. No
potions, healing, respec, time acceleration or extra XP grants occur during a
comparison. Equipment starts Basic/100% unless a table specifies Fine.
Numbers below are observations, not new catalog decisions.

## Armor investment and Ward

The actual final-Veyr controller starts at `(15,13)`, with a stationary player
at `(15,16.1)`. Run four impacts at the existing 32 raw damage, through the
production armor and wear reducer. No player attacks occur, so Veyr does not
enrage. All samples receive the same four impacts over **10.62 active seconds**.
Ward samples cast once at the start, paying 22 mana and committing to the
normal 0.8-second recovery. Normal gated mana regeneration continues.

| Body armor    |         Basic set purchase | Starting armor | HP lost, four impacts | HP saved by one Ward | Body condition afterward |
| ------------- | -------------------------: | -------------: | --------------------: | -------------------: | ------------------------ |
| None          |                     0 coin |              0 |                128.00 |                12.80 | Not applicable           |
| Leather Basic |                   171 coin |             27 |                 83.12 |                 8.31 | All five pieces 98%      |
| Leather Fine  | 171 coin plus improvements |             33 |                 77.11 |                 7.71 | All five pieces 98%      |
| Iron Basic    |                   385 coin |             79 |                 49.61 |                 4.96 | All five pieces 98%      |
| Iron Fine     | 385 coin plus improvements |             95 |                 44.29 |                 4.41 | All five pieces 98%      |

Purchase quotes use Toren's production Basic prices without trade perks. Fine
is not sold directly: improving each of the five pieces requires 20 crafting
XP and one maintenance material, so these sets additionally use five leather
sheets or five iron ingots. Those materials are not represented as free coin
equivalents. The [catalog and maintenance contract](items-and-equipment.md)
remain unchanged.

Relative to no body armor, Basic leather prevents about **35%** of this damage;
Basic iron prevents about **61%**. Iron costs more and increases carried weight.
Fine provides a smaller further benefit, with rounding and condition affecting
the exact result. No set is required to unlock the encounter: armor buys room
for mistakes rather than a progression key.

The paid Ward only mitigates the first impact; the next three are unchanged.
Its absolute HP savings decrease after stronger armor, while the 40% reduction
of the already-mitigated first strike remains constant. Repeating Ward would
require further mana payments and recovery commitments competing with offense;
this comparison does not establish an optimal repeated-Ward strategy. Existing
tests cover expiry, no stacking and successful hostile prevention. CC005 gives
this prevention one magic practice and no general XP.

Each damaged body piece costs one proper material to repair, so a full repair
of these sets consumes five sheets or five ingots, preserving item UIDs and
quality. The tests perform those repairs through the reducer. A separate
condition comparison confirms 50% iron protects less than repaired iron and
broken iron protects no more than an unarmored body; broken pieces remain
equipped and repairable.

## Weapon investment and resource budget

Offer one attack opportunity each second, starting at time zero, with actual
attack profiles, resource spending, recovery-gated regeneration, weapon wear
and encounter damage/rewards. These are guaranteed in-range, aimed hits against
360 HP, with no incoming attacks. This isolates an **unopposed cadence budget**:
the seconds are neither observed player clear times nor optimal damage rates.

| Attack            | First-hit damage | Successful hits | Seconds at this cadence | Unfunded opportunities | Resource spent / remaining | Weapon condition |
| ----------------- | ---------------: | --------------: | ----------------------: | ---------------------: | -------------------------- | ---------------: |
| Rough stone Basic |               38 |              10 |                       9 |                      0 | 100 / 71.50 stamina        |            92.0% |
| Stone axe Basic   |               46 |               8 |                       7 |                      0 | 128 / 18.00 stamina        |            93.6% |
| Stone axe Fine    |               50 |               8 |                       7 |                      0 | 128 / 18.00 stamina        |            93.6% |
| Iron sword Basic  |               58 |               7 |                       6 |                      0 | 84 / 69.50 stamina         |            94.4% |
| Iron sword Fine   |               64 |               6 |                       5 |                      0 | 72 / 73.25 stamina         |            95.2% |
| Ember             |               44 |               9 |                      12 |                      4 | 135 / 2.20 mana            |   No weapon wear |

The starting rough stone is free. Toren quotes 18 coin for a Basic stone axe
and 79 coin for a Basic iron sword. A Fine upgrade uses one stone or iron
ingot and the same 20 crafting-XP threshold. The sword has a different stamina
cost and recovery from an axe; this table compares actual available purchases,
not a claim that material alone causes every difference.

Fine stone improves damage but does **not** cross a kill breakpoint here. That
counterexample remains in the regression: quality is not promised to remove a
hit from every target. Iron and Fine iron do reduce hits in this sample, and
the sword leaves more stamina. Repairing either used weapon consumes one
appropriate material and restores the same UID to 100%, retaining its quality.

## General XP and practice

Before CC005, nine Ember hits granted nine magic practice and 18 additional
Human general XP, followed by the same 23 general XP that the melee build earned
from victory. The two prepared builds thus gained **41 versus 23 general XP**,
and ended with maximum HP **150 versus 148**. The caster was not healed when its
maximum grew. More casts against the same hostile health could magnify this
capacity advantage independently of completing more encounters.

After CC005, both builds gain **23 general XP and 20 combat practice** from
the same victory. Ember retains its **nine magic practice** and both maximums
remain **148 HP**. Spell unlocks, practice thresholds, Human rounding on normal
general rewards, capped XP, existing saved XP and other productive-action
rewards are unchanged. This avoids adding an extra general-level incentive to
split damage across more spell hits; it does not force equal damage, costs,
spell practice or clear times.

## Final Veyr: stationary versus responsive play

The second simulation couples actual incoming and outgoing damage rather than
assuming landed hits. At 0.01-second steps it applies the scene's recovery and
regeneration order, actual weapon reach and condition, resource payments for
misses, controller motion, enrage, locked telegraphs and damage reduction.
Both strategies have perfect aim, full starting pools, no body armor, no guard,
no jumping and no consumables. The same prepared build and position are used
within each pair.

The stationary strategy holds its attack continuously and never moves. The
responsive strategy chooses among eight normal WASD directions (or stopping),
at the existing ascended movement speed and carry factor. Since December 12,
2026 that speed is the same ground distance in every direction, so moving up or
down the screen covers half the tiles it used to; the table was re-measured
then. It avoids the
advertised attack geometry and seeks its weapon's range, and only attacks when
in range. Its exact-state observation has no human reaction delay. Both start
distances are recorded: **0.9 tiles**, within every tested weapon's reach, and
**3.1 tiles**, within Ember reach but outside the melee profiles.

| Starting distance | Build       | Stationary outcome / seconds / HP | Responsive outcome / seconds / HP | Incoming impacts, stationary → responsive | Warnings before responsive win |
| ----------------- | ----------- | --------------------------------- | --------------------------------- | ----------------------------------------- | ------------------------------ |
| 0.9               | Rough stone | Defeat / 13.69 / 0                | Victory / 5.34 / 84               | 5 → 2                                     | Line, blast                    |
| 0.9               | Stone axe   | Defeat / 13.69 / 0                | Victory / 5.75 / 116              | 5 → 1                                     | Line, blast                    |
| 0.9               | Ember       | Defeat / 13.69 / 0                | Victory / 11.57 / 52              | 5 → 3                                     | Line, blast, blast, line       |
| 3.1               | Rough stone | Defeat / 14.27 / 0                | Victory / 6.84 / 116              | 5 → 1                                     | Line, blast, blast             |
| 3.1               | Stone axe   | Defeat / 14.27 / 0                | Victory / 6.35 / 116              | 5 → 1                                     | Line, blast, blast             |
| 3.1               | Ember       | Victory / 11.57 / 20              | Victory / 11.57 / 52              | 4 → 3                                     | Line, blast, blast, line       |

Under the earlier movement rule the responsive runs took one fewer hit with
Ember from both starts and with rough stone from the close start (84 HP rather
than 52, and 116 rather than 84), and one more with the stone axe from the close
start.

The last row is a meaningful limitation: perfectly aimed stationary Ember at
this spacing can trade most of its health for a win, ending at about **0.04 mana**.
The same strategy loses from the close start because Veyr's charge takes him
outside spell range and paid casts miss. The report does not conceal the
successful stationary counterexample or treat every defensive mistake as a
required death.

Responsive axe attacks still nearly exhaust stamina: they end at about 0.15
from the close start and 0 from the farther start. Responsive rough stone ends
at about 17.80 and 5.35. Both responsive Ember runs end at about 0.04 mana. Response improves
survival, while ordinary resource commitment remains relevant.

Separately, a non-enraged stationary exposure lasting five seconds already
contains line and blast warnings and two impacts; nine seconds contains three
warnings and three impacts. Thus the previously observed short automated
Veyr clears do not establish an absence of attack-family opportunities. Fast
exact-state movement and ascended bonuses contribute to those outcomes.

## Interpretation and verification

These comparisons support retaining catalog statistics and the current Veyr
HP/damage while validating that equipment investment and defensive responses
matter. They do not establish that current health, warning durations or
ascension speed feel satisfying to a person, that the cheapest strategy is
optimal, or that the whole equipment economy is balanced. Complete earned
equipment purchases, varied builds and human pacing remain separate evidence.
No AAA-quality or human-difficulty score is inferred from these tests.

Run the normal regression with `npm run test:unit -- tests/unit/build-balance.test.ts`.
It contains **18 tests**. For the reproducible numeric report in PowerShell, set
`$env:ASCENSION_BALANCE_REPORT='1'` before that command; this adds one reporting
case and prints the armor, offense and controller-fight measurements. Clear the
environment variable afterward. No extra source edits or saved-player changes
are required. Exact timing observations are not CI timing targets; assertions
check survival, mitigation, resource/condition effects, repair integrity and the
retained stationary-caster counterexample.
