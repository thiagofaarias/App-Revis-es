"""Esculpe, calcula a sombra de contato e grava tudo num arquivo só. Uso: python gera.py [nomes...]"""
import sys, json, time, base64, zlib, os, hashlib, inspect, pickle
from multiprocessing import Pool
import numpy as np
from sdf import *
AQUI = os.path.dirname(os.path.abspath(__file__)); CACHE = os.path.join(os.environ.get("CACHE_ARTE", "/tmp/arte-cache")); os.makedirs(CACHE, exist_ok=True)
import armadura
try: import signos
except ImportError: signos = None
FONTE = hashlib.md5(open(os.path.join(AQUI, "sdf.py"), "rb").read()).hexdigest()
def um(i):
    n, j, m, f, lo, hi, res, tri, par = armadura.PECAS[i]
    if isinstance(f, tuple): return i, (f[0].astype(np.float32), f[1].astype(np.float32), f[2].astype(np.int32))
    try: cod = inspect.getsource(f)
    except Exception: cod = ""
    ar = ARQ.get(n, ""); h = hashlib.md5((FONTE + ar + cod + repr((lo, hi, res, tri))).encode()).hexdigest(); c = os.path.join(CACHE, h + ".pkl")
    if os.path.exists(c): return i, pickle.load(open(c, "rb"))
    t = time.time()
    try: r = malha(f, lo, hi, res, tri)
    except Exception as e: print("FALHOU", n, e); return i, None
    r = (r[0].astype(np.float32), r[1].astype(np.float32), r[2].astype(np.int32)); pickle.dump(r, open(c, "wb")); print(f"{n}: {len(r[2])} tri, {time.time() - t:.1f}s", flush=True); return i, r
# o cache de cada peça vale enquanto o módulo em que ela foi escrita não muda
ARQ = {}
for p in armadura.PECAS: 
    if not isinstance(p[3], tuple): mod = inspect.getmodule(p[3]); ARQ[p[0]] = "" if mod is signos else hashlib.md5(open(mod.__file__, "rb").read()).hexdigest()

JUNTAS = {"bacia": (0, 1.04, 0), "cintura": (0, 1.13, 0), "peito": (0, 1.33, 0), "cabeca": (0, 1.635, 0), "ombreira": (.255, 1.56, -.01), "braco": (.262, 1.54, -.01), "antebraco": (.262, 1.24, -.01), "mao": (.262, .97, -.01), "escarcela": (.155, 1.06, 0), "tanga": (0, 1.05, .165), "coxa": (.105, 1.0, 0), "canela": (.105, .56, 0), "pe": (.105, .125, -.01)}
def octa(N): N = N / np.abs(N).sum(1, keepdims=True); x, y = N[:, 0].copy(), N[:, 1].copy(); m = N[:, 2] < 0; x[m], y[m] = (1 - np.abs(N[m, 1])) * np.where(N[m, 0] >= 0, 1, -1), (1 - np.abs(N[m, 0])) * np.where(N[m, 1] >= 0, 1, -1); return np.round(np.stack([x, y], 1) * 127).astype(np.int8)
def sombra(alvos, cena, n=72, alcance=.45):
    """parte do céu que cada vértice enxerga, com o corpo montado em volta"""
    from trimesh.ray.ray_pyembree import RayMeshIntersector; import trimesh
    V = np.concatenate([c[0] for c in cena]); o = np.cumsum([0] + [len(c[0]) for c in cena[:-1]]); F = np.concatenate([c[2] + k for c, k in zip(cena, o)]); R = RayMeshIntersector(trimesh.Trimesh(V, F, process=False))
    rng = np.random.default_rng(7); i = np.arange(n) + .5; ph = np.pi * (1 + 5 ** .5) * i; ct = np.sqrt(1 - i / n); st = np.sqrt(i / n); base = np.stack([np.cos(ph) * st, np.sin(ph) * st, ct], 1); saida = []
    for P, N, _ in alvos:
        a = np.where(np.abs(N[:, [1]]) < .9, [[0., 1., 0.]], [[1., 0., 0.]]); t = np.cross(a, N); t /= L(t)[:, None] + 1e-9; b = np.cross(N, t); D = base[:, 0][None, :, None] * t[:, None] + base[:, 1][None, :, None] * b[:, None] + base[:, 2][None, :, None] * N[:, None]; O = np.repeat(P[:, None] + N[:, None] * .004, n, 1)
        loc, ray, _ = R.intersects_location(O.reshape(-1, 3), D.reshape(-1, 3), multiple_hits=False); dist = np.full(len(P) * n, 9.); dist[ray] = L(loc - O.reshape(-1, 3)[ray]); saida.append(np.clip(dist / alcance, 0, 1).reshape(-1, n).mean(1))
    return saida
def grava(itens, arq, nome):
    """itens: {nome: (pos, normal, tri, sombra 0..1, extra)}. Posição em 16 bits, normal em 2 bytes, tudo comprimido."""
    cab, buf = {}, bytearray()
    for n, (P, N, F, S, ex) in itens.items():
        lo, hi = P.min(0), P.max(0); e = np.maximum(hi - lo, 1e-6); q = np.round((P - lo) / e * 65535).astype(np.uint16); ordem = np.full(len(P), -1); k = 0; f = F.reshape(-1)
        _, pr = np.unique(f, return_index=True); seq = f[np.sort(pr)]; ordem[seq] = np.arange(len(seq)); q, o, s = q[seq], octa(N[seq]), np.round(np.clip(S[seq], 0, 1) * 255).astype(np.uint8).reshape(len(seq), -1); f = ordem[f]; d = lambda a: np.diff(a.astype(np.int64), axis=0, prepend=0)
        df = d(f); zz = np.where(df >= 0, df * 2, -df * 2 - 1); larg = 2 if zz.max() < 65536 else 3; cab[n] = {"v": len(seq), "t": len(f) // 3, "lo": lo.round(5).tolist(), "e": e.round(6).tolist(), "o": len(buf), "w": larg, **ex}
        dq = (d(q) % 65536).astype(np.uint16); buf += (dq & 255).astype(np.uint8).T.tobytes() + (dq >> 8).astype(np.uint8).T.tobytes() + (d(o) % 256).astype(np.uint8).T.tobytes() + (d(s) % 256).astype(np.uint8).T.tobytes(); cab[n].update({"k": s.shape[1]} if s.shape[1] > 1 else {}); z = zz.astype(np.uint32); buf += b"".join(((z >> (8 * b)) & 255).astype(np.uint8).tobytes() for b in range(larg))
        if "uv" in ex: raise NotImplementedError
    c = zlib.compressobj(9, zlib.DEFLATED, -15); z = c.compress(bytes(buf)) + c.flush(); open(arq, "w").write(f"/* Modelos 3D gerados por arte/gera.py */\n(window.MODELOS=window.MODELOS||{{}}).{nome}={{c:{json.dumps(cab, separators=(',', ':'))},\nz:\"{base64.b64encode(z).decode()}\"}};\n"); print(arq, len(itens), "peças,", sum(c["t"] for c in cab.values()), "triângulos,", os.path.getsize(arq) // 1024, "KB")

if __name__ == "__main__":
    t = time.time(); so = set(sys.argv[1:])
    with Pool(4) as p: R = dict(p.map(um, range(len(armadura.PECAS)), chunksize=1))
    itens, mundo = {}, {}
    for i, r in R.items():
        n, j, m, *_, par = armadura.PECAS[i]
        if r is None: continue
        o = np.array(JUNTAS[j]) if j in JUNTAS else None; mundo[n] = (r, o, j, m, par)
    base = [(r[0] + o, r[1], r[2]) for n, (r, o, j, m, par) in mundo.items() if o is not None and "_" + n.split("_")[-1] not in ("_x",) and not n.startswith("s_") and n != "palma"]; esq = [(v * [-1, 1, 1], nn * [-1, 1, 1], f[:, ::-1]) for (v, nn, f), par in zip(base, [x[4] for n, x in mundo.items() if x[1] is not None and not n.startswith("s_") and n != "palma"]) if par]
    nomes = list(mundo); alvo = []; cena = base + esq
    for n in nomes: r, o, *_ = mundo[n]; alvo.append((r[0] + (o if o is not None else 0), r[1], r[2]))
    S = []; gr = {}
    for k, n in enumerate(nomes): gr.setdefault(n.split("_")[1] if n.startswith("s_") else "", []).append(k)
    S = [None] * len(nomes)
    for g, ks in gr.items():
        ex = [alvo[k] for k in ks if g]; 
        for k, s in zip(ks, sombra([alvo[k] for k in ks], cena + ex)): S[k] = s
    for n, s in zip(nomes, S): r, o, j, m, par = mundo[n]; itens[n] = (*r, s, {"j": j, "m": m, **({"par": 1} if par else {})})
    grava(itens, os.path.join(AQUI, "..", "modelos.js"), "gente"); print(f"{time.time() - t:.0f}s")
