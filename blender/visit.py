"""Two matching pictures for the Visit section: afternoon and evening. usage: python visit.py"""
import sys;sys.argv=[sys.argv[0],'d']
from keys import *
L=scene();s=cyc(1920,1080,32,False,.04);c=camera((0,-14,2),(0,0,2),33);aim(c,(-2.2,-12.6,1.6),(.2,0,2.2));os.makedirs(HERE+'/out',exist_ok=True)
for n,t in(('day',.12),('eve',.8)):look(L,t);shot(HERE+f'/out/visit_{n}.png');print('VISIT',n,flush=True)
