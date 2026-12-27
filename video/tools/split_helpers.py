"""Yardımcı karakterleri hareketli katmanlara ayırır (beş yardımcı).

Kullanım (video/ içinde): python tools/split_helpers.py [lila pamuk findik piti limon]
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
    "findik": {
        "eyes": {"left": ((554, 392, 83, 81, 0), (575.5, 404.5, 56.5, 60, 0)),
                 "right": ((799, 346, 67, 79, -12), (781.5, 363, 49.5, 58, -8))},
        "brows": {"left": (475, 225, 572, 292), "right": (735, 193, 825, 232)},
        "mouth": (632, 455, 790, 575), "chin": 636, "skin": (646, 290, 722, 370),
        "neck": [(0, 560), (215, 560), (245, 578), (285, 607), (340, 620), (400, 604), (450, 624), (520, 641), (600, 648),
                 (700, 646), (780, 629), (860, 599), (920, 550), (1254, 550)],
        "neck_x": (515, 788),
        "ears": {"left": ([(180, 520), (180, 325), (322, 325), (336, 370), (358, 430), (378, 500), (396, 560), (408, 600),
                           (350, 625), (285, 606), (245, 577), (215, 560)], (385, 480)),
                 "right": ([(898, 225), (902, 252), (920, 300), (934, 380), (939, 440), (936, 500), (922, 540), (1080, 540), (1080, 225)], (925, 390))},
        "tail": ([(70, 560), (215, 561), (245, 579), (285, 608), (340, 640), (340, 780), (302, 830), (304, 880), (330, 926), (385, 953), (456, 938), (440, 1040), (70, 1040)], (445, 985)),
        # Elin arkasında kalan kuyruk parçası
        "tail_hidden": [(262, 825), (303, 825), (303, 860), (310, 890), (326, 918), (350, 938), (385, 950), (385, 985), (320, 975), (262, 930)],
        # Sol kol gövdenin önünde, sağ kol arkasında; omuzdan döner. body_hidden: kol kalkınca görünen gövde
        "arms": {"left": ([(515, 630), (553, 668), (560, 700), (545, 740), (512, 810), (478, 856), (425, 900), (392, 948), (365, 975),
                           (265, 985), (265, 830), (330, 800), (440, 660)], (528, 712), (380, 855)),
                 "right": ([(785, 620), (782, 660), (795, 700), (818, 750), (836, 805), (848, 868), (900, 930), (950, 985),
                            (1070, 985), (1070, 790), (940, 790), (820, 620)], (812, 705), (925, 850))},
        "arm_width": 68, "joint_red": 175,
        "body_hidden": [[(515, 645), (492, 700), (480, 760), (468, 830), (462, 880), (512, 850), (575, 700), (560, 645)]],
    },
    "piti": {
        "eyes": {"left": ((566, 499, 67, 67, 0), (583, 510, 46, 49, 0)),
                 "right": ((778, 461, 54, 64, -12), (765, 476, 40, 47, -8))},
        "brows": {"left": (503, 357, 588, 418), "right": (710, 328, 783, 367)},
        "mouth": (625, 562, 775, 672), "chin": 706, "skin": (645, 385, 712, 450), "light": 135, "lid_sat": 45,
        "tooth": [(690, 582), (737, 578), (734, 609), (696, 611)],
        "neck": [(0, 660), (410, 668), (455, 703), (510, 722), (560, 727), (640, 728), (720, 720), (760, 708), (800, 697),
                 (850, 664), (900, 620), (1254, 600)],
        "neck_x": (540, 765),
        "ears": {"left": ([(270, 10), (270, 250), (440, 388), (462, 382), (500, 347), (553, 306), (562, 260), (545, 100), (420, 10)], (505, 340)),
                 "right": ([(625, 150), (628, 262), (655, 266), (690, 290), (715, 302), (768, 328), (890, 180), (890, 0), (740, 0)], (708, 300))},
        "tail": ([(320, 900), (440, 905), (450, 925), (425, 965), (412, 1010), (420, 1070), (320, 1080)], (430, 990)),
        "arms": {"left": ([(515, 700), (590, 722), (608, 765), (595, 805), (560, 848), (520, 884), (470, 919), (440, 917), (410, 903), (392, 882), (385, 830), (430, 770)],
                          (560, 765), (445, 875)),
                 "right": ([(748, 700), (768, 740), (788, 790), (803, 845), (825, 888), (890, 928), (965, 928), (965, 810), (860, 770)],
                           (795, 760), (900, 875))},
        "arm_width": 72, "joint_red": 215,
        "body_hidden": [[(540, 720), (505, 780), (478, 850), (455, 925), (520, 905), (620, 780), (600, 715)]],
    },
    "limon": {
        "eyes": {"left": ((532, 389, 86, 80, 0), (556, 404, 58, 60, 0)),
                 "right": ((797, 345, 67, 80, -12), (782, 362, 51, 59, -8))},
        "brows": {"left": (448, 218, 545, 290), "right": (722, 180, 812, 226)},
        "mouth": (622, 466, 793, 588), "chin": 652, "skin": (635, 270, 715, 370), "light": 130, "lid_sat": 999, "skin_green": 172,
        "beak": True, "disc": 44,
        "neck": [(0, 640), (390, 636), (440, 656), (490, 667), (560, 672), (650, 671), (730, 661), (775, 648), (840, 628),
                 (920, 590), (1254, 560)],
        "neck_x": (495, 770),
        "ears": {},
        "tail": ([(250, 870), (290, 870), (352, 900), (343, 940), (350, 985), (374, 1025), (290, 1030), (250, 950)], (352, 965)),
        "arms": {"left": ([(485, 655), (555, 680), (562, 705), (548, 745), (520, 805), (480, 852), (430, 890), (370, 890), (285, 885),
                           (215, 800), (215, 740), (300, 690)], (525, 715), None),
                 "right": ([(765, 640), (790, 690), (815, 735), (838, 775), (855, 820), (872, 862), (880, 890), (930, 890), (1025, 830),
                            (1025, 740), (940, 700)], (805, 700), None)},
        "joint_red": 256,
        "body_hidden": [[(500, 667), (445, 715), (398, 780), (362, 850), (350, 900), (480, 880), (580, 700), (560, 667)]],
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

    light = lum > rig.get("light", 185)
    light &= rgb[..., 1] > rig.get("skin_green", 0)
    face, data = rgb.copy(), {"eyes": {}}

    # kaşlar
    for side, box in rig["brows"].items():
        b = biggest((lum < 150) & rect(*box))
        a = blur(b, 0.9)
        save(f"brow-{side}", refill(rgb, grow(b, 4) & ~nd.binary_erosion(b, iterations=2), b), a)
        area = grow(b, 8)
        face = refill(face, area, grow(b, 34) & light, skin)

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
        skin_near = grow(lash, 30) & ~grow(lash, 2) & light & (alpha > 0.99)
        lids_rgb = refill(lids_rgb, lash, skin_near & (sat < rig.get("lid_sat", 75)), skin)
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
    arms = np.zeros((N, N), bool)
    for side, (p, pivot, wrist) in rig.get("arms", {}).items():
        m = poly(p) & (alpha > 0) & ~head
        if wrist:  # koltuk altındaki üçgen gövdede kalsın: kol yuvarlak bir kapsüldür
            d = np.array(wrist, np.float32) - pivot
            t = np.maximum(((xx - pivot[0]) * d[0] + (yy - pivot[1]) * d[1]) / (d @ d), 0)
            near = np.hypot(xx - pivot[0] - t * d[0], yy - pivot[1] - t * d[1]) < rig["arm_width"]
            m &= near | (t > 0.8)
        # Açık renkli el, koyu kuyruğun önünde: aradaki sınırı renk belirler
        if "tail_hidden" in rig:
            m &= ~(poly(rig["tail"][0]) & (rgb[..., 0] < 175))
        m = nd.binary_fill_holes(nd.binary_opening(biggest(m), iterations=2))
        arms |= m
        # Omuz: gövdenin üstünde yumuşak kenarlı yuvarlak; dururken fark edilmez
        disc = np.clip((rig.get("disc", 62) - np.hypot(xx - pivot[0], yy - pivot[1])) / 16, 0, 1)
        disc *= blur(rgb[..., 0] < rig["joint_red"], 2) * (nd.distance_transform_edt(alpha > 0.5) > 3)
        save(f"arm-{side}", rgb, np.maximum(blur(m, 1.0), disc) * alpha)
        data[f"arm-{side}"] = pivot
    masks = {k: poly(p) & (alpha > 0) & ~arms for k, (p, _) in parts.items()}
    ears = np.logical_or.reduce([m for k, m in masks.items() if k != "tail"] + [np.zeros((N, N), bool)])
    if "tail_hidden" in rig:
        hidden = poly(rig["tail_hidden"]) & grow(arms, 4)
        fringe = grow(arms, 5) & (rgb[..., 0] >= 175)
        tail = blur(biggest((masks["tail"] & ~fringe) | hidden), 3) > 0.5
        tail_rgb = refill(rgb, hidden, tail & ~hidden & ~grow(arms, 6), skin)
        inside = nd.distance_transform_edt(alpha > 0.5) > 15
        near = np.hypot(xx - rig["tail"][1][0], yy - rig["tail"][1][1]) < 70
        reach = grow(tail, 24) & (inside | near) & ~grow(arms, 3) & (alpha > 0.5)
        save("tail", tail_rgb, blur(tail | reach, 1.2) * np.where(hidden, 1, alpha))
        data["tail"] = parts["tail"][1]
        tail_done = {"tail"}
    else:
        tail_done = set()
    for k, m in masks.items():
        if k in tail_done:
            continue
        m = biggest(m)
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
    red = rgb[..., 0] - rgb[..., 1] > 100
    if "beak" in rig:
        red &= rgb[..., 2] > 75  # turuncu gaga ağız içi sayılmasın
    cave = (red | (lum < 75)) & rect(*rig["mouth"])
    if "tooth" in rig:
        cave |= poly(rig["tooth"])
    cave = biggest(cave)
    cave = nd.binary_fill_holes(nd.binary_closing(cave, iterations=3))
    if "beak" in rig:
        cave = blur(cave, 5) > 0.5
    cols = np.nonzero(cave.any(0))[0]
    a0, a1 = cols.min(), cols.max()
    up, lo = np.zeros(N), np.zeros(N)
    for x in range(a0, a1 + 1):
        rows = np.nonzero(cave[:, x])[0]
        up[x], lo[x] = rows.min(), rows.max() + 1
    up[:a0], up[a1 + 1:] = up[a0], up[a1]
    lo[:a0], lo[a1 + 1:] = up[a0], up[a1]
    if "tooth" in rig:  # diş ağız içine ait; üst dudak çizgisi düz geçsin
        t0, t1 = min(x for x, _ in rig["tooth"]) - 3, max(x for x, _ in rig["tooth"]) + 3
        up[t0:t1] = np.linspace(up[t0], up[t1], t1 - t0)
    gap = nd.gaussian_filter1d(lo - up, 3)
    wide = np.maximum(nd.gaussian_filter1d(gap, 16), gap)
    up = nd.gaussian_filter1d(up, 1.5)
    if "beak" in rig:
        orange = biggest((rgb[..., 0] - rgb[..., 1] > 72) & rect(585, 465, 812, 616) | cave)
        jaw = np.zeros(N)
        for x in range(a0, a1 + 1):
            jaw[x] = max(0, np.nonzero(orange[:, x])[0].max() + 2 - up[x])
        jaw = nd.gaussian_filter1d(jaw, 7)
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
        rigid = 34 if "beak" in rig else 0  # alt gaga biçimini korur
        s = 1 - np.clip((yy - low - rigid) / np.maximum(end - low - rigid, 1), 0, 1)
        sy = np.where((yy >= u) & (yy < low), yy + d, yy)
        sy = np.where(below, yy + (1 - openness) * wide[ix] * s * s * (3 - 2 * s) ** 0.5, sy)
        if "beak" in rig:
            # Alt gaga ve ağız içi birlikte kısalır; altındaki tüyler yukarı uzar
            f = 0.40 + 0.60 * openness
            d2 = (1 - f) * jaw[ix]
            cut = u + f * jaw[ix]
            s2 = 1 - np.clip((yy - cut) / np.maximum(end - cut, 1), 0, 1)
            sy = np.where(yy < u, yy, np.where(yy < cut, u + (yy - u) / f, yy + d2 * s2 * s2 * (3 - 2 * s2)))
        img = cv2.remap(face, xx, sy.astype(np.float32), cv2.INTER_CUBIC)
        k = (1 - openness) ** 0.5 * 0.97 * below * np.clip((yy - low) / 4, 0, 1) * blur(grow(cave, 11), 4)
        if "beak" in rig:
            k = k * 0  # alt gaga çeneyle birlikte kalkar
        img = img * (1 - k[..., None]) + muzzle * k[..., None]
        line = np.exp(-(((yy - low) / 2.4) ** 2)) * np.clip(g / 14, 0, 1) * np.clip(1 - openness * 4, 0, 1)
        line = (0 if "beak" in rig else 0.8) * line[..., None]
        save(f"mouth-{i}", img * (1 - line) + np.array([140, 52, 8] if "beak" in rig else [84, 30, 32]) * line, fade, box)
    data["mouth"] = [box[0], box[1]]

    save("head", face, head_a)

    # Gövde, başın altında devam eder; baş eğilince boşluk görünmez.
    nx0, nx1 = rig["neck_x"]
    band = head & grow(~head & (alpha > 0.99) & rect(nx0, 560, nx1, 760), 46) & rect(nx0, 0, nx1, N)
    base = (alpha > 0) & ~head & ~masks["tail"] & ~arms
    if arms.any():  # kol kenarından kalan ince kürk telleri
        base &= nd.binary_opening(base, iterations=4) | ~grow(arms, 14)
        base = biggest(base)
    under = grow(head, 7) & (band | base) & rect(nx0 - 20, 560, nx1 + 20, 760)
    body_rgb = refill(rgb, under, base & ~grow(head, 9) & rect(nx0 - 60, 560, nx1 + 60, 800), skin)
    solid = alpha
    for p in rig.get("body_hidden", []):
        hidden = blur(poly(p), 6) > 0.5
        hidden &= ~base
        reach = grow(hidden, 60) & base & ~grow(hidden, 7)
        body_rgb = refill(body_rgb, hidden | (grow(hidden, 6) & base), reach & (rgb[..., 0] < rig["joint_red"]), skin)
        base |= hidden
        solid = np.where(hidden, 1, solid)
    save("body", body_rgb, blur(base | band, 1.2) * solid)
    print(name, "agiz", a0, a1, box, flush=True)
    return data


rigs = json.loads(JSON.read_text()) if JSON.exists() else {}
for who in sys.argv[1:] or RIGS:
    rigs[who] = split(who, RIGS[who])
JSON.write_text(json.dumps(rigs, indent=1) + "\n")
