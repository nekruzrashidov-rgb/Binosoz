# blender -b --python bus.py: our own city bus (12 m, no make, no signs) → out/src/bus.glb; parts are named as cars.mjs expects.
import bpy,math,os
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; L,W,H=11.6,2.5,2.95; G=.32
M={}
def mat(n,c):
    m=bpy.data.materials.new(n); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*c,1); M[n]=m
for n,c in dict(paint=(1,1,1),lower=(.82,.82,.82),glass=(.02,.03,.035),black=(.02,.02,.022),trim=(.16,.17,.18),lightgrey=(.55,.56,.57),front=(.9,.9,.86),rear=(.5,.02,.02),amber=(.8,.35,.05),rubber=(.02,.02,.02),hub=(.45,.46,.47)).items(): mat(n,c)
def box(m,x,y,z,sx,sy,sz,bev=0,seg=2,name='body'): # x — along (front −y in Blender = +z in glTF)
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z)); o=bpy.context.object; o.scale=(sx,sy,sz); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(M[m]); o.name=name
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='NONE'; bpy.ops.object.modifier_apply(modifier='b')
    return o
def cyl(m,x,y,z,r,d,name,seg=28): bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,vertices=seg,location=(x,y,z),rotation=(0,math.pi/2,0)); o=bpy.context.object; o.data.materials.append(M[m]); o.name=name; return o
S=W/2; F=-L/2; B=L/2; zc=G+H/2
box('paint',0,0,zc,W,L,H,.16,4)
box('black',0,0,G+.06,W-.1,L-.2,.2)
# the belt of glass, the windscreen and the rear window
for s in(-1,1):
    box('glass',s*(S+.004),.25,2.12,.03,L-1.5,1.02,.012,2)
    for i in range(1,7): box('black',s*(S+.012),-L/2+1.0+i*1.5,2.12,.03,.07,1.04)
    box('trim',s*(S+.006),0,1.02,.03,L-.7,.05)
box('glass',0,F-.004,1.93,W-.3,.04,1.45,.05,3); box('black',0,F-.012,2.93,W-.36,.04,.4,.03,2); box('amber',0,F-.03,2.93,1.5,.03,.22)
box('glass',0,B+.004,2.2,W-.6,.04,.85,.05,3); box('lower',0,B+.01,1.15,1.7,.03,.8,.02,2)
# doors on the right side (x<0 when the bus looks to −y): front and middle
for y in(F+1.05,.35):
    box('black',-S-.012,y,1.52,.05,1.3,2.3,.03,2)
    for d in(-.32,.32): box('glass',-S-.026,y+d,1.62,.05,.54,1.9,.04,2)
# lights, bumpers, mirrors, wipers, the roof unit
for s in(-1,1):
    box('front',s*.92,F-.012,.86,.42,.05,.2,.05,3); box('amber',s*1.16,F+.02,.86,.1,.08,.18,.02,2); box('rear',s*1.06,B+.012,1.35,.16,.05,.62,.04,2); box('front',s*1.06,B+.014,.92,.16,.05,.14,.03,2)
    box('trim',s*(S+.2),F+.06,2.55,.36,.05,.05); box('black',s*(S+.34),F+.02,2.3,.1,.16,.46,.04,2); box('black',s*.45,F-.04,1.42,.75,.03,.03)
box('trim',0,F-.03,.5,W-.16,.16,.3,.06,3); box('trim',0,B+.03,.5,W-.16,.14,.3,.06,3); box('lower',0,1.4,G+H+.1,1.7,3.2,.24,.08,3); box('lower',0,-2.6,G+H+.05,1.3,1.2,.14,.05,2)
# wheels: pivots in the middle of the wheel
for a,y in(('F',F+2.55),('R',B-3.1)):
    for s,n in((-1,'R'),(1,'L')):
        cyl('black',s*(S-.16),y,.56,.6,.36,'arch'); nm=f'{a}{n}_wheel'
        parts=[cyl('rubber',s*(S-.15),y,.48,.48,.3,nm),cyl('hub',s*(S-.015),y,.48,.29,.07,nm),cyl('black',s*(S+.015),y,.48,.12,.05,nm,14)]
        for k in range(8): t=k*math.pi/4; parts.append(cyl('black',s*(S+.022),y+math.cos(t)*.21,.48+math.sin(t)*.21,.025,.03,nm,6))
        bpy.ops.object.select_all(action='DESELECT'); [p.select_set(True) for p in parts]; bpy.context.view_layer.objects.active=parts[0]; bpy.ops.object.join(); parts[0].name=nm
os.makedirs('../out/src',exist_ok=True); bpy.ops.export_scene.gltf(filepath=os.path.abspath('../out/src/bus.glb'),export_yup=True,export_animations=False)
