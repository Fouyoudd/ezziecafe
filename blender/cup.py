"""The iced latte on a round wooden table, turning once around. usage: python cup.py [scale] [samples] [frames] [only...] -> out/cup_00.png ..."""
import sys,os;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);os.chdir(HERE)
A=sys.argv[1:];sys.argv=sys.argv[:1];from dr_render import *;from drinks import liquid;import time
sc=float(A[0]) if A else 1;spp=int(A[1]) if len(A)>1 else 60;N=int(A[2]) if len(A)>2 else 24
reset();MATS.clear();R.seed(11);s=setup(int(560*sc),int(760*sc),spp);s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('T','4'))
bpy.data.objects.remove(bpy.data.objects['floor']);s.view_settings.exposure=.35
root=bpy.data.objects.new('turn',None);add(root)
for nm,obs,_ in drinks.build('latte',False):
    for o in obs:
        if nm in('Condensed milk','Almond or fresh milk','Fresh or almond milk','Espresso'):bpy.data.objects.remove(o);continue
        if not o.parent:o.parent=root
# one liquid without seams: condensed milk, fresh milk, then dark espresso running down into it
L1=liquid('L1',[(0,'#f0dcae'),(.2,'#fbf1dc'),(.42,'#f7e6cb'),(.56,'#c98a4e'),(.7,'#7a3d16'),(.84,'#4a1f0b'),(1,'#5d2c12')],1.5,(.5,.5,.22),h=7.2,rough=.12);b=drinks.body('tumbler',1.32,6.9,L1);b.parent=root
wood=mat('table','#8a5327',.38,var=['#b57a42','#6f3f1c','#a0662f'],vs=.16,stretch=(1,7,1),bump=.25,bs=1.2,coat=.35);cyl(8.6,1.2,wood,(0,0,-.68),n=128,b=.3)
cam=camera((0,-52,19),(0,0,4.6),70);aim(cam,(0,-50,17),(0,0,4.7));os.makedirs('out',exist_ok=True)
for i in ([int(x) for x in A[3:]] or range(N)):root.rotation_euler=(0,0,2*pi*i/N);t=time.time();shot(os.path.abspath(f'out/cup_{i:02d}.png'));print('CUP',i,round(time.time()-t),flush=True)
