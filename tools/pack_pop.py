"""Trim and pack the opening: python tools/pack_pop.py <folder with pop_*.png and cup_*.png from blender/pop.py and cup.py>
Writes site/img/pop/*.webp and site/pop.js (where each piece sits, in percent of the picture)."""
import sys,os,glob,json
from PIL import Image
SRC=sys.argv[1];SITE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');O=SITE+'/img/pop';os.makedirs(O,exist_ok=True);J={};tot={}
Q=dict(back=78,walls=82,roof=80,palm=76,umb=80,yard=80)
for k in 'dp':
    for n in Q:
        f=f'{SRC}/pop_{k}_{n}.png'
        if not os.path.exists(f):continue
        i=Image.open(f).convert('RGBA');a=i.getchannel('A').point(lambda v:0 if v<6 else v);i.putalpha(a);b=a.getbbox();W,H=i.size;c=i.crop(b);c.save(f'{O}/{k}-{n}.webp',quality=Q[n],alpha_quality=80,method=6)
        J.setdefault(k,{})[n]=[round(v,3) for v in (b[0]/W*100,b[1]/H*100,(b[2]-b[0])/W*100,(b[3]-b[1])/H*100)];tot[k]=tot.get(k,0)+os.path.getsize(f'{O}/{k}-{n}.webp')
F=sorted(glob.glob(SRC+'/cup_*.png'));I=[Image.open(f).convert('RGBA') for f in F];bb=[i.getchannel('A').point(lambda v:0 if v<6 else v).getbbox() for i in I];b=(min(x[0] for x in bb),min(x[1] for x in bb),max(x[2] for x in bb),max(x[3] for x in bb));w,h=b[2]-b[0],b[3]-b[1]
I[0].crop(b).save(O+'/cup.webp',quality=84,method=6);cw=360;ch=round(h*cw/w);n=len(I);col=6;S=Image.new('RGBA',(cw*col,ch*-(-n//col)))
for j,i in enumerate(I):S.paste(i.crop(b).resize((cw,ch),Image.LANCZOS),(j%col*cw,j//col*ch))
S.save(O+'/turn.webp',quality=74,alpha_quality=80,method=6);J['cup']=dict(w=cw,h=ch,n=n,col=col)
open(SITE+'/pop.js','w').write('/* made by tools/pack_pop.py: where each piece of the opening sits (left, top, width, height in percent) */\nwindow.EZPOP = '+json.dumps(J,separators=(',',':'))+';\n');print(tot,'cup',os.path.getsize(O+'/cup.webp'),'turn',os.path.getsize(O+'/turn.webp'),J['cup'])
