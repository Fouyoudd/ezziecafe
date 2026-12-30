"""Ezzie Cafe, modelled from the reference photo. Metres. Facade on y=0, street towards -y."""
import sys,os;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from common import *
import drinks
def P(px,py):return (px-655)/95,(612-py)/95
def scene():
    reset();MATS.clear();R.seed(5)
    wall=mat('wall','#14614a',.82,var=['#1b7556','#125a41'],vs=1.2,bump=.35,bs=28);dark=mat('dwood','#3a2017',.55,var=['#4f2c1f','#2c1710'],vs=2.2,stretch=(1,1,9),bump=.35,bs=22,coat=.15)
    beam=mat('beam','#5a3022',.5,var=['#7b4633','#43231a'],vs=2,stretch=(.6,6,9),bump=.4,bs=16,coat=.12);warm=mat('warm','#a4541f',.45,var=['#c97a35','#8a4015'],vs=2,stretch=(9,9,.8),bump=.3,bs=16,coat=.2)
    deck=mat('deck','#5b2c1e',.42,var=['#7a402b','#4a2218'],vs=2,stretch=(1,8,8),bump=.3,bs=14,coat=.2)
    conc=mat('conc','#a3937a',.88,var=['#b9aa90','#8f8068','#ab9c82'],vs=.9,bump=.45,bs=30);pale=mat('pale','#a8a497',.9,var=['#c3bfb1','#8d897c'],vs=2.5,bump=.8,bs=14)
    tin=mat('tin','#93a0ab',.36,.85,var=['#b3bdc6','#7b8893','#a2adb6'],vs=1.1,stretch=(1,.3,1),rvar=.12);black=mat('black','#141616',.4);steel=mat('steel','#c4c8c8',.22,1);white=mat('white','#e9e6dc',.5)
    # ---------- ground
    box(40,9,.3,conc,(0,-3.6,-.15),b=.02);mesh([(-60,-60,-.1),(60,-60,-.1),(60,40,-.1),(-60,40,-.1)],[(0,1,2,3)],mat('road','#8d816c',.95,var=['#a3967e','#6f6654'],vs=6,bump=1,bs=40))
    for i in range(4):box(9.6,.12,.05,deck,(3.4,-5.35-i*.135,.015),b=.01)
    for x in(-3,2.4,7.6):box(.012,9,.004,mat('joint','#6f6656',1),(x,-3.6,.001),b=0)
    # ---------- walls (openings: room -2.3..-.8, counter window -.55..1.55, arch 2.3..3.1)
    H=3.05;W=lambda x0,x1,z0,z1,y=0,t=.16:box(x1-x0,t,z1-z0,wall,((x0+x1)/2,y+t/2,(z0+z1)/2),b=0)
    W(-4.05,-3.95,0,H);W(-4.05,-.68,2.35,H);W(-.68,2.3,2.22,H);W(1.55,2.3,0,2.22);W(3.12,4.8,0,H);W(2.3,3.12,2.18,H)
    n=16;r=.41;vs=[];fs=[]
    for i in range(n+1):
        a=pi*i/n;x=2.71-r*math.cos(a);z=1.8+r*.93*math.sin(a)
        for y in(0,.16):vs+=[(x,y,z),(x,y,2.182)]
    for i in range(n):q=i*4;fs+=[(q,q+4,q+5,q+1),(q+2,q+3,q+7,q+6),(q,q+2,q+6,q+4)]
    mesh(vs,fs,wall)
    box(1,.1,2.3,mat('door','#0b3a29',.6,var='#0e4431',vs=2),(2.71,.32,1.1));box(.03,.05,.16,steel,(3.02,.25,1.05))
    for x in(4.8,):box(.16,4.2,H,wall,(x-.08,2.1,H/2),b=0)
    box(.16,4.2,H,wall,(-3.97,2.1,H/2),b=0);box(9,.12,H,wall,(.4,4.1,H/2),b=0);box(9,4.2,.06,mat('ceil','#2b2119',.9),(.4,2.1,2.95),b=0)
    box(.1,3.2,H,wall,(-.7,1.75,H/2),b=0);box(.1,3.6,H,wall,(2.0,1.95,H/2),b=0)
    # ---------- deck and porch floor
    for i in range(12):box(3.4,.135,.05,deck,(-2.35,-.95+i*.142,.13),b=.006)
    box(3.4,1.6,.1,dark,(-2.35,-.2,.05));box(3.4,3.6,.1,deck,(-2.35,2.4,.1),b=0)
    for i in range(6):box(1.7,.135,.05,deck,(3.0,-.72+i*.142,.1),b=.006)
    box(1.7,.8,.08,dark,(3.0,-.35,.04));box(2.6,3.6,.1,deck,(.6,2,.05),b=0)
    # ---------- slatted sliding door with arch crown
    for i in range(13):box(.045,.05,2.05,dark,(-3.78+i*.124,-.06,1.2),b=.008)
    for z in(.2,.85,1.55,2.22):box(1.6,.07,.075,dark,(-3.04,-.085,z))
    box(.1,.12,2.45,dark,(-3.86,-.06,1.32));box(.1,.12,2.3,dark,(-2.26,-.06,1.25));box(.17,.17,2.3,warm,(-4.02,-.12,1.2),b=.015);box(.19,.18,2.3,warm,(-.68,-.1,1.2),b=.015)
    for i in range(13):
        x=-3.78+i*.124;h=.14+.3*math.sin(pi*min(1,max(0,(i+3)/19)));box(.04,.04,h,dark,(x,-.05,2.27+h/2),b=.006)
    tube([(-3.9,-.05,2.32),(-3.3,-.05,2.6),(-2.7,-.05,2.72),(-2.1,-.05,2.72),(-.75,-.05,2.62)],.045,dark);box(1.6,.1,.16,warm,(-1.5,-.03,2.43),b=.01)
    # ---------- counter
    for i in range(38):box(.062,.05,.95,dark,(-.56+i*.0765,-.62,.52),b=.01)
    box(2.9,.5,.95,black,(.86,-.34,.5),b=0);box(3.05,.78,.055,beam,(.85,-.4,1.03),b=.015);box(3,.03,.05,warm,(.85,-.8,.985),b=.008)
    for x in(-.5,1.52):box(.09,.14,1.2,dark,(x,-.02,1.65))
    box(2.1,.14,.09,dark,(.5,-.02,2.24))
    # ---------- lower roof, upper roof
    def roof(x0,x1,y0,z0,y1,z1,k=.076):
        n=int((x1-x0)/k*8);vs=[];fs=[]
        for i in range(n+1):
            x=x0+(x1-x0)*i/n;d=.016*math.cos(2*pi*x/k)
            for j in range(3):t=j/2;vs.append((x,y0+(y1-y0)*t,z0+(z1-z0)*t+d))
        for i in range(n):
            for j in range(2):a=i*3+j;fs.append((a,a+3,a+4,a+1))
        o=mesh(vs,fs,tin,True);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.004
    roof(-5.2,5.7,-1.38,2.92,1.0,3.5);roof(-3.35,3.05,-.15,3.66,2.6,4.5)
    box(11,.05,.2,beam,(.25,-1.33,2.76),b=.012);box(.05,2.4,.2,beam,(-5.2,-.2,2.95),rot=(.24,0,0));box(.05,2.4,.2,beam,(5.7,-.2,2.95),rot=(.24,0,0));box(6.5,.05,.17,mat('fasc','#b08a5c',.6,var='#94703f',vs=2,stretch=(1,8,8),bump=.3,bs=15),(-.15,-.1,3.53),b=.01);box(6.2,.1,.5,wall,(-.15,.1,3.3),b=0)
    for i in range(12):box(.05,1.35,.09,dark,(-5+i*.93,-.68,2.86),rot=(.24,0,0))
    # ---------- string lights
    bulb=mat('bulb','#ffc878',.2,emit=9);cap=mat('cap','#1d1b18',.5);cab=mat('cab','#151312',.6)
    xs=[-4.75,-2.9,-1.1,.6,2.3,4.1,5.5];b0=ico(.036,bulb,3,sc=(1,1,1.25));c0=cyl(.02,.05,cap,n=12);b0.location=c0.location=(0,60,0)
    for a,b in zip(xs,xs[1:]):
        pts=[(a+(b-a)*t,-1.4,2.66-.2*4*t*(1-t)) for t in np.linspace(0,1,13)];tube(pts,.006,cab)
        for q in pts[1::3]:dup(b0,(q[0],q[1],q[2]-.075));dup(c0,(q[0],q[1],q[2]-.028))
    # ---------- lettering
    gold=mat('gold','#d9bf92',.4,.3);F=HERE+'/ser.ttf';text('EZZIE&CO.',.2,gold,(-1.52,1.45,1.72),font=F,ex=.012);text('CAFE',.1,gold,(-1.52,1.45,1.55),font=F,sp=1.3)
    box(3.3,.1,2.9,wall,(-2.3,1.55,1.5),b=0)
    text('LIFE IS SHORT.\nSTAY AWAKE FOR IT.',.078,mat('lw','#f5f2e6',.5,emit=.15),(1.96,-.02,1.72),font=HERE+'/ser.ttf',ex=.008)
    # ---------- umbrella
    um=mat('umb','#215a38',.8,var=['#296842'],vs=2,bump=.15,bs=120,tl=.35);C=V((-.15,-2.35,0));vs=[];fs=[];nr=10;ns=8*8
    for j in range(nr+1):
        t=j/nr
        for i in range(ns):
            a=2*pi*i/ns;s=abs(math.sin(a*4));rr=1.62*t*(1-.045*s*t);z=2.56-.56*t**1.15-.07*s*t*t+.0;vs.append((C.x+rr*math.cos(a),C.y+rr*math.sin(a),z))
    for j in range(nr):
        for i in range(ns):k=(i+1)%ns;fs.append((j*ns+i,j*ns+k,(j+1)*ns+k,(j+1)*ns+i))
    for i in range(ns):x,y,z=vs[nr*ns+i];vs.append((x*1.0,y,z-.1))
    for i in range(ns):k=(i+1)%ns;fs.append((nr*ns+i,nr*ns+k,(nr+1)*ns+k,(nr+1)*ns+i))
    mesh(vs,fs,um,True);cyl(.022,2.55,warm,(C.x,C.y,1.3));ico(.045,warm,3,loc=(C.x,C.y,2.62));cyl(.24,.09,black,(C.x,C.y,.045),b=.02)
    for i in range(8):a=pi*i/4;tube([(C.x,C.y,2.53),(C.x+.8*math.cos(a),C.y+.8*math.sin(a),2.27),(C.x+1.6*math.cos(a),C.y+1.6*math.sin(a),1.99)],.007,warm);tube([(C.x,C.y,2.0),(C.x+.75*math.cos(a),C.y+.75*math.sin(a),2.27)],.006,warm,smooth=False)
    # ---------- camp chairs (one mesh set, instanced)
    canv=mat('canv','#6d8240',.9,var=['#7c914c'],vs=3,bump=.25,bs=160);fr=mat('frame','#c2a06c',.35,.6);wd=mat('arm','#c99a5e',.45,var='#b07f45',vs=3,stretch=(1,9,9))
    def chair(loc,rz):
        p=bpy.data.objects.new('ch',None);add(p,loc=loc,rot=(0,0,rz))
        if not hasattr(chair,'o'):
            o=[]
            def sheet(f):
                n=12;m=8;vs=[f(i/n,j/m) for j in range(m+1) for i in range(n+1)];fs=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(m) for i in range(n)];q=mesh(vs,fs,canv,True);s=q.modifiers.new('s','SOLIDIFY');s.thickness=.012;return q
            o.append(sheet(lambda u,v:(-.25+.5*u,-.24+.44*v,.36-.05*v-.035*math.sin(pi*u)*1)));o.append(sheet(lambda u,v:(-.25+.5*u,.2+.16*v+.03*math.sin(pi*u),.36+.42*v)))
            for s in(-1,1):
                x=.27*s;o+=[tube([(x,-.28,.012),(x,.16,.34),(x,.38,.8)],.011,fr,smooth=False),tube([(x,.34,.012),(x,-.24,.37),(x,-.24,.52)],.011,fr,smooth=False),box(.045,.46,.018,wd,(x,-.02,.535),b=.006)]
            o+=[tube([(-.27,.38,.8),(.27,.38,.8)],.011,fr,smooth=False),tube([(-.27,-.28,.012),(.27,-.28,.012)],.011,fr,smooth=False),tube([(-.27,.34,.012),(.27,.34,.012)],.011,fr,smooth=False),tube([(-.27,-.24,.37),(.27,-.24,.37)],.011,fr,smooth=False)]
            chair.o=o
            for q in o:q.parent=p
        else:
            for q in chair.o:
                n=q.copy();(bpy.context.scene.collection).objects.link(n);n.parent=p
    if hasattr(chair,'o'):del chair.o
    for x,y,a in[(-4.05,-3.2,pi+.1),(-3.25,-3.3,pi-.15),(-3.65,-1.75,.12),(-2.85,-1.8,-.1),(-.35,-3.35,pi+.05),(.5,-3.3,pi-.04),(1.4,-3.3,pi+.1),(.55,-1.7,.1),(1.55,-1.75,-.12)]:chair((x,y,0),a)
    def ltable(x,y,w=.95):
        for i in range(8):box(w,.055,.02,wd,(x,y-.22+i*.063,.46),b=.004)
        for s in(-1,1):tube([(x+s*w*.42,y-.2,0),(x+s*w*.42,y+.2,.45)],.01,fr,smooth=False);tube([(x+s*w*.42,y+.2,0),(x+s*w*.42,y-.2,.45)],.01,fr,smooth=False)
    ltable(-3.45,-2.5);ltable(1.0,-2.5)
    # ---------- cross-back stools at the counter
    for x in(.42,1.18):
        p=bpy.data.objects.new('s',None);add(p,loc=(x,-1.12,0),rot=(0,0,pi));w=dark
        cyl(.2,.035,w,(0,0,.68),b=.012,parent=p)
        for sx in(-1,1):
            tube([(sx*.2,-.19,0),(sx*.17,-.15,.67)],.017,w,parent=p);tube([(sx*.2,.2,0),(sx*.18,.17,.67),(sx*.18,.21,1.1)],.017,w,parent=p);tube([(sx*.17,.18,.74),(0,.215,.92),(-sx*.17,.21,1.08)],.011,w,parent=p);tube([(sx*.19,-.17,.25),(sx*.19,.19,.25)],.012,w,parent=p)
        tube([(-.18,.21,1.1),(0,.25,1.13),(.18,.21,1.1)],.018,w,parent=p);tube([(-.19,-.17,.25),(.19,-.17,.25)],.012,w,parent=p)
    # ---------- counter dressing
    Z=1.06
    def card(w,h,x,y,c,rz=0,lines=5,tx=None,tc='#ffffff'):
        p=bpy.data.objects.new('c',None);add(p,loc=(x,y,Z+h/2),rot=(-.12,0,rz));box(w,.015,h,mat('cd'+c,c,.35,coat=.4),b=.004,parent=p)
        if tx:text(tx,h*.17,mat('t'+tc,tc,.5),(0,-.012,h*.12),font=HERE+'/cap.ttf',ex=.001).parent=p
        for i in range(lines):box(w*U(.4,.75),.003,h*.022,mat('t'+tc,tc,.5),(0,-.01,-h*.12-i*h*.06),b=0,parent=p)
    card(.3,.38,.12,-.38,'#3f9a86',.05,4,'BEST\nDRINK');card(.29,.4,1.02,-.33,'#d8c51f',-.1,3,'FRESH\nMATCHA','#1c3d1c');card(.2,.27,-.42,-.55,'#efe9d8',.1,6,None,'#6e3f24')
    for i,c in enumerate(['#c9462a','#e7dfc9','#2f6f5a','#d99a2b']):box(.14,.05,.2,mat('bk'+c,c,.5),(-.22+i*.012,-.35+i*.055,Z+.1),b=.006)
    for i,c in enumerate(['#8a1a0c','#5a2409','#b9270f','#d98016']):
        x=1.22+i*.085;lathe(smoothp([(0,0),(.034,0),(.036,.02),(.036,.17),(.03,.2),(.013,.235),(.013,.28),(0,.28)]),mat('bt'+c,c,.12,coat=.8),32,loc=(x,-.42,Z));cyl(.016,.03,mat('cp','#e9c23c',.4),(x,-.42,Z+.285),n=20);cyl(.0365,.07,white,(x,-.42,Z+.1),n=32,b=.001)
    for i in range(5):cyl(.036,.1,white,(1.2+i*.08,-.56,Z+.05),n=28,r2=.042);cyl(.043,.012,mat('lid','#2a1b14',.4),(1.2+i*.08,-.56,Z+.107),n=28)
    # espresso machine on back bench
    bz=.92;box(2.3,.6,.05,beam,(.55,1.15,bz));box(2.3,.5,.9,dark,(.55,1.2,.45),b=0)
    e=(.35,1.1);box(.78,.46,.12,steel,(e[0],e[1],bz+.08),b=.02);box(.78,.2,.42,steel,(e[0],e[1]+.13,bz+.33),b=.03);box(.8,.48,.13,steel,(e[0],e[1],bz+.55),b=.04);box(.72,.02,.07,black,(e[0],e[1]-.235,bz+.55),b=.008)
    for s in(-.17,.17):cyl(.045,.08,steel,(e[0]+s,e[1]-.12,bz+.46));cyl(.04,.03,black,(e[0]+s,e[1]-.12,bz+.41));tube([(e[0]+s,e[1]-.14,bz+.41),(e[0]+s,e[1]-.32,bz+.4)],.014,dark)
    for i in range(7):cyl(.036,.07,white,(e[0]-.27+i*.09,e[1]+.02,bz+.65),n=24,r2=.044)
    cyl(.09,.3,black,(1.05,1.1,bz+.18));lathe([(.05,0),(.11,.2),(.11,.22)],drinks.glassm(),32,loc=(1.05,1.1,bz+.34));ico(.075,mat('bean','#2a120a',.4,bump=1,bs=30),3,.1,loc=(1.05,1.1,bz+.45))
    for z in(1.65,2.0):
        box(2.2,.24,.035,warm,(.55,1.6,z),b=.006)
        for i in range(14):
            x=-.4+i*.145;k=R.choice([0,1,2]);c=R.choice(['#e9e6dc','#8fb39c','#c98a3c','#4a2a1a','#d9c49a'])
            if k==0:cyl(.045,.1,mat('j'+c,c,.35),(x,1.6,z+.07),n=24)
            elif k==1:box(.1,.09,U(.12,.2),mat('j'+c,c,.35),(x,1.6,z+.1))
            else:lathe(smoothp([(0,0),(.04,0),(.045,.1),(.02,.17),(.018,.2),(0,.2)]),mat('j'+c,c,.35),24,loc=(x,1.6,z+.02))
    box(2.6,.1,2.9,wall,(.6,1.78,1.5),b=0)
    for x in(.15,.55):box(.26,.01,.36,white,(x,1.71,2.42));box(.2,.012,.2,mat('ph','#8a7a5a',.6,var='#c9b58a',vs=9),(x,1.705,2.45))
    # woven pendants
    rat=mat('rat','#c08a48',.6,var='#a06a2c',vs=9,bump=.6,bs=60);PL=[]
    for x,y,z in((-.1,.35,2.02),(1.1,.35,2.02),(-2.2,.6,2.2)):
        for i in range(9):
            t=i/8;tube([((.05+.13*math.sin(t*pi*.55))*math.cos(a)+x,(.05+.13*math.sin(t*pi*.55))*math.sin(a)+y,z-t*.15) for a in np.linspace(0,2*pi,24,endpoint=False)],.0065,rat,cyc=True)
        for a in np.linspace(0,2*pi,18,endpoint=False):tube([((.05+.13*math.sin(t*pi*.55))*math.cos(a)+x,(.05+.13*math.sin(t*pi*.55))*math.sin(a)+y,z-t*.15) for t in np.linspace(0,1,6)],.004,rat)
        ico(.045,mat('pb','#ffcf86',.3,emit=14),3,loc=(x,y,z-.08)).visible_glossy=False;tube([(x,y,z),(x,y,2.95)],.004,black,smooth=False)
        l=bpy.data.lights.new('pl','POINT');l.color=(1,.62,.3);l.shadow_soft_size=.06;l.specular_factor=0;o=bpy.data.objects.new('pl',l);add(o,loc=(x,y,z-.2));PL.append(l)
    # room: fan, folding chairs, table
    fx,fy=-1.02,-.25;cyl(.17,.03,white,(fx,fy,.17));cyl(.014,.85,white,(fx,fy,.6))
    for i in range(9):tube([(fx+.2*(1-abs(i-4)/9)*math.cos(a)*1.0,fy-.05-.04*math.cos((i-4)*.35),1.18+.2*(1-abs(i-4)/9)*math.sin(a)) for a in np.linspace(0,2*pi,28,endpoint=False)],.0028,steel,cyc=True)
    for k in range(24):a=k*pi/12;tube([(fx,fy-.1,1.18),(fx+.2*math.cos(a),fy-.05,1.18+.2*math.sin(a))],.0016,steel,smooth=False)
    for k in range(3):a=k*2.09;q=ico(.1,mat('bl','#5a6a70',.3),3,sc=(1,.12,.55),loc=(fx+.09*math.cos(a),fy-.05,1.18+.09*math.sin(a)));q.rotation_euler=(0,-a,.3)
    box(1.0,.55,.03,warm,(-1.7,.85,.86));[box(.04,.04,.72,warm,(-1.7+sx*.45,.85+sy*.22,.49)) for sx in(-1,1) for sy in(-1,1)]
    for x in(-1.95,-1.45):
        box(.36,.34,.025,white,(x,.42,.56),b=.01);box(.36,.02,.16,white,(x,.25,.9),b=.008,rot=(.15,0,0))
        for s in(-1,1):tube([(x+s*.18,.24,1.0),(x+s*.18,.6,.13)],.009,steel,smooth=False);tube([(x+s*.18,.27,.13),(x+s*.18,.55,.56)],.009,steel,smooth=False)
    # gate post, neighbour walls
    box(.32,.32,2.1,pale,(-4.85,-1.1,1.05),b=.03);tube([(-4.85,-1.1,2.1),(-4.85,-1.1,2.22)],.02,pale);box(7,.12,2.4,mat('nb','#8d8272',.95,var=['#a59a88','#746a5b'],vs=1,bump=.6,bs=12),(-8.7,.3,1.2),b=0);box(6,.12,2.0,pale,(8,.2,1.0),b=0);box(.26,.26,2.15,pale,(5.95,-.6,1.07),b=.03)
    for i in range(3):box(.2,.13,.27,mat('mt','#a5a9a4',.4,.4),(6.35+i*.26,.08,1.35),b=.02)
    # ---------- planting
    def leafmesh(L,wd,m,fold=.25,droop=.35,n=8,cut=0,wave=0):
        vs=[];fs=[]
        for i in range(n+1):
            t=i/n;w=wd*math.sin(pi*min(1,t**.8))**.75*(1 if i<n else 0)+.0005;a=t*droop*2;y=L*(math.sin(a)/(droop*2) if droop else t);z=-L*((1-math.cos(a))/(droop*2) if droop else 0)
            for s in(-1,-.5,0,.5,1):vs.append((s*w,y,z+abs(s)*w*fold+wave*math.sin(t*20+s*3)*w))
        for i in range(n):
            for s in range(4):a=i*5+s;fs.append((a,a+1,a+6,a+5))
        me=bpy.data.meshes.new('leaf');me.from_pydata(vs,[],fs);me.materials.append(m);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));return me
    def lv(n,c,v,r=.42):return mat(n,c,r,var=v,vs=2.5,tl=.3,coat=.15)
    pot=mat('pot','#a5502c',.8,var=['#bb6a42','#8c4022'],vs=4,bump=.3,bs=30);soil=mat('soil','#2a1a10',1,bump=1,bs=30)
    def potat(x,y,s=.2):
        lathe([(0,0),(s*.72,0),(s*.98,s*1.55),(s*1.1,s*1.55),(s*1.1,s*1.85),(s*.98,s*1.85),(s*.94,s*1.6)],pot,40,loc=(x,y,0));cyl(s*.95,.02,soil,(x,y,s*1.6))
        return s*1.6
    def spray(x,y,z,me,n,stem,tilt=(.25,.9),s=(.7,1.1),stm=None,r0=.03):
        for i in range(n):
            a=i*2.399+U(-.3,.3);k=(i+.5)/n;ti=tilt[0]+(tilt[1]-tilt[0])*k*U(.8,1.2);l=stem*U(.7,1.1)*(1.1-.4*k);d=V((math.cos(a)*math.sin(ti),math.sin(a)*math.sin(ti),math.cos(ti)));b=V((x+math.cos(a)*r0,y+math.sin(a)*r0,z));e=b+d*l
            if stem>.05:tube([b,b+V((0,0,l*.4))+d*l*.2,e],.008,stm,res=2)
            o=bpy.data.objects.new('lf',me);sc=U(*s);o.scale=(sc,)*3;q=d.to_track_quat('Y','Z').to_euler();o.location=e;o.rotation_euler=q;bpy.context.scene.collection.objects.link(o)
    stm=mat('stm','#5b8a35',.5);ban=leafmesh(.62,.13,lv('ban','#2f7a28',['#4c9a35','#23631f']),.22,.3);sd=leafmesh(.4,.075,lv('sd','#2c6d2a',['#468f38']),.25,.25);mon=leafmesh(.36,.17,lv('mon','#1f5e2b',['#35803a']),.12,.55,10,wave=.1);lime=leafmesh(.16,.055,lv('lime','#a3b32c',['#c9c94a','#6f9428']),.15,.5);grs=leafmesh(.3,.03,lv('grs','#3d8a35',['#6aa54a']),.3,.8);small=leafmesh(.11,.032,lv('small','#3f8335',['#6aa84c','#32692b']),.2,.4,6)
    for x,y,s,me,n,st in[(-2.98,-1.05,.19,ban,9,.75),(2.05,-1.3,.2,ban,10,.85),(-1.9,-1.65,.17,mon,14,.4),(-5.35,-3.3,.2,mon,15,.45),(-6.1,-2.8,.22,ban,8,.6),(-5.6,-4.1,.17,grs,26,.02),(-6.35,-4,.2,sd,14,.4),(-4.5,-2.1,.15,grs,24,.02)]:
        z=potat(x,y,s);spray(x,y,z,me,n,st,stm=stm)
    # yellow-green hedge + small fern pots
    def bushy(c,rad,me,n,sq=(1,1,1),hol=.6):
        for i in range(n):
            u=V((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized();r=U(hol,1);p=V(c)+V((u.x*rad*sq[0],u.y*rad*sq[1],u.z*rad*sq[2]))*r
            if p.z<.03:continue
            o=bpy.data.objects.new('lf',me);o.location=p;d=(u+V((U(-.7,.7),U(-.7,.7),U(-.3,.8)))).normalized();o.rotation_euler=d.to_track_quat('Y','Z').to_euler();s=U(.7,1.25);o.scale=(s,)*3;bpy.context.scene.collection.objects.link(o)
    bushy((-4.35,-1.15,.75),.42,lime,520,(.9,.7,1.5));bushy((-4.25,-.95,1.35),.3,small,260);bushy((5.3,-.9,.5),.45,small,420,(1.3,.7,.9));bushy((4.2,-.6,.3),.35,small,300,(1.4,.6,.8));bushy((4.75,-.35,1.15),.4,small,300,(.8,.4,1.3))
    for k in range(5):tube([(4.8,-.5,0),(4.75+U(-.2,.2),-.45,.7),(4.7+U(-.5,.5),-.4,1.5)],.014,dark)
    # wreath
    for i in range(170):
        a=U(0,2*pi);b=U(0,2*pi);rr=.2+.055*math.cos(b);p=V((-3.02+rr*math.cos(a),-.17+.05*math.sin(b),1.55+rr*math.sin(a)));o=bpy.data.objects.new('lf',small);o.location=p;o.scale=(.75,)*3;o.rotation_euler=V((-math.sin(a)+U(-.6,.6),U(-1,.1),math.cos(a)+U(-.6,.6))).to_track_quat('Y','Z').to_euler();bpy.context.scene.collection.objects.link(o)
    for i in range(60):o=bpy.data.objects.new('lf',small);o.location=(-.92+U(-.06,.06),-.2+U(-.04,.04),2.35-U(0,.75));o.scale=(.6,)*3;o.rotation_euler=(U(-2.2,-1),U(-.5,.5),U(0,6));bpy.context.scene.collection.objects.link(o)
    # lawn bed left
    box(2.6,3.2,.22,pale,(-6.1,-3.6,.06),b=.03);box(2.4,3,.02,mat('turf','#4a6b2a',1,var=['#6b8a3a','#38561f'],vs=5,bump=1,bs=60),(-6.1,-3.6,.18),b=0)
    blade=leafmesh(.09,.006,lv('blade','#5a8a34',['#7fa548']),.2,.5,3)
    for i in range(1500):o=bpy.data.objects.new('g',blade);o.location=(-6.1+U(-1.2,1.2),-3.6+U(-1.5,1.5),.18);o.rotation_euler=(U(.9,1.6),0,U(0,6.28));o.scale=(U(.6,1.3),)*3;bpy.context.scene.collection.objects.link(o)
    # palms
    bark=mat('bark','#7d5e3f',.92,var=['#b3946a','#56402b','#94744e'],vs=5,stretch=(1,1,7),bump=1,bs=14);frm=[]
    fmat=lv('palm','#33692a',['#5a8433','#23541e'],.38)
    for v in range(4):
        L=2.5+.2*v;vs=[];fs=[];N=64;dr=.75+.12*v
        def rc(t):a=t*dr*1.7;return V((0,L*math.sin(a)/(dr*1.7),-L*(1-math.cos(a))/(dr*1.7)))
        for i in range(N):
            t=.1+.9*i/N;p=rc(t);tn=(rc(min(1,t+.02))-rc(t-.02)).normalized();ll=.72*math.sin(pi*min(1,t*.88+.1))**.7*U(.88,1.08)
            for s in(-1,1):
                out=(V((s*1,0,0))*.88+tn*.62+V((0,0,.22))).normalized();up=V((0,0,1));b=len(vs);wd=.024
                for k in range(6):
                    q=k/5;c=p+out*ll*q+V((0,0,-1))*ll*(.5+.18*v)*q*q+V((0,0,U(-.01,.01)));w=wd*(1-q**2.2)+.001;vs+=[c-tn*w+up*.008,c,c+tn*w+up*.008]
                for k in range(5):
                    for z in range(2):a=b+k*3+z;fs.append((a,a+1,a+4,a+3))
        b=len(vs);S=6
        for i in range(17):
            t=i/16;p=rc(t);r=.03*(1-t*.85)
            for k in range(S):a=2*pi*k/S;vs.append((p.x+r*math.cos(a),p.y,p.z+r*math.sin(a)))
        rf=[(b+i*S+k,b+i*S+(k+1)%S,b+(i+1)*S+(k+1)%S,b+(i+1)*S+k) for i in range(16) for k in range(S)]
        me=bpy.data.meshes.new('fr');me.from_pydata(vs,[],fs+rf);me.materials.append(fmat);me.materials.append(stm);me.polygons.foreach_set('material_index',[0]*len(fs)+[1]*len(rf));me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));frm.append(me)
    def palm(x,y,h,lean,rad=.23,n=26,s=1,big=True):
        prof=[];k=int(h/.15);ax=lambda t:V((x+lean[0]*t*t,y+lean[1]*t*t,h*t));vs=[];fs=[];S=28;J=k*4
        for j in range(J+1):
            t=j/J;f=(j%4)/4;r=rad*(1.35-.5*min(1,t*5)-.12*t)*(1+(.17 if j%4==3 else .02+.05*f));c=ax(t)
            for i in range(S):a=2*pi*i/S;rr=r*(1+.045*noise.noise(V((i*.7,j*.5,x))));vs.append((c.x+rr*math.cos(a),c.y+rr*math.sin(a),c.z))
        for j in range(J):
            for i in range(S):q=(i+1)%S;fs.append((j*S+i,j*S+q,(j+1)*S+q,(j+1)*S+i))
        mesh(vs,fs,bark,True);top=ax(1)
        for i in range(n):
            t=i/n;o=bpy.data.objects.new('fr',frm[i%4]);el=1.15-1.75*t+U(-.1,.1);o.location=top+V((0,0,.12*(1-t)));o.rotation_euler=Euler((el,U(-.25,.25),i*2.399+U(-.2,.2)),'XYZ');o.scale=(s*U(.85,1.08),)*3;bpy.context.scene.collection.objects.link(o)
        for i in range(8):a=i*.785;ico(.09,mat('husk','#7a5a30',.9,bump=1,bs=20),2,.3,sc=(1,1,1.6),loc=(top.x+.2*math.cos(a),top.y+.2*math.sin(a),top.z-.05))
    palm(2.95,-2.55,5.5,(-.35,0),.2);palm(6.05,-2.9,5.0,(1.0,.3),.17);palm(-7.6,-3.4,5.0,(.7,.2),.2)
    peb=[ico(.05,mat('peb','#d9d6cb',.7,var=['#f1efe6','#aaa698'],vs=1.2,coord='Generated'),2,.35,1.3,i,(1.2,.9,.65)) for i in range(4)];[setattr(p,'location',(0,70,0)) for p in peb]
    for x,y,r in((3.05,-2.55,.95),(5.55,-2.7,.85)):
        lathe([(r-.12,0),(r,0),(r,.3),(r-.02,.33),(r-.12,.33),(r-.13,.2)],pale,80,loc=(x,y,0));cyl(r-.12,.02,soil,(x,y,.2),n=48)
        for i in range(520):a=U(0,6.283);q=math.sqrt(U(0,1))*(r-.16);dup(R.choice(peb),(x+q*math.cos(a),y+q*math.sin(a),.225+U(0,.05)),(U(0,6),U(0,6),U(0,6)),U(.6,1.2))
    # background trees
    leafc=[]
    for v,(c,vv) in enumerate([('#2f6326',['#4d8034','#234c1c']),('#3a7230',['#639544','#2b5522']),('#28551f',['#3f7230'])]):
        base=leafmesh(.085,.024,lv('tl%d'%v,c,vv,.5),.2,.4,4);vs=[];fs=[];bv=[q.co.copy() for q in base.vertices];bf=[tuple(q.vertices) for q in base.polygons]
        for i in range(105):
            M=Matrix.Translation(V((R.gauss(0,.18),R.gauss(0,.18),R.gauss(0,.13))))@Euler((U(-1,.6),U(-.6,.6),U(0,6.28))).to_matrix().to_4x4()@Matrix.Scale(U(.8,1.5),4);o=len(vs);vs+=[M@q for q in bv];fs+=[tuple(o+k for k in f) for f in bf]
        me=bpy.data.meshes.new('cl');me.from_pydata([tuple(q) for q in vs],[],fs);me.materials.append(base.materials[0]);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));leafc.append(me)
    def tree(x,y,h,blobs,k,dens=70,trunk=.16):
        tube([(x,y,0),(x+U(-.2,.2),y,h*.35),(x+U(-.3,.3),y,h*.7)],trunk,bark)
        for bx,by,bz,br in blobs:
            tube([(x,y,h*.3),(x+bx*.5,y+by*.5,h*.45+(bz-h*.45)*.4),(x+bx,y+by,bz)],trunk*.35,bark)
            for i in range(int(dens*br*br)):
                u=V((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized();r=br*U(.55,1.02)*(1+.25*noise.noise(u*2+V((bx,by,bz))));o=bpy.data.objects.new('cl',leafc[k]);o.location=(x+bx+u.x*r,y+by+u.y*r,bz+u.z*r*.75);o.rotation_euler=(U(-.5,.5),U(-.5,.5),U(0,6.28));o.scale=(U(.9,1.6),)*3;bpy.context.scene.collection.objects.link(o)
    tree(-6.6,-.6,4.2,[(0,0,4.1,1.5),(-1.3,.2,3.5,1.3),(1.1,.3,4.0,1.15),(.3,-.4,5.2,1.1),(-1,.4,5,1.2),(1.5,.4,3.1,.8)],0,95,.2)
    tree(-2.2,6.5,5,[(0,0,5.1,1.0),(1.1,0,4.9,.7),(-.9,0,4.8,.7)],1,60,.08)
    for x,y,z,r,k in((8.2,3.5,4,2.0,2),(10.5,4,4.4,2.2,0),(6.4,6,4.5,1.6,1),(3.2,8,4.7,1.5,2),(0,9,4.4,1.3,1),(-5,8,4.2,1.7,2),(-9.5,3,4,2.2,1),(8.0,.8,2.6,1.1,0),(-10.5,-1.5,3,1.8,2),(12,0,3.4,2,1),(-7.5,5,2.2,2,0),(-4.6,5,2.4,1.5,1),(6.8,2.5,2.2,1.6,2)):tree(x,y,z*.9,[(0,0,z,r),(r*.7,.2,z-.5,r*.7),(-r*.7,.1,z-.4,r*.7)],k,42,.12)
    # fallen leaves
    dry=leafmesh(.1,.026,mat('dry','#a9792f',.7,var=['#7d5a24','#c49a4a'],vs=1),.2,.9,5)
    for i in range(90):o=bpy.data.objects.new('d',dry);o.location=(U(-6,7),U(-6.5,-1),.012);o.rotation_euler=(U(-.2,.2),U(-.3,.3),U(0,6.28));o.scale=(U(.6,1.2),)*3;bpy.context.scene.collection.objects.link(o)
    # ---------- the hero latte on the counter
    root=bpy.data.objects.new('drink',None);add(root,loc=(.58,-.64,Z+.0052),rot=(0,0,.4));root.scale=(.0115,)*3
    parts=drinks.build('latte',False);one=drinks.body('tumbler',1.32,6.7,MATS.get('L') or bpy.data.materials['L'])   # one liquid, no seams between layers
    for nm,obs,_ in parts:
        if nm in('Condensed milk','Almond or fresh milk','Espresso'):
            for o in obs:bpy.data.objects.remove(o)
            continue
        for o in obs:
            if not o.parent:o.parent=root
    one.parent=root;bs=one.data.materials[0].node_tree.nodes['Principled BSDF'];bs.inputs['Subsurface Scale'].default_value=.003;bs.inputs['Subsurface Weight'].default_value=.15
    # ---------- light
    for o in bpy.context.scene.objects:
        if o.type in('MESH','CURVE') and o.data.materials and o.data.materials[0] and o.data.materials[0].name in('bulb','pb','rat'):o.visible_glossy=False   # no stray lamp spots on the counter
    s=bpy.context.scene;wdr=bpy.data.worlds.new('w');s.world=wdr;wdr.use_nodes=True;N=wdr.node_tree.nodes;L=wdr.node_tree.links;bg=N['Background']
    sky=N.new('ShaderNodeTexSky');sky.sky_type='MULTIPLE_SCATTERING';sky.sun_disc=False;sky.air_density=1.1;sky.aerosol_density=.6
    tc=N.new('ShaderNodeTexCoord');se=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Generated'],se.inputs[0]);mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(2.2,2.2,5);mp.inputs['Location'].default_value=(.9,.3,.55);L.new(tc.outputs['Generated'],mp.inputs[0]);n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.7;n.inputs['Detail'].default_value=9;n.inputs['Roughness'].default_value=.52;L.new(mp.outputs[0],n.inputs['Vector']);r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.53;r.color_ramp.elements[1].position=.7;L.new(n.outputs[0],r.inputs[0])
    mx=N.new('ShaderNodeMix');mx.data_type='RGBA';L.new(r.outputs[0],mx.inputs[0]);L.new(sky.outputs[0],mx.inputs[6]);L.new(mx.outputs[2],bg.inputs[0])
    kl=bpy.data.lights.new('key','AREA');kl.size=.5;kl.color=(1,.8,.58);ko=bpy.data.objects.new('key',kl);add(ko);aim(ko,(-.05,-1.5,1.9),(.58,-.64,1.12));kl.spread=1.4;kl.specular_factor=.12
    sun=bpy.data.lights.new('sun','SUN');sun.angle=.012;sun.specular_factor=.3;so=bpy.data.objects.new('sun',sun);add(so)
    return dict(key=kl,sky=sky,cloud=mx.inputs[7],bg=bg,sun=sun,so=so,pl=PL,bulb=MATS['bulb'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'],pb=MATS['pb'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'])
def sm(a,b,x):x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)
def lerp(a,b,t):return a+(b-a)*t
def look(L,t):
    """t 0 afternoon .. 1 dusk"""
    s=bpy.context.scene;el=lerp(math.radians(33),math.radians(1.5),sm(0,1,t));az=lerp(-.62,-1.15,t)  # from front-left
    L['key'].energy=lerp(0,3.2,sm(.6,1,t));L['sky'].sun_elevation=el;L['sky'].sun_rotation=pi+az*-1;L['bg'].inputs[1].default_value=lerp(.17,.36,sm(.35,1,t))
    d=V((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(max(el,.06))));L['so'].rotation_euler=d.to_track_quat('Z','Y').to_euler()
    k=sm(.45,1,t);L['sun'].energy=lerp(6.2,.12,sm(.1,.95,t));L['sun'].color=(1,lerp(.87,.5,sm(.1,.9,t)),lerp(.68,.24,sm(.1,.9,t)))
    c=(lerp(9,1.6,sm(.2,1,t)),lerp(9.2,.85,sm(.2,1,t)),lerp(9.6,.8,sm(.2,1,t)));L['cloud'].default_value=(*c,1)
    for p in L['pl']:p.energy=lerp(9,20,k)
    L['bulb'].default_value=lerp(5,42,k);L['pb'].default_value=lerp(8,16,k);s.view_settings.exposure=lerp(.18,.7,k);s.view_settings.look='AgX - Medium High Contrast'

def path(t,port=False):
    """camera: position, target, lens, dof"""
    if port: K=[(0,(.2,-15.2,1.7),(.35,0,2.75),36),(.3,(.45,-10.5,1.62),(.45,0,2.2),36),(.62,(.72,-4.6,1.48),(.52,-.3,1.5),36),(.86,(.78,-1.75,1.32),(.58,-.6,1.17),42),(1,(.74,-1.36,1.265),(.58,-.64,1.115),50)]
    else: K=[(0,(0,-14.6,1.7),(0,0,2.55),35),(.3,(.3,-10,1.62),(.15,0,2.15),35),(.62,(.75,-4.5,1.48),(.5,-.3,1.52),36),(.86,(.8,-1.75,1.31),(.5,-.6,1.18),42),(1,(.75,-1.3,1.24),(.49,-.64,1.125),50)]
    ks=[k[0] for k in K]
    def f(vals):  # monotone cubic
        import numpy as np
        x=np.array(ks);y=np.array(vals,float);h=np.diff(x);d=np.diff(y)/h;m=np.zeros(len(x))
        for i in range(1,len(x)-1):m[i]=0 if d[i-1]*d[i]<=0 else 2*d[i-1]*d[i]/(d[i-1]+d[i])
        m[0]=d[0]*.4;m[-1]=0;i=min(len(h)-1,int(np.searchsorted(x,t,side='right')-1));u=(t-x[i])/h[i]
        return (2*u**3-3*u**2+1)*y[i]+(u**3-2*u**2+u)*h[i]*m[i]+(-2*u**3+3*u**2)*y[i+1]+(u**3-u**2)*h[i]*m[i+1]
    p=[f([k[1][a] for k in K]) for a in range(3)];q=[f([k[2][a] for k in K]) for a in range(3)];return p,q,f([k[3] for k in K])
def pose(c,L,t,port=False):
    p,q,l=path(t,port);aim(c,p,q);c.data.lens=l;c.data.sensor_fit='VERTICAL' if port else 'HORIZONTAL';c.data.sensor_height=36 if port else 24
    look(L,sm(.18,.95,t));c.data.dof.use_dof=t>.45;c.data.dof.aperture_fstop=lerp(8,1.1,sm(.5,1,t));c.data.dof.focus_distance=(V(p)-V((.58,-.66,1.11))).length
