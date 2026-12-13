"""Pack the standing and jog renders from build_rig.py into the game's hero sheet.

Usage: python rig/pack_sprites.py <render_dir> <out.png>

The sheet has 8 rows, one per direction (S, SE, E, NE, N, NW, W, SW), and 9
columns: standing, then the 8 jog frames. Each 256 px render is cropped to a
fixed box around the feet and halved, so every cell is the same size with the
feet at the same point, and the game can hold one scale for every frame.
src/hero-sprite.ts must match the numbers this prints.
"""
import os
import sys

from PIL import Image

render_dir, out_path = sys.argv[1:3]
DIRS = ["S", "SE", "E", "NE", "N", "NW", "W", "SW"]
FRAMES = 8
FEET = (128, 209)                 # ground point under the hips in each 256 px render
BOX = (48, 13, 208, 253)          # crop around the feet, in render px
HALF = 2                          # renders are halved for the game
MARGIN = 4                        # transparent px kept on every side of a packed cell
RENDER_PX_PER_M = 256 / 2.4       # the game camera's orthographic scale is 2.4 m across 256 px

cell_w, cell_h = (BOX[2] - BOX[0]) // HALF, (BOX[3] - BOX[1]) // HALF
sheet = Image.new("RGBA", (cell_w * (FRAMES + 1), cell_h * len(DIRS)))
for row, d in enumerate(DIRS):
    names = [f"idle_{row}_{d}.png"] + [f"jog_{row}_{d}_{f}.png" for f in range(FRAMES)]
    for col, name in enumerate(names):
        im = Image.open(os.path.join(render_dir, name)).convert("RGBA")
        # Premultiply before resampling so transparent pixels don't darken the edges.
        cell = im.crop(BOX).convert("RGBa").resize((cell_w, cell_h), Image.LANCZOS).convert("RGBA")
        bbox = cell.split()[3].point(lambda v: 255 if v > 0 else 0).getbbox()
        if not bbox or bbox[0] < MARGIN or bbox[1] < MARGIN or bbox[2] > cell_w - MARGIN or bbox[3] > cell_h - MARGIN:
            sys.exit(f"{name}: figure {bbox} reaches the edge of the {cell_w}x{cell_h} cell; widen BOX")
        sheet.paste(cell, (col * cell_w, row * cell_h))
sheet.save(out_path, optimize=True)
feet = ((FEET[0] - BOX[0]) / HALF, (FEET[1] - BOX[1]) / HALF)
print(f"sheet {sheet.width}x{sheet.height}: {FRAMES + 1} columns x {len(DIRS)} rows of {cell_w}x{cell_h} px")
print(f"feet at {feet[0]:g}, {feet[1]:g} (origin {feet[0] / cell_w:.5f}, {feet[1] / cell_h:.5f})")
print(f"{RENDER_PX_PER_M / HALF:.4f} sheet px per metre; wrote {out_path} ({os.path.getsize(out_path) // 1024} KB)")
