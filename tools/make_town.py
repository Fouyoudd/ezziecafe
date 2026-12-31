"""The town around the café for site/map.js. usage: python tools/make_town.py <folder with segment/water/land/building/division/place .json from Overture Maps>
Data: © OpenStreetMap contributors, Overture Maps Foundation (ODbL). Writes site/map/town.js and site/map/ground.webp. Everything is in metres from the café, x east, y north."""
import json,math,sys,os,base64,struct
import numpy as np,shapely
from shapely.geometry import shape,LineString,Point,box
from shapely.ops import transform,unary_union
from PIL import Image
from scipy import ndimage as nd
SRC=sys.argv[1];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site','map');LA,LO=8.4022774,124.2917752;KX=111320*math.cos(math.radians(LA));KY=110574
J={k:json.load(open(f'{SRC}/{k}.json')) for k in('segment','water','land','building','division')}
def g(x):return transform(lambda a,b,z=None:((np.asarray(a)-LO)*KX,(np.asarray(b)-LA)*KY),shape(x['geometry']))
# ---------- roads as a graph: cut at the connectors, keep the part joined to the café
W={'trunk':0,'primary':0,'secondary':1,'tertiary':1,'unclassified':2,'residential':2,'service':3,'track':3,'unknown':3};R=6400;edges=[];nid={}
for s in J['segment']:
    if s['subtype']!='road' or s.get('class') not in W:continue
    l=g(s);L=l.length;c=sorted({(round(k['at'],9),k['connector_id']) for k in s['connectors']})
    for (a,i),(b,j) in zip(c,c[1:]):
        q=shapely.ops.substring(l,a,b,normalized=True)
        if q.length<.5 or q.geom_type!='LineString':continue
        edges.append([i,j,W[s['class']],q])
import collections
adj=collections.defaultdict(list)
for k,e in enumerate(edges):adj[e[0]].append(k);adj[e[1]].append(k)
start=min(range(len(edges)),key=lambda k:edges[k][3].distance(Point(0,0)));seen={edges[start][0]};st=[edges[start][0]]
while st:
    for k in adj[st.pop()]:
        for v in edges[k][:2]:
            if v not in seen:seen.add(v);st.append(v)
E=[]
for i,j,w,q in edges:
    if i not in seen or min(max(abs(x),abs(y)) for x,y in q.coords)>R:continue
    p=[(round(x),round(y)) for x,y in q.simplify(1.6).coords];o=[p[0][0],p[0][1]]
    for a,b in zip(p,p[1:]):o+=[b[0]-a[0],b[1]-a[1]]
    E.append([nid.setdefault(i,len(nid)),nid.setdefault(j,len(nid)),w,o])
print('edges',len(E),'nodes',len(nid),'café to road',round(edges[start][3].distance(Point(0,0)),1),'m')
# ---------- buildings as turned boxes, nearest first
B=[]
for x in J['building']:
    p=g(x);r=p.minimum_rotated_rectangle
    if r.geom_type!='Polygon' or p.area<9:continue
    c=list(r.exterior.coords);a,b,d=c[0],c[1],c[2];w,h=math.dist(a,b),math.dist(b,d);m=r.centroid;k=math.sqrt(min(1,p.area/r.area));B.append((math.hypot(m.x,m.y),m.x,m.y,w*k,h*k,math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))%180))
B=[b for b in sorted(B) if b[0]>13];raw=b''.join(struct.pack('<hhBBB',round(x*2),round(y*2),min(255,round(w*2)),min(255,round(h*2)),round(a*255/180)) for _,x,y,w,h,a in B if max(abs(x),abs(y))<16000);print('buildings',len(B))
# ---------- ground: how far to the sea, how far to a river, and how green
N=1024;H=7600;px=2*H/N;import PIL.ImageDraw as ID
def ras(gs,w=None):
    I=Image.new('L',(N*2,N*2));d=ID.Draw(I);q=lambda c:[((x+H)/px*2,(H-y)/px*2) for x,y in c]
    for s in gs:
        for t in getattr(s,'geoms',[s]):
            if t.geom_type=='Polygon':
                d.polygon(q(t.exterior.coords),fill=255);[d.polygon(q(r.coords),fill=0) for r in t.interiors]
            elif t.geom_type=='LineString':d.line(q(t.coords),fill=255,width=max(1,round(w/px*2)),joint='curve')
    return np.asarray(I)>127
clip=box(-9500,-9500,9500,9500);wt=[(x,g(x)) for x in J['water']]
sea=ras([p.intersection(clip) for x,p in wt if x['subtype']=='ocean']);riv=ras([p for x,p in wt if x['subtype'] in('river','water','pond') and p.geom_type!='LineString'])|ras([p for x,p in wt if x['subtype']=='river' and p.geom_type=='LineString'],26)|ras([p for x,p in wt if x['subtype']=='stream'],9)
sd=lambda m:(nd.distance_transform_edt(m)-nd.distance_transform_edt(~m))*px/2
dn=lambda a:a.reshape(N,2,N,2).mean((1,3));S=dn(sd(sea));V=dn(sd(riv&~sea));T=np.zeros((N,N))
for _,x,y,*_ in B:
    i,j=int((H-y)/px),int((x+H)/px)
    if 0<=i<N and 0<=j<N:T[i,j]+=1
T=nd.gaussian_filter(T,5);T=np.clip(T/.16,0,1)
im=np.dstack([np.clip(128+S/2,0,255),np.clip(128+V*1.6,0,255),T*255]).astype(np.uint8);Image.fromarray(im).save(OUT+'/ground.webp',lossless=True,quality=100,method=6);print('ground',os.path.getsize(OUT+'/ground.webp')//1024,'KB')
# ---------- names of the villages people know
want={'Linangkayan','Punta Silum','Patag','Pagawan','Paniangan','Argayoso','Cabalantian','Mahayahay','Kalangahan','Don Pedro','Mat-i','Naawan','Mapulog','Biga','Simanok','Tuod','Balintad'};P=[]
for x in J['division']:
    q=g(x)
    if x['name'] in want and max(abs(q.x),abs(q.y))<R:P.append([x['name'],round(q.x),round(q.y)])
json_=json.dumps(dict(at=[LA,LO],k=[round(KX,1),KY],half=H,e=E,n=len(nid),p=P,b=base64.b64encode(raw).decode()),separators=(',',':'),ensure_ascii=False)
open(OUT+'/town.js','w').write('/* Made by tools/make_town.py. © OpenStreetMap contributors, Overture Maps Foundation, ODbL. Metres from the café. */\nwindow.EZTOWN='+json_+';\n');print('town',os.path.getsize(OUT+'/town.js')//1024,'KB',P)
