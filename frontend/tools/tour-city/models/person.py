# blender -b --python person.py -- <id>: one MakeHuman person (CC0) → out/people/<id>.glb with the retargeted Quaternius clips (CC0).
import bpy, sys, os, json, math, numpy as np
from mathutils import Matrix, Quaternion, Vector
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.locationservice import LocationService
from bl_ext.user_default.mpfb.services.targetservice import TargetService
HERE=os.path.dirname(os.path.abspath(__file__)); pid=sys.argv[sys.argv.index('--')+1]; CFG=json.load(open(HERE+'/people-cfg.json',encoding='utf-8'))[pid]
DATA=LocationService.get_user_data(); OUT=os.path.join(HERE,'..','out','people'); os.makedirs(OUT,exist_ok=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
m=TargetService.get_default_macro_info_dict(); m.update({k:v for k,v in CFG['macro'].items() if k!='race'}); m['race']=CFG['macro'].get('race',{'asian':.2,'caucasian':.8,'african':0})
body=HumanService.create_human(mask_helpers=True,detailed_helpers=True,extra_vertex_groups=True,feet_on_ground=True,scale=0.1,macro_detail_dict=m)
rig=HumanService.add_builtin_rig(body,'game_engine'); parts=[(body,'skin')]
def clo(kind,name):
    d=os.path.join(DATA,kind,name); f=[x for x in os.listdir(d) if x.endswith('.mhclo')][0]
    return HumanService.add_mhclo_asset(os.path.join(d,f),body,asset_type={'clothes':'Clothes','hair':'Hair','eyes':'Eyes','eyebrows':'Eyebrows'}[kind],subdiv_levels=0,material_type='GAMEENGINE')
for c in CFG['clothes']: parts.append((clo('clothes',c),'shoes' if c.startswith('shoes') else 'cloth' if 'suit' in c else 'small'))
if CFG.get('hair'): parts.append((clo('hair',CFG['hair']),'hair'))
parts.append((clo('eyes','low-poly'),'small2')); parts.append((clo('eyebrows',CFG.get('brows','eyebrow001')),'small3'))
def folder_tex(kind,name):
    d=os.path.join(DATA,kind,name); im=[x for x in os.listdir(d) if x.lower().endswith(('.png','.jpg')) and not any(k in x.lower() for k in('norm','_ao','bump','spec','.thumb','disp'))]
    for x in os.listdir(d):
        if x.endswith('.mhmat'):
            for l in open(os.path.join(d,x),encoding='utf-8',errors='ignore'):
                if l.startswith('diffuseTexture'):
                    p=os.path.normpath(os.path.join(d,l.split(None,1)[1].strip()))
                    if os.path.exists(p): return p
    return os.path.join(d,sorted(im)[0])
tex={'skin':folder_tex('skins',CFG['skin'])}
for c in CFG['clothes']: tex['shoes' if c.startswith('shoes') else 'cloth' if 'suit' in c else 'small']=folder_tex('clothes',c)
if CFG.get('hair'): tex['hair']=folder_tex('hair',CFG['hair'])
ed=os.path.join(DATA,'eyes',CFG.get('eyes','brown')); tex['small2']=folder_tex('eyes',CFG.get('eyes','brown')) if os.path.isdir(ed) else folder_tex('eyes','materials') if os.path.isdir(os.path.join(DATA,'eyes','materials')) else folder_tex('eyes','low-poly')
tex['small3']=folder_tex('eyebrows',CFG.get('brows','eyebrow001'))
print('TEX',tex)
# atlas 1024: cells (x, y, size) from the bottom left
CELL={'cloth':(0,0,512),'skin':(512,0,512),'hair':(0,512,512),'shoes':(512,512,256),'small2':(768,512,128),'small3':(896,512,128),'small':(768,640,256)}
A=np.zeros((1024,1024,4),np.float32); A[...,3]=1
def lin(x): return x
for k,(x,y,s) in CELL.items():
    if k not in tex: continue
    im=bpy.data.images.load(tex[k],check_existing=False); im.scale(s,s); a=np.array(im.pixels[:],np.float32).reshape(s,s,4)
    sh=CFG.get('shirt') if k=='cloth' else None
    if sh: # the MakeHuman sign on the T-shirt is covered with the cloth of its back, the shirt gets its own colour
        v=a[::-1]; px=lambda f:int(round(f*s)); (lx,ly,lw,lh,bx)=sh['logo']; v[px(ly):px(ly)+px(lh),px(lx):px(lx)+px(lw)]=v[px(ly):px(ly)+px(lh),px(bx):px(bx)+px(lw)].copy()
        M=np.zeros((s,s),bool)
        for (x0,y0,x1,y1) in sh['area']: M[px(y0):px(y1),px(x0):px(x1)]=True
        r,g,b3=v[...,0],v[...,1],v[...,2]; org=M&(r>b3*1.25); blue=M&~org; L=v[...,:3]@np.array([.3,.59,.11],np.float32); m0=float(np.median(L[blue]))
        for mk,c in((blue,sh['c']),(org,sh['trim'])): f=np.clip((L/m0 if mk is blue else np.ones_like(L)),.45,1.5); v[...,:3][mk]=np.clip(f[mk][:,None]*np.array(c,np.float32),0,1)
    t=CFG.get('tint',{}).get(k)
    if t:
        g=a[...,:3]@np.array([.3,.59,.11],np.float32); g=g/max(1e-3,float(np.percentile(g[a[...,3]>.5],75) if (a[...,3]>.5).any() else 1)); base=a[...,:3]*(1-t[3])+np.clip(g[...,None]*np.array(t[:3],np.float32),0,1)*t[3]; a[...,:3]=base
    A[y:y+s,x:x+s]=a
img=bpy.data.images.new('atlas',1024,1024,alpha=True); img.pixels=A.ravel(); img.filepath_raw=os.path.join(OUT,pid+'.png'); img.file_format='PNG'; img.save()
mat=bpy.data.materials.new('person'); mat.use_nodes=True; nt=mat.node_tree; n=nt.nodes.new('ShaderNodeTexImage'); n.image=img; b=nt.nodes['Principled BSDF']; nt.links.new(n.outputs['Color'],b.inputs['Base Color']); nt.links.new(n.outputs['Alpha'],b.inputs['Alpha']); b.inputs['Roughness'].default_value=.8; b.inputs['Metallic'].default_value=0
# modifiers (hide the body under clothes), one material, uv into the cell
dg=bpy.context.evaluated_depsgraph_get(); objs=[]
for o,k in parts:
    for md in list(o.modifiers):
        if md.type in('ARMATURE','SUBSURF'): o.modifiers.remove(md)
    bpy.context.view_layer.objects.active=o; o.hide_set(False); o.hide_viewport=False
    if o.data.shape_keys: bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.shape_key_remove(all=True,apply_mix=True)
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    me=o.data; uv=me.uv_layers.active; x,y,s=CELL[k]; co=np.empty(len(uv.data)*2,np.float32); uv.data.foreach_get('uv',co); co=co.reshape(-1,2); co=np.clip(co,0.002,0.998); co[:,0]=(x+co[:,0]*s)/1024; co[:,1]=(y+co[:,1]*s)/1024; uv.data.foreach_set('uv',co.ravel()); uv.name='UVMap'
    for u in list(me.uv_layers):
        if u.name!='UVMap': me.uv_layers.remove(u)
    me.materials.clear(); me.materials.append(mat); me.polygons.foreach_set('material_index',[0]*len(me.polygons)); print('PART',k,o.name,len(me.polygons)); objs.append(o)
if CFG.get('trousers',True): # socks and boot tops stay under the trousers
    import bmesh
    for o,k in parts:
        if k!='shoes': continue
        bm=bmesh.new(); bm.from_mesh(o.data); zz=[(o.matrix_world@v.co).z for v in bm.verts]; top=min(zz)+CFG.get('ankle',.085)*(max((body.matrix_world@v.co).z for v in body.data.vertices)/1.79)
        bmesh.ops.delete(bm,geom=[v for v,z in zip(bm.verts,zz) if z>top],context='VERTS'); bm.to_mesh(o.data); bm.free()
# less detail where it is not seen, then one mesh
def dec(o,r):
    if r<1: md=o.modifiers.new('d','DECIMATE'); md.ratio=r; md.use_collapse_triangulate=True; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='d')
B={'skin':1700,'cloth':2300,'shoes':420,'hair':900,'small':240,'small2':90,'small3':60}
for (o,k) in parts: t=sum(len(p.vertices)-2 for p in o.data.polygons); dec(o,min(1,B[k]/max(1,t)))
names={b.name for b in rig.data.bones}
bpy.ops.object.select_all(action='DESELECT')
for o in objs:
    o.parent=None; o.select_set(True)
    for g in list(o.vertex_groups):
        if g.name not in names: o.vertex_groups.remove(g)
bpy.context.view_layer.objects.active=body; bpy.ops.object.join(); fig=bpy.context.view_layer.objects.active; fig.name='figure'
for a in list(fig.data.color_attributes): fig.data.color_attributes.remove(a)
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True); bpy.context.view_layer.objects.active=rig; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
zs=[v.co.z for v in fig.data.vertices]; print('HEIGHT',max(zs)-min(zs),min(zs)); dz=-min(zs)
for v in fig.data.vertices: v.co.z+=dz
bpy.ops.object.mode_set(mode='EDIT')
for e in rig.data.edit_bones: e.use_connect=False
for e in rig.data.edit_bones: e.head.z+=dz; e.tail.z+=dz
bpy.ops.object.mode_set(mode='OBJECT'); md=fig.modifiers.new('Armature','ARMATURE'); md.object=rig; fig.parent=rig
bpy.context.view_layer.objects.active=fig; bpy.ops.object.select_all(action='DESELECT'); fig.select_set(True); bpy.ops.object.vertex_group_limit_total(limit=4); bpy.ops.object.vertex_group_normalize_all(lock_active=False); bpy.ops.object.shade_smooth()
H=max(zs)-min(zs)
# ---------- retargeting ----------
before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(HERE,'dl/ual/x/Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard.glb')); new=[o for o in bpy.data.objects if o not in before]; src=[o for o in new if o.type=='ARMATURE'][0]
rn=lambda o,bn,pose: (o.matrix_world@(o.pose.bones[bn].matrix if pose else o.data.bones[bn].matrix_local)).to_quaternion()
hd=lambda o,bn,pose: o.matrix_world@(o.pose.bones[bn].head if pose else o.data.bones[bn].head_local)
low={b.name.lower():b.name for b in src.data.bones}; MAP={}
for b in rig.data.bones:
    s=low.get(b.name.lower())
    if s and b.name.lower()!='root': MAP[b.name]=s
print('MAPPED',len(MAP),'UNMAPPED',[b.name for b in rig.data.bones if b.name not in MAP])
CH={'clavicle':'upperarm','upperarm':'lowerarm','lowerarm':'hand','thigh':'calf','calf':'foot'}
ref={}
for t,s in MAP.items():
    q=Quaternion(); k=t.lower().split('_')[0]
    if k in CH:
        c=CH[k]+t[-2:]; ct=[x for x in MAP if x.lower()==c.lower()][0]; a=(hd(rig,ct,0)-hd(rig,t,0)).normalized(); d=(hd(src,MAP[ct],0)-hd(src,s,0)).normalized(); q=a.rotation_difference(d)
    elif k=='hand': # the hand follows the forearm's correction
        la=[x for x in MAP if x.lower()==('lowerarm'+t[-2:]).lower()][0]; q=None; ref[t]=('arm',la); continue
    ref[t]=q
for t,v in list(ref.items()):
    if isinstance(v,tuple):
        a=(hd(rig,t,0)-hd(rig,v[1],0)).normalized(); d=(hd(src,MAP[t],0)-hd(src,MAP[v[1]],0)).normalized(); ref[t]=a.rotation_difference(d)
srest={t:rn(src,s,0) for t,s in MAP.items()}; trest={t:rn(rig,t,0) for t in MAP}
pel=[x for x in MAP if x.lower()=='pelvis'][0]; hip=hd(rig,pel,0).z/hd(src,MAP[pel],0).z
order=[b.name for b in rig.data.bones]
SIDE=1 if hd(rig,[x for x in MAP if x.lower()=='thigh_l'][0],0).x>0 else -1
CLIPS=CFG['clips']; FPS=15; sc=bpy.context.scene; acts=bpy.data.actions; info={}; rig.animation_data_create()
for b in rig.pose.bones: b.rotation_mode='QUATERNION'
fl=[x for x in MAP if x.lower().startswith('foot')]; fingers=lambda n: any(n.lower().startswith(k) for k in('index','middle','ring','pinky','thumb'))
def find(name): return [a for a in acts if a.name==name or a.name.startswith(name+'_') or a.name.split('|')[-1]==name][0]
def apply(world,ploc):
    W={}
    for n in order:
        b=rig.data.bones[n]; R=b.matrix_local.to_quaternion(); P=b.parent; pr=W[P.name] if P else Quaternion(); prr=P.matrix_local.to_quaternion() if P else Quaternion(); local=prr.inverted()@R
        w=world.get(n) or (pr@local); W[n]=w; rig.pose.bones[n].rotation_quaternion=(pr@local).inverted()@w
    b=rig.data.bones[pel]; rig.pose.bones[pel].location=b.matrix_local.to_quaternion().inverted()@(ploc-b.head_local)
def key(a,f,last):
    for n in order:
        if fingers(n) and f>0: continue
        pb=rig.pose.bones[n]; q=pb.rotation_quaternion.copy()
        if n in last and last[n].dot(q)<0: q.negate()
        last[n]=q; pb.rotation_quaternion=q; pb.keyframe_insert('rotation_quaternion',frame=f)
    rig.pose.bones[pel].keyframe_insert('location',frame=f)
def sample(act,f):
    src.animation_data.action=act
    if act.slots: src.animation_data.action_slot=act.slots[0]
    sc.frame_set(int(f),subframe=f-int(f)); w={}
    for t,s in MAP.items(): w[t]=rn(src,s,1)@srest[t].inverted()@ref[t]@trest[t]
    if 'Idle' in act.name and 'Sitting' not in act.name: # the game's stance is too wide for a passer-by
        for t in MAP:
            l=t.lower()
            if l[:-2] in('thigh','calf','foot','ball'): w[t]=Quaternion(Vector((0,1,0)),math.radians((1 if l.endswith('_l') else -1)*9*SIDE))@w[t]
    p=hd(src,MAP[pel],1); p0=hd(src,MAP[pel],0); return w,hd(rig,pel,0)+Vector(((p.x-p0.x)*hip,(p.y-p0.y)*hip,(p.z-p0.z)*hip))
src.animation_data_create(); sfps=sc.render.fps/sc.render.fps_base; sc.render.fps=FPS; sc.render.fps_base=1
for t in src.animation_data.nla_tracks: t.mute=True
for name in CLIPS:
    if name=='Kick': continue
    a=find('Walk_Loop' if name=='Pram' else name); f0,f1=a.frame_range; n=max(2,round((f1-f0)/sfps*FPS)); d=bpy.data.actions.new('T_'+name); rig.animation_data.action=d; last={}; feet=[]
    for i in range(n+1):
        w,p=sample(a,f0+(f1-f0)*i/n)
        if name=='Pram': # both hands on the handle of a pram: the arms held forward over the walk
            for b2 in MAP:
                l=b2.lower(); sd=l[-2:]
                if l[:-2] in('upperarm','lowerarm','hand'):
                    up=l[:-2]=='upperarm'; nx=[x for x in MAP if x.lower()==({'upperarm':'lowerarm','lowerarm':'hand','hand':'middle_01'}[l[:-2]]+sd)][0]
                    d0=(hd(rig,nx,0)-hd(rig,b2,0)).normalized(); s2=SIDE if sd=='_l' else -SIDE; want=Vector((s2*(.16 if up else -.06),-.42 if up else -.93,-.88 if up else (-.12 if l[:-2]=='lowerarm' else -.3))).normalized(); w[b2]=d0.rotation_difference(want)@trest[b2]
        apply(w,p); key(d,i,last); bpy.context.view_layer.update(); feet.append([hd(rig,x,1).copy() for x in fl])
    dur=(f1-f0)/sfps; v=[] # the clip's own speed: how fast the lowest foot slides back
    for i in range(n):
        for s in range(2):
            lo=min(q[s].z for q in feet); hi=max(q[s].z for q in feet)
            if hi-lo>.03 and feet[i][s].z<lo+.18*(hi-lo) and feet[i+1][s].z<lo+.18*(hi-lo): v.append(abs(feet[i+1][s].y-feet[i][s].y)*n/dur)
    info[name]={'dur':round(dur,3),'speed':round(float(np.median(v)),3) if v else 0,'fz':round(feet[0][0].z,3),'pel':round(float(p.z),3)}
    t=rig.animation_data.nla_tracks.new(); t.name=name; t.strips.new(name,0,d); rig.animation_data.action=None
if 'Kick' in CLIPS: # our own: a swing of the right leg over the standing pose
    a=find('Idle_Loop'); w0,p0=sample(a,a.frame_range[0]); d=bpy.data.actions.new('T_Kick'); rig.animation_data.action=d; last={}; X=Vector((1,0,0))
    K=[(0,0,0,0),(3,32,-62,6),(5,20,-75,4),(7,-48,-12,-8),(9,-62,-6,-12),(12,-25,-18,-5),(16,0,0,0)] # frame, thigh, knee, trunk (degrees; + back)
    nm=lambda s:[x for x in MAP if x.lower()==s][0]
    for f,th,kn,tr in K:
        w=dict(w0); rot=lambda g:Quaternion(X,math.radians(g))
        for bn in MAP:
            l=bn.lower()
            if l=='thigh_r': w[bn]=rot(th)@w0[bn]
            elif l in('calf_r','foot_r','ball_r'): w[bn]=rot(th-kn)@w0[bn]
            elif l.startswith(('spine','neck','head','clav','upper','lower','hand')): w[bn]=rot(tr)@w0[bn]
            if l in('upperarm_l','lowerarm_l','hand_l'): w[bn]=rot(tr+th*.5)@w0[bn]
            if l in('upperarm_r','lowerarm_r','hand_r'): w[bn]=rot(tr-th*.4)@w0[bn]
        apply(w,p0); key(d,f,last)
    t=rig.animation_data.nla_tracks.new(); t.name='Kick'; t.strips.new('Kick',0,d); rig.animation_data.action=None
for o in new: bpy.data.objects.remove(o)
for b in rig.pose.bones: b.matrix_basis=Matrix()
rig.name=pid; json.dump({'id':pid,'height':round(H,3),'clips':info,'tris':sum(len(p.vertices)-2 for p in fig.data.polygons)},open(os.path.join(OUT,pid+'.json'),'w')); print('INFO',H,json.dumps(info))
bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True); fig.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,pid+'.glb'),use_selection=True,export_animation_mode='NLA_TRACKS',export_force_sampling=False,export_optimize_animation_size=True,export_yup=True,export_skins=True,export_morph=False,export_image_format='AUTO',export_def_bones=False,export_attributes=False)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,pid+'.blend'))
