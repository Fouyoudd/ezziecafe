"""Make site/img/loose.webp: the pieces of bits.webp plus more, cut from the food layers the site already has. usage: python tools/add_bits.py
Run once after cut_bits.py. The new file name makes phones drop the old picture they kept."""
import json,os;import numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw,ImageFilter
SITE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site')
P=json.loads(open(SITE+'/parts.js').read().split('= ',1)[1].strip()[:-1]);src=open(SITE+'/bits.js').read();line=[l for l in src.split('\n') if l.startswith('window.EZBITS')][0];have=json.loads(line.split('= ',1)[1].rstrip(';'))
# name, dish, part number, size, outline as shares of the part (None = the whole part)
B=[('toast','eggdrop',0,150,None),('cheese','eggdrop',1,150,None),('ham','eggdrop',2,150,None),('egg','eggdrop',3,140,None),('bread','grilled',0,150,None),('cheddar','grilled',1,140,None),('mozza','grilled',2,140,None),('waffle','icewaffle',3,150,None),('scoop','icewaffle',1,130,None),('tender','chickwaffle',1,150,None),('tender','chickwaffle',2,150,None),
('drum','friedchicken',0,150,[(0,1),(0,.5),(.36,.2),(.44,0),(.66,0),(.63,.22),(.42,.62),(.41,1)]),('piece','friedchicken',0,150,[(.405,1),(.43,.6),(.62,.24),(1,.2),(1,1)]),('wing','buffalo',0,150,[(.313,.84),(.33,.76),(.4,.69),(.5,.625),(.54,.55),(.6,.515),(.63,.475),(.7,.5),(.752,.57),(.752,.64),(.78,.75),(.765,.81),(.705,.87),(.69,.95),(.55,1),(.36,1),(.318,.92)]),('pork','porkteri',1,150,None),('chick','chickteri',1,150,None),('cabbage','porkteri',2,130,None)]
old=Image.open(SITE+'/img/bits.webp').convert('RGBA');W=old.width;x,y,rh=0,old.height+4,0;put=[]
for n,id,i,z,o in B:
    if n in have and n not in [p[0] for p in put]:continue
    _,_,_,w,h,off=P[id][i];m=Image.open(f'{SITE}/layers/{id}.webp').convert('RGBA').crop((0,off,w,off+h))
    if o:
        k=Image.new('L',(w*2,h*2));ImageDraw.Draw(k).polygon([(a*w*2,b*h*2) for a,b in o],fill=255);k=k.resize((w,h),Image.LANCZOS).filter(ImageFilter.GaussianBlur(.8));a=m.getchannel('A');m.putalpha(Image.composite(a,Image.new('L',(w,h)),k))
    A=np.asarray(m).copy();l,c=nd.label(A[...,3]>60);big=l==1+np.argmax(nd.sum(A[...,3]>60,l,range(1,c+1)));A[...,3]=np.where(nd.binary_dilation(big,iterations=2),A[...,3],0);m=Image.fromarray(A)  # no stray crumbs
    m=m.crop(m.getchannel('A').point(lambda v:255*(v>12)).getbbox());m.thumbnail((z,z),Image.LANCZOS)
    if x+m.width>W:x=0;y+=rh+4;rh=0
    put.append((n,x,y,m));x+=m.width+4;rh=max(rh,m.height)
if put:
    T=Image.new('RGBA',(W,y+rh));T.paste(old,(0,0))
    for n,a,b,m in put:T.paste(m,(a,b));have.setdefault(n,[]).append([a,b,m.width,m.height])
    T.save(SITE+'/img/loose.webp',quality=82,method=6);open(SITE+'/bits.js','w').write(src.replace(line,'window.EZBITS = '+json.dumps(have)+';'))
