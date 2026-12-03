# Fades the pale paper fringe left round a cut-out watercolour (edge pixels close to white), un-matting their colour; usage: python3 defringe_white.py <file.webp>...
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
for p in sys.argv[1:]:
    im=np.array(Image.open(p).convert('RGBA')).astype(float)
    rgb=im[...,:3];a=im[...,3]/255
    mn=rgb.min(-1);mx=rgb.max(-1);sat=(mx-mn)
    solid=a>.5
    dist=nd.distance_transform_edt(solid)  # distance to transparent
    band=(dist<=5)&(a>0)
    # alpha implied by compositing over white: how far from white
    aw=np.clip((255-mn)/110,0,1)
    pale=(mn>150)&(sat<70)
    newa=a.copy()
    m=band&pale
    newa[m]=np.minimum(a[m],aw[m])
    # isolated pale paper specks anywhere
    m2=(mn>225)&(sat<30)&(a>0)&(dist<=2)
    newa[m2]=np.minimum(newa[m2],aw[m2])
    # un-matte from white where alpha reduced
    r=(newa<a)&(newa>0.02)
    k=np.clip(newa[r]/np.maximum(a[r],1e-3),0.02,1)
    rgb[r]=np.clip(255-(255-rgb[r])/k[:,None],0,255)
    newa[newa<0.06]=0
    # remove tiny islands
    lab,n=nd.label(newa>0.1)
    if n:
        sz=nd.sum(np.ones_like(newa),lab,range(1,n+1))
        small=np.isin(lab,np.where(sz<25)[0]+1);newa[small]=0
    out=np.dstack([rgb,newa*255]).astype(np.uint8)
    Image.fromarray(out).save(p,'WEBP',quality=92,method=6)
    print(p,'pixels faded',int((newa<a).sum()))
