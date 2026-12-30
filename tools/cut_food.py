"""Cut the food photos into what the site uses. usage: python tools/cut_food.py <folder with latte.png, latte-apart.png ...>
Makes site/img/<id>.webp (menu card), site/layers/<id>-dish.webp (large dish), site/layers/<id>.webp + site/parts.js (loose ingredients)."""
import sys,os,json
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
SRC=sys.argv[1];SITE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site')
# top to bottom. '' belongs to the part above it and gets no label
P={'latte':'Ice|Espresso|Fresh or almond milk|Condensed milk|Glass','icedcoffee':'Ice|Milk|Brewed coffee|Glass','matcha':'Ice|Matcha|Fresh milk|Strawberry|Glass','oreo':'Crushed cookies|Whipped cream|Nutella|Cookies and cream|Cup','avocado':'Dome lid|Crushed ice|Milk|Fresh avocado|Cup','soda':'Lemon|Ice|Soda water|Fresh strawberries|Strawberry syrup|Glass',
'pizza':'Basil|Pepperoni|Mozzarella|Tomato sauce|Dough','eggdrop':'Brioche|Cheese|Ham|Scrambled egg|','grilled':'Buttered bread|Cheddar|Mozzarella|','nachos':'Cheese sauce|Onion|Tomato|Beef|Corn chips|Bowl','fries':'Bacon bits|Cheese sauce|Potato fries|Bowl','pancakes':'Blueberries|Blueberry sauce|Pancakes|Plate','icewaffle':'Chocolate|Vanilla ice cream|Banana|Waffle|Plate','chickwaffle':'Maple syrup|Fried chicken||Waffle|Plate',
'friedchicken':'Fried chicken|Cucumber|Steamed rice|Plate','buffalo':'Buffalo chicken|Cucumber|Steamed rice|Plate','porkteri':'Teriyaki sauce|Pork|Cabbage|Steamed rice|Plate','chickteri':'Teriyaki sauce|Chicken|Cabbage|Steamed rice|Plate','beef':'Garlic|Black pepper|Beef|Mushrooms|Steamed rice|Plate'}
def cuts(al,k):
    """k-1 rows with the least picture in them, each band at least 24 rows tall"""
    r=(al>40).sum(1).astype(float);ys=np.where(r>0)[0];a,b=ys[0],ys[-1]+1;n=b-a;c=r[a:b]**.5;C=np.r_[0,np.cumsum(r[a:b])];need=C[-1]*.008;INF=1e9;D=np.full((k,n+1),INF);B=np.zeros((k,n+1),int);D[0,0]=0
    for j in range(1,k):   # every band must hold some food
        lo=np.minimum.accumulate(D[j-1]);at=[0]
        for y in range(1,n+1):at.append(y if D[j-1,y]<lo[y-1] else at[-1])
        for y in range(1,n):
            q=int(np.searchsorted(C,C[y]-need,side='right'))-1
            if q>=0:D[j,y]=lo[q]+c[y]+c[y-1]*.5+c[min(n-1,y+1)]*.5;B[j,y]=at[q]
    D[k-1,C[-1]-C<need]=INF
    e=int(np.argmin(D[k-1]));out=[e]
    for j in range(k-1,1,-1):e=B[j,e];out.append(e)
    return [a]+[a+int(v) for v in out[::-1]]+[b]
out={};os.makedirs(SITE+'/layers',exist_ok=True)
for id,names in P.items():
    names=names.split('|');m=Image.open(f'{SRC}/{id}-apart.png').convert('RGBA');A=np.asarray(m).copy();al=A[...,3];c=cuts(al,len(names));mid=np.array([(p+q)/2 for p,q in zip(c,c[1:])])
    lab,n=nd.label(al>40,np.ones((3,3)));cy=np.array(nd.center_of_mass(al>40,lab,range(1,n+1)))[:,0];sz=nd.sum(al>40,lab,range(1,n+1));own=np.array([max(0,min(len(names)-1,int(np.searchsorted(c,y,side='right'))-1)) for y in cy])
    box=nd.find_objects(lab)
    # soft edge pixels join the nearest solid piece; a piece that crosses a cut is split there
    idx=nd.distance_transform_edt(lab==0,return_distances=False,return_indices=True);L=np.r_[0,own+1][lab[tuple(idx)]]
    for q,b in enumerate(box):
        rows=range(b[0].start,b[0].stop);k=[y for y in c[1:-1] if b[0].start+20<y<b[0].stop-20]
        if k and sz[q]>4000:print('  split',id,q,k);yy=np.arange(A.shape[0])[:,None];band=np.searchsorted(c,yy,side='right').clip(1,len(names));mk=lab[tuple(idx)]==q+1;L=np.where(mk,np.broadcast_to(band,L.shape),L)
    parts=[];im=[]
    for i,nm in enumerate(names):
        a=np.where(L==i+1,al,0);ys,xs=np.where(a>12);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;q=A[y0:y1,x0:x1].copy();q[...,3]=a[y0:y1,x0:x1];im.append(Image.fromarray(q));parts.append([nm,int(x0),int(y0),int(x1-x0),int(y1-y0)])
    W=max(i.width for i in im);T=Image.new('RGBA',(W,sum(i.height+6 for i in im)));y=0
    for p,i in zip(parts,im):T.paste(i,(0,y));p.append(y);y+=i.height+6
    T.save(f'{SITE}/layers/{id}.webp',quality=80,method=6,alpha_quality=85);out[id]=parts
    # finished dish, same frame for every item, with a soft shadow to stand on
    d=Image.open(f'{SRC}/{id}.png').convert('RGBA');b=d.getchannel('A').point(lambda v:255*(v>20)).getbbox();d=d.crop(b);W,H=1000,846;k=min(.8*W/d.width,.86*H/d.height);d=d.resize((round(d.width*k),round(d.height*k)),Image.LANCZOS);x=(W-d.width)//2;y=round(H*.93)-d.height
    s=Image.new('L',(W,H));from PIL import ImageDraw as ID;w=d.width;dr=ID.Draw(s);f=d.getchannel('A').crop((0,int(d.height*.86),w,d.height)).getbbox();l,r=x+f[0],x+f[2];h=(r-l)*(.13 if H*.93-y>.7*H else .2);by=y+d.height;dr.ellipse((l-(r-l)*.02,by-h*.95,r+(r-l)*.05,by+h*.3),fill=130);s=s.filter(ImageFilter.GaussianBlur(17))
    F=Image.new('RGBA',(W,H),(11,31,23,0));F.putalpha(s);t=Image.new('RGBA',(W,H));t.paste(d,(x,y));F=Image.alpha_composite(F,t);F.save(f'{SITE}/layers/{id}-dish.webp',quality=82,method=6,alpha_quality=85);F.resize((560,474),Image.LANCZOS).save(f'{SITE}/img/{id}.webp',quality=82,method=6,alpha_quality=85)
open(SITE+'/parts.js','w').write('/* made by tools/cut_food.py: each ingredient as name, x, y, width, height in the 1254 px photo, and its row in layers/<id>.webp */\nwindow.EZPARTS = '+json.dumps(out)+';\n')
