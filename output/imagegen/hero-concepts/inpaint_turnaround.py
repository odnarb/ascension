"""Repaint parts of a turnaround sheet with Z-Image Turbo, keeping everything else.

Usage: python inpaint_turnaround.py <sheet.png> <seeds> <prefix> <x0,y0,x1,y1> [<x0,y0,x1,y1> ...]
Each box is a region to repaint, in sheet pixels. The prompt is PROMPT below.
"""
import io
import json
import sys
import time
import urllib.request
import uuid

from PIL import Image, ImageDraw, ImageFilter

from gen_heroes import SERVER, get, post
from gen_turnaround import BEDROLL, COSTUME, SHEET

PROMPT = (
    f"{SHEET} {COSTUME}{BEDROLL} The fourth figure is a back view and the fifth, rightmost figure "
    "is a three-quarter back view, turned away from the viewer, showing his back and a little of his "
    "left side. In the side view and both back views the thick rolled tan canvas bedroll sits "
    "horizontally across his upper back just below the hood, its round ends sticking out past both "
    "shoulders."
)


def upload(img: Image.Image, name: str) -> str:
    buf = io.BytesIO()
    img.save(buf, "PNG")
    boundary = uuid.uuid4().hex
    body = (
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"image\"; filename=\"{name}\"\r\n"
        "Content-Type: image/png\r\n\r\n"
    ).encode() + buf.getvalue() + f"\r\n--{boundary}\r\nContent-Disposition: form-data; name=\"overwrite\"\r\n\r\ntrue\r\n--{boundary}--\r\n".encode()
    req = urllib.request.Request(SERVER + "/upload/image", data=body, headers={"Content-Type": f"multipart/form-data; boundary={boundary}"})
    with urllib.request.urlopen(req) as r:
        return json.load(r)["name"]


def workflow(image: str, mask: str, seed: int, prefix: str) -> dict:
    return {
        "1": {"class_type": "UNETLoader", "inputs": {"unet_name": "z_image_turbo_bf16.safetensors", "weight_dtype": "default"}},
        "2": {"class_type": "CLIPLoader", "inputs": {"clip_name": "qwen_3_4b.safetensors", "type": "lumina2", "device": "default"}},
        "3": {"class_type": "VAELoader", "inputs": {"vae_name": "ae.safetensors"}},
        "4": {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": ["1", 0], "shift": 3.0}},
        "5": {"class_type": "CLIPTextEncode", "inputs": {"text": PROMPT, "clip": ["2", 0]}},
        "6": {"class_type": "ConditioningZeroOut", "inputs": {"conditioning": ["5", 0]}},
        "7": {"class_type": "LoadImage", "inputs": {"image": image}},
        "8": {"class_type": "LoadImageMask", "inputs": {"image": mask, "channel": "red"}},
        "9": {"class_type": "VAEEncode", "inputs": {"pixels": ["7", 0], "vae": ["3", 0]}},
        "10": {"class_type": "SetLatentNoiseMask", "inputs": {"samples": ["9", 0], "mask": ["8", 0]}},
        "11": {
            "class_type": "KSampler",
            "inputs": {
                "model": ["4", 0], "positive": ["5", 0], "negative": ["6", 0], "latent_image": ["10", 0],
                "seed": seed, "steps": 9, "cfg": 1.0, "sampler_name": "res_multistep",
                "scheduler": "simple", "denoise": 1.0,
            },
        },
        "12": {"class_type": "VAEDecode", "inputs": {"samples": ["11", 0], "vae": ["3", 0]}},
        "13": {
            "class_type": "ImageCompositeMasked",
            "inputs": {"destination": ["7", 0], "source": ["12", 0], "x": 0, "y": 0, "resize_source": False, "mask": ["8", 0]},
        },
        "14": {"class_type": "SaveImage", "inputs": {"images": ["13", 0], "filename_prefix": prefix}},
    }


def main() -> None:
    sheet_path, seeds, prefix = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    boxes = [tuple(int(v) for v in b.split(",")) for b in sys.argv[4:]]
    sheet = Image.open(sheet_path).convert("RGB")
    mask = Image.new("L", sheet.size, 0)
    draw = ImageDraw.Draw(mask)
    for box in boxes:
        draw.rectangle(box, fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(6))
    image_name = upload(sheet, f"{prefix}_src.png")
    mask_name = upload(mask.convert("RGB"), f"{prefix}_mask.png")
    jobs = [post("/prompt", {"prompt": workflow(image_name, mask_name, 7000 + i * 15485863, f"{prefix}_{7000 + i * 15485863}")})["prompt_id"] for i in range(seeds)]
    start, pending = time.time(), set(jobs)
    while pending:
        time.sleep(2)
        for pid in list(pending):
            hist = get(f"/history/{pid}")
            if pid in hist:
                if hist[pid].get("status", {}).get("status_str") == "error":
                    raise SystemExit(json.dumps(hist[pid]["status"], indent=2))
                pending.discard(pid)
                files = [img["filename"] for out in hist[pid]["outputs"].values() for img in out.get("images", [])]
                print(f"{time.time() - start:6.1f}s  {files}", flush=True)
    print("done")


if __name__ == "__main__":
    main()
