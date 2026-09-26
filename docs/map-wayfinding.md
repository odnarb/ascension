# U013: a readable compact map

## Decisions and origin

| Date       | Origin                                                   | Decision                                                                                                  | Detail                                                                                                                                                                                                 |
| ---------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-09-26 | User request                                             | Improve the map with an independent critic; expand if needed to make it fit.                              | The map should make sense as a small playable place.                                                                                                                                                   |
| 2026-09-26 | Assistant recommendation, supported by independent audit | Retain 45×40 and the current land, fixtures and parcels.                                                  | Existing open meadows and station spacing provide room. The concrete weaknesses are route hierarchy, junction guidance and destination identification; expansion would add travel without fixing them. |
| 2026-09-26 | Assistant implementation choice                          | Differentiate village lanes, work/service routes and wilderness tracks with continuous ground footprints. | Preserve mechanical road and construction-clearance boundaries. Give working areas distinct ground surfaces; no new collisions or relocations.                                                         |
| 2026-09-26 | Assistant implementation choice                          | Add nonblocking directional signs and an M map with named destinations.                                   | Signs point along the immediate connected route. The map shares world coordinates, distinguishes locked/complete campaign locations and never plots arena coordinates as home positions.               |
| 2026-09-26 | Retained user and master rules                           | Keep land purchase absent and preserve invested property, progression and possessions.                    | Southern clearings are suggestions, not exclusive building zones. This pass changes presentation and guidance, not save format, map bounds or game balance.                                            |

The [world specification](world-and-regions.md) and [story master](story-and-progression.md)
remain authoritative. [U012](alpha-readiness.md) remains the playable-alpha
checkpoint; this is a map-focused improvement, not another campaign expansion.

## Acceptance and review

- Identify village services, gathering districts, optional building ground and
  the woodland/works route from the map and actual road junctions.
- Render meaningful road hierarchy without changing collision, safe frontages,
  existing parcel locations, timers, loot or campaign gates.
- Keep the map usable with a keyboard at supported desktop sizes; selecting a
  destination provides guidance, never teleportation or automatic movement.
- Preserve the entire 45×40 geometry and test property/save compatibility.
- Review fresh village, yard, woodland approach, southern fork, iron exit and
  overview captures. The critic uses one fixed map rubric for up to five scored
  candidates or until at least 9/10; human wayfinding remains unmeasured.

U012's historical map score is 8.8/10. This pass uses a more specific fixed
rubric with a recalculated baseline of 8.735/10 (reported 8.7): wayfinding 25%, geographic/story
coherence 20%, access/safety 20%, compact travel 15%, property continuity 10%,
ground readability 10%. The [independent critique](reviews/u013-map-review.md)
scores the completed candidate **9.14/10**, reported **9.1/10**. The loop stops
after one scored implementation candidate, meeting 9/10. Earlier unscored
review feedback corrected compact labels and overlapping district pins.

No blocking issue remains in this map scope. Visible road-end seams, occasional
sign-panel overlap with the hero's upper body at a fork, and provisional works
entrance art remain nonblocking polish notes in the review. No map expansion is
warranted by the reviewed route or spacing evidence.

## Delivered behavior

Village lanes, craft/service roads and woodland tracks use continuous ground
footprints with different widths. The market and craft court have distinct
working ground. None of this changes mechanical road clearance or collision.

Four roadside signs guide the woodland fork, southern building/legacy split,
craft-yard fork and iron exit. They show only the nearest readable panel and
yield to saved property. Arrows indicate the next connected road segment.

**M** or clicking the minimap opens a paused local map with 17 named destinations.
The numbered legend groups services, crafting, resources, optional building
ground and campaign landmarks. Selecting a station replaces the yard marker;
choosing an ore deposit shows that deposit. Tracking provides a screen bearing,
not pathfinding, teleportation or automatic movement. Tracking is temporary UI
state; selecting “Follow journey objective” restores campaign guidance.

Locked and completed campaign locations reflect actual progression. AI-site
status does not close ordinary workbench or smelting services. Away from home,
the home minimap hides and the map explains its local boundary. Map controls
retain keyboard focus and pause behavior at 1440×900 and 900×700; canvas labels
render at their displayed size rather than shrinking with a fixed bitmap.

## Validation — September 26, 2026

Unit, medium and large retain [their documented sizes](testing.md).

| Size/check      | Command/scope                                                                                                                                           | Result                                                                                                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Unit            | `npm run test:unit`                                                                                                                                     | 420 passing across 29 files, including destination gates/bearings, connected sign legs, road hierarchy and preserved construction parcels.                                                       |
| Large           | `npx playwright test tests/e2e/map-guide.spec.ts tests/e2e/map-wayfinding.spec.ts tests/e2e/map-layout.spec.ts tests/e2e/controls.spec.ts --workers=1`  | 17 passing in 2.1 minutes, using isolated browser saves on localhost. Includes all four signs, actual gate interactions, save/reload, movement controls and map behavior at both desktop widths. |
| Medium          | No new integration boundary                                                                                                                             | No dedicated medium suite added or required for this local map pass.                                                                                                                             |
| Static/build    | TypeScript, ESLint, production build                                                                                                                    | Passing.                                                                                                                                                                                         |
| Visual evidence | Overview, village, craft fork, western/southern forks, iron exit, woodland approach, both works gate states, property yielding and both map-panel sizes | Fresh captures inspected; reproduction lives in the large tests. Prepared positions/property are fixtures, not an earned traversal.                                                              |

The Impeccable detector ran once over changed UI targets. Its only primary
warning concerns the existing health-meter width transition, outside this map
change. Palette/type/radius advisories compare the inherited game interface with
older design documentation; there is no new map-specific primary finding.
The independent map critic also reviews the new UI; a separate fresh finish
reviewer could not be spawned because the harness reached its agent limit.

Human route learning, perceived travel effort and play preference remain
unmeasured. Neither these checks nor the critique replace the pending
[human playtest](mechanics-playtest.md).
