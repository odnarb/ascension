# Time and Calendar

**Status:** retained clock requirement, documented prototype timing, and explicitly unresolved campaign integration. [Story and progression](story-and-progression.md) governs death and succession.

## Current POC delivery

As of September 24, v8 home and guardian play advances the 20:1 calendar,
separate from simulation seconds. Menus pause both. Safe sleep advances one day
and 4,320 simulation seconds. Pursuit occurs outside home time; restoration
returns to the departure clock without undoing history. Age stays internal.
Older saves preserve day/age/clock and start the new time-of-day field at zero.
See [POC continuity](campaign-poc.md#continuity). September 26 v11 construction
projects retain active work through sleep and reload without gaining unattended
work; advanced wildlife respawn rules remain separate work.

## Calendar rate

Active play advances calendar time at **20:1**: one real active second produces 20 game-calendar seconds. A year contains 365 days.

| Game-calendar interval | Real active time           |
| ---------------------- | -------------------------- |
| 20 seconds             | 1 second                   |
| 20 minutes             | 1 minute                   |
| 1 hour                 | 3 minutes                  |
| Full 24-hour day       | 72 minutes / 4,320 seconds |
| 365-day year           | 438 hours                  |

The day is the complete day/night cycle. The POC HUD shows the day; seconds
within the day are persisted internally. A clock display/day-night presentation
remains future work. Pause stops active progression. No offline progression or
separate accelerated-aging multiplier is specified.

## Two clocks, distinct responsibilities

Calendar time has its own seconds-within-day field. Movement, combat, animation, action durations, and cooldowns use simulation seconds; the calendar multiplier does not accelerate those systems twentyfold.

Plants, resource recovery, and wildlife respawn use simulation-second deadlines. Gathering and construction require active work. Their provisional durations are in [world interactions](world-interactions.md), not derived from the length of a day.

## Sleep and deliberate skips

A safe one-day sleep advances one calendar day and 4,320 simulation seconds, preserves time of day, and restores HP, mana, and stamina. Recovery deadlines can expire during the skip. Wildlife respawns still wait until their homes are out of view and away from the player. Sleep does not complete active construction.

Living threats closer than four tiles prevent sleep; exactly four tiles is
allowed by both the scene and game rules. A rejected attempt leaves the rest
menu open with its reason and does not reset combat. The current boar's
[recovery checks](safe-sleep.md) preserve unharvested remains and require its
whole body and shadow to be off camera before a new life can appear.

The documented prototype exposed explicit one-year and ten-year skips. The [September 24 decision](decisions/campaign-progression.md#d004-reliable-succession) defers those controls from the revised campaign. Their historical conversion is 365 calendar days and equivalent simulation seconds per skipped year; this is not approval to expose them or use them to create descendants or unlock ages.

## Aging and campaign continuity

The documented maximum lifespan is 100 years. The master does not set a replacement lifespan. Keep age internal. Introduce an adult descendant, with family formation summarized during the completed life when necessary; exact starting ages, family timing and lifespan-limit handling remain open. Year/decade skip controls are deferred.

The master does settle the outcome of death before completing an age: reload an earlier save, with no historical advancement or new playable incarnation. Non-final age-ending victories initiate the narrative succession sequence; the final technological age leads into ascension and pursuit.

**Integration constraint:** preserve the distinction between calendar time and the campaign transition. Implementations must defer year/decade skip controls and prevent skip-driven succession. The documentation itself does not remove code; delivery evidence belongs to the relevant ticket.

Age-transition intervals use the master's one-time preservation model. The
[POC continuity rules](campaign-poc.md#continuity) specify elapsed years and
preserve existing simulation deadlines rather than applying a centuries-long
sleep operation. Those explicit provisional choices unblock the current POC.

## Save and validation requirements

Preserve calendar dates, time of day, ages, simulation deadlines, and construction progress during upgrades. Format-specific conversions belong in [save compatibility](save-compatibility.md), not in active timing formulas.

Validate pause, day/year boundaries, birthdays, sleep, deliberate skips, restoration of vitals, respawn safety, and repeated loading. Add checks that pre-completion death does not trigger narrative succession and that the final-age path does not create another descendant. No runtime test results are asserted by this pack.
