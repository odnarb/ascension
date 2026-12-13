"""Generate turnaround sheets of the chosen hero (candidate B, Ranger) with Z-Image Turbo.

All five views are drawn in one image, which keeps the costume and proportions
far more consistent than separate generations.
Usage: python gen_turnaround.py <seeds> [with|without]   (bedroll on the back)
Writes turnaround_<variant>_<seed> PNGs into ComfyUI's output directory.
"""
import json
import sys
import time

from gen_heroes import get, post, workflow

WIDTH, HEIGHT = 2048, 1024

SHEET = (
    "Character turnaround model sheet for a 3D modeller. The same young male adventurer is drawn "
    "five times in one row, evenly spaced, at identical size and proportions, with all feet on one "
    "shared baseline and empty space above the heads. From left to right: front view, three-quarter "
    "front view, side view facing right, three-quarter back view, back view. Neutral relaxed A-pose: "
    "arms angled down and slightly away from the body, empty open hands, feet shoulder width apart. "
    "Orthographic, no perspective. Stylized hand-painted fantasy game art with soft painterly "
    "brushwork and bold readable shapes, about six heads tall, head, hands and feet a little larger "
    "than realistic. Soft even light. Plain flat pale grey background, no ground, no cast shadows, "
    "no text, no labels, no arrows."
)

COSTUME = (
    "His costume is identical in every view: a deep teal wool hooded overcoat with short sleeves "
    "ending at the elbows, worn open at the front and reaching his knees, hood up with his face "
    "visible; under it a long cream linen tunic to mid-thigh and cream linen undersleeves rolled "
    "to the elbows; a brown leather belt with a square brass buckle; a tan leather satchel strap "
    "crossing his chest from his right shoulder to his left hip, ending in a small brown leather "
    "pouch; a small ochre wool scarf knotted at his neck; dark brown trousers tucked into tall dark "
    "brown leather boots."
)

BEDROLL = (
    " A rolled tan canvas bedroll is strapped horizontally across his upper back, below the hood, "
    "clearly visible in the side and back views."
)


def main() -> None:
    seeds = int(sys.argv[1]) if len(sys.argv) > 1 else 4
    variant = sys.argv[2] if len(sys.argv) > 2 else "with"
    prompt = f"{SHEET} {COSTUME}{BEDROLL if variant == 'with' else ''}"
    jobs = []
    for i in range(seeds):
        seed = 4242 + i * 104729
        res = post("/prompt", {"prompt": workflow(prompt, seed, f"turnaround_{variant}_{seed}", WIDTH, HEIGHT)})
        if res.get("node_errors"):
            raise SystemExit(json.dumps(res, indent=2))
        jobs.append(res["prompt_id"])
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
