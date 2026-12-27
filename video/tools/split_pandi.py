"""Pandi'nin tek parça referansını hareketli katmanlara ayırır.

Gerekenler: numpy, scipy, pillow, opencv-python-headless
Kullanım (video/ içinde): python tools/split_pandi.py
Tüm katmanlar referansla aynı 1254x1254 tuvalde ve aynı hizadadır.
"""

from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

DIR = Path(__file__).resolve().parent.parent / "public/assets/pandi"
src = np.array(Image.open(DIR / "reference.png").convert("RGBA")).astype(np.float32)
rgb, alpha = src[..., :3], src[..., 3] / 255
H, W = alpha.shape
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
lum = rgb.mean(2)
sat = rgb.max(2) - rgb.min(2)


def poly(points, blur=0.0):
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.array(points, np.int32)], 255, cv2.LINE_AA)
    m = m.astype(np.float32) / 255
    return cv2.GaussianBlur(m, (0, 0), blur) if blur else m


def ellipse(cx, cy, rx, ry, deg=0.0, soft=1.0):
    t = np.deg2rad(deg)
    x, y = xx - cx, yy - cy
    u, v = x * np.cos(t) + y * np.sin(t), -x * np.sin(t) + y * np.cos(t)
    r = np.sqrt((u / rx) ** 2 + (v / ry) ** 2)
    return np.clip((1 - r) * min(rx, ry) / soft + 0.5, 0, 1)


def biggest(mask):
    lab, n = nd.label(mask)
    return lab == 1 + np.argmax(nd.sum(mask, lab, range(1, n + 1)))


def grow(mask, r):
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    return cv2.dilate(mask.astype(np.uint8), k) > 0


def spread(img, s):
    if s < 20:
        return cv2.GaussianBlur(img, (0, 0), s)
    small = cv2.resize(img, None, fx=0.125, fy=0.125, interpolation=cv2.INTER_AREA)
    return cv2.resize(cv2.GaussianBlur(small, (0, 0), s / 8), (W, H), interpolation=cv2.INTER_LINEAR)


def refill(img, hole, known, texture=None):
    """Deliği çevre rengiyle doldurur; doku temiz bir kürk bölgesinden alınır."""
    w = (known & ~hole).astype(np.float32)
    low, acc = np.zeros_like(img), np.zeros((H, W), np.float32)
    for s in (6, 14, 30, 70, 140):
        g = spread(w, s)
        c = spread(img * w[..., None], s) / np.maximum(g, 1e-4)[..., None]
        k = np.clip(g * 4, 0, 1) * (1 - acc)
        low += c * k[..., None]
        acc += k
    low /= np.maximum(acc, 1e-4)[..., None]
    # Geniş deliklerin ortasında bant kalmasın
    deep = np.clip(nd.distance_transform_edt(hole) / 16, 0, 1)[..., None]
    low = low * (1 - deep) + cv2.GaussianBlur(low.astype(np.float32), (0, 0), 14) * deep
    high = {None: 0, "dark": DARK_FUR, "white": WHITE_FUR}[texture]
    soft = cv2.GaussianBlur(grow(hole, 1).astype(np.float32), (0, 0), 1.5)
    soft = np.maximum(soft, hole)[..., None]
    return img * (1 - soft) + (low + high) * soft


def save(name, colour, a, box=None):
    out = np.dstack([np.clip(colour, 0, 255), np.clip(a, 0, 1) * 255])
    out[out[..., 3] < 1] = 0
    im = Image.fromarray(out.round().astype(np.uint8))
    im = im.crop(box) if box else im
    im.save(DIR / f"{name}.png")


FUR = rgb - cv2.GaussianBlur(rgb, (0, 0), 6)
DARK_FUR = np.clip(np.tile(FUR[720:820, 330:430], (13, 13, 1))[:H, :W], -14, 14)
_w = np.pad(FUR[132:212, 580:695], ((0, 80), (0, 115), (0, 0)), mode="symmetric")
WHITE_FUR = np.clip(np.tile(_w, (8, 6, 1))[:H, :W], -22, 22)
white = np.clip((lum - 75) / 105, 0, 1)  # siyah kürk → 0, beyaz kürk → 1

# --- papyon ---------------------------------------------------------------
red = (rgb[..., 0] - rgb[..., 1:].max(2) > 60) & (yy > 612) & (yy < 760) & (xx > 550) & (xx < 825)
bow = nd.binary_fill_holes(biggest(nd.binary_opening(red, iterations=6)))  # çenedeki kırmızı yansıma hariç
bow_a = cv2.GaussianBlur(bow.astype(np.float32), (0, 0), 1.0)
save("bowtie", refill(rgb, ~nd.binary_erosion(bow, iterations=2) & grow(bow, 4), bow), bow_a * alpha)

# --- baş ------------------------------------------------------------------
# Kafa eğrisi: yanlarda kürk kenarı, papyonun altında çenenin devamı.
skull = ellipse(617, 383, 352, 283, 4, soft=1) > 0
lower = poly([(255, 300), (255, 480), (330, 610), (440, 660), (560, 680), (700, 676), (815, 650),
              (900, 590), (975, 480), (975, 300)]) > 0.5
white_head = biggest((lum > 110) & (alpha > 0.5) & lower & ~grow(bow, 3))
white_head = nd.binary_fill_holes(white_head)
chin = poly([(520, 560), (520, 660), (563, 664), (620, 667), (690, 663), (750, 650), (812, 627), (850, 560)]) > 0.5
ears = (alpha > 0) & (yy < 330) & ((xx < 480) | (xx > 640))
head_mask = nd.binary_opening(white_head | chin, iterations=4) | (ellipse(617, 383, 325, 255, 4) > 0.5) | ears | ((yy < 330) & (alpha > 0))
head_rgb = refill(rgb, grow(bow, 26) & grow(head_mask, 12) & (yy > 590), white_head & (lum > 170) & (sat < 30) & (yy > 585), "white")
soft_head = cv2.GaussianBlur(grow(head_mask, 1).astype(np.float32), (0, 0), 1.2)
near_edge = grow(head_mask, 5) & ~nd.binary_erosion(head_mask, iterations=7) & (yy > 560) & ~grow(bow, 6)
head_a = np.where(near_edge, white, soft_head) * alpha
edge_white = refill(rgb, near_edge, head_mask & (lum > 185) & (sat < 45), "white")
head_rgb = np.where(near_edge[..., None], edge_white, head_rgb)

# --- kaşlar ---------------------------------------------------------------
brow_l = biggest((lum < 120) & (poly([(450, 205), (560, 205), (560, 262), (485, 292), (450, 292)]) > 0.5))
brow_r = biggest((lum < 120) & (poly([(705, 160), (810, 160), (810, 216), (740, 218), (705, 218)]) > 0.5))
for name, b in (("brow-left", brow_l), ("brow-right", brow_r)):
    a = np.clip((190 - lum) / 110, 0, 1) * cv2.GaussianBlur(grow(b, 3).astype(np.float32), (0, 0), 1)
    save(name, refill(rgb, grow(b, 5) & ~nd.binary_erosion(b, iterations=3), b), a)
brows = grow(brow_l | brow_r, 9)
head_rgb = refill(head_rgb, brows, (lum > 170) & (sat < 40), "white")

# --- gözler ---------------------------------------------------------------
IRIS = {"left": (556.5, 394.5, 49.5, 52.5, 0), "right": (785.0, 347.5, 46.0, 53.0, 0)}
ZONE = {
    "left": ellipse(543.5, 386.5, 70, 71) > 0.5,
    "right": poly([(738, 310), (743, 295), (753, 279), (770, 268), (787, 266), (810, 273), (837, 297), (853, 323),
                   (858, 350), (853, 373), (837, 392), (817, 402), (793, 403), (770, 393), (753, 377), (742, 350),
                   (738, 327)]) > 0.5,
}
eyes_rgb, eyes_a, lids_a = rgb.copy(), np.zeros((H, W), np.float32), np.zeros((H, W), np.float32)
for side, (cx, cy, rx, ry, deg) in IRIS.items():
    iris = ellipse(cx, cy, rx, ry, deg)
    sclera = (lum > 135) & (sat < 45) & ZONE[side]
    eye = cv2.GaussianBlur(ZONE[side].astype(np.float32), (0, 0), 3) > 0.5
    eyes_a = np.maximum(eyes_a, cv2.GaussianBlur(eye.astype(np.float32), (0, 0), 1))
    lids_a = np.maximum(lids_a, cv2.GaussianBlur(grow(eye, 5).astype(np.float32), (0, 0), 1.5))
    clean = sclera & (lum > 205) & ~(ellipse(cx, cy, rx + 5, ry + 5) > 0)
    eyes_rgb = np.where(eye[..., None] | grow(eye, 4)[..., None],
                        refill(rgb, grow(eye, 5) & ~clean, clean), eyes_rgb)
    # Göz çukuru gölgesi: kenara doğru hafif koyulaşma
    depth = nd.distance_transform_edt(eye)
    shade = 1 - 0.30 * np.exp(-depth / 5) - 0.10 * np.clip((cy - 20 - yy) / 60, 0, 1)
    eyes_rgb = np.where(eye[..., None], eyes_rgb * shade[..., None], eyes_rgb)
    # Sağ irisin bir kenarı referansta örtülü; tam görünen sol irisin yansıması kullanılır.
    iris_rgb = rgb
    if side == "right":
        lx, ly, lrx, lry, _ = IRIS["left"]
        iris_rgb = cv2.remap(rgb, lx - (xx - cx) * lrx / rx, ly + (yy - cy) * lry / ry, cv2.INTER_CUBIC)
    save(f"iris-{side}", iris_rgb, iris)
save("eyes-white", eyes_rgb, eyes_a)

# --- kapaklar: göz bölgesi siyah kürkle kapatılır ---------------------------
patch = ((lum < 85) & (alpha > 0.9) & (yy > 225) & (yy < 495) & (xx > 415) & (xx < 910)
         & (sat < 40) & ~grow(eyes_a > 0.3, 4))
lids_rgb = refill(rgb, lids_a > 0.02, patch, "dark")
save("eyelids", lids_rgb, lids_a)

# Baş katmanında göz çukuru da kürkle kapalı; göz akı üstüne gelir.
head_final = np.where((lids_a > 0.02)[..., None],
                      head_rgb * (1 - lids_a[..., None]) + lids_rgb * lids_a[..., None], head_rgb)

# --- ağız: alt çene kapanma dizisi ------------------------------------------
BOX = (590, 440, 830, 668)
cave = biggest((rgb[..., 0] - rgb[..., 1] > 45) & (xx > 618) & (xx < 795) & (yy > 455) & (yy < 590))
cave = nd.binary_fill_holes(nd.binary_closing(cave, iterations=3))
cols = np.nonzero(cave.any(0))[0]
x0, x1 = cols.min(), cols.max()
print("agiz", x0, x1)
up, lo = np.zeros(W), np.zeros(W)
for x in range(x0, x1 + 1):
    r = np.nonzero(cave[:, x])[0]
    up[x], lo[x] = r.min(), r.max() + 1
up[:x0], up[x1 + 1:] = up[x0], up[x1]
lo[:x0], lo[x1 + 1:] = up[x0], up[x1]
gap = nd.gaussian_filter1d(lo - up, 3)
wide = np.maximum(nd.gaussian_filter1d(gap, 16), gap)  # yanak geçişi yumuşasın
up = nd.gaussian_filter1d(up, 1.5)
end = 662.0
# Ağız kapanınca çenede dudak gölgesi kalmasın diye ağızsız, temiz çene
fold = (ellipse(707, 560, 100, 66) > 0.5) | grow(cave, 12)
muzzle = refill(head_final, fold, (lum > 185) & (sat < 28) & (yy > 440) & ~grow(bow, 16) & ~grow(cave, 12), "white")


def mouth(openness, narrow=1.0):
    cx = (x0 + x1) / 2
    w = np.clip(1 - np.abs(xx - cx) / 118, 0, 1)
    w = w * w * (3 - 2 * w)
    sx = cx + (xx - cx) * (1 + (1 / narrow - 1) * w)
    ix = np.clip(sx, 0, W - 1).astype(int)
    u, g = up[ix], gap[ix]
    d = (1 - openness) * g
    low = u + g - d  # yeni alt dudak çizgisi
    inside = (yy >= u) & (yy < low)
    below = (yy >= low) & (yy < end)
    t = np.clip((yy - low) / np.maximum(end - low, 1), 0, 1)
    sy = np.where(inside, yy + d, yy)
    s = 1 - t
    sy = np.where(below, yy + (1 - openness) * wide[ix] * s * s * (3 - 2 * s) ** 0.5, sy)
    out = cv2.remap(head_final, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_CUBIC)
    k = (1 - openness) ** 0.5 * 0.97 * below * np.clip((yy - low) / 4, 0, 1)
    reach = np.maximum(ellipse(707, 560, 104, 80, 0, 34), cv2.GaussianBlur(grow(cave, 9).astype(np.float32), (0, 0), 3))
    k = (k * reach)[..., None]
    out = out * (1 - k) + muzzle * k
    # Kapanan ağızda dudak birleşimine ince, sıcak bir gölge çizgisi
    line = np.exp(-((yy - low) / 2.2) ** 2) * np.clip(g / 14, 0, 1) * np.clip(1 - openness * 4, 0, 1)
    return out * (1 - 0.72 * line[..., None]) + np.array([70, 24, 28]) * 0.72 * line[..., None]


fade = np.clip(np.minimum.reduce([xx - BOX[0], BOX[2] - xx, yy - BOX[1], BOX[3] - yy]) / 10, 0, 1)
fade = fade * head_a
STEPS = 9
for i in range(STEPS):
    save(f"mouth-{i}", mouth(i / (STEPS - 1)), fade, BOX)
save("mouth-round", mouth(0.6, 0.66), fade, BOX)
save("head", head_final, head_a)

# --- gövde ve kollar --------------------------------------------------------
belly_zone = poly([(470, 640), (850, 640), (905, 800), (905, 960), (870, 1080), (380, 1080), (370, 900), (420, 780)]) > 0.5
belly = biggest((lum > 120) & belly_zone & (alpha > 0.5) & ~grow(bow, 3) & ~(head_mask & (yy < 690)))
belly_top = poly([(560, 690), (585, 662), (690, 640), (800, 650), (822, 705), (850, 800), (500, 800)]) > 0.5
belly = nd.binary_fill_holes(belly | belly_top)
belly = nd.binary_opening(belly, iterations=5)
legs = (alpha > 0) & (yy > 955) & (xx > 340) & (xx < 920)
body_mask = belly | legs
belly_rgb = refill(rgb, (grow(bow, 14) | (head_mask & (yy < 700))) & belly, belly & (lum > 170) & (sat < 30) & ~grow(bow, 14) & (yy > 690), "white")
rim = grow(belly, 5) & ~nd.binary_erosion(belly, iterations=8) & (yy < 955) & (yy > 700) & ~grow(bow, 7)
rim_rgb = refill(rgb, rim, belly & (lum > 185), "white")
body_a = np.where(rim, white, cv2.GaussianBlur(body_mask.astype(np.float32), (0, 0), 1.2))
body_a = np.maximum(body_a, legs) * alpha
# Kalça: göbek ile bacak arasında, kol kalkınca görünen basamağı yumuşat
hip = (yy > 830) & (yy < 1010)
smooth = cv2.GaussianBlur(body_mask.astype(np.float32), (0, 0), 20) > 0.5
smooth = cv2.GaussianBlur(smooth.astype(np.float32), (0, 0), 1.6) * alpha
k = np.clip(np.minimum(yy - 830, 1010 - yy) / 25, 0, 1) * hip
body_a = body_a * (1 - k) + smooth * k
save("body", np.where(rim[..., None], rim_rgb, belly_rgb), body_a)

# Siyah kürk kaynağı: kolun temiz üst bölümü
dark = (lum < 80) & (alpha > 0.97)
ARM = {
    "left": (poly([(200, 960), (200, 790), (400, 640), (520, 640), (560, 700), (470, 800), (390, 900), (330, 960)]), ((478, 722), (300, 862)), 66),
    "right": (poly([(1060, 960), (1060, 790), (870, 630), (790, 620), (790, 700), (870, 800), (888, 905), (950, 960)]), ((812, 705), (973, 858)), 60),
}
for side, (zone, (p, q), r) in ARM.items():
    arm = (zone > 0.5) & (alpha > 0) & ~grow(belly, 2) & ~grow(bow, 5) & ~(grow(head_mask, 7) & (yy < 690))
    arm = biggest(nd.binary_opening(arm | (alpha < 0.5), iterations=3) & arm)
    # Kol, göbeğin arkasında kalan kısmıyla birlikte tam bir silindir olur.
    k = np.clip(((xx - p[0]) * (q[0] - p[0]) + (yy - p[1]) * (q[1] - p[1]))
                / ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2), 0, 1)
    dist = np.hypot(xx - p[0] - k * (q[0] - p[0]), yy - p[1] - k * (q[1] - p[1]))
    tube = (dist < r) & (alpha > 0)
    good = nd.binary_erosion(arm | (alpha == 0), iterations=9) & arm
    # Kol–pati geçişindeki çentiği kapat (yalnızca dinlenmede gizli kalan yerde)
    closed = cv2.morphologyEx((arm | tube).astype(np.uint8), cv2.MORPH_CLOSE,
                              cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (91, 91))) > 0
    full = arm | tube | (closed & (alpha > 0.9) & (yy > 760))
    col = refill(rgb, full & ~good, good & dark, "dark")
    edge = np.clip((dist - r + 26) / 26, 0, 1)[..., None]
    col = np.where((tube & ~good)[..., None], col * (1 - 0.35 * edge), col)
    a = cv2.GaussianBlur((full | (alpha < 0.5)).astype(np.float32), (0, 0), 1.5)
    save(f"arm-{side}", col, np.minimum(a, alpha) * grow(full, 5))

torso = poly([(440, 700), (414, 676), (428, 640), (475, 600), (690, 580), (800, 570), (838, 618), (838, 690), (800, 780), (800, 960), (500, 960), (500, 780)], 3)
base = np.full((H, W, 3), (44, 40, 42), np.float32)
save("torso", base + DARK_FUR, torso)
