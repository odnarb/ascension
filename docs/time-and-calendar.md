# Time and Calendar

**Status:** retained clock requirement, documented prototype timing, and explicitly unresolved campaign integration. [Story and progression](story-and-progression.md) governs death and succession.

## Calendar rate

Active play advances calendar time at **20:1**: one real active second produces 20 game-calendar seconds. A year contains 365 days.

| Game-calendar interval | Real active time           |
| ---------------------- | -------------------------- |
| 20 seconds             | 1 second                   |
| 20 minutes             | 1 minute                   |
| 1 hour                 | 3 minutes                  |
| Full 24-hour day       | 72 minutes / 4,320 seconds |
| 365-day year           | 438 hours                  |

The day is the complete day/night cycle. The HUD shows the day and clock time. Pause stops active progression. No offline progression or separate accelerated-aging multiplier is specified.

## Two clocks, distinct responsibilities

Calendar time has its own seconds-within-day field. Movement, combat, animation, action durations, and cooldowns use simulation seconds; the calendar multiplier does not accelerate those systems twentyfold.

Plants, resource recovery, and wildlife respawn use simulation-second deadlines. Gathering and construction require active work. Their provisional durations are in [world interactions](world-interactions.md), not derived from the length of a day.

## Sleep and deliberate skips

A safe one-day sleep advances one calendar day and 4,320 simulation seconds, preserves time of day, and restores HP, mana, and stamina. Recovery deadlines can expire during the skip. Wildlife respawns still wait until their homes are out of view and away from the player. Sleep does not complete active construction.

The documented prototype also exposes explicit one-year and ten-year skips. Each skipped year advances 365 calendar days and the equivalent simulation seconds. These controls are not permission to create another playable descendant or unlock an age.

## Aging and campaign continuity

The documented maximum lifespan is 100 years. The master does not set a replacement lifespan. Starting age, family timing, playable descendant age, long-skip availability, and consequences near the lifespan limit remain unresolved for the campaign.

The master does settle the outcome of death before completing an age: reload an earlier save, with no historical advancement or new playable incarnation. Non-final age-ending victories initiate the narrative succession sequence; the final technological age leads into ascension and pursuit.

**Integration constraint:** preserve the distinction between calendar time and the campaign transition. Review year/decade skips and lifespan handling before using them in the revised campaign. This pack neither removes those controls from code nor approves an independent skip-driven succession route.

Age-transition intervals use the master's one-time preservation model. Applying ordinary sleep/skip cooldown behavior to the full campaign transition, and the exact number of elapsed years, remain implementation decisions.

## Save and validation requirements

Preserve calendar dates, time of day, ages, simulation deadlines, and construction progress during upgrades. Format-specific conversions belong in [save compatibility](save-compatibility.md), not in active timing formulas.

Validate pause, day/year boundaries, birthdays, sleep, deliberate skips, restoration of vitals, respawn safety, and repeated loading. Add checks that pre-completion death does not trigger narrative succession and that the final-age path does not create another descendant. No runtime test results are asserted by this pack.
