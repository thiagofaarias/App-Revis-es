import os; AQUI=os.path.dirname(os.path.abspath(__file__))
import base64,math,sys,numpy as np
from PIL import Image
F=os.path.join(AQUI,'trabalho/geo/out/')
O=os.path.join(AQUI,'../../apps/macro-mundi/mundo/')
c=np.load(F+'cor.npy'); t=np.asarray(Image.open(F+'terra8k.png').resize((4096,1891),Image.BOX)).astype(np.float32)[...,None]/255
l=(c@np.array([.3,.59,.11],np.float32))[...,None]
te=np.clip(l+(c-l)*1.22,0,1)**.74*1.06*np.array([1.03,1.02,.94],np.float32)
ma=np.clip(c,0,1)**.8*1.12+np.array([.005,.035,.05],np.float32); ma[...,1:2]*=1.12
r=np.clip(te*t+ma*(1-t),0,1); Image.fromarray((r*255).astype('uint8')).save(F+'fim/cor.webp',quality=88,method=5)
d=lambda n:'data:image/webp;base64,'+base64.b64encode(open(F+'fim/'+n,'rb').read()).decode()
open(O+'texturas.js','w').write('/* Imagens do mapa, reprojetadas em Miller. Cor: NASA Blue Marble. Luzes: NASA Black Marble. Relevo: Terrain Tiles. Costa: Natural Earth. Todas de uso livre. */\nwindow.TEX = {\n  cor: "%s",\n  normal: "%s",\n  costa: "%s",\n  luz: "%s"\n};\n'%(d('cor.webp'),d('normal.webp'),d('costa.webp'),d('luz.webp')))
import shutil; shutil.copy(F+'fim/geo.js',O+'geo.js')
