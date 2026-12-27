import os; AQUI=os.path.dirname(os.path.abspath(__file__))
import sys,json,math,base64,io,re,numpy as np
from PIL import Image,ImageFilter
Image.MAX_IMAGE_PIXELS=None
B=os.path.join(AQUI,'trabalho/');O=B+'geo/out/';F=O+'fim/'
import os;os.makedirs(F,exist_ok=True)
q=sys.argv[1]
def blur(a,r):
    n=int(math.ceil(r*3)); k=np.exp(-np.arange(-n,n+1)**2/(2*r*r)); k/=k.sum(); a=a.astype(np.float32); b=sum(np.roll(a,i-n,1)*k[i] for i in range(2*n+1)); p=np.pad(b,((n,n),(0,0)),'edge'); return sum(p[i:i+a.shape[0]]*k[i] for i in range(2*n+1)).astype(np.float32)
if q=='sdf':
    t=np.asarray(Image.open(O+'terra8k.png').resize((4096,1891),Image.BOX)).astype(np.float32)/255
    H,W=t.shape; din=t>=.5
    def dist(sem):   # flood por saltos
        yy,xx=np.mgrid[0:H,0:W].astype(np.int32); by=np.where(sem,yy,-9999); bx=np.where(sem,xx,-9999); bd=np.where(sem,0,1e9).astype(np.float32)
        for s in (16,8,4,2,1,1):
            for dy in (-s,0,s):
                for dx in (-s,0,s):
                    if not dx and not dy: continue
                    ny=np.roll(by,(dy,dx),(0,1)).copy(); nx=np.roll(bx,(dy,dx),(0,1));
                    if dy>0: ny[:dy]=-9999
                    if dy<0: ny[dy:]=-9999
                    if dx>0: nx[:,:dx]-=W
                    if dx<0: nx[:,dx:]+=W
                    d=((ny-yy)**2+(nx-xx)**2).astype(np.float32); d[ny<0]=1e9; m=d<bd; by[m]=ny[m];bx[m]=nx[m];bd[m]=d[m]
        return np.sqrt(np.minimum(bd,1e6))
    d=np.where(din,dist(~din)-.5+0,-(dist(din)-.5)); 
    borda=(t>.02)&(t<.98); d[borda]=(t[borda]-.5)      # subpixel
    v=np.clip(.5+d/48,0,1); Image.fromarray((v*255).astype('uint8')).save(F+'costa.webp',quality=90,method=5); np.save(O+'sdf.npy',d.astype(np.float32)); print(os.path.getsize(F+'costa.webp'))
if q=='cor':
    c=np.load(O+'cor.npy'); t=np.asarray(Image.open(O+'terra8k.png').resize((4096,1891),Image.BOX)).astype(np.float32)[...,None]/255
    l=c@np.array([.3,.59,.11],np.float32); l=l[...,None]
    te=np.clip(l+(c-l)*1.22,0,1)**.74*1.06; te=te*np.array([1.03,1.02,.94],np.float32)
    ma=np.clip(c,0,1)**.8*1.12+np.array([.005,.035,.05],np.float32); ma[...,1:2]*=1.12
    r=np.clip(te*t+ma*(1-t),0,1); im=Image.fromarray((r*255).astype('uint8')); im.save(F+'cor.webp',quality=80,method=5); im.resize((2048,946),Image.LANCZOS).save(F+'cor2.webp',quality=80,method=5); im.resize((1400,646)).save(O+'v4.png'); print(os.path.getsize(F+'cor.webp'),os.path.getsize(F+'cor2.webp'))
if q=='rel':
    m=np.load(O+'dem.npy'); m=np.maximum(m,0); h=9*(m/6000)**.8
    a=np.asarray(Image.fromarray(h.astype(np.float32)).resize((2048,946),Image.BOX)); a=blur(a,.7)
    k=2048/900; gx=(np.roll(a,-1,1)-np.roll(a,1,1))/2*k; gz=np.gradient(a,axis=0)*k; e=1.5
    n=np.stack([-gx*e,-gz*e,np.ones_like(gx)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    im=np.stack([n[...,0]*.5+.5,n[...,1]*.5+.5,np.full_like(gx,.5)],-1); Image.fromarray((im*255).astype('uint8')).save(F+'normal.webp',quality=88,method=5,use_sharp_yuv=True); print('normal',os.path.getsize(F+'normal.webp'))
    s=blur(h,2.2); s=np.asarray(Image.fromarray(s).resize((600,277),Image.BOX)); print(s.max()); np.save(O+'alt.npy',s); b=np.clip(np.sqrt(s/9)*255,0,255).astype('uint8'); open(F+'alt.b64','w').write(base64.b64encode(b.tobytes()).decode()); print(len(b.tobytes()))
if q=='luz':
    l=np.load(O+'luz.npy'); l=np.clip((l-.006)/.3,0,1)**.7; im=Image.fromarray((l*255).astype('uint8')).resize((3072,1418),Image.LANCZOS); im.save(F+'luz.webp',quality=74,method=5); print(os.path.getsize(F+'luz.webp')); im.resize((1400,646)).save(O+'v3.png')
