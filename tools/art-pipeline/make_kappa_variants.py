import numpy as np, cv2
from PIL import Image
def blue(src,dst):
    im=np.array(Image.open(src).convert('RGBA'));rgb=im[...,:3].copy()
    hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV).astype(np.int32)
    s=hsv[...,1];m=s>45
    hsv[...,0]=np.where(m,(hsv[...,0]+95)%180,hsv[...,0])   # orange (~12) -> blue (~107)
    hsv[...,1]=np.where(m,np.minimum(255,(s*0.9)).astype(np.int32),s)
    out=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2RGB)
    im[...,:3]=out;Image.fromarray(im).save(dst,'WEBP',quality=92,method=6)
A='/home/claude/lums-magic-shop/public/assets/'
blue(A+'kappa.webp',A+'kappa_blue.webp');blue(A+'kappa_hd.webp',A+'kappa_blue_hd.webp')
# stone: the front frame 0 of the sheet, washed to grey stone
im=np.array(Image.open(A+'kappa.webp').convert('RGBA'))[0:262,0:200]
rgb=im[...,:3].astype(np.float32);g=rgb@np.array([.3,.55,.15])
g=(g-g.mean())*1.15+g.mean()
rng=np.random.default_rng(3);n=cv2.GaussianBlur(rng.normal(0,1,g.shape).astype(np.float32),(0,0),1.2)*9
g=np.clip(g*0.74+22+n,0,255)
st=np.stack([g*1.0,g*1.0,g*0.95],-1)
im[...,:3]=np.clip(st,0,255).astype(np.uint8)

Image.fromarray(im).save(A+'kappa_stone.webp','WEBP',quality=92,method=6)
print(im.shape)

# green Kappa (the dock's): orange (~12) -> leaf green (~52)
def green(src,dst):
    im=np.array(Image.open(src).convert('RGBA'));rgb=im[...,:3].copy()
    hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV).astype(np.int32)
    s=hsv[...,1];m=s>45
    hsv[...,0]=np.where(m,(hsv[...,0]+42)%180,hsv[...,0])
    hsv[...,1]=np.where(m,np.minimum(255,(s*0.6)).astype(np.int32),s)
    hsv[...,2]=np.where(m,(hsv[...,2]*0.84).astype(np.int32),hsv[...,2])
    out=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2RGB)
    im[...,:3]=out;Image.fromarray(im).save(dst,'WEBP',quality=92,method=6)
green(A+'kappa.webp',A+'kappa_green.webp');green(A+'kappa_hd.webp',A+'kappa_green_hd.webp')

# red Kappa (Misty Shores' bridge): only the orange skin and shell (hue < 30) pushed to a deep red, the dish water left alone
def red(src,dst):
    im=np.array(Image.open(src).convert('RGBA'));rgb=im[...,:3].copy()
    hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV).astype(np.int32)
    h,s,v=hsv[...,0],hsv[...,1],hsv[...,2];m=(s>45)&((h<30)|(h>165))
    hsv[...,0]=np.where(m,(h+172)%180,h)
    hsv[...,1]=np.where(m,np.minimum(255,s*1.12).astype(np.int32),s)
    hsv[...,2]=np.where(m,(v*0.88).astype(np.int32),v)
    out=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2RGB)
    im[...,:3]=out;Image.fromarray(im).save(dst,'WEBP',quality=92,method=6)
red(A+'kappa.webp',A+'kappa_red.webp');red(A+'kappa_hd.webp',A+'kappa_red_hd.webp')
