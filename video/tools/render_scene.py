"""Bahçe, makine, havuç ve üzümü Blender (Cycles) ile 3D olarak üretir.

Gereken: pip install bpy
Kullanım (video/ içinde): python tools/render_scene.py [katman ...] [--taslak=KLASOR]
Katmanlar 1920x1080 kadrajla birebir hizalıdır; havuç 2 kat çözünürlükte ve
x 1390-1790, y 190-970 alanına kırpılmıştır.
"""

import math
import random
import sys
from pathlib import Path

import bpy  # bmesh ve mathutils bpy ile gelir; önce o yüklenmeli
import bmesh
from mathutils import Vector

OUT = Path(__file__).resolve().parent.parent / "public/assets"
DRAFT = next((a.split("=")[1] for a in sys.argv if a.startswith("--taslak=")), None)
CAM = 22.0  # kamera uzaklığı; y=0 düzleminde 100 px = 1 birim
random.seed(7)


def P(px, py, y=0.0):
    """Ekran pikselini, verilen derinlikteki dünya konumuna çevirir."""
    k = (CAM + y) / CAM / 100
    return Vector(((px - 960) * k, y, (540 - py) * k))


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.samples = 20 if DRAFT else 72
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 6
    s.view_settings.view_transform = "Standard"
    s.render.resolution_x, s.render.resolution_y = 1920, 1080
    s.render.resolution_percentage = 50 if DRAFT else 100
    s.render.image_settings.file_format = "PNG"
    s.render.film_transparent = True
    s.render.image_settings.color_mode = "RGBA"
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.sensor_width = 36
    cam.data.lens = 36 * CAM / 19.2
    cam.location = (0, -CAM, 0)
    cam.rotation_euler = (math.pi / 2, 0, 0)
    cam.data.clip_end = 500
    s.collection.objects.link(cam)
    s.camera = cam
    w = bpy.data.worlds.new("w")
    s.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes.get("Background") or w.node_tree.nodes.new("ShaderNodeBackground")
    bg.inputs[0].default_value = (0.86, 0.9, 1, 1)
    bg.inputs[1].default_value = 0.62
    # Pandi ile aynı: sıcak ana ışık sol üstten
    light("key", (-9, -13, 12), 1500, 7, (1, 0.93, 0.84))
    light("fill", (12, -12, 3), 420, 10, (0.86, 0.9, 1))
    return s


def light(name, loc, power, size, colour):
    d = bpy.data.lights.new(name, "AREA")
    d.energy, d.size, d.color = power, size, colour
    o = bpy.data.objects.new(name, d)
    o.location = loc
    o.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(o)


def mat(name, colour, rough=0.5, sss=0.0, noise=0.0, scale=4.0, bump=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*colour, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Subsurface Weight"].default_value = sss
    b.inputs["Subsurface Radius"].default_value = (0.3, 0.2, 0.15)
    b.inputs["Coat Weight"].default_value = coat
    if noise or bump:
        t = n.new("ShaderNodeTexNoise")
        t.inputs["Scale"].default_value = scale
        t.inputs["Detail"].default_value = 4
        if noise:
            r = n.new("ShaderNodeValToRGB")
            r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = 0.3, 0.7
            r.color_ramp.elements[0].color = (*[c * (1 - noise) for c in colour], 1)
            r.color_ramp.elements[1].color = (*[min(1, c * (1 + noise)) for c in colour], 1)
            l.new(t.outputs[0], r.inputs[0])
            l.new(r.outputs[0], b.inputs["Base Color"])
        if bump:
            u = n.new("ShaderNodeBump")
            u.inputs["Strength"].default_value = bump
            l.new(t.outputs[0], u.inputs["Height"])
            l.new(u.outputs[0], b.inputs["Normal"])
    return m


def mesh(name, bm, m, loc=(0, 0, 0), smooth=True):
    d = bpy.data.meshes.new(name)
    bm.to_mesh(d)
    bm.free()
    for f in d.polygons:
        f.use_smooth = smooth
    d.materials.append(m)
    o = bpy.data.objects.new(name, d)
    o.location = loc
    bpy.context.scene.collection.objects.link(o)
    return o


def ball(m, loc, scale, rot=(0, 0, 0), sub=4, name="ball"):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    o = mesh(name, bm, m, loc)
    o.scale = scale if hasattr(scale, "__len__") else (scale,) * 3
    o.rotation_euler = rot
    return o


def box(m, loc, size, bevel, name="box", seg=12):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    o = mesh(name, bm, m, loc)
    b = o.modifiers.new("b", "BEVEL")
    b.width, b.segments, b.limit_method = bevel, seg, "NONE"
    return o


def lathe(m, profile, loc, rot=(0, 0, 0), seg=96, name="lathe"):
    bm = bmesh.new()
    rings = []
    for r, z in profile:
        rings.append([bm.verts.new((r * math.cos(a), r * math.sin(a), z))
                      for a in (2 * math.pi * i / seg for i in range(seg))])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(rings[0])
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = mesh(name, bm, m, loc)
    o.rotation_euler = rot
    return o


def rounded_slab(w, h, r, depth, bevel, n=14):
    """Ön yüzü -Y'ye bakan, köşeleri yuvarlak levha."""
    c = bpy.data.curves.new("slab", "CURVE")
    c.dimensions = "2D"
    c.fill_mode = "BOTH"
    sp = c.splines.new("POLY")
    pts = rr(w, h, r, n)
    sp.points.add(len(pts) - 1)
    for q, (x, y) in zip(sp.points, pts):
        q.co = (x, y, 0, 1)
    sp.use_cyclic_u = True
    c.extrude = depth / 2 - bevel
    c.bevel_depth, c.bevel_resolution, c.offset = bevel, 8, -bevel
    return c


def rr(w, h, r, n=14):
    pts = []
    for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((sx * (w / 2 - r) + r * math.cos(a), sy * (h / 2 - r) + r * math.sin(a)))
    return pts


def add_curve(c, m, loc, name):
    c.materials.append(m)
    o = bpy.data.objects.new(name, c)
    o.location = loc
    o.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.scene.collection.objects.link(o)
    return o


def ring(w, h, r, thick, m, loc, name="ring"):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions = "3D"
    sp = c.splines.new("POLY")
    pts = rr(w, h, r, 20)
    sp.points.add(len(pts) - 1)
    for q, (x, y) in zip(sp.points, pts):
        q.co = (x, y, 0, 1)
    sp.use_cyclic_u = True
    c.bevel_depth, c.bevel_resolution = thick, 10
    o = add_curve(c, m, loc, name)
    for f in c.splines:
        f.use_smooth = True
    return o


def render(name, percent=None):
    s = bpy.context.scene
    if percent and not DRAFT:
        s.render.resolution_percentage = percent
    path = Path(DRAFT) / (name.replace("/", "_") + ".png") if DRAFT else OUT / f"{name}.png"
    s.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


# ---------------------------------------------------------------- bahçe
def garden(colour=False):
    random.seed(7)  # renkli ve renksiz bahçe birebir aynı biçimde olsun
    s = reset()
    s.render.film_transparent = False
    s.cycles.samples = 16 if DRAFT else 56
    grass = mat("grass", (0.60, 0.64, 0.62), 0.8, noise=0.10, scale=0.5)
    hill = mat("hill", (0.66, 0.70, 0.70), 0.9, noise=0.06, scale=0.3)
    leaf = mat("leaf", (0.62, 0.66, 0.65), 0.75, noise=0.12, scale=5, bump=0.5)
    wood = mat("wood", (0.70, 0.68, 0.67), 0.7, noise=0.08, scale=3)
    cloud = mat("cloud", (0.97, 0.97, 0.98), 1.0, sss=0.4)
    petal = mat("petal", (0.90, 0.90, 0.92), 0.6)
    core = mat("core", (0.68, 0.68, 0.68), 0.6)

    petals = [petal] * 10
    if colour:
        grass = mat("grass", (0.20, 0.52, 0.09), 0.8, noise=0.14, scale=0.5)
        hill = mat("hill", (0.30, 0.62, 0.20), 0.9, noise=0.08, scale=0.3)
        leaf = mat("leaf", (0.12, 0.46, 0.10), 0.75, noise=0.2, scale=5, bump=0.5)
        wood = mat("wood", (0.60, 0.36, 0.19), 0.7, noise=0.12, scale=3)
        core = mat("core", (1.0, 0.62, 0.04), 0.6)
        tints = ((0.95, 0.16, 0.30), (1.0, 0.62, 0.05), (0.45, 0.16, 0.80), (0.98, 0.35, 0.60), (0.12, 0.40, 0.95))
        petals = [mat(f"petal{i}", tints[i % 5], 0.6) for i in range(10)]

    # gökyüzü: kameraya gradyan, sahneye yumuşak ışık
    nt = s.world.node_tree
    n, l = nt.nodes, nt.links
    out = next(x for x in n if x.type == "OUTPUT_WORLD")
    amb = next(x for x in n if x.type == "BACKGROUND")
    sky, mix = n.new("ShaderNodeBackground"), n.new("ShaderNodeMixShader")
    path, win = n.new("ShaderNodeLightPath"), n.new("ShaderNodeTexCoord")
    sep, ramp = n.new("ShaderNodeSeparateXYZ"), n.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.35, 1
    ramp.color_ramp.elements[0].color = (0.74, 0.90, 1.0, 1) if colour else (0.90, 0.92, 0.94, 1)
    ramp.color_ramp.elements[1].color = (0.16, 0.50, 0.95, 1) if colour else (0.60, 0.67, 0.76, 1)
    l.new(win.outputs["Window"], sep.inputs[0])
    l.new(sep.outputs[1], ramp.inputs[0])
    l.new(ramp.outputs[0], sky.inputs[0])
    l.new(path.outputs["Is Camera Ray"], mix.inputs[0])
    l.new(amb.outputs[0], mix.inputs[1])
    l.new(sky.outputs[0], mix.inputs[2])
    l.new(mix.outputs[0], out.inputs[0])
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sun.data.energy, sun.data.angle, sun.data.color = 2.0, 0.25, (1, 0.95, 0.88)
    sun.rotation_euler = (math.radians(48), math.radians(-28), 0)
    s.collection.objects.link(sun)
    for o in ("key", "fill"):
        bpy.data.objects[o].hide_render = True

    # zemin + çim
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=120, y_segments=100, size=1)
    for v in bm.verts:
        v.co.x *= 34
        v.co.y = v.co.y * 23 + 10
        v.co.z = 0.10 * math.sin(v.co.x * 0.5) * math.cos(v.co.y * 0.35)
    ground = mesh("ground", bm, grass, (0, 0, -4.0))
    ps = ground.modifiers.new("grass", "PARTICLE_SYSTEM").particle_system.settings
    ps.type = "HAIR"
    ps.count = 26000
    ps.hair_length = 0.30
    ps.child_type = "INTERPOLATED"
    ps.rendered_child_count = 14
    ps.child_length = 1
    ps.roughness_1, ps.roughness_2 = 0.06, 0.10
    ps.brownian_factor = 0.05
    ps.root_radius, ps.tip_radius, ps.radius_scale = 1.6, 0.2, 0.012

    # tepeler
    for x, y, sx, sz in ((-22, 48, 22, 6.4), (12, 58, 26, 7.6), (38, 46, 18, 6.6), (-48, 52, 20, 8)):
        ball(hill, (x, y, -4.6), (sx, 12, sz), sub=6)

    # ağaç ve çalılar: yumuşak yaprak kümeleri
    def clump(x, y, z, r, count):
        ball(leaf, (x, y, z), r * 0.86)
        for i in range(count):
            t, p = math.acos(1 - 1.7 * (i + 0.5) / count), i * 2.399963
            d = Vector((math.sin(t) * math.cos(p), math.sin(t) * math.sin(p), math.cos(t)))
            ball(leaf, Vector((x, y, z)) + d * r * 0.72, r * random.uniform(0.32, 0.46), sub=3)

    def tree(x, y, h, r):
        lathe(wood, [(0.55, 0), (0.36, h * 0.3), (0.30, h)], (x, y, -4.1), seg=24)
        clump(x, y, -4 + h + r * 0.55, r, 34)

    tree(-14.0, 13, 4.2, 2.9)
    tree(14.6, 15, 4.6, 3.1)
    tree(-7.0, 27, 3.4, 2.5)
    tree(8.0, 30, 3.4, 2.4)
    for x, y, r in ((-10.4, 7, 1.15), (-8.8, 8, 0.85), (11.0, 8, 1.25), (9.2, 9.5, 0.9), (-3.5, 20, 1.2), (3.0, 21, 1.4)):
        clump(x, y, -4 + r * 0.45, r, 22)

    # çit
    for i in range(-14, 15):
        x = i * 1.35
        box(wood, (x, 12, -3.1), (0.42, 0.16, 2.0), 0.09, seg=4)
        ball(wood, (x, 12, -2.1), (0.21, 0.09, 0.21), sub=2)
    for z in (-3.5, -2.65):
        box(wood, (0, 12.12, z), (39, 0.12, 0.24), 0.05, seg=3)

    # çiçekler
    def flower(px, y, k, petal):
        x = (px - 960) / 100 * (CAM + y) / CAM
        top = Vector((x, y, -4 + 0.62 * k))
        lathe(grass, [(0.03 * k, 0), (0.025 * k, 0.6 * k)], (x, y, -4), seg=8)
        for i in range(6):
            a = i * math.pi / 3
            ball(petal, top + Vector((math.cos(a) * 0.17 * k, -0.02, math.sin(a) * 0.17 * k)),
                 (0.14 * k, 0.05 * k, 0.10 * k), (0, -a, 0), sub=3)
        ball(core, top + Vector((0, -0.05 * k, 0)), (0.10 * k, 0.07 * k, 0.10 * k), sub=3)

    for i, (px, y, k) in enumerate(((60, 0.5, 1.2), (150, 2.6, 0.9), (598, 4, 0.9), (640, 6, 0.8), (1300, 4.5, 0.9), (1395, 2, 1.0),
                     (1800, 1.0, 1.25), (1880, 3, 0.9), (1262, 7, 0.8), (30, 5, 0.9))):
        flower(px, y, k, petals[i])

    # bulutlar
    for px, py, k in ((250, 250, 1.0), (1640, 235, 1.1), (985, 225, 0.6)):
        c = P(px, py, 60)
        for dx, dz, r in ((-3.4, -0.3, 1.5), (-1.5, 0.5, 2.1), (0.9, 0.8, 2.4), (3.1, 0, 1.7), (4.7, -0.5, 1.1), (0, -0.6, 1.9)):
            ball(cloud, c + Vector((dx * k, 0, dz * k)), (r * k * 1.15, r * k, r * k * 0.85))
    s.render.image_settings.color_mode = "RGB"
    render("background/garden-color" if colour else "background/garden")


# ---------------------------------------------------------------- makine
def machine(front):
    s = reset()
    lilac = mat("lilac", (0.52, 0.43, 0.82), 0.32, sss=0.15, coat=0.5)
    deep = mat("deep", (0.24, 0.15, 0.52), 0.3, coat=0.6)
    cream = mat("cream", (0.93, 0.90, 0.97), 0.4, sss=0.1, coat=0.3)
    inner = mat("inner", (0.80, 0.77, 0.92), 0.6)
    F = -1.4  # gövdenin ön yüzü
    k = (CAM + F) / CAM / 100

    # Gövde: penceresi oyuk
    body = add_curve(rounded_slab(580 * k, 490 * k, 1.0, 2.6, 0.34), lilac, P(940, 645, F + 1.3), "body")
    hole = add_curve(rounded_slab(352 * k, 307 * k, 0.72, 1.6, 0.02), inner, P(940, 692, F), "hole")
    for o in (body, hole):
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
        bpy.ops.object.convert(target="MESH")
        o.select_set(False)
    b = body.modifiers.new("cut", "BOOLEAN")
    b.object, b.operation, b.solver = hole, "DIFFERENCE", "EXACT"
    b.material_mode = "TRANSFER"
    hole.hide_render = True
    for px in (735, 1145):
        lathe(deep, [(0.30, 0), (0.44, 0.06), (0.46, 0.24), (0.36, 0.5)], P(px, 925, -0.3), seg=48)
    # Alt kuşak ve renksiz düğmeler (boya renkleriyle yarışmasın)
    for i, py in enumerate((610, 680, 750)):
        c = P(708, py, F)
        lathe(deep, [(0.255, 0), (0.255, 0.08), (0.2, 0.12)], c, (math.pi / 2, 0, 0), seg=48)
        ball(cream, c + Vector((0, -0.10, 0)), (0.175, 0.13, 0.175))
    # Gösterge
    c = P(1172, 640, F)
    lathe(deep, [(0.36, 0), (0.36, 0.1), (0.3, 0.15)], c, (math.pi / 2, 0, 0), seg=64)
    lathe(cream, [(0.285, 0.1), (0.285, 0.17), (0.26, 0.18)], c, (math.pi / 2, 0, 0), seg=64)
    box(deep, c + Vector((0.05, -0.21, 0.06)), (0.05, 0.03, 0.26), 0.015, seg=3).rotation_euler = (0, 0.7, 0)
    # Boru çıkışı
    lathe(deep, [(0.36, 0), (0.38, 0.06), (0.38, 0.22), (0.32, 0.28)], P(1222, 780, -0.4), (0, math.pi / 2, 0), seg=64)

    if front:
        for o in bpy.context.scene.objects:
            if o.type == "MESH":
                o.is_holdout = False
                o.visible_camera = False
        # Pencere çerçevesi, boru bilezikleri, tüp yuvaları ve kapakları, nozul
        ring(352 * k, 307 * k, 0.74, 0.15, cream, P(940, 692, F), "frame")
        for px in (861, 1019):
            lathe(deep, [(0.27, -0.13), (0.30, -0.08), (0.30, 0.08), (0.27, 0.13)], P(px, 536, F - 0.12), seg=64)
        for px in (770, 1110):
            lathe(deep, [(0.24, -0.34), (0.32, -0.28), (0.52, -0.06), (0.60, 0.06), (0.60, 0.16), (0.56, 0.2)],
                  P(px, 462, F), seg=96)
            lathe(deep, [(0.56, -0.12), (0.60, -0.08), (0.60, 0.10), (0.52, 0.2), (0.3, 0.25), (0.14, 0.26),
                         (0.14, 0.34), (0.19, 0.40), (0.17, 0.48), (0.08, 0.53)], P(px, 244, F), seg=96)
        lathe(deep, [(0.21, -0.2), (0.24, -0.14), (0.24, 0.0), (0.36, 0.2), (0.38, 0.26), (0.32, 0.27)],
              P(1378, 478, 0), (0, math.pi / 2, 0), seg=96)
        render("machine/front")
    else:
        render("machine/body")


# ---------------------------------------------------------------- havuç
def carrot(part):
    reset()
    base = P(1590, 930)

    def profile():
        pts = []
        for i in range(121):
            t = i / 120  # 0 uç, 1 omuz
            r = 1.24 * (0.08 + 0.92 * t ** 0.78) * math.sqrt(max(0.0, 1 - max(0, (t - 0.76) / 0.24) ** 2.4 * 0.95))
            r *= math.sqrt(min(1, t / 0.05 + 0.02))
            pts.append((r, 4.05 * t))
        return pts

    if part.startswith("body"):
        colour = (1.0, 0.235, 0.012) if part == "body-orange" else (0.62, 0.63, 0.65)
        m = mat("carrot", colour, 0.42, sss=0.12, bump=0.05, scale=9, coat=0.25)
        o = lathe(m, profile(), base + Vector((0, 0, 0.12)), seg=256)
        rnd = random.Random(3)
        cuts = [(rnd.uniform(math.pi, 2 * math.pi), 0.45 + i * 0.30 + rnd.uniform(-0.06, 0.06), rnd.uniform(0.35, 0.75))
                for i in range(11)]
        for v in o.data.vertices:
            a, z = math.atan2(v.co.y, v.co.x) % (2 * math.pi), v.co.z
            d = 0.0
            for ca, cz, cw in cuts:
                da = abs((a - ca + math.pi) % (2 * math.pi) - math.pi)
                if da < cw:
                    d += math.exp(-((z - cz) / 0.035) ** 2) * math.cos(da / cw * math.pi / 2) ** 0.5
            f = 1 - 0.055 * d + 0.008 * math.sin(z * 11 + 2 * math.sin(a))
            v.co.x *= f
            v.co.y *= f
        sub = o.modifiers.new("s", "SUBSURF")
        sub.render_levels = 1
    elif part.startswith("leaves"):
        green = part == "leaves-green"
        m = mat("leaves", (0.07, 0.50, 0.05) if green else (0.50, 0.53, 0.54), 0.55, sss=0.1)
        top = base + Vector((0, 0, 4.02))
        # Dolgun, yuvarlak uçlu yapraklar: önce arkadakiler
        for lean, turn, length, width in ((-0.30, 0.35, 2.05, 0.36), (0.32, 0.35, 2.0, 0.36), (0.0, 0.2, 2.35, 0.42),
                                          (-0.72, 0.1, 1.75, 0.36), (0.74, 0.1, 1.7, 0.36), (-0.24, -0.3, 1.5, 0.34),
                                          (0.28, -0.3, 1.45, 0.34)):
            bm = bmesh.new()
            bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=48, radius=1)
            for v in bm.verts:
                t = (v.co.z + 1) / 2
                full = math.sqrt(max(1e-6, 1 - v.co.z ** 2))
                shape = (0.16 + 0.84 * math.sin(math.pi * min(1, t ** 1.25 * 0.72)) ** 1.4) * min(1, math.sqrt(1 - t) * 1.9)
                lobes = 1 + 0.10 * math.cos(t * math.pi * 7) * min(1, t * 2)
                x, y = v.co.x / full * width * shape * lobes, v.co.y / full * (0.05 + 0.15 * shape)
                y += 0.10 * math.exp(-(x / 0.06) ** 2) * (1 if v.co.y > 0 else 1) * shape  # orta damar
                a = lean * (0.6 + 0.8 * t)
                c = Vector((math.sin(a) * length * t, turn * t, math.cos(a) * length * t))
                v.co = c + Vector((math.cos(a) * x, y, -math.sin(a) * x))
            mesh("leaf", bm, m, top)
    else:
        m = mat("pot", (0.52, 0.43, 0.82), 0.35, sss=0.1, coat=0.5)
        rim = mat("rim", (0.93, 0.90, 0.97), 0.4, coat=0.3)
        soil = mat("soil", (0.42, 0.41, 0.42), 0.95, bump=0.8, scale=14)
        b = P(1590, 945)
        lathe(m, [(0.60, 0), (0.66, 0.03), (0.86, 0.80), (0.86, 0.86)], b, seg=96)
        lathe(rim, [(0.86, 0.72), (0.97, 0.76), (0.99, 0.84), (0.97, 0.94), (0.90, 0.97), (0.84, 0.93)], b, seg=96)
        ball(soil, b + Vector((0, 0, 0.88)), (0.86, 0.86, 0.16))
    # Yalnızca havucun çevresi: x 1390-1790, y 190-970
    r = bpy.context.scene.render
    r.use_border = r.use_crop_to_border = not DRAFT
    r.border_min_x, r.border_max_x = 1390 / 1920, 1790 / 1920
    r.border_min_y, r.border_max_y = 1 - 970 / 1080, 1 - 190 / 1080
    render(f"carrot/{part}", 200)


# ---------------------------------------------------------------- üzüm
def tube(m, points, radius, name="vine"):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions = "3D"
    c.bevel_depth, c.bevel_resolution, c.use_fill_caps = radius, 10, True
    sp = c.splines.new("NURBS")
    sp.points.add(len(points) - 1)
    for q, p in zip(sp.points, points):
        q.co = (*p, 1)
    sp.use_endpoint_u, sp.order_u, sp.resolution_u = True, 4, 24
    c.materials.append(m)
    o = bpy.data.objects.new(name, c)
    bpy.context.scene.collection.objects.link(o)


def grapes(part):
    reset()
    if part.startswith("plant"):
        green = part == "plant-green"
        cream = mat("pot", (0.90, 0.87, 0.84), 0.4, sss=0.1, coat=0.4)
        rim = mat("rim", (0.96, 0.94, 0.92), 0.4, coat=0.3)
        soil = mat("soil", (0.42, 0.41, 0.42), 0.95, bump=0.8, scale=14)
        wood = mat("wood", (0.42, 0.24, 0.12) if green else (0.46, 0.45, 0.45), 0.7, noise=0.12, scale=5, bump=0.3)
        leaf = mat("leaf", (0.07, 0.46, 0.05) if green else (0.50, 0.53, 0.54), 0.55, sss=0.1)
        b = P(1590, 945)
        lathe(cream, [(0.60, 0), (0.66, 0.03), (0.86, 0.80), (0.86, 0.86)], b, seg=96)
        lathe(rim, [(0.86, 0.72), (0.97, 0.76), (0.99, 0.84), (0.97, 0.94), (0.90, 0.97), (0.84, 0.93)], b, seg=96)
        ball(soil, b + Vector((0, 0, 0.88)), (0.86, 0.86, 0.16))
        # Asma dalı salkımın arkasından yükselir, tepede öne kıvrılır
        tube(wood, [P(1590, 880, 0.4), P(1615, 780, 0.8), P(1575, 640, 1.0), P(1605, 480, 1.0), P(1590, 370, 0.7),
                    P(1590, 345, 0.1), P(1590, 400, 0), P(1590, 450, 0)], 0.095)
        tube(wood, [P(1600, 385, 0.7), P(1650, 350, 0.4), P(1690, 370, 0.2), P(1680, 400, 0.1), P(1660, 385, 0.1)], 0.035)
        # Beş dilimli asma yaprakları
        for px, py, y, size, turn in ((1510, 375, 0.1, 0.92, 0.55), (1672, 368, 0.25, 0.88, -0.5), (1590, 305, -0.1, 0.86, 0.0)):
            bm = bmesh.new()
            bmesh.ops.create_uvsphere(bm, u_segments=160, v_segments=40, radius=1)
            for v in bm.verts:
                a, r = math.atan2(v.co.x, v.co.y), math.hypot(v.co.x, v.co.y)
                edge = 0.80 + 0.20 * math.cos(5 * a) + 0.025 * math.cos(25 * a)
                if abs(a) > 2.6:
                    edge *= 0.86
                vein = max(math.exp(-((r * math.sin(a - k * math.tau / 5)) / 0.05) ** 2) * (math.cos(a - k * math.tau / 5) > 0)
                           for k in range(5))
                x, z = r * math.sin(a) * edge, r * math.cos(a) * edge
                v.co = Vector((x, -v.co.z * 0.16 + 0.05 * vein * (v.co.z > 0) * (1 - r) + 0.18 * r * r, z)) * size
            o = mesh("leaf", bm, leaf, P(px, py, y - 0.2))
            o.rotation_euler = (math.radians(-12), turn, 0)
    else:
        colour = (0.235, 0.028, 0.56) if part == "fruit-purple" else (0.60, 0.61, 0.64)
        m = mat("grape", colour, 0.24, sss=0.03, coat=0.6)
        rnd = random.Random(5)
        # Yukarıda geniş, aşağıda dar; sıralar şaşırtmalı
        rows = ((455, 4, 0.72), (505, 6, 1.02), (558, 6, 1.02), (612, 5, 0.86), (664, 4, 0.66), (715, 3, 0.42), (765, 1, 0.0))
        for i, (py, n, r) in enumerate(rows):
            for k in range(n * 2 if n > 1 else 1):
                a = math.tau * (k + 0.5 * (i % 2)) / (n * 2 if n > 1 else 1)
                p = P(1590, py) + Vector((r * math.sin(a), -r * 0.8 * math.cos(a), rnd.uniform(-0.04, 0.04)))
                s = rnd.uniform(0.335, 0.375)
                ball(m, p, (s, s, s * 1.08), sub=5)
    r = bpy.context.scene.render
    r.use_border = r.use_crop_to_border = not DRAFT
    r.border_min_x, r.border_max_x = 1390 / 1920, 1790 / 1920
    r.border_min_y, r.border_max_y = 1 - 970 / 1080, 1 - 190 / 1080
    render(f"grapes/{part}", 200)


# ---------------------------------------------------------------- çiçek
def blossom(part):
    reset()
    centre = P(1590, 470, -0.3)
    if part.startswith("plant"):
        green = part == "plant-green"
        cream = mat("pot", (0.52, 0.43, 0.82), 0.35, sss=0.1, coat=0.5)
        rim = mat("rim", (0.93, 0.90, 0.97), 0.4, coat=0.3)
        soil = mat("soil", (0.42, 0.41, 0.42), 0.95, bump=0.8, scale=14)
        leaf = mat("leaf", (0.07, 0.46, 0.05) if green else (0.50, 0.53, 0.54), 0.55, sss=0.1)
        b = P(1590, 945)
        lathe(cream, [(0.60, 0), (0.66, 0.03), (0.86, 0.80), (0.86, 0.86)], b, seg=96)
        lathe(rim, [(0.86, 0.72), (0.97, 0.76), (0.99, 0.84), (0.97, 0.94), (0.90, 0.97), (0.84, 0.93)], b, seg=96)
        ball(soil, b + Vector((0, 0, 0.88)), (0.86, 0.86, 0.16))
        tube(leaf, [P(1590, 880), P(1575, 780), P(1600, 660), P(1590, 480, 0.2)], 0.11)
        for side in (-1, 1):
            o = ball(leaf, P(1590 + side * 78, 762 - side * 14, -0.1), (0.86, 0.13, 0.30), (0.25, side * -0.55, 0), sub=5)
            o.name = "leaf"
    else:
        colour = (0.95, 0.17, 0.42) if part == "petals-pink" else (0.64, 0.65, 0.68)
        petal = mat("petal", colour, 0.5, sss=0.1, coat=0.15)
        core = mat("core", (0.93, 0.91, 0.90), 0.7, bump=0.5, scale=18)
        for ring_, (n, dist, size, depth) in enumerate(((8, 1.02, 0.62, 0.12), (8, 0.74, 0.50, -0.14))):
            for i in range(n):
                a = math.tau * (i + 0.5 * ring_) / n
                ball(petal, centre + Vector((math.sin(a) * dist, depth, math.cos(a) * dist)),
                     (size * 0.74, 0.17, size), (0.22 * math.cos(a), a, 0.22 * math.sin(a)), sub=5)
        ball(core, centre + Vector((0, -0.30, 0)), (0.46, 0.26, 0.46), sub=5)
    r = bpy.context.scene.render
    r.use_border = r.use_crop_to_border = not DRAFT
    r.border_min_x, r.border_max_x = 1390 / 1920, 1790 / 1920
    r.border_min_y, r.border_max_y = 1 - 970 / 1080, 1 - 190 / 1080
    render(f"flower/{part}", 200)


JOBS = {
    "garden": garden,
    "garden-color": lambda: garden(True),
    "machine-body": lambda: machine(False),
    "machine-front": lambda: machine(True),
    "carrot-gray": lambda: carrot("body-gray"),
    "carrot-orange": lambda: carrot("body-orange"),
    "carrot-leaves": lambda: carrot("leaves-gray"),
    "carrot-leaves-green": lambda: carrot("leaves-green"),
    "carrot-pot": lambda: carrot("pot"),
    "flower-plant": lambda: blossom("plant"),
    "flower-plant-green": lambda: blossom("plant-green"),
    "flower-gray": lambda: blossom("petals-gray"),
    "flower-pink": lambda: blossom("petals-pink"),
    "grapes-plant": lambda: grapes("plant"),
    "grapes-plant-green": lambda: grapes("plant-green"),
    "grapes-gray": lambda: grapes("fruit-gray"),
    "grapes-purple": lambda: grapes("fruit-purple"),
}
wanted = [a for a in sys.argv[1:] if not a.startswith("--")] or list(JOBS)
for job in wanted:
    JOBS[job]()
    print("tamam", job, flush=True)
