# U007 mechanics continuation review

## Scope and attribution

| Date       | Origin / role                | Record                                                                                                                                                                                                          |
| ---------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-24 | User request                 | Continue the remaining implementation after the five-round mechanics critique. The user approved selectable practice-earned perks, free respec at the legacy stone, and Toren's opening equipment market scope. |
| 2026-09-24 | Independent assistant critic | Read-only review of the U007 candidate, including mechanics, edge cases, specifications, story continuity and the unchanged doubled map. This reviewer did not implement the candidate.                         |

This is a **U007 follow-up**, not a sixth round of the closed U006 loop. The
[five historical scores](mechanics-quality-round-5.md#stable-rubric-and-five-round-record)
remain unchanged. The user's 9.5/10 aspiration still applies to the broader
quality assessment; adding a feature or passing a test does not guarantee that
score.

**Final U007 score: 8.4/10. Map arrangement: 8.8/10.** The 9.5 target remains
unmet. The continuation delivers real build choices and preparation options;
the specific C01–C05 findings below are resolved. Broader balance and human
validation remain open under C06. This is a validated, more complete mechanics
POC, not an assessment that the mechanics meet finished AAA-title quality.

The initial **8.1/10** provisional assessment is retained below for traceability.
Its increase to 8.4 follows concrete feedback fixes and earned-route/regression
evidence, without changing the rubric or the five historical U006 scores.

## Evidence examined

The review inspected the [mastery contract](../mastery-and-builds.md),
[combat rules](../combat.md#u007-weapon-roles-and-magical-development),
[equipment market](../items-and-equipment.md#u007-equipment-market--2026-09-24),
and the implementation of their reducers, consumers, scenes and menus. It also
checked descendant continuity and version-10 conversion of the expanded world.

The critic independently ran seven focused **unit** files: mastery, trading,
mastery integration, mastery saves, player combat, encounter combat and regional
boss combat. **111/111 tests passed.** These are local function tests with no
external network. Their passing result establishes the covered contracts, not
all possible behavior.

At the initial provisional review, the main runner's complete regression and
new **large** browser tests were still in progress. Final results supplied by
the main runner are recorded below and distinguished from the critic's own
unit execution. No concurrent full browser batch was started by the critic.
No dedicated **medium** remote-service integration is introduced by these local
mechanics. See the repository's [test-size definitions](../testing.md).

The map remains **45×40 tiles**, exactly twice the former area. U007 does not
change the world layout. The retained map score reflects the previous verified
connected routes and this change's preservation of coordinates; it is not a new
unassisted navigation study or a reason to double the map again.

## Initial findings and fixes

The issues below distinguish reproducible implementation limitations from
missing acceptance evidence. No new blocking save corruption, duplicated sale,
free respec healing, skill-threshold bypass or controller stall was found in
the inspected valid-player flows.

This table retains the original findings. **C01–C05 are closed by the final
reassessment below; C06 remains open.** The original reproductions are not
claims that those defects remain in the final code.

| ID / priority                  | Finding and reproduction                                                                                                                                                                                                                                                                                                                                | Location                                                                                                            | Required fix / evidence                                                                                                                                                                                                                              |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| U007-C01 / P2                  | Active spell effects lack persistent feedback. Cast Ward, wait for the brief “Ward ready” text to disappear, then let it expire or absorb a hit. The player has no continuing indication of its remaining duration or whether it has been consumed. A Rime hit likewise provides no named target-slow status.                                           | `src/ui.ts` HUD render; `src/scene.ts` and `src/campaign-scene.ts` attack/impact feedback                           | Show compact named active-effect status with remaining time and clear expiry/consumption. Identify the slowed target. Verify pause, expiration and actual consumption in browser tests; do not require major artwork.                                |
| U007-C02 / P2                  | Equipment purchase rows and the confirmation show price, quality, condition and weight, but omit damage/armor and the new weapon's cost, reach and recovery. A player choosing between a knife, sword and spear cannot assess the tactical purchase before spending coin.                                                                               | `src/ui.ts` `equipmentMarket()` and `confirmEquipment()`                                                            | Surface relevant derived combat statistics and a useful comparison with the compatible equipped piece before confirmation. The numbers should come from the same combat/equipment rules used in play. Verify at least two weapon families and armor. |
| U007-C03 / P2                  | Market confirmation loses list context. Scroll down an overflowing carried-equipment list, select a sale and confirm it. The confirmation removes `.equipment-offers`; returning reconstructs it with scroll zero. The sold UID's return button is absent, so useful row focus is not restored. Purchase cancellation can also lose the prior viewport. | `src/ui.ts` `show()`, `equipmentMarket()` and `confirmEquipment()`                                                  | Retain list scroll outside the confirmation DOM and choose the next/previous surviving offer for focus after sale. Add an overflowing-list sale and cancel regression. This implements the stated market focus/scroll contract.                      |
| U007-C04 / P2 documentation    | The U007 combat paragraph says save/load preserves remaining effects, while `GameStore.load()` and `loadCheckpoint()` clear them and the new save tests require that behavior.                                                                                                                                                                          | `docs/combat.md`; `docs/mastery-and-builds.md`; `src/model.ts`; `tests/unit/mastery-save.test.ts`                   | State one restoration policy consistently. The current implementation intentionally validates/stores timers but clears transient effects when restoring; document that distinction if retained.                                                      |
| U007-C05 / High acceptance gap | New browser fixtures seed skill thresholds, selected perks, iron equipment or 1,000 coin. The tests correctly label those prepared states, but they do not establish an earned-wealth purchase route or two builds acquired through play.                                                                                                               | `tests/e2e/mastery-market.spec.ts`; `tests/e2e/build-combat.spec.ts`; `docs/mastery-and-builds.md`                  | Add a normal resource-sale → equipment-purchase → encounter route and a magic threshold earned from actual hostile hits. Keep prepared fixtures for precise boundary coverage. Do not describe fixture loading as earned progression.                |
| U007-C06 / Medium quality gap  | The new spell/build comparisons target the Intake guardian, while later guardians, Veyr phases, inheritance upkeep and sustained preparation remain unmeasured across different builds. No unassisted human difficulty or usability evidence is supplied.                                                                                               | `tests/e2e/build-combat.spec.ts`; [previous remaining work](mechanics-quality-round-5.md#actionable-remaining-work) | Measure whole-campaign routes for multiple melee/magic choices, including preparation effort, coin/consumables, damage, recovery and upkeep. Add human playtesting before describing provisional tuning as finished or representative.               |

These recommendations concern mechanics and comprehension. They do not require
new side quests, character types, level artwork or major animation production.

One specific tuning question in C06 is Rime's practical value. Its 3.2-tile
range is at or below each campaign enemy's engage range, and its default
three-second slow can elapse during warnings, charges and recovery, which the
contract intentionally leaves unaffected. Using Rime at least once in a
successful fight does not establish that its higher cost/lower damage bought
useful space. A controlled retreat or repositioning comparison should measure
that benefit before changing the provisional numbers.

## What the continuation improves

- Six skills now offer two exclusive milestone choices at each of two tiers.
  Eligibility retains XP; second-tier prerequisites and save validation agree.
  Free legacy-stone respec clamps reduced capacities without healing on
  reselection. Perks and spell assignments survive descendants.
- General experience now increases HP, mana and stamina capacity through a
  bounded, explicit growth rule. Gathering, preparation, carrying and upkeep
  perks have actual consumers, rather than being display-only choices.
- Ward, Rime and Ember have distinct roles. Magic practice depends on damage or
  real prevention, and temporary effects use active time. Weapon families now
  differ in reach, aim, commitment and stamina cost while retaining the catalog.
- Equipment purchases and sales preserve individual identity. Rejections
  precede mutation; storage, equipped slots, trust, proximity, rounding and
  supported numeric limits are covered. Immediate buy/resell does not generate
  profit under the allowed race/perk combinations.
- Version-9 migration preserves world revision 2 and expanded coordinates, with
  exact source backups. The canonical crafting thresholds, leather-sheet repair
  rule, opening iron access, public stations and no-land-purchase cottage rule
  remain intact. The new growth does not replace boss-driven story transitions.

## Initial stable-rubric provisional score

Weights are unchanged from the [original rubric](mechanics-quality-round-1.md#stable-rubric).
This is the preserved pre-fix snapshot, when full regression was pending. The
scores reflect the whole supported mechanics experience, not just whether the
newly added functions match their own tests.

| Dimension                                   |   Weight | Provisional / 10 | Basis and remaining limit                                                                                                                      |
| ------------------------------------------- | -------: | ---------------: | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Fighting and encounter design               |      25% |              8.1 | Distinct weapon and spell roles extend the established defense/encounter rules; later multi-build combat balance is unverified.                |
| XP, skills and meaningful build choices     |      20% |              7.4 | Real choices, consumers, respec and bounded vital growth; only two tiers per skill and no earned multi-build pacing evidence yet.              |
| Crafting, resources and preparation economy |      15% |              7.7 | UID-safe purchases create the missing alternative to crafting; earned-wealth route and sustained economy measurements remain.                  |
| Reliability and edge cases                  |      15% |              8.8 | Focused 111-test pass and robust migration/transaction boundaries; current complete regression still pending.                                  |
| Mechanical feedback and accessibility       |      10% |              8.1 | Readable perk/spell contracts and failure reasons, but active-effect visibility, purchase information and market context need the fixes above. |
| Specifications and story                    |       8% |              8.8 | Approved decisions are dated and attributed, continuity remains coherent; effect-restoration wording needs reconciliation.                     |
| Doubled-map flow                            |       7% |              8.8 | Existing 45×40 flow is retained, with preserved coordinates and no introduced map edits.                                                       |
| **Weighted overall**                        | **100%** |          **8.1** | **Exact weighted sum 8.119. Below 9.5.**                                                                                                       |

## Final fix reassessment

The critic re-read the frozen runtime candidate after the main runner addressed
the findings, including the compact market-heading correction. C01–C05 are
**resolved for this continuation's acceptance scope**:

| Finding | Reassessed implementation                                                                                                                                                                                                    | Verification status                                                                                                                                                                                             |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C01     | The HUD lists Ward and each named Rime target with remaining seconds. A separate polite status region announces start/end without announcing every timer tick. Inactive/dead targets clear from the list.                    | Passing browser assertions cover Ward activation, expiry, consumption and Rime activation/expiry, including menu pause behavior.                                                                                |
| C02     | Both offer rows and confirmations show applicable base/piece stats, derived attack damage, stamina cost, reach, recovery and the assigned-piece stat comparison. Calculations reuse `attackProfile()` and `effectiveStat()`. | Passing browser assertions compare sword, spear and armor offers and a purchase confirmation.                                                                                                                   |
| C03     | Confirmation captures both page and offer-container scroll before replacing the list. Return restores the original button or the next/previous surviving row, with a search-field fallback, and reapplies captured scroll.   | The overflowing-list cancel/sale test passes with retained scroll and the next surviving row focused.                                                                                                           |
| C04     | Combat, mastery and save-compatibility documentation consistently distinguish stored/validated timers from explicit restoration, which clears transient effects.                                                             | Source and documentation inspection confirms agreement.                                                                                                                                                         |
| C05     | A fresh purchase route earns resources, coin, equipment, hostile-hit magic practice and eligible selections through player input; it retains the resulting build through succession and reload.                              | Passed in the focused run and full batch, about 2.5 minutes in the latter. The fresh crafting route also passes. This closes opening-route acquisition evidence; comprehensive multi-build balance remains C06. |

C05 now has a fresh browser route in `tests/e2e/fresh-purchase.spec.ts`: ordinary
gathering and resource sales earn the club purchase; player inputs use it to
hunt, earn magical practice through regional/Intake combat, select eligible
perks, ready Ward and retain the build into the descendant and reload. The test
does not seed runtime wealth, gear, XP, positions or victories. This establishes
the opening route, not every build's full-campaign economy. Observation of exact
state and geometry guides the driver; this is not unassisted human play.

## Final validation and its limits

The following results were supplied by the main runner. Source inspection of
the fixes and the critic's independent 111-unit subset supplement that evidence.

| Size / check                 | Final evidence                                                                                               | Practical limit                                                                                                            |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Unit                         | **235 tests across 18 files passed**; critic independently ran 111 of these earlier.                         | Local function contracts, not human pacing or universal defect absence.                                                    |
| Large — full batch           | **80 of 82 passed** in 14.5 minutes before two identified corrections.                                       | Do not describe this as a clean 82/82 single run.                                                                          |
| Large — affected rerun       | **All 22 affected equipment, fantasy-UI and mastery-market tests passed** after corrections, about 1 minute. | Together with the full batch, **82 distinct cases are verified across runs**. A second complete 82-case batch was not run. |
| Large — focused continuation | **12/12 passed** in about 4 minutes before the full batch.                                                   | Includes new menu, migration, effect-feedback and fresh purchase coverage; overlaps the full suite.                        |
| Medium                       | No dedicated remote-service integration introduced.                                                          | No artificial external network dependency is needed for these local mechanics.                                             |
| Static / production          | Typecheck, full ESLint and production build passed.                                                          | Supports source/build validity; not a replacement for play evidence.                                                       |
| Documentation                | Main runner checked 108 documents, 872 local links and 72 backlog records before this final review update.   | This edited report must also pass the concluding link/format check.                                                        |

The full batch's failures had different causes. An old broken-weapon fixture
stood one tile from its target, outside the newly documented 0.8-tile unarmed
reach. It now starts at 0.6 tiles and asserts actual-input damage of 4 and cost
of 6. The second failure was a real 900×700 supplies-menu regression: the added
equipment-navigation row pushed the grain button partly beyond the viewport.
Moving that link beside the existing “Your goods” heading fixes the layout;
the original small-window assertion was retained and passes. Neither failure
was dismissed by weakening the expected runtime behavior.

The complete prepared campaign route passed in about **3.3 minutes**: regional
liberation, the three age transitions, AI, ascension, all three Veyr fights and
permanent return. Prepared possessions and exact-geometry observation limit
what that route establishes about earned full-campaign economy and difficulty.
The separate fresh crafting and purchase routes demonstrate earned opening
preparation, not a complete fresh-character multi-build campaign. Automated run
times are not player completion-time targets.

The main runner also supplied completed prepared Intake comparisons: the
sword/shield fixture won in about **7.85 active seconds**, with a minimum
**106.55/108 HP**; the Ember/Rime fixture won in about **39.06 seconds**, with a
minimum **108/108 HP** and approximately **0.197 mana**. These demonstrate
different resource/cadence behavior and successful inputs. They do not establish
comparable build pacing or representative difficulty: both fixtures are supplied
with readiness, and the driver observes exact simulation geometry. C06 remains
open, including Rime's actual positioning benefit and unassisted human testing.

## Final stable-rubric score

| Dimension                                   |   Weight | Final / 10 | Basis and remaining limit                                                                                                                                                                           |
| ------------------------------------------- | -------: | ---------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fighting and encounter design               |      25% |        8.1 | Weapon/spell roles and encounter completion are verified. Relative caster pacing, practical control value and later multi-build counterplay remain provisional.                                     |
| XP, skills and meaningful build choices     |      20% |        7.8 | Earned eligibility, real perk consumers, respec, growth and inheritance are demonstrated. Two tiers per skill provide an opening build system, with long-term choice/pacing still unmeasured.       |
| Crafting, resources and preparation economy |      15% |        8.0 | Both earned crafting and earned purchase routes now work; UID transactions preserve possessions. Full-campaign wealth, consumable and upkeep balance across builds/races remains open.              |
| Reliability and edge cases                  |      15% |        9.4 | Strong unit evidence, migration/transaction boundaries and all distinct browser cases verified across full and affected runs; no additional blocking valid-player defect found.                     |
| Mechanical feedback and accessibility       |      10% |        9.0 | Named timed effects, shared-rule purchase information, useful focus/scroll and the small-window correction close the specific clarity defects. Human usability evidence remains absent.             |
| Specifications and story                    |       8% |        9.2 | Decisions have dates/origins, restoration wording agrees with code, and current scales, material rules and boss-driven continuity remain intact. Broader deferred systems are not claimed complete. |
| Doubled-map flow                            |       7% |        8.8 | Existing 45×40 arrangement and coordinates are preserved; no new layout or first-time-navigation evidence changes the prior map assessment.                                                         |
| **Weighted overall**                        | **100%** |    **8.4** | **Exact weighted sum 8.447. Below 9.5.**                                                                                                                                                            |

## Actionable remaining work

C06 is the remaining quality work, not a newly discovered blocking defect:

1. Run earned whole-campaign routes for at least two supported melee/magic
   builds and representative races. Record preparation work, purchases,
   consumables, damage taken, defeat/retry recovery and preservation spending
   through every transition. Keep supplied-fixture results separate.
2. Evaluate caster pacing against comparable melee readiness. The observed
   Intake durations differ substantially; first establish intended difficulty
   and pacing before treating either duration as correct or changing costs.
3. Measure Rime's actual retreat/repositioning benefit with a controlled
   comparison, and Ward's value under pressure, rather than accepting “spell
   used once” as proof of a meaningful tactical choice. Tune only after recording
   the evidence and the decision's origin.
4. Observe unassisted human play for perk discovery, shopping comparisons,
   spell use, boss warnings and doubled-map navigation. Capture confusion,
   failures and preparation time; use those results to guide another bounded
   implementation/review pass.

No new visual production, character types or side quests are necessary to do
this work. U007 is complete as the validated mechanics continuation described
above; the broader **9.5/10 quality target remains unmet and explicitly open**.
