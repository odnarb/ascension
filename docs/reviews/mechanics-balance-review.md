# U008 mechanics balance review

## Scope and attribution

| Date | Origin / role | Record |
| --- | --- | --- |
| 2026-09-24 | User request | Confirm the code is committed, continue implementation, and use a critique helper. |
| 2026-09-24 | Independent assistant critic | Examine the remaining U007 balance and validation gaps, using the existing weighted rubric. This reviewer does not implement the candidate. |

The baseline is committed U007 implementation `e0e1d35`, assessed at
**8.4/10** overall and **8.8/10** for the map in the
[previous independent review](mechanics-continuation-review.md). This is a
separate U008 continuation, not a sixth round of U006. The five historical
scores and their [stable rubric](mechanics-quality-round-1.md#stable-rubric)
remain unchanged. The requested 9.5 target cannot be established simply by
adding automated tests or choosing more favorable tuning.

The governing [story](../story-and-progression.md),
[equipment rules](../items-and-equipment.md), and
[mastery contract](../mastery-and-builds.md) remain authoritative. The map stays
45×40. Major artwork, animation, side quests, and new characters are outside
this continuation.

## Initial assessment

The following findings are based on source and specification inspection of the
committed baseline. They are recommendations and evidence requirements, not
new user-approved numerical decisions. A final candidate score will follow
implementation and validation; no new score is assigned to unfinished work.

| ID | Finding | Recommended remedy and acceptance evidence |
| --- | --- | --- |
| U008-B01 | Caster sustain is markedly slower than physical sustain. Ember costs 15 mana, suspends regeneration during its 0.6-second recovery, and restores mana at 3/second. From an exhausted pool, its ideal sustained cycle is approximately 5.6 seconds before movement or aiming. The preceding prepared Intake comparison took about 39 seconds for Ember/Rime versus 8 seconds for sword/shield. | Establish comparable preparation and resource conditions, measure active encounter time and waiting, and consider a modest documented mana-sustain adjustment. Preserve racial pools, catalog damage, recovery commitments, and the guard tradeoff. Equivalent speed is not automatically the right goal; range and preparation have value. |
| U008-B02 | Rime's 3.2-tile range is no greater than campaign engage radii of 3.2–4.8 tiles. Successful approach casts therefore tend to arrive after warning has armed. Its three-second movement-only slow can expire during unaffected warning, charge, and recovery phases. | Demonstrate additional retreat or repositioning time in a controlled comparison. A reach beyond engage range is one bounded remedy; retain warning, charge, and recovery timing. Verify impact through both scene and reducer, not merely an effect timer. Campaign range validation currently duplicates the 3.2 constant in `journey.ts`, unlike the shared home rule. |
| U008-B03 | Ward's prevention contract is implemented, but isolated activation does not establish useful defensive value under pressure. Its 22 mana also competes with offensive casting. | Compare the same incoming threat with and without a timed Ward. Record HP saved, mana, recovery commitment, and subsequent vulnerability. Include expiry, repeated casts, actual hostile impact, and no free practice. Retain meaningful costs unless observations justify tuning. |
| U008-B04 | `awardMagicHit()` and general `earn()` increment XP without the 1e9 upper bound enforced by save parsing. Ward's practice path already clamps those counters. An independently executed local probe parsed a valid Human state at 1e9 general and magic XP, accepted one nonlethal boar hit, then produced 1000000002 general XP and 1000000001 magic XP. Parsing that result rejected it as damaged. | Apply consistent saturation without changing ordinary rewards. Verify original-state immutability, successful damage/reward, and round-trip save acceptance. The probe used local functions, no network, no saved-state writes, and no source changes. |
| U008-B05 | U007 verifies earned opening crafting and purchasing, plus a prepared complete campaign. It does not establish full earned melee/caster progression, upkeep, and defeat recovery. | Complete at least two fresh Human routes through permanent return using ordinary input. Record preparation, purchases, consumables, HP/resource pressure, each preservation transition, and whether retries occur. Keep prepared tactical and racial comparisons separate. A successful no-defeat route is not evidence of defeat recovery. The current Human-only creation interface is documented scope; this review does not request unapproved additional character selection. |
| U008-B06 | Automated players observe exact geometry and state. They do not establish unassisted comprehension, difficulty, discovery of perks or spells, or first-time navigation. | Retain this as an explicit human-playtesting limitation. Do not fabricate participants, difficulty targets, completion times, or usability findings. |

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

## Validation status

Final earned-route evidence, complete regression, and stable-rubric scoring are
pending. The 101-test result above was executed by the critic, not inferred from
another helper's report. Final evidence supplied by the main runner and other
helpers will be identified separately. Test sizes retain the repository's
[unit, medium, and large definitions](../testing.md).
