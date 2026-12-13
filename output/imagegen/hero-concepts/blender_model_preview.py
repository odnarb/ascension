"""Render a generated hero model for review: a five-view turnaround and the
game's camera in eight directions.

Run: blender --background --factory-startup --python blender_model_preview.py -- <model.glb> <out_dir> [front_yaw_degrees]

The model is scaled to 1.75 m with its feet on the ground at the origin. Its
front is assumed to face -Y; pass front_yaw_degrees to correct that.
The game camera matches Ascension's 80x40 tiles (2:1 dimetric: 30 degrees
down, 45 degrees around, orthographic) with one fixed scale for every frame.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
model_path, out_dir = args[0], args[1]
front_yaw = math.radians(float(args[2])) if len(args) > 2 else 0.0
os.makedirs(out_dir, exist_ok=True)
HEIGHT = 1.75

scene = bpy.context.scene
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj, do_unlink=True)
for engine in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        scene.render.engine = engine
        break
    except TypeError:
        continue
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"
world = bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.55, 0.57, 0.6, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.9

# ---- import and normalise ----------------------------------------------------
bpy.ops.import_scene.gltf(filepath=model_path)
meshes = [o for o in scene.objects if o.type == "MESH"]
bpy.context.view_layer.update()
corners = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
lo = Vector((min(c.x for c in corners), min(c.y for c in corners), min(c.z for c in corners)))
hi = Vector((max(c.x for c in corners), max(c.y for c in corners), max(c.z for c in corners)))
faces = sum(len(o.data.polygons) for o in meshes)
print(f"MODEL meshes={len(meshes)} faces={faces} size={tuple(round(v, 3) for v in hi - lo)}")

root = bpy.data.objects.new("root", None)
scene.collection.objects.link(root)
offset = bpy.data.objects.new("offset", None)
scene.collection.objects.link(offset)
offset.parent = root
s = HEIGHT / (hi.z - lo.z)
offset.scale = (s, s, s)
offset.location = (-(lo.x + hi.x) / 2 * s, -(lo.y + hi.y) / 2 * s, -lo.z * s)
for o in scene.objects:
    if o.parent is None and o not in (root, offset) and o.type != "CAMERA":
        o.parent = offset


def light(name, energy, rgb, loc):
    data = bpy.data.lights.new(name, "SUN")
    data.energy = energy
    data.color = rgb
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = loc
    track = obj.constraints.new("TRACK_TO")
    track.target = root
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"
    return obj


def camera(location, rotation, ortho_scale):
    data = bpy.data.cameras.new("cam")
    data.type = "ORTHO"
    data.ortho_scale = ortho_scale
    cam = bpy.data.objects.new("cam", data)
    scene.collection.objects.link(cam)
    cam.location = location
    cam.rotation_euler = rotation
    scene.camera = cam
    return cam


# ---- five-view turnaround (camera fixed, model turned) -----------------------
key = light("key", 2.2, (1.0, 0.95, 0.88), (-6, -10, 9))
camera((0, -20, HEIGHT / 2), (math.radians(90), 0, 0), HEIGHT * 1.12)
scene.render.resolution_x, scene.render.resolution_y = 520, 760
for name, deg in [("front", 0), ("three-quarter-front", 35), ("right", 90), ("back", 180), ("left", 270)]:
    root.rotation_euler = (0, 0, front_yaw + math.radians(deg))
    scene.render.filepath = os.path.join(out_dir, f"view_{name}.png")
    bpy.ops.render.render(write_still=True)

# ---- game camera, eight directions ------------------------------------------
bpy.data.objects.remove(key, do_unlink=True)
elevation, azimuth = math.radians(30), math.radians(45)
target = Vector((0, 0, HEIGHT / 2))
cam = camera(target + 20 * Vector((math.sin(azimuth) * math.cos(elevation), -math.cos(azimuth) * math.cos(elevation), math.sin(elevation))),
             (math.radians(90) - elevation, 0, azimuth), 2.4)
light("key", 3.5, (1.0, 0.86, 0.66), (-12, 0, 14))
light("fill", 0.9, (0.62, 0.76, 0.86), cam.location * 0.5)
world.node_tree.nodes["Background"].inputs[0].default_value = (0.20, 0.24, 0.22, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.6
scene.render.resolution_x = scene.render.resolution_y = 256
# Root yaw that makes the character face each screen direction (front is -Y).
for i, (name, deg) in enumerate([("S", 45), ("SE", 90), ("E", 135), ("NE", 180), ("N", 225), ("NW", 270), ("W", 315), ("SW", 0)]):
    root.rotation_euler = (0, 0, front_yaw + math.radians(deg))
    scene.render.filepath = os.path.join(out_dir, f"game_{i}_{name}.png")
    bpy.ops.render.render(write_still=True)
print("RENDERED to", out_dir)
