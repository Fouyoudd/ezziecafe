"""Drinks modelled from the cafe's posters. 1 unit = 1 cm. build(id) -> list of (name, [objects], offset)"""
from common import *
def liquid(name,stops,amp=.8,ns=(.7,.7,.45),speck=None,h=9,rough=.18,clear=0,swirl=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF']
    tc=N.new('ShaderNodeTexCoord');se=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Object'],se.inputs[0])
    mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=ns;L.new(tc.outputs['Object'],mp.inputs[0])
    n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1;n.inputs['Detail'].default_value=5;n.inputs['Roughness'].default_value=.55;n.inputs['Distortion'].default_value=1.6;L.new(mp.outputs[0],n.inputs['Vector'])
    a=N.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=amp*2;L.new(n.outputs[0],a.inputs[0]);s=N.new('ShaderNodeMath');s.operation='ADD';s.inputs[1].default_value=-amp;L.new(se.outputs[2],s.inputs[0]);L.new(s.outputs[0],a.inputs[2])
    d=N.new('ShaderNodeMath');d.operation='DIVIDE';d.inputs[1].default_value=h;L.new(a.outputs[0],d.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;r.color_ramp.interpolation='EASE'
    e[0].position=stops[0][0];e[0].color=hexc(stops[0][1]);e[1].position=stops[-1][0];e[1].color=hexc(stops[-1][1])
    for p,c in stops[1:-1]:e.new(p).color=hexc(c)
    L.new(d.outputs[0],r.inputs[0]);out=r.outputs[0]
    if speck:
        v=N.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=speck[1];wn=N.new('ShaderNodeTexNoise');wn.inputs['Scale'].default_value=speck[1]*.9;wn.inputs['Detail'].default_value=4;L.new(tc.outputs['Object'],wn.inputs['Vector']);vm=N.new('ShaderNodeMixRGB');vm.blend_type='ADD';vm.inputs[0].default_value=.55;L.new(tc.outputs['Object'],vm.inputs[1]);L.new(wn.outputs[1],vm.inputs[2]);L.new(vm.outputs[0],v.inputs['Vector']);g=N.new('ShaderNodeValToRGB');g.color_ramp.elements[0].position=speck[2];g.color_ramp.elements[0].color=(1,1,1,1);g.color_ramp.elements[1].position=speck[2]+.06;g.color_ramp.elements[1].color=(0,0,0,1);L.new(v.outputs[0],g.inputs[0])
        x=N.new('ShaderNodeMix');x.data_type='RGBA';L.new(g.outputs[0],x.inputs[0]);L.new(out,x.inputs[6]);x.inputs[7].default_value=hexc(speck[0]);out=x.outputs[2]
    if swirl:
        w=N.new('ShaderNodeTexWave');w.wave_type='BANDS';w.bands_direction='DIAGONAL';w.inputs['Scale'].default_value=.115;w.inputs['Distortion'].default_value=9;w.inputs['Detail'].default_value=2.5;w.inputs['Detail Scale'].default_value=.55;L.new(tc.outputs['Object'],w.inputs['Vector']);g=N.new('ShaderNodeValToRGB');g.color_ramp.elements[0].position=.8;g.color_ramp.elements[1].position=.9;L.new(w.outputs[1],g.inputs[0]);x=N.new('ShaderNodeMix');x.data_type='RGBA';L.new(g.outputs[0],x.inputs[0]);L.new(out,x.inputs[6]);x.inputs[7].default_value=hexc(swirl);out=x.outputs[2]
    L.new(out,b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;b.inputs['Subsurface Weight'].default_value=.35;b.inputs['Subsurface Radius'].default_value=(1,.6,.35);b.inputs['Subsurface Scale'].default_value=.35;b.inputs['Coat Weight'].default_value=.4
    if clear:b.inputs['Transmission Weight'].default_value=clear;b.inputs['Subsurface Weight'].default_value=0;b.inputs['IOR'].default_value=1.33;seethru(m,.9)
    return m
def seethru(m,k=.93):
    """let light pass through to what is inside (fast, clean fake caustics)"""
    if m.get('st'):return m
    m['st']=1;N=m.node_tree.nodes;L=m.node_tree.links;o=N['Material Output'];src=o.inputs[0].links[0].from_socket
    lp=N.new('ShaderNodeLightPath');mx=N.new('ShaderNodeMath');mx.operation='MAXIMUM';L.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]);L.new(lp.outputs['Is Diffuse Ray'],mx.inputs[1])
    t=N.new('ShaderNodeBsdfTransparent');t.inputs[0].default_value=(k,k,k,1);x=N.new('ShaderNodeMixShader');L.new(mx.outputs[0],x.inputs[0]);L.new(src,x.inputs[1]);L.new(t.outputs[0],x.inputs[2]);L.new(x.outputs[0],o.inputs[0]);return m
def glassm():return seethru(mat('glass','#ffffff',.0,trans=1,ior=1.45))
def icem():return seethru(mat('ice','#f6fbfd',.06,trans=.95,ior=1.31,bump=.35,bs=1.4))
SH={'tumbler':dict(o=[(0,0),(1.9,0),(2.5,.12),(3.1,.9),(3.55,2.6),(3.75,4.6),(3.7,6.6),(3.5,8.1),(3.46,8.3)],i=[(3.32,8.3),(3.34,8.0),(3.42,6.6),(3.36,4.6),(3.1,3.1),(2.5,2.0),(1.5,1.45),(0,1.3)]),
    'tall':dict(o=[(0,0),(2.45,0),(2.62,.1),(2.68,.4),(3.2,12.4),(3.2,12.6)],i=[(3.03,12.6),(3.02,12.3),(2.5,1.0),(2.3,.75),(0,.7)]),
    'pet':dict(o=[(0,.35),(2.1,.35),(2.3,0),(2.75,0),(2.85,.25),(2.9,.9),(3.55,9.2),(3.62,9.25),(3.62,9.8),(3.72,9.9),(3.9,11.2),(4.1,11.25),(4.12,11.45)],i=[(4.0,11.45),(3.98,11.32),(3.82,11.2),(3.64,9.95),(3.54,9.8),(3.5,9.2),(2.82,.9),(2.7,.45),(0,.45)])}
def inner(k):
    i=sorted(SH[k]['i'],key=lambda q:q[1]);return lambda z:np.interp(z,[q[1] for q in i],[q[0] for q in i])
def body(k,z0,z1,m,wob=0,n=96):
    f=inner(k);zs=np.linspace(z0,z1,28);p=[(0,z0)]+[(max(.001,float(f(z))+.02),float(z)) for z in zs]+[(0,z1)]
    o=lathe(p,m,n);e=o.modifiers.new('e','EDGE_SPLIT');e.split_angle=.7;return o
def cube(s,loc,seed):
    o=box(s,s,s*.92,icem(),loc=loc,rot=(U(-.6,.6),U(-.6,.6),U(0,3)),b=s*.17);o.modifiers['b'].segments=5;return o
def ice(z,r,n=6,s=2.3):
    return [cube(s*U(.85,1.08),(math.cos(i*2.4)*r*(.35+.65*(i%3>0)),math.sin(i*2.4)*r*(.35+.65*(i%3>0)),z+(i%3)*.55),i) for i in range(n)]
def straw(z0,z1,x=1.2,lean=.17,bend=0):
    m=mat('straw','#0e0f0f',.35);o=lathe([(.36,0),(.36,z1-z0),(.29,z1-z0),(.29,0)],m,32,loc=(x,.3,z0),rot=(0,lean,0));return [o]
def coaster(c):return cyl(4.6,.5,mat('coast'+c,c,.45,bump=.1,bs=3),loc=(0,0,-.26),n=96,b=.18)
def drops(k,z0,z1,n=130):
    f=dict(o=SH[k]['o']);o=sorted(f['o'],key=lambda q:q[1]);ob=ico(1,seethru(mat('drop','#ffffff',.0,trans=1,ior=1.33)),2);ob.scale=(.0001,)*3;res=[]
    for _ in range(n):
        z=U(z0,z1);a=U(0,2*pi);r=float(np.interp(z,[q[1] for q in o],[q[0] for q in o]));s=U(.03,.1)*(1 if U(0,1)<.85 else 1.6);res.append(dup(ob,(math.cos(a)*r,math.sin(a)*r,z),(0,0,a),(s*.5,s,s*U(1,1.5))))
    return res+[ob]
def crumbs(c,n,r,z,s=.4,dome=0,m=None):
    m=m or mat('crumb'+c,c,.85,bump=.6,bs=3);b=[ico(1,m,2,.7,1.6,i,(1,.8,.6)) for i in range(4)];[setattr(x,'scale',(.0001,)*3) for x in b];res=b[:]
    for _ in range(n):
        a=U(0,2*pi);q=math.sqrt(U(0,1))*r;res.append(dup(R.choice(b),(math.cos(a)*q,math.sin(a)*q,z+dome*(1-(q/r)**2)),(U(0,6),U(0,6),U(0,6)),s*U(.35,1.1)))
    return res
def cup(k):return lathe(SH[k]['o']+SH[k]['i'],glassm(),128)
def lemon(loc,rot):
    p=bpy.data.objects.new('lemon',None);add(p,loc=loc,rot=rot);r=[p]
    r.append(cyl(2.15,.45,mat('rind','#f0a500',.4,bump=.5,bs=9),n=64,b=.12,parent=p));r.append(cyl(1.98,.48,mat('pith','#fbf3cf',.5),n=64,b=.02,parent=p))
    m=mat('pulp','#f3b90c',.18,var=['#f9d64a'],vs=2.4,sss=.5,coat=.5)
    for i in range(9):
        a0=i*2*pi/9+.05;a1=(i+1)*2*pi/9-.05;pts=[(.18*math.cos((a0+a1)/2),.18*math.sin((a0+a1)/2))]+[(1.82*math.cos(a0+(a1-a0)*t/8),1.82*math.sin(a0+(a1-a0)*t/8)) for t in range(9)];n=len(pts)
        o=mesh([(x,y,-.26) for x,y in pts]+[(x,y,.26) for x,y in pts],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)],m,parent=p);bev(o,.09)
        r.append(o)
    return r
def berry(loc,s,rot=(0,0,0)):
    o=lathe(smoothp([(0,-1.2),(.35,-1.05),(.85,-.2),(.95,.5),(.6,.95),(0,1)]),mat('berry','#c4141c',.22,var=['#e23327'],vs=1.5,coat=.6,bump=.5,bs=5),40,loc=loc,rot=rot);o.scale=(s,)*3;return o
def avo(loc,rot,pit=True):
    p=bpy.data.objects.new('avo',None);add(p,loc=loc,rot=rot);pr=smoothp([(0,-3.3),(1.9,-3.1),(2.6,-1.4),(2.1,.6),(1.35,2.4),(.8,3.5),(0,3.8)]);r=[p]
    def half(sc,m,off):
        n=32;L=len(pr);vs=[];fs=[]
        for i in range(n+1):
            a=pi*i/n
            for x,z in pr:vs.append((x*sc*math.cos(a),x*sc*math.sin(a)+off,z*sc))
        for i in range(n):
            for q in range(L-1):fs.append((i*L+q,(i+1)*L+q,(i+1)*L+q+1,i*L+q+1))
        cap=[i for i in range(L)][::-1]+[n*L+i for i in range(L)];return mesh(vs,fs+[tuple(cap)],m,True,parent=p)
    sk=half(1,mat('askin','#1d3312',.5,var=['#2f4a1c'],vs=2,bump=1,bs=4),0);r.append(sk)
    n=len(pr);gm=liquid('aflesh',[(0,'#e9dc86'),(1,'#e9dc86')])
    fm=bpy.data.materials.new('afl');fm.use_nodes=True;N=fm.node_tree.nodes;L=fm.node_tree.links;at=N.new('ShaderNodeAttribute');at.attribute_name='rim';rp=N.new('ShaderNodeValToRGB');e=rp.color_ramp.elements;e[0].color=hexc('#efe39a');e[0].position=.45;e[1].color=hexc('#7ea02f');e[1].position=1;L.new(at.outputs['Fac'],rp.inputs[0]);L.new(rp.outputs[0],N['Principled BSDF'].inputs[0]);N['Principled BSDF'].inputs['Roughness'].default_value=.38;N['Principled BSDF'].inputs['Subsurface Weight'].default_value=.3
    vs=[];rim=[]
    for j in range(9):
        t=j/8*.955
        for x,z in pr+[(-x,z) for x,z in pr[::-1]]:vs.append((x*t,-.03-.1*(1-t*t),z*t));rim.append(j/8)
    M=2*n;fs=[(j*M+q,j*M+(q+1)%M,(j+1)*M+(q+1)%M,(j+1)*M+q) for j in range(8) for q in range(M)];o=mesh(vs,fs,fm,True,parent=p);at=o.data.attributes.new('rim','FLOAT','POINT');at.data.foreach_set('value',rim);r.append(o)
    if pit:r.append(ico(1.28,mat('pit','#5a2f16',.35,var=['#7d4722'],vs=1.5,bump=.2,coat=.3),4,.04,sc=(1,.8,1.08),loc=(0,-.1,-1.25),parent=p))
    return r
def build(id,side=True):
    G=lambda k,n=110:[cup(k)]+drops(k,1.5,7.6 if k!='tall' else 11.5,n)
    if id=='latte':
        m=liquid('L',[(.12,'#ecd9bb'),(.38,'#dcbd92'),(.55,'#ad733f'),(.78,'#6b3614')],1.7,(.42,.42,.3),h=8)
        P=[('Glass',G('tumbler')+[coaster('#8fc4a9')],0),('Condensed milk',[body('tumbler',1.32,2.7,m)],0),('Almond or fresh milk',[body('tumbler',2.7,4.9,m)],0),('Espresso',[body('tumbler',4.9,6.7,m)],0),('Ice',ice(6.2,1.7,6,2.1),0),('',straw(2.2,13,.9,.2),0)]
    if id=='icedcoffee':
        m=liquid('C',[(.1,'#160803'),(.6,'#2a1006'),(.76,'#5b2c12'),(.92,'#c79a66')],.9,(.5,.5,.35),h=7.4)
        P=[('Glass',G('tumbler')+[coaster('#8fc4a9')],0),('Brewed coffee',[body('tumbler',1.32,5.1,m)],0),('Milk',[body('tumbler',5.1,6.7,m)],0),('Ice',ice(6.2,1.7,6,2.1),0),('',straw(2.2,13,.9,.2),0)]
    if id=='matcha':
        m=liquid('M',[(.06,'#d9597e'),(.24,'#e8799a'),(.38,'#fbeee9'),(.52,'#f4f3e2'),(.66,'#6f9a34'),(.85,'#3f7015')],.95,(.6,.6,.4),h=11.2)
        P=[('Glass',G('tall',150),0),('Strawberry',[body('tall',.72,3.6,m)],0),('Fresh milk',[body('tall',3.6,6.6,m)],0),('Matcha',[body('tall',6.6,10.5,m)],0),('Ice',ice(10.1,1.35,5,1.95),0)]
    if id=='oreo':
        m=liquid('O',[(0,'#75665f'),(.5,'#94867f'),(1,'#83756e')],1,(.6,.6,.5),('#120b09',2.6,.3),h=10,rough=.4,swirl='#2a0f04')
        nm=mat('nut','#331507',.2,coat=.7);f=inner('pet');dr=[]
        for i in range(0):
            a=i*.7+U(-.15,.15);zt=9;l=U(3,7);pts=[((f(zt-l*t)-.08)*math.cos(a+.5*math.sin(t*4+i)*.2),(f(zt-l*t)-.08)*math.sin(a+.5*math.sin(t*4+i)*.2),zt-l*t) for t in np.linspace(0,1,8)];dr.append(tube(pts,U(.2,.4),nm))
        P=[('Cup',G('pet',150),0),('Cookies and cream',[body('pet',.5,9.1,m)],0),('Nutella',dr+[tube([(2.1*t*math.cos(t*14),2.1*t*math.sin(t*14),9.2) for t in np.linspace(.15,1.4,40)],.22,nm)],0),('Crushed cookies',crumbs('#0b0605',190,3.1,9.3,.62,.9),0)]
    if id=='avocado':
        m=liquid('A',[(0,'#8fae2f'),(.5,'#a7c043'),(1,'#9ab939')],1,(.5,.5,.5),('#5f7f1e',2.3,.16),h=11,rough=.35)
        top=[lathe(smoothp([(0,.35),(.8,.55),(1.4,.35),(2.1,.75),(2.9,.35),(3.6,0),(3.6,-.4)]),m,64,loc=(0,0,10.3))]
        g=glassm();dome=lathe([(4.35,11.2),(4.4,11.5),(4.2,11.75),(3.95,11.85),(3.85,12.4),(3.55,13.6),(2.9,14.7),(2,15.4),(1.1,15.6),(1.05,15.6),(1.05,15.52),(1.95,15.3),(2.82,14.62),(3.46,13.55),(3.76,12.4),(3.86,11.8),(4.1,11.65),(4.28,11.45),(4.25,11.2)],g,96)
        s=[];
        if side:s=avo((-5.4,-1.2,2.35),(-.62,.0,.5))+avo((6.1,-1.9,2.55),(-.45,1.2,-.45),False)
        P=[('Cup',G('pet',150)+s,0),('Fresh avocado',[body('pet',.5,6.4,m)],0),('Milk and ice',[body('pet',6.4,10.3,m)]+top,0),('Dome lid',[dome],0),('',straw(3,19,.35,.07),0)]
    if id=='soda':
        m=liquid('S',[(.1,'#cf1a1e'),(.3,'#ec4526'),(.6,'#fb7f38'),(.95,'#ffb469')],1,(.5,.5,.35),h=7.4,rough=.05,clear=.72)
        be=[berry((math.cos(i*2.2)*2.2,math.sin(i*2.2)*2.2,2.7+(i%3)*1.35),.75,(U(0,3),U(0,3),0)) for i in range(6)]
        P=[('Glass',G('tumbler')+[coaster('#8d8a84')],0),('Strawberry syrup',[body('tumbler',1.32,3,m)],0),('Fresh strawberries',be,0),('Soda water',[body('tumbler',3,6.6,m)],0),('Ice',ice(6.2,1.7,6,2.1),0),('Fresh lemon',lemon((-2.6,-1.5,8.7),(1.15,.35,-.35)),0),('',straw(2.2,13,.9,.2),0)]
    return P
