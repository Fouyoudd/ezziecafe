"""Turn out/key_* and out/visit_* into the files the site loads. usage: python pack.py d p visit"""
import sys,os,json,glob;import numpy as np,OpenEXR
from PIL import Image,ImageEnhance
HERE=os.path.dirname(os.path.abspath(__file__));SITE=os.path.join(HERE,'..','site');os.makedirs(SITE+'/walk',exist_ok=True)
LO,HI=np.log(.2),np.log(60.);G={'d':(512,288),'p':(252,448)}
def grade(m):
    a=m.getchannel('A') if m.mode=='RGBA' else None;r=ImageEnhance.Contrast(ImageEnhance.Color(m.convert('RGB')).enhance(1.04)).enhance(1.05)
    if a:r.putalpha(a)
    return r
def grow(d,ok):   # carry near depth out into the empty sky, so leaves keep their shape
    for _ in range(400):
        if ok.all():break
        p=np.pad(np.where(ok,d,np.inf),1,constant_values=np.inf);n=np.min([p[1+y:p.shape[0]-1+y,1+x:p.shape[1]-1+x] for y in(-1,0,1) for x in(-1,0,1)],0);new=~ok&np.isfinite(n);d=np.where(new,n,d);ok=ok|new
    return d
def depth(f,w,h):
    ps=OpenEXR.File(f).parts;z=[c for p in ps for k,c in p.channels.items() if 'Depth' in k][0].pixels.astype(float);H,W=z.shape;out=np.full((h,w),np.inf)
    for y in range(h):
        for x in range(w):
            out[y,x]=z[max(0,int((y+.5)*H/h)-1):int((y+.5)*H/h)+2,max(0,int((x+.5)*W/w)-1):int((x+.5)*W/w)+2].min()
    out=grow(out,out<59);v=np.round((np.log(np.clip(out,.2,60))-LO)/(HI-LO)*65535).astype(np.uint16);return Image.fromarray(np.dstack([v>>8,v&255,v*0]).astype(np.uint8),'RGB')
T=json.load(open(HERE+'/out/keys.json'))
for a in sys.argv[1:]:
    if a=='visit':
        for n in('day','eve'):grade(Image.open(f'{HERE}/out/visit_{n}.png').convert('RGB')).save(f'{SITE}/img/visit-{n}.webp',quality=80,method=6)
        continue
    for i in range(len(T[a])):
        f=f'{HERE}/out/key_{a}{i:02d}'
        if not os.path.exists(f+'.exr'):print('missing',a,i);continue
        grade(Image.open(f+'.png')).save(f'{SITE}/walk/{a}{i}.webp',quality=80 if a=='d' else 72,method=6,alpha_quality=80);depth(f+'.exr',*G[a]).save(f'{SITE}/walk/{a}{i}.png',optimize=True)
open(SITE+'/walk/data.js','w').write('/* made by blender/pack.py: where each picture sits on the walk, depth grid size, depth range */\nwindow.EZWALKDATA = '+json.dumps({k:{'t':v,'grid':G[k],'range':[round(float(LO),5),round(float(HI),5)]} for k,v in T.items()})+';\n')
print({a:sum(os.path.getsize(f) for f in glob.glob(f'{SITE}/walk/{a}[0-9]*'))//1000 for a in 'dp'},'KB')
