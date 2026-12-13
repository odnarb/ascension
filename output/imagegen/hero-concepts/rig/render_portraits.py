"""Render the ranger's UI portraits from the rigged model, standing at rest.

Run: blender --background model/ranger_rigged.blend --python rig/render_portraits.py -- <out_dir>

Writes to out_dir:
  hero-ranger-portrait.png  head and shoulders, 160x188 (the HUD's 40x47 slot at 4x).
  hero-ranger-preview.png   the whole figure, 512x512 (the start screen and journal).

Both use the game camera's direction and lights but a lower, 12-degree eye line,
with the hero turned three-quarters to screen right, as he starts in the game.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

out_dir = sys.argv[sys.argv.index("--") + 1]
os.makedirs(out_dir, exist_ok=True)
scene = bpy.context.scene
rig = bpy.data.objects["RangerRig"]
rig.animation_data.action = None
for b in rig.pose.bones:
    b.rotation_quaternion = (1, 0, 0, 0)
    b.location = (0, 0, 0)
# Yaw 45 faces the game camera; the game's south-east row is 71.57.
bpy.data.objects["turn"].rotation_euler = (0, 0, math.radians(71.57))

ELEVATION, AZIMUTH = math.radians(12), math.radians(45)
direction = Vector((math.sin(AZIMUTH) * math.cos(ELEVATION), -math.cos(AZIMUTH) * math.cos(ELEVATION), math.sin(ELEVATION)))
data = bpy.data.cameras.new("PortraitCamera")
data.type = "ORTHO"
camera = bpy.data.objects.new("PortraitCamera", data)
scene.collection.objects.link(camera)
scene.camera = camera


def render(name, size, target_z, ortho_scale):
    target = Vector((0, 0, target_z))
    camera.location = target + 20 * direction
    camera.rotation_euler = (-direction).to_track_quat("-Z", "Y").to_euler()
    data.ortho_scale = ortho_scale
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.filepath = os.path.join(out_dir, name)
    bpy.ops.render.render(write_still=True)


render("hero-ranger-portrait.png", (160, 188), 1.50, 0.66)
render("hero-ranger-preview.png", (512, 512), 0.90, 2.0)
print("RENDERED", out_dir)
