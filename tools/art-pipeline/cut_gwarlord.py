# Cuts the designer's Gobo Warlord painting, sprite sheet and (optional 4th arg) sword attack sheet from the white paper (alpha from distance to white,
# un-matted, small specks dropped); usage: python3 cut_gwarlord.py <painting.jpg> <sheet.jpg> <outdir>
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
def matte(rgb,minsz):
    rgb=rgb.astype(float);mn=rgb.min(-1)
    a=np.clip((248-mn)/36,0,1)
    lab,n=nd.label(a>.15)
    if n:
        sz=nd.sum(np.ones_like(a),lab,range(1,n+1));a[np.isin(lab,np.where(sz<minsz)[0]+1)]=0
    k=np.maximum(a,1e-3)[...,None];out=np.clip(255-(255-rgb)/k,0,255);out[a<.02]=0
    return np.dstack([out,a*255]).astype(np.uint8)
hd=np.array(Image.open(sys.argv[1]).convert('RGB'));m=matte(hd,400)
ys,xs=np.where(m[...,3]>10);im=Image.fromarray(m).crop((xs.min()-4,ys.min()-4,xs.max()+5,ys.max()+5))
im=im.resize((round(im.width*720/im.height),720),Image.LANCZOS);im.save(sys.argv[3]+'/gwarlord_hd.webp','WEBP',quality=90,method=6);print('hd',im.size)
sh=np.array(Image.open(sys.argv[2]).convert('RGB'));H,W=sh.shape[:2];cw,ch=W//6,H//4
out=np.zeros((ch*4,cw*6,4),np.uint8)
for r in range(4):
    for c in range(6):out[r*ch:(r+1)*ch,c*cw:(c+1)*cw]=matte(sh[r*ch:(r+1)*ch,c*cw:(c+1)*cw],60)
Image.fromarray(out).save(sys.argv[3]+'/gwarlord.webp','WEBP',quality=90,method=6);print('sheet',cw,ch)
if len(sys.argv)>4:
    sh=np.array(Image.open(sys.argv[4]).convert('RGB'));H,W=sh.shape[:2];cw,ch=W//6,H//4;out=np.zeros((ch*4,cw*6,4),np.uint8)
    for r in range(4):
        for c in range(6):out[r*ch:(r+1)*ch,c*cw:(c+1)*cw]=matte(sh[r*ch:(r+1)*ch,c*cw:(c+1)*cw],60)
    Image.fromarray(out).save(sys.argv[3]+'/gwarlord_atk.webp','WEBP',quality=90,method=6);print('atk',cw,ch)
