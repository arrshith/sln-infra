"""Photo clean-up for the SLN About page spec photos.

Faithful enhancement only: white balance, exposure/contrast, mild vertical
correction, cropping, local de-speckling of walls/floors, sharpening.
Nothing is added or replaced; fixtures and materials stay as photographed.
"""
import sys
from pathlib import Path

import cv2
import numpy as np

SRC = Path(sys.argv[1])
OUT = Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)


def load(name):
    return cv2.imread(str(SRC / f"{name}.png"), cv2.IMREAD_COLOR)


def gray_world(img, strength=0.6):
    """Pull the colour cast toward neutral, partially (keeps warmth)."""
    f = img.astype(np.float32)
    means = f.reshape(-1, 3).mean(0)
    target = means.mean()
    gains = 1 + strength * (target / means - 1)
    return np.clip(f * gains, 0, 255).astype(np.uint8)


def tone(img, gamma=1.0, contrast=1.0, sat=1.0):
    f = img.astype(np.float32) / 255
    f = np.power(f, 1 / gamma)
    f = (f - 0.5) * contrast + 0.5
    out = np.clip(f * 255, 0, 255).astype(np.uint8)
    if sat != 1.0:
        hsv = cv2.cvtColor(out, cv2.COLOR_BGR2HSV).astype(np.float32)
        hsv[..., 1] = np.clip(hsv[..., 1] * sat, 0, 255)
        out = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)
    return out


def clahe_l(img, clip=1.6):
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    l = cv2.createCLAHE(clipLimit=clip, tileGridSize=(8, 8)).apply(l)
    return cv2.cvtColor(cv2.merge((l, a, b)), cv2.COLOR_LAB2BGR)


def sharpen(img, amount=0.6, sigma=1.2):
    blur = cv2.GaussianBlur(img, (0, 0), sigma)
    return cv2.addWeighted(img, 1 + amount, blur, -amount, 0)


def keystone(img, top_inset):
    """Straighten converging verticals by widening the top edge."""
    h, w = img.shape[:2]
    src = np.float32([[top_inset, 0], [w - top_inset, 0], [w, h], [0, h]])
    dst = np.float32([[0, 0], [w, 0], [w, h], [0, h]])
    m = cv2.getPerspectiveTransform(src, dst)
    return cv2.warpPerspective(img, m, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def despeckle(img, box, thresh=14, k=41, grow=3, max_area=900):
    """Remove small marks darker than the surrounding surface inside box (x0,y0,x1,y1).

    Only compact blobs under max_area px are touched, so edges, grout and
    joints (long thin components) are left alone.
    """
    x0, y0, x1, y1 = box
    roi = img[y0:y1, x0:x1]
    g = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)
    bg = cv2.medianBlur(g, k)
    raw = ((bg.astype(np.int16) - g.astype(np.int16)) > thresh).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(raw, 8)
    keep = np.zeros(n, bool)
    for i in range(1, n):
        x, y, w, h, a = stats[i]
        keep[i] = a <= max_area and max(w, h) <= 60
    mask = keep[lab].astype(np.uint8) * 255
    mask = cv2.dilate(mask, np.ones((grow, grow), np.uint8), iterations=2)
    fixed = cv2.inpaint(roi, mask, 5, cv2.INPAINT_TELEA)
    out = img.copy()
    out[y0:y1, x0:x1] = fixed
    return out, int(mask.astype(bool).sum())


def save(img, name, crop=None):
    if crop:
        x0, y0, x1, y1 = crop
        img = img[y0:y1, x0:x1]
    cv2.imwrite(str(OUT / f"{name}.webp"), img, [cv2.IMWRITE_WEBP_QUALITY, 88])
    print(name, img.shape[1], "x", img.shape[0])


# Kitchen: warm LED cast, wide-angle lean. Italian marble floor is the subject.
k = load("kitchen")
k = gray_world(k, 0.45)
k = keystone(k, 70)
k = tone(clahe_l(k, 1.4), gamma=1.05, contrast=1.04, sat=1.02)
k, n = despeckle(k, (880, 1160, 1060, 1240), thresh=10)  # smudge on drawer front
save(sharpen(k), "kitchen", crop=(40, 60, 1160, 1560))

# Window: tighter frame from the second kitchen angle.
kw = load("kitchen-window")
kw = gray_world(kw, 0.45)
kw = tone(clahe_l(kw, 1.4), gamma=1.04, contrast=1.04)
kw = kw[440:1100, 560:1200]
kw = cv2.resize(kw, None, fx=1.75, fy=1.75, interpolation=cv2.INTER_LANCZOS4)
save(sharpen(kw, 0.5, 1.6), "upvc-window")

# Bathroom: grime on the floor tiles near the drains.
b = load("bathroom")
b = gray_world(b, 0.35)
b = tone(clahe_l(b, 1.05), gamma=1.04, contrast=1.03, sat=1.03)
save(sharpen(b), "bathroom")

# Main door: scuffs on the white walls either side.
d = load("main-door")
d = gray_world(d, 0.15)
d, n = despeckle(d, (50, 440, 530, 1320), thresh=9, k=61)
d, n = despeckle(d, (1125, 360, 1200, 1330), thresh=9, k=61)
d = tone(clahe_l(d, 1.3), gamma=1.07, contrast=1.04, sat=1.05)
save(sharpen(d), "main-door")

# Bedroom: lens flare across the ceiling; crop it away, keep the floor.
bd = load("bedroom")
bd = gray_world(bd, 0.3)
bd = tone(clahe_l(bd, 1.5), gamma=1.08, contrast=1.04, sat=1.04)
save(sharpen(bd), "bedroom", crop=(0, 300, 1200, 1600))
