# Depleted resource artwork

Generated September 26, 2026 with the built-in imagegen tool for T009. These are new sibling assets; the source artwork is unchanged. Each final PNG is a byte-identical copy of the generated output, retaining its native RGBA alpha. No background removal, cropping, resizing, or pixel editing was applied.

The five sprites were visually checked against the existing painted atlas, iron deposit, herbs, and berries. They preserve the upper-left light, detailed painted materials, and three-quarter isometric ground plane. Depletion is shown through the object itself: cut wood, reduced rock, cut stems, or missing fruit. Gameplay, gathering rules, and collision are outside this asset change.

## Files and grounding

All files are **1254×1254 RGBA**, with alpha spanning 0–255. Bounds below use alpha ≥8 to describe visible artwork; very faint generated alpha outside those bounds is preserved. Bounds are `[left, top, right, bottom)` in source pixels. Origins refer to the center of the ground footprint, not the lowest painted pixel. Origin and display-width suggestions need confirmation in the integrated game.

| Asset                                                               | Visible bounds       | Suggested origin | Suggested canvas width in world pixels |
| ------------------------------------------------------------------- | -------------------- | ---------------- | -------------------------------------: |
| [depleted-tree.png](../public/assets/world/depleted-tree.png)       | 76, 347, 1185, 1022  | 0.50, 0.70       |                                     64 |
| [depleted-stone.png](../public/assets/world/depleted-stone.png)     | 149, 448, 1144, 967  | 0.50, 0.69       |                                     86 |
| [depleted-iron.png](../public/assets/world/depleted-iron.png)       | 52, 368, 1202, 952   | 0.50, 0.66       |                                     84 |
| [depleted-herbs.png](../public/assets/world/depleted-herbs.png)     | 196, 465, 1130, 1122 | 0.51, 0.82       |                                     42 |
| [depleted-berries.png](../public/assets/world/depleted-berries.png) | 116, 249, 1128, 1097 | 0.50, 0.84       |                                     64 |

## Generation prompts and provenance

### depleted-tree

Fresh cut pine stump, spreading roots and restrained moss; no standing foliage.

Source reference: [public/assets/painted-atlas.png](../public/assets/painted-atlas.png). Generated output: `exec-15117b7f-a186-44ba-9bd2-c77f6413ddd7.png`. SHA-256 of the unchanged workspace copy: `168aa9ae4e3e511931fecde8fd44c7356762bbc745cf5eebadc396b5e0547a1d`.

Final prompt (built-in imagegen):

Use case: precise-object-edit. Asset type: one depleted-resource map sprite for Ascension, a grounded northern medieval fantasy RPG. Produce exactly one standalone sprite as a new sibling variant, never an atlas or comparison panel. Match the reference's high-fidelity hand-painted realistic materials, restrained warm upper-left light, crisp readable silhouette, three-quarter isometric camera and 2:1 ground-plane perspective. Square canvas with generous transparent margins, entire object and base visible. GENUINELY TRANSPARENT RGBA BACKGROUND with clean alpha; preserve natural edge detail and at most a very subtle short contact shadow. No opaque backdrop, checkerboard graphic, scenery, terrain tile, soil island, environment, text, labels, UI, frame or watermark. Do not include tools, characters, loot, glow or floating particles. Input image is a source-art reference: use ONLY the pine tree in its upper-left cell, matching its brown bark and spreading roots; discard every other atlas object and the colored background. Primary request: its freshly felled, exhausted resource state. A single low sturdy pine stump with an irregular chopped top, pale warm wood grain and visible growth rings, dark rough bark, five spreading root buttresses with restrained moss. The standing tree, foliage and branches are gone. No detached logs or timber pile. Low broad silhouette; stump and roots occupy about 70 percent canvas width, with ground contact near 82 percent canvas height. It must remain recognizably a stump at 55 pixels wide.

### depleted-stone

Low spent gray rock fragments with pale fractured edges and no valuable veins.

Source reference: [public/assets/painted-atlas.png](../public/assets/painted-atlas.png). Generated output: `exec-bd3f9f43-a62f-4dd3-b004-ea2a446e8247.png`. SHA-256 of the unchanged workspace copy: `91fdd913da418cd94586ee948c782e8af613015a724e8957d3181d89ff52feeb`.

Final prompt (built-in imagegen):

Use case: precise-object-edit. Asset type: one depleted-resource map sprite for Ascension, a grounded northern medieval fantasy RPG. Produce exactly one standalone sprite as a new sibling variant, never an atlas or comparison panel. Match the reference's high-fidelity hand-painted realistic materials, restrained warm upper-left light, crisp readable silhouette, three-quarter isometric camera and 2:1 ground-plane perspective. Square canvas with generous transparent margins, entire object and base visible. GENUINELY TRANSPARENT RGBA BACKGROUND with clean alpha; preserve natural edge detail and at most a very subtle short contact shadow. No opaque backdrop, checkerboard graphic, scenery, terrain tile, soil island, environment, text, labels, UI, frame or watermark. Do not include tools, characters, loot, glow or floating particles. Input image is a source-art reference: use ONLY the rough gray rock in its upper-middle cell for stone texture and angle; discard all other atlas subjects and the colored background. Primary request: a spent stone-gathering outcrop reduced to a few low broken gray stone slabs rooted at the original site, visibly much shorter and less substantial than a full boulder. Three or four irregular squat fractured pieces with chipped pale edges and dark gray faces, tiny grit at their feet, minimal moss. NO orange/gold veins or exposed valuable mineral, no giant boulder, no crater or hole. Sparse low broad silhouette, about 70 percent canvas width with ground contact near 82 percent canvas height. Readable at 60 pixels wide.

### depleted-iron

Shorter broken charcoal rock with dull rusty traces, matching the iron deposit.

Source reference: [public/assets/iron-deposit.png](../public/assets/iron-deposit.png). Generated output: `exec-ad90d19f-d73a-46c4-b6f2-74e3b3c28ef3.png`. SHA-256 of the unchanged workspace copy: `996b3ba26551c62290c777cd167ed013e93e5aeea0395780a787d32b2458734a`.

Final prompt (built-in imagegen):

Use case: precise-object-edit. Asset type: one depleted-resource map sprite for Ascension, a grounded northern medieval fantasy RPG. Produce exactly one standalone sprite as a new sibling variant, never an atlas or comparison panel. Match the reference's high-fidelity hand-painted realistic materials, restrained warm upper-left light, crisp readable silhouette, three-quarter isometric camera and 2:1 ground-plane perspective. Square canvas with generous transparent margins, entire object and base visible. GENUINELY TRANSPARENT RGBA BACKGROUND with clean alpha; preserve natural edge detail and at most a very subtle short contact shadow. No opaque backdrop, checkerboard graphic, scenery, terrain tile, soil island, environment, text, labels, UI, frame or watermark. Do not include tools, characters, loot, glow or floating particles. Input image is the undepleted iron outcrop to match. Primary request: its exhausted variant after the mineable iron has been removed. Preserve the rock family's charcoal-gray fractured texture, muted rusty brown traces and overall ground-footprint direction, but reduce the tall outcrop to a sparse low cluster of angular broken rock stubs and shallow chipped remnants. Mostly dull spent rock; a few thin rusty scars suggest its original identity, but no rich exposed ore seams, metallic glints, crystals or harvestable pile. Clearly shorter and less substantial than the original deposit. About 75 percent canvas width, ground contact near 82 percent canvas height. Readable at 70 pixels wide.

### depleted-herbs

Cut sage stalks and a few basal leaves; all flowering sprigs removed.

Source reference: [public/assets/world/herbs.png](../public/assets/world/herbs.png). Generated output: `exec-6ce63291-d9f8-462a-9640-ed522dbb5e11.png`. SHA-256 of the unchanged workspace copy: `3324a1468639db7568b3960db579e9ad5ee981ec86c180486f3fe61b540cca3f`.

Final prompt (built-in imagegen):

Use case: precise-object-edit. Asset type: one depleted-resource map sprite for Ascension, a grounded northern medieval fantasy RPG. Produce exactly one standalone sprite as a new sibling variant, never an atlas or comparison panel. Match the reference's high-fidelity hand-painted realistic materials, restrained warm upper-left light, crisp readable silhouette, three-quarter isometric camera and 2:1 ground-plane perspective. Square canvas with generous transparent margins, entire object and base visible. GENUINELY TRANSPARENT RGBA BACKGROUND with clean alpha; preserve natural edge detail and at most a very subtle short contact shadow. No opaque backdrop, checkerboard graphic, scenery, terrain tile, soil island, environment, text, labels, UI, frame or watermark. Do not include tools, characters, loot, glow or floating particles. Input image is the original living sage-like herb patch. Primary request: its picked and temporarily depleted variant. Preserve its recognizable sage-green oval-leaf texture and modest root crown, but all tall flowering sprigs have been harvested. Show a short sparse rooted clump with 6 to 8 cleanly cut thin stalks at varied low heights and only a few small basal leaves, no purple flowers or flower spikes and no dense harvestable foliage. Living, recently picked, not dead or diseased. No loose harvested bundle. Compact airy silhouette about 65 percent canvas width, root contact near 82 percent canvas height. It must read as cut herb stubble at 45 pixels wide.

### depleted-berries

Living, sparsely leafed shrub with every red berry removed.

Source reference: [public/assets/world/berries.png](../public/assets/world/berries.png). Generated output: `exec-bfce0a26-0689-4d88-95d4-0937f1f05736.png`. SHA-256 of the unchanged workspace copy: `a7e33de370768a71f1191a2369e039ef0d1a36bce2f8254e282d6d26255c9d95`.

Final prompt (built-in imagegen):

Use case: precise-object-edit. Asset type: one depleted-resource map sprite for Ascension, a grounded northern medieval fantasy RPG. Produce exactly one standalone sprite as a new sibling variant, never an atlas or comparison panel. Match the reference's high-fidelity hand-painted realistic materials, restrained warm upper-left light, crisp readable silhouette, three-quarter isometric camera and 2:1 ground-plane perspective. Square canvas with generous transparent margins, entire object and base visible. GENUINELY TRANSPARENT RGBA BACKGROUND with clean alpha; preserve natural edge detail and at most a very subtle short contact shadow. No opaque backdrop, checkerboard graphic, scenery, terrain tile, soil island, environment, text, labels, UI, frame or watermark. Do not include tools, characters, loot, glow or floating particles. Input image is the original red-berry shrub. Primary request: its picked and temporarily depleted variant. Preserve the original shrub's warm brown woody trunk/root structure and serrated green leaf shapes. Remove EVERY red berry and fruit cluster. Show a compact sparse shrub with visible empty branch tips and a modest number of small muted-green leaves, visibly less leafy and shorter than the loaded original. Living and picked, not dead or diseased. No loose berries or fruit on the ground. Root contact near 84 percent canvas height, entire shrub visible with clear margins, about 70 percent canvas width. Readable at 65 pixels wide.
