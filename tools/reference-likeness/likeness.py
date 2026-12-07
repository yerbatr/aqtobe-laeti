"""Quantitative likeness of a top-view render to the reference top view.

Compares mean colour (CIE Lab, ΔE76) of the town and the river strip, and the
overlap of their Lab colour histograms (1.0 = identical distribution).

Usage: python3 -I likeness.py <reference-top-view.jpg> <render-top.png> [<render2-top.png> ...]"""
import sys
import numpy as np
from PIL import Image

def srgb_to_lab(rgb):
    c = rgb / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    L = 116 * f[..., 1] - 16
    a = 500 * (f[..., 0] - f[..., 1])
    b = 200 * (f[..., 1] - f[..., 2])
    return np.stack([L, a, b], -1)

def board_crop(img, bg=(232, 220, 197)):
    a = np.asarray(img.convert('RGB')).astype(float)
    diff = np.abs(a - np.array(bg)).sum(-1) > 30
    ys, xs = np.where(diff)
    return img.crop((xs.min(), ys.min(), xs.max(), ys.max()))

def regions(img, town_frac):
    w, h = img.size
    town = img.crop((int(w * 0.02), int(h * 0.03), int(w * town_frac), int(h * 0.97)))
    river = img.crop((int(w * (town_frac + 0.02)), int(h * 0.03), int(w * 0.98), int(h * 0.97)))
    return town, river

def hist(lab):
    h, _ = np.histogramdd(lab.reshape(-1, 3), bins=(8, 8, 8), range=((0, 100), (-30, 50), (-20, 70)))
    return h / h.sum()

def describe(img, town_frac):
    town, river = regions(img, town_frac)
    lt = srgb_to_lab(np.asarray(town.convert('RGB')).astype(float))
    lr = srgb_to_lab(np.asarray(river.convert('RGB')).astype(float))
    return town, lt, lr

ref = Image.open(sys.argv[1]).convert('RGB')
# Reference top view: the town occupies ~86% of the width, the river the rest.
_, rlt, rlr = describe(ref, 0.85)
print(f"reference  town Lab mean {rlt.reshape(-1,3).mean(0).round(1)}  river {rlr.reshape(-1,3).mean(0).round(1)}")
for path in sys.argv[2:]:
    ours = board_crop(Image.open(path))
    _, olt, olr = describe(ours, 0.84)
    dE_town = float(np.linalg.norm(rlt.reshape(-1, 3).mean(0) - olt.reshape(-1, 3).mean(0)))
    dE_river = float(np.linalg.norm(rlr.reshape(-1, 3).mean(0) - olr.reshape(-1, 3).mean(0)))
    bc = float(np.sqrt(hist(rlt) * hist(olt)).sum())
    print(f"{path.split('/')[-1]:>18}: town Lab {olt.reshape(-1,3).mean(0).round(1)} river {olr.reshape(-1,3).mean(0).round(1)}  ΔE town {dE_town:5.1f}  ΔE river {dE_river:5.1f}  colour-hist overlap {bc:.2f}")
