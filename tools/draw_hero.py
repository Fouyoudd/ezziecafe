"""Make the opening picture and its line drawing. usage: python tools/draw_hero.py <folder with key_d00.png and key_p00.png from blender/keys.py>
Writes site/img/hero-d.webp, hero-p.webp and site/lines.js (strokes that lie exactly on the picture)."""
import sys,os,json;import numpy as np,cv2
from PIL import Image,ImageEnhance
SRC=sys.argv[1];SITE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');out={}
for k,(w,h) in {'d':(1920,1080),'p':(900,1600)}.items():
    m=Image.open(f'{SRC}/key_{k}00.png').convert('RGBA');a=m.getchannel('A');c=ImageEnhance.Contrast(ImageEnhance.Color(m.convert('RGB')).enhance(1.04)).enhance(1.05);c.putalpha(a)
    s=Image.open(SITE+'/img/day.webp').convert('RGB');sh=int(h*.8);f=max(w/s.width,sh/s.height);s=s.resize((round(s.width*f),round(s.height*f)),Image.LANCZOS);s=s.crop(((s.width-w)//2,s.height-sh,(s.width-w)//2+w,s.height));T=Image.new('RGB',(w,h),s.getpixel((w//2,sh-1)));T.paste(s,(0,0));T.paste(c,(0,0),c);T.save(f'{SITE}/img/hero-{k}.webp',quality=82 if k=='d' else 78,method=6)
    # strokes: edges of the picture, cleaned, joined and simplified
    g=cv2.cvtColor(np.asarray(T),cv2.COLOR_RGB2BGR);r=1000/max(w,h);g=cv2.resize(g,None,fx=r,fy=r,interpolation=cv2.INTER_AREA);g=cv2.bilateralFilter(g,9,60,7);g=cv2.pyrMeanShiftFiltering(g,7,22);e=np.zeros(g.shape[:2],np.uint8)
    for ch in cv2.split(cv2.cvtColor(g,cv2.COLOR_BGR2LAB)):e|=cv2.Canny(ch,46,120)
    H,W=e.shape;L=[];seen=np.zeros_like(e,bool);nb=[(0,1),(1,0),(0,-1),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)];e=cv2.ximgproc.thinning(e) if hasattr(cv2,'ximgproc') else e;ys,xs=np.where(e>0);deg={}
    def walk(y,x):
        p=[(x,y)];seen[y,x]=True
        while True:
            for dy,dx in nb:
                v,u=y+dy,x+dx
                if 0<=v<H and 0<=u<W and e[v,u] and not seen[v,u]:y,x=v,u;seen[y,x]=True;p.append((x,y));break
            else:return p
    for y,x in sorted(zip(ys,xs),key=lambda q:sum(0<=q[0]+a<H and 0<=q[1]+b<W and e[q[0]+a,q[1]+b]>0 for a,b in nb)):
        if not seen[y,x]:
            p=walk(y,x)
            if len(p)>=17:L.append(p)
    R=[]
    for p in L:
        q=cv2.approxPolyDP(np.array(p,np.int32).reshape(-1,1,2),1.1,False).reshape(-1,2);n=sum(np.hypot(*(q[i+1]-q[i])) for i in range(len(q)-1));cy=q[:,1].mean()/H
        leafy=len(q)/max(n,1)>.17   # busy little leaf strokes: keep only the long ones
        if n>(46 if leafy else 20):R.append((n,q))
    R.sort(key=lambda t:-t[0]);R=R[:620 if k=='d' else 460];R.sort(key=lambda t:t[1][:,0].mean()+t[1][:,1].mean()*.25*-1)
    out[k]={'w':W,'h':H,'l':[[int(v) for v in np.concatenate([[q[0][0],q[0][1]],*(q[1:]-q[:-1])])] for _,q in R]};im=np.full((H,W,3),(221,239,246),np.uint8)
    for _,q in R:cv2.polylines(im,[q.reshape(-1,1,2)],False,(43,56,18),1,cv2.LINE_AA)
    cv2.imwrite(f'/tmp/lines-{k}.png',im);print(k,len(R),'strokes')
open(SITE+'/lines.js','w').write('/* made by tools/draw_hero.py: the strokes of the opening drawing. First point, then steps */\nwindow.EZLINES = '+json.dumps(out,separators=(',',':'))+';\n')
