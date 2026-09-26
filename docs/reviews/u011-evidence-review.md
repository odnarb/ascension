# U011 independent evidence review

## Decision and attribution

| Date       | Origin / role                | Record                                                                                                                                                            |
| ---------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                 | Continue the next critique follow-ups with independent checking.                                                                                                  |
| 2026-09-26 | Independent assistant critic | Inspect the frozen test sources, retained JSON, evidence documents and reported validation. The critic authored no runtime, test driver or measured observations. |

**Evidence-quality score: 9.2/10. F01–F03 are answered within the bounded
measurement scope recorded for U011.** No blocking discrepancy remains between
the checked observations and those conclusions.

This is a score for the quality and completeness of this evidence extension,
not a new game-quality assessment. The [U010 review](u010-review-round-2.md)
remains **9.1/10 overall, exact weighted sum 9.070, and 8.8/10 for map
arrangement**. More passing cases do not increase those ratings. Human play,
wayfinding, satisfying difficulty and finished AAA production remain unproven.

The score reflects independently reconcilable acquisition, milestone and
inheritance records, meaningful persistence assertions, and preservation of
unfavorable results. Its limit is narrow sampling: one execution per selected
route, exact-state assistance, partial loadouts, and deliberately different
preparation choices. It is not a probability of correctness or a balance score.

## Follow-up decisions

| Follow-up                    | Decision                          | Verified result                                                                                                                                           | Remaining limit                                                                                                                                           |
| ---------------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F01: second magic perk       | Measurement closed                | The direct caster enters final Veyr at 56 magic XP, crosses 60 during that encounter and selects Winter Grip only after victory.                          | Zero remaining encounters use the selected tier in this route. Earlier availability and useful timing for actual players are unresolved design questions. |
| F02: earned equipment routes | Bounded extension closed          | Basic leather, Basic iron and an earned Fine iron/Steadfast route complete the campaign and save/reload with their original purchases, quality and perks. | Chest-only loadouts and one alternate perk path do not establish universal affordability, optimal builds or isolated causal effects.                      |
| F03: fully funded estate     | Bounded estate measurement closed | One cottage and three Basic equipment identities receive full preservation through three earned age victories and six reloads.                            | Multiple properties, businesses, full equipment portfolios and other acquisition strategies remain outside this sample.                                   |

Closure means the requested observation or bounded extension is delivered. It
does not mean the wider pacing or economy is settled. F04 correctly remains
active for actual human feedback.

## Earned timing and equipment

The critic inspected both [milestone reports](../magic-milestone-evidence.md)
and their retained fourteen-stage JSON. The caster proceeds 42 magic XP at
departure, 49 after first Veyr and **56 after second Veyr**. Conservation alone
survives the explicit pre-final save/reload and final-entry checks. The recorded
59→60 crossing occurs on attempt one during final Veyr, with observed enemy HP
228→184, at 2.959 wall seconds. This is an observation interval, not an exact
simulation event timestamp.

The remaining-encounter list includes the current final fight. Selection is
still blocked during it. Winter Grip is actually selected at 65 XP after
victory, when that list is empty. The result must not be described as Winter
Grip contributing to final Veyr. The test permits the observed timing instead
of inserting practice or requiring an early threshold. No XP or perk value
was changed to make the result favorable.

All three [equipment reports](../earned-equipment-evidence.md) reconcile:

| Route                 | Earned coin | Equipment / potion spending | Upkeep | Final coin | Final chest                | Final general XP / HP capacity |
| --------------------- | ----------: | --------------------------: | -----: | ---------: | -------------------------- | -----------------------------: |
| Basic leather         |         164 |                     71 / 15 |     20 |         58 | Original UID, Basic, 39.5% |                      489 / 172 |
| Basic iron            |         164 |                    118 / 15 |      7 |         24 | Original UID, Basic, 38.5% |                      489 / 172 |
| Fine iron / Steadfast |         164 |                    118 / 15 |      7 |         24 | Original UID, Fine, 38.5%  |                      532 / 189 |

The Fine route earns its prerequisite: four clubs consume eight timber and
produce 20 crafting XP; two mined ore become one ingot, which improves the
existing cuirass UID and leaves 22 crafting XP. The four clubs remain owned
through return, each at 40% condition. All three routes pay three starter stones
for actual axe repairs and retain their purchased chest and axe identities
after reload.

The Basic pair shares acquisition inputs, opening XP and combat choices.
Their reserve and upkeep differ. The Fine path additionally changes XP, HP
capacity, quality, first combat perk, carried weight and maintenance claims.
Its higher final HP includes Steadfast and extra earned growth; it is not an
armor effect. Steadfast begins after Intake, while Fine quality is already
present before woodland.

The inconvenient comparison remains visible: Basic iron takes more observed
HP loss than leather, 36.44 versus 15.87, under different attack exposures.
This neither overturns the prepared mitigation comparison nor proves leather
superior. The larger leather reserve funds older starter gear first, leaving
the purchased chest unfunded. All three chests lose sixty condition points
to succession plus ordinary impact wear. These are useful observed tradeoffs,
not grounds for an unrequested ordering or numeric change.

## Estate, persistence and governing contracts

The [estate ledger](../earned-estate-evidence.md) records 59 herb collections
and 76 sales. Receipts reconcile as 21×4 + 55×5 = 359 coin. Subtracting the
18-coin axe and adding the 20-coin woodland reward yields **361 coin**.
Each age plan needs and spends thirty coin, with caps **36, 33 and 30**.
The resulting balances are **361→331→301→271**, once at each victory.

The critic compared the retained inventory, equipment, slots, storage,
buildings, next UID counter and life records at every victory, summary reload,
descendant handoff and descendant reload. The holdings and accumulated life
records match exactly after each victory. The cottage retains its identity,
position and 100% condition; the stored original stone and carried shield
also remain at 100%. The used axe goes **88.2→77→66.6→56.2%**. Full funding
therefore preserves prior wear rather than repairing it.

The acquisition effort is material: the savings checkpoint takes 458.831 wall
seconds and earns 618 general XP, reaching normal vitality growth's ceiling
before combat. This supports earned estate feasibility and the reserve
requirement, not a matched combat-difficulty comparison. No sales, purchases
or repairs replenish the estate between its three successions.

The routes respect the existing story and specification sequence: regional
victory precedes age progression; age-ending victories create the three
successions; the full campaigns earn AI access and ascension, exercise the
destroyed-route sequence, retain Veyr's wounds and return permanently. No
runtime game rule, catalog value, world coordinate or save format changed in
this work. The 45×40 map receives additional assisted traversal evidence,
not a new visual or unaided-wayfinding score.

These successful routes have no retries. They do not replace the separate
U010 genuine-defeat recovery evidence or prove new failure-path coverage.

## Validation and review boundaries

The critic independently inspected source and retained artifacts, reconciled
the numeric tables and persistence snapshots, and checked the tracker closure
wording. Browser execution and the commands below were performed by the main
runner and implementation helpers; the critic did not independently rerun them.

- **Six affected game large cases passed:** two full milestone campaigns in
  8.5 minutes, three full equipment campaigns in 26.0 minutes, and one estate
  route in 10.6 minutes. All final artifacts report no page errors or retries.
- The main runner reports **309 unit tests, four existing tracker medium
  tests, eight tracker large checks**, TypeScript, lint and both production
  builds passing. Thirteen tracker units were rerun after fixture separation.
  This is not a new full game-browser-suite result.
- The initial Vite/Phaser startup failure occurred before character creation.
  Separate game/tracker dependency caches resolved it. The first estate attempt
  stopped before construction because its test counted 76 sales but omitted
  the axe purchase from the game's 77 trades. Its coin checks already passed.
  The failed artifact is retained; the corrected successful route started fresh.
- Earned game mutations use ordinary controls. Evaluation reads state,
  collision, camera and telegraph information. The code does not inject saves,
  wealth, XP, positions, damage or victories. Refuge active time remains null;
  wall times include automation overhead. The [test-size policy](../testing.md)
  remains unchanged, with no new external-service integration.

The prepared tracker fixture is explicitly historical test input. The live
catalog closes measured F01–F03, retains F04, and continues to select U010's
game score. U011 must be linked as this separate evidence review.

The next useful questions concern actual players: whether the second magic
tier arrives in time to matter, whether repeated economic preparation is
enjoyable, and whether the upkeep preview makes reserve needs and payment
order understandable. Repeated controlled build comparisons and broader
loadouts could extend the evidence later; none is silently claimed here.
