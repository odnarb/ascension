# T015 terrain-height review

## Result and scope

**9.3/10 for the T015 terrain foundation; exact weighted score 9.325. No required fix remains in this scope.**

| Date       | Origin / role                   | Record                                                                                                                                                                                                             |
| ---------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-09-26 | User request                    | Continue the queued implementation work with worker and critique agents.                                                                                                                                           |
| 2026-09-26 | Existing approved architecture  | [T015](../backlog/tickets/t015-unify-height-picking-movement-and-collision.md) requires one shared ground height for drawing, picking, movement and interaction, while preserving access to property and services. |
| 2026-09-26 | Assistant implementation choice | Add a 32-pixel iron upland and connecting stairs inside the existing 45×40 map. [Terrain-height notes](../terrain-height.md) record the layout and property-preservation rule.                                     |
| 2026-09-26 | Independent assistant critic    | Reviewed specifications, source, tests and browser captures. The critic wrote this report, but did not write runtime code, tests or capture scripts for T015.                                                      |

This is a bounded implementation review, not a new whole-game or finished-art
score. The painted terrain and chunk work in T016, the Stonepass connection in
T017, character animation and human play feedback remain separate. The review
stops after one scored candidate, following the integration corrections below.
Both WebGL and explicit Canvas-fallback captures have been inspected.

## Fixed rubric

The weights were established before the final source and visual review. Passing
test counts support reliability; they do not determine the design score.

| Dimension                                    |   Weight | Score / 10 | Assessment                                                                                                                                                                                                                                                                                     |
| -------------------------------------------- | -------: | ---------: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shared height, projection and picking        |      30% |        9.4 | Tile planes drive ground corners, object anchors, shadows, inverse picking and foreground terrain masks. Cliff-face clicks reject hidden ground. Flat projection remains deliberate for movement vectors and the separate campaign arenas.                                                     |
| Traversal and interaction consistency        |      25% |        9.3 | Exact terrain-edge checks block cliffs and diagonal corner cuts. Stairs connect both existing iron-road approaches. Gathering, construction, repair, storage, crafting and home combat respect terrain reach. A\* arrival checks the actual destination surface, not just its distance.        |
| Existing map, save and property continuity   |      25% |        9.5 | Coordinates and identities remain stable. Existing parcels and unfinished sites suppress the optional upland when their full footprint would cross a stair or cliff. Legal new elevated parcels retain the upland. Legacy migration and the local map consume the shared geometry.             |
| Visual grounding and stair/cliff readability |      20% |        9.0 | Feet, shadows, raised ore and a new field agree with the ground. Foreground terrain correctly hides lower legs. Stair marks follow the continuous incline, and the corrected sign stays clear of the traveler in both tested viewports. The terrain treatment is still a simple alpha surface. |
| **Weighted score**                           | **100%** |    **9.3** | **Exact total: 9.325.**                                                                                                                                                                                                                                                                        |

Human comfort and navigation feel are unmeasured. That uncertainty is recorded
separately rather than imposing an automatic ceiling on the observable result.

## Findings and corrections

| Finding                                                                                                                                                                                                                         | Correction and review result                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A path could initially accept an endpoint within interaction range even when a cliff separated it from the fixture.                                                                                                             | Every arrival branch now checks terrain continuity to the actual goal. A focused test requires the stairs for a nearby target across a cliff and rejects an isolated raised target.                                                                            |
| Preserving only a building's center could leave its footprint or approach crossing the new cliff. New construction could also remove the optional upland after placement.                                                       | The preservation and new-placement checks use the full 1.5-tile margin, including unfinished property. Old property takes priority; invalid new sites are rejected before materials are spent. Clear upper parcels remain valid.                               |
| Drawing all terrain beneath actors could let a lower traveler paint over the raised foreground.                                                                                                                                 | Height- and depth-clipped terrain polygons mask lower actors, shadows and relevant fixtures. The lower-cliff capture shows the legs hidden by the raised top, while the elevated captures retain complete grounded actors. This adds no second walkable layer. |
| Gathering fragments and fixture shadows could inherit elevated screen Y as draw depth, placing them behind their source. Incidental floor marks could float over stairs.                                                        | Draw depth now stays on the base isometric plane while position uses height. Gathering bursts receive that depth, and incidental ground decoration is omitted on stairs.                                                                                       |
| The compact stair capture showed the automatic iron sign covering most of the traveler.                                                                                                                                         | The sign moves above the traveler when the visible board overlaps the traveler's clearance rectangle, then returns to its normal anchor when clear. Refreshed 1440×900 and 900×700 captures show a visible traveler and stair surface.                         |
| The first sign fix and its numerical assertion used container bounds, which omitted the painted Graphics board and produced a false pass.                                                                                       | Runtime avoidance and the browser assertion now measure the complete authored board rectangle. Independent screenshot inspection, not that first passing assertion, established the correction.                                                                |
| Phaser's inverse GeometryMask applies only in WebGL, while the game's automatic renderer can fall back to Canvas. The first custom fallback passed state assertions but rendered masked sprites at the wrong size and position. | Screenshot review rejected that result. The Canvas override now restores the incoming transform after clipping. A transform-preservation check passes, and refreshed lower-cliff and plateau captures show correctly placed sprites and ground occlusion.      |

The fixes above happened before final scoring. No score was awarded for an
uninspected intermediate sign fix.

## Evidence

The critic independently read the ticket and terrain rules, the shared terrain
and spatial-query modules, home-world integration, interaction gates, property
preservation, local-map changes, migration and relevant test cases.

Visual inspection covered these normal-play-zoom files in `test-results/`:

- `terrain-stairs-1440.png` and `terrain-stairs-900.png`, including refreshed
  captures after the complete sign-board correction.
- `terrain-lower-cliff.png`, showing foreground occlusion of the lower traveler.
- `terrain-elevated-field.png`, showing a correctly selected raised field and
  retained construction work.
- `terrain-elevated-ore.png`, showing grounded depletion and its shadow.
- `terrain-preserved-property.png`, showing the retained cottage on the flat
  compatibility layout.
- `terrain-canvas-lower-cliff.png` and `terrain-canvas-plateau.png`, including
  refreshed captures after correcting the Canvas sprite transform.

Execution results below were reported by the main runner and test worker; the
critic reviewed their implementation and visual evidence rather than claiming
an independent rerun:

- **Unit:** 495 passing tests across 34 files, including 51 new checks for
  height, spatial queries, interaction reach and preservation.
- **Medium:** 4 passing existing tracker checks. These cover the local
  Markdown/HTTP-handler boundary; T015 introduces no game network service.
- **Large:** The final confirmation passed all 10 checks: 6 dedicated terrain
  cases and 4 map-guide cases. The terrain cases exercise real movement,
  cliff/corner/jump rejection, wall picking, placement, gathering, storage and
  reload at the relevant prepared positions. A separate seventh terrain case
  then passed with the actual Canvas renderer, a transform-preservation probe,
  and lower/upper-ground captures inspected by both the worker and critic.
- The main runner also reported **40/40 broader large regressions passing**:
  construction 2, controls 4, equipment 4, game 16, gathering 8 and map layout 6.
  Across those checks, map guide 4 and terrain 7 (including Canvas), the final
  evidence covers **51 distinct passing large tests**. This reported aggregate
  does not change the independently reviewed score.
- Final typecheck, lint and the production build passed after the Canvas fix.

Browser saves were deliberately prepared to expose edges and older property.
These are behavior checks, not newly earned campaign playthroughs. Test sizes
follow the [project testing rules](../testing.md).

## Remaining boundaries

The optional upland deliberately disappears for an older parcel that crosses
its stair or cliff footprint. That is a documented compatibility tradeoff, not
a relocation or data loss. It does not waive T003's revision requirement for
future layout changes that invalidate saved positions.

The Canvas captures retain a black water/background instead of the WebGL teal.
The pre-existing ground code calls `fillGradientStyle`, which the installed
Phaser source marks WebGL-only. Renderer parity for that surface presentation
belongs with T016; this review does not claim the two renderers look identical.

The shared A\* helper is available to route callers; existing wildlife still
uses local steering. The review does not claim new tactical navigation. Terrain
art, larger regional connections, physical second-device performance and the
player's feedback on stair feel remain future work. None is an unclosed T015
correctness finding.
