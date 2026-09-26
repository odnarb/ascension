# Terrain Rendering and Navigation

**Status:** documented prototype implementation and retained consistency requirements. These are subsystem details, not a new engine specification. Story and progression remain governed by the [master](story-and-progression.md).

**September 26 delivery:** [T015's shared height model](terrain-height.md) adds
the first raised iron shelf and stairs to the current 45×40 map. Its record owns
the implemented geometry, saved-property rules and verification. The material
atlas and chunk system described below remain T016 requirements; they are not
present in this checkout. Stonepass and wider regional terrain remain T017/T018.

## Continuous ground materials

Ground uses the painted meadow grass, woodland leaf litter, moss, gravel, mud, and water atlas at `public/assets/terrain-materials.png`. The source is an opaque 1536×1024 atlas, three columns by two rows. Material weights vary continuously, and grass/moss grading should meet plant contact edges without visible tile diamonds.

The material image remains unchanged. Runtime texture sampling, mirrored repetition, masking, and projection produce the world floor. Paths, flowers, bushes, resources, buildings, and actors remain separate layers.

## Chunks and caching

| Parameter              | Documented value                                      |
| ---------------------- | ----------------------------------------------------- |
| Chunk footprint        | 8×8 tiles.                                            |
| Material sampling      | 40 material pixels per tile.                          |
| Mask overscan          | One tile.                                             |
| Projected chunk output | 644×604 pixels, including elevation and edge padding. |
| Retained cache target  | 48 chunks, or the visible working set when larger.    |

Each chunk blends six material masks into a local bake. Mirrored swatches use shared world-space offsets so material phase stays consistent at chunk edges. Overscan supplies neighboring samples for filtering; textured terrain triangles project the bake onto the height field.

The camera requests nearby chunks. Zoom and redraw reuse cached textures. The oldest hidden chunks release their Phaser textures when the cache exceeds its target; deterministic regeneration restores evicted terrain. Do not bound the cache below the visible working set.

## Height, picking, and traversability

Drawing, feet, shadows, mouse picking, and movement use the same height data. The canyon floor, stairs, upper route, impassable rock faces, and bridge/stair marks align to those surfaces.

A\* navigation checks terrain edges and diagonal corners. Spatial buckets bound static-resource collision queries. The shared A\* route helper and direct movement use the same checks. Existing wildlife still uses local steering; distant movement culling remains a later performance requirement, not a complete distant-economy or civilization simulation.

The documented representation has **one walkable surface per map coordinate**. Overlapping elevated and lower walkways are not implemented. Sprite draw order alone cannot provide a second traversable surface.

**Proposal only if overlap becomes necessary:** explicit surface/level IDs and connections would need matching picking, navigation, collision, combat, and occlusion behavior. The need and representation are open decisions, not additions made by this pack.

## Ground contact and composition

Alpha-trim static resources and buildings to their visible ground-contact edge. Place contact shadows beneath footprints. Decoration is deterministic and nonblocking, draws below actors, and avoids occupied station/resource/player-parcel footprints.

Resource soil bases and plot centers determine placement. Paths use a flat 2:1 ground footprint. Terrain changes must preserve access to doors, stairs, gates, and bridges, rather than simply raising sprites above otherwise flat collision.

Character gait uses projected ground travel without elevation offsets. The animation selector and terrain height must not disagree on facing or foot contact; [art and animation](art-and-animation.md) specifies the actor contract.

## Validation

Check seam-free material alignment, repeated cache eviction/regeneration, zoom reuse, elevated picking, stairs, diagonal corner rejection, cliff barriers, shadow/foot grounding, and connected road routes. Verify protected areas and parcel relocation through save/reload.

The wider land expansion, overlapping walkable levels, and underground city remain future work. Physical LAN-device performance remains unverified. The original documentation pack supplied no fresh runtime evidence; [T015's verification](terrain-height.md#verification) records the later height-specific checks.
