import sys,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
src,out=sys.argv[1],sys.argv[2]
im=np.asarray(Image.open(src).convert('RGB')).astype(np.int16)
mn=im.min(2);sat=im.max(2)-mn
paper=(mn>226)&(sat<22)
lab,n=nd.label(paper)
border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
bg=np.isin(lab,list(border))
# enclosed pockets of plain paper (between rigging lines): very pale, flat, and not tiny
idx=np.arange(1,n+1)
means=nd.mean(mn,lab,idx);sds=nd.standard_deviation(mn,lab,idx);sizes=nd.sum(paper,lab,idx)
pock=[i for i,m,s_,z in zip(idx,means,sds,sizes) if i not in border and ((m>238 and s_<9 and z>120) or (m>243 and z>15))]
bg|=np.isin(lab,pock)
a=(~bg).astype(np.float32)
a=np.asarray(Image.fromarray((a*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float32)/255
a[~bg]=1.0
rgba=np.dstack([im.astype(np.uint8),(a*255).astype(np.uint8)])
img=Image.fromarray(rgba,'RGBA');bb=img.getbbox();img=img.crop((max(0,bb[0]-4),max(0,bb[1]-4),min(img.width,bb[2]+4),min(img.height,bb[3]+4)))
img.save(out);print(out,img.size,len(pock))
