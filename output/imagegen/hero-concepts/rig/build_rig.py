"""Rig the generated hero model, key a jog cycle, and render it from the game camera.

Run: blender --background --factory-startup --python rig/build_rig.py -- <model.glb> <joints.json> <out.blend> <render_dir>

1. Imports the model, scales it to 1.75 m with the feet at z=0 and bakes that
   into the mesh.
2. Builds a skeleton from joints.json and computes skin weights: each body
   region (head, arms, legs below the coat, torso) is weighted by distance to
   its own bones, then two areas get set rules:
   - The coat between the belt and the hem blends from the pelvis at the belt
     to 75% thighs at the hem, so it swings with the legs without stretching
     between them.
   - The bedroll follows the chest only, so arm swing doesn't bend it.
   Weights are then smoothed over the mesh edges.
3. Keys an 8-frame jog cycle in place, with a flight phase between steps. A
   two-bone solver in the side plane keeps each planted foot on the ground
   while its toe travels back at a steady speed; the heel peels up before
   toe-off. Played so the ground moves CYCLE_M metres per cycle, nothing slides.
4. Renders 8 directions x 8 frames from the game camera (2:1 dimetric, one
   orthographic scale for every frame) plus a side view for checking the gait.
   The diagonals face the game's 45-degree screen diagonals.
5. Renders a standing frame in the same 8 directions: the model's own pose,
   with the skeleton at rest.
"""
import json
import math
import os
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

args = sys.argv[sys.argv.index("--") + 1:]
model_path, joints_path, blend_out, render_dir = args[:4]
os.makedirs(render_dir, exist_ok=True)
HEIGHT = 1.75
FRAMES = 8
STANCE = 0.38        # share of the cycle each foot is on the ground; both feet are off it twice a cycle
REACH = 0.20         # the foot lands this far ahead of its rest position (m)
PUSH = 0.45          # and its toe leaves the ground this far behind
HEEL_PEEL = 62       # foot angle below horizontal at toe-off, degrees (23.6 at rest)
BOB_BASE, BOB_AMP = -0.045, 0.02  # pelvis height offset; lowest just after each landing
CYCLE_M = (REACH + PUSH) / STANCE  # ground covered per cycle when the feet don't slide

scene = bpy.context.scene
J = {k: Vector(v) for k, v in json.load(open(joints_path)).items() if not k.startswith("_")}
for k in list(J):
    if k.endswith(".L"):
        J[k[:-2] + ".R"] = Vector((-J[k].x, J[k].y, J[k].z))
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)

# ---- import and normalise into the mesh data --------------------------------
bpy.ops.import_scene.gltf(filepath=model_path)
mesh_obj = [o for o in scene.objects if o.type == "MESH"][0]
bpy.context.view_layer.update()
world = mesh_obj.matrix_world.copy()
mesh_obj.parent = None
mesh_obj.data.transform(world)
mesh_obj.matrix_world = Matrix.Identity(4)
for o in list(scene.objects):
    if o is not mesh_obj:
        bpy.data.objects.remove(o, do_unlink=True)
co = [v.co for v in mesh_obj.data.vertices]
lo = Vector((min(c.x for c in co), min(c.y for c in co), min(c.z for c in co)))
hi = Vector((max(c.x for c in co), max(c.y for c in co), max(c.z for c in co)))
s = HEIGHT / (hi.z - lo.z)
mesh_obj.data.transform(Matrix.Scale(s, 4) @ Matrix.Translation(-Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))))
mesh_obj.name = "Ranger"


def welded_graph(me):
    """Vertices merged by position (the mesh is split along UV seams) and their edges."""
    pos = np.array([v.co[:] for v in me.vertices])
    _, weld = np.unique(np.round(pos / 1e-5).astype(np.int64), axis=0, return_inverse=True)
    weld = weld.ravel()
    e = weld[np.array([ed.vertices[:] for ed in me.edges])]
    return pos, weld, weld.max() + 1, e[e[:, 0] != e[:, 1]]


def grow(mask, e):
    hit = np.bincount(e[:, 0], weights=mask[e[:, 1]], minlength=len(mask))
    hit += np.bincount(e[:, 1], weights=mask[e[:, 0]], minlength=len(mask))
    return mask | (hit > 0)


def vertex_colours(me):
    """Base colour texture sampled at each vertex's UVs."""
    img = None
    for mat in me.materials:
        for nd in mat.node_tree.nodes:
            if nd.type == "BSDF_PRINCIPLED" and nd.inputs["Base Color"].links:
                src = nd.inputs["Base Color"].links[0].from_node
                img = getattr(src, "image", None) or img
    img = img or next(nd.image for mat in me.materials for nd in mat.node_tree.nodes if nd.type == "TEX_IMAGE")
    w, h = img.size
    px = np.empty(w * h * 4, np.float32)
    img.pixels.foreach_get(px)
    px = px.reshape(h, w, 4)
    uv = np.empty(len(me.loops) * 2, np.float32)
    me.uv_layers.active.data.foreach_get("uv", uv)
    uv = uv.reshape(-1, 2)
    lv = np.empty(len(me.loops), np.int64)
    me.loops.foreach_get("vertex_index", lv)
    c = px[np.clip((uv[:, 1] * h).astype(int), 0, h - 1), np.clip((uv[:, 0] * w).astype(int), 0, w - 1), :3]
    out, cnt = np.zeros((len(me.vertices), 3)), np.zeros(len(me.vertices))
    np.add.at(out, lv, c)
    np.add.at(cnt, lv, 1)
    return out / np.maximum(cnt, 1)[:, None]


# The remesher fused each hand to the coat where they touch (z ~0.75). Find the
# bare forearms and hands by skin colour, close small gaps (dark finger creases),
# and cut the faces that join them to the coat so the arms can swing freely.
me = mesh_obj.data
pos, weld, nu, wedges = welded_graph(me)
rgb = vertex_colours(me)
r, g, b = rgb.T
zone = (np.abs(pos[:, 0]) > 0.17) & (pos[:, 2] > 0.60) & (pos[:, 2] < 1.10)
skin_u = np.zeros(nu)
np.maximum.at(skin_u, weld, ((r > 0.42) & (r - g > 0.16) & (r - b > 0.22) & zone).astype(float))
zone_u = np.zeros(nu, bool)
zone_u[weld] = zone
arm_u = skin_u > 0
for _ in range(2):
    arm_u = grow(arm_u, wedges)
for _ in range(2):
    arm_u = ~grow(~arm_u, wedges)
arm_u &= zone_u
arm_v = arm_u[weld]


def seg_distance(pts, a, c):
    a, c = np.array(a[:]), np.array(c[:])
    t = np.clip(((pts - a) @ (c - a)) / ((c - a) @ (c - a)), 0, 1)
    return np.linalg.norm(pts - (a + t[:, None] * (c - a)), axis=1)


# Gaps filled by the closing must lie within a hand's reach of the arm bones,
# so the pouch beside the left hand doesn't join it.
reach = np.full(len(pos), np.inf)
for sd in "LR":
    for a, c in ((f"forearm.{sd}", f"hand.{sd}"), (f"hand.{sd}", f"hand_tip.{sd}")):
        reach = np.minimum(reach, seg_distance(pos, J[a], J[c]))
skin_v = skin_u[weld] > 0
arm_v &= skin_v | (reach < 0.055)
loop_v = np.empty(len(me.loops), np.int64)
me.loops.foreach_get("vertex_index", loop_v)
starts = np.array([pl.loop_start for pl in me.polygons])
n_arm = np.add.reduceat(arm_v[loop_v].astype(int), starts)
n_all = np.array([pl.loop_total for pl in me.polygons])
top = np.maximum.reduceat(pos[loop_v, 2], starts)
bridge = np.nonzero((n_arm > 0) & (n_arm < n_all) & (top < 0.95))[0]
bm = bmesh.new()
bm.from_mesh(me)
orig = bm.verts.layers.int.new("orig")
for v in bm.verts:
    v[orig] = v.index
bm.faces.ensure_lookup_table()
bmesh.ops.delete(bm, geom=[bm.faces[i] for i in bridge], context="FACES")  # also drops edges left unused, so smoothing cannot cross the cut
bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
kept = np.array([v[orig] for v in bm.verts])
bm.verts.layers.int.remove(orig)
bm.to_mesh(me)
bm.free()
ARM_SKIN = arm_v[kept]
print(f"HANDS skin_verts={ARM_SKIN.sum()} bridge_faces_cut={len(bridge)} verts_dropped={len(arm_v) - len(kept)}")

# ---- skeleton ----------------------------------------------------------------

arm_data = bpy.data.armatures.new("RangerRig")
rig = bpy.data.objects.new("RangerRig", arm_data)
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
eb = arm_data.edit_bones


def bone(name, head, tail, parent=None, deform=True):
    b = eb.new(name)
    b.head, b.tail = head, tail
    b.use_deform = deform
    if parent:
        b.parent = eb[parent]
        b.use_connect = (b.head - eb[parent].tail).length < 1e-4
    return b


bone("root", Vector((0, 0, 0)), Vector((0, 0.25, 0)), deform=False)
bone("pelvis", J["pelvis"], J["spine"], "root")
bone("spine", J["spine"], J["chest"], "pelvis")
bone("chest", J["chest"], J["neck"], "spine")
bone("neck", J["neck"], J["head"], "chest")
bone("head", J["head"], J["head_top"], "neck")
for sd in "LR":
    bone(f"shoulder.{sd}", J[f"shoulder.{sd}"], J[f"upper_arm.{sd}"], "chest")
    bone(f"upper_arm.{sd}", J[f"upper_arm.{sd}"], J[f"forearm.{sd}"], f"shoulder.{sd}")
    bone(f"forearm.{sd}", J[f"forearm.{sd}"], J[f"hand.{sd}"], f"upper_arm.{sd}")
    bone(f"hand.{sd}", J[f"hand.{sd}"], J[f"hand_tip.{sd}"], f"forearm.{sd}")
    bone(f"thigh.{sd}", J[f"thigh.{sd}"], J[f"shin.{sd}"], "pelvis")
    bone(f"shin.{sd}", J[f"shin.{sd}"], J[f"foot.{sd}"], f"thigh.{sd}")
    bone(f"foot.{sd}", J[f"foot.{sd}"], J[f"toe.{sd}"], f"shin.{sd}")
bpy.ops.object.mode_set(mode="OBJECT")

# ---- skinning ------------------------------------------------------------------
# Bone heat weighting leaves ~10% of this generated mesh unweighted and tears the
# coat, so weights are computed here: distance to the nearest allowed bone for
# each body region, hand-set rules for the coat and bedroll, then smoothing over
# the mesh so neighbouring vertices never disagree sharply.

bpy.ops.object.select_all(action="DESELECT")
mesh_obj.select_set(True)
rig.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type="ARMATURE_NAME")
DEFORM = [b.name for b in arm_data.bones if b.use_deform]
col = {n: i for i, n in enumerate(DEFORM)}
P = np.array([v.co[:] for v in mesh_obj.data.vertices])
x, y, z = P[:, 0], P[:, 1], P[:, 2]
n = len(P)


def seg_dist(name):
    b = arm_data.bones[name]
    a, c = np.array(b.head_local[:]), np.array(b.tail_local[:])
    ac = c - a
    t = np.clip(((P - a) @ ac) / (ac @ ac), 0, 1)
    return np.linalg.norm(P - (a + t[:, None] * ac), axis=1)


D = np.stack([seg_dist(b) for b in DEFORM], axis=1)


def by_distance(mask, names):
    idx = [col[b] for b in names]
    w = 1.0 / (D[np.ix_(mask, idx)] + 0.01) ** 4
    W[np.ix_(mask, idx)] = w / w.sum(axis=1, keepdims=True)


W = np.zeros((n, len(DEFORM)))
left = x >= 0
sides = {"L": left, "R": ~left}
torso = ["pelvis", "spine", "chest", "neck", "shoulder.L", "shoulder.R"]
assigned = np.zeros(n, bool)

bedroll = (y > 0.045) & (z > 1.24) & (z < 1.50)
head = (z >= 1.48) & ~bedroll
neck_zone = (z >= 1.40) & (z < 1.48) & ~bedroll & (np.abs(x) < 0.14)
W[bedroll, col["chest"]] = 1
W[head, col["head"]] = 1
assigned |= bedroll | head
by_distance(neck_zone & ~assigned, ["chest", "neck", "head"])
assigned |= neck_zone

for sd, m in sides.items():
    arm_d = np.minimum(D[:, col[f"upper_arm.{sd}"]], D[:, col[f"forearm.{sd}"]])
    hand = m & ~assigned & ARM_SKIN  # bare forearm and hand, found by skin colour above
    arm = m & ~assigned & ~hand & (arm_d < 0.07) & (z > 0.95)  # sleeve
    by_distance(hand | arm, [f"upper_arm.{sd}", f"forearm.{sd}", f"hand.{sd}"])
    assigned |= hand | arm

for sd, m in sides.items():
    legs = m & ~assigned & (z < 0.45)
    by_distance(legs, [f"thigh.{sd}", f"shin.{sd}", f"foot.{sd}"])
    assigned |= legs

rest = ~assigned
by_distance(rest, torso)

# Coat between belt and hem: pelvis at the belt, 75% thighs at the hem.
coat = rest & (z > 0.40) & (z < 0.95)
t = np.clip((0.92 - z) / (0.92 - 0.40), 0, 1)
legshare = 0.75 * t ** 1.2
side = 1 / (1 + np.exp(-x / 0.05))
target = np.zeros((n, len(DEFORM)))
target[:, col["pelvis"]] = 1 - legshare
target[:, col["thigh.L"]] = legshare * side
target[:, col["thigh.R"]] = legshare * (1 - side)
# Legs hidden inside the coat follow the legs near the hem, then the coat above.
for sd, m in sides.items():
    near = m & coat & (D[:, col[f"thigh.{sd}"]] < 0.075) & (z < 0.60)
    r = np.clip((z - 0.45) / 0.15, 0, 1)[near]
    legw = np.zeros((near.sum(), len(DEFORM)))
    idx = [col[f"thigh.{sd}"], col[f"shin.{sd}"]]
    w = 1.0 / (D[np.ix_(near, idx)] + 0.01) ** 4
    legw[:, idx] = w / w.sum(axis=1, keepdims=True)
    target[near] = r[:, None] * target[near] + (1 - r[:, None]) * legw
blend = np.clip((0.95 - z) / 0.07, 0, 1)[coat][:, None]
W[coat] = blend * target[coat] + (1 - blend) * W[coat]

# Smooth over mesh edges. The mesh is split into ~1000 pieces along its UV seams,
# so smooth on vertices merged by position, or the seams would tear apart.
_, weld, nu, edges = welded_graph(mesh_obj.data)
Wu = np.zeros((nu, W.shape[1]))
np.add.at(Wu, weld, W)
Wu /= np.bincount(weld, minlength=nu)[:, None]
deg = np.bincount(edges.ravel(), minlength=nu).astype(float)[:, None]
for _ in range(8):
    acc = np.zeros_like(Wu)
    np.add.at(acc, edges[:, 0], Wu[edges[:, 1]])
    np.add.at(acc, edges[:, 1], Wu[edges[:, 0]])
    Wu = 0.5 * Wu + 0.5 * acc / np.maximum(deg, 1)
W = Wu[weld]
W[W < 0.02] = 0
W /= W.sum(axis=1, keepdims=True)

groups = {b: mesh_obj.vertex_groups.get(b) or mesh_obj.vertex_groups.new(name=b) for b in DEFORM}
for j, b in enumerate(DEFORM):
    nz = np.nonzero(W[:, j])[0]
    for i in nz:
        groups[b].add([int(i)], float(W[i, j]), "REPLACE")
print(f"WEIGHTS verts={n} welded={nu} bedroll={bedroll.sum()} head={head.sum()} coat={coat.sum()} unweighted={(W.sum(axis=1) == 0).sum()}")

# ---- jog cycle -----------------------------------------------------------------
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="POSE")
pb = rig.pose.bones
for b in pb:
    b.rotation_mode = "QUATERNION"
X, Z = Vector((1, 0, 0)), Vector((0, 0, 1))


def rotate(name, axis, angle):
    """Rotate a bone about a world axis (as seen in the rest pose) at its head."""
    m = pb[name].bone.matrix_local
    local = m.inverted() @ Matrix.Rotation(angle, 4, axis) @ m
    pb[name].rotation_quaternion = local.to_quaternion()


def side_angle(a, b):
    """Forward angle of segment a->b from straight down, in the side (y, z) plane. Forward is -Y."""
    return math.atan2(-(b.y - a.y), a.z - b.z)


def smoothstep(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


def catmull(points, k):
    """Catmull-Rom curve through evenly spaced points (ends repeated), k in [0, 1]."""
    n = len(points) - 1
    pos_ = min(k * n, n - 1e-9)
    i, t = int(pos_), pos_ - int(pos_)
    p0, p1, p2, p3 = points[max(i - 1, 0)], points[i], points[i + 1], points[min(i + 2, n)]
    return tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
                 for a, b, c, d in zip(p0, p1, p2, p3))


def stance(k, sd):
    """Ankle (y, z) and toe-up angle while the foot is down. The toe travels back at a
    steady speed; in the second half the heel peels up and the foot pivots on the toe."""
    ankle, toe = J[f"foot.{sd}"], J[f"toe.{sd}"]
    length = math.hypot(ankle.y - toe.y, ankle.z - toe.z)
    rest_angle = math.atan2(ankle.z - toe.z, ankle.y - toe.y)
    angle = rest_angle + (math.radians(HEEL_PEEL) - rest_angle) * smoothstep((k - 0.5) / 0.5)
    toe_y = toe.y - REACH + (REACH + PUSH) * k
    return toe_y + length * math.cos(angle), toe.z + length * math.sin(angle), -(angle - rest_angle)


def foot_target(p, sd):
    """Ankle target (y, z) and toe-up angle for a leg at cycle phase p."""
    rest = J[f"foot.{sd}"]
    u = (p - (0.0 if sd == "L" else 0.5)) % 1.0
    if u < STANCE:
        return stance(u / STANCE, sd)
    # Swing, relative to the ankle's rest position: kick the heel up behind, drive
    # the knee forward with the foot tucked, then reach out and down to land.
    oy, oz, ot = stance(1.0, sd)
    path = [(oy - rest.y, oz - rest.z, math.degrees(ot)), (0.40, 0.25, -45), (0.24, 0.36, -30),
            (0.00, 0.32, -10), (-0.18, 0.15, 5), (-REACH, 0.0, 0.0)]
    dy, dz, toe = catmull(path, (u - STANCE) / (1 - STANCE))
    return rest.y + dy, rest.z + dz, math.radians(toe)


thigh_len = {sd: (Vector((0, J[f"thigh.{sd}"].y, J[f"thigh.{sd}"].z)) - Vector((0, J[f"shin.{sd}"].y, J[f"shin.{sd}"].z))).length for sd in "LR"}
shin_len = {sd: (Vector((0, J[f"shin.{sd}"].y, J[f"shin.{sd}"].z)) - Vector((0, J[f"foot.{sd}"].y, J[f"foot.{sd}"].z))).length for sd in "LR"}
rest_thigh = {sd: side_angle(J[f"thigh.{sd}"], J[f"shin.{sd}"]) for sd in "LR"}
rest_shin = {sd: side_angle(J[f"shin.{sd}"], J[f"foot.{sd}"]) for sd in "LR"}

overreach = 0.0
for f in range(FRAMES + 1):
    p = (f % FRAMES) / FRAMES
    frame = f + 1
    bob = BOB_BASE - BOB_AMP * math.cos(4 * math.pi * (p - 0.16))
    pb["pelvis"].location = pb["pelvis"].bone.matrix_local.to_3x3().inverted() @ Vector((0, 0, bob))
    rotate("pelvis", Z, math.radians(-5) * math.cos(2 * math.pi * p))  # hip forward with its leg
    rotate("spine", X, math.radians(5))                                  # lean into the jog
    rotate("chest", X, math.radians(3))
    rotate("chest", Z, math.radians(8) * math.cos(2 * math.pi * p))   # shoulders counter the hips
    rotate("neck", X, math.radians(-5))                                  # keep the eyes ahead
    rotate("neck", Z, math.radians(-4) * math.cos(2 * math.pi * p))
    for sd in "LR":
        hip = J[f"thigh.{sd}"] + Vector((0, 0, bob))
        ty, tz, toe_up = foot_target(p, sd)
        dy, dz = ty - hip.y, tz - hip.z
        l1, l2 = thigh_len[sd], shin_len[sd]
        overreach = max(overreach, math.hypot(dy, dz) - (l1 + l2))
        d = min(math.hypot(dy, dz), l1 + l2 - 1e-4)
        a1 = math.acos(max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))))
        knee = math.pi - math.acos(max(-1, min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))))
        thigh_fwd = math.atan2(-dy, -dz) + a1
        shin_fwd = thigh_fwd - knee
        # Forward swing of a downward segment is a negative rotation about +X.
        rotate(f"thigh.{sd}", X, -(thigh_fwd - rest_thigh[sd]))
        rotate(f"shin.{sd}", X, -((shin_fwd - rest_shin[sd]) - (thigh_fwd - rest_thigh[sd])))
        rotate(f"foot.{sd}", X, -(toe_up - (shin_fwd - rest_shin[sd])))
        # Arms bent and pumping against the leg on the same side.
        # The forearm reaches about horizontal at the front of the swing.
        swing = math.radians(25) * (-math.cos(2 * math.pi * p)) * (1 if sd == "L" else -1)
        rotate(f"upper_arm.{sd}", X, -swing)
        rotate(f"forearm.{sd}", X, -(math.radians(58) + 0.3 * max(0.0, swing)))
    for b in pb:
        b.keyframe_insert("rotation_quaternion", frame=frame)
    pb["pelvis"].keyframe_insert("location", frame=frame)
print(f"JOG cycle={CYCLE_M:.2f} m overreach={overreach * 100:.1f} cm (positive means a planted foot floats)")
bpy.ops.object.mode_set(mode="OBJECT")
scene.frame_start, scene.frame_end = 1, FRAMES
action = rig.animation_data.action
action.name = "jog"

# ---- render setup (same camera and light as blender_model_preview.py) ---------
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
w = bpy.data.worlds.new("World")
scene.world = w
w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.20, 0.24, 0.22, 1)
w.node_tree.nodes["Background"].inputs[1].default_value = 0.6
turn = bpy.data.objects.new("turn", None)  # turns the rig to face each direction
scene.collection.objects.link(turn)
rig.parent = turn


def light(name, energy, rgb, loc):
    data = bpy.data.lights.new(name, "SUN")
    data.energy, data.color = energy, rgb
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = loc
    track = obj.constraints.new("TRACK_TO")
    track.target, track.track_axis, track.up_axis = turn, "TRACK_NEGATIVE_Z", "UP_Y"


def camera(name, location, rotation, ortho_scale):
    data = bpy.data.cameras.new(name)
    data.type, data.ortho_scale = "ORTHO", ortho_scale
    cam = bpy.data.objects.new(name, data)
    scene.collection.objects.link(cam)
    cam.location, cam.rotation_euler = location, rotation
    return cam


elev, azim = math.radians(30), math.radians(45)
target = Vector((0, 0, HEIGHT / 2))
game_cam = camera("GameCamera", target + 20 * Vector((math.sin(azim) * math.cos(elev), -math.cos(azim) * math.cos(elev), math.sin(elev))),
                  (math.radians(90) - elev, 0, azim), 2.4)
side_cam = camera("SideCamera", (20, 0, HEIGHT / 2), (math.radians(90), 0, math.radians(90)), HEIGHT * 1.12)
light("key", 3.5, (1.0, 0.86, 0.66), (-12, 0, 14))
light("fill", 0.9, (0.62, 0.76, 0.86), game_cam.location * 0.5)

bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version = 0  # no .blend1 backup
bpy.ops.wm.save_as_mainfile(filepath=blend_out)
print("SAVED", blend_out)

# Side view of the gait (camera on +X looks at the character's left side; front is screen-left).
scene.camera = side_cam
scene.render.resolution_x, scene.render.resolution_y = 520, 760
for f in range(FRAMES):
    scene.frame_set(f + 1)
    scene.render.filepath = os.path.join(render_dir, f"side_{f}.png")
    bpy.ops.render.render(write_still=True)

scene.camera = game_cam
scene.render.resolution_x = scene.render.resolution_y = 256
# The game moves the hero along 8 screen directions 45 degrees apart. On a 2:1
# screen a heading at screen angle a runs along the ground at atan2(2 sin a, cos a),
# so the diagonals face 63.4 degrees from the screen's horizontal, not 45.
# Root yaw 135 faces screen-right (E); yaw 45 faces the viewer (S).
DIRECTIONS = ["S", "SE", "E", "NE", "N", "NW", "W", "SW"]


def face(name):
    screen = math.radians({"E": 0, "SE": 45, "S": 90, "SW": 135, "W": 180, "NW": 225, "N": 270, "NE": 315}[name])
    turn.rotation_euler = (0, 0, math.radians(135) - math.atan2(2 * math.sin(screen), math.cos(screen)))


for i, name in enumerate(DIRECTIONS):
    face(name)
    for f in range(FRAMES):
        scene.frame_set(f + 1)
        scene.render.filepath = os.path.join(render_dir, f"jog_{i}_{name}_{f}.png")
        bpy.ops.render.render(write_still=True)

# Standing: no action, every bone at rest.
rig.animation_data.action = None
for b in pb:
    b.rotation_quaternion = (1, 0, 0, 0)
    b.location = (0, 0, 0)
for i, name in enumerate(DIRECTIONS):
    face(name)
    scene.render.filepath = os.path.join(render_dir, f"idle_{i}_{name}.png")
    bpy.ops.render.render(write_still=True)
print("RENDERED", render_dir)
