"""Yardımcı karakterleri hareketli katmanlara ayırır (Lila ve Pamuk).

Kullanım (video/ içinde): python tools/split_helpers.py [lila] [pamuk]
Kaynak: public/assets/helpers/<ad>.png (değiştirilmez)
Çıktı:  public/assets/helpers/<ad>/*.png ve src/color-machine/helper-rigs.json
Yeni karakter eklemek için RIGS'e ölçülerini yazmak yeterli.
"""

import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / "public/assets/helpers"
JSON = ROOT / "src/color-machine/helper-rigs.json"
N = 1254
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)

# Bütün ölçüler 1254x1254 tuvalde pikseldir. eye: dış elips; iris: elips (cx, cy, rx, ry, açı)
RIGS = {
    "lila": {
        "eyes": {"left": ((606, 397, 84, 83, 0), (630.5, 408.5, 58, 62.5, 0)),
                 "right": ((888, 338, 66, 79, -12), (873, 355, 49.5, 57, -8))},
        "brows": {"left": (518, 228, 622, 302), "right": (806, 182, 902, 230)},
        "mouth": (718, 498, 888, 606), "chin": 654, "skin": (700, 290, 800, 385),
        "neck": [(0, 480), (396, 480), (424, 520), (468, 580), (530, 627), (600, 651), (700, 664), (800, 657),
                 (870, 636), (960, 600), (1254, 560)],
        "neck_x": (450, 868),
        "ears": {"left": ([(130, 470), (130, 170), (428, 205), (424, 245), (411, 330), (404, 430), (396, 470)], (415, 310)),
                 "right": ([(900, 60), (912, 158), (942, 212), (966, 268), (977, 322), (1000, 350), (1180, 350), (1180, 60)], (945, 225))},
        "tail": ([(100, 550), (290, 550), (300, 640), (318, 668), (298, 700), (292, 760), (100, 760)], (300, 715)),
    },
    "pamuk": {
        "eyes": {"left": ((551, 436, 79, 76, 0), (570.5, 445.5, 58, 60, 0)),
                 "right": ((827, 382, 59, 73, -12), (815, 396, 46.5, 55.5, -8))},
        "brows": {"left": (460, 270, 560, 346), "right": (756, 227, 846, 276)},
        "mouth": (674, 500, 798, 582), "chin": 655, "skin": (650, 290, 745, 370),
        "neck": [(0, 610), (345, 610), (420, 620), (470, 645), (560, 664), (650, 669), (740, 662), (830, 632),
                 (900, 612), (1254, 612)],
        "neck_x": (470, 832),
        "ears": {"left": ([(120, 610), (120, 320), (300, 335), (352, 352), (372, 400), (372, 440), (360, 490), (345, 540), (250, 610)], (368, 420)),
                 "right": ([(908, 225), (934, 262), (944, 300), (926, 345), (936, 400), (960, 440), (1040, 500), (1140, 480), (1140, 225)], (930, 335))},
        "tail": ([(180, 610), (345, 610), (338, 650), (304, 690), (290, 735), (272, 800), (180, 800)], (315, 715)),
    },
}


def ellipse(cx, cy, rx, ry, deg=0.0, soft=1.0):
    t = np.deg2rad(deg)
    x, y = xx - cx, yy - cy
    u, v = x * np.cos(t) + y * np.sin(t), -x * np.sin(t) + y * np.cos(t)
    r = np.sqrt((u / rx) ** 2 + (v / ry) ** 2)
    return np.clip((1 - r) * min(rx, ry) / soft + 0.5, 0, 1)


def poly(points):
    m = np.zeros((N, N), np.uint8)
    cv2.fillPoly(m, [np.array(points, np.int32)], 1)
    return m > 0


def rect(x0, y0, x1, y1):
    return (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1)


def biggest(mask):
    lab, n = nd.label(mask)
    return lab == 1 + np.argmax(nd.sum(mask, lab, range(1, n + 1)))


def grow(mask, r):
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    return cv2.dilate(mask.astype(np.uint8), k) > 0


def blur(a, s):
    return cv2.GaussianBlur(a.astype(np.float32), (0, 0), s)


def spread(img, s):
    if s < 20:
        return blur(img, s)
    small = cv2.resize(img, None, fx=0.125, fy=0.125, interpolation=cv2.INTER_AREA)
    return cv2.resize(blur(small, s / 8), (N, N), interpolation=cv2.INTER_LINEAR)


def refill(img, hole, known, texture=0):
    """Deliği çevre rengiyle, varsa kürk dokusuyla doldurur."""
    w = (known & ~hole).astype(np.float32)
    low, acc = np.zeros_like(img), np.zeros((N, N), np.float32)
    for s in (6, 14, 30, 70, 140):
        g = spread(w, s)
        c = spread(img * w[..., None], s) / np.maximum(g, 1e-4)[..., None]
        k = np.clip(g * 4, 0, 1) * (1 - acc)
        low += c * k[..., None]
        acc += k
    low /= np.maximum(acc, 1e-4)[..., None]
    deep = np.clip(nd.distance_transform_edt(hole) / 16, 0, 1)[..., None]
    low = low * (1 - deep) + blur(low, 14) * deep
    soft = np.maximum(blur(grow(hole, 1), 1.5), hole)[..., None]
    return img * (1 - soft) + (low + texture) * soft


def split(name, rig):
    out = DIR / name
    out.mkdir(exist_ok=True)
    src = np.array(Image.open(DIR / f"{name}.png").convert("RGBA")).astype(np.float32)
    rgb, alpha = src[..., :3], src[..., 3] / 255
    lum, sat = rgb.mean(2), rgb.max(2) - rgb.min(2)
    fur = rgb - blur(rgb, 6)
    x0, y0, x1, y1 = rig["skin"]
    tile = fur[y0:y1, x0:x1]
    tile = np.concatenate([tile, tile[::-1]])
    tile = np.concatenate([tile, tile[:, ::-1]], 1)
    skin = np.clip(np.tile(tile, (N // tile.shape[0] + 1, N // tile.shape[1] + 1, 1))[:N, :N], -20, 20)

    def save(layer, colour, a, box=None):
        im = np.dstack([np.clip(colour, 0, 255), np.clip(a, 0, 1) * 255])
        im[im[..., 3] < 1] = 0
        im = Image.fromarray(im.round().astype(np.uint8))
        (im.crop(box) if box else im).save(out / f"{layer}.png")

    face, data = rgb.copy(), {"eyes": {}}

    # kaşlar
    for side, box in rig["brows"].items():
        b = biggest((lum < 150) & rect(*box))
        a = blur(b, 0.9)
        save(f"brow-{side}", refill(rgb, grow(b, 4) & ~nd.binary_erosion(b, iterations=2), b), a)
        area = grow(b, 8)
        face = refill(face, area, grow(b, 34) & (lum > 185), skin)

    # gözler
    eyes_rgb, eyes_a = rgb.copy(), np.zeros((N, N), np.float32)
    lids_rgb, lids_a = face.copy(), np.zeros((N, N), np.float32)
    for side, (outer, (cx, cy, rx, ry, deg)) in rig["eyes"].items():
        zone, iris = ellipse(*outer) > 0.5, ellipse(cx, cy, rx, ry, deg)
        sclera = zone & (lum > 188) & (sat < 32)
        eye = nd.binary_closing(np.pad(biggest(sclera | ((iris > 0.5) & zone)), 20), iterations=8)[20:-20, 20:-20]
        eye = blur(nd.binary_fill_holes(eye), 3) > 0.5
        eyes_a = np.maximum(eyes_a, blur(eye, 1))
        clean = sclera & (lum > 215) & ~(ellipse(cx, cy, rx + 5, ry + 5, deg) > 0)
        white = refill(rgb, grow(eye, 5) & ~clean, clean)
        shade = 1 - 0.26 * np.exp(-nd.distance_transform_edt(eye) / 5)
        eyes_rgb = np.where(grow(eye, 3)[..., None], white * shade[..., None], eyes_rgb)
        # Sağ irisin örtülü kenarı, tam görünen sol irisin yansımasıyla tamamlanır.
        iris_rgb = rgb
        if side == "right":
            lx, ly, lrx, lry, _ = rig["eyes"]["left"][1]
            iris_rgb = cv2.remap(rgb, lx - (xx - cx) * lrx / rx, ly + (yy - cy) * lry / ry, cv2.INTER_CUBIC)
            iris = ellipse(cx, cy, rx, ry)
        save(f"iris-{side}", iris_rgb, iris)
        # Kapak: göz ve kirpik çizgisi ten rengiyle örtülür; çizgi kodda çizilir.
        lash = grow(eye | zone | (grow(zone, 12) & (lum < 150) & (sat < 75)), 5)
        skin_near = grow(lash, 30) & ~grow(lash, 2) & (lum > 185) & (alpha > 0.99)
        lids_rgb = refill(lids_rgb, lash, skin_near & (sat < 75), skin)
        lids_a = np.maximum(lids_a, blur(lash, 1.5))
        pts = max(cv2.findContours(eye.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0]
        ys, xs = np.nonzero(lash)
        data["eyes"][side] = {
            "path": "M" + " L".join(f"{x} {y}" for x, y in pts[::6]) + "Z",
            "box": [int(v) for v in (xs.min(), ys.min(), xs.max(), ys.max())],
        }
    save("eyes-white", eyes_rgb, eyes_a)
    save("eyelids", lids_rgb, lids_a)

    # baş, kulaklar, kuyruk, gövde
    head = poly([(0, 0), *rig["neck"], (N, 0)]) & (alpha > 0)
    parts = {f"ear-{k}": v for k, v in rig["ears"].items()} | {"tail": rig["tail"]}
    masks = {k: poly(p) & (alpha > 0) for k, (p, _) in parts.items()}
    ears = masks["ear-left"] | masks["ear-right"]
    for k, m in masks.items():
        # Pay yalnızca içeriye doğru: dönerken siluetten uç çıkmasın
        inside = nd.distance_transform_edt(alpha > 0.5) > 15
        save(k, rgb, blur(m | (grow(m, 16) & inside), 1.2) * alpha)
        data[k] = parts[k][1]
    save_head = blur(head & ~ears, 1.1)
    # Siluette yumuşatma yarım saydam kenar yapmasın
    outside = blur((head & ~ears) | (alpha < 0.5), 1.1)
    head_a = np.where(grow(alpha < 0.5, 4) & ~grow(ears, 4), outside, save_head) * alpha * grow(head & ~ears, 3)

    # ağız: alt çene kapanma dizisi (Pandi ile aynı yöntem)
    mx0, my0, mx1, my1 = rig["mouth"]
    cave = biggest(((rgb[..., 0] - rgb[..., 1] > 100) | (lum < 75)) & rect(*rig["mouth"]))
    cave = nd.binary_fill_holes(nd.binary_closing(cave, iterations=3))
    cols = np.nonzero(cave.any(0))[0]
    a0, a1 = cols.min(), cols.max()
    up, lo = np.zeros(N), np.zeros(N)
    for x in range(a0, a1 + 1):
        rows = np.nonzero(cave[:, x])[0]
        up[x], lo[x] = rows.min(), rows.max() + 1
    up[:a0], up[a1 + 1:] = up[a0], up[a1]
    lo[:a0], lo[a1 + 1:] = up[a0], up[a1]
    gap = nd.gaussian_filter1d(lo - up, 3)
    wide = np.maximum(nd.gaussian_filter1d(gap, 16), gap)
    up = nd.gaussian_filter1d(up, 1.5)
    end, cx, half = rig["chin"], (a0 + a1) / 2, (a1 - a0) / 2 + 26
    chin = grow(cave, 14)
    below_lip = yy > up[None, :] + 2
    muzzle = refill(face, chin & below_lip | cave, grow(cave, 44) & ~grow(cave, 14) & below_lip & (alpha > 0.99), skin)
    box = (int(cx - half - 14), int(up[a0:a1].min()) - 22, int(cx + half + 14), end + 6)
    fade = np.clip(np.minimum.reduce([xx - box[0], box[2] - xx, yy - box[1], box[3] - yy]) / 9, 0, 1) * head_a
    ix = xx.astype(int)
    for i in range(9):
        openness = i / 8
        u, g = up[ix], gap[ix]
        d = (1 - openness) * g
        low = u + g - d
        below = (yy >= low) & (yy < end)
        s = 1 - np.clip((yy - low) / np.maximum(end - low, 1), 0, 1)
        sy = np.where((yy >= u) & (yy < low), yy + d, yy)
        sy = np.where(below, yy + (1 - openness) * wide[ix] * s * s * (3 - 2 * s) ** 0.5, sy)
        img = cv2.remap(face, xx, sy.astype(np.float32), cv2.INTER_CUBIC)
        k = (1 - openness) ** 0.5 * 0.97 * below * np.clip((yy - low) / 4, 0, 1) * blur(grow(cave, 11), 4)
        img = img * (1 - k[..., None]) + muzzle * k[..., None]
        line = np.exp(-(((yy - low) / 2.4) ** 2)) * np.clip(g / 14, 0, 1) * np.clip(1 - openness * 4, 0, 1)
        line = 0.8 * line[..., None]
        save(f"mouth-{i}", img * (1 - line) + np.array([84, 30, 32]) * line, fade, box)
    data["mouth"] = [box[0], box[1]]

    save("head", face, head_a)

    # Gövde, başın altında devam eder; baş eğilince boşluk görünmez.
    nx0, nx1 = rig["neck_x"]
    band = head & grow(~head & (alpha > 0.99) & rect(nx0, 560, nx1, 760), 46) & rect(nx0, 0, nx1, N)
    base = (alpha > 0) & ~head & ~masks["tail"]
    under = grow(head, 7) & (band | base) & rect(nx0 - 20, 560, nx1 + 20, 760)
    body_rgb = refill(rgb, under, base & ~grow(head, 9) & rect(nx0 - 60, 560, nx1 + 60, 800), skin)
    save("body", body_rgb, np.maximum(blur(base | band, 1.2), 0) * alpha)
    print(name, "agiz", a0, a1, box, flush=True)
    return data


rigs = json.loads(JSON.read_text()) if JSON.exists() else {}
for who in sys.argv[1:] or RIGS:
    rigs[who] = split(who, RIGS[who])
JSON.write_text(json.dumps(rigs, indent=1) + "\n")
