# Independent boars and remains

[T026](backlog/tickets/t026-persist-independent-wildlife-territories-and-remains.md)
extends the current boar loop to separately saved territories. The
[safe-sleep checks](safe-sleep.md) and existing rewards remain the starting
point. Production habitat widths remain [W03](open-decisions.md); this work
does not approve the proposed 12-tile buffer.

## Decisions and origin

| Date       | Origin                                      | Decision                                                      | Explanation                                                                                                                                                                                 |
| ---------- | ------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                                | Implement the next item with a critique agent.                | Continue from T006's safe sleep and recovery work.                                                                                                                                          |
| 2026-09-26 | Assistant selection                         | Take T026 next.                                               | Its save prerequisite is complete; independent animals are needed before wider wildlife work.                                                                                               |
| 2026-09-26 | Existing documented rules                   | Three separately saved boars; kill and harvest are separate.  | Keep 12 combat experience, 3 coin and existing road-safety effects on a kill; E harvests 3 meat and 2 hide once. No new balance values.                                                     |
| 2026-09-26 | Assistant implementation choice             | Use one canonical collection, with a stable ID for each boar. | Health, home, position, defeat time, remains and Rime effects must not leak between animals.                                                                                                |
| 2026-09-26 | Assistant compatibility choice              | Upgrade through an explicit v12 save conversion.              | Preserve the original boar's exact progress and the exact source backup before activating the new format.                                                                                   |
| 2026-09-26 | Assistant provisional implementation choice | Add two forest territories to the current map.                | Offered a fixtures-only alternative, then proceeded with the stated recommendation without a new user answer. This is not separately confirmed approval of final regional locations or W03. |

## Behavior

Combat and harvesting name the affected animal. Unknown IDs fail without a
reward. Each animal has its own recovery timer and unharvested remains; one
animal's death, harvest, respawn or slow effect cannot change another's state.
All living boars participate in rest and perk safety, nearby health bars and
the minimap. Existing distances, protected routes and property rules apply.

Remains use the existing boar artwork, still and dimmed, with a nearby
“Remains” label. This makes a kill's uncollected materials visible without
introducing a new character or death-animation production task.

## Provisional map placement

| Stable ID    | Home     | Role                                                   |
| ------------ | -------- | ------------------------------------------------------ |
| `boar`       | (35, 27) | Existing boar; original progress is retained.          |
| `boar-north` | (20, 5)  | Northern woods, away from the village and supply road. |
| `boar-west`  | (5, 25)  | Western hollow, off the woodland boss trail.           |

The five-tile territories do not overlap. Each proposed home has a connected
walkable area under the current map rules. Roads, village areas, buildings and
the already-reserved campaign sites stay protected; no new corridor width is
invented. Property can change the derived resting spot within a territory,
but the saved home remains the fixed anchor for its pursuit boundary.

The [September 27 continuation](first-age-loops.md) replaces T026's immediate
relocation with walking recovery for a living boar displaced by property.
It follows a connected route at the existing return speed, exiting its initial
property-buffer overlap without entering another protected area. An actual
solid obstruction or unavailable route leaves it still and unable to attack;
it retries when geometry changes or the game reloads. Dead remains never move.
The current three-boar behavior does not settle W03's wider habitat policy.

New territories begin **awaiting their first safe arrival**, represented by
zero HP, collected loot and the existing expired timestamp sentinel. This
does not credit a kill, experience, coin or materials. The ordinary respawn
gate must approve the entire body/shadow being off camera, more than five
tiles from the player and on valid connected ground before the animal appears.
Loading a save beside a new home or a cottage cannot bypass that gate.

## Saves

The current single boar becomes the first stable territory after any older
world-coordinate conversion. Preserve its damage, position, loot state and
defeat timestamp, including accepted negative sentinel timestamps. Older
already-rewarded remains cannot yield materials again. Conversion must retain
equipment, household, projects, campaign and clocks, and must use the existing
exact-backup and failed-write recovery behavior.

The current keys are `ascension.save.v12` and `ascension.checkpoint.v12`.
Converted sources keep their exact text at the original key and at
`<source-key>.backup.wildlife-v12`. World revision 2 stays unchanged; the map
does not expand or move existing parcels. Current-format records must contain
each known ID once, with the fixed home and valid values. `boars` is the only
active wildlife representation: legacy `monster`, `monsterDefeatedAt` and the
global `boarSlow` are converted and removed. Per-boar slow timers clear on the
same explicit loads and transitions as the other temporary effects.

## Verification

Checks run September 26, 2026. The [test sizes](testing.md) distinguish local
function checks, integration and browser flows; localhost browser tests are
still large tests.

| Size         | Result                     | What it establishes                                                                                                                                                                                                                                                                          |
| ------------ | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit         | 650 passed across 42 files | Independent rewards, harvest reach, timers and effects; strict v12 records; old-save conversion and failed writes; map placement, protected areas and markers; existing mechanics regression.                                                                                                |
| Medium       | 4 passed                   | Tracker API and filesystem integration, with Markdown remaining the source of truth. No external service was added.                                                                                                                                                                          |
| Large        | 25 distinct cases passed   | Seven new wildlife cases, 15 existing boar/sleep/map/save cases and three combat regressions. Real casts, isolated Rime, map markers, separate E harvesting across reload, first-arrival gates, live property recovery, menu pause, compact labels and save/crafting/equipment preservation. |
| Static/build | Passed                     | TypeScript, full lint and production build.                                                                                                                                                                                                                                                  |

The browser scenarios use isolated, explicitly prepared saves. The two
first-arrival cases adapt the frozen v11 fixture with nearby player/property
positions; they preserve the exact adapted source through conversion and use
real walking to leave the spawn view. The property case pauses the game and
invokes the normal build action to create an obstruction, then resumes the
scene; it does not claim construction earned through the placement UI.
These checks establish mechanics and preservation, not earned campaign balance
or human playtesting. The long earned campaign routes were not rerun here.

Review fixes include a safe first arrival for new territories, guarded harvest
reach, recovery when newly placed property obstructs a living boar, retained hit
feedback, and captions/bars that stay readable at compact camera zoom. Remains
stay still and visible until collected; property recovery never relocates them.
The [independent review](reviews/t026-independent-wildlife-review.md) scores
this ticket **9.3/10** (weighted 9.33), with no required T026 fix remaining.
It separately identifies the broader habitat, navigation, art and human-feedback
work. The critic inspected source and screenshots; the main runner and worker
executed the checks.

The final seven-case suite passed together. The first existing-regression batch
passed 14 of 15; its v5 menu test sent I, Escape and B before waiting for the
inventory to open. Adding visible/hidden menu waits fixed that test. It then
passed alongside all three combat regressions, with no runtime change. Earlier
new-suite camera and pause assumptions were likewise corrected rather than
weakening the spawn gate. Counts above represent distinct passing cases, not
the number of executions.
