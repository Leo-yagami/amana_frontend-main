"""
Generates export-grain.jpg: a grayscale ink-in-water texture with film grain,
used as the full-bleed footer band of the export documents.

Original, procedural (domain-warped fractal noise, the same family as the
Amana hero shader). No third-party imagery involved.

    python3 make_export_grain.py            # writes export-grain.jpg
    python3 make_export_grain.py 7          # different seed
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 4819
W, H = 2000, 420  # ~4.76:1, matches the 62em x 13.2em band


def fbm(seed, beta=2.8, stretch=2.4):
    """1/f^beta noise via FFT. stretch > 1 elongates features horizontally."""
    r = np.random.default_rng(seed)
    n = r.standard_normal((H, W))
    fy = np.fft.fftfreq(H)[:, None]
    fx = np.fft.fftfreq(W)[None, :]
    f = np.sqrt((fx * stretch) ** 2 + fy**2)
    f[0, 0] = 1.0
    out = np.real(np.fft.ifft2(np.fft.fft2(n) / f ** (beta / 2)))
    return (out - out.mean()) / out.std()


def warp(field, wx, wy, amp):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    return map_coordinates(field, [yy + wy * amp, xx + wx * amp], order=1, mode="wrap")


base = fbm(SEED)
# two domain-warp passes -> marbled, flowing filaments
for i, amp in enumerate((95.0, 55.0)):
    base = warp(base, fbm(SEED + 10 + i, stretch=1.6), fbm(SEED + 20 + i, stretch=1.6), amp)

cloud = fbm(SEED + 5, beta=3.2, stretch=3.0)

# thin bright veins where the warped field crosses zero
veins = np.clip(1.0 - np.abs(base) / 0.9, 0, 1) ** 2.4
veins = gaussian_filter(veins, (2.2, 4.5))
# soft billowing mass, weighted to the left like light entering from one side
xgrad = np.linspace(1.0, 0.15, W)[None, :]
mass = gaussian_filter(np.clip((cloud + 0.35) * 0.6, 0, 1) ** 1.8, (3, 8)) * xgrad
img = 0.02 + 1.1 * veins + 0.32 * mass

# darker toward the bottom edge so the band feels grounded
ygrad = np.linspace(1.0, 0.62, H)[:, None]
img *= ygrad

# film grain: fine + clumped, plus a few sparse bright specks
r = np.random.default_rng(SEED + 99)
g = r.standard_normal((H, W))
img += 0.05 * g + 0.035 * gaussian_filter(g, 1.2) * 3.0
specks = (r.random((H, W)) > 0.99995).astype(np.float32)
img += gaussian_filter(specks, 1.3) * 9.0

img = np.clip(img, 0, 1) ** 1.45
Image.fromarray((img * 255).astype(np.uint8), "L").save(
    "export-grain.jpg", quality=80, optimize=True, progressive=True
)
print("wrote export-grain.jpg", W, "x", H)
