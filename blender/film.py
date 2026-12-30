import sys;sys.path.insert(0,'/home/claude/bl')
from cafe import *;import os,time
which=sys.argv[1];L=scene();port=which=='p'
if which=='sky':
    s=cyc(1600,1000,24,False);c=camera((0,-14,1.7),(0,0,3.4),28)
    for o in s.objects:
        if o.type in('MESH','CURVE','FONT'):o.hide_render=True
    for n,t in(('day',0),('dusk',.8)):look(L,t);s.render.filepath='/home/claude/bl/out/sky_%s.png'%n;bpy.ops.render.render(write_still=True)
    sys.exit()
N=32 if port else 42;s=cyc(*((450,800) if port else (1088,612)),16,True,.08);c=camera((0,-14,2),(0,0,2),35);d='/home/claude/bl/out/film_'+which;os.makedirs(d,exist_ok=True)
half=len(sys.argv)>2;order=[];[order.append(i) for st in(7,1) for i in range(0,N,st) if i not in order];order=[N-1]+[i for i in order if i!=N-1]
if half:order=[a+.5 for a in (range(15,29) if port else range(20,38))]
for i in order:
    f='%s/%03d%s.png'%(d,int(i),'h' if half else '')
    if os.path.exists(f):continue
    a=time.time();pose(c,L,i/(N-1),port);shot(f);print('F',which,i,round(time.time()-a),flush=True)
