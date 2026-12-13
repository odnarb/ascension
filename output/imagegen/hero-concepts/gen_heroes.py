"""Generate hero concept candidates with Z-Image Turbo through a local ComfyUI server.

Usage: python gen_heroes.py [seeds_per_direction]
Writes PNGs into ComfyUI's output directory with prefix hero_<key>_<seed>.
"""
import json
import sys
import time
import urllib.request

SERVER = "http://127.0.0.1:8188"
WIDTH, HEIGHT = 896, 1344

STYLE = (
    "Full-body character concept art of one young male adventurer standing in a relaxed "
    "three-quarter front view, the whole figure visible from the top of the hood to the boots, "
    "centered with empty space above the head and below the feet. Stylized hand-painted fantasy "
    "game art with soft painterly brushwork and bold readable shapes. Slightly stylized "
    "proportions, about six heads tall, head, hands and feet a little larger than realistic, "
    "planted slightly wide stance, arms held a little away from the body. Grounded natural "
    "materials: wool, linen, leather, iron and a little brass, muted earthy colours, no glow, "
    "no armour plates. Soft even light from the upper left. Plain flat pale grey background, "
    "no ground, no cast shadow, no text, no border."
)

DIRECTIONS = {
    "woodsman": (
        "He wears a deep teal wool cloak with the hood up and his friendly face clearly visible, "
        "the cloak thrown back over both shoulders so his chest shows, fastened at the throat by a "
        "small round brass clasp. Underneath: a cream linen shirt with the sleeves rolled to the "
        "elbows, a mid-brown leather jerkin laced up the front, dark brown trousers and dark "
        "leather boots. A rolled tan bedroll is strapped high across his back, both ends showing "
        "above his shoulders. In his right hand he holds a simple iron hand axe with a wooden "
        "haft, resting at his side."
    ),
    "ranger": (
        "He wears a short deep teal wool hooded mantle that ends at his elbows, hood up, face "
        "clearly visible. Underneath: a long cream linen tunic to mid-thigh, cinched by a brown "
        "leather belt with a brass buckle, a tan leather satchel strap crossing his chest from "
        "shoulder to hip, a small ochre wool scarf at his neck, dark brown trousers wrapped with "
        "cloth at the shins, and dark leather boots. In his right hand he holds a simple iron "
        "hand axe with a wooden haft."
    ),
    "pilgrim": (
        "He wears a long deep teal wool cloak reaching his calves, hood up, face clearly visible. "
        "The hood and the front edges of the cloak are lined with pale cream wool that shows "
        "where they fold back, and the cloak hangs open at the front. Underneath: a light linen "
        "shirt, a mid-brown leather vest with a brass buckle, brown trousers and dark leather "
        "boots. A small tan canvas pack sits on his back. In his right hand he holds a simple "
        "iron hand axe with a wooden haft."
    ),
    "frontier": (
        "He wears a deep teal wool hooded cloak pinned over his left shoulder only, leaving his "
        "right arm and side free, hood up, face clearly visible. Underneath: a cream linen shirt, "
        "brown leather bracers on his forearms, a wide ochre cloth sash at the waist, brown "
        "trousers and dark leather boots. A rolled tan blanket is tied diagonally across his "
        "back. In his right hand he holds a simple iron hand axe with a wooden haft, raised "
        "slightly across his body."
    ),
}


def workflow(prompt: str, seed: int, prefix: str, width: int = WIDTH, height: int = HEIGHT) -> dict:
    return {
        "1": {"class_type": "UNETLoader", "inputs": {"unet_name": "z_image_turbo_bf16.safetensors", "weight_dtype": "default"}},
        "2": {"class_type": "CLIPLoader", "inputs": {"clip_name": "qwen_3_4b.safetensors", "type": "lumina2", "device": "default"}},
        "3": {"class_type": "VAELoader", "inputs": {"vae_name": "ae.safetensors"}},
        "4": {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": ["1", 0], "shift": 3.0}},
        "5": {"class_type": "CLIPTextEncode", "inputs": {"text": prompt, "clip": ["2", 0]}},
        "6": {"class_type": "ConditioningZeroOut", "inputs": {"conditioning": ["5", 0]}},
        "7": {"class_type": "EmptySD3LatentImage", "inputs": {"width": width, "height": height, "batch_size": 1}},
        "8": {
            "class_type": "KSampler",
            "inputs": {
                "model": ["4", 0], "positive": ["5", 0], "negative": ["6", 0], "latent_image": ["7", 0],
                "seed": seed, "steps": 9, "cfg": 1.0, "sampler_name": "res_multistep",
                "scheduler": "simple", "denoise": 1.0,
            },
        },
        "9": {"class_type": "VAEDecode", "inputs": {"samples": ["8", 0], "vae": ["3", 0]}},
        "10": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": prefix}},
    }


def post(path: str, body: dict) -> dict:
    req = urllib.request.Request(SERVER + path, data=json.dumps(body).encode(), headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req) as r:
        return json.load(r)


def get(path: str) -> dict:
    with urllib.request.urlopen(SERVER + path) as r:
        return json.load(r)


def main() -> None:
    per = int(sys.argv[1]) if len(sys.argv) > 1 else 3
    only = sys.argv[2].split(",") if len(sys.argv) > 2 else list(DIRECTIONS)
    jobs = []
    for key in only:
        for i in range(per):
            seed = 1000 + i * 7919 + len(key) * 31
            prompt = f"{STYLE} {DIRECTIONS[key]}"
            res = post("/prompt", {"prompt": workflow(prompt, seed, f"hero_{key}_{seed}")})
            if res.get("node_errors"):
                raise SystemExit(json.dumps(res, indent=2))
            jobs.append((key, seed, res["prompt_id"]))
    start = time.time()
    pending = {pid for _, _, pid in jobs}
    while pending:
        time.sleep(2)
        for pid in list(pending):
            hist = get(f"/history/{pid}")
            if pid in hist:
                status = hist[pid].get("status", {})
                if status.get("status_str") == "error":
                    raise SystemExit(json.dumps(status, indent=2))
                pending.discard(pid)
                files = [img["filename"] for out in hist[pid]["outputs"].values() for img in out.get("images", [])]
                print(f"{time.time() - start:6.1f}s  {files}", flush=True)
    print("done")


if __name__ == "__main__":
    main()
