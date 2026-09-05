# First-pass artwork

## Expanded overworld wildlife

Created with the built-in image generator and saved at
`public/assets/woodland-wildlife.png`. The 1254-by-1254 RGBA source is preserved.
The four equal cells contain doe, buck, rabbit, and fox; runtime alpha trimming
anchors each animal to its feet. Wildlife uses simple wandering and fleeing
motion with a small movement bob; dedicated walking frame sheets are future work.
Berries, herbs, and copper fixtures use code-drawn textures like the terrain.

Exact generation prompt:

Use case: stylized-concept. Asset type: production transparent sprite atlas for Ascension, an isometric painted fantasy RPG. One square RGBA PNG with genuinely transparent background. EXACTLY 2 columns by 2 rows, four equal cells, generous transparent gutters and margins. Top left: graceful tawny deer doe. Top right: tawny buck with branching antlers. Bottom left: small brown wild rabbit with upright ears. Bottom right: rust-red fox with bushy white-tipped tail. Exactly one full-body animal per cell, all facing diagonally down-right, all four feet visible, relaxed standing poses. Orthographic isometric camera from slightly above. Hand-painted Nordic woodland game illustration, soft warm upper-left lighting, natural earthy colors, softly textured fur, readable silhouettes at small game size, consistent art style. Each animal centered in its own cell, feet at 85 percent cell height; each animal uses 65 percent cell width with padding. No ground, grass, scenery, cast shadows, text, borders, labels, grid, checkerboard, background color, or cropped antlers/tail/feet.

The painted atlas is stored at `public/assets/painted-atlas.png`.
It was created with the built-in image-generation tool. Its RGBA transparency was
verified before use. The six equal atlas cells are loaded directly by Phaser;
the original generated pixels are preserved.

All races share the adventurer artwork. Player movement now uses the separate
`public/assets/adventurer-walk.png` sheet: eight front-view and eight back-view
poses, mirrored for left/right movement. The cycle follows distance traveled
(one cycle per 96 screen-space world pixels), slows while guarding, rests when
blocked, and holds a passing pose while airborne. Pausing freezes the pose.
Phaser registers the 4-by-4 cells from the actual 1254-by-1254 output dimensions,
trims transparent margins at load time, and aligns each pose to a 72-pixel height
and a common ground anchor. Generated source pixels are preserved. Dedicated
idle, jump, and race-specific sheets remain future work.
Terrain, fields, the hearth, and UI geometry are drawn in code.

## Generation prompt

Use case: stylized-concept. Asset type: single production sprite atlas for Ascension, an isometric 2D fantasy game. Create one 1536x1024 PNG with genuinely transparent alpha background. EXACTLY 3 columns by 2 rows of equal 512x512 cells, no cell borders, no labels, no text. Each sprite fully inside its own cell with generous transparent padding, aligned ground contact to 82% of its cell height. All six use same 2:1 isometric camera, top-left warm sunlight, painterly textured illustration, readable silhouette, grounded Nordic old-world fantasy palette: evergreen, moss, amber, weathered timber. Top-left cell: a full tall evergreen pine tree with textured trunk, roots, soft painted branches. Top-middle: a small cluster of three gray slate boulders with copper-colored flecks. Top-right: a primitive timber and thatched-roof cottage, warm small window, single door facing camera, stone foundation. Bottom-left: small timber market stall with muted ochre canvas awning and visible baskets, barrels, produce. Bottom-middle: a single full-body adult adventurer in dark teal hooded wool cloak, leather boots, belt, one small stone hand axe, facing diagonally down-right, enough visible face to be friendly, small readable game sprite proportions. Bottom-right: a single fantasy wild boar monster with dark chestnut fur, pale tusks and glowing amber eyes, facing diagonally down-left. These are six isolated game objects with transparency between them, NOT a scene, NOT a concept sheet on paper, NO ground tiles or scenery, NO cast shadows extending outside sprites, NO lettering. Consistent polished painted sprite aesthetic, not pixel art and not photorealism.

## Movement sheet generation

Created with the built-in image-generation tool; saved at
`public/assets/adventurer-walk.png`. The returned dimensions differ from the
requested dimensions, so frame registration uses the actual image size.

Exact prompt:

Use case: stylized-concept. Asset type: production transparent sprite sheet for Ascension, a painted isometric fantasy RPG. Generate a 2048x2048 PNG, exactly 4 columns by 4 rows of 512x512 equal cells, 16 full-body character animation frames total. Genuinely transparent alpha background. Character: same adult adventurer in every cell, dark teal hooded short wool cloak reaching upper thighs so legs are clearly visible, brown leather boots, belt, simple rugged tunic, small stone hand axe. Painterly Nordic old-world fantasy, clean readable silhouette at small game scale, soft warm upper-left lighting. Consistent orthographic isometric camera looking down slightly. Layout: first two rows are frames 0-7 of ONE seamless eight-frame walk cycle facing southeast (toward camera and screen-right). Last two rows are frames 0-7 of ONE eight-frame walk cycle facing northeast (away from camera and screen-right), showing back of hood and cloak. Read frames left to right across each pair of rows. Distinct gait phases: left foot contact, down, passing, up, right foot contact, down, passing, up. Arms counter-swing, knees bend, boots alternately step, cloak trails subtly. All frames have identical character scale, fixed torso center at cell x256, grounded boot sole baseline at cell y440. Character height approximately 360 pixels in each cell. No lateral movement between cells, no zoom, minimal vertical bob. Every frame fully contained in its cell with generous clear margins. No ground, shadows, scene, borders, labels, text, grid lines, extra characters, checkerboard, or background color. Exactly one consistent adventurer per cell; actual different leg and arm poses, not repeated static portraits.

## Combat sheet generation

Built-in image-generation output is saved at `public/assets/adventurer-combat.png`
(1254 by 1254, transparent PNG). Rows contain four melee front poses, four melee
back poses, four casting front poses, and four casting back poses. The shared
atlas registration trims transparent margins and anchors feet at ground level.
Both hands use the shared spell gesture; equipped item and race-specific visuals
remain provisional. The source pixels are preserved.

Exact prompt:

Use case: stylized-concept. Asset type: production RGBA transparent combat animation sprite sheet for Ascension, painted isometric fantasy RPG. Exactly 4 columns by 4 rows, 16 frames, square PNG. Genuinely transparent background, no checkerboard. SAME full-body adult adventurer in EVERY cell: dark teal hooded short wool cloak to upper thighs, visible brown leather boots, rugged brown tunic, leather belt, small stone hand axe for melee, empty casting hand for magic. Painterly Nordic old-world game illustration, soft warm light upper left, readable at tiny sprite size, orthographic isometric camera from slightly above. Frame layout left-to-right: Row1 four southeast/toward-camera melee attack frames: wind-up with axe beside shoulder, horizontal swing, follow-through toward screen-right, recovery. Row2 SAME four melee phases facing northeast/away-camera and screen-right, back of hood and cloak visible. Row3 four southeast/toward-camera spell casting frames: hand draws inward, palms gather tiny warm ember, one hand thrusts forward releasing ember, arm lowers in recovery. Row4 SAME four casting phases facing northeast/away-camera and screen-right. Spell glow small and contained near palm, no large magic circles, no projectiles outside character bounds. Keep head height and boot ground line identical throughout, both boots grounded, no jumping, axe never extends above hood. Fixed body scale and fixed pelvis position at each cell's horizontal center; use full cell with 15 percent margins. Short cloak and arms follow the action, consistent clothing and anatomy. No additional objects or people, scenery, ground, shadows, borders, text, labels, gridlines, watermark, or cropping. Four distinct action poses per row, exactly one full character in each cell. Transparent gutters between all cells.

## Villager skins

The built-in image generator created `public/assets/villager-skins.png`, a
1254-by-1254 transparent PNG with two standing civilian skins. Toren wears russet
merchant clothing and carries textiles; Mira wears sage green, an apron, and a
harvest basket. The generated spacing is unequal: the alpha-clear split is at
54% of image width. Atlas registration uses that split, trims transparent margins,
and displays both characters at 68 pixels high. Original pixels are preserved.
NPC walking/action animations and personal relationship records remain future work.

Exact prompt:

Use case: stylized-concept. Asset type: production transparent NPC sprite pair for Ascension painted isometric fantasy RPG. Square PNG with EXACTLY TWO equal-width side-by-side cells; each contains one full-body NPC, generous transparent separation. Genuinely transparent alpha background, no checkerboard. LEFT CELL: Toren the village merchant, stocky middle-aged man with short graying beard, uncovered head, warm russet and ochre layered wool tunic, weathered brown leather waistcoat, leather boots, visible belt coin pouch, rolled cloth bundle under one arm, other hand open welcoming a customer. RIGHT CELL: Mira the village grower, sturdy adult woman with brown braided hair and cream linen headscarf, sage green dress and practical tan apron, brown work boots, wicker harvest basket with a few golden grain stalks held at hip. Distinct civilian silhouettes, faces and clothing. Neither wears an adventurer hood or cloak, neither carries weapons. Both face diagonally down-left toward camera, orthographic isometric view from slightly above, consistent game sprite scale and ground-contact baseline at 88 percent image height, feet fully visible. Character height about 65 percent image height. Painterly Nordic old-world fantasy style, readable shapes at small game scale, earthy warm color palette, soft warm upper-left sunlight, believable anatomy and materials, friendly lived-in settlement inhabitants. No backdrop, ground, cast shadows, text, labels, borders, dividing lines, extra people, scenery, UI, weapons, or cropped feet. Two isolated standing game sprites on true transparency.
