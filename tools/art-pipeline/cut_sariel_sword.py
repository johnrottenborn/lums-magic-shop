# Cuts the designer's four sword sheets for young Sariel (the boy in the red tunic) from the white paper into one atlas, boysw.webp.
# usage: python3 cut_sariel_sword.py <spin.jpg> <fire.jpg> <sword.jpg> <walk.jpg> <outdir>
# Background: paper connected to each cell's border is cleared, with a soft white-to-alpha fringe a few pixels wide; whites inside the figure
# (flame cores, tunic trim) stay solid. Every frame is bottom-aligned on one baseline; grid rows keep their own registration.
import sys,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
CW,CH,BASE=224,252,244
def matte(rgb):
    rgb=rgb.astype(float);mn=rgb.min(-1);sat=rgb.max(-1)-mn
    paper=(mn>226)&(sat<26)
    lab,n=nd.label(paper);edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    bg=np.isin(lab,list(edge))
    near=nd.binary_dilation(bg,iterations=3)
    a=np.ones(mn.shape);soft=np.clip((250-mn)/30,0,1)
    a[near]=np.minimum(1,soft[near]);a[bg]=np.minimum(a[bg],soft[bg]*.6)
    lab2,n2=nd.label(a>.12)
    if n2:
        sz=nd.sum(np.ones_like(a),lab2,range(1,n2+1));a[np.isin(lab2,np.where(sz<40)[0]+1)]=0
    k=np.maximum(a,1e-3)[...,None];out=np.clip(255-(255-rgb)/k,0,255);out[a<.02]=0
    return np.dstack([out,a*255]).astype(np.uint8)
def bottom(m):
    ys=np.where(m[...,3].max(1)>60)[0];return ys.max() if len(ys) else m.shape[0]-1
def grid_rows(path,cols=6,rows=3):
    sh=np.array(Image.open(path).convert('RGB'));H,W=sh.shape[:2];cw,ch=W//cols,H//rows;out=[]
    for r in range(rows):
        cells=[matte(sh[r*ch:(r+1)*ch,c*cw:(c+1)*cw]) for c in range(cols)]
        b=int(np.median([bottom(m) for m in cells]));row=[]
        for m in cells:
            cell=np.zeros((CH,CW,4),np.uint8);dy=BASE-b;dx=(CW-cw)//2
            y0=max(0,dy);y1=min(CH,dy+ch);cell[y0:y1,dx:dx+cw]=m[y0-dy:y1-dy]
            row.append(cell)
        out.append(row)
    return out
def place(m,cxl):
    cell=np.zeros((CH,CW,4),np.uint8);b=bottom(m);dy=BASE-b;dx=CW//2-cxl;h,w=m.shape[:2]
    ys0,ys1=max(0,dy),min(CH,dy+h);xs0,xs1=max(0,dx),min(CW,dx+w)
    cell[ys0:ys1,xs0:xs1]=m[ys0-dy:ys1-dy,xs0-dx:xs1-dx];return cell
def seg_sheet(path):
    sh=np.array(Image.open(path).convert('RGB'));mn=sh.min(-1)
    bands=[(28,215),(272,471),(522,723)]
    cuts=[[37,162,288,410,535,661,825,940,1056,1185],None,None]
    rows=[]
    for i,(s,e) in enumerate(bands):
        s0,e0=max(0,s-12),min(sh.shape[0],e+12)
        if cuts[i]:xs=cuts[i];segs=[(xs[j],xs[j+1]) for j in range(len(xs)-1)];segs[5]=(699,825)
        else:
            cols=(mn[s:e]<225).any(0);segs=[];inb=False
            for x,v in enumerate(cols):
                if v and not inb:a=x;inb=True
                if not v and inb:
                    if x-a>15:segs.append((a,x))
                    inb=False
        row=[]
        for a,b in segs:
            a0,b0=max(0,a-10),min(sh.shape[1],b+10);m=matte(sh[s0:e0,a0:b0])
            al=m[...,3]>60;lo=al[int(al.shape[0]*.72):];xs_=np.where(lo.any(0))[0]
            cx=int((xs_.min()+xs_.max())/2) if len(xs_) else m.shape[1]//2
            row.append(place(m,cx))
        rows.append(row)
    return rows
spin=grid_rows(sys.argv[1]);fire=grid_rows(sys.argv[2]);sword=grid_rows(sys.argv[3]);walk=seg_sheet(sys.argv[4])
anims=[('atk',sword[0]),('atkf',sword[1]),('atkb',sword[2]),('fire',fire[0]+fire[1]+fire[2]),('spin',spin[0]+spin[1]+spin[2]),
       ('walkb',walk[0][:5]),('walk',walk[0][5:9]),('run',walk[1]),('idle',walk[2])]
n=max(len(f) for _,f in anims);atlas=np.zeros((CH*len(anims),CW*n,4),np.uint8);meta={'cw':CW,'ch':CH,'rows':{}}
for r,(name,frames) in enumerate(anims):
    for i,f in enumerate(frames):atlas[r*CH:(r+1)*CH,i*CW:(i+1)*CW]=f
    meta['rows'][name]=[r,len(frames)]
Image.fromarray(atlas).save(sys.argv[5]+'/boysw.webp','WEBP',quality=90,method=6);print(json.dumps(meta))
