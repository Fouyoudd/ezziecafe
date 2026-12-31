"""The little café that stands on the map, seen from above on a round base. usage: python mini.py [scale] [samples] -> out/mini.png"""
import sys;SC=float(sys.argv[1]) if len(sys.argv)>1 else 1;SPP=int(sys.argv[2]) if len(sys.argv)>2 else 40;sys.argv=['pop.py','d','.1','1','none']
from pop import *
for o in s.objects:
    if o.type in('MESH','CURVE','FONT'):
        n=TAG.get(o.name,'back');m=o.matrix_world.translation;q=[o.matrix_world@V(k) for k in o.bound_box];x=sum(k.x for k in q)/8
        far=n=='back' or n=='palm' and x<-4 or n=='yard' and x<-4.9 or o.name.startswith('lf') and m.x<-4.9;o.hide_render=far;o.visible_camera=True
cyl(6.7,.5,mat('base','#b9a274',.85,var=['#c9b487','#a68e60'],vs=1.2,bump=.35,bs=14),(.3,-.9,-.26),n=128,b=.12);cyl(7.0,.35,mat('basew','#8a5327',.45,var=['#b57a42','#6f3f1c'],vs=.5,stretch=(1,6,1),coat=.3),(.3,-.9,-.6),n=128,b=.1)
s.render.resolution_x,s.render.resolution_y=int(760*SC),int(700*SC);s.cycles.samples=SPP;c.data.sensor_fit='HORIZONTAL';c.data.lens=50;aim(c,(-9,-25,17.5),(.3,-.4,1.9));L['bg'].inputs[1].default_value=.3;s.view_settings.exposure=.45;shot(HERE+'/out/mini.png');print('MINI')
