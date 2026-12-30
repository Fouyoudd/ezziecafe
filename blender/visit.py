import sys;sys.path.insert(0,'/home/claude/bl')
from cafe import *
L=scene();s=cyc(1500,844,48,False,.04);c=camera((0,-14,2),(0,0,2),33);aim(c,(-2.2,-14.2,1.6),(.2,0,2.35));look(L,.8);shot('/home/claude/bl/out/visit.png')
