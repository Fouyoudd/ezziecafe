"""Pictures for sharp screens. python tools/pack_hd.py <folder from cut_food.py run at 1400x1184, holding site/layers/*-dish.png>
Writes site/hd/<id>-dish.avif (big, for phones and laptops with fine screens) and site/img/<id>.webp (menu cards)."""
import sys,os,glob
from multiprocessing import Pool
from PIL import Image,ImageFilter
SRC=sys.argv[1];SITE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site')
def one(f):
    n=os.path.basename(f)[:-4];i=Image.open(f).convert('RGBA');i.save(f'{SITE}/hd/{n}.avif',quality=66,speed=5,max_threads=1)
    c=i.resize((640,541),Image.LANCZOS);a=c.getchannel('A');c=c.convert('RGBA').filter(ImageFilter.UnsharpMask(.7,45,2));c.putalpha(a);c.save(f"{SITE}/img/{n[:-5]}.webp",quality=84,method=6,alpha_quality=85)
    return n,os.path.getsize(f'{SITE}/hd/{n}.avif')//1024,os.path.getsize(f"{SITE}/img/{n[:-5]}.webp")//1024
if __name__=='__main__':print(Pool(3).map(one,sorted(glob.glob(SRC+'/site/layers/*-dish.png'))))
