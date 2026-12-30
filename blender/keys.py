"""Render the walk-in as a few sharp key frames, each with a depth map.
usage: python keys.py d|p [scale] [key numbers]   -> out/key_d00.png + out/key_d00.exr, out/keys.json"""
import sys,os;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);ARG=sys.argv[1:]
from cafe import *;import time,json
which=(ARG or ["d"])[0];port=which=='p';scale=float(ARG[1]) if len(ARG)>1 else 1;N=14
W,H=(900,1600) if port else (1920,1080)
def ts():   # equal zoom steps towards the counter
    f=lambda t:-math.log((V(path(t,port)[0])-V((.58,-.3,1.3))).length)
    g=[i/2000 for i in range(2001)];v=[f(t) for t in g];return [round(float(np.interp(v[0]+(v[-1]-v[0])*i/(N-1),v,g)),4) for i in range(N)]
if __name__=='__main__':
    T=ts();os.makedirs(HERE+'/out',exist_ok=True);J=HERE+'/out/keys.json';d=json.load(open(J)) if os.path.exists(J) else {};d[which]=T;json.dump(d,open(J,'w'));print(T)
    L=scene();s=cyc(int(W*scale),int(H*scale),24,True,.04);c=camera((0,-14,2),(0,0,2),35);s.view_layers[0].use_pass_z=True
    todo=[int(x) for x in ARG[2:]] or range(N)
    for i in todo:
        f=f'{HERE}/out/key_{which}{i:02d}'
        if os.path.exists(f+'.exr') and scale==1:continue
        a=time.time();pose(c,L,T[i],port);im=s.render.image_settings
        im.media_type='IMAGE';im.file_format='PNG';im.color_mode='RGBA';s.render.resolution_percentage=100;s.cycles.samples=24;s.cycles.use_denoising=True;shot(f+'.png')
        c.data.dof.use_dof=False;s.cycles.samples=1;s.cycles.use_denoising=False;s.render.resolution_percentage=50;im.media_type='MULTI_LAYER_IMAGE';im.file_format='OPEN_EXR_MULTILAYER';shot(f+'.exr')
        print('KEY',which,i,round(time.time()-a),flush=True)
