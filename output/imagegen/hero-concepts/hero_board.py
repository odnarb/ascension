"""Review sheet for hero concept candidates: concept, silhouette, greyscale,
game scale on the game's ground colours, and all candidates standing in a real
frame of the game world.
Usage: python hero_board.py <cutouts_dir> <world_snapshot.png> <out.png>
"""
import sys

from PIL import Image, ImageDraw, ImageFont, ImageOps

cut_dir, snapshot_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]

CANDIDATES = [
    ("A", "Woodsman", "hero_woodsman_17086.png", "Cloak over leather jerkin, linen sleeves, bedroll"),
    ("B", "Ranger", "hero_ranger_17024.png", "Long linen tunic, ochre scarf, satchel strap"),
    ("C", "Pilgrim", "hero_pilgrim_1217.png", "Long cloak with cream lining, leather vest, pack"),
    ("D", "Frontier", "hero_frontier_1248.png", "Linen shirt, ochre sash, bracers, blanket roll"),
]
GROUNDS = [("Dark grass", (0x49, 0x58, 0x3B)), ("Mid grass", (0x64, 0x76, 0x4B)), ("Path", (0x88, 0x87, 0x62))]
ZOOM_1024 = 0.7111  # camera zoom at a 1024x768 canvas
BG, INK, MUTED, CARD = (16, 27, 25), (236, 230, 216), (150, 160, 150), (205, 200, 190)
COL = 400


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    try:
        return ImageFont.truetype(f"C:/Windows/Fonts/{'segoeuib' if bold else 'segoeui'}.ttf", size)
    except OSError:
        return ImageFont.load_default()


def scaled(sprite: Image.Image, height: int) -> Image.Image:
    """Resize with premultiplied alpha so edges don't pick up a halo."""
    w = max(1, round(sprite.width * height / sprite.height))
    return sprite.convert("RGBa").resize((w, height), Image.LANCZOS).convert("RGBA")


def silhouette(sprite: Image.Image) -> Image.Image:
    black = Image.new("RGBA", sprite.size, (8, 8, 8, 255))
    black.putalpha(sprite.split()[3])
    return black


def greyscale(sprite: Image.Image) -> Image.Image:
    g = ImageOps.grayscale(sprite.convert("RGB")).convert("RGBA")
    g.putalpha(sprite.split()[3])
    return g


sprites = [Image.open(f"{cut_dir}/{file}").convert("RGBA") for _, _, file, _ in CANDIDATES]
world = Image.open(snapshot_path).convert("RGB")

concept_h, value_h, strip_h = 460, 200, 96
world_h = 470
H = 70 + 60 + concept_h + 40 + value_h + 40 + len(GROUNDS) * (strip_h + 10) + 60 + world_h + 50
img = Image.new("RGB", (COL * len(CANDIDATES), H), BG)
d = ImageDraw.Draw(img)

d.text((24, 18), "Hero concept candidates", fill=INK, font=font(28, True))
d.text((24, 56), "Z-Image Turbo, local. Judge by the acceptance test in docs/character-design.md: silhouette, values, game size, fits the world.", fill=MUTED, font=font(16))

y0 = 100
for i, ((letter, name, _, note), sprite) in enumerate(zip(CANDIDATES, sprites)):
    x = i * COL
    d.text((x + 24, y0), f"{letter}  {name}", fill=INK, font=font(24, True))
    d.text((x + 24, y0 + 34), note, fill=MUTED, font=font(14))
    y = y0 + 64
    d.rounded_rectangle((x + 16, y, x + COL - 16, y + concept_h), 10, fill=CARD)
    big = scaled(sprite, concept_h - 24)
    img.paste(big, (x + (COL - big.width) // 2, y + 12), big)

    y += concept_h + 16
    d.text((x + 24, y), "Silhouette 72 / 51 px", fill=MUTED, font=font(14))
    d.text((x + 220, y), "Greyscale values", fill=MUTED, font=font(14))
    y += 24
    d.rounded_rectangle((x + 16, y, x + 196, y + value_h), 8, fill=(226, 222, 212))
    for sx, h in ((x + 40, 72), (x + 120, 51)):
        s = scaled(silhouette(sprite), h)
        img.paste(s, (sx, y + value_h - 30 - h), s)
    g = scaled(greyscale(sprite), value_h - 16)
    img.paste(g, (x + 210 + (COL - 226 - g.width) // 2, y + 8), g)

    y += value_h + 16
    for label, colour in GROUNDS:
        d.rounded_rectangle((x + 16, y, x + COL - 16, y + strip_h), 8, fill=colour)
        d.text((x + 28, y + 6), label, fill=(240, 236, 224), font=font(13))
        for sx, h, tag in ((x + 150, 72, "72"), (x + 260, 51, "51")):
            s = scaled(sprite, h)
            img.paste(s, (sx, y + strip_h - 10 - h), s)
            d.text((sx + s.width + 6, y + strip_h - 26), tag, fill=(240, 236, 224), font=font(12))
        y += strip_h + 10
    world_y = y + 20

# In-world: the four candidates standing on the path by the hearth, at the
# hero's real size for a 1024x768 window, shown at 1x and enlarged 2x.
d.text((24, world_y), "In the world at 1024x768 (51 px)", fill=INK, font=font(20, True))
d.text((540, world_y + 4), "Same frame enlarged 3x (nearest neighbour)", fill=INK, font=font(16, True))
placed = world.copy()
feet = [(367, 462), (417, 442), (467, 422), (517, 402)]  # along the trail southwest of the hearth
hero_h = round(72 * ZOOM_1024)
for (fx, fy), sprite in zip(feet, sprites):
    s = scaled(sprite, hero_h)
    placed.paste(s, (fx - s.width // 2, fy - s.height), s)
crop1 = placed.crop((250, 230, 750, 600))  # 500x370 at 1x
img.paste(crop1, (24, world_y + 40))
ZOOM = 3
zx0, zy0 = 330, 335  # enlarged region: 340x140 world pixels around the four figures
crop2 = placed.crop((zx0, zy0, zx0 + 340, zy0 + 140)).resize((340 * ZOOM, 140 * ZOOM), Image.NEAREST)
img.paste(crop2, (540, world_y + 40))
for (fx, fy), (letter, *_) in zip(feet, CANDIDATES):
    lx = 540 + (fx - zx0) * ZOOM - 8
    ly = world_y + 40 + (fy - zy0) * ZOOM + 2
    d.text((lx, ly), letter, fill=(255, 244, 214), font=font(22, True), stroke_width=3, stroke_fill=(20, 20, 20))

img = img.crop((0, 0, img.width, world_y + 40 + 140 * ZOOM + 28))
img.save(out_path)
print(out_path, img.size)
