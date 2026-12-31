"""The two Visit pictures for sharp screens. python tools/pack_visit.py <folder with visit_day.png, visit_eve.png at 2560x1440> -> site/hd/visit-*.avif"""
import sys,os,re
from PIL import Image,ImageEnhance
H=os.path.dirname(os.path.abspath(__file__));src=open(H+'/../blender/pack.py').read()
exec(re.search(r'^def grade.*?(?=^\S)',src,re.S|re.M)[0])   # the same colour finish as the small ones
for n in('day','eve'):
    f=f'{H}/../site/hd/visit-{n}.avif';grade(Image.open(f'{sys.argv[1]}/visit_{n}.png').convert('RGB')).save(f,quality=60,speed=4);print(n,os.path.getsize(f)//1024)
