# U008 mechanics balance review

## Scope and attribution

| Date       | Origin / role                | Record                                                                                                                                      |
| ---------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-24 | User request                 | Confirm the code is committed, continue implementation, and use a critique helper.                                                          |
| 2026-09-24 | Independent assistant critic | Examine the remaining U007 balance and validation gaps, using the existing weighted rubric. This reviewer does not implement the candidate. |

The baseline is committed U007 implementation `e0e1d35`, assessed at
**8.4/10** overall and **8.8/10** for the map in the
[previous independent review](mechanics-continuation-review.md). This is a
separate U008 continuation, not a sixth round of U006. The five historical
scores and their [stable rubric](mechanics-quality-round-1.md#stable-rubric)
remain unchanged. The requested 9.5 target cannot be established simply by
adding automated tests or choosing more favorable tuning.

**Final U008 score: 8.7/10 overall; map arrangement: 8.8/10.** The weighted
sum is **8.740**, below the requested 9.5 target. This review assesses the
validated runtime checkpoint `ccfb36a` with the final test-driver corrections
and evidence below. B01–B05 are resolved within their stated acceptance scope;
human evidence, late mastery timing, and broader progression/economy balance
remain open. This is not a claim of finished AAA-title mechanics.

The governing [story](../story-and-progression.md),
[equipment rules](../items-and-equipment.md), and
[mastery contract](../mastery-and-builds.md) remain authoritative. The map stays
45×40. Major artwork, animation, side quests, and new characters are outside
this continuation.

## Initial assessment

The following findings retain the initial source/specification assessment of
the committed baseline. They are recommendations and evidence requirements,
not new user-approved numerical decisions. Their reassessment is recorded below;
the original descriptions are not claims that resolved defects remain.

| ID       | Finding                                                                                                                                                                                                                                                                                                                                                                                               | Recommended remedy and acceptance evidence                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| U008-B01 | Caster sustain is markedly slower than physical sustain. Ember costs 15 mana, suspends regeneration during its 0.6-second recovery, and restores mana at 3/second. From an exhausted pool, its ideal sustained cycle is approximately 5.6 seconds before movement or aiming. The preceding prepared Intake comparison took about 39 seconds for Ember/Rime versus 8 seconds for sword/shield.         | Establish comparable preparation and resource conditions, measure active encounter time and waiting, and consider a modest documented mana-sustain adjustment. Preserve racial pools, catalog damage, recovery commitments, and the guard tradeoff. Equivalent speed is not automatically the right goal; range and preparation have value.                                                                                                                                        |
| U008-B02 | Rime's 3.2-tile range is no greater than campaign engage radii of 3.2–4.8 tiles. Successful approach casts therefore tend to arrive after warning has armed. Its three-second movement-only slow can expire during unaffected warning, charge, and recovery phases.                                                                                                                                   | Demonstrate additional retreat or repositioning time in a controlled comparison. A reach beyond engage range is one bounded remedy; retain warning, charge, and recovery timing. Verify impact through both scene and reducer, not merely an effect timer. Campaign range validation currently duplicates the 3.2 constant in `journey.ts`, unlike the shared home rule.                                                                                                           |
| U008-B03 | Ward's prevention contract is implemented, but isolated activation does not establish useful defensive value under pressure. Its 22 mana also competes with offensive casting.                                                                                                                                                                                                                        | Compare the same incoming threat with and without a timed Ward. Record HP saved, mana, recovery commitment, and subsequent vulnerability. Include expiry, repeated casts, actual hostile impact, and no free practice. Retain meaningful costs unless observations justify tuning.                                                                                                                                                                                                 |
| U008-B04 | `awardMagicHit()` and general `earn()` increment XP without the 1e9 upper bound enforced by save parsing. Ward's practice path already clamps those counters. An independently executed local probe parsed a valid Human state at 1e9 general and magic XP, accepted one nonlethal boar hit, then produced 1000000002 general XP and 1000000001 magic XP. Parsing that result rejected it as damaged. | Apply consistent saturation without changing ordinary rewards. Verify original-state immutability, successful damage/reward, and round-trip save acceptance. The probe used local functions, no network, no saved-state writes, and no source changes.                                                                                                                                                                                                                             |
| U008-B05 | U007 verifies earned opening crafting and purchasing, plus a prepared complete campaign. It does not establish full earned melee/caster progression, upkeep, and defeat recovery.                                                                                                                                                                                                                     | Complete at least two fresh Human routes through permanent return using ordinary input. Record preparation, purchases, consumables, HP/resource pressure, each preservation transition, and whether retries occur. Keep prepared tactical and racial comparisons separate. A successful no-defeat route is not evidence of defeat recovery. The current Human-only creation interface is documented scope; this review does not request unapproved additional character selection. |
| U008-B06 | Automated players observe exact geometry and state. They do not establish unassisted comprehension, difficulty, discovery of perks or spells, or first-time navigation.                                                                                                                                                                                                                               | Retain this as an explicit human-playtesting limitation. Do not fabricate participants, difficulty targets, completion times, or usability findings.                                                                                                                                                                                                                                                                                                                               |
| U008-B07 | A direct caster route may reach its 60-XP magic tier only during the finite pursuit. The implemented home-only selection rule then prevents using that newly earned choice until the permanent return, whereas Combat 60 may become available before departure. Final route measurements must establish the actual threshold timing.                                                                  | Treat this as a build-pacing question, not a violation of the current settlement-selection contract. Record XP and chosen perks at departure and return. Do not force extra practice merely to conceal the limitation. A separately documented future option is first-time selection in cleared, encounter-free refuges while retaining legacy-stone respec; that is a recommendation, not current behavior or user approval.                                                      |

The balance recommendations concern the existing mechanics. They do not require
new story gates, alterations to approved item numbers, another map expansion,
or inferred approval of a different progression system.

## Candidate source reassessment

The frozen U008 runtime replaces duplicated offensive-spell range validation
with `src/spells.ts`, consumed by profiles, home hits, campaign hits, and menu
statistics. Rime now reaches 5.5 tiles, while the six campaign warning,
charge, recovery, and collision contracts remain intact. Unguarded,
non-recovering mana regeneration rises to 6/second; costs, base spell damage,
racial pools, and stamina regeneration retain their existing values. The magic
menu describes mana recovery and advises using Rime before enemy commitment.
These changes are identified as provisional assistant tuning in
[the decision record](../combat-balance.md), not additional user-approved
numbers.

Perk selection still follows the documented home/settlement rule. The one-way
pursuit intentionally cannot reopen destroyed return routes, so a late mastery
threshold can remain eligible but unavailable for selection until permanent
return. This does not prevent completing the campaign. Its effect on when a
caster can enjoy the second-tier choice is retained as B07 instead of being
misclassified as save corruption, a story defect, or an already-approved design
change.

B04 is **resolved for the XP/save boundary** by the shared `awardPractice()`
helper. It saturates skill and general XP at the existing one-billion save
limit and retains Human rounding below that limit. Ordinary practice, hostile
magic, Ward prevention, boss victories, and building practice use it. Equipment
transactions remain usable at capped XP while retaining their separate count
guards. The adjacent ordinary-reward greatness counter is also saturated.

The critic independently ran **101/101 unit tests across seven files** on this
candidate: experience boundaries, player combat, encounter combat, mastery
integration, equipment trading, mastery saves, and spell tactics. The new regression parses
the rewarded capped character successfully and covers ordinary practice,
offensive hits, Ward, purchasing/resale, and age victory/continuation. The
review found no new blocking valid-player defect in these changes.

The critic also inspected the
[controlled measurement procedure](../combat-balance-measurements.md).
Its tests demonstrate 1.47–1.48 seconds of added initiation/repositioning time
across the six campaign controllers, one paid Ward's 7.2-HP prevention against
an 18-damage strike, and supported deliberate attack opportunities with the
selected mana rule. They retain the late-Rime limitation and ward consumption
on the first hit. These are prepared local comparisons, not earned campaign
or human-playtesting results. The before/candidate measurements were supplied
by the measurement helper; the critic independently executed the eleven
final-rule tactical regressions.

## Earned-route reassessment

The critic inspected the new ordinary-input driver and both retained
`earned-*-campaign-metrics.json` artifacts from `test-results/u008-full` and
the final `test-results/u008-boundary-final` rerun, then checked the selected
final values against the [earned campaign report](../earned-campaign-evidence.md).
Both fresh Human routes completed all thirteen stages and seven fights through
permanent return and saved-world reload. The driver changes the world through
keyboard, mouse, and menus; exact state and geometry guide its choices. These
results were executed by the main runner/helper, not by a human participant or
a separate critic browser run.

| Finding                 | Candidate result                                                                                                                                                                                                                                                             | Remaining limit                                                                                                                                                                                   |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B01 — caster sustain    | Resolved for the bounded viability target. The caster completes the whole earned campaign. Its age fights take about 20–24 wall seconds versus melee's 13–19; the prepared Intake caster comparison falls from about 39 to 23 active seconds with continuing mana depletion. | Neither setup establishes equal investment, optimal builds, or human pacing. Prepared sword/shield remains faster at about 9 active seconds.                                                      |
| B02 — Rime control      | Resolved for initiation utility. Paid long-range hits and controlled retreat comparisons establish additional space/time; the separate mouse-input integration passes.                                                                                                       | One Rime use in the earned route is not evidence of frequent player adoption or optimal spell balance. Late casts intentionally cannot interrupt committed attacks.                               |
| B03 — Ward value        | Resolved for causal defensive value. A paid Ward prevents 7.2 HP of a real controller's 18-damage impact and changes a two-hit wounded-state outcome. Its second impact remains unprotected.                                                                                 | The earned caster route does not use Ward; actual player preference and pressure across other builds remain unmeasured.                                                                           |
| B04 — capped XP save    | Resolved. Shared saturation preserves normal rewards and saved-state acceptance at the persisted limit.                                                                                                                                                                      | This is evidence for the tested XP boundary, not a declaration that every numerical or inventory boundary is exhausted.                                                                           |
| B05 — earned campaign   | Resolved for two fresh Human combat routes and unfunded upkeep. All three preservation plans, equipment UIDs, repairs, age transitions, pursuit gates, and permanent return are exercised.                                                                                   | Both routes have zero retries and a zero-coin preservation cap. They do not establish earned defeat recovery, funded priorities, property estates, other races, or advanced-equipment incentives. |
| B06 — human evidence    | Open. A clearly labeled [human playtest protocol](../mechanics-playtest.md) now exists.                                                                                                                                                                                      | A protocol is not a completed session; no human result is supplied.                                                                                                                               |
| B07 — second magic tier | Confirmed pacing limitation, consistent with the current contract. The caster has 42 magic XP before pursuit, 49 after the first Veyr fight, and 65 on return; only Conservation is selected.                                                                                | Its 60-XP choice cannot help during this direct pursuit. Extra practice before departure is possible, but this test deliberately does not add grinding to conceal that timing.                    |

Both routes earn 40 coin and retain seven. With `floor(7 × 0.1) = 0`, each
age transition spends no preservation coin but removes twenty condition points
per piece. Melee pays three stones and three repair trips to maintain its
purchased Basic stone axe; caster avoids those trips and spends one mana
potion. These are real preparation differences, not free upkeep or missing
condition loss. Neither route buys body armor, iron gear, or quality upgrades;
there is consequently no evidence here that those investments are unrewarding,
necessary, or balanced.

Two additional limitations affect the overall quality assessment. First, the
caster finishes with 327 general XP versus melee's 208: both earn common combat
victory practice, while damaging spells additionally earn magic/general XP.
This follows the documented rules, but the resulting vital-growth difference
means these earned builds are not matched-level benchmarks. Second, both
starter-budget builds clear individual Veyr fights in roughly five to nine wall
seconds with no observed HP loss. Ascension's existing damage/vital bonuses and
refuge refills are coherent with the story; an exact-geometry driver is also
unusually evasive. The result raises a final-encounter pressure and equipment
incentive question, rather than proving the climax is satisfying or justifying
an automatic enemy-health increase. Refuge active time is unavailable because
its clock is frozen, and is correctly recorded as null rather than zero.

## Final validation

The critic's **101 unit tests pass**. The main runner reports **253 unit tests
across twenty files passing**, plus TypeScript checking, full ESLint, and the
production build on the frozen runtime. Typecheck and lint also pass after the
test-helper correction. Documentation checking covers 113 Markdown files and
929 local links/anchors; the 72-document backlog check passes with nine epics
and 62 tickets. These complete checks were supplied by the main runner;
the critic independently executed the 101-test subset described above.

The concluding full browser batch finished with **84 passed and one failed in
24.5 minutes**. The older fresh-purchase driver stalled outside the woodland
arena while repeatedly attempting casts; the runtime correctly rejected those
out-of-arena hits. After correcting that driver, **all five affected cases
passed in 12.4 minutes**: the new exact-boundary regression, both earned whole
campaigns, fresh crafting, and fresh purchasing. The boundary case took 3.5
seconds; the corrected fresh-purchase route took 1.9 minutes. The new boundary
case increases the suite from 85 to 86 distinct cases across nineteen files.
**All 86 distinct large cases are verified across the full and affected runs**,
not in an uninterrupted 86/86 batch. The original failure is retained here.
Test sizes follow the repository's [unit, medium, and large definitions](../testing.md).
These mechanics introduce no remote service or separate medium-suite need.

The critic inspected the test-only correction independently. The prepared
boundary fixture starts at `(14.12146, 30.00978)`, outside the arena's maximum
X of 13.9 but approximately 2.713 tiles from the boss's home. That falls within
the old driver's stop band around its desired 2.5-tile casting distance; idle
motion contributes no danger shape. Thus it reproduces the parked condition,
rather than merely testing an arbitrary outside start. Both corrected helpers
require a valid position before parking or attacking and use ordinary movement
inputs to re-enter, with collision samples along the proposed step. The focused
case checks entry, survival, two actual Ember hits, exact practice, and one
victory/reward. No runtime bounds, state writes, grants, or completion assertions
were relaxed. The focused reproduction and affected-route rerun now pass with
the same frozen game runtime. Both complete earned campaigns were rerun after
their analogous driver guard was corrected, and the final evidence report
retains the resulting observations rather than silently reusing older figures.

## Final stable-rubric assessment

**Final assessment: 8.7/10 overall; map
8.8/10.** The unchanged weights produce an exact sum of **8.740**. This is a
more thoroughly measured mechanics POC; it remains below the requested 9.5
quality target. Passing regression closes the implementation's tested acceptance
scope, not the remaining human and broader balance questions.

| Dimension                                   |   Weight | Final / 10 | Evidence and remaining limit                                                                                                                                                                                     |
| ------------------------------------------- | -------: | ---------: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fighting and encounter design               |      25% |        8.7 | Both earned combat approaches finish, caster sustain improves, and Rime/Ward have demonstrated causal value. Human challenge and late-pursuit pressure remain unverified.                                        |
| XP, skills and meaningful build choices     |      20% |        8.1 | Earned choices and inherited growth work through the campaign. The direct caster's late second tier and cross-build XP/vital differences remain meaningful pacing questions.                                     |
| Crafting, resources and preparation economy |      15% |        8.4 | Fresh routes measure purchase investment, resource depletion, real inheritance wear, and repair burden. Funded preservation, estates, advanced gear incentives, and broader perk combinations remain unmeasured. |
| Reliability and edge cases                  |      15% |        9.5 | The independently reproduced capped-XP save defect is fixed. Shared range validation, 253 units, and all 86 distinct browser cases pass across the full and affected runs; the driver failure is documented.     |
| Mechanical feedback and accessibility       |      10% |        9.0 | Existing effect feedback and purchase clarity remain, with explicit recovery and Rime-initiation guidance. No new unassisted usability evidence raises the previous assessment.                                  |
| Specifications and story                    |       8% |        9.3 | Dated provisional tuning is separated from user approval; earned/prepared evidence and its limits are explicit. Boss-driven transitions, finite pursuit, and permanent return remain intact.                     |
| Doubled-map flow                            |       7% |        8.8 | The 45×40 layout is unchanged, and earned preparation/repair routes remain usable. Automated exact-geometry traversal is not a first-time navigation study.                                                      |
| **Weighted overall**                        | **100%** |    **8.7** | **Exact weighted sum 8.740; below 9.5.**                                                                                                                                                                         |

## Actionable remaining recommendations

1. Run the documented human sessions before claiming finished difficulty or
   clarity. Prioritize reading warnings, resource waits, shopping/crafting
   decisions, perk discovery, spell benefit, and the final pursuit. Record
   supplied assistance and failures rather than optimizing a route for success.
2. Decide how late-earned mastery should be enjoyed. Compare optional
   pre-pursuit practice with first-time selection in a cleared refuge, keeping
   legacy-stone respec and destroyed-route rules intact. Record any scope
   change before implementation; do not lower sixty solely for this one route.
3. Compare optional iron/armor/quality investments and Ward-oriented play with
   the starter-budget routes, including HP loss, repair trips, consumables, and
   preparation effort. Observe whether Veyr leaves enough opportunity for
   counterplay and build expression after ascension. Avoid forcing a specific
   equipment tier or inflating boss health merely to lengthen scripted fights.
4. Assess whether offensive magic's additional practice/general XP creates the
   intended long-term progression advantage. Keep the current documented
   rewards until there is a reasoned target and comparative evidence; equal XP
   is not an assumed requirement.
5. Extend earned economy/recovery coverage with funded preservation and a
   genuine failed attempt, while retaining separate deterministic checkpoint
   tests. The successful zero-retry, zero-cap dataset cannot answer those
   questions or represent property-heavy play.
