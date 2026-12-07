"""Layout likeness of the top-view render to the reference top-view photo.

The render's camera is known (render-views.cjs, 'top'), so compound corners in
world space project to exact render pixels. The same corners are marked by hand
on the reference photo. A homography fitted to these pairs warps the render onto
the photo, and the script reports how well the warped corners land (pixel error)
and the mean colour difference cell by cell over a 12 × 8 grid (ΔE76): it shows
whether the brick bathhouse, yards, streets, vegetation and river sit where
they do on the photo. The same score for deliberately wrong alignments
(shifted / mirrored) is printed as a control.

Usage: python3 -I layout.py <reference-top.jpg> <render-top.png>
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

W, H = 1536, 1024
CAM = dict(pos=np.array([2.6, 78, 6.5]), target=np.array([2.6, 0, -0.3]), fov=38)
WALL_TOP = 1.75

# Outer compound corners: world (x, z) ↔ pixel on the reference top view (1536 × 1024).
PAIRS = [
    ((-27.0, -20.05), (160, 75)),     # blacksmith, top-left
    ((-9.95, -19.85), (540, 80)),     # jewellery, top-left
    ((24.95, -18.45), (1315, 110)),   # bathhouse, top-right
    ((-29.55, 10.4), (105, 750)),     # pottery, bottom-left
    ((-11.25, 0.95), (510, 540)),     # central houses, top-left
    ((23.85, 0.85), (1290, 540)),     # eastern houses, top-right
    ((-13.05, 21.0), (470, 985)),     # residence, bottom-left
    ((25.65, 21.0), (1330, 985)),     # courtyard, bottom-right
]

def project(p):
    f = CAM['target'] - CAM['pos']; f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r)
    u = np.cross(r, f)
    d = p - CAM['pos']
    t = np.tan(np.radians(CAM['fov'] / 2))
    x = (d @ r) / ((d @ f) * t * (W / H)); y = (d @ u) / ((d @ f) * t)
    return np.array([(x + 1) / 2 * W, (1 - y) / 2 * H])

def homography(src, dst):
    A = []
    for (x, y), (X, Y) in zip(src, dst):
        A += [[-x, -y, -1, 0, 0, 0, x * X, y * X, X], [0, 0, 0, -x, -y, -1, x * Y, y * Y, Y]]
    _, _, vt = np.linalg.svd(np.array(A, float))
    h = vt[-1].reshape(3, 3)
    return h / h[2, 2]

def apply(h, pts):
    p = np.c_[pts, np.ones(len(pts))] @ h.T
    return p[:, :2] / p[:, 2:]

ref = Image.open(sys.argv[1]).convert('RGB').resize((W, H))
ours = Image.open(sys.argv[2]).convert('RGB').resize((W, H))
src = np.array([project(np.array([x, WALL_TOP, z])) for (x, z), _ in PAIRS])
dst = np.array([p for _, p in PAIRS], float)
h = homography(src, dst)
err = np.linalg.norm(apply(h, src) - dst, axis=1)
print(f"corner fit: mean {err.mean():.1f}px, max {err.max():.1f}px over {len(PAIRS)} compound corners (image {W}px wide)")
inv = np.linalg.inv(h)
warped = ours.transform((W, H), Image.PERSPECTIVE, (inv / inv[2, 2]).flatten()[:8], Image.BILINEAR)
valid = np.asarray(ours.convert('L').point(lambda _: 255).transform((W, H), Image.PERSPECTIVE, (inv / inv[2, 2]).flatten()[:8])) > 0
def lab(img):
    c = np.asarray(img.convert('RGB')).astype(float) / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)

def grid_delta_e(a, b, valid, cols=12, rows=8, x0=40, x1=1500, y0=20, y1=1000):
    # Mean colour per cell, compared cell by cell: where the brick bathhouse,
    # yards, streets, vegetation and river sit on the board.
    out = []
    for i in range(rows):
        for j in range(cols):
            ys = slice(y0 + (y1 - y0) * i // rows, y0 + (y1 - y0) * (i + 1) // rows)
            xs = slice(x0 + (x1 - x0) * j // cols, x0 + (x1 - x0) * (j + 1) // cols)
            m = valid[ys, xs]
            if m.mean() < 0.9:
                continue
            out.append(np.linalg.norm(a[ys, xs][m].mean(0) - b[ys, xs][m].mean(0)))
    return float(np.mean(out)), len(out)

la, lw = lab(ref), lab(warped)
full = valid.copy()
aligned, n = grid_delta_e(la, lw, full)
shifted, _ = grid_delta_e(la, np.roll(lw, W // 6, axis=1), full & np.roll(full, W // 6, axis=1))
mirrored, _ = grid_delta_e(la, lw[:, ::-1], full & full[:, ::-1])
print(f"cell-by-cell colour ΔE76 over {n} cells (lower = closer): aligned {aligned:.1f} | controls: shifted {shifted:.1f}, mirrored {mirrored:.1f}")
warped.save(sys.argv[2].replace('.png', '-aligned.png'))
