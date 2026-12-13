"""Pack the jog renders from build_rig.py into a sprite sheet and preview GIFs.

Usage: python rig/jog_preview.py <render_dir> <world-snapshot.png> <out_dir>

Writes to out_dir:
  ranger-jog-sheet.png  8 rows (S, SE, E, NE, N, NW, W, SW) x 8 frames, 256 px cells.
                        Feet sit at (128, 209) in every cell.
  ranger-jog-8dir.gif   every direction in place, at the game's frame time.
  ranger-jog-world.gif  heroes jogging across the 1024x768 world frame at game speed
                        and scale, shown 1.5x: the same ground speed in every direction,
                        so they cross the screen half as fast going up or down. Frames
                        advance by ground distance, so sliding feet would show.
  ranger-jog-side.png   side view of the gait, 8 frames.
"""
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

render_dir, world_path, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
DIRS = ["S", "SE", "E", "NE", "N", "NW", "W", "SW"]
SCREEN_ANGLE = {"E": 0, "SE": 45, "S": 90, "SW": 135, "W": 180, "NW": 225, "N": 270, "NE": 315}
FRAMES = 8
CELL = 256
FEET = (128, 209)             # ground point under the hips in each 256 px render
CYCLE_M = 1.71                # ground per cycle; build_rig.py prints it as "JOG cycle"
ZOOM = 0.7111                 # camera zoom at 1024x768
PX_PER_M = 72 / (1.75 * math.cos(math.radians(30)))  # 47.5 screen px per metre across the screen at zoom 1
SPEED = 145                   # hero speed across the screen, px per second at zoom 1
GROUND_SPEED = SPEED / PX_PER_M  # 3.05 m/s in every direction (HERO_GROUND_SPEED in src/world-metrics.ts)
GRASS = (0x64, 0x76, 0x4B)


def foreshortening(direction):
    """Ground metres per screen metre along a screen direction: 1 across, 2 up or down."""
    a = math.radians(SCREEN_ANGLE[direction])
    return math.hypot(math.cos(a), 2 * math.sin(a))


frames = {(d, f): Image.open(os.path.join(render_dir, f"jog_{i}_{d}_{f}.png")).convert("RGBA")
          for i, d in enumerate(DIRS) for f in range(FRAMES)}

sheet = Image.new("RGBA", (CELL * FRAMES, CELL * len(DIRS)))
for (d, f), im in frames.items():
    sheet.paste(im, (f * CELL, DIRS.index(d) * CELL))
sheet.save(os.path.join(out, "ranger-jog-sheet.png"))

# Every direction in place; the ground speed, and so the frame time, is the same for all.
ms = round(1000 * CYCLE_M / GROUND_SPEED / FRAMES)
box = (FEET[0] - 80, 12, FEET[0] + 80, 236)
cw, ch = box[2] - box[0], box[3] - box[1]
gif = []
for f in range(FRAMES):
    canvas = Image.new("RGB", (cw * 4, ch * 2 + 24), GRASS)
    draw = ImageDraw.Draw(canvas)
    for k, d in enumerate(DIRS):
        x, y = (k % 4) * cw, (k // 4) * (ch + 12)
        canvas.paste(frames[d, f].crop(box), (x, y + 12), frames[d, f].crop(box))
        draw.text((x + 6, y), d, fill=(235, 232, 210))
    gif.append(canvas)
gif[0].save(os.path.join(out, "ranger-jog-8dir.gif"), save_all=True, append_images=gif[1:], duration=ms, loop=0, disposal=2)

# Jogging across the world at game speed and scale.
world = Image.open(world_path).convert("RGB")
scale = 72 * ZOOM / (1.75 / 2.4 * CELL * math.cos(math.radians(30)))
size = round(CELL * scale)
small = {k: im.resize((size, size), Image.LANCZOS) for k, im in frames.items()}
shadow = Image.new("L", (size, size), 0)
fy = size * FEET[1] / CELL
ImageDraw.Draw(shadow).ellipse((size / 2 - 11, fy - 4, size / 2 + 11, fy + 4), fill=90)
shadow = shadow.filter(ImageFilter.GaussianBlur(1.5))
region = (232, 238, 792, 528)
# (direction, start point, path length in px before it wraps back to the start, starting phase)
runners = [("E", (250, 470), 680, 0.0), ("W", (780, 320), 680, 0.3), ("SE", (330, 250), 420, 0.6), ("N", (600, 560), 380, 0.8)]
step = 0.04
gif = []
for n in range(100):
    t = n * step
    frame = world.copy()
    placed = []
    for d, (x0, y0), length, phase0 in runners:
        a = math.radians(SCREEN_ANGLE[d])
        travel = (SPEED / foreshortening(d) * ZOOM * t) % length  # screen px covered
        x, y = x0 + travel * math.cos(a), y0 + travel * math.sin(a)
        metres = travel / (PX_PER_M * ZOOM) * foreshortening(d)
        placed.append((y, x, d, int((phase0 + metres / CYCLE_M) * FRAMES) % FRAMES))
    for y, x, d, f in sorted(placed):
        ox, oy = round(x - FEET[0] * scale), round(y - FEET[1] * scale)
        frame.paste((0, 0, 0), (ox, oy), shadow)
        frame.paste(small[d, f], (ox, oy), small[d, f])
    crop = frame.crop(region)
    gif.append(crop.resize((crop.width * 3 // 2, crop.height * 3 // 2), Image.NEAREST))
# One palette for every frame and no dithering, so the still background stays
# byte-identical between frames and only the runners are stored again.
palette = gif[0].quantize(colors=255, method=Image.MEDIANCUT)
gif = [g.quantize(palette=palette, dither=Image.Dither.NONE) for g in gif]
gif[0].save(os.path.join(out, "ranger-jog-world.gif"), save_all=True, append_images=gif[1:], duration=round(step * 1000), loop=0,
            disposal=1, optimize=False)

side = [Image.open(os.path.join(render_dir, f"side_{f}.png")).convert("RGBA") for f in range(FRAMES)]
w, h = side[0].size
strip = Image.new("RGB", (w // 2 * FRAMES, h // 2), (200, 198, 192))
for f, im in enumerate(side):
    im = im.resize((w // 2, h // 2), Image.LANCZOS)
    strip.paste(im, (f * w // 2, 0), im)
strip.save(os.path.join(out, "ranger-jog-side.png"))
print(f"{GROUND_SPEED:.2f} m/s in every direction: {GROUND_SPEED / CYCLE_M:.2f} cycles/s, {ms} ms a frame")
print("sprite", size, "px at game scale; wrote", out)
