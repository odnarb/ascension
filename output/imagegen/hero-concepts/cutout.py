"""Cut generated hero concepts out of their flat grey background.

Background = pixels connected to the image border whose colour is close to the
border median. The soft floor shadow under the feet is removed the same way,
with a looser tolerance limited to the bottom of the figure.
Usage: python cutout.py <in_dir> <out_dir>
"""
import glob
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

in_dir, out_dir = sys.argv[1], sys.argv[2]
os.makedirs(out_dir, exist_ok=True)


def grow(seed: np.ndarray, allowed: np.ndarray) -> np.ndarray:
    """Flood fill: expand seed through allowed pixels (4-connected)."""
    mask = seed & allowed
    while True:
        grown = mask.copy()
        grown[1:] |= mask[:-1]
        grown[:-1] |= mask[1:]
        grown[:, 1:] |= mask[:, :-1]
        grown[:, :-1] |= mask[:, 1:]
        grown &= allowed
        if (grown == mask).all():
            return mask
        # jump ahead: repeat a few cheap steps before the equality test
        for _ in range(15):
            g = grown.copy()
            g[1:] |= grown[:-1]
            g[:-1] |= grown[1:]
            g[:, 1:] |= grown[:, :-1]
            g[:, :-1] |= grown[:, 1:]
            grown = g & allowed
        mask = grown


for path in sorted(glob.glob(os.path.join(in_dir, "hero_*.png"))):
    rgb = np.asarray(Image.open(path).convert("RGB")).astype(np.int16)
    h, w, _ = rgb.shape
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    bg = np.median(border, axis=0)
    dist = np.abs(rgb - bg).max(axis=2)
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    lum = rgb.mean(axis=2)

    seed = np.zeros((h, w), bool)
    seed[0, :] = seed[-1, :] = seed[:, 0] = seed[:, -1] = True
    background = grow(seed, dist < 22)

    # Figure bounding box from what is left, then strip the floor shadow:
    # grey, fairly light pixels in the bottom 14% of the figure touching background.
    ys, xs = np.nonzero(~background)
    top, bottom = ys.min(), ys.max()
    band = np.zeros((h, w), bool)
    band[int(bottom - (bottom - top) * 0.14):, :] = True
    # Shadow = the background's own hue, only darker: compare colour/brightness ratios.
    chroma = rgb / np.maximum(lum, 1)[..., None]
    bg_chroma = bg / bg.mean()
    same_hue = np.abs(chroma - bg_chroma).max(axis=2) < 0.07
    shadowy = band & same_hue & (lum > bg.mean() - 110)
    background = grow(background, (dist < 22) | shadowy)
    # Enclosed gaps (between legs, arm and body) that are plain background colour.
    background |= dist < 10

    alpha = Image.fromarray(np.where(background, 0, 255).astype(np.uint8))
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    img = Image.open(path).convert("RGBA")
    img.putalpha(alpha)
    img = img.crop(img.getbbox())
    name = os.path.basename(path).replace("_00001_", "")
    img.save(os.path.join(out_dir, name))
    print(name, img.size)
