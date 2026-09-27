# World and Regions

**Status:** current bounded overworld, retained world-design requirements, and labeled expansion proposals. The [master](story-and-progression.md) governs setting and progression. The much larger recovered region and regional proposals remain future scope.

## Current overworld — September 24, 2026

The live home map is **45×40 tiles**, or 1,800 tiles: exactly twice the former
30×30 area. Tile and character scale remain unchanged. [Map decisions and review](map-layout.md)
attribute the request and dimension interpretation separately. `src/world.ts`
owns the rectangular bounds, service coordinates, roads and campaign landmarks.

The western residential lane connects to a central market/hearth and eastern
craft yard. Smelting and tanning occupy the yard's outer edge. Woodland, the
northeastern iron/stone district and southern homestead clearings sit outside
the working village. The southwestern route reaches the regional boss and
mountain works; the legacy stone remains southeast of the village. Encounter
and refuge spaces retain their own local coordinates.

World revision 2 and the current save version 12 preserve existing progress through the
[world migration contract](save-compatibility.md#current-checkout-boundary).
This local expansion does not deliver the recovered Stonepass canyon, additional
settlements, height/chunk rendering or the 10× proposal below.

The [September 26 map readability pass](map-wayfinding.md) retains those bounds
and all fixture/parcel coordinates. Broad village lanes, narrower service roads
and woodland tracks distinguish routes; junction signs point along connected
road legs. **M** opens a named map with destination tracking and campaign gate
status. Bearings use screen directions; geographic north is upper right.

## Setting and scope

The player begins poor in an established, relatively modest civilization. Metalworking, farming, masonry, trade, and ordinary institutions exist; iron is known. Existing towns, cities, governments, and racial capitals can belong to the opening setting. A small cottage, basic tool, or local ruin does not define the whole world's technological age.

The recovered playable-slice specification describes one coherent human region and a dwarven canyon approach, with bounds **−20 through 61** and a stated dry-land envelope of **−18 through 59**. These are historical specification bounds, not the current runtime map. Not every point inside that envelope is necessarily reachable land. Its populated racial capitals and broader dungeon/region content remain future work; the bounded [campaign POC](campaign-poc.md) now supplies the mechanical boss path.

The design priority is a convincing connected region before populating the entire settlement network. The master does not authorize replacing the rendering engine; technical assumptions in this pack describe the supplied prototype only.

## Ember Glen

Ember Glen is primarily human. Its longhall anchors the north end of the main lane. Homes occupy the western residential lane; the market and herb/potion shops occupy the north market lane. The craft yard is east of the forge, with the stable and paddock near the south entrance. Crops occupy the southern farm belt.

Borin the dwarf smith, Ash the beastkin hunter, and Nim the gnome tinker visit the trading area beyond the south gate. Toren is the general merchant, Mira the grower, Eira the herb seller, and Sigrid the potion seller. Their shop mechanics are in [items and equipment](items-and-equipment.md).

The street-plan requirements are practical: homes face a quieter lane, shops face the market, and doors and workspaces remain reachable. Place the smelter and tanning rack at the craft yard's outer edge, away from homes and the well. Keep the stable approach and visiting-trader forecourt clear. Fields and pasture belong outside the inhabited center; reserve usable homestead sites for the player.

Position structures by occupied footprint, door, frontage, and yard, not sprite center alone. Gates, bridges, entrances, road junctions, and paths must connect. Gatherable trees, boulders, bushes, and decoration must not obstruct inhabited yards or access routes. Scenery yields to existing player structures.

## Roads, waterways, and resource districts

Documented roads connect Ember Glen, Brackenwood, Sunmead, Tinwater, and the mountain approach. Signs identify the quarry road, forest trail, farms, and Stonepass approach. Streams follow eastern low ground and a tributary gully, with bridge crossings where roads cross water.

For the current playable map, the three former copper deposits supply iron, supporting iron weapons and armor after leather. The expansion moves them into the iron district while retaining their stable legacy IDs and saved recovery state. There is no live copper or tin deposit supply. The broader regional plan previously proposed copper in northeastern hills and tin in the southeastern valley; those future districts do not override this opening decision. Stone is concentrated near rocky districts, quarries, outcrops, and streambeds. Timber and plants occupy woodland and meadow margins. Modest accessible wood and loose stone remain near the starting settlement.

Resource placement is gameplay-oriented geography, not a mineral simulation. The current opening iron source is the replaced deposits, with processing at the public smelter and crafting at the public forge. Broader mineral districts and access remain future planning; they are not campaign rules that civilization has yet to discover a metal.

## Stonepass approach

The documented canyon has two stair sections, an intermediate landing, and an upper pathway at 96 pixels of elevation. A closed monumental gate and two protected guards terminate the route. Tall impassable rock faces frame it; anchored braziers emit flame and smoke. The gate interior is not playable.

The gate asset is rendered at 400 world pixels wide after alpha trimming. Height, mouse picking, drawing, feet/shadows, and traversability share one height function. The playable surface is single-valued at each map coordinate; overlapping upper and lower routes are not implemented.

The broader dwarven direction is a modest surface presence and a main city inside the mountain. The underground city, additional overlapping routes, and their transition/scene structure remain future work.

## Wildlife and safe areas

Wildlife lives outside the protected village and farm area. Three boar territories occupy forest hollows, with bounded pursuit and habitat containment. Each boar participates in combat, saving, safe-rest checks, health bars, and the minimap.

The [current three-boar implementation](independent-wildlife.md) keeps the
original (35, 27) home and adds provisional homes at (20, 5) and (5, 25).
These do not define final regional habitat widths. New animals wait for a
safe, off-camera first appearance; old damage and remains survive conversion.

Retained habitat requirements: no wild-animal or hostile spawning in villages, paddocks, active farms, or protected approaches. Validate connected movement paths as well as spawn positions. Forest animals wander and flee within connected habitat or designated meadow edges. Boars return to their territory after limited pursuit and cannot be led into town.

Starter roads have wider protected corridors. Distant roads may pass near danger, but animals do not respawn on roads, on camera, or beside the player. Use stable actor/spawn-group IDs, regional population caps, cooldowns, and valid reachable ground. Visible actors return home by walking rather than teleporting.

**Proposals:** begin tuning with a 12-tile buffer beyond the village/farm boundary; add readable tracks, disturbed bushes, and clearings so a forest hunt is deliberate. The exact buffer is not a fixed campaign rule.

## Proposed regional skeleton

Directions use north-up planning even though gameplay presentation is isometric. These names and detailed extents remain provisional; several districts already appear in the documented slice, but the table is not a claim that every settlement is populated.

| District                   | Landscape and purpose                               | Resources / settlement direction                                                                        |
| -------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Elderwood, northwest       | Mature forest, clearings, stream crossings.         | Timber, herbs, berries, deer, foxes, rabbits; proposed elven Willowreach in its own protected clearing. |
| Greyspine, north/northeast | Ridge, terraces, cliffs, readable mountain pass.    | Quarry stone and deeper workings; dwarven Stonepass at the mountain foot.                               |
| Copper Hills, east         | Rocky foothills below the ridge.                    | Copper and stone; outbound road toward a future orc settlement.                                         |
| Ember Glen, center         | Sheltered grassy river-terrace valley.              | Human settlement, gardens, nearby starter resources, domestic horses.                                   |
| Brackenwood, southwest     | Dense woods, scrub, hollows, secluded glens.        | Main boar habitat, timber, woodland gathering; separate from the protected approach.                    |
| Tinwater, southeast        | Tributary valley, gravel banks, lower rocky slopes. | Tin workings and river stone; wildlife outside farm buffers.                                            |
| Sunmead, south             | Pasture, fields, bridge, outbound trade road.       | Grain and produce; reserved direction for a halfling village.                                           |

Proposed routes include a clearing-following trail to Willowreach, a quarry road through Copper Hills to Stonepass, a southern farm-road river crossing through Sunmead, and a linking trail that creates a loop. Optional ruins and hunting tracks can branch off. Roads follow valleys, bridges, and passes rather than cutting directly across cliffs.

## Expansion scale and settlement direction

**Proposal, not a confirmed dimension:** interpret the requested 10× expansion as ten times playable land area, approximately 60,000 reachable land tiles from the supplied 5,971-tile baseline. An approximately 260×260 envelope is a starting point with room for water and mountains. Ten times both dimensions would instead make 100× the area. The scope choice remains open.

Keep tile and character scale. Lay out mountains/drainage, valleys, settlements, roads, resource belts, habitats, and scenery in that order, using deterministic variation inside a deliberate regional skeleton. Size should support journeys and distinct local economies, not empty distance.

User direction calls for one major castle/city and two smaller villages per region, a distinct major city for each race, human stone-castle architecture, larger mountains, small streams in gullies, and lookout towers at passes.

**Recommended interpretation:** define a region as a cultural territory containing several terrain districts, not every named forest or glen. Seven racial territories would then imply seven capitals and fourteen villages, or 21 settlements. That territory interpretation and rollout remain proposals. Supporting villages can serve complementary food/logistics and industry roles. Other cultures should have distinct silhouettes rather than duplicate a human castle.

Shape ridges and gullies before waterways. Use tributaries, dry gullies, selected falls, crossings, and bridges without making every short journey an obstacle course. Foreground cliffs may need visibility cutaways/fading. Place towers where they overlook approaches, trade crossings, borders, or signal routes.

## Proposed journey targets

| Destination                 | Uninterrupted real active travel |
| --------------------------- | -------------------------------- |
| Starter gathering           | 30–60 seconds.                   |
| First forest hunt or quarry | 1–2 minutes.                     |
| Nearest other village       | 3–5 minutes.                     |

Tune against actual route lengths and walking speed. Longer routes need landmarks and decisions. The 20:1 calendar does not multiply travel time or movement speed. Fog of war and eventual fast travel remain open.

## Dungeons and regional stakes

Dungeons and major threats should connect to local places: mines, ruins, workings, routes, resources, and settlements. A regional mini-boss carries Veyr's power; victory frees the affected region, grants a significant reward, and visibly changes local conditions without ending the age.

The age-ending boss obstructs the next technological breakthrough and initiates the non-final transition on defeat. Local route/resource recovery must not be confused with that campaign-wide trigger. Exact entrances, first dungeon, encounter roster, required mini-bosses, and regional-state changes remain open. Do not introduce random boss spawns in protected village approaches.

## World-editing and validation requirements

Use stable IDs for regions, roads, resources, habitats, actors, and player parcels. Version the world layout independently of save schema. When terrain changes obstruct a saved parcel, preserve ID, ownership, condition, contents, and project progress; relocate deterministically to nearby safe ground only when needed, and report it to the player. Never silently remove a house.

Verify connected journeys, doors/gates, bridges, cliffs, resource access, habitat containment, safe spawning, performance across chunks, and save continuity. [Terrain rendering](terrain-rendering.md) and [save compatibility](save-compatibility.md) own the detailed contracts.
