# Hero character design brief

**Status:** Draft, December 12, 2026. Brandon chose two things: settle the hero's
design before any animation, and then animate a 3D model that Blender renders
into 2D sprite sheets. On December 12 four concept candidates were generated
([review sheet](../output/imagegen/hero-concepts/hero-candidates-board.png)) and
Brandon picked **B, Ranger**. Its
[turnaround](../output/imagegen/hero-concepts/ranger-turnaround-board.png) is
the reference for the 3D model. The model was generated and rigged the same
day, with a jog cycle rendered in eight directions
([jog preview](../output/imagegen/hero-concepts/model/jog/ranger-jog-world.gif)).
Since then the ranger is the hero in the game: he jogs when he moves and
stands otherwise, in eight directions, and the HUD portrait, title screen and
journal show him too. The
[art and animation reference](art-and-animation.md#one-appearance-across-every-action)
still names the old combat sheet as the appearance authority.

This brief covers the original human adventurer only. Other races, residents,
wildlife and horses follow once the hero's look and pipeline are proven.

## Chosen design: the Ranger

The turnaround's five views (front, three-quarter front, side, back and
three-quarter back) are in `output/imagegen/hero-concepts/turnaround/`.

- **Hood and coat:** a deep teal wool hooded overcoat, hood up, short sleeves
  ending at the elbows. It is worn open and reaches the knees.
- **Light middle:** a long cream linen tunic to mid-thigh and cream undersleeves
  rolled to the elbows. This is the part that reads first on grass.
- **Accents:** a small ochre scarf knotted at the neck, a brown belt with a
  square brass buckle, and a tan satchel strap from his right shoulder to a
  brown pouch at his left hip.
- **Legs:** dark brown trousers tucked into tall dark brown boots.
- **Back accent:** a rolled tan bedroll across the upper back. The chosen concept
  had none, so it was added to meet the back-accent requirement below. At game
  size the plain back is all teal; with the bedroll the back view has a light
  band that separates it from grass. It's easy to drop if the look is wrong.
- **No tool in hand.** The axe and every other tool become separate props
  attached to the hand, so the hero can swap them.

Notes on the reference images:

- The turnaround came out with smooth 3D-style shading, unlike the painted
  concept. It defines shapes, colours and proportions only. The in-game look
  comes from the shader test described below.
- The generated back view had the satchel strap mirrored; it was flipped to
  match the front. The three-quarter back hides the strap and pouch. Front and
  back are the authority where views disagree.

## Why the old hero is being replaced

- **Two different men.** `adventurer-walk.png` shows a slim man in a pale shirt;
  `adventurer-combat.png` shows a heavier man in a dark leather tunic. Every
  attack swapped one for the other.
- **Frames drift.** Each frame was painted separately, so the cloak, axe and
  body change from frame to frame.
- **Hard to read at game size.** The hero is 51–72 px tall on screen. Face, belt,
  bracers and buckles disappear. Dark brown and dark teal sink into the grass.
- **Two views only.** Front and rear, each mirrored, for a hero who moves in
  eight directions.

The frame-cycling animation was removed on December 12, 2026. Characters now
hold one still frame per facing ([standing-pose.ts](../src/standing-pose.ts)).

## How the hero is seen

| Fact              | Value                                                                        |
| ----------------- | ---------------------------------------------------------------------------- |
| On-screen height  | 72 px at camera zoom 1; about 51 px at 1024×768                              |
| Camera            | 2:1 isometric (80×40 tiles): 30° down, 45° around, orthographic              |
| Light             | Warm key from the screen's upper left, cool fill                             |
| Ground behind him | Dark grass `#49583b`, mid grass `#64764b`, path `#777853` / `#888762`        |
| Directions        | Eight, all rendered (no mirroring, so a tool in one hand stays in that hand) |

## Design requirements

### Keep

- **The teal hooded cloak.** It is the hero's signature shape and colour in both
  old sheets and the start-screen portrait.
- **Grounded natural materials:** linen, leather, wool, iron, a little brass.
  No high-saturation MMO styling and no glowing trim.
- **A hand axe as the starting tool.**

### Change

- **One body type, slightly stylised.** About 6 heads tall, with head, hands and
  feet 10–15% larger than realistic and a planted, slightly wide stance.
  Realistic proportions lose their arms and legs at 60 px.
- **A clear three-value plan.**
  - Dark: cloak, boots.
  - Mid: leather tunic or jerkin, trousers.
  - Light: linen shirt or undersleeves, face.

  The light area is what reads first on grass, so it must not be hidden by the
  cloak in the front views.

- **Something light or warm on the back.** From behind he is all cloak today.
  Add a rolled tan bedroll, a satchel strap or a lighter hood lining so the rear
  views still separate from dark grass.
- **One warm accent:** a brass cloak clasp and buckle, or an ochre scarf. Use it
  sparingly.

### Starting palette

These are targets for candidates to test, not final values.

| Role                | Colour    |
| ------------------- | --------- |
| Cloak (lit)         | `#2c6466` |
| Cloak (shadow)      | `#173d40` |
| Linen               | `#d8ccae` |
| Leather             | `#6e4628` |
| Boots, dark leather | `#3a2416` |
| Brass accent        | `#c9a24a` |

## Acceptance test for a candidate

A candidate passes only when all of these hold, judged by eye on the review
board. Automated checks can't approve a design.

1. **Silhouette:** filled solid black at 51 px, hood, cloak and axe are still
   recognisable from front, side and back.
2. **Values:** in greyscale the three value groups stay distinct.
3. **Game scale:** at 51 px and 72 px on dark grass, mid grass and path, front
   and back views both separate clearly from the ground.
4. **Fits the world:** placed beside the existing trees, hearth and cottages, he
   reads as part of the same painted world.

## Deliverables

1. **Three or four concept candidates.** Done December 12: four candidates,
   B picked. Full body, three-quarter front, plain background, even lighting.
   Each varies the three-value plan and the back accent within the requirements
   above.
2. **A turnaround of the chosen candidate.** Done December 12: front,
   three-quarter front, side, three-quarter back and back, in a relaxed A-pose
   with the same proportions in every view. This becomes the reference for the
   3D model.
3. **The 3D model, rigged.** Done December 12. Pixal3D Multi-View (TRELLIS.2) ran locally in ComfyUI on the
   front, left and back turnaround views and built a textured mesh with 80,000
   faces and 2048 px maps in about 50 seconds:
   `output/imagegen/hero-concepts/model/ranger.glb`, reviewed on
   [the model sheet](../output/imagegen/hero-concepts/ranger-model-board.png).
   Detail beyond what shows at 72 px is wasted.
   - It kept the hood, coat, cream tunic, scarf, belt, satchel strap and pouch,
     buttons, boots and bedroll, and it renders cleanly from the game camera in
     all eight directions.
   - The face is rough, the hands are simplified, the teal came out greener and
     the scarf redder than the concept. None of this shows at game size, and
     the colours can be adjusted in the texture.
   - The coat is one closed surface down to the knees. When rigged, it has to
     follow the legs without tearing or stretching between them, which is the
     main rigging risk.
   - **Rig.** `rig/build_rig.py` rigs it in Blender by script in about 12
     seconds, saved as `model/ranger_rigged.blend`. The skeleton has 19 deform
     bones placed from the mesh's measured cross-sections
     ([joint check](../output/imagegen/hero-concepts/rig/joints-overlay.png)).
     Blender's automatic weights left about a tenth of the mesh unweighted and
     tore the coat, so the script sets the weights itself:
     - The coat blends from the hips at the belt to mostly thighs at the hem, so
       it swings with the legs without tearing.
     - The bedroll moves with the chest only.
     - The remesher had fused each hand to the coat where they touch. The script
       finds the bare forearms and hands by skin colour and cuts the 39 faces
       that join them to the coat, so the arms swing freely.
   - **Jog.** Brandon chose a jog at the game's current speed. The game moves
     the hero 145 screen pixels a second, about 3 m/s across the screen for a
     1.75 m figure, so a walk would slide. The jog is 8 frames in place:
     contact, the low point with the other heel kicked up, push-off with the
     heel peeling, and flight with both feet off the ground, then the same on
     the other leg. Arms pump with the elbows bent about 90°, the body leans
     5–8° forward, and the hips and shoulders twist against each other. One
     cycle covers 1.71 m of ground (1.44 tiles at 1.19 m a tile).
   - It is rendered from the game camera in eight directions at one scale,
     with the feet at the same point in every frame, in `model/jog/`:
     [sprite sheet](../output/imagegen/hero-concepts/model/jog/ranger-jog-sheet.png),
     [all directions](../output/imagegen/hero-concepts/model/jog/ranger-jog-8dir.gif),
     [jogging across the world at game speed and scale](../output/imagegen/hero-concepts/model/jog/ranger-jog-world.gif)
     and [side view](../output/imagegen/hero-concepts/model/jog/ranger-jog-side.png).
     The diagonals face the game's 45° screen diagonals (the way the keyboard
     moves him), not the tile axes.
   - **One ground speed.** Brandon then chose to have the hero cover the same
     ground in every direction, so the jog's feet stay planted at one playback
     rate. Since December 12 the game moves him 2.56 tiles (3.05 m) a second
     whichever way he goes: 145 screen pixels a second across the screen, 92 on
     the diagonals and 72.5 up or down (`HERO_GROUND_SPEED` and `groundStep` in
     `src/world-metrics.ts`, used by the world and campaign scenes). Before, he
     moved 145 screen pixels a second in every direction, which was twice the
     ground going up or down. The jog therefore plays at 1.78 cycles a second
     (70 ms a frame) in every direction when it advances by ground distance, as
     the
     [art reference](art-and-animation.md#frame-extraction-and-directional-playback)
     asks.
   - The slower up-and-down movement changes combat a little. The balance
     simulations were re-measured: every test still passes, and responsive
     play still beats standing still in every Veyr run, but it takes one more
     hit in three of the six runs
     ([build evidence](build-balance-evidence.md#final-veyr-stationary-versus-responsive-play)).
     Rime's delay of the first warning moved from 1.47–1.48 to 1.46–1.47
     seconds ([measurements](combat-balance-measurements.md)).
   - **In the game.** Since December 12 the world and campaign scenes draw the
     hero from `public/assets/hero-ranger.png`. It has one row per direction,
     each a standing frame (the model's own pose) then the 8 jog frames. Every
     cell is 80×120 px with the feet at the same point, cut from the renders at
     half size, and the game draws every frame at one scale, so he stands 72 px
     tall at zoom 1 (`src/hero-sprite.ts`).
     - The row follows the screen angle of his facing: the way he moves, or
       where he aims when he attacks. He starts facing south-east,
       three-quarters to the front.
     - The jog advances by the ground he actually covers. It slows when he
       guards or slides along a wall, and holds in the air during a jump.
     - When he stops, or walks into something, he shows the standing frame for
       that direction and the jog keeps its place for the next start.
     - Melee, casting and work show the standing frame; there are no other
       actions yet.
   - **Portraits.** Rendered from the same model, standing, with the game
     camera's direction and lights at a lower 12° eye line, turned
     three-quarters to screen right as he starts in the game:
     `public/assets/hero-ranger-portrait.png` (head and shoulders, 160×188) for
     the HUD and `public/assets/hero-ranger-preview.png` (the whole figure,
     512×512) for the title screen and journal. Nothing in the game uses
     `adventurer-walk.png` or `adventurer-combat.png` any more.

## Rendering pipeline (after the design is approved)

Blender runs headless from the command line; no Blender MCP is needed. A
proof render on December 12, 2026 drew a placeholder mannequin walking in eight
directions from the game's camera in about nine seconds.

- **Animations:** idle, jog, melee, cast, chop, mine, gather, build, jump, hit
  and fall. Motion can come from Mixamo or be keyed in Blender.
- **Output:** sprite sheets with one cell size and the feet at the same point in
  every cell, drawn at one scale, so nothing resizes or slides between frames.
  The standing and jog frames share `public/assets/hero-ranger.png`; its layout
  is in `src/hero-sprite.ts`.
- **Look:** test a soft painterly shader and an outline against the world art
  before rendering the full set.
- **Repeatable:** the render script lives in the repository, so changing the
  model or the camera means running one command again.

## Open decisions

- Shader style: painterly shading, flat toon shading, or either with an outline.
- Whether equipped gear changes the hero's appearance. Equipment changes only
  statistics today.
