"""Frame the turnaround cutouts the way Pixal3D's multi-view rig expects.

Each view becomes a 1024x1024 image on black, centred on its own silhouette
(for an orthographic view the silhouette's extent is the object's extent along
that axis), with one scale for every view: the tallest view spans 1/1.1 of the
frame.
Usage: python prepare_views.py <turnaround_dir> <out_dir>
"""
import os
import sys

from PIL import Image

turn_dir, out_dir = sys.argv[1], sys.argv[2]
os.makedirs(out_dir, exist_ok=True)
VIEWS = {"front": "ranger-front.png", "left": "ranger-side.png", "back": "ranger-back.png"}
SIZE, PAD = 1024, 1.1

cut = {}
for name, file in VIEWS.items():
    img = Image.open(os.path.join(turn_dir, file)).convert("RGBA")
    alpha = img.split()[3].point(lambda a: 255 if a > 24 else 0)
    cut[name] = img.crop(alpha.getbbox())

tallest = max(v.height for v in cut.values())
scale = SIZE / (tallest * PAD)
for name, view in cut.items():
    w, h = round(view.width * scale), round(view.height * scale)
    v = view.convert("RGBa").resize((w, h), Image.LANCZOS).convert("RGBA")
    frame = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    frame.paste(v, ((SIZE - w) // 2, (SIZE - h) // 2), v)
    black = Image.new("RGB", (SIZE, SIZE), (0, 0, 0))
    black.paste(frame, (0, 0), frame)
    black.save(os.path.join(out_dir, f"{name}.png"))
    print(name, (w, h))
