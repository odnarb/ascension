# Combat balance continuation

## Decisions and provenance

| ID    | Date       | Origin                           | Decision                                                                                                                                                                                                           | Status / explanation                                                                                                                                                                                                           |
| ----- | ---------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| U008  | 2026-09-24 | User request                     | Verify the code is committed, continue implementation and use a critique helper.                                                                                                                                   | Starts from committed and pushed `e0e1d35`; the [U007 review](reviews/mechanics-continuation-review.md) remains historical.                                                                                                    |
| BT001 | 2026-09-24 | Assistant implementation target  | Support a dedicated caster through the campaign with meaningful repositioning between casts. Compare its pacing with a similarly prepared melee character; equal damage or identical clear times are not required. | Provisional balance target, not a user-selected difficulty setting.                                                                                                                                                            |
| BT002 | 2026-09-24 | Assistant measured tuning        | Raise unguarded, non-recovering mana regeneration from 3 to 6/second; increase Rime reach from 3.2 to 5.5 tiles.                                                                                                   | Controlled production-controller comparisons support approach control across all six guardians and deliberate caster attack windows. Retain spell costs, damage, duration, and committed enemy warning/charge/recovery timing. |
| BT003 | 2026-09-24 | Assistant reliability correction | Saturate earned skill/general XP at the existing save limit of one billion, including offensive magic, victories and ordinary practice. Preserve all reward rounding below that limit.                             | Avoid turning a valid saved character into an unsaveable state after a legitimate action. This is not a new progression scale.                                                                                                 |
| BT004 | 2026-09-24 | Assistant scope interpretation   | Keep Human-only new-game creation; run distinct fresh Human melee and caster campaigns. Use separately labeled prepared/unit comparisons for existing racial mechanics.                                            | The [current creation scope](fantasy-ui-review.md) and deferred character production remain unchanged. No earned non-Human route is claimed.                                                                                   |

The [story master](story-and-progression.md), [catalog](item-catalog.md),
[mastery](mastery-and-builds.md) and [combat contract](combat.md) remain the
authorities. Numeric changes are assistant-authored provisional tuning. The
independent [U008 critique](reviews/mechanics-balance-review.md) owns its score
and findings; it does not reopen the closed five-round U006 loop.

## Baseline and acceptance method

U007's prepared first-guardian runs took approximately 7.85 active seconds for
sword/shield and 39.06 seconds for Ember/Rime. These runs prove functioning
inputs, not equivalent equipment investment, player skill or balanced pacing.
Mana regeneration stops during attack recovery and guarding: an empty-pool
Ember cycle requires five seconds of regeneration plus 0.6 seconds of recovery
under the prior three-mana-per-second rule.

Rime's former 3.2-tile reach is at or below every campaign enemy's engagement
distance. Its three-second slow affects approach movement, while an already
committed warning/charge/recovery sequence can consume that entire duration.
Test casts before engagement and compare approach distance/time, both with and
without the spell; a spell-use counter alone is not evidence of tactical value.
Ward comparisons must measure actual damage prevented, consumption and cost
under repeated pressure, including the loss of offensive opportunities.

Fresh campaign evidence must start at character creation and earn preparation,
victories and continuity through ordinary controls. Read-only state/geometry
observation may guide the automated driver and must be disclosed. Record
preparation, resources, equipment wear, upkeep, combat, retries and final
restoration. Prepared fixtures remain useful for exact boundaries but must
never be presented as earned progression or unassisted human playtesting.

## Verification

Using the existing [unit, medium and large test sizes](testing.md), the frozen
candidate passes **253 unit tests across 20 files** and **all 86 distinct large
browser cases across the full run and affected rerun**. The full batch passed
84 cases and exposed one test-driver boundary stall; after correcting its
ordinary movement, all five affected cases passed, including a new exact-position
regression. [The verification ledger](mechanics-quality.md#current-verification)
records both runs and their commands rather than claiming a clean single batch.

Typecheck, full lint and production build pass. No remote service or dedicated
medium suite was introduced. The independent critique scores this continuation
**8.7/10**, with map **8.8/10**. Human difficulty and usability, higher-investment
builds and late mastery pacing remain open; completed automated campaigns do
not settle those questions.

## Selected tuning rationale

Before changing runtime values, the controlled experiment compared the existing
rules with explicitly labeled candidate overlays. At twenty attack opportunities
three seconds apart, baseline Ember afforded thirteen casts and missed seven
for insufficient mana. Six mana/second afforded all twenty and ended below its
60-mana maximum; eight afforded all twenty but ended full. Six is the smaller
adjustment and retains a resource cost to more aggressive casting. These are
potential attacks into a fixed opportunity schedule, not actual hits or a
human difficulty target.

A Rime cast from 5.3 tiles before engagement, followed by the same retreat path,
delayed the first warning by approximately 1.46–1.47 seconds across all six
campaign controllers. The prior opening cast inside 3.2 tiles produced no slowed
approach time in five of six controllers. A single paid Ward prevented 7.2 HP
from an 18-damage Intake strike and let a wounded 30-HP character survive a
second strike at 1.2 HP; the unwarded control died. None of these changes makes
Ward a heal or changes committed attack geometry/timing. The detailed procedure
and measurements are recorded in [controlled comparisons](combat-balance-measurements.md).

The separate [human playtest protocol](mechanics-playtest.md) provides tasks
and a blank observation record for the remaining usability/difficulty work.
No participant results are claimed by that plan.

## Earned campaign comparisons

Both fresh Human routes completed the campaign and permanent-return reload.
The [earned campaign report](earned-campaign-evidence.md) records preparation,
seven encounters, resources, upkeep and exact limitations from retained JSON.
It separates encounter wall time from the frozen refuge world clock and makes
the late 60-XP magic milestone visible. These starter-budget routes do not
establish every equipment tier's value, racial balance or human difficulty.
