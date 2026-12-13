"""Draw rig/joints.json over the front and right-side preview renders to check the fit.
Usage: python overlay_joints.py <preview_dir> <joints.json> <out.png>
The preview cameras: orthographic, 1.96 m across 760 px vertically, centred at z=0.875.
"""
import json
import sys

from PIL import Image, ImageDraw

prev, joints_path, out = sys.argv[1:4]
J = {k: v for k, v in json.load(open(joints_path)).items() if not k.startswith("_")}
for k in list(J):
    if k.endswith(".L"):
        x, y, z = J[k]
        J[k[:-2] + ".R"] = [-x, y, z]
PX = 760 / (1.75 * 1.12)
BONES = [("pelvis", "spine"), ("spine", "chest"), ("chest", "neck"), ("neck", "head"), ("head", "head_top")]
for side in "LR":
    BONES += [("chest", f"shoulder.{side}"), (f"shoulder.{side}", f"upper_arm.{side}"), (f"upper_arm.{side}", f"forearm.{side}"),
              (f"forearm.{side}", f"hand.{side}"), (f"hand.{side}", f"hand_tip.{side}"), ("pelvis", f"thigh.{side}"),
              (f"thigh.{side}", f"shin.{side}"), (f"shin.{side}", f"foot.{side}"), (f"foot.{side}", f"toe.{side}")]


def project(p, view):
    x, y, z = p
    sx = x if view == "front" else -y  # right view: model turned 90 degrees, front points screen-right
    return 260 + sx * PX, 380 - (z - 0.875) * PX


sheet = Image.new("RGB", (1040, 760), (200, 198, 192))
for i, view in enumerate(["front", "right"]):
    img = Image.open(f"{prev}/view_{view}.png").convert("RGBA")
    sheet.paste(img, (i * 520, 0), img)
    d = ImageDraw.Draw(sheet)
    for a, b in BONES:
        if view == "right" and (a.endswith(".R") or b.endswith(".R")):
            continue
        pa, pb = project(J[a], view), project(J[b], view)
        d.line([(pa[0] + i * 520, pa[1]), (pb[0] + i * 520, pb[1])], fill=(255, 40, 160), width=3)
    for k, p in J.items():
        if view == "right" and k.endswith(".R"):
            continue
        px, py = project(p, view)
        d.ellipse((px + i * 520 - 4, py - 4, px + i * 520 + 4, py + 4), fill=(255, 230, 40))
sheet.save(out)
