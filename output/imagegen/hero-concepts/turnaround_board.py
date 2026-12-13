"""Review sheet for the Ranger turnaround: the five views, the back view at game
size with and without the bedroll, and front, side and back standing in a real
frame of the game world.
Usage: python turnaround_board.py <turnaround_dir> <base_sheet.png> <world_snapshot.png> <out.png>
base_sheet.png is the uninpainted sheet (seed 318429); its back view has no bedroll.
"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

turn_dir, base_path, snapshot_path, out_path = sys.argv[1:5]
GROUNDS = [("Dark grass", (0x49, 0x58, 0x3B)), ("Mid grass", (0x64, 0x76, 0x4B)), ("Path", (0x88, 0x87, 0x62))]
BG, INK, MUTED, CARD = (16, 27, 25), (236, 230, 216), (150, 160, 150), (205, 200, 190)
W = 1600
HERO_1024 = round(72 * 0.7111)


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(f"C:/Windows/Fonts/{'segoeuib' if bold else 'segoeui'}.ttf", size)


def scaled(sprite: Image.Image, height: int) -> Image.Image:
    w = max(1, round(sprite.width * height / sprite.height))
    return sprite.convert("RGBa").resize((w, height), Image.LANCZOS).convert("RGBA")


def tight(sprite: Image.Image) -> Image.Image:
    return sprite.crop(sprite.getbbox())


def back_without_bedroll(path: str) -> Image.Image:
    """Fourth figure of the base sheet, flipped like the final back view."""
    rgb = np.asarray(Image.open(path).convert("RGB")).astype(np.int16)
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    mask = np.abs(rgb - np.median(border, axis=0)).max(axis=2) >= 14
    cols = mask.sum(axis=0) > 3
    spans, start = [], None
    for x, filled in enumerate(list(cols) + [False]):
        if filled and start is None:
            start = x
        elif not filled and start is not None:
            if x - start > 40:
                spans.append((start, x))
            start = None
    a, b = spans[3]
    alpha = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    img = Image.open(path).convert("RGBA")
    img.putalpha(alpha)
    return tight(img.crop((a, 0, b, img.height))).transpose(Image.FLIP_LEFT_RIGHT)


names = [("front", "Front"), ("three-quarter-front", "Three-quarter front"), ("side", "Side"), ("back", "Back"), ("three-quarter-back", "Three-quarter back")]
views = {key: Image.open(f"{turn_dir}/ranger-{key}.png").convert("RGBA") for key, _ in names}
plain_back = back_without_bedroll(base_path)
world = Image.open(snapshot_path).convert("RGB")

img = Image.new("RGB", (W, 1640), BG)
d = ImageDraw.Draw(img)
d.text((24, 18), "B  Ranger: turnaround", fill=INK, font=font(28, True))
d.text((24, 56), "Reference for the 3D model. Same scale in every view. The axe is left out on purpose: tools become separate props so the hero can swap them.", fill=MUTED, font=font(16))

# Five views on one card, all at the same scale (they share one crop height).
y = 96
d.rounded_rectangle((16, y, W - 16, y + 560), 10, fill=CARD)
scale = 500 / views["front"].height
x = 40
gap = (W - 80 - sum(round(v.width * scale) for v in views.values())) // 4
for key, label in names:
    v = views[key]
    s = scaled(v, round(v.height * scale))
    img.paste(s, (x, y + 20), s)
    d.text((x + s.width // 2 - d.textlength(label, font=font(15)) // 2, y + 528), label, fill=(60, 60, 56), font=font(15))
    x += s.width + gap

# Game size: front, back, and back without the bedroll on the three grounds.
y += 590
d.text((24, y), "Game size, 72 and 51 px", fill=INK, font=font(20, True))
d.text((330, y + 4), "Front  ·  back with bedroll  ·  back as first generated, without it", fill=MUTED, font=font(15))
y += 40
sets = [("Front", tight(views["front"])), ("Back", tight(views["back"])), ("Back, no bedroll", plain_back)]
col_w = (W - 32) // 3
for gi, (gname, colour) in enumerate(GROUNDS):
    gx = 16 + gi * col_w
    d.rounded_rectangle((gx, y, gx + col_w - 12, y + 150), 8, fill=colour)
    d.text((gx + 12, y + 6), gname, fill=(240, 236, 224), font=font(13))
    sx = gx + 24
    for label, sprite in sets:
        for h in (72, 51):
            s = scaled(sprite, h)
            img.paste(s, (sx, y + 122 - h), s)
            sx += s.width + 12
        d.text((sx - 70, y + 126), label, fill=(240, 236, 224), font=font(11))
        sx += 26

# In the world: front, side, back on the trail, at the real size for 1024x768.
y += 186
d.text((24, y), "In the world at 1024x768 (51 px): front, side, back", fill=INK, font=font(20, True))
d.text((620, y + 4), "Enlarged 3x (nearest neighbour)", fill=INK, font=font(16, True))
placed = world.copy()
feet = [(417, 442), (467, 422), (517, 402)]
for (fx, fy), key in zip(feet, ["front", "side", "back"]):
    s = scaled(tight(views[key]), HERO_1024)
    placed.paste(s, (fx - s.width // 2, fy - s.height), s)
img.paste(placed.crop((300, 240, 860, 600)), (24, y + 40))
ZOOM, zx0, zy0 = 3, 380, 335
crop = placed.crop((zx0, zy0, zx0 + 300, zy0 + 120)).resize((300 * ZOOM, 120 * ZOOM), Image.NEAREST)
img.paste(crop, (620, y + 40))

img = img.crop((0, 0, W, y + 40 + 360 + 24))
img.save(out_path)
print(out_path, img.size)
