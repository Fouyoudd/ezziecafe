import bpy,math,random
import numpy as np
from mathutils import Vector as V, Matrix, Euler, noise
import warnings;warnings.filterwarnings('ignore')
R=random.Random(4);U=R.uniform;pi=math.pi
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def hexc(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
MATS={}
def mat(name,c='#888888',rough=.6,metal=0,var=None,vs=3,bump=0,bs=40,stretch=(1,1,1),wave=0,trans=0,emit=0,sss=0,coat=0,ior=1.45,det=6,rvar=0,coord='Object',tl=0):
    """principled + procedural colour variation + bump"""
    if name in MATS:return MATS[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;b=N['Principled BSDF']
    b.inputs['Base Color'].default_value=hexc(c);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Transmission Weight'].default_value=trans;b.inputs['IOR'].default_value=ior
    b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    if sss:b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.3,.2,.1);b.inputs['Subsurface Scale'].default_value=.3
    if emit:b.inputs['Emission Color'].default_value=hexc(c);b.inputs['Emission Strength'].default_value=emit
    if var or bump or rvar:
        tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;L.new(tc.outputs[coord],mp.inputs[0])
        if var or rvar:
            n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=vs;n.inputs['Detail'].default_value=det;n.inputs['Roughness'].default_value=.65;L.new(mp.outputs[0],n.inputs['Vector'])
            if var:
                r=N.new('ShaderNodeValToRGB');cs=[c]+(var if isinstance(var,list) else [var]);e=r.color_ramp.elements
                e[0].position=.3;e[0].color=hexc(cs[0]);e[1].position=.7;e[1].color=hexc(cs[-1])
                for i,x in enumerate(cs[1:-1]):q=e.new(.3+.4*(i+1)/(len(cs)-1));q.color=hexc(x)
                L.new(n.outputs[0],r.inputs[0]);L.new(r.outputs[0],b.inputs['Base Color'])
            if rvar:
                mr=N.new('ShaderNodeMapRange');mr.inputs[3].default_value=max(0,rough-rvar);mr.inputs[4].default_value=min(1,rough+rvar);L.new(n.outputs[0],mr.inputs[0]);L.new(mr.outputs[0],b.inputs['Roughness'])
        if bump:
            n2=N.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=bs;n2.inputs['Detail'].default_value=8;L.new(mp.outputs[0],n2.inputs['Vector'])
            bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.02;L.new(n2.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
    if tl:
        tr=N.new('ShaderNodeBsdfTranslucent');mx=N.new('ShaderNodeMixShader');mx.inputs[0].default_value=tl;src=b.inputs['Base Color']
        if src.links:L.new(src.links[0].from_socket,tr.inputs[0])
        else:tr.inputs[0].default_value=hexc(c)
        L.new(b.outputs[0],mx.inputs[1]);L.new(tr.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],N['Material Output'].inputs[0])
    MATS[name]=m;return m
COL=[None]
def add(o,m=None,loc=None,rot=None,parent=None):
    (COL[0] or bpy.context.scene.collection).objects.link(o)
    if m is not None and hasattr(o.data,'materials'):
        o.data.materials.clear() if not isinstance(m,list) else None
        for x in (m if isinstance(m,list) else [m]):o.data.materials.append(x)
    if loc is not None:o.location=loc
    if rot is not None:o.rotation_euler=rot
    if parent:o.parent=parent
    return o
def mesh(vs,fs,m=None,smooth=False,name='m',**k):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(v) for v in vs],[],fs);me.update()
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return add(bpy.data.objects.new(name,me),m,**k)
def dup(o,loc,rot=(0,0,0),s=1,parent=None):
    n=bpy.data.objects.new(o.name,o.data);n.location=loc;n.rotation_euler=rot;n.scale=(s,)*3 if not hasattr(s,'__len__') else s
    (COL[0] or bpy.context.scene.collection).objects.link(n);n.parent=parent;return n
def bev(o,w=.01,seg=3):
    d=o.modifiers.new('b','BEVEL');d.width=w;d.segments=seg;d.limit_method='ANGLE';d.harden_normals=False
    o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));return o
def box(w,d,h,m,loc=(0,0,0),rot=(0,0,0),b=.006,**k):
    x,y,z=w/2,d/2,h/2;vs=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    o=mesh(vs,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,loc=loc,rot=rot,**k)
    return bev(o,min(b,min(w,d,h)*.45)) if b else o
def lathe(p,m,n=64,**k):
    vs=[];fs=[];L=len(p)
    for i in range(n):
        a=2*pi*i/n
        for r,z in p:vs.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(n):
        j=(i+1)%n
        for q in range(L-1):fs.append((i*L+q,j*L+q,j*L+q+1,i*L+q+1))
    o=mesh(vs,fs,m,True,**k);w=o.modifiers.new('w','WELD');w.merge_threshold=1e-5;return o
def smoothp(p,k=6):
    """round a profile by Chaikin"""
    for _ in range(k and 3):
        q=[p[0]]
        for a,b in zip(p,p[1:]):q+=[(a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75)]
        p=q+[p[-1]]
    return p
def cyl(r,h,m,loc=(0,0,0),rot=(0,0,0),r2=None,n=32,b=.004,**k):
    r2=r if r2 is None else r2;o=lathe([(0,-h/2),(r-b,-h/2),(r,-h/2+b),(r2,h/2-b),(r2-b,h/2),(0,h/2)],m,n,loc=loc,rot=rot,**k);return o
def tube(pts,r,m,cyc=False,smooth=True,res=3,**k):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=res
    s=c.splines.new('NURBS' if smooth else 'POLY');s.points.add(len(pts)-1)
    for q,p in zip(s.points,pts):q.co=(*p,1)
    if smooth:s.order_u=3;s.use_endpoint_u=True;s.resolution_u=6
    s.use_cyclic_u=cyc;return add(bpy.data.objects.new('t',c),m,**k)
def ico(r,m,sub=3,amp=0,f=2,seed=0,sc=(1,1,1),**k):
    import bmesh
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1)
    for v in bm.verts:
        d=1+(noise.fractal(v.co*f+V((seed*7.3,seed*3.1,0)),1,2,4) if amp else 0)*amp;v.co=V((v.co.x*sc[0],v.co.y*sc[1],v.co.z*sc[2]))*r*d
    me=bpy.data.meshes.new('i');bm.to_mesh(me);bm.free();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));return add(bpy.data.objects.new('i',me),m,**k)
def text(s,size,m,loc,rot=(pi/2,0,0),font=None,ex=.006,align='CENTER',sp=1):
    c=bpy.data.curves.new('x','FONT');c.body=s;c.size=size;c.extrude=ex;c.align_x=align;c.align_y='CENTER';c.space_character=sp
    if font:c.font=bpy.data.fonts.load(font,check_existing=True)
    return add(bpy.data.objects.new('x',c),m,loc,rot)
def cyc(w,h,spp,transp=False,thr=.04):
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=thr
    c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=10;c.diffuse_bounces=3;c.glossy_bounces=4;c.transmission_bounces=10;c.transparent_max_bounces=12;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=6
    r=s.render;r.resolution_x=w;r.resolution_y=h;r.resolution_percentage=100;r.film_transparent=transp;r.use_persistent_data=True;r.image_settings.file_format='PNG'
    if transp:r.image_settings.color_mode='RGBA';c.film_transparent_glass=True
    s.view_settings.view_transform='AgX';return s
def camera(loc,look,lens=35):
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);bpy.context.scene.collection.objects.link(o);bpy.context.scene.camera=o;aim(o,loc,look);return o
def aim(o,loc,look):
    o.location=loc;o.rotation_euler=(V(look)-V(loc)).to_track_quat('-Z','Y').to_euler()
def shot(path):
    bpy.context.scene.render.filepath=path;bpy.ops.render.render(write_still=True)
