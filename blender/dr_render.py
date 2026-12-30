import sys;sys.path.insert(0,'.')
from common import *;import drinks,json,os
def setup(w,h,spp):
    s=cyc(w,h,spp,True,.03);wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;N=wd.node_tree.nodes;L=wd.node_tree.links
    # soft studio gradient, seen by reflections and refraction
    tc=N.new('ShaderNodeTexCoord');se=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Generated'],se.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].color=hexc('#5b5347');e[1].color=hexc('#f3f1e6');e[0].position=.35;e[1].position=.95
    mr=N.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1;L.new(se.outputs[2],mr.inputs[0]);L.new(mr.outputs[0],r.inputs[0]);L.new(r.outputs[0],N['Background'].inputs[0]);N['Background'].inputs[1].default_value=.75
    def area(loc,sz,p,c,szy=None):
        l=bpy.data.lights.new('a','AREA');l.size=sz;l.energy=p;l.color=hexc(c)[:3]
        if szy:l.shape='RECTANGLE';l.size_y=szy
        o=bpy.data.objects.new('a',l);s.collection.objects.link(o);aim(o,loc,(0,0,6))
    area((-26,-14,30),16,26000,'#fff0d8');area((24,-6,14),7,7000,'#ffe9cf',26);area((4,28,22),22,17000,'#f3fff6')
    f=mesh([(-80,-80,-.55),(80,-80,-.55),(80,80,-.55),(-80,80,-.55)],[(0,1,2,3)],mat('fl','#8fa690',.8));f.is_shadow_catcher=True;f.name='floor'
    s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.15
    return s
def ez(t):return t*t*(3-2*t)
if __name__=='__main__':
    mode=sys.argv[1];ids=sys.argv[2].split(',')
    for id in ids:
        reset();MATS.clear();R.seed(hash(id)%1 or len(id)*7);
        if mode=='test':s=setup(420,480,40)
        elif mode=='thumb':s=setup(624,528,140)
        else:s=setup(480,640,30)
        P=drinks.build(id,mode!='seq');cam=camera((0,-40,17),(0,0,6),60)
        if mode in('test','thumb'):
            zc,d={'tumbler':(5.3,43)}.get('tumbler' if id in('latte','icedcoffee','soda') else '',(6.3,48));
            if id=='avocado':zc,d=8.2,63
            aim(cam,(0,-d*.95,zc+d*.31),(0,0,zc));cam.data.lens=78
            shot(os.path.abspath(f'out/{mode}_{id}.png'))
        else:
            n=int(sys.argv[3]);H=0;off=[];cur=0;info=[]
            tops=[]
            for i,(nm,obs,_) in enumerate(P):
                bpy.context.view_layer.update();zs=[(o.matrix_world@V(c)).z for o in obs if o.type in('MESH','CURVE') and o.scale.x>.001 for c in o.bound_box];tops.append((min(zs),max(zs)))
            GT=tops[0][1]if id!='avocado' else 11.5
            base=[[o.location.copy() for o in obs if not o.parent] for _,obs,_ in P];free=[[o for o in obs if not o.parent] for _,obs,_ in P]
            z=GT+1.4
            for i in range(len(P)):
                if i==0:off.append(0);continue
                if P[i][0]=='':off.append(off[-1]+1.2);continue
                lo,hi=tops[i];off.append(max(0,z-lo));z=max(z,z+hi-lo)+1.3
            HT=max(tops[i][1]+off[i] for i in range(len(P)))
            H0=max(t[1] for t in tops)
            for k in range(n):
                p=f'out/seq/{id}_{k:02d}.png'
                t=k/(n-1);u=ez(t)
                for i in range(len(P)):
                    q=ez(min(1,max(0,t*1.35-.35*(1-i/len(P)))))  # top parts leave first
                    for o,b in zip(free[i],base[i]):o.location=b+V((0,0,off[i]*q))
                top=H0+(HT-H0)*u;zc=top/2-.2;d=max(top+2.4,14)*2.72;an=t*.9-.1
                aim(cam,(math.sin(an)*d*.95,-math.cos(an)*d*.95,zc+d*.27),(0,0,zc));cam.data.lens=85
                bpy.context.view_layer.update()
                from bpy_extras.object_utils import world_to_camera_view as wc
                if k==n-1:
                    for i,(nm,obs,_) in enumerate(P):
                        if nm:
                            c=wc(s,cam,V((0,0,(tops[i][0]+tops[i][1])/2+off[i])));info.append([nm,round(1-c.y,3)])
                    json.dump(info,open(f'out/seq/{id}.json','w'))
                if not os.path.exists(p):shot(os.path.abspath(p))
