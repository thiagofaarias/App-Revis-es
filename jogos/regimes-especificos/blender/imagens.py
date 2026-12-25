"""Converte os renders do Blender em WebP e gera src/pistas.js.
Uso: python imagens.py <pasta das ilhas e da Capi> <pasta dos ícones>"""
import sys, json, glob, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = R + "/assets/"
ilhas, icones = sys.argv[1:3]
salva = lambda im, n, q: im.save(A + n + ".webp", quality=q, method=4)

def corta(f, lado):
    im = Image.open(f).convert("RGBA"); a = im.getchannel("A").point(lambda v: 255 if v > 12 else 0)
    im = im.crop(a.getbbox()); im.thumbnail((lado, lado), Image.LANCZOS); return im

def ilha(f):
    i = os.path.basename(f)[:-5]
    salva(Image.open(f"{ilhas}/{i}.png"), "i-" + i, 84)
    salva(Image.open(f"{ilhas}/{i}-maquete.png").resize((1100, 858), Image.LANCZOS), f"i-{i}-m", 78)
    return i, json.load(open(f))

with ThreadPoolExecutor(6) as ex:
    pistas = dict(sorted(ex.map(ilha, glob.glob(ilhas + "/*.json"))))
for f in glob.glob(ilhas + "/capi-*.png"): salva(corta(f, 480), os.path.basename(f)[:-4], 86)
for f in glob.glob(icones + "/ic-*.png"): salva(corta(f, 360), os.path.basename(f)[:-4], 86)
q = [f"{icones}/gate-yes-{k}.png" for k in range(8)] + [f"{icones}/gate-no-{k}.png" for k in range(3)]
w, h = Image.open(q[0]).size; tira = Image.new("RGBA", (w * 11, h))
for k, f in enumerate(q): tira.paste(Image.open(f), (k * w, 0))
salva(tira, "gate", 85)
open(R + "/src/pistas.js", "w").write("/* Posição de cada pista na imagem da ilha (0 a 1). Gerado pelo Blender. */\nwindow.PISTAS = " + json.dumps(pistas) + ";\n")
print(len(pistas), "ilhas")
