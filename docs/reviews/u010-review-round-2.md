# U010 mechanics critique — round 2

Follow-up update, 2026-09-26: [U011 earned measurements](../nonhuman-followups.md)
answer the bounded magic-timing, equipment-route and funded-estate follow-ups
identified below. Human feedback remains open. This review's original findings
and scores are retained as the assessment of its stated checkpoint.

## Decision and provenance

| Date       | Origin / role                | Record                                                                                                                                                                                                            |
| ---------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                 | Fix the current critique and stop this new loop at an overall 9/10 or after five scored rounds.                                                                                                                   |
| 2026-09-26 | Independent assistant critic | Reassess the frozen candidate after source review, independent unit execution, inspection of retained evidence and the main runner's large-test results. The reviewer authored no runtime or test implementation. |

**Round 2: 9.1/10 overall, exact weighted sum 9.070; map arrangement:
8.8/10. Stop this U010 loop after two rounds: the requested overall 9/10
threshold is met.**

This assesses committed runtime/test checkpoint **`b652a70`** and its completed
validation records. [Round 1](u010-review-round-1.md) remains 8.810. The seven
weights are unchanged from the earlier mechanics rubric. The closed U006
loop, U008's 8.740 and U009's bounded feature score are not rewritten.

This is a mechanics/design assessment supported by source and automated
evidence. It is **not a claim of finished AAA production or measured human
difficulty**. The user confirmed that they have not played yet. Human
comprehension, satisfying challenge and natural progression pacing remain
explicit limits; major art, animation and expanded authored levels remain
deferred.

## Stable-rubric assessment

| Dimension                                   |   Weight | Round 2 / 10 | Assessment and remaining limit                                                                                                                                                                                                                                                                      |
| ------------------------------------------- | -------: | -----------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fighting and encounter design               |      25% |          8.9 | Matched production-controller comparisons establish costs for ignoring Veyr and useful defensive responses. Earned caster/melee completion remains viable after the XP change. Actual human challenge and longer-term build variety remain unmeasured.                                              |
| XP, skills and meaningful build choices     |      20% |          8.8 | Hostile spell practice no longer adds an unintended general-growth incentive for splitting damage. Earned first-time choices work in cleared refuges without refunds or healing. The direct route's second magic tier still arrives late; the new location rule is not a threshold-pacing solution. |
| Crafting, resources and preparation economy |      15% |          8.9 | Armor, iron, quality, Ward and repair comparisons show causal investment benefits and retained costs. A fresh cottage/storage route verifies partial funded inheritance. Full-portfolio affordability and optimal acquisition strategies remain open.                                               |
| Reliability and edge cases                  |      15% |          9.6 | Genuine earned defeat restores spent supplies, worn equipment and prior victories; the disclosed plan charges once through succession/reloads. Refuge selection survives the next encounter's real death/retry. Save limits, prerequisites and map preservation regressions remain passing.         |
| Mechanical feedback and accessibility       |      10% |          9.5 | U009 readiness feedback now reflects the shared refuge/home rule and preserves accessible restrictions. No new human usability evidence raises this dimension.                                                                                                                                      |
| Specifications and story                    |       8% |          9.3 | CC002 and CC005 are dated assistant choices under the user's fix request. Age victories, lineage, responsibility, permanent wounds, destroyed routes and final restoration retain their governing contracts. Evidence limits remain explicit.                                                       |
| Doubled-map flow                            |       7% |          8.8 | Fresh overview/village/craft-yard captures, collision-aware units and actual preparation/cottage travel support the retained 45×40 arrangement. Unaided wayfinding is still unobserved.                                                                                                             |
| **Weighted overall**                        | **100%** |      **9.1** | **Exact weighted sum 9.070; this loop's 9/10 threshold is met.**                                                                                                                                                                                                                                    |

The improvement reflects removed progression restrictions, a more coherent XP
policy, demonstrated equipment/counterplay tradeoffs and verified earned
recovery. It is not a bonus for the number of passing tests. No map movement,
catalog inflation or boss-health increase was needed to obtain this result.

## Round-1 findings reassessed

### U010-01 — Cleared-refuge choice access implemented

`masteryContextFailure()` now owns the shared location rule. Refuges 1, 3 and
4 require the corresponding Veyr wound; the quiet second refuge requires the
first wound. A live encounter, ended life or saved life summary still blocks
selection. Home-only threat coordinates no longer accidentally block a safe
refuge. Tier prerequisites and one selection per tier remain enforced.

Respec still requires the actual **home** legacy stone, even if a refuge
position happens to share its coordinates. Selection does not spend XP or
refill vitals. Unit checks cover all four refuge stages and failed changes;
the new prepared large case uses an actual hit to cross magic 59→60, selects
before final Veyr, saves/reloads, then suffers a genuine final-fight death and
retains that choice on checkpoint retry.

The complete fresh caster route returns with Conservation and Winter Grip.
Its retained snapshots show 42 magic XP at departure, 49 after first Veyr and
65 after the combined second/final stage. That stage does not retain a separate
pre-final snapshot. **Do not claim this direct earned route used Winter Grip
against final Veyr.** The prepared boundary case establishes that earlier
eligibility can be used; natural milestone timing remains future pacing work.

### U010-02 — Earned defeat and funded preservation verified

The critic read `tests/e2e/earned-recovery.spec.ts` and the retained
`test-results/u010-earned-recovery/.../earned-recovery-metrics.json`. This route
starts through ordinary Human creation, earns its purchases, builds a cottage
at `(23, 33)`, stores an original equipment UID and timber, and earns woodland
victory. Its deliberate failed attempt wears the purchased axe, spends an
earned mana potion and stops defending until real Intake attacks cause death.
No state injection creates that defeat or the subsequent victory.

Retry restores 123 general XP, 108 HP, 64 mana, 114 stamina, the potion,
88.2% axe condition, cottage/storage holdings, the disclosed plan and the
earlier woodland victory. The failed attempt adds no generation or life record.
After the successful retry, **20→18 coin is charged once**. The cottage receives
the two-coin partial payment before gear and ends at 83.33% condition. Inert
carried/stored gear receives exactly its disclosed twenty-point loss; the axe
also retains ordinary combat wear. Summary reload, successor continuation and
descendant reload retain the same spending, identities and single life record.

This resolves the missing earned retry/positive-funding evidence. It does not
claim fully funded wealthy estates: richer priority/cap cases remain separately
covered by local deterministic tests. See the
[earned recovery record](../earned-recovery-evidence.md).

### U010-03 — Equipment value demonstrated within a bounded comparison

The [matched build report](../build-balance-evidence.md) holds race, XP, perks,
starting pools and incoming controller attacks constant. Four actual final-Veyr
impacts cost 128 HP without body armor, 83.12 with Basic leather and 49.61 with
Basic iron. The Basic purchase totals are 171 and 385 coin; both five-piece
sets lose condition and require five appropriate materials for a full repair.
Fine improves protection while retaining material and practice requirements.
Broken iron remains repairable but provides no body protection.

The unopposed attack budget separately records real profile costs, recovery
and wear. Iron sword reduces required hits and retains more stamina than the
stone axe in that sample. Fine stone improves damage without removing a hit
at this target-health breakpoint; this counterexample is preserved rather
than claiming every upgrade always shortens a fight. One paid Ward saves the
first impact only, and stronger armor reduces its absolute HP saving.

These comparisons establish useful purchase/craft/maintenance alternatives
without making them compulsory progression keys. Actual-input iron crafting
and merchant/UID cases also pass. They do not establish whole-campaign
affordability of every set or the most efficient wealth strategy. No supplied
catalog statistic was changed merely to improve a rating.

### U010-04 — Existing Veyr pressure retained after measurement

The coupled production-controller comparisons use paid attacks, actual reach,
misses, resource regeneration, condition, enemy motion, locked warnings,
enrage and incoming damage. At a close 0.9-tile start, stationary rough-stone,
axe and Ember strategies die; responsive versions survive. Both line and blast
families occur before their responsive victories. This supports meaningful
counterplay within the short automated encounters.

The inconvenient result remains visible: at 3.1 tiles, perfectly aimed
stationary Ember **wins with 20 HP and about 0.04 mana**. Responsive Ember
finishes with 84 HP. Thus ignoring defense is not universally fatal, but it
has a demonstrated survival cost. The comparison is an exact-state prepared
simulation, not a human reaction model or proof that every starting position
is balanced.

The evidence does not justify forcing iron equipment, adding mandatory phase
gates or inflating HP merely to extend the stopwatch. Retaining Veyr's current
numbers is a reasoned outcome, while perceived final-boss satisfaction remains
open for real player feedback.

### U010-05 — Skill practice separated from extra general growth

Successful hostile spell hits and consumed Ward prevention retain one magic
practice but no longer grant an additional general reward. Victory rewards,
other productive actions, Human rounding, skill thresholds and save caps remain
intact. Existing saved XP is not reduced, and a new maximum never heals the
player. Split-hit tests cover equal hostile health/victory with one, two or ten
hits, plus retained race rounding.

Both fresh whole campaigns pass on the candidate. The caster ends with
197 general XP and 65 magic practice; melee ends with 208 general XP. Their
remaining eleven-XP difference comes from melee's extra equipment purchase and
three repairs, not extra per-hit caster growth. Both finish at 152 HP capacity.
This preserves build-specific preparation rewards rather than forcing all
routes to have identical total XP. The caster returns with its earned second
perk and intact campaign victories; neither route needs a retry.

### U010-06 — Human evidence remains pending

The [playtest protocol](../mechanics-playtest.md) accurately records the user's
statement that they have not played yet. No human result, failure rate,
comprehension score or expected completion time is inferred from the automated
drivers. This limitation remains open and should guide the next tuning pass;
it does not require leaving independent implementation defects unresolved.

## Map, specification and story checks

The critic inspected fresh overview, craft-yard and village captures from the
focused map run. The central hearth/market, working-station frontages, peripheral
resources and available southern property area remain coherent. Independent
unit execution verifies connected road centerlines, collision-aware access to
services/resources/campaign destinations, preserved resource identities and
saved-property migration. The new earned cottage route additionally crosses
the actual preparation, settlement, property and campaign paths.

The map remains **45×40**, exactly twice the original tile area. There is no
newly reproduced arrangement defect warranting relocation or another expansion.
World revision 2 and valid saved parcels remain unchanged. The rating stays
8.8 because visual inspection and assisted traversal do not establish a new
player's unaided wayfinding.

Age-ending victories still initiate the approved lineage transitions. The
finite pursuit cannot reopen destroyed routes; cleared-refuge choices do not
create travel back to a home respec. Persistent wounds, AI/Auren requirements
and permanent return remain intact in both complete earned campaigns.

## Verification and attribution

- The critic independently ran **100/100 unit tests across seven files**:
  build balance, journey, mastery readiness, player combat, XP boundaries,
  world layout and world migration. No external network was used.
- The main runner reports the complete **288/288 unit suite across 22 files**,
  TypeScript checking, ESLint and production build passing on the frozen
  runtime. The critic inspected source and relevant assertions rather than
  claiming independent execution of every command.
- **30/30 focused large cases** pass in 3.2 minutes: six build-combat, six
  combat-resource, two iron, six map, five mastery-market, four readiness and
  one new refuge-mastery case. The separate fresh earned-recovery case passes
  in 3.3 minutes; **both whole earned campaigns pass in 8.3 minutes**.
  Consequently **33 distinct affected large cases pass across three runs**.
  This is not presented as a new full-suite E2E run.
- The critic inspected both retained U010 earned campaign JSON reports and
  the earned-recovery JSON, comparing final XP, perks, victories, preservation
  and restoration against the documented results. Browser execution was by
  the main runner/helpers. The fresh map screenshots were independently viewed.

The documented [unit/medium/large sizes](../testing.md) remain unchanged.
These changes add no external service that needs a new medium suite. Prepared
comparisons, earned automated routes and pending human observations remain
separate. Generated traces/JSON/screenshots stay in ignored `test-results/`;
the evidence documents preserve the reported results.

## Remaining work after this loop

1. Observe actual players before changing warning timing, resource pacing,
   equipment affordability or Veyr difficulty. Record help supplied and failed
   attempts rather than presenting the guided automation as human behavior.
2. Measure when a naturally played caster reaches the second magic tier and
   whether it provides enough remaining encounters to matter. Cleared-refuge
   access removes a location restriction; it does not guarantee earlier XP.
3. Extend optional full-campaign equipment and wealth comparisons when useful,
   including fully funded estates and alternate perks. Current results support
   value, not universal affordability or an optimal build.

No blocking defect remains within this candidate's checked acceptance scope.
The overall threshold is met without changing the rubric, so do not manufacture
three additional rounds merely to use the five-round allowance.
