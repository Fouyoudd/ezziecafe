"""The opening: the café in separate see-through pieces, all from one camera and one light, so they stack into one picture.
usage: python pop.py d|p [scale] [samples] [piece ...]   -> out/pop_<d|p>_<piece>.png  (piece 'all' = one whole picture for checking)"""
import sys,os,re,time;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
A=sys.argv[1:];which=A[0];port=which=='p';scale=float(A[1]) if len(A)>1 else 1;spp=int(A[2]) if len(A)>2 else 32;PIECES=['back','walls','roof','palm','umb','yard']
# cafe.py is written in sections: remember which section made each object
G={'ground':'back','walls':'walls','deck':'walls','slatted':'walls','counter':'walls','lower':'roof','string':'roof','lettering':'walls','umbrella':'umb','camp':'yard','cross-back':'walls','planting':'yard','light':'back','the':'walls'}
src=open(HERE+'/cafe.py').read();body,rest=src.split('\n    s=bpy.context.scene;wdr=',1)
body=re.sub(r'\n    # -{6,} (\S+)[^\n]*',lambda m:f"\n    MARK('{G[m[1]]}')",body)
for a,b in (('# gate post','back'),('# lawn bed','back'),('# palms','palm'),('# background trees','back')):assert a in body,a;body=body.replace('    '+a,f"    MARK('{b}')\n    {a}",1)
import bpy
cur=['back'];TAG={}
def MARK(n):
    for o in bpy.data.objects:
        if o.name not in TAG:TAG[o.name]=cur[0]
    cur[0]=n
ns={'__file__':HERE+'/cafe.py','__name__':'cafe','MARK':MARK};exec(compile(body+'\n    MARK("back")\n    s=bpy.context.scene;wdr='+rest,'cafe.py','exec'),ns);globals().update({k:v for k,v in ns.items() if not k.startswith('__')})
L=scene();MARK('back');W,H=(900,1600) if port else (1920,1080);s=cyc(int(W*scale),int(H*scale),spp,True,.04);s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('T','4'))
c=camera((0,-14,2),(0,0,2),35)
if port:aim(c,(.1,-15.2,1.75),(.25,0,2.55));c.data.lens=36;c.data.sensor_fit='VERTICAL';c.data.sensor_height=36
else:aim(c,(0,-14.6,1.7),(0,0,2.45));c.data.lens=35
look(L,0);L['bg'].inputs[1].default_value=.3;L['sun'].energy=7.5;s.view_settings.exposure=.62;s.view_settings.look='AgX - Medium High Contrast'   # a bright sunny day
bpy.context.view_layer.update()
for o in s.objects:   # things standing right against the wall belong to the building
    if TAG.get(o.name)!='yard' or o.parent or o.type not in('MESH','CURVE'):continue
    q=[o.matrix_world@V(k) for k in o.bound_box];x=sum(k.x for k in q)/8;y=sum(k.y for k in q)/8
    lf=o.name.startswith('lf') or o.type=='CURVE' and o.data.bevel_depth<.0085   # leaves and stems of the pots by the counter and the door
    if y>-1.4 or lf and (1.2<x<3 and y>-2.2 or -4<x<-2.35 and y>-1.65):TAG[o.name]='walls'
os.makedirs(HERE+'/out',exist_ok=True)
for n in A[3:] or PIECES:
    for o in s.objects:
        if o.type in('MESH','CURVE','FONT'):o.visible_camera=n=='all' or TAG.get(o.name)==n
    t=time.time();shot(f'{HERE}/out/pop_{which}_{n}.png');print('POP',which,n,round(time.time()-t),flush=True)
