# Fades the white paper round and inside the Kappa (fringe, pockets between its hair, the white behind its gauze ribbons) by colour-to-alpha from white, keeping the dish on its head; usage: python3 clean_kappa_paper.py <in> <out.png> <cellW> <cellH> <minDishRun>
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
src,dst=sys.argv[1],sys.argv[2]
cw,ch,minrun=int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
im=np.array(Image.open(src).convert('RGBA')).astype(float)
rgb=im[...,:3];a=im[...,3]/255
mn=rgb.min(-1);sat=rgb.max(-1)-mn
P=(mn>165)&(sat<60)&(a>0.05)
outside=a<0.3
lab,n=nd.label(P)
touch=np.zeros(n+1,bool)
nb=nd.binary_dilation(outside,iterations=2)
touch[np.unique(lab[nb&P])]=True
sz=nd.sum(P,lab,range(n+1))
bright=nd.mean(mn,lab,range(n+1))
kill=touch.copy(); pk=(sz>40)&(np.array(bright)>215)
objs=nd.find_objects(lab)
for i,sl in enumerate(objs,1):
  if sl is None: continue
  h=sl[0].stop-sl[0].start;w=sl[1].stop-sl[1].start;fill=sz[i]/(h*w)
  if w>1.8*h and fill>.45 and sz[i]>60: kill[i]=False;pk[i]=False   # the dish on its head: a wide flat oval, keep it
kill|=pk
kill[0]=False
M=kill[lab]
# grow a little into neighbouring pale-ish pixels (fringe)
keep=np.zeros_like(M)
for i,sl in enumerate(objs,1):
  if sl is not None and not kill[i] and P[sl].any():
    h=sl[0].stop-sl[0].start;w=sl[1].stop-sl[1].start
    if w>1.8*h and sz[i]>60: keep[sl]|=(lab[sl]==i)
keep=nd.binary_dilation(keep,iterations=4)
M2=nd.binary_dilation(M,iterations=2)&(mn>140)&(sat<70)&~keep
M=(M|M2)&~keep
# protect the dish on its head in every frame: the rows near the top of each figure with a long run of pale pixels
prot=np.zeros(a.shape,bool);Hh,Ww=a.shape
pal=(mn>170)&(sat<50)&(a>.3)
for y0 in range(0,Hh,ch):
  for x0 in range(0,Ww,cw):
    al=a[y0:y0+ch,x0:x0+cw]>.3
    if not al.any(): continue
    ys=np.where(al.any(1))[0];top=ys[0];hh=ys[-1]-top
    runs=[]
    for yy in range(top,top+int(hh*.16)):
      row=pal[y0+yy,x0:x0+cw];best=(0,0);cur=0
      for xx,v in enumerate(row):
        cur=cur+1 if v else 0
        if cur>best[0]: best=(cur,xx)
      if best[0]>=minrun: runs.append((yy,best[1]-best[0]/2,best[0]))
    if not runs: continue
    cy=(runs[0][0]+runs[-1][0])/2;ry=(runs[-1][0]-runs[0][0])/2+4;cx=np.mean([r[1] for r in runs]);rx=max(r[2] for r in runs)/2+4
    yy,xx=np.mgrid[0:ch,0:cw]
    e=((xx-cx)/rx)**2+((yy-cy)/ry)**2<=1
    prot[y0:y0+ch,x0:x0+cw]|=e[:min(ch,Hh-y0),:min(cw,Ww-x0)]
M=M&~prot
# colour to alpha from white
aw=np.clip((255-mn)/150,0,1)
newa=a.copy();newa[M]=np.minimum(a[M],aw[M])
r=(newa<a)&(newa>0.02)
k=np.clip(newa[r]/np.maximum(a[r],1e-3),0.02,1)
rgb[r]=np.clip(255-(255-rgb[r])/k[:,None],0,255)
newa[newa<0.08]=0
lab2,n2=nd.label(newa>0.1)
if n2:
  s2=nd.sum(np.ones_like(newa),lab2,range(1,n2+1));newa[np.isin(lab2,np.where(s2<20)[0]+1)]=0
out=np.dstack([rgb,newa*255]).astype(np.uint8)
Image.fromarray(out).save(dst)
print(dst,'changed',int((newa<a).sum()))
