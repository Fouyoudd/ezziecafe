"""Make a small .avif next to each .webp the site shows. usage: python tools/pack_avif.py
Newer phones get the .avif (same look, about half the size), older ones keep the .webp. For each picture it takes the smallest file that still
looks the same as the source (SSIM on the café's cream colour). Run again after changing any .webp, then raise ?v= nowhere: names stay."""
import os,sys,glob;import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
from multiprocessing import Pool
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site')+'/'
IDS='latte icedcoffee matcha oreo avocado soda pizza eggdrop grilled nachos fries pancakes icewaffle chickwaffle friedchicken buffalo porkteri chickteri beef'.split()
def flat(i):
    i=i.convert('RGBA');b=Image.new('RGBA',i.size,'#dfe6d6');b.alpha_composite(i);return np.asarray(b.convert('L'),float)
def ssim(a,b):
    f=lambda x:G(x,1.5);ma,mb=f(a),f(b);va,vb,c=f(a*a)-ma*ma,f(b*b)-mb*mb,f(a*b)-ma*mb;m=((2*ma*mb+6.5)*(2*c+58.5))/((ma*ma+mb*mb+6.5)*(va+vb+58.5));return m.mean(),np.percentile(m,2)
def one(j):
    src,im,out,goal=j;a=flat(im);best=None
    for q in(48,54,60,66,72,78):
        im.save(out,quality=q,speed=3);s,lo=ssim(a,flat(Image.open(out)))
        if s>=goal:break
    old=os.path.getsize(src);new=os.path.getsize(out)
    if new>old*.92:os.remove(out);return f'{os.path.basename(src)} kept webp ({old//1024} KB)',old,old
    return f'{os.path.basename(out)} {old//1024}->{new//1024} KB q{q} ssim {s:.3f}/{lo:.2f}',old,new
def jobs():
    for n in IDS:
        w=S+f'img/{n}.webp';yield w,Image.open(w).convert('RGBA'),w[:-4]+'avif',.975
        for x in('','-dish'):w=S+f'layers/{n}{x}.webp';yield w,Image.open(w).convert('RGBA'),w[:-4]+'avif',.975
    for w in glob.glob(S+'img/pop/[dp]-*.webp')+[S+'img/pop/cup.webp',S+'img/pop/turn.webp',S+'img/loose.webp',S+'map/cafe.webp',S+'img/visit-day.webp',S+'img/visit-eve.webp']:
        i=Image.open(w);yield w,i.convert('RGBA' if 'A' in i.mode else 'RGB'),w[:-4]+'avif',.955 if 'turn' in w else .97
if __name__=='__main__':
    with Pool(max(2,(os.cpu_count() or 2)-1)) as p:R=p.map(one,list(jobs()),chunksize=1)
    print('\n'.join(r[0] for r in R));print('total',sum(r[1] for r in R)//1024,'->',sum(r[2] for r in R)//1024,'KB')
    # the Visit pictures on a phone show only their middle, so phones get only the middle
    for n in('day','eve'):
        i=Image.open(S+f'hd/visit-{n}.avif').convert('RGB');W,H=i.size;w=round(H*1.05);o=S+f'hd/visit-{n}-p.avif';i.crop(((W-w)//2,0,(W-w)//2+w,H)).save(o,quality=56,speed=3);print(o.split('/')[-1],os.path.getsize(S+f'hd/visit-{n}.avif')//1024,'->',os.path.getsize(o)//1024)
