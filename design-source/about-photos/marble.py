"""Authored Statuario-style marble ground for the Stone Gallery world.

Procedural: fractal value noise warps a few long diagonal veins over a cool
white base. Kept deliberately low in contrast so body text stays AA on it.
Run: python marble.py <out.webp> [width height seed]
"""
import sys

import cv2
import numpy as np

out = sys.argv[1]
W = int(sys.argv[2]) if len(sys.argv) > 2 else 2400
H = int(sys.argv[3]) if len(sys.argv) > 3 else 1600
rng = np.random.default_rng(int(sys.argv[4]) if len(sys.argv) > 4 else 7)


def noise(scale):
    small = rng.random((max(2, H // scale), max(2, W // scale))).astype(np.float32)
    return cv2.resize(small, (W, H), interpolation=cv2.INTER_CUBIC)


def fbm(octaves=6, base=420):
    acc = np.zeros((H, W), np.float32)
    amp, total = 1.0, 0.0
    for o in range(octaves):
        acc += amp * noise(max(2, base >> o))
        total += amp
        amp *= 0.55
    return acc / total


y, x = np.mgrid[0:H, 0:W].astype(np.float32)

# Statuario character: long diagonal veins that never close into loops (the
# linear gradient dominates the warp), fractured by a high-frequency jitter,
# varying in width along their length, with fine secondary hairlines and a
# faint crystalline grain.
def vein_family(freq, angle_x, angle_y, warp_amp, jitter_amp, sharp_lo, sharp_hi, strength, base_scale):
    g = (x * angle_x + y * angle_y) / W * freq
    warp = (fbm(4, base_scale) - 0.5) * warp_amp
    jitter = (fbm(3, 46) - 0.5) * jitter_amp
    f = g + warp + jitter
    d = np.abs(np.sin(f * np.pi))
    sharp = sharp_lo + (sharp_hi - sharp_lo) * fbm(3, 520)      # width varies along the vein
    line = np.power(1 - d, sharp)
    presence = np.clip((fbm(4, 760) - 0.38) * 2.6, 0, 1)
    return line * presence * strength

main = vein_family(2.2, 0.82, 0.57, 1.1, 0.07, 30, 160, 1.15, 1300)
halo = vein_family(2.2, 0.82, 0.57, 1.1, 0.07, 5, 9, 0.24, 1300)
hair = vein_family(6.5, 0.55, 0.84, 1.6, 0.16, 260, 600, 0.55, 600)
cross = vein_family(3.4, -0.62, 0.78, 1.3, 0.14, 180, 420, 0.40, 900)

cloud = (fbm(5, 700) - 0.5) * 0.08
shade = np.clip(main + halo + hair + cross + cloud, 0, 1)

base = np.array([234, 235, 236], np.float32)    # cool honed white (BGR)
vein = np.array([118, 121, 126], np.float32)    # graphite-blue grey
img = base[None, None, :] * (1 - shade[..., None] * 0.55) + vein[None, None, :] * (shade[..., None] * 0.55)
grain = (rng.random((H, W)).astype(np.float32) - 0.5) * 4.0 + (noise(3) - 0.5) * 2.0
img = np.clip(img + grain[..., None], 0, 255).astype(np.uint8)
img = cv2.GaussianBlur(img, (0, 0), 0.5)
cv2.imwrite(out, img, [cv2.IMWRITE_WEBP_QUALITY, 82])
print(out, W, H)
