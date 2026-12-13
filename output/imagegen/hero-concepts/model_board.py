"""Review sheet for the generated 3D hero: Blender renders of the model in five
views, the game camera in eight directions at game size, and the model standing
in a real frame of the game world.
Usage: python model_board.py <preview_dir> <world_snapshot.png> <out.png>
"""
import sys

from PIL import Image, ImageDraw, ImageFont

prev, snapshot_path, out_path = sys.argv[1:4]
GROUNDS = [("Dark grass", (0x49, 0x58, 0x3B)), ("Mid grass", (0x64, 0x76, 0x4B)), ("Path", (0x88, 0x87, 0x62))]
BG, INK, MUTED, CARD = (16, 27, 25), (236, 230, 216), (150, 160, 150), (205, 200, 190)
W = 1600
DIRS = ["S", "SE", "E", "NE", "N", "NW", "W", "SW"]


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(f"C:/Windows/Fonts/{'segoeuib' if bold else 'segoeui'}.ttf", size)


def resized(img: Image.Image, factor: float) -> Image.Image:
    size = (max(1, round(img.width * factor)), max(1, round(img.height * factor)))
    return img.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA")


views = [(label, Image.open(f"{prev}/view_{key}.png").convert("RGBA")) for key, label in
         [("front", "Front"), ("three-quarter-front", "Three-quarter front"), ("right", "Right side"), ("back", "Back"), ("left", "Left side")]]
game = [Image.open(f"{prev}/game_{i}_{d}.png").convert("RGBA") for i, d in enumerate(DIRS)]
# One scale for every direction, set so the south-facing frame is 72 px tall.
south_box = game[0].getbbox()
box = (min(g.getbbox()[0] for g in game), min(g.getbbox()[1] for g in game),
       max(g.getbbox()[2] for g in game), max(g.getbbox()[3] for g in game))
game = [g.crop(box) for g in game]
per72 = 72 / (south_box[3] - south_box[1])

img = Image.new("RGB", (W, 2000), BG)
d = ImageDraw.Draw(img)
d.text((24, 18), "B  Ranger: 3D model", fill=INK, font=font(28, True))
d.text((24, 56), "Pixal3D Multi-View (TRELLIS.2), local, from the front, left and back turnaround views. 80,000 faces, 2048 px textures. Rendered in Blender.", fill=MUTED, font=font(16))

y = 96
d.rounded_rectangle((16, y, W - 16, y + 520), 10, fill=CARD)
cw = (W - 32) // 5
for i, (label, v) in enumerate(views):
    t = resized(v, 470 / v.height)
    x = 16 + i * cw + (cw - t.width) // 2
    img.paste(t, (x, y + 10), t)
    d.text((16 + i * cw + cw // 2 - d.textlength(label, font=font(15)) // 2, y + 490), label, fill=(60, 60, 56), font=font(15))

y += 550
d.text((24, y), "Game camera, eight directions", fill=INK, font=font(20, True))
d.text((360, y + 4), "Same scale in every direction. Enlarged, then 72 px and 51 px on the three grounds.", fill=MUTED, font=font(15))
y += 36
big = 2.6 * per72
cw = (W - 32) // 8
d.rounded_rectangle((16, y, W - 16, y + 230), 8, fill=GROUNDS[1][1])
for i, g in enumerate(game):
    t = resized(g, big)
    img.paste(t, (16 + i * cw + (cw - t.width) // 2, y + 222 - t.height), t)
    d.text((16 + i * cw + 8, y + 6), DIRS[i], fill=(240, 236, 224), font=font(13, True))
y += 244
for gname, colour in GROUNDS:
    d.rounded_rectangle((16, y, W - 16, y + 96), 8, fill=colour)
    d.text((W - 28 - d.textlength(gname, font=font(13)), y + 6), gname, fill=(240, 236, 224), font=font(13))
    for i, g in enumerate(game):
        for j, h in enumerate((72, 51)):
            t = resized(g, per72 * h / 72)
            x = 16 + i * cw + 40 + j * 62 - t.width // 2 + 20
            img.paste(t, (x, y + 88 - t.height), t)
    y += 104

y += 16
d.text((24, y), "In the world at 1024x768 (51 px), facing S, E, N and W", fill=INK, font=font(20, True))
d.text((700, y + 4), "Enlarged 3x (nearest neighbour)", fill=INK, font=font(16, True))
world = Image.open(snapshot_path).convert("RGB")
placed = world.copy()
feet = [(367, 462), (417, 442), (467, 422), (517, 402)]
for (fx, fy), idx in zip(feet, [0, 2, 4, 6]):
    t = resized(game[idx], per72 * 51 / 72)
    placed.paste(t, (fx - t.width // 2, fy - t.height + round(t.height * 0.02)), t)
img.paste(placed.crop((300, 250, 960, 600)), (24, y + 40))
ZOOM, zx0, zy0 = 3, 335, 330
crop = placed.crop((zx0, zy0, zx0 + 290, zy0 + 150)).resize((290 * ZOOM, 150 * ZOOM), Image.NEAREST)
img.paste(crop, (700, y + 40))
img = img.crop((0, 0, W, y + 40 + 450 + 24))
img.save(out_path)
print(out_path, img.size)
