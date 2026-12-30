"""grade, motion-interpolate (colour + alpha together) and export webp frames"""
import sys,glob,os,subprocess,shutil,json
import numpy as np
from PIL import Image,ImageEnhance
S='/home/claude/ez/site/'
def grade(m,c=1.06,s=1.1):
    a=m.getchannel('A') if m.mode=='RGBA' else None;r=m.convert('RGB');r=ImageEnhance.Color(r).enhance(s);r=ImageEnhance.Contrast(r).enhance(c)
    if a:r.putalpha(a)
    return r
def interp(files,n,tmp,bg):
    """alpha goes side by side with colour so both get the same motion"""
    shutil.rmtree(tmp,ignore_errors=True);os.makedirs(tmp+'/i');os.makedirs(tmp+'/o');k=len(files)
    for i,f in enumerate(files+[files[-1]]*2):
        m=grade(Image.open(f).convert('RGBA'));w,h=m.size;b=Image.new('RGB',(w,h),bg);b.paste(m,(0,0),m);t=Image.new('RGB',(w,h*2));t.paste(b,(0,0));t.paste(m.getchannel('A').convert('RGB'),(0,h));t.save(f'{tmp}/i/{i:03d}.png')
    fps=(n-1)/(k-1)*10
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','10','-i',f'{tmp}/i/%03d.png','-vf',f'minterpolate=fps={fps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:me=epzs:vsbmc=1:scd=none','-frames:v',str(n),f'{tmp}/o/%03d.png'],check=True)
    out=[]
    for f in sorted(glob.glob(tmp+'/o/*.png')):
        t=Image.open(f).convert('RGB');w,h=t.size;h//=2;c=np.asarray(t.crop((0,0,w,h))).astype(float);a=np.asarray(t.crop((0,h,w,2*h)).convert('L')).astype(float)/255;B=np.array(Image.new('RGB',(1,1),bg).getpixel((0,0)));al=a[...,None]
        q=np.where(al>.02,(c-B*(1-al))/np.maximum(al,.02),c).clip(0,255);out.append(Image.fromarray(np.dstack([q,a*255]).astype('uint8'),'RGBA'))
    return out
def film(w,q):
    os.makedirs(S+'reel',exist_ok=True)
    fs=sorted(glob.glob(f'out/film_{w}/*.png'));ts=[int(os.path.basename(f)[:3])+(.5 if f.endswith('h.png') else 0) for f in fs];M=max(ts);seg=[];i=0
    while i<len(ts)-1:   # split into runs of equal spacing
        j=i+1;d=ts[j]-ts[i]
        while j<len(ts)-1 and abs(ts[j+1]-ts[j]-d)<1e-6:j+=1
        seg.append((i,j,d));i=j
    out=[];T=[]
    for i,j,d in seg:
        k=2;n=(j-i)*k+1;o=interp(fs[i:j+1],n,'out/tmp_'+w,'#9cc0dc')
        for z in range(n if j==len(ts)-1 else n-1):out.append(o[min(z,len(o)-1)]);T.append(round((ts[i]+z*d/k)/M,4))
    N=10 if w=='d' else 8;C=3 if w=='d' else 4;fw,fh=out[0].size   # sheet k holds frames k, k+N, k+2N...
    for k in range(N):
        g=out[k::N];t=Image.new('RGBA',(fw*C,fh*-(-len(g)//C)))
        for z,m in enumerate(g):t.paste(m,(z%C*fw,z//C*fh))
        t.save(f'{S}reel/{w}{k}.webp',quality=q,method=5,alpha_quality=75)
    J=json.load(open('out/T.json')) if os.path.exists('out/T.json') else {};J[w]=T;json.dump(J,open('out/T.json','w'))
    open(S+'film.js','w').write('/* scroll position of every film frame */\nwindow.EZFILM = '+json.dumps(J)+';\n')
    print(w,len(out),sum(os.path.getsize(f) for f in glob.glob(f'{S}reel/{w}*'))/1e6)
def feather(m):
    w,h=m.size;x=np.linspace(0,1,w);y=np.linspace(0,1,h);s=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1));k=s(x/.2)*s((1-x)/.2)*s((1-y)/.075)[:,None];a=np.asarray(m).copy();al=a[...,3].astype(float);solid=al>200;a[...,3]=np.where(solid,al*s((1-y)/.03)[:,None],al*k);return Image.fromarray(a,'RGBA')
def bbox(m,mid=False):
    a=np.asarray(m.convert('RGBA'))[...,3]>215;h,w=a.shape
    if mid:a=a.copy();a[:,:int(w*.4)]=0;a[:,int(w*.6):]=0
    ys=np.where(a.sum(1)>2)[0];xs=np.where(a.sum(0)>2)[0];return [round(float(v),4) for v in(xs[0]/w,ys[0]/h,(xs[-1]-xs[0])/w,(ys[-1]-ys[0])/h)]
def drinks(ids):
    os.makedirs(S+'layers',exist_ok=True);J={}
    for d in ids:
        o=interp(sorted(glob.glob(f'out/seq/{d}_*.png')),27,'out/tmp_'+d,'#8fa690');J[d]={'at':json.load(open(f'out/seq/{d}.json')),'f':bbox(o[0],d=='avocado'),'t':bbox(Image.open(f'out/thumb_{d}.png'),d=='avocado')}
        t=Image.new('RGBA',(480*6,640*5));[t.paste(feather(m.resize((480,640),Image.LANCZOS)),(i%6*480,i//6*640)) for i,m in enumerate(o)];t.save(f'{S}layers/{d}.webp',quality=68,method=5,alpha_quality=90)
        print(d,len(o),sum(os.path.getsize(f) for f in glob.glob(f'{S}layers/{d}*'))/1e3)
    open(S+'drinks.js','w').write('/* label heights for the separated drinks */\nwindow.EZDRINKS = '+json.dumps(J)+';\n')
def thumbs():
    for f in glob.glob('out/thumb_*.png'):feather(grade(Image.open(f).convert('RGBA'),1.06,1.18 if any(k in f for k in('latte','coffee','matcha','oreo','avocado','soda')) else 1.42)).save(S+'img/'+os.path.basename(f)[6:-4]+'.webp',quality=86,method=6)
def sky():
    for n in('day','dusk'):ImageEnhance.Color(Image.open(f'out/sky_{n}.png').convert('RGB')).enhance(1.5).point(lambda v:int(v*.8) if n=='day' else v).save(S+f'img/{n}.webp',quality=80)
for a in sys.argv[1:]:
    if a=='d':film('d',74)
    elif a=='p':film('p',72)
    elif a=='drinks':drinks(['latte','icedcoffee','matcha','oreo','avocado','soda'])
    elif a=='visit':grade(Image.open('out/visit.png').convert('RGB')).save(S+'img/cafe.webp',quality=84,method=6)
    else:globals()[a]()
