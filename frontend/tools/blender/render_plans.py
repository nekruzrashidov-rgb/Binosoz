"""Colour plans of the apartments (Cycles, from above, no ceiling): parquet in the rooms, tiles in the bathrooms and the
kitchen, decking on the terrace, furniture from the same list as the drawing (an example), walls cut at 1.4 m as in a plan,
soft shadows. The plan is turned as on its drawing (the facade at the bottom).

    blender -b -P frontend/tools/blender/render_plans.py -- [--only <key>] [--samples 96] [--width 2400]

Writes frontend/img/plans/<key>-2400.webp, -1600.webp, -800.webp (the key is the plan's hash: equal plans, one render).
"""
import math
import os
import sys

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import scene_lib as L  # noqa: E402

CUT = 1.4          # the plan's cut height (m)
SILL = 0.9         # window sill (m)
THICK = {'outer': 0.4, 'party': 0.2, 'inner': 0.12}
WET = {'bath', 'bath2', 'wc', 'kitchen', 'storage'}


def seg_dist(p, a, b):
    ax, ay, bx, by = a['x'], a['y'], b['x'], b['y']
    dx, dy = bx - ax, by - ay
    l2 = dx * dx + dy * dy
    t = 0 if l2 < 1e-12 else max(0, min(1, ((p['x'] - ax) * dx + (p['y'] - ay) * dy) / l2))
    return math.hypot(p['x'] - ax - dx * t, p['y'] - ay - dy * t)


def wall_pieces(plan, w):
    """The wall cut into pieces along it: [(t0, t1, 'wall' | 'window')]."""
    a, b = w['a'], w['b']
    L_ = math.hypot(b['x'] - a['x'], b['y'] - a['y'])
    ux, uy = (b['x'] - a['x']) / L_, (b['y'] - a['y']) / L_
    cuts = []
    for win in plan['windows']:
        if seg_dist(win['a'], a, b) < 0.01 and seg_dist(win['b'], a, b) < 0.01:
            t0 = (win['a']['x'] - a['x']) * ux + (win['a']['y'] - a['y']) * uy
            t1 = (win['b']['x'] - a['x']) * ux + (win['b']['y'] - a['y']) * uy
            cuts.append((min(t0, t1), max(t0, t1), 'door' if win['door'] else 'window'))
    cuts.sort()
    out, t = [], 0.0
    for c0, c1, kind in cuts:
        if c0 > t + 1e-3:
            out.append((t, c0, 'wall'))
        out.append((c0, c1, kind))
        t = c1
    if t < L_ - 1e-3:
        out.append((t, L_, 'wall'))
    return out, L_, ux, uy


def build(plan, M, col):
    # The ground and the floors.
    W, H = plan['size']['w'], plan['size']['h']
    L.prism('ground', [(-50, 50), (50 + W, 50), (50 + W, -50 - H), (-50, -50 - H)], -0.06, -0.05, M['ground'], col)
    for r in plan['rooms']:
        mat = M['tile'] if r['key'] in WET else M['parquet']
        L.prism('floor_' + r['key'], [L.bl(p) for p in r['poly']], -0.03, 0.0, mat, col)
    if plan.get('balcony'):
        L.prism('balcony', [L.bl(p) for p in plan['balcony']['poly']], -0.05, -0.02, M['deck'], col)

    # Walls: full to the cut height, at a window only the sill and the glass.
    def junction(p, me):
        return any(o is not me and seg_dist(p, o['a'], o['b']) < 0.01 for o in plan['walls'])

    for i, w in enumerate(plan['walls']):
        T = THICK[w['kind']]
        pieces, L_, ux, uy = wall_pieces(plan, w)
        ea = T / 2 if junction(w['a'], w) else 0
        eb = T / 2 if junction(w['b'], w) else 0
        for j, (t0, t1, kind) in enumerate(pieces):
            s0 = t0 - (ea if j == 0 else 0)
            s1 = t1 + (eb if j == len(pieces) - 1 else 0)
            c = {'x': w['a']['x'] + ux * (s0 + s1) / 2, 'y': w['a']['y'] + uy * (s0 + s1) / 2}
            ang = math.atan2(uy, ux)
            if kind == 'wall':
                L.box(f'wall{i}_{j}', c, s1 - s0, T, ang, 0, CUT, M['wallside'], col)
                L.box(f'cap{i}_{j}', c, s1 - s0, T, ang, CUT, 0.01, M['wall'], col)
            else:
                if kind == 'window':
                    L.box(f'sill{i}_{j}', c, s1 - s0, T, ang, 0, SILL, M['wallside'], col)
                    L.box(f'sillcap{i}_{j}', c, s1 - s0, T, ang, SILL, 0.01, M['white'], col)
                L.box(f'glass{i}_{j}', c, s1 - s0, 0.03, ang, 0 if kind == 'door' else SILL, CUT - (0 if kind == 'door' else SILL), M['glass'], col)

    # Door leaves, open at a right angle into the room they swing to.
    for k, d in enumerate(plan['doors']):
        if d['open']:
            continue
        a, b = d['a'], d['b']
        wdt = math.hypot(b['x'] - a['x'], b['y'] - a['y'])
        room = plan['rooms'][d['into']]
        ux, uy = (b['x'] - a['x']) / wdt, (b['y'] - a['y']) / wdt
        nx, ny = -uy, ux
        mx, my = (a['x'] + b['x']) / 2 + nx * 0.05, (a['y'] + b['y']) / 2 + ny * 0.05
        if not inside(room['poly'], mx, my):
            nx, ny = -nx, -ny
        c = {'x': a['x'] + nx * wdt / 2 + ux * 0.03, 'y': a['y'] + ny * wdt / 2 + uy * 0.03}
        L.box(f'leaf{k}', c, wdt, 0.04, math.atan2(ny, nx), 0, CUT - 0.05, M['white'], col)

    # Ventilation ducts and risers: closed boxes of the wall's height.
    for k, q in enumerate(plan.get('shafts') or []):
        L.prism(f'shaft{k}', [L.bl(p) for p in q['poly']], 0.0, CUT, M['wallside'], col)
        L.prism(f'shaftcap{k}', [L.bl(p) for p in q['poly']], CUT, CUT + 0.01, M['wall'], col)

    for k, it in enumerate(plan['furniture']):
        furniture(it, k, M, col)


def inside(poly, x, y):
    c, j = False, len(poly) - 1
    for i in range(len(poly)):
        a, b = poly[i], poly[j]
        if (a['y'] > y) != (b['y'] > y) and x < (b['x'] - a['x']) * (y - a['y']) / (b['y'] - a['y']) + a['x']:
            c = not c
        j = i
    return c


def furniture(it, k, M, col):
    """3D furniture from the drawing's list: local frame x along the wall, y into the room, the back at y = -d/2."""
    c, w, d, a, t = it['c'], it['w'], it['d'], it['a'], it['type']
    n = f'{t}{k}'

    def B(lx, ly, ww, dd, z0, h, mat, suffix=''):
        return L.box(n + suffix, c, ww, dd, a, z0, h, mat, col, local=(lx, ly))

    if t == 'bed':
        B(0, 0, w, d, 0, 0.32, M['oak'])
        B(0, 0.05, w - 0.06, d - 0.12, 0.32, 0.2, M['linen'], 'm')
        B(0, -d / 2 + 0.04, w + 0.06, 0.08, 0, 1.05, M['fabric2'], 'h')
        pw = (w - 0.3) / 2 if w >= 1.3 else w - 0.3
        for i in range(2 if w >= 1.3 else 1):
            B(-w / 2 + 0.1 + pw / 2 + i * (pw + 0.1), -d / 2 + 0.28, pw, 0.34, 0.52, 0.14, M['linen'], f'p{i}')
        B(0, d / 2 - 0.45, w - 0.02, 0.7, 0.52, 0.04, M['fabric'], 'b')
    elif t == 'nightstand':
        B(0, 0, w, d, 0, 0.5, M['oak'])
        L.cylinder(n + 'l', c['x'], c['y'], 0.09, 0.5, 0.28, M['linen'], col)
    elif t in ('wardrobe', 'shelves'):
        B(0, 0, w, d, 0, CUT - 0.02, M['oak'] if t == 'wardrobe' else M['white'])
    elif t == 'sofa':
        B(0, 0, w, d, 0, 0.42, M['fabric'])
        B(0, -d / 2 + 0.11, w, 0.22, 0.42, 0.4, M['fabric'], 'b')
        for s in (-1, 1):
            B(s * (w / 2 - 0.1), 0.02, 0.2, d - 0.04, 0.42, 0.2, M['fabric'], f'a{s}')
        for i in range(3):
            B(-w / 2 + 0.2 + (w - 0.4) * (i + 0.5) / 3, 0.1, (w - 0.4) / 3 - 0.02, d - 0.3, 0.42, 0.08, M['fabric'], f'c{i}')
    elif t == 'chaise':
        B(0, 0, w, d, 0, 0.42, M['fabric'])
        B(0, -d / 2 + 0.1, w, 0.2, 0.42, 0.3, M['fabric'], 'b')
    elif t == 'desk':
        B(0, 0, w, d, 0.72, 0.04, M['oak'])
        B(0, 0, w - 0.1, d - 0.1, 0, 0.72, M['black'], 'l')
        B(0, d / 2 + 0.3, 0.45, 0.45, 0, 0.47, M['fabric2'], 'ch')
    elif t == 'coffee':
        B(0, 0, w, d, 0, 0.4, M['oak'])
    elif t == 'rug':
        B(0, 0, w, d, 0, 0.012, M['rug'])
    elif t == 'tv':
        B(0, 0, w, d, 0, 0.45, M['oak'])
        B(0, -d / 2 + 0.05, w * 0.9, 0.04, 0.45, 0.6, M['black'], 's')
    elif t == 'kitchen':
        B(0, 0, w, d, 0, 0.86, M['white'])
        B(0, 0.01, w + 0.01, d + 0.02, 0.86, 0.04, M['stone'], 't')
        for j, p in enumerate(it.get('parts') or []):
            x = -w / 2 + p['s'] + p['l'] / 2
            if p['kind'] == 'fridge':
                B(x, 0, p['l'], d, 0, CUT - 0.02, M['steel'], f'f{j}')
            elif p['kind'] == 'sink':
                B(x, 0.02, p['l'] - 0.14, d - 0.22, 0.86, 0.045, M['steel'], f's{j}')
            elif p['kind'] == 'hob':
                B(x, 0.02, p['l'] - 0.04, d - 0.1, 0.9, 0.006, M['black'], f'h{j}')
    elif t == 'dining':
        B(0, 0, w, d, 0.72, 0.04, M['oak'])
        B(0, 0, w - 0.2, d - 0.2, 0, 0.72, M['black'], 'l')
        per = 2 if w >= 1.1 else 1
        for sy in (-1, 1):
            for i in range(per):
                lx = ((1 if i else -1) * w / 4) if per == 2 else 0
                B(lx, sy * (d / 2 + 0.18), 0.42, 0.42, 0, 0.45, M['fabric2'], f'ch{sy}{i}')
                B(lx, sy * (d / 2 + 0.37), 0.42, 0.04, 0.45, 0.4, M['fabric2'], f'cb{sy}{i}')
    elif t == 'tub':
        B(0, 0, w, d, 0, 0.55, M['ceramic'])
        B(0, 0, w - 0.14, d - 0.14, 0.4, 0.152, M['linen'], 'i')
    elif t == 'shower':
        B(0, 0, w, d, 0, 0.05, M['ceramic'])
        B(0, d / 2 - 0.01, w, 0.02, 0.05, CUT - 0.1, M['glass'], 'g')
    elif t == 'toilet':
        B(0, -d / 2 + 0.09, w - 0.04, 0.18, 0, 0.8, M['ceramic'], 't')
        B(0, 0.09, w - 0.06, d - 0.2, 0, 0.42, M['ceramic'])
    elif t == 'sink':
        B(0, 0, w, d, 0.4, 0.45, M['oak'])
        B(0, 0.02, w - 0.14, d - 0.14, 0.85, 0.04, M['ceramic'], 'b')
    elif t == 'washer':
        B(0, 0, w, d, 0, 0.85, M['ceramic'])
    elif t == 'bench':
        B(0, 0, w, d, 0, 0.45, M['oak'])
    else:
        B(0, 0, w, d, 0, 0.5, M['white'])


def render(plan, width, samples):
    scene = L.reset()
    L.setup_cycles(scene, samples)
    M = L.materials((plan.get('look') or {}).get('style', 'modern'))
    col = scene.collection
    build(plan, M, col)
    W, H = plan['size']['w'], plan['size']['h']
    margin = 0.8
    cam_data = bpy.data.cameras.new('cam')
    cam_data.type = 'ORTHO'
    cam_data.ortho_scale = max(W, H) + 2 * margin
    cam = bpy.data.objects.new('cam', cam_data)
    scene.collection.objects.link(cam)
    cam.location = (W / 2, -H / 2, 30)
    scene.camera = cam
    scene.render.resolution_x = width if W >= H else round(width * (W + 2 * margin) / (H + 2 * margin))
    scene.render.resolution_y = round(scene.render.resolution_x * (H + 2 * margin) / (W + 2 * margin))
    if W < H:
        scene.render.resolution_y = width
        scene.render.resolution_x = round(width * (W + 2 * margin) / (H + 2 * margin))
    # A sun from the south-east of the sheet for soft shadows, and a white sky light.
    L.flat_world(scene, '#ffffff', 0.85)
    L.sun(scene, 62, 150, energy=2.6, angle_deg=9)
    out = os.path.join(L.ROOT, 'frontend', 'img', 'plans', plan['key'])
    L.save_sizes(scene, out, widths=(width, 1600, 800))


def main():
    a = L.args()
    data = L.load('plans.json')
    width, samples = int(a.get('width', 2400)), int(a.get('samples', 96))
    only = a.get('only')
    for plan in data['plans']:
        if only and plan['key'] not in only.split(','):
            continue
        render(plan, width, samples)
        print('RENDERED', plan['key'], flush=True)


main()
