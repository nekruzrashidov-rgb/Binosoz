"""Renders of the complex from its data (Cycles): the blocks with storeys, windows where the plans have them, balconies,
the shop windows of floors 1-2, the penthouse setback; the yard from the site plan (lawn, football pitch, playground,
parking ramp). No neighbours and no city around: the surroundings are not in the data. Storey height 3.0 m (an estimate).

    blender -b -P frontend/tools/blender/render_building.py -- [--only axon,top,...] [--samples 128] [--width 2400]

Shots (frontend/img/estate/house-<shot>-{2400,1600,800}.webp):
  axon (axonometry), aerial-morning, aerial-sunset, aerial-ne, yard, street, night, top (the site from above),
  facade-<block>-<1..4> (the block alone, orthographic, as on the elevation sheet).
"""
import math
import os
import random
import sys

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
import bmesh  # noqa: E402
import bpy  # noqa: E402
import scene_lib as L  # noqa: E402

LAT, LON, DAY = 38.56, 68.77, 265   # Dushanbe, late September
OUT = os.path.join(L.ROOT, 'frontend', 'img', 'estate')


def to_site(b, p):
    """A point of the block (plan, y down) on the site, in Blender coordinates (y up)."""
    pos = b['position'] or {}
    a = math.radians(pos.get('rotationDeg') or 0)
    x = (pos.get('x') or 0) + p['x'] * math.cos(a) - p['y'] * math.sin(a)
    y = (pos.get('y') or 0) + p['x'] * math.sin(a) + p['y'] * math.cos(a)
    return (x, -y)


def ccw(pts):
    s = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))
    return pts if s > 0 else pts[::-1]


class Batch:
    """Prisms collected into one mesh per material (thousands of windows stay one object)."""

    def __init__(self):
        self.bms = {}

    def prism(self, mat, pts, z0, z1):
        bm = self.bms.setdefault(mat, bmesh.new())
        pts = ccw(pts)
        bot = [bm.verts.new((x, y, z0)) for x, y in pts]
        top = [bm.verts.new((x, y, z1)) for x, y in pts]
        bm.faces.new(top)
        bm.faces.new(bot[::-1])
        n = len(pts)
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((bot[i], bot[j], top[j], top[i]))

    def quad_box(self, mat, a, b, nrm, d0, d1, z0, z1):
        """A box on the segment a-b (Blender xy), from d0 to d1 along the outward normal, z0..z1."""
        pts = [(a[0] + nrm[0] * d0, a[1] + nrm[1] * d0), (b[0] + nrm[0] * d0, b[1] + nrm[1] * d0),
               (b[0] + nrm[0] * d1, b[1] + nrm[1] * d1), (a[0] + nrm[0] * d1, a[1] + nrm[1] * d1)]
        self.prism(mat, pts, z0, z1)

    def build(self, name, M, coll):
        for mat, bm in self.bms.items():
            mesh = bpy.data.meshes.new(f'{name}_{mat}')
            bm.to_mesh(mesh)
            bm.free()
            ob = bpy.data.objects.new(f'{name}_{mat}', mesh)
            coll.objects.link(ob)
            ob.data.materials.append(M[mat])
        self.bms = {}


def inside(pts, x, y):
    c, j = False, len(pts) - 1
    for i in range(len(pts)):
        (xi, yi), (xj, yj) = pts[i], pts[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            c = not c
        j = i
    return c


def offset(ring, d):
    """The ring moved out by d (each edge parallel, corners at the crossing of the moved edges)."""
    pts = ccw(ring)
    n = len(pts)
    lines = []
    for i in range(n):
        a, b = pts[i], pts[(i + 1) % n]
        ln = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
        nx, ny = (b[1] - a[1]) / ln, -(b[0] - a[0]) / ln
        lines.append(((a[0] + nx * d, a[1] + ny * d), ((b[0] - a[0]) / ln, (b[1] - a[1]) / ln)))
    out = []
    for i in range(n):
        (p1, d1), (p2, d2) = lines[i - 1], lines[i]
        den = d1[0] * d2[1] - d1[1] * d2[0]
        if abs(den) < 1e-9:
            out.append(p2)
            continue
        t = ((p2[0] - p1[0]) * d2[1] - (p2[1] - p1[1]) * d2[0]) / den
        out.append((p1[0] + d1[0] * t, p1[1] + d1[1] * t))
    return out


def outward(ring, a, b):
    ux, uy = b[0] - a[0], b[1] - a[1]
    ln = math.hypot(ux, uy) or 1
    nx, ny = uy / ln, -ux / ln
    mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    if inside(ring, mx + nx * 0.1, my + ny * 0.1):
        nx, ny = -nx, -ny
    return nx, ny


def house_materials():
    M = L.materials()
    M.update({
        'facade': L.mat_plain('facade', '#dcd3c4', 0.75),
        'band': L.mat_plain('band', '#f1ece3', 0.6),
        'top': L.mat_plain('top', '#c9bfae', 0.6),
        'roof': L.mat_plain('roof', '#8d8a84', 0.9),
        'win': L.mat_plain('win', '#2f3c46', 0.04, 0.2),
        'lit': L.mat_plain('lit', '#ffd59a', 0.3, emit='#ffcf8a', emit_strength=7.0),
        'frame': L.mat_plain('frame', '#3a342e', 0.4, 0.5),
        'rail': L.mat_plain('rail', '#c7dbe4', 0.03, transmission=0.85),
        'slab': L.mat_plain('slab', '#ece7de', 0.7),
        'shop': L.mat_plain('shop', '#26313a', 0.03, 0.3),
        'shoplit': L.mat_plain('shoplit', '#ffe2b8', 0.3, emit='#ffe0b0', emit_strength=5.0),
        'paving': L.mat_plain('paving', '#d9d3c7', 0.85),
        'asphalt': L.mat_plain('asphalt', '#55575a', 0.9),
        'earth': L.mat_plain('earth', '#b9b1a1', 0.95),
        'lawn': L.mat_plain('lawn', '#6f8c4e', 0.95),
        'turf': L.mat_plain('turf', '#4d7f3c', 0.9),
        'line': L.mat_plain('line', '#f4f4f0', 0.6),
        'rubber': L.mat_plain('rubber', '#c8744e', 0.9),
        'trunk': L.mat_plain('trunk', '#5b4636', 0.9),
        'crown': L.mat_plain('crown', '#56753f', 0.9),
    })
    return M


def build_block(b, M, coll, night=False, rng=None):
    st = 3.0
    B = Batch()
    main = [to_site(b, p) for p in b['main']]
    top = [to_site(b, p) for p in b['top']] if b.get('top') else None
    hm, ht = b['hMain'], b['hTop']
    # The volume and its roof (a parapet: the roof slab is lower than the walls' top by 0.9 m).
    B.prism('facade', main, 0, hm + 1.0)
    band = offset(main, 0.06)
    for k in range(1, int(round(hm / st)) + 1):
        B.prism('band', band, k * st - 0.12, k * st + 0.12)
    inset = [to_site(b, p) for p in b['mainInset']]
    B.prism('roof', inset, hm + 1.0, hm + 1.02)
    if top:
        B.prism('top', top, hm, ht + 0.9)
        B.prism('roof', [to_site(b, p) for p in b['topInset']], ht + 0.9, ht + 0.92)
    # Shop windows on floors 1-2 along every edge of the main outline.
    for i in range(len(main)):
        a, c = main[i], main[(i + 1) % len(main)]
        ln = math.hypot(c[0] - a[0], c[1] - a[1])
        if ln < 1.2:
            continue
        nrm = outward(main, a, c)
        n = max(1, round(ln / 3.2))
        for j in range(n):
            t0, t1 = j / n + 0.25 / ln, (j + 1) / n - 0.25 / ln
            if t1 <= t0:
                continue
            p0 = (a[0] + (c[0] - a[0]) * t0, a[1] + (c[1] - a[1]) * t0)
            p1 = (a[0] + (c[0] - a[0]) * t1, a[1] + (c[1] - a[1]) * t1)
            for fl in range(2):
                lit = night and rng.random() < 0.7
                B.quad_box('shoplit' if lit else 'shop', p0, p1, nrm, 0.01, 0.05, fl * st + 0.3, fl * st + 2.75)
    # Windows of the apartments (from the plans), with a frame.
    for w in b['windows']:
        ring = top if (top and w['floor'] >= b['topFrom']) else main
        a, c = to_site(b, w['a']), to_site(b, w['b'])
        nrm = outward(ring, a, c)
        base = (w['floor'] - 1) * st
        z0, z1 = base + (0.15 if w['door'] else 0.9), base + 2.45
        ux, uy = c[0] - a[0], c[1] - a[1]
        ln = math.hypot(ux, uy) or 1
        ux, uy = ux / ln, uy / ln
        fa, fc = (a[0] - ux * 0.06, a[1] - uy * 0.06), (c[0] + ux * 0.06, c[1] + uy * 0.06)
        B.quad_box('frame', fa, fc, nrm, 0.0, 0.035, z0 - 0.06, z1 + 0.06)
        lit = night and rng.random() < 0.42
        B.quad_box('lit' if lit else 'win', a, c, nrm, 0.035, 0.06, z0, z1)
    # Balconies and the terrace: a slab and a glass railing.
    for bal in b['balconies']:
        pts = [to_site(b, p) for p in bal['poly']]
        base = (bal['floor'] - 1) * st
        B.prism('slab', pts, base - 0.05, base + 0.12)
        B.prism('rail', pts, base + 0.12, base + 1.1)
    B.build('block' + b['code'], M, coll)


def build_site(m, M, coll, rng):
    B = Batch()
    B.prism('earth', [(-4000, -4000), (4000, -4000), (4000, 4000), (-4000, 4000)], -0.2, -0.05)
    if m.get('boundary'):
        B.prism('paving', [(p[0], -p[1]) for p in m['boundary']], -0.05, 0.0)
    order = {'lawn': 0, 'path': 1, 'parking_ramp': 1, 'football_field': 2, 'playground': 2}
    for z in sorted(m.get('zones') or [], key=lambda z: order.get(z['kind'], 1)):
        pts = [(p[0], -p[1]) for p in z['polygon']]
        h = 0.02 + 0.01 * order.get(z['kind'], 1)
        mat = {'lawn': 'lawn', 'path': 'paving', 'parking_ramp': 'asphalt', 'football_field': 'turf', 'playground': 'rubber'}.get(z['kind'], 'paving')
        B.prism(mat, pts, 0.0, h)
        if z['kind'] == 'football_field':
            xs, ys = [p[0] for p in pts], [p[1] for p in pts]
            x0, x1, y0, y1 = min(xs) + 1, max(xs) - 1, min(ys) + 1, max(ys) - 1
            for seg in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0)), (((x0 + x1) / 2, y0), ((x0 + x1) / 2, y1))):
                (ax, ay), (bx, by) = seg
                ln = math.hypot(bx - ax, by - ay)
                nx, ny = -(by - ay) / ln * 0.06, (bx - ax) / ln * 0.06
                B.prism('line', [(ax - nx, ay - ny), (bx - nx, by - ny), (bx + nx, by + ny), (ax + nx, ay + ny)], h, h + 0.005)
        if z['kind'] == 'lawn':
            # Trees along the lawn's edge (landscaping of the yard — an example, every 9 m).
            avoid = [[(p[0], -p[1]) for p in o['polygon']] for o in m['zones'] if o['kind'] in ('football_field', 'playground', 'path', 'parking_ramp')]
            for i in range(len(pts)):
                a, c = pts[i], pts[(i + 1) % len(pts)]
                ln = math.hypot(c[0] - a[0], c[1] - a[1])
                for k in range(int(ln // 9)):
                    t = (k + 0.5) * 9 / ln
                    x, y = a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t
                    cx, cy = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
                    d = math.hypot(cx - x, cy - y) or 1
                    x, y = x + (cx - x) / d * 2.5, y + (cy - y) / d * 2.5
                    if any(inside(o, x, y) for o in avoid):
                        continue
                    tree(B, x, y, 0.85 + 0.3 * rng.random())
    B.build('site', M, coll)


def tree(B, x, y, s):
    n = 10
    B.prism('trunk', [(x + 0.15 * s * math.cos(2 * math.pi * i / n), y + 0.15 * s * math.sin(2 * math.pi * i / n)) for i in range(n)], 0, 2.6 * s)
    bm = B.bms.setdefault('crown', bmesh.new())
    res = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=2.1 * s)
    bmesh.ops.translate(bm, vec=(x, y, 4.2 * s), verts=res['verts'])
    bmesh.ops.scale(bm, vec=(1, 1, 1.15), space=__import__('mathutils').Matrix.Translation((-x, -y, -4.2 * s)), verts=res['verts'])


def camera(scene, loc, target, lens=35, ortho=None, shift_y=0.0):
    data = bpy.data.cameras.new('cam')
    if ortho:
        data.type = 'ORTHO'
        data.ortho_scale = ortho
    else:
        data.lens = lens
    data.shift_y = shift_y
    data.clip_end = 3000
    cam = bpy.data.objects.new('cam', data)
    scene.collection.objects.link(cam)
    cam.location = loc
    tgt = bpy.data.objects.new('target', None)
    scene.collection.objects.link(tgt)
    tgt.location = target
    con = cam.constraints.new('TRACK_TO')
    con.target = tgt
    con.track_axis = 'TRACK_NEGATIVE_Z'
    con.up_axis = 'UP_Y'
    scene.camera = cam
    return cam


def light(scene, hour, strength=0.7, sun_energy=4.5):
    # The Nishita sky is physically bright: with a sun lamp on top the frame burns out, so the sky is dimmed and the
    # exposure lowered (setup()).
    elev, az = L.sun_position(LAT, LON, DAY, hour)
    L.sky(scene, elev, az, strength)
    if elev > 0:
        L.sun(scene, elev, az, energy=sun_energy, angle_deg=0.6, color='#fff1dc' if elev > 15 else '#ffc98a')
    return elev, az


def setup(width, ratio, samples):
    scene = L.reset()
    L.setup_cycles(scene, samples)
    scene.render.resolution_x = width
    scene.render.resolution_y = round(width / ratio)
    scene.view_settings.exposure = -0.4
    return scene


SHOTS = ['axon', 'aerial-morning', 'aerial-sunset', 'aerial-ne', 'yard', 'street', 'night', 'top']


def shot(name, m, width, samples):
    rng = random.Random(20261221)
    night = name == 'night'
    ratio = 16 / 9
    scene = setup(width, ratio, samples)
    M = house_materials()
    coll = scene.collection
    for b in m['blocks']:
        build_block(b, M, coll, night=night, rng=rng)
    build_site(m, M, coll, random.Random(7))
    pts = [to_site(b, p) for b in m['blocks'] for p in b['main']]
    cx = (min(p[0] for p in pts) + max(p[0] for p in pts)) / 2
    cy = (min(p[1] for p in pts) + max(p[1] for p in pts)) / 2 - 20
    if name == 'axon':
        light(scene, 11.0)
        d = 400
        az, el = math.radians(135), math.radians(35)
        camera(scene, (cx + d * math.sin(az) * math.cos(el), cy + d * math.cos(az) * math.cos(el), d * math.sin(el)), (cx, cy, 15), ortho=250)
    elif name == 'aerial-morning':
        light(scene, 8.6)
        camera(scene, (cx + 170, cy - 230, 150), (cx, cy + 5, 20), lens=32)
    elif name == 'aerial-sunset':
        light(scene, 17.9, 0.6, 3.5)
        camera(scene, (cx - 190, cy - 210, 120), (cx + 10, cy + 10, 25), lens=32)
    elif name == 'aerial-ne':
        light(scene, 13.0)
        camera(scene, (cx + 220, cy + 230, 160), (cx, cy - 5, 20), lens=32)
    elif name == 'yard':
        light(scene, 15.5)
        camera(scene, (-15, 5, 1.7), (-15, 60, 1.7), lens=14, shift_y=0.12)
    elif name == 'street':
        light(scene, 10.5)
        camera(scene, (20, -46, 1.7), (20, 60, 1.7), lens=22, shift_y=0.3)
    elif name == 'night':
        L.sky(scene, -6, 250, 0.08)
        camera(scene, (cx + 60, cy - 260, 110), (cx, cy + 10, 25), lens=30)
        scene.cycles.samples = max(samples, 160)
    elif name == 'top':
        light(scene, 12.5)
        bnd = m.get('boundary') or [[p[0], -p[1]] for p in pts]
        xs, ys = [p[0] for p in bnd], [-p[1] for p in bnd]
        w, h = max(xs) - min(xs) + 16, max(ys) - min(ys) + 16
        scene.render.resolution_y = round(width * h / w)
        camera(scene, ((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, 300), ((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2 + 0.001, 0), ortho=w)
    L.save_sizes(scene, os.path.join(OUT, 'house-' + name), widths=(width, 1600, 800))


def facades(m, width, samples, only):
    """Each block alone, orthographic, from its four sides (as on the elevation sheet: -y, +x, +y, -x of the block)."""
    for b in m['blocks']:
        pos = b['position'] or {}
        rot = math.radians(pos.get('rotationDeg') or 0)
        for i, (nx, ny) in enumerate(((0, -1), (1, 0), (0, 1), (-1, 0))):
            name = f'facade-{b["code"]}-{i + 1}'
            if only and name not in only:
                continue
            scene = setup(width, 1.0, samples)
            M = house_materials()
            build_block(b, M, scene.collection, rng=random.Random(1))
            L.prism('ground', [(-600, -600), (600, -600), (600, 600), (-600, 600)], -0.2, 0.0, M['paving'], scene.collection)
            main = [to_site(b, p) for p in b['main']]
            # The side's normal on the site (block turned), in Blender coordinates (y up).
            sx = nx * math.cos(rot) - ny * math.sin(rot)
            sy = nx * math.sin(rot) + ny * math.cos(rot)
            dx, dy = sx, -sy
            # Frame the middle of what the camera sees: the outline's extent across the view, not its centroid.
            rx, ry = -dy, dx
            across = [p[0] * rx + p[1] * ry for p in main]
            along = [p[0] * dx + p[1] * dy for p in main]
            mid = (min(across) + max(across)) / 2
            depth = (min(along) + max(along)) / 2
            cx, cy = rx * mid + dx * depth, ry * mid + dy * depth
            ext = max(across) - min(across) + 10
            hgt = b['hTop'] + 6
            size = max(ext, hgt)
            scene.render.resolution_y = round(width * hgt / ext) if ext >= hgt else width
            scene.render.resolution_x = width if ext >= hgt else round(width * ext / hgt)
            elev, az = L.sun_position(LAT, LON, DAY, 11.0)
            L.sky(scene, elev, az, 0.7)
            # A soft frontal sun so every side reads (the elevation is not a time of day).
            sa = math.degrees(math.atan2(dx, dy))
            L.sun(scene, 35, (sa + 25) % 360, energy=3.0, angle_deg=3)
            camera(scene, (cx + dx * 300, cy + dy * 300, hgt / 2 - 2), (cx, cy, hgt / 2 - 2), ortho=size)
            L.save_sizes(scene, os.path.join(OUT, 'house-' + name), widths=(width, 1600, 800))
            print('RENDERED', name, flush=True)


def main():
    a = L.args()
    m = L.load('massing.json')
    width, samples = int(a.get('width', 2400)), int(a.get('samples', 128))
    only = a.get('only', '').split(',') if a.get('only') else None
    os.makedirs(OUT, exist_ok=True)
    for s in SHOTS:
        if only and s not in only:
            continue
        shot(s, m, width, samples)
        print('RENDERED', s, flush=True)
    if not only or any(x.startswith('facade') for x in only):
        facades(m, int(a.get('facade-width', 1600)), samples, [x for x in (only or []) if x.startswith('facade')])


main()
