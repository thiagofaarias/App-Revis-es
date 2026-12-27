"""Junta as fotos de fotos.cjs: dissolve a borda do mar, grava WebP em assets/ e a posição das pistas em src/pistas.js.
Uso: python ferramentas/imagens.py <pasta das fotos>"""
import sys, os, json, glob
import numpy as np
from PIL import Image
D, R = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
for f in sorted(glob.glob(D + "/*.png")):
    n = os.path.basename(f)[:-4]
    if n.startswith("gate-"): continue
    im = Image.open(f).convert("RGBA"); assert np.asarray(im)[..., 3].mean() > 20, f + " saiu vazia"
    if n.startswith("i-"):
        w, h = im.size; y, x = np.mgrid[0:h, 0:w]; b = np.minimum(np.minimum(x, w - 1 - x) / (w * .10), np.minimum(y, h - 1 - y) / (h * .12)).clip(0, 1); k = b * b * (3 - 2 * b)
        a = np.asarray(im).copy(); cor = a[..., :3].astype(int); mar = (cor[..., 1] > cor[..., 0] + 6) | (a[..., 3] < 250); a[..., 3] = np.where(mar, a[..., 3] * k, a[..., 3]).astype(np.uint8); im = Image.fromarray(a)
    im.save(f"{R}/assets/{n}.webp", quality=78 if n.startswith("i-") else 88, method=6, alpha_quality=80)
q = sorted(glob.glob(D + "/gate-*.png"))
if q:
    w, h = Image.open(q[0]).size; t = Image.new("RGBA", (w * len(q), h)); assert len(q) == 11
    for k, f in enumerate(q): t.paste(Image.open(f), (k * w, 0))
    t.save(R + "/assets/gate.webp", quality=85, method=6)
P = {os.path.basename(f)[7:-5]: json.load(open(f)) for f in sorted(glob.glob(D + "/pistas-*.json"))}
assert len(P) == 13, len(P)
open(R + "/src/pistas.js", "w").write("/* Posição de cada pista na imagem da ilha (0 a 1). Gerado por ferramentas/fotos.cjs. */\nwindow.PISTAS = " + json.dumps(P, separators=(", ", ": ")) + ";\n")
print("ok", len(glob.glob(R + "/assets/*.webp")), "imagens", sum(os.path.getsize(f) for f in glob.glob(R + "/assets/*.webp")) // 1024, "KB")
