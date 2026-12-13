# Art and Animation

**Status:** retained appearance/acceptance requirements, documented rendering details, and active asset references. No generation history or prompts are included. Narrative appearance and candidate motifs for Auren and Veyr belong to the [master](story-and-progression.md).

## Current checkout asset availability

Inspected September 12, 2026. The recovered documents contain references only.
Actual runtime images belong in `public/assets/`; no new PNGs were supplied
with the documentation.

These five files are present:

- `public/assets/adventurer-combat.png`
- `public/assets/adventurer-walk.png`
- `public/assets/painted-atlas.png`
- `public/assets/villager-skins.png`
- `public/assets/woodland-wildlife.png`

The expanded avatar, work, terrain, building, station, horse and prepared-atlas
files referenced later in this document are absent from the surviving checkout.
Preserve these references as requirements for recovery or rebuilding; do not
claim the associated artwork, rigs or approvals were restored by moving docs.

## Visual direction and scope

The supplied prototype uses detailed painted isometric fantasy art with grounded natural materials, readable silhouettes, consistent camera projection, and warm upper-left illumination. Buildings and resources are grounded by their visible footprint. Equipment changes statistics but does not currently replace the character's in-world clothing artwork.

The documented selection offers male and female human, elf, dwarf, orc, halfling, gnome, and beastkin appearances. Race affects stature; sex does not change statistics. Race-related gameplay advantages and their inheritance must follow the master rather than being inferred from a sprite.

This pack includes references, not the PNGs or a replacement renderer. No artwork has been generated, inspected visually, or approved as part of this documentation cleanup.

## One appearance across every action

Choose an approved reference for each race/sex/skin before editing. For the original male human, the authority is `public/assets/adventurer-combat.png`: **front recovery frame 3 and rear recovery frame 7**.

Retain the dark brown leather tunic, teal cloak, broad thighs, substantial boots, head size, and body mass. Preserve tunic color, brightness, saturation, material, and coverage; preserve cloak, trousers, boots, bracers, skin, face, hair, hood, belt, and props. Pale undersleeves exposed by a raised arm do not mean the tunic should become pale. Lighting can vary naturally with orientation.

Preserve head size, shoulder/torso/hip widths, thigh and calf thickness, boot size, limb lengths, and their ratios. Do not squeeze limbs to independent arbitrary widths or stretch every complete pose to equal bounding-box height. Bending, raised weapons, and foreshortening naturally alter bounds, not world scale.

Compare **every available pose** across walking, idle, jumping, melee, casting, chopping, mining, gathering, and building. Include front, rear, mirrored views, last-to-first loops, and transitions between actions. Side-by-side approved references and replayable contact sheets are required at game scale and enlarged scale. A selection portrait is not authority to redesign the combat reference.

Passing automated geometry, frame-coverage, or pixel tests does not approve an appearance. Update visual baselines only after comparing the changed art with its approved references and all other available actions.

## Male-human articulated movement

**Superseded December 12, 2026.** The hero now moves with the ranger sheet,
`public/assets/hero-ranger.png`, rendered from a rigged 3D model (see the
[character design brief](character-design.md)), and the HUD portrait, title
screen and journal use ranger portraits from the same model. Nothing in the
game uses `public/assets/adventurer-walk.png` or
`public/assets/adventurer-combat.png` any more; both files are still in the
checkout.

`src/adventurer-rig.ts` selects body, thigh, and boot pixels from the combat reference frames. Atlas ownership labels exclude neighboring sprites, and costume masks follow garment boundaries. The torso and limb cross-sections retain the combat frame's pixel scale; segment length alone changes with projected pose. Both front legs use the full-length boot to avoid distorting a foreshortened far boot.

| Rig parameter        | Documented value                                                         |
| -------------------- | ------------------------------------------------------------------------ |
| Walking views        | Eight front poses and eight rear poses.                                  |
| Leg phase difference | Half a cycle.                                                            |
| Joint lengths        | 16 and 17 logical pixels.                                                |
| Stride / foot lift   | Nine / five logical pixels.                                              |
| Projection           | Joints solved in a forward/vertical plane, then projected isometrically. |
| Bake resolution      | Four times world resolution.                                             |
| Logical cell size    | 96 pixels.                                                               |
| Frame indices        | 0–7 front walk; 8–15 rear walk; 16–17 standing; 18–19 held jump.         |
| Shared ground origin | 83/96.                                                                   |
| Runtime texture key  | `adventurer-walk`.                                                       |

The runtime key is generated from combat-source rigging; do not infer that it means loading a source PNG with the same name. Combat/work source PNGs and selection portraits are unchanged. Idle and jump preserve walking phase and mirrored-facing convention. The correction does not require persistent save state.

Unit checks cover opposite lead legs, a supporting foot, lifted passing poses at natural hip spacing, connected constant-length bones, loop closure, stable idle/jump selection, and transverse trouser/boot scale under affine transforms. These support visual review; they do not close [known issues](known-issues.md).

## Frame extraction and directional playback

Treat generated sheets as measured layouts, not guaranteed regular grids. Extract connected silhouettes, assign small detached accessories to the nearest body, reject fragments mistaken for complete poses, and add transparent gutters. Preserve source PNG pixels. Where used, packed canvases leave eight transparent pixels around each frame to prevent filtering bleed.

The male-beastkin source needs an explicit connectivity boundary at source x 250–285, y 710 to separate frames 13 and 17 while retaining both silhouettes. This is an active extraction detail, not a request for a new character design.

| Appearance group                       | Documented walk coverage                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------------------- |
| Most playable race/sex appearances     | Eight poses per front/rear view.                                                            |
| Female orc                             | Twelve poses per view from its six-column source; combat/work offsets follow 24 walk poses. |
| Wildlife: boar, doe, buck, rabbit, fox | Seven equally timed front poses and eight rear poses.                                       |
| Bay, grey, chestnut horses             | Eight poses per front/rear view.                                                            |
| Toren and Mira civilian skins          | Four poses per front/rear view.                                                             |

Use actual pose counts rather than truncating or padding to a universal count. Mirroring follows the source convention: character sheets use a right-facing convention while the Toren/Mira walking source uses left-facing views. Validate every skin instead of applying a shared assumption.

Gait advances by distance traveled, including brief interrupted movements. Stop/block selects idle, retains facing, and preserves phase. Use projected ground travel without height offsets so stairs do not reverse facing. Float-boundary wrapping must be deterministic. Hold a fixed per-character or per-row world scale rather than stretching individual frame bounds. Pause freezes animation.

## Active asset references

All paths below are relative to the game repository and are not included files in this pack. A filename documents usage, not artistic approval.

| Asset path or pattern                                                                | Documented role / handling                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public/assets/hero-ranger.png`                                                      | The hero in the world and campaign scenes since December 12, 2026. 720×960 RGBA: rows S, SE, E, NE, N, NW, W, SW, each a standing frame then 8 jog frames, in 80×120 cells with the feet at (40, 98). Layout in `src/hero-sprite.ts`. |
| `public/assets/hero-ranger-portrait.png`, `hero-ranger-preview.png`                  | Ranger head and shoulders (160×188) for the HUD portrait, and whole figure (512×512) for the title screen and journal; both RGBA, used from `src/style.css`.                                                                          |
| `public/assets/adventurer-combat.png`                                                | Male-human combat/casting and the approved front/rear appearance source. 1254×1254 RGBA; four melee front, four melee rear, four casting front, four casting rear poses.                                                              |
| `public/assets/adventurer-work.png`                                                  | Male-human chopping, mining, gathering, and building; four poses per action, 1254×1254 RGBA.                                                                                                                                          |
| `public/assets/avatar-<race>-<sex>.png`                                              | Other race/sex gameplay sheets and resident appearance sources. Documented source size 724×2172 RGBA; select actual layout, including the female-orc exception. Original male-human player movement uses the rig above.               |
| `public/assets/preview-<race>.png`                                                   | Separate high-resolution male-left/female-right character previews. Alpha-bound figures populate cached 768×896 canvases for selection and HUD, not enlarged animation frames.                                                        |
| `public/assets/villager-walk.png`                                                    | Toren front/rear and Mira front/rear walking, four poses per view.                                                                                                                                                                    |
| `public/assets/wildlife-front-v2.png`                                                | Boar, doe, buck, rabbit, fox front-view movement; seven actual columns.                                                                                                                                                               |
| `public/assets/wildlife-rear-v2.png`                                                 | Corresponding rear-view movement; eight poses per species.                                                                                                                                                                            |
| `public/assets/horse-bay-walk.png`, `horse-grey-walk.png`, `horse-chestnut-walk.png` | Three coat-specific directional walk sheets; eight front and eight rear poses per coat. All filenames in this cell use the `public/assets/` prefix.                                                                                   |
| `public/assets/painted-atlas.png`                                                    | Static tree, rock, cottage, and market artwork used by the prototype. Source cells that contain an actor are not authority over the active actor renderer.                                                                            |
| `public/assets/crafting-stations.png`                                                | Forge/anvil/bellows, workbench, grindstone, tanning rack, smelter, bedroll; measured nonuniform source regions.                                                                                                                       |
| `public/assets/world-progress.png`                                                   | Cottage construction and depleted-resource artwork; 1536×1024 RGBA.                                                                                                                                                                   |
| `public/assets/landscape-resources.png`                                              | Berries, herbs, copper, tin, ground detail, paths, legacy stone, and grain stages; 1122×1402 RGBA.                                                                                                                                    |
| `public/assets/terrain-materials.png`                                                | Opaque six-material terrain atlas, 1536×1024.                                                                                                                                                                                         |
| `public/assets/village-buildings.png`                                                | Hall, homes, specialist shops, stable, and entrance art; 1254×1254 with unequal building widths.                                                                                                                                      |
| `public/assets/village-palisade.png`                                                 | Single palisade segment with fire-basket anchor.                                                                                                                                                                                      |
| `public/assets/stonepass-gate.png`                                                   | Dwarven gate, 1536×1024 RGBA; alpha-trimmed, displayed 400 world pixels wide, entrance anchored to the upper path.                                                                                                                    |

The seven race keys are `human`, `elf`, `dwarf`, `orc`, `halfling`, `gnome`, and `beastkin`; sex keys are `male` and `female`. Confirm active references in the repository before removing assets. Documentation consolidation is not asset cleanup.

## Environmental registration and effects

Alpha trimming anchors trees, rocks, buildings, stations, and animals to visible ground contact. The bedroll uses its 88-pixel alpha-trimmed ground footprint rather than arbitrary sprite height. Paths are flattened to 2:1 ground footprints; crop soil bases align to tile centers.

The landscape atlas's per-column row cuts are:

```text
column 0: [0, 280, 561, 814, 1122, 1402]
column 1: [0, 280, 561, 841, 1122, 1402]
column 2: [0, 280, 561, 841, 1111, 1402]
column 3: [0, 280, 561, 841, 1110, 1402]
```

Do not replace measured boundaries with equal cuts without checking actual alpha gaps. The landscape indices are 0–3 resources, 4–7 vegetation, 8–11 paths, 12–15 legacy stone/ground details, and 16–19 grain growth.

Fire/smoke sources are normalized artwork anchors. Only visible chimneys and burning braziers emit; smoke expands and fades above its source. Forge/palisade flames flicker, smelter glow varies, and cottage smoke uses the visible left-roof chimney. Gate effects remain attached when the sprite is scaled or repositioned.

## Required animation review

Run the documented audit after animation, atlas, facing, movement, or actor-rendering changes:

```sh
npm run test:animations
npm run test:animations -- --grep 'rabbit|fox|horse'
```

There are 25 individually selectable appearance cases: 14 player choices, the human resident, Toren and Mira, five wildlife species, and three horse coats. The suite captures registered textures, origins, scales, front/rear cycles, and mirrored directions. Playable actors must visit every walk pose through actual scene movement on a clear road. Melee, casting, chopping, mining, gathering, and building receive separate clips.

Review output is documented at `test-results/animation-review/index.html`, including portable HTML players, contact sheets, per-appearance overviews, movement traces, and snapshots. The human-male player is `test-results/animation-review/human-male.html`; its audit is in `tests/e2e/animation-audit.spec.ts`. Keep approved combat references beside the replay, with game-size, 2×, and 4× views. Small wildlife previews are enlarged 6×. Use high-resolution strips rather than enlarged thumbnails.

Check every pose for complete limbs, tools, tails, antlers, stray fragments, handedness, facing, ground origin, stable scale, and transitions. For bipeds, trace each leg through contact, weight acceptance, passing beneath the hips, swing, and opposite contact. At half-cycle the opposite leg must lead. Passing poses require a lifted, bent moving leg beside the supporting leg. Review foot contact, weight transfer, and arm counter-swing.

For quadrupeds, trace all four legs through the species' gait. Review rabbit takeoff and landing separately. A sheet of unique images with the same leading leg throughout fails, even with passing pixel tests.

Only after the anatomical and appearance review, refresh an intentional baseline change:

```sh
npm run test:animations -- --grep '<appearance>' --update-snapshots
```

The pack preserves review requirements and documented test entry points; it does not claim these commands were run or the cast's movement is approved.
