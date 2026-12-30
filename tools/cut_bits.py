"""Cut single loose ingredients out of the *-apart photos for the menu effects. usage: python tools/cut_bits.py <photo folder>
Run after cut_food.py. Makes site/img/bits.webp and site/bits.js. Outlines are in pixels of the part's own crop."""
import sys,os,json;import numpy as np
from PIL import Image,ImageDraw,ImageFilter
SRC=sys.argv[1];SITE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site')
P=json.loads(open(SITE+'/parts.js').read().split('= ',1)[1].strip()[:-1])
def poly(k,x0,y0,s):q=[tuple(map(float,p.split(','))) for p in s.split()];return [((x-x0)/k,(y-y0)/k) for x,y in q]
def oval(k,x0,y0,x,y,a,b):return [((x-x0+a*np.cos(t))/k,(y-y0+b*np.sin(t))/k) for t in np.linspace(0,6.283,40)]
B=[('ice','soda',1,poly(1.6,0,14,'2,165 15,140 115,98 185,130 215,165 240,230 232,262 60,302 45,290 2,180')),('ice','soda',1,poly(1.6,0,14,'325,160 350,140 490,98 562,125 562,262 415,309 335,285 320,180')),
('lemon','soda',0,None),('berry','soda',3,poly(1.6,580,14,'720,155 765,60 835,14 940,20 990,70 1025,150 1008,212 960,298 900,290 800,235 785,190 745,197')),('berry','soda',3,poly(1.6,580,14,'995,265 1032,175 1060,130 1110,114 1185,118 1202,180 1170,242 1120,272 1020,280')),
('blue','pancakes',0,oval(1.15,1216,14,1552,189,66,60)),('blue','pancakes',0,oval(1.15,1216,14,1379,194,61,57)),('cuke','friedchicken',1,oval(1.15,0,340,287,458,132,85)),('banana','icewaffle',2,poly(1.6,628,340,'902,455 915,425 960,402 1030,398 1100,410 1135,440 1132,490 1090,525 1010,541 940,524 905,490')),
('chip','nachos',4,poly(1.15,0,573,'185,712 230,690 275,640 300,573 345,578 430,625 510,775 500,788 455,765 370,722 280,708')),('chip','nachos',4,poly(1.15,0,573,'0,750 50,665 120,615 187,575 203,590 225,680 190,705 264,770 255,782 180,740 110,728')),
('pep','pizza',1,oval(1.15,681,573,968,661,105,34)),('tomato','nachos',2,poly(1.15,1281,573,'1316,675 1385,653 1400,665 1393,725 1345,740 1330,720')),('tomato','nachos',2,poly(1.15,1281,573,'1605,640 1615,622 1670,617 1685,680 1612,690')),
('cookie','oreo',0,poly(1.6,0,818,'280,822 330,819 420,850 477,885 472,930 400,928 330,925 275,905')),('fry','fries',2,poly(1.15,654,818,'1138,1095 1150,1065 1230,1030 1500,987 1518,1000 1514,1040 1300,1077 1185,1113 1145,1111')),('shroom','beef',3,oval(1.15,0,1152,383,1273,92,57)),('avo','avocado',3,'L')]
def cut(id,i,p):
    n,x,y,w,h,_=P[id][i];m=Image.open(f'{SRC}/{id}-apart.png').convert('RGBA').crop((x,y,x+w,y+h))
    if p=='L':m=m.crop((0,0,m.width//2-2,m.height))
    elif p:
        k=Image.new('L',(w*2,h*2));ImageDraw.Draw(k).polygon([(a*2,b*2) for a,b in p],fill=255);k=k.resize((w,h),Image.LANCZOS).filter(ImageFilter.GaussianBlur(.8));m.putalpha(Image.fromarray(np.minimum(np.asarray(k),np.asarray(m.getchannel('A')))))
    return m.crop(m.getchannel('A').point(lambda v:255*(v>12)).getbbox())
from scipy import ndimage as nd
def loose(id,i,ks):   # pieces that already lie free
    m=cut(id,i,None);A=np.asarray(m);l,n=nd.label(A[...,3]>60);sz=nd.sum(A[...,3]>60,l,range(1,n+1));o=[]
    for q in np.argsort(-sz)[ks[0]:ks[1]]:
        a=np.where(nd.binary_dilation(l==q+1,iterations=2),A[...,3],0);s=A.copy();s[...,3]=a;s=Image.fromarray(s);o.append(s.crop(s.getchannel('A').point(lambda v:255*(v>12)).getbbox()))
    return o
L=[(n,cut(id,i,p)) for n,id,i,p in B]+[('basil',s) for s in loose('pizza',0,(1,3))]+[('garlic',s) for s in loose('beef',0,(1,3))]+[('bacon',s) for s in loose('fries',0,(1,2))]
SZ={'lemon':190,'avo':190,'ice':150,'berry':150,'chip':170,'fry':170,'garlic':80,'bacon':60,'tomato':90,'blue':100};im=[]
for n,s in L:s=s.copy();s.thumbnail((SZ.get(n,140),)*2,Image.LANCZOS);im.append((n,s))
W=1000;x=y=rh=0;out={};pos=[]
for n,s in im:
    if x+s.width>W:x=0;y+=rh+4;rh=0
    pos.append((x,y,s));out.setdefault(n,[]).append([x,y,s.width,s.height]);x+=s.width+4;rh=max(rh,s.height)
T=Image.new('RGBA',(W,y+rh));[T.paste(s,(a,b)) for a,b,s in pos];T.save(SITE+'/img/bits.webp',quality=84,method=6)
open(SITE+'/bits.js','w').write('/* made by tools/cut_bits.py: loose ingredients in img/bits.webp as x, y, width, height */\nwindow.EZBITS = '+json.dumps(out)+';\n')
