# Cut the designer's sheet of ten Kappa staffs (art/hq/icon24_kappa_staffs_sheet.png, 2 rows x 5) into 160x160 icons:
# colour-to-alpha from the white paper (keeps the soft glows), each staff cropped to its own cell, centred, scaled to fit.
import numpy as np
from PIL import Image
NAMES=['kappa_top','lily_vine','orb_hands','crook_moss','cucumber','lily_tall','teardrop','crook_stones','turtle_gourd','orb_roots']
im=np.asarray(Image.open('art/hq/icon24_kappa_staffs_sheet.png').convert('RGB')).astype(np.float32)/255
d=1-im.min(axis=2)                                   # how far from white
a=np.clip((d-.04)/.22,0,1)                           # the pale watercolour stays solid; only the paper and the faint glow fade
rgb=np.where(a[...,None]<1,1-(1-im)/np.maximum(a[...,None],1e-4),im)   # un-mix white from the half-see-through edge
rgba=np.dstack([np.clip(rgb,0,1),a]); rgba=(rgba*255).astype(np.uint8)
import cv2
H,W=im.shape[:2]
for r in range(2):
  for c in range(5):
    y0,y1=r*H//2,(r+1)*H//2; x0,x1=c*W//5,(c+1)*W//5
    cell=rgba[y0:y1,x0:x1].copy(); n_,lab,st,_=cv2.connectedComponentsWithStats((cell[...,3]>40).astype(np.uint8),8)
    big=1+np.argmax(st[1:,4]); bx,by,bw,bh=st[big,:4]   # the staff itself; stray bits from the neighbouring cells fall outside its box
    keep=np.zeros(cell.shape[:2],bool); keep[max(0,by-30):by+bh+30,max(0,bx-40):bx+bw+40]=True; cell[~keep]=0; m=cell[...,3]>8
    ys,xs=np.where(m); cell=cell[ys.min():ys.max()+1,xs.min():xs.max()+1]
    t=Image.fromarray(cell,'RGBA'); k=148/max(t.size); t=t.resize((max(1,round(t.width*k)),max(1,round(t.height*k))),Image.LANCZOS)
    out=Image.new('RGBA',(160,160),(0,0,0,0)); out.paste(t,((160-t.width)//2,(160-t.height)//2),t)
    n='icon24_staff_'+NAMES[r*5+c]; out.save(f'public/assets/{n}.webp','WEBP',quality=92); print(n,t.size)
