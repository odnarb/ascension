"""Print horizontal cross-sections of the hero model to locate joints.
Run: blender --background --factory-startup --python rig/measure_mesh.py -- <model.glb>
"""
import sys

import bpy
import numpy as np

path = sys.argv[sys.argv.index("--") + 1]
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.import_scene.gltf(filepath=path)
mesh = [o for o in bpy.context.scene.objects if o.type == "MESH"][0]
m = mesh.matrix_world
v = np.array([tuple(m @ x.co) for x in mesh.data.vertices])
lo, hi = v.min(0), v.max(0)
s = 1.75 / (hi[2] - lo[2])
v = (v - [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]) * s
print("scaled bbox", v.min(0).round(3), v.max(0).round(3), "verts", len(v))


def clusters(vals, gap=0.025):
    vals = np.sort(vals)
    out, start = [], vals[0]
    for a, b in zip(vals[:-1], vals[1:]):
        if b - a > gap:
            out.append((round(start, 3), round(a, 3)))
            start = b
    out.append((round(start, 3), round(vals[-1], 3)))
    return out


for z in np.arange(0.02, 1.76, 0.05):
    band = v[np.abs(v[:, 2] - z) < 0.012]
    if len(band) == 0:
        continue
    cx = clusters(band[:, 0])
    print(f"z={z:.2f} n={len(band):5d} x-clusters={cx} y=[{band[:,1].min():.3f},{band[:,1].max():.3f}]")
