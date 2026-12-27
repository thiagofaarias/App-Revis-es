import os; AQUI=os.path.dirname(os.path.abspath(__file__))
import sys,json,math,numpy as np
from PIL import Image,ImageDraw
Image.MAX_IMAGE_PIXELS=None
B=os.path.join(AQUI,'trabalho/')
OUT=B+'geo/out/'
import os;os.makedirs(OUT,exist_ok=True)
LS,LN=-58.0,78.0
mil=lambda la:1.25*np.log(np.tan(np.pi/4+0.4*np.radians(la)))
inv=lambda y:np.degrees(2.5*(np.arctan(np.exp(0.8*y))-np.pi/4))
YS,YN=mil(LS),mil(LN)
def grade(W):
    H=int(round(W*(YN-YS)/(2*math.pi)))
    y=YN-(np.arange(H)+.5)/H*(YN-YS); lat=inv(y); lon=-180+(np.arange(W)+.5)/W*360
    return W,H,lat,lon
def amostra(a,u,v):   # bilinear, u,v em pixels; a HxW(xC); repete em x
    h,w=a.shape[:2]; u=u-.5; v=np.clip(v-.5,0,h-1.001)
    x0=np.floor(u).astype(int); y0=np.floor(v).astype(int); fx=(u-x0); fy=(v-y0)
    if a.ndim==3: fx=fx[...,None]; fy=fy[...,None]
    x1=(x0+1)%w; x0%=w; y1=np.minimum(y0+1,h-1)
    return (a[y0,x0]*(1-fx)+a[y0,x1]*fx)*(1-fy)+(a[y1,x0]*(1-fx)+a[y1,x1]*fx)*fy
def equi(a,W):
    W,H,lat,lon=grade(W); h,w=a.shape[:2]; LO,LA=np.meshgrid(lon,lat)
    return amostra(a,(LO+180)/360*w,(90-LA)/180*h)
if __name__=='__main__':
    q=sys.argv[1]
    if q=='cor':
        a=np.asarray(Image.open(B+'dl/globe/package/example/img/earth-blue-marble.jpg').convert('RGB')).astype(np.float32)/255
        c=equi(a,4096); np.save(OUT+'cor.npy',c.astype(np.float32)); Image.fromarray((c*255).astype('uint8')).save(OUT+'cor.png'); print(c.shape)
    if q=='luz':
        a=np.asarray(Image.open(B+'dl/globe/package/example/img/earth-night.jpg').convert('RGB')).astype(np.float32)/255
        g=np.clip(a[...,0]*1.0+a[...,1]*.3-a[...,2]*.55,0,1); c=equi(g,4096); np.save(OUT+'luz.npy',c.astype(np.float32)); Image.fromarray((np.clip(c,0,1)*255).astype('uint8')).save(OUT+'luz.png'); print(c.max(),c.mean())
    if q=='dem':
        N=4096; m=np.zeros((N,N),np.float32)
        for x in range(16):
            for y in range(16):
                t=np.asarray(Image.open(B+f'dl/dem/{x}_{y}.png').convert('RGB')).astype(np.float32); m[y*256:y*256+256,x*256:x*256+256]=t[...,0]*256+t[...,1]+t[...,2]/256-32768
        W,H,lat,lon=grade(4096); LO,LA=np.meshgrid(lon,lat); u=(LO+180)/360*N; v=(1-np.arcsinh(np.tan(np.radians(LA)))/np.pi)/2*N
        d=amostra(m,u,v); np.save(OUT+'dem.npy',d.astype(np.float32)); print(d.min(),d.max())
    if q=='sdf':
        # costa: poligonos de terra em 8192 -> campo de distancia em 4096
        t=json.load(open(B+'dl/atlas/package/land-10m.json')); s=t['transform']['scale']; tr=t['transform']['translate']
        arcs=[]
        for a in t['arcs']:
            p=np.cumsum(np.array(a),axis=0); arcs.append(p*np.array(s)+np.array(tr))
        def anel(ids):
            r=[]
            for i in ids:
                p=arcs[i] if i>=0 else arcs[~i][::-1]; r.append(p if not r else p[1:])
            return np.concatenate(r)
        W=8192; H=int(round(W*(YN-YS)/(2*math.pi))); im=Image.new('L',(W,H),0); dr=ImageDraw.Draw(im)
        def px(p): 
            la=np.clip(p[:,1],-89,89); return list(map(tuple,np.stack([(p[:,0]+180)/360*W,(YN-mil(la))/(YN-YS)*H],1)))
        g=t['objects']['land']; gs=g['geometries'] if g['type']=='GeometryCollection' else [g]; n=0
        for k in gs:
            for pol in (k['arcs'] if k['type']=='MultiPolygon' else [k['arcs']]):
                for i,r in enumerate(pol):
                    q=anel(r); lo=q[:,0].copy(); d=np.diff(lo); lo[1:]-=np.cumsum(np.round(d/360)*360); q=np.stack([lo,q[:,1]],1); n+=1
                    if abs(lo[-1]-lo[0])>1: continue   # anel que da a volta no polo (Antartida)
                    for k0 in (-360,0,360):
                        if lo.max()+k0<-180 or lo.min()+k0>180: continue
                        z=q.copy(); z[:,0]+=k0; P=px(z)
                        if len(P)>2: dr.polygon(P,fill=0 if i else 255)
        im.save(OUT+'terra8k.png'); print(n,im.size)
