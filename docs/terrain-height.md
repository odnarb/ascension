# Shared terrain height

[T015](backlog/tickets/t015-unify-height-picking-movement-and-collision.md)
adds height inside the current Phaser map. The [terrain rules](terrain-rendering.md)
own the single-surface model. The painted terrain atlas and chunk streaming remain
in T016; the Stonepass connection remains in T017.

## Decisions and origin

| Date       | Origin                          | Decision                                                                         | Explanation                                                                                                                                                             |
| ---------- | ------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-09-26 | User request                    | Implement the next queued item.                                                  | T015 is the first queued ticket with its prerequisite, T003, complete. No saved priority overrides it.                                                                  |
| 2026-09-26 | Existing documented rules       | One walkable surface per coordinate.                                             | Drawing, picking, feet, shadows and traversal share height data. Stairs connect levels; cliffs and blocked corners cannot be crossed on foot.                           |
| 2026-09-26 | Assistant implementation choice | Raise a small iron upland by 32 screen pixels, within the existing 45×40 bounds. | [Layout](#layout) places stairs on the established supply road and keeps the village level. This is first-pass geometry, not a new regional design or balance approval. |
| 2026-09-26 | Assistant compatibility choice  | Saved property takes priority over the optional height overlay.                  | [Saved property](#saved-property) preserves exact coordinates and possessions without a new save format or relocation.                                                  |

## Layout

Integer world coordinates are tile centers. The raised shelf covers cells
x=38–42, y=6–20. Stairs cover x=36–37, y=9–12, rising continuously from x=35.5
to x=37.5. This carries both the main iron road and its northern spur. The craft
yard, village, boss clearing and southern building ground keep their existing
level surface. Existing fixture identities and coordinates stay the same.

The new geometry uses the existing floor colors. Cliff faces and stair marks
describe the actual height model. A\*, direct movement and interaction reach use
the same edge checks. Static resource queries use nearby spatial buckets.

Flat projection remains available for movement vectors, animation stride and
the separate campaign arenas. Ground projection subtracts local height for home
world objects. Height-aware picking rejects visible cliff faces instead of
guessing a build site behind them.

## Saved property

The occupied footprint includes a 1.5-tile margin around each saved building or
field, including unfinished sites. If that area would cross a cliff or stair,
the optional shelf is omitted for that world's property layout. A parcel fully
on the level shelf stays there, with its building and approaches at the same
height. No building, player, return anchor, resource or remains is moved by this
overlay. Existing routes still connect the shelf through the stairs.

New placement checks the entire footprint against the current terrain before
spending materials. A new building cannot cross a cliff and make the shelf
disappear after placement. New, clear parcels on level elevated ground remain
eligible under the ordinary placement rules.

This is a narrow backward-compatible overlay on world revision 2. It does not
change the save's world revision or introduce a general exception to T003:
future changes that relocate objects or invalidate saved positions still need
an explicit layout revision and migration.

## Verification

Checks use the [documented test sizes](testing.md). The September 26 full unit
run passes **495 tests across 34 files**, including 51 new height, spatial,
interaction and preservation checks. The tracker medium suite passes **4/4**;
it exercises the existing local Markdown/HTTP-handler boundary, not a new game
service. Typecheck, lint and the production build pass.

The seven dedicated large browser checks pass with prepared isolated saves and
real controls. They cover stair ascent/descent at 1440×900 and 900×700, blocked
cliff/corner/jump crossings, visible-wall picking, elevated field placement and
saved work, inaccessible/elevated ore, depleted-resource shadows and preserved
cottage storage. The Canvas case explicitly selects the fallback renderer,
checks transform preservation and verifies visible lower/upper actors. Four
existing map-guide cases also pass. Another **40 gameplay regressions** pass
across construction, controls, equipment, general gameplay, gathering and map
layout: **51 distinct large tests passed in total**. These fixtures establish
behavior, not earned progression or human difficulty.

The first visual review found the iron-junction panel covering the traveler on
compact screens. The panel now moves above the traveler when their bounds
overlap. Terrain masks also hide lower feet and shadows behind raised ground;
they leave same-level and foreground actors visible.

The [independent critique](reviews/t015-terrain-height-review.md) scores this
bounded terrain foundation **9.3/10** (exact 9.325), with no required fix left.
It records the failed intermediate sign-bounds and Canvas-transform checks
and their confirmed corrections. WebGL and Canvas use the same terrain masks.

Human feedback, terrain artwork/chunk streaming, Stonepass, overlapping levels,
and physical second-device performance remain separate work. The shared A\*
helper is ready for route callers; current wildlife retains its local steering.
