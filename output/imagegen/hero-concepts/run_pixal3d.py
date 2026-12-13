"""Build a textured 3D model of the hero from the turnaround views with
Pixal3D Multi-View (TRELLIS.2) in a local ComfyUI.

This is ComfyUI's "Pixal3D: Multi Views to 3D" template rewritten for the API,
with the same sampler settings. Differences: views come pre-framed from
prepare_views.py (no background removal or cropping), there is no right view
(the turnaround has a single side view), and the final mesh is decimated to
FACES with TEXTURE-pixel maps instead of 700k faces and 4K maps, because the
hero is drawn at most 72 px tall.
Usage: python run_pixal3d.py <views_dir> <prefix> [seed]
Writes 3d/<prefix>.glb (textured) and 3d/<prefix>_vertexcolor.glb plus the
base colour map into ComfyUI's output directory.
"""
import json
import sys
import time

from gen_heroes import get, post
from inpaint_turnaround import upload
from PIL import Image

FACES = 80000
TEXTURE = 2048


def graph(views: dict[str, str], prefix: str, seed: int) -> dict:
    g = {
        "cv": ("CLIPVisionLoader", {"clip_name": "dino_v3_L_naf_fp32.safetensors"}),
        "cond": ("Pixal3DMultiViewConditioning", {"clip_vision_model": ["cv", 0], "fov": 20.0}),
        "unet": ("UNETLoader", {"unet_name": "pixal3d_multiview_int8_convrot.safetensors", "weight_dtype": "default"}),
        "vae_shape": ("VAELoader", {"vae_name": "trellis_2_shape_vae_bf16.safetensors"}),
        "vae_tex": ("VAELoader", {"vae_name": "trellis_2_texture_vae_bf16.safetensors"}),
        # Sparse structure
        "cfg_a": ("CFGOverride", {"model": ["unet", 0], "cfg": 1.0, "start_percent": 0.667, "end_percent": 1.0}),
        "rescale_a": ("RescaleCFG", {"model": ["cfg_a", 0], "multiplier": 0.7}),
        "shift": ("ModelSamplingSD3", {"model": ["rescale_a", 0], "shift": 5.0}),
        "latent": ("EmptyTrellis2LatentStructure", {"batch_size": 1}),
        "ks_struct": ("KSampler", {"model": ["shift", 0], "seed": seed + 14, "steps": 12, "cfg": 7.5, "sampler_name": "euler", "scheduler": "normal",
                                   "positive": ["cond", 0], "negative": ["cond", 1], "latent_image": ["latent", 0], "denoise": 1.0}),
        "struct": ("VaeDecodeStructureTrellis2", {"samples": ["ks_struct", 0], "vae": ["vae_shape", 0], "resolution": "32"}),
        # Shape, then upsampled shape
        "cfg_b": ("CFGOverride", {"model": ["unet", 0], "cfg": 1.0, "start_percent": 0.769, "end_percent": 1.0}),
        "rescale_b": ("RescaleCFG", {"model": ["cfg_b", 0], "multiplier": 0.5}),
        "shape_stage": ("Trellis2ShapeStage", {"positive": ["cond", 0], "negative": ["cond", 1], "voxel": ["struct", 0]}),
        "ks_shape": ("KSampler", {"model": ["rescale_b", 0], "seed": seed, "steps": 20, "cfg": 7.5, "sampler_name": "euler", "scheduler": "normal",
                                  "positive": ["shape_stage", 0], "negative": ["shape_stage", 1], "latent_image": ["shape_stage", 2], "denoise": 1.0}),
        "upsample": ("Trellis2UpsampleStage", {"positive": ["shape_stage", 0], "negative": ["shape_stage", 1], "shape_latent": ["ks_shape", 0],
                                               "vae": ["vae_shape", 0], "target_resolution": 1536}),
        "ks_up": ("KSampler", {"model": ["rescale_b", 0], "seed": seed, "steps": 12, "cfg": 7.5, "sampler_name": "euler", "scheduler": "simple",
                               "positive": ["upsample", 0], "negative": ["upsample", 1], "latent_image": ["upsample", 2], "denoise": 1.0}),
        "shape": ("VaeDecodeShapeTrellis", {"samples": ["ks_up", 0], "vae": ["vae_shape", 0]}),
        # Texture voxels
        "tex_stage": ("Trellis2TextureStage", {"positive": ["upsample", 0], "negative": ["upsample", 1], "shape_latent": ["ks_up", 0]}),
        "ks_tex": ("KSampler", {"model": ["unet", 0], "seed": seed + 1, "steps": 12, "cfg": 1.0, "sampler_name": "euler", "scheduler": "normal",
                                "positive": ["tex_stage", 0], "negative": ["tex_stage", 1], "latent_image": ["tex_stage", 2], "denoise": 1.0}),
        "tex": ("VaeDecodeTextureTrellis", {"samples": ["ks_tex", 0], "vae": ["vae_tex", 0], "shape_subdivides": ["shape", 1]}),
        # Clean mesh, UVs, baked maps
        "remesh": ("RemeshMesh", {"mesh": ["shape", 0], "resolution": 768, "sign_mode": "solid", "sign_mode.fill": 20.0, "sign_mode.qef": False,
                                  "band": 1.0, "project_back": 0.0, "fix_poles": False, "smooth_iters": 20,
                                  "drop_small_components": 0.01, "precluster_max_verts": 20000000}),
        "decimate": ("DecimateMesh", {"mesh": ["remesh", 0], "target_face_count": FACES, "placement_mode": "midpoint"}),
        "smooth": ("MeshSmoothNormals", {"mesh": ["decimate", 0], "crease_angle": 180.0}),
        "unwrap": ("UnwrapMesh", {"mesh": ["smooth", 0], "segmenter": "pec", "resolution": TEXTURE, "padding": 1, "weld_distance": 0.0002}),
        "bake": ("BakeTextureFromVoxel", {"mesh": ["unwrap", 0], "voxel_colors": ["tex", 0], "texture_size": TEXTURE, "reference_mesh": ["shape", 0]}),
        "normal": ("BakeNormalMapFromMesh", {"low_poly": ["unwrap", 0], "high_poly": ["remesh", 0], "resolution": TEXTURE, "cage_distance": 0.05, "ignore_backfaces": True}),
        "ao": ("BakeAmbientOcclusion", {"low_poly": ["unwrap", 0], "high_poly": ["remesh", 0], "resolution": 1024, "samples": 64,
                                        "max_distance": 0.71, "strength": 1.0, "bias": 0.01}),
        "apply": ("ApplyTextureToMesh", {"mesh": ["unwrap", 0], "base_color": ["bake", 0], "metallic": ["bake", 1], "roughness": ["bake", 2],
                                         "occlusion": ["ao", 0], "normal_map": ["normal", 0]}),
        "final": ("MeshSmoothNormals", {"mesh": ["apply", 0], "crease_angle": 180.0}),
        "save": ("SaveGLB", {"mesh": ["final", 0], "filename_prefix": f"3d/{prefix}"}),
        "paint": ("PaintMesh", {"mesh": ["smooth", 0], "voxel_colors": ["tex", 0]}),
        "save_paint": ("SaveGLB", {"mesh": ["paint", 0], "filename_prefix": f"3d/{prefix}_vertexcolor"}),
        "save_basecolor": ("SaveImage", {"images": ["bake", 0], "filename_prefix": f"3d/{prefix}_basecolor"}),
    }
    for name, image in views.items():
        g[f"view_{name}"] = ("LoadImage", {"image": image})
        g["cond"][1][name] = [f"view_{name}", 0]
    return {k: {"class_type": t, "inputs": i} for k, (t, i) in g.items()}


def main() -> None:
    views_dir, prefix = sys.argv[1], sys.argv[2]
    seed = int(sys.argv[3]) if len(sys.argv) > 3 else 42
    views = {name: upload(Image.open(f"{views_dir}/{name}.png").convert("RGB"), f"{prefix}_{name}.png") for name in ("front", "left", "back")}
    res = post("/prompt", {"prompt": graph(views, prefix, seed)})
    if res.get("node_errors"):
        raise SystemExit(json.dumps(res, indent=2))
    pid, start = res["prompt_id"], time.time()
    while True:
        time.sleep(5)
        hist = get(f"/history/{pid}")
        if pid in hist:
            status = hist[pid].get("status", {})
            if status.get("status_str") == "error":
                raise SystemExit(json.dumps(status, indent=2)[:4000])
            outs = {k: v for k, v in hist[pid]["outputs"].items()}
            print(f"{time.time() - start:.0f}s", json.dumps(outs)[:1500])
            return


if __name__ == "__main__":
    main()
