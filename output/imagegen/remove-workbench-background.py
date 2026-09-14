"""Extract the approved workbench draft; preserve the source RGB artwork."""
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

root = Path(__file__).resolve().parents[2]
source = Image.open(root / 'output/imagegen/workbench-refined-draft.png').convert('RGB')
rgb = np.asarray(source).astype(np.int16)
h, w = rgb.shape[:2]
# The generated checkerboard is neutral gray; metal is protected by connectivity.
candidate = (rgb.max(axis=2) - rgb.min(axis=2) <= 18) & (rgb.min(axis=2) >= 90)
removed = np.zeros((h, w), dtype=bool)
queue = deque([(x, 0) for x in range(w)] + [(x, h-1) for x in range(w)]
              + [(0, y) for y in range(h)] + [(w-1, y) for y in range(h)]
              + [(225, 520), (500, 800), (990, 840)])
while queue:
    x, y = queue.popleft()
    if x < 0 or y < 0 or x >= w or y >= h or removed[y, x] or not candidate[y, x]:
        continue
    removed[y, x] = True
    queue.extend(((x-1,y), (x+1,y), (x,y-1), (x,y+1)))
# Slightly inset the matte to remove checkerboard-colored antialiasing fringes.
alpha = Image.fromarray((~removed).astype(np.uint8) * 255)
alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.45))
result = source.convert('RGBA')
result.putalpha(alpha)
target = root / 'public/assets/world/workbench-refined.png'
result.save(target)
print(f'Saved {target}; removed {removed.sum()} background pixels')
