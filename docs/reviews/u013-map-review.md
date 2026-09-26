# U013 compact-map review

## Scope and provenance

| Date       | Origin / role                     | Record                                                                                                                                                               |
| ---------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                      | Improve the map with a critique agent; expand only if more space helps the arrangement make sense.                                                                   |
| 2026-09-26 | Assistant implementation decision | Retain the 45×40 geometry and improve roads, junction guidance and destination identification. [U013 decisions](../map-wayfinding.md) records the boundary.          |
| 2026-09-26 | Independent assistant critic      | Inspect source, specifications, local unit results and fresh browser captures. The critic authored this review, but no runtime code, test driver or browser capture. |

**Candidate 1: 9.1/10 for the compact alpha map; exact weighted score 9.14.
No blocking finding remains. Stop after one scored candidate: the 9/10
threshold is met. Another expansion is not warranted by the present layout.**

This is a map-design assessment, not a new whole-game score or a claim of
finished environment art. The previous [U012 map score](u012-alpha-review.md)
remains a historical 8.8. U013 establishes the more specific rubric below,
before reviewing implementation. Its baseline totals **8.735**, reported as
**8.7**; the initial audit message's 8.75/8.8 arithmetic was corrected without
changing the component scores or weights.

## Fixed rubric

| Dimension                                 |   Weight | Baseline / 10 | Candidate 1 / 10 | Assessment                                                                                                                                                                                                                                                        |
| ----------------------------------------- | -------: | ------------: | ---------------: | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wayfinding and junction decisions         |      25% |           7.8 |              9.1 | Four junction signs follow actual road legs; M exposes 17 named destinations, stable numbered references and optional tracking. Screen directions and geographic north are explicitly distinguished.                                                              |
| Settlement, resources and story geography |      20% |           8.7 |              8.9 | Market and craft working ground read more clearly. Gathering, ore, building ground, woodland challenge and works retain their established relationships. The mountain-works entrance remains a functional alpha marker rather than an authored mountain landmark. |
| Reachable frontages and safety            |      20% |           9.5 |              9.5 | Existing collision-aware routes, service frontages and protected corridors remain intact. Signs add no collision, and neither tracking nor map selection bypasses campaign gates.                                                                                 |
| Compact travel and spacing                |      15% |           9.1 |              9.1 | The existing station spacing and open meadow fit current activities. No extra walking distance or empty land was added to solve an information problem.                                                                                                           |
| Player property and save continuity       |      10% |           9.6 |              9.6 | World geometry, stable identities and save schema remain unchanged. Decorative signs yield to saved buildings, including retained construction work.                                                                                                              |
| Ground scale and visual readability       |      10% |           8.2 |              8.6 | Continuous village, service and trail widths establish a useful hierarchy at overview and play zoom. Compact map numerals are readable after correcting canvas scaling. Some road-join seams and sign-panel occlusion remain minor polish opportunities.          |
| **Weighted score**                        | **100%** |       **8.7** |          **9.1** | **Exact totals: 8.735 → 9.14.**                                                                                                                                                                                                                                   |

Human wayfinding and enjoyment remain unmeasured. They are recorded separately,
not used as an automatic ceiling on the observable design score. Test counts
support reliability claims; they do not by themselves increase the design score.

## Findings and corrections

| Finding                                                                                                    | Correction and review result                                                                                                                                                              |
| ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Equal-width, tile-colored paths obscured the distinction between village lanes and peripheral tracks.      | Continuous world-space paths now use three widths. Market and craft working surfaces establish the inhabited center. Mechanical road and parcel-clearance boundaries are unchanged.       |
| Important route choices lacked destination information.                                                    | Woodland, southern, craft-yard and iron-exit signs name the destinations reached along their immediate connected road legs. Only the nearest board appears within reading range.          |
| The minimap's bare N did not establish its isometric orientation, and dots did not identify useful places. | Geographic north points upper right; the local map connects named destinations to numbered pins, identifies threats and exposes the selected destination's actual rules.                  |
| The first compact menu capture reduced map numerals to approximately seven screen pixels.                  | The canvas now renders at its displayed size and follows resize, retaining authored 12-pixel numerals. Refreshed 900×700 and 1440×900 captures confirm readable pins and visible actions. |
| A selected station could overlap its craft-yard cluster marker.                                            | Selecting a grouped station or ore deposit suppresses its cluster peers; the selected marker draws last while retaining its original legend number.                                       |
| Home coordinates could mislead players while in an encounter.                                              | The HUD home canvas is hidden away from home. Opening M explains the local-map boundary and supplies no false arena/refuge pins.                                                          |
| An Intelligence-stage station's Locked/Complete label could imply ordinary services were unavailable.      | Details distinguish the AI installation status from the still-available smelting or armor-maintenance service.                                                                            |

The compact-menu and source corrections above were integration findings before
the first scored candidate, not separate failed scoring rounds.

## Evidence inspected

The critic independently inspected the current source and these fresh local
captures in `test-results/`: `map-overview.png`, `map-village.png`,
`map-craft-yard.png`, all four `u013-*-fork.png` / `u013-iron-exit.png` junction
views, `u013-woodland-approach.png`, `u013-works-locked.png`,
`u013-works-liberated.png`, `u013-sign-yields-to-property.png`, and the two
`u013-map-1440.png` / `u013-map-900.png` menu views. Junction and approach
captures use normal play zoom. Positions, property and campaign gate states
were deliberately prepared; these are not newly earned campaign playthroughs.

- **Independent unit execution:** 39/39 checks across world layout, world
  migration, map presentation and world guide passed locally with no external
  network. An initial sandbox compiler-startup failure occurred before tests;
  the normal-access rerun passed.
- **Runner-reported unit execution:** 420/420 checks passed. The 39 independent
  checks are a subset, not additional distinct cases.
- **Runner-reported large execution:** 17/17 browser cases passed: four controls,
  four map-guide, six existing map-layout and three map-wayfinding cases. The
  critic inspected the source assertions and resulting captures rather than
  claiming independent browser execution.
- TypeScript, lint and the production build passed according to the runner.
  No medium test was required for this local presentation change. The existing
  [test-size policy](../testing.md) remains authoritative.

Coverage includes paused map reading, keyboard destination selection, cancel
and focus return, independent list scroll, tracking without movement, all
station menus, current campaign gate behavior, decorative signs yielding to
retained construction and save/reload continuity. The previous complete
campaign result remains [U012 evidence](../alpha-readiness.md); this pass does
not claim a new full campaign run.

## Interface finish check

The map panel inherits the established forest, brass and parchment interface.
Numbered markers encode a useful map-to-list relationship; they are not
decorative section numbering. The paused map task benefits from protected
keyboard focus. The named legend, selected explanation and tracking actions
remain distinct at both supported test sizes, with no observed content overflow.

The critic checked Impeccable's craft floor against source and the refreshed
captures. Declared map color pairs exceed the text contrast floor: secondary
text on the selected row is approximately 7.5:1, ordinary map numerals 12.0:1,
selected numerals 10.5:1 and compass text 8.3:1. This is a check of those actual
declared pairs, not an exhaustive accessibility certification. Keyboard focus,
disabled controls, empty away-home state and scrollbar styling use the existing
interface behavior or explicit map styles.

The runner's single detector pass reports design-token advisories and one
primary warning for the pre-existing health-meter width transition, outside
this change. It reports no primary map-interface finding. A separate reviewer
with no inherited task history was unavailable because the agent limit was
reached. This independent map critic supplied the finish check with that
limitation; it is not represented as a separate fresh-context review.

## Nonblocking limits

- At some road junctions, per-road outline/endcap painting leaves a visible
  pill-shaped seam. A future global outer-edge pass followed by road fills can
  merge these without changing traversal or property boundaries.
- A nearby sign board can cover the character's upper body while reading it.
  Feet and the adjacent path remain visible; only one board appears, and these
  junctions occupy protected roads. A later screen-aware board offset can reduce
  this occlusion without moving the sign or adding an interaction requirement.
- Terrain detail, mountain-works entrance art, broader village/Stonepass content
  and physical-device performance remain their existing production tasks. The
  current map's simple ground and functional entrance marker are not presented
  as finished environment design.

The user's first playthrough is still needed to measure unaided route discovery,
whether sign boards appear at a comfortable distance, and the feel of repeated
crafting/gathering trips. No new size, movement speed, resource price, XP reward,
boss rule or land-purchase requirement was introduced to improve this score.
