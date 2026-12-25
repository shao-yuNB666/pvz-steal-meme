"""Build site assets from the original meme image.

Outputs:
  assets/base.jpg     - template with the baked-in number erased outside the diamond box
  assets/diamond.png  - default icon: the diamond box with the baked-in number inpainted
"""
import os
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

# Geometry measured on the 1424 x 1648 original.
BOX = (141, 800, 834, 1473)      # diamond box: left, top, right, bottom (right/bottom exclusive)
STRIP_TOP = 1473                 # caption strip starts here
NUM_BBOX = (492, 1343, 834, 1440)  # baked-in "x100860" inside the box


def dilate(mask, r):
    for _ in range(r):
        m = mask.copy()
        m[1:, :] |= mask[:-1, :]
        m[:-1, :] |= mask[1:, :]
        m[:, 1:] |= mask[:, :-1]
        m[:, :-1] |= mask[:, 1:]
        mask = m
    return mask


def inpaint(arr, mask):
    """Harmonic (diffusion) fill: masked pixels become the average of their neighbours."""
    x0, y0, x1, y1 = NUM_BBOX
    pad = 6
    x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
    x1, y1 = min(BOX[2], x1), min(BOX[3], y1)
    sub = arr[y0:y1, x0:x1].astype(float)
    m = mask[y0:y1, x0:x1]
    u = sub.copy()
    u[m] = sub[~m].mean(axis=0)
    p = np.pad(u, ((1, 1), (1, 1), (0, 0)), mode="edge")
    for _ in range(4000):
        avg = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 4.0
        u[m] = avg[m]
        p[1:-1, 1:-1] = u
    sub[m] = u[m]
    arr[y0:y1, x0:x1] = sub
    return arr


def main():
    src = Image.open(os.path.join(ROOT, "assets", "source.jpg")).convert("RGB")
    arr = np.asarray(src).astype(float)
    lum = arr.sum(axis=2) / 3.0
    sat = arr.max(axis=2) - arr.min(axis=2)

    # 1) the template keeps the original picture untouched
    clean = arr.copy()
    base = src
    base.save(os.path.join(ROOT, "assets", "base.jpg"), quality=96, subsampling=0)

    # 2) default diamond icon: number removed
    x0, y0, x1, y1 = NUM_BBOX
    mask = np.zeros(lum.shape, bool)
    zone = np.zeros(lum.shape, bool)
    zone[y0:y1, x0:x1] = True
    mask = zone & (lum > 135) & (sat < 60)
    mask = dilate(mask, 3)
    mask &= zone
    # never touch rows below the text
    filled = inpaint(clean.copy(), mask)
    icon = Image.fromarray(np.clip(filled, 0, 255).astype(np.uint8))
    blurred = icon.filter(ImageFilter.GaussianBlur(2.2))
    soft = dilate(mask, 4)
    out = np.asarray(icon).astype(float)
    b = np.asarray(blurred).astype(float)
    a = np.zeros(lum.shape, float)
    for _ in range(6):
        a = np.maximum(a, soft.astype(float))
        soft = dilate(soft, 1)
    a = np.clip(a, 0, 1)[..., None]
    out = out * (1 - a) + b * a
    icon = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    icon = icon.crop(BOX)
    icon.save(os.path.join(ROOT, "assets", "diamond.png"), optimize=True)
    print("base", base.size, "icon", icon.size, "masked px", int(mask.sum()))


if __name__ == "__main__":
    main()
