# Clears flat white paper trapped inside a cut-out (e.g. between a bowstring and the body); usage: python3 remove_paper_pockets.py <min_area_px> <file.webp>...
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
minarea=int(sys.argv[1])
for p in sys.argv[2:]:
    im=np.array(Image.open(p).convert('RGBA')).astype(float)
    rgb=im[...,:3];a=im[...,3]
    mn=rgb.min(-1);sat=rgb.max(-1)-mn
    paper=(mn>222)&(sat<28)&(a>0)
    paper=nd.binary_opening(paper,iterations=1)
    lab,n=nd.label(paper);kill=np.zeros_like(paper)
    if n:
        sz=nd.sum(paper,lab,range(1,n+1))
        kill=np.isin(lab,np.where(sz>=minarea)[0]+1)
    kill=nd.binary_dilation(kill,iterations=1)&(mn>195)
    a[kill]=0
    im[...,3]=a
    Image.fromarray(im.astype(np.uint8)).save(p,'WEBP',quality=92,method=6)
    print(p,'pocket px',int(kill.sum()))
