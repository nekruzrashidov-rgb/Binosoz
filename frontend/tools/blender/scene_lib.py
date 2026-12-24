"""Shared helpers of the Blender scripts: the scene, procedural materials (no downloaded textures), prisms from plan
polygons, boxes for furniture, the render settings and WebP output in three sizes.

Plan coordinates are metres with x to the right and y DOWN the sheet (as in the site's code); Blender has y up, so a plan
point (x, y) is (x, -y) here. North of the site plan is -y on the plan, i.e. +Y in Blender.
"""
import json
import math
import os
import sys

import bmesh
import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))


def args():
    """Arguments after `--`: --name value pairs and flags."""
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    out, i = {}, 0
    while i < len(argv):
        k = argv[i].lstrip('-')
        if i + 1 < len(argv) and not argv[i + 1].startswith('--'):
            out[k] = argv[i + 1]
            i += 2
        else:
            out[k] = True
            i += 1
    return out


def load(name):
    with open(os.path.join(HERE, 'data', name), encoding='utf-8') as f:
        return json.load(f)


def reset():
    # (read_factory_settings would stop a script run with -P in background mode: the data is cleared by hand.)
    for coll in (bpy.data.objects, bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.worlds, bpy.data.images, bpy.data.curves):
        for item in list(coll):
            coll.remove(item)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    return scene


def setup_cycles(scene, samples=96, gpu=True):
    scene.render.engine = 'CYCLES'
    if gpu:
        prefs = bpy.context.preferences.addons['cycles'].preferences
        for kind in ('OPTIX', 'CUDA'):
            try:
                prefs.compute_device_type = kind
                prefs.get_devices()
                if any(d.type == kind for d in prefs.devices):
                    for d in prefs.devices:
                        d.use = d.type == kind
                    scene.cycles.device = 'GPU'
                    break
            except TypeError:
                continue
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.render.film_transparent = False


# ---------- materials ----------
def _mat(name):
    m = bpy.data.materials.get(name)
    if m:
        return m, None
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree


def rgb(hexstr):
    h = hexstr.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c) + (1.0,)


def mat_plain(name, color, rough=0.6, metal=0.0, emit=None, emit_strength=0.0, alpha=1.0, transmission=0.0):
    m, nt = _mat(name)
    if nt is None:
        return m
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = rgb(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if transmission:
        b.inputs['Transmission Weight'].default_value = transmission
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
    if emit:
        b.inputs['Emission Color'].default_value = rgb(emit)
        b.inputs['Emission Strength'].default_value = emit_strength
    return m


def mat_bricks(name, c1, c2, mortar, scale, brick_w, row_h, mortar_size=0.004, rough=0.45, offset=0.5):
    """Parquet, tiles, decking: Blender's Brick Texture in object coordinates (metres)."""
    m, nt = _mat(name)
    if nt is None:
        return m
    nodes, links = nt.nodes, nt.links
    b = nodes['Principled BSDF']
    tc = nodes.new('ShaderNodeTexCoord')
    br = nodes.new('ShaderNodeTexBrick')
    br.offset = offset
    br.inputs['Color1'].default_value = rgb(c1)
    br.inputs['Color2'].default_value = rgb(c2)
    br.inputs['Mortar'].default_value = rgb(mortar)
    br.inputs['Scale'].default_value = scale
    br.inputs['Mortar Size'].default_value = mortar_size
    br.inputs['Brick Width'].default_value = brick_w
    br.inputs['Row Height'].default_value = row_h
    noise = nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 40.0
    mix = nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.blend_type = 'MULTIPLY'
    mix.inputs['Factor'].default_value = 0.12
    links.new(tc.outputs['Object'], br.inputs['Vector'])
    links.new(tc.outputs['Object'], noise.inputs['Vector'])
    links.new(br.outputs['Color'], mix.inputs['A'])
    links.new(noise.outputs['Color'], mix.inputs['B'])
    links.new(mix.outputs['Result'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    return m


def style_palette(style):
    """The finish style of the example (lib/styles.json — the same colours as the 3D tour): modern, classic, dark, light."""
    import json, os
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib', 'styles.json'), encoding='utf-8') as f:
        all_ = json.load(f)
    return all_.get(style) or all_['modern']


def materials(style='modern'):
    """The palette of a finish style (PROMPT_PLANHO_GUNOGUN; «Модерн» — PROMPT_3D_BLENDER_FULL, 2a): floors, walls, oak, fabrics."""
    p = style_palette(style)
    sfx = '' if style == 'modern' else '_' + style
    return {
        'parquet': mat_bricks('parquet' + sfx, p['parquet'][0], p['parquet'][1], p['parquet'][2], 1.0, 0.9, 0.14, 0.002, 0.5),
        'tile': mat_bricks('tile' + sfx, p['tile'][0], p['tile'][1], p['tile'][2], 1.0, 0.6, 0.6, 0.004, 0.3, 0.0),
        'deck': mat_bricks('deck', '#8c6a4a', '#7b5b3d', '#4a3726', 1.0, 1.8, 0.15, 0.006, 0.7),
        'wall': mat_plain('wall', '#2b2b2b', 0.8),
        'wallside': mat_plain('wallside' + sfx, p['wall'], 0.9),
        'glass': mat_plain('glass', '#a9c7d6', 0.05, transmission=0.9),
        'ground': mat_plain('ground', '#f5f3ef', 0.95),
        'white': mat_plain('white', '#f2efe9', 0.5),
        'oak': mat_bricks('oak' + sfx, p['oak'][0], p['oak'][1], p['oak'][1], 1.0, 2.0, 0.08, 0.0, 0.45),
        'fabric': mat_plain('fabric' + sfx, p['fabric'], 0.95),
        'fabric2': mat_plain('fabric2' + sfx, p['fabric2'], 0.95),
        'linen': mat_plain('linen', '#f4f1ec', 0.9),
        'black': mat_plain('black', '#1d1d1d', 0.35, 0.6),
        'stone': mat_plain('stone', '#e8e4dc', 0.25),
        'ceramic': mat_plain('ceramic', '#fbfbfa', 0.15),
        'rug': mat_plain('rug' + sfx, p['rug'], 1.0),
        'green': mat_plain('green', '#5d7d4a', 0.8),
        'steel': mat_plain('steel', '#b8b8b4', 0.3, 0.8),
    }


# ---------- geometry ----------
def bl(p):
    return (p['x'], -p['y'])


def prism(name, pts, z0, z1, mat, collection=None):
    """A vertical prism over a plan polygon (concave is fine)."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vs = [bm.verts.new((x, y, z0)) for x, y in pts]
    face = bm.faces.new(vs)
    bmesh.ops.recalc_face_normals(bm, faces=[face])
    if face.normal.z > 0:
        face.normal_flip()
    if z1 - z0 > 1e-5:
        ext = bmesh.ops.extrude_face_region(bm, geom=[face])
        moved = [v for v in ext['geom'] if isinstance(v, bmesh.types.BMVert)]
        bmesh.ops.translate(bm, vec=(0, 0, z1 - z0), verts=moved)
    else:
        face.normal_flip()
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(mesh)
    bm.free()
    ob = bpy.data.objects.new(name, mesh)
    (collection or bpy.context.scene.collection).objects.link(ob)
    ob.data.materials.append(mat)
    return ob


def box(name, c, w, d, a, z0, h, mat, collection=None, local=(0.0, 0.0)):
    """A box of w × d (along the angle a of the plan, d across), from z0 up h; local — offset in its own frame."""
    ca, sa = math.cos(a), math.sin(a)
    cx = c['x'] + local[0] * ca - local[1] * sa
    cy = c['y'] + local[0] * sa + local[1] * ca
    pts = []
    for lx, ly in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)):
        pts.append((cx + lx * ca - ly * sa, -(cy + lx * sa + ly * ca)))
    return prism(name, pts, z0, z0 + h, mat, collection)


def cylinder(name, x, y, r, z0, h, mat, collection=None, n=24):
    pts = [(x + r * math.cos(2 * math.pi * i / n), -(y + r * math.sin(2 * math.pi * i / n))) for i in range(n)]
    return prism(name, pts, z0, z0 + h, mat, collection)


def bevel_all(collection, width=0.01):
    for ob in collection.objects:
        if ob.type != 'MESH':
            continue
        mod = ob.modifiers.new('bevel', 'BEVEL')
        mod.width = width
        mod.segments = 2
        mod.limit_method = 'ANGLE'


# ---------- light and output ----------
def sky(scene, sun_elev_deg, sun_az_deg, strength=1.0):
    """Nishita sky (procedural) and a sun at the given elevation and azimuth (clockwise from north = +Y)."""
    world = bpy.data.worlds.new('sky')
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes['Background']
    tex = nt.nodes.new('ShaderNodeTexSky')
    tex.sky_type = 'NISHITA'
    tex.sun_elevation = math.radians(max(-5.0, sun_elev_deg))
    tex.sun_rotation = math.radians(90 - sun_az_deg)
    tex.altitude = 800
    # The sky only colours and lights; the shadows come from the sun lamp alone (sun()), placed by sun_position().
    tex.sun_disc = False
    nt.links.new(tex.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = strength
    return tex


def sun(scene, elev_deg, az_deg, energy=4.0, angle_deg=1.5, color='#fff4e5'):
    data = bpy.data.lights.new('sun', 'SUN')
    data.energy = energy
    data.angle = math.radians(angle_deg)
    data.color = rgb(color)[:3]
    ob = bpy.data.objects.new('sun', data)
    scene.collection.objects.link(ob)
    # The light points along its local -Z: tilt it from the zenith, then turn it towards the azimuth.
    ob.rotation_euler = (math.radians(90 - elev_deg), 0, math.radians(180 - az_deg))
    return ob


def flat_world(scene, color='#ffffff', strength=1.0):
    world = bpy.data.worlds.new('flat')
    scene.world = world
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = rgb(color)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = strength


def save_sizes(scene, out_base, widths=(2400, 1600, 800), quality=82):
    """Render once at the largest width and save WebP in every width (scaled down in Blender, no second colour transform)."""
    tmp = out_base + '.tmp.png'
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.filepath = tmp
    bpy.ops.render.render(write_still=True)
    for w in widths:
        im = bpy.data.images.load(tmp)
        w0, h0 = im.size
        if w != w0:
            im.scale(w, max(1, round(h0 * w / w0)))
        im.file_format = 'WEBP'
        im.save(filepath=f'{out_base}-{w}.webp', quality=quality)
        bpy.data.images.remove(im)
    os.remove(tmp)


def sun_position(lat, lon, day_of_year, hour_local, tz=5.0):
    """Approximate solar elevation and azimuth (degrees, azimuth clockwise from north) — NOAA's simple formulas."""
    g = 2 * math.pi / 365 * (day_of_year - 1 + (hour_local - 12) / 24)
    decl = 0.006918 - 0.399912 * math.cos(g) + 0.070257 * math.sin(g) - 0.006758 * math.cos(2 * g) + 0.000907 * math.sin(2 * g) - 0.002697 * math.cos(3 * g) + 0.00148 * math.sin(3 * g)
    eqt = 229.18 * (0.000075 + 0.001868 * math.cos(g) - 0.032077 * math.sin(g) - 0.014615 * math.cos(2 * g) - 0.040849 * math.sin(2 * g))
    tst = hour_local * 60 + eqt + 4 * lon - 60 * tz
    ha = math.radians(tst / 4 - 180)
    la = math.radians(lat)
    cz = math.sin(la) * math.sin(decl) + math.cos(la) * math.cos(decl) * math.cos(ha)
    zen = math.acos(max(-1, min(1, cz)))
    az = math.degrees(math.atan2(math.sin(ha), math.cos(ha) * math.sin(la) - math.tan(decl) * math.cos(la))) + 180
    return 90 - math.degrees(zen), az % 360
