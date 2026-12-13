"""Assemble the final Ranger turnaround from the generated sheet and its inpainted fixes,
then cut each view out.

The base sheet (seed 318429) supplies front, three-quarter front and side.
Inpaint seed 7000 adds the bedroll to the side and back views; inpaint seed
15492863 supplies the only true three-quarter back. The generated back view had
the satchel strap mirrored, so it is flipped to match the front (strap from his
right shoulder to his left hip).
Usage: python compose_turnaround.py turnaround/source turnaround
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)

side_and_back = Image.open(f"{src}/fix318429_7000.png").convert("RGB")
three_quarter_back = Image.open(f"{src}/fix318429_15492863.png").convert("RGB")
sheet = side_and_back.copy()
sheet.paste(three_quarter_back.crop((1600, 0, 2048, 1024)), (1600, 0))


def alpha_mask(img: Image.Image) -> np.ndarray:
    rgb = np.asarray(img).astype(np.int16)
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    bg = np.median(border, axis=0)
    # Flat background everywhere, so a plain colour distance is enough here.
    return np.abs(rgb - bg).max(axis=2) >= 14


def figures(mask: np.ndarray) -> list[tuple[int, int]]:
    """Column spans that contain figure pixels, split at empty columns."""
    cols = mask.sum(axis=0) > 3
    spans, start = [], None
    for x, filled in enumerate(cols):
        if filled and start is None:
            start = x
        elif not filled and start is not None:
            if x - start > 40:
                spans.append((start, x))
            start = None
    if start is not None:
        spans.append((start, len(cols)))
    return spans


mask = alpha_mask(sheet)
spans = figures(mask)
assert len(spans) == 5, spans
names = ["front", "three-quarter-front", "side", "back", "three-quarter-back"]

# Flip the back view in place to correct the mirrored strap.
x0, x1 = spans[3]
pad = 6
box = (x0 - pad, 0, x1 + pad, sheet.height)
sheet.paste(sheet.crop(box).transpose(Image.FLIP_LEFT_RIGHT), box[:2])
sheet.save(f"{out}/ranger-turnaround-sheet.png")

mask = alpha_mask(sheet)
alpha = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
rgba = sheet.convert("RGBA")
rgba.putalpha(alpha)
ys = np.nonzero(mask.any(axis=1))[0]
top, bottom = ys.min(), ys.max() + 1  # one shared crop height keeps every view at the same scale
for name, (a, b) in zip(names, spans):
    view = rgba.crop((a - 4, top - 4, b + 4, bottom + 4))
    view.save(f"{out}/ranger-{name}.png")
    print(name, view.size)
