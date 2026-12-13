# Hero concepts, turnaround and 3D model, December 12, 2026

These are the concept candidates and the chosen hero's turnaround for the design
brief in [docs/character-design.md](../../../docs/character-design.md).
Brandon picked **B, Ranger** from `hero-candidates-board.png`. Its turnaround is
on `ranger-turnaround-board.png`.

| Candidate   | Render                            | Idea                                                |
| ----------- | --------------------------------- | --------------------------------------------------- |
| A, Woodsman | `renders/hero_woodsman_17086.png` | Cloak over a leather jerkin, linen sleeves, bedroll |
| B, Ranger   | `renders/hero_ranger_17024.png`   | Long linen tunic, ochre scarf, satchel strap        |
| C, Pilgrim  | `renders/hero_pilgrim_1217.png`   | Long cloak with cream lining, leather vest, pack    |
| D, Frontier | `renders/hero_frontier_1248.png`  | Linen shirt, ochre sash, bracers, blanket roll      |

Twelve images were generated, three seeds per idea. The four above were picked
for the sheet; the rest were left out of the repository.

## How they were made

- **Model:** Z-Image Turbo (`z_image_turbo_bf16`, `qwen_3_4b` text encoder,
  `ae` VAE), running in the local ComfyUI install on the RTX 5090. Each image
  takes about 4 seconds.
- **Settings:** 896×1344, 9 steps, CFG 1, `res_multistep` sampler, `simple`
  scheduler, AuraFlow shift 3. The prompts are in `gen_heroes.py`.
- **Cutout:** `cutout.py` removes the flat grey background, the gaps between
  the legs and the soft floor shadow.
- **Sheet:** `hero_board.py` shows each candidate as a concept, a silhouette at
  72 and 51 px, in greyscale, at game size on the three ground colours from the
  brief, and standing on the trail by the hearth in `world-snapshot.png`. That
  snapshot is a real frame of the game at 1024×768 with the old hero hidden.

## Running it again

ComfyUI must use its own virtual environment, and the `SSLKEYLOGFILE`
environment variable must be unset, or Python's OpenSSL crashes at start-up
with `OPENSSL_Uplink ... no OPENSSL_Applink`. From PowerShell:

```powershell
Remove-Item Env:SSLKEYLOGFILE -ErrorAction SilentlyContinue
$root = "$env:LOCALAPPDATA\Comfy-Desktop\ComfyUI-Installs\ComfyUI\ComfyUI"
& "$root\.venv\Scripts\python.exe" "$root\main.py" --listen 127.0.0.1 --port 8188 --disable-auto-launch --output-directory .\comfy-out --extra-model-paths-config "$env:APPDATA\Comfy Desktop\instance-model-paths\inst-1796085129855.yaml"
```

Then, in another terminal:

```powershell
python gen_heroes.py 3
python cutout.py comfy-out cutouts
python hero_board.py cutouts world-snapshot.png hero-candidates-board.png
```

`hero_board.py` reads the four file names listed in its `CANDIDATES` table.

## The Ranger turnaround

`turnaround/` holds the final sheet (`ranger-turnaround-sheet.png`) and each view
cut out at one shared scale: front, three-quarter front, side, back and
three-quarter back. The sources it was assembled from are in
`turnaround/source/`.

1. `gen_turnaround.py` draws all five views in one 2048×1024 image, which keeps
   the costume and proportions consistent. Of nine sheets, seed 318429 had the
   best front, three-quarter front and side views. Every sheet dropped the
   bedroll from the back views, mirrored the satchel strap there, and repeated
   the back view where the three-quarter back should be.
2. `inpaint_turnaround.py` repainted only the side view's upper back, the back
   view's upper back and the whole last figure. The rest of the sheet was left
   untouched. Seed 7000 gave the best side and back; seed 15492863 gave the
   only true three-quarter back.
3. `compose_turnaround.py` combines the two, flips the back view so the strap
   runs from his right shoulder to his left hip as in the front, and cuts each
   view out.
4. `turnaround_board.py` makes the review sheet, including the back view at game
   size with and without the bedroll.

```powershell
python gen_turnaround.py 6 with
python inpaint_turnaround.py comfy-out\turnaround_with_318429_00001_.png 4 fix318429 1030,200,1190,430 1215,200,1590,430 1630,30,2030,1000
python compose_turnaround.py turnaround/source turnaround
python turnaround_board.py turnaround turnaround/source/turnaround_with_318429.png world-snapshot.png ranger-turnaround-board.png
```

Copy the chosen ComfyUI outputs into `turnaround/source/` under the names
`compose_turnaround.py` expects before running step 3.

## The 3D model

`model/ranger.glb` is the textured model: 80,000 faces with 2048 px base colour,
metallic, roughness, ambient occlusion and normal maps. `model/ranger_vertexcolor.glb`
is the same mesh with colours stored per vertex. The review sheet is
`ranger-model-board.png`.

1. `prepare_views.py` frames the front, side and back cutouts the way the
   Pixal3D rig expects: 1024×1024 on black, each centred on its own silhouette,
   one scale for all three. The side view faces screen-left, which is the rig's
   `left` view (the character's left side). There is no right view.
2. `run_pixal3d.py` runs ComfyUI's "Pixal3D: Multi Views to 3D" template through
   the API with the template's sampler settings, but decimates to 80,000 faces
   with 2048 px maps instead of 700,000 faces with 4096 px maps. It needs these
   models, downloaded on December 12 from huggingface.co/Comfy-Org:
   `pixal3d_multiview_int8_convrot`, `dino_v3_L_naf_fp32`,
   `trellis_2_shape_vae_bf16`, `trellis_2_texture_vae_bf16` and `birefnet`.
3. `blender_model_preview.py` renders the model in five views and from the game
   camera in eight directions into `model/preview/`.
4. `model_board.py` makes the review sheet.

```powershell
python prepare_views.py turnaround model/views
python run_pixal3d.py model/views ranger 42
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --background --factory-startup --python blender_model_preview.py -- model/ranger.glb model/preview
python model_board.py model/preview world-snapshot.png ranger-model-board.png
```

`run_pixal3d.py` writes into ComfyUI's output folder under `3d/`; copy the GLB
into `model/` before step 3.

## The rig and jog

`model/ranger_rigged.blend` is the model with a 19-bone skeleton, skin weights
and an 8-frame jog cycle in place, saved with the game camera, a side camera and
the lights. `model/jog/` holds the renders.

1. `rig/measure_mesh.py` prints horizontal cross-sections of the model, scaled
   to 1.75 m with the feet at zero. The joint positions in `rig/joints.json`
   were read from them; the character's left is +X and the front faces −Y.
2. `rig/overlay_joints.py` draws the joints over the front and side previews
   (`rig/joints-overlay.png`) to check the fit.
3. `rig/build_rig.py` imports the model, builds the skeleton, sets the
   weights, keys the jog and renders it, plus a standing frame (the skeleton at
   rest) in each direction. The weights are set by the script
   instead of Blender's automatic weights:
   - Each body region (head, arms, legs below the coat, torso) is weighted by
     distance to its own bones.
   - The coat blends from the hips at the belt to 75% thighs at the hem.
   - The bedroll follows the chest only.
   - The bare forearms and hands are found by skin colour in the texture, and
     the faces that fuse them to the coat are cut.
   - Weights are then smoothed across the mesh, with vertices merged across UV
     seams so the seams don't tear.
4. `rig/jog_preview.py` packs the frames into `ranger-jog-sheet.png` and makes
   the preview GIFs and the side strip. The sheet's rows are S, SE, E, NE, N,
   NW, W and SW, each with eight 256 px frames; the feet sit at (128, 209) in
   every cell.
5. `rig/pack_sprites.py` writes the game's sheet,
   `public/assets/hero-ranger.png`: the same rows, each a standing frame then
   the jog, cut to 80×120 px cells around the feet at half size. It stops if a
   figure reaches the edge of its cell. `src/hero-sprite.ts` must match the
   numbers it prints.
6. `rig/render_portraits.py` opens the rigged model and renders the UI
   portraits, standing, at a 12° eye line: `hero-ranger-portrait.png` (head
   and shoulders, for the HUD) and `hero-ranger-preview.png` (the whole
   figure, for the title screen and journal).

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --background --factory-startup --python rig/measure_mesh.py -- model/ranger.glb
python rig/overlay_joints.py model/preview rig/joints.json rig/joints-overlay.png
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --background --factory-startup --python rig/build_rig.py -- model/ranger.glb rig/joints.json model/ranger_rigged.blend <render-folder>
python rig/jog_preview.py <render-folder> world-snapshot.png model/jog
python rig/pack_sprites.py <render-folder> ../../../public/assets/hero-ranger.png
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --background model/ranger_rigged.blend --python rig/render_portraits.py -- ../../../public/assets
```

Run these from this folder. The jog's reach, push, stance share, heel peel and
bob are constants at the top of `build_rig.py`. It prints the ground covered
per cycle (`JOG cycle=1.71 m`); `CYCLE_M` in `jog_preview.py` must match it.

The game advances the cycle by ground distance: one cycle per 1.71 m, or 1.44
tiles (a tile side is 1.19 m when the hero is 1.75 m tall). The hero moves 2.56
tiles a second in every direction, so that is 70 ms a frame at the base speed.
It picks the row by the screen angle of movement or aim in 45° steps
(`HeroGait` in `src/hero-sprite.ts`).
