import os; AQUI=os.path.dirname(os.path.abspath(__file__))
import json,math,numpy as np,re
B=os.path.join(AQUI,'trabalho/')
W=900;K=W/(2*math.pi)
mil=lambda la:1.25*math.log(math.tan(math.pi/4+0.4*math.radians(max(-88,min(88,la)))))
YS,YN=mil(-58),mil(78);MEIO=(YS+YN)/2
P=lambda lo,la:(lo/360*W,-(mil(la)-MEIO)*K)
def simp(p,e):
    if len(p)<3: return p
    a,b=np.array(p[0]),np.array(p[-1]); q=np.array(p); d=b-a; L=np.hypot(*d)
    k=np.abs(d[0]*(q[:,1]-a[1])-d[1]*(q[:,0]-a[0]))/L if L>1e-9 else np.hypot(q[:,0]-a[0],q[:,1]-a[1]); i=int(k.argmax())
    if k[i]<e: return [p[0],p[-1]]
    return simp(p[:i+1],e)[:-1]+simp(p[i:],e)
import sys;sys.setrecursionlimit(20000)
t=json.load(open(B+'dl/atlas/package/countries-50m.json'));s=t['transform']['scale'];tr=t['transform']['translate']
arcs=[np.cumsum(np.array(a),axis=0)*np.array(s)+np.array(tr) for a in t['arcs']]
uso={}
def vai(a,i):
    if isinstance(a,int): k=a if a>=0 else ~a; uso.setdefault(k,set()).add(i)
    else: [vai(x,i) for x in a]
for i,g in enumerate(t['objects']['countries']['geometries']): vai(g.get('arcs',[]),i)
R=lambda v:round(v,2)
def tira(p,e): 
    q=simp([P(*x) for x in p],e); r=[]; [r.extend((R(x),R(y))) for x,y in q]; return r
front=[tira(arcs[k],.12) for k,v in uso.items() if len(v)>1]
front=[f for f in front if len(f)>=4]
txt=open(B+'dl/chizu/package/dist/data/divisions-geo/br.data.js').read(); m=re.search(r'JSON\.parse\((".*?")\);',txt,re.S); br=json.loads(json.loads(m.group(1)))
seg={}; est=[];ba=None
for f in br['features']:
    g=f['geometry']; pol=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    for p in pol:
        r=[tuple(x) for x in p[0]]
        for a,b in zip(r,r[1:]): seg.setdefault((min(a,b),max(a,b)),[]).append(f['properties']['code'])
    if f['properties']['code']=='BA': ba=max((p[0] for p in pol),key=len)
# divisas: segmentos em dois estados, encadeados
viz={}
for (a,b),c in seg.items():
    if len(set(c))>1: viz.setdefault(a,[]).append(b); viz.setdefault(b,[]).append(a)
usados=set(); lin=[]
def anda(a,b):
    l=[a,b]; usados.add((min(a,b),max(a,b)))
    while len(viz[l[-1]])==2:
        n=[x for x in viz[l[-1]] if (min(x,l[-1]),max(x,l[-1])) not in usados]
        if not n: break
        usados.add((min(n[0],l[-1]),max(n[0],l[-1]))); l.append(n[0])
    return l
for a in viz:
    if len(viz[a])!=2:
        for b in viz[a]:
            if (min(a,b),max(a,b)) not in usados: lin.append(anda(a,b))
est=[tira(l,.08) for l in lin]; bahia=tira(ba,.05)
bid=[i for i,g in enumerate(t['objects']['countries']['geometries']) if g['properties']['name']=='Brazil'][0]
bg=t['objects']['countries']['geometries'][bid]; pol=bg['arcs'] if bg['type']=='MultiPolygon' else [bg['arcs']]
def anel(ids):
    r=[]
    for i in ids: p=arcs[i] if i>=0 else arcs[~i][::-1]; r+=list(map(tuple,p if not r else p[1:]))
    return r
brasil=max((tira(anel(p[0]),.08) for p in pol),key=len)
alt=open(B+'geo/out/fim/alt.b64').read()
js='/* Mapa-múndi em projeção de Miller: contornos do Natural Earth (domínio público) e relevo do conjunto Terrain Tiles. Gerado por ferramentas/geo. */\nwindow.GEO = '+json.dumps({'W':W,'meio':MEIO,'k':K,'sul':YS,'norte':YN,'nx':600,'nz':277,'front':front,'est':est,'bahia':bahia,'brasil':brasil,'alt':alt},separators=(',',':'))+';\n'
open(B+'geo/out/fim/geo.js','w').write(js); print(len(js),len(front),len(est),len(bahia)//2,len(brasil)//2); print(P(-38.5,-13),P(-47.9,-15.8),P(-43.2,-22.9),P(0,51.5))
