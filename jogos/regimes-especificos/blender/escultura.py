"""Escultura por campo de distância: soma formas simples com mistura suave e devolve malha lisa,
com normal exata, sombra própria e peso de cada osso. Eixos do navegador: x direita, y cima, z frente."""
import json, gzip, base64
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification

F = np.float32
v3 = lambda *a: np.array(a, F)


def gira(rx=0, ry=0, rz=0):
    a, b, c = np.radians([rx, ry, rz]); X = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
    Y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]]); Z = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]])
    return (Z @ Y @ X).astype(F)


n2 = lambda q: np.sqrt((q * q).sum(-1))


def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * h * k / 6


class Forma:
    """Lista de primitivas. Cada uma guarda distância, osso, mistura (k), cor e operação (+ soma, - corta, & limita)."""
    def __init__(s, k=.02, cor=0, osso="raiz", kw=.012): s.p, s.k, s.cor, s.osso, s.kw = [], k, cor, osso, kw; s.off = 0; s.onda = None; s.kc = .0012

    def _(s, f, osso=None, k=None, cor=None, op="+"):
        s.p.append(dict(f=f, osso=osso or s.osso, k=s.k if k is None else k, cor=s.cor if cor is None else cor, op=op)); return s

    def esf(s, c, r, rot=None, **a):
        c = v3(*c); r = np.broadcast_to(np.asarray(r, F), 3).copy(); M = None if rot is None else gira(*rot)
        def f(P):
            q = P - c
            if M is not None: q = q @ M
            k0 = n2(q / r); k1 = n2(q / (r * r)); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
        return s._(f, **a)

    def cap(s, a_, b_, ra, rb=None, **a):
        A, B = v3(*a_), v3(*b_); rb = ra if rb is None else rb; ba = B - A; l2 = float(ba @ ba); rr = ra - rb; a2 = l2 - rr * rr; il2 = 1 / l2
        def f(P):
            pa = P - A; y = pa @ ba; z = y - l2; x = pa * l2 - y[..., None] * ba; x2 = (x * x).sum(-1); y2 = y * y * l2; z2 = z * z * l2; k = np.sign(rr) * rr * rr * x2
            return np.where(np.sign(z) * a2 * z2 > k, np.sqrt(np.maximum(x2 + z2, 0)) * il2 - rb, np.where(np.sign(y) * a2 * y2 < k, np.sqrt(np.maximum(x2 + y2, 0)) * il2 - ra, (np.sqrt(np.maximum(x2 * a2 * il2, 0)) + y * rr) * il2 - ra))
        return s._(f, **a)

    def cx(s, c, m, r=.01, rot=None, **a):
        c, m = v3(*c), v3(*m); M = None if rot is None else gira(*rot)
        def f(P):
            q = P - c
            if M is not None: q = q @ M
            q = np.abs(q) - m + r; return n2(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
        return s._(f, **a)

    def cil(s, c, r, h, b=.004, rot=None, r2=None, **a):
        """cilindro (ou tronco de cone) em pé, meia altura h, cantos b"""
        c = v3(*c); M = None if rot is None else gira(*rot); r2 = r if r2 is None else r2
        def f(P):
            q = P - c
            if M is not None: q = q @ M
            t = np.clip(q[..., 1] / h, -1, 1) * .5 + .5; R = r + (r2 - r) * t; d = np.stack([np.hypot(q[..., 0], q[..., 2]) - R + b, np.abs(q[..., 1]) - h + b], -1)
            return (np.minimum(d.max(-1), 0) + n2(np.maximum(d, 0)) - b) * (.9 if r2 != r else 1)
        return s._(f, **a)

    def toro(s, c, R, r, rot=None, esc=(1, 1, 1), **a):
        c = v3(*c); e = v3(*esc); M = None if rot is None else gira(*rot)
        def f(P):
            q = P - c
            if M is not None: q = q @ M
            q = q / e; return np.hypot(np.hypot(q[..., 0], q[..., 2]) - R, q[..., 1]) * float(e.min()) - r
        return s._(f, **a)

    def plano(s, c, n, op="&", **a):
        """guarda só o lado contrário à normal"""
        c, n = v3(*c), v3(*n); n = n / np.linalg.norm(n); return s._(lambda P: (P - c) @ n, op=op, **a)

    def livre(s, f, **a): return s._(f, **a)

    def espelha(s, de=0):
        """repete em -x o que foi posto a partir do índice `de` (ossos …D viram …E)"""
        for p in s.p[de:]:
            f = p["f"]; q = dict(p); q["f"] = (lambda f: lambda P: f(P * v3(-1, 1, 1)))(f); o = p["osso"]; q["osso"] = o[:-1] + "E" if o.endswith("D") else o; s.p.append(q)
        return s

    def copia(s, off=0, ossos=None, cor=None):
        n = Forma(s.k, s.cor if cor is None else cor, s.osso, s.kw); n.off = s.off + off; n.onda = s.onda
        n.p = [dict(p, cor=p["cor"] if cor is None else cor) for p in s.p if ossos is None or p["osso"] in ossos]; return n

    def ds(s, P): return [p["f"](P) - (s.off if p["op"] == "+" else 0) for p in s.p]

    def d(s, P, partes=None):
        partes = s.ds(P) if partes is None else partes; d = None
        for p, x in zip(s.p, partes):
            if d is None: d = x; continue
            d = smin(d, x, p["k"]) if p["op"] == "+" else -smin(-d, x if p["op"] == "-" else -x, p["k"])
        return d + (s.onda(P) if s.onda else 0)

    def normal(s, P, e=.0015):
        g = np.zeros_like(P)
        for a in range(3):
            o = np.zeros(3, F); o[a] = e; g[:, a] = s.d(P + o) - s.d(P - o)
        return g / np.maximum(n2(g), 1e-9)[:, None]


def malha(f, h, tri, caixa=None):
    """Extrai a superfície com passo h e reduz para `tri` triângulos, devolvendo os pontos à superfície exata."""
    lo, hi = (v3(*caixa[0]), v3(*caixa[1])) if caixa else (v3(-.75, -.05, -.5), v3(.75, 1.25, .6))
    # primeira passada grossa só para achar a caixa justa
    g = 40; ax = [np.linspace(lo[a], hi[a], g, dtype=F) for a in range(3)]; G = np.stack(np.meshgrid(*ax, indexing="ij"), -1).reshape(-1, 3); D = f.d(G); folga = float(((hi - lo) / g).max()) * 1.9
    q = G[D < folga]
    if not len(q): raise SystemExit("forma vazia")
    lo, hi = q.min(0) - h * 2, q.max(0) + h * 2; n = np.ceil((hi - lo) / h).astype(int) + 1
    ax = [lo[a] + np.arange(n[a], dtype=F) * h for a in range(3)]; Y, Z = np.meshgrid(ax[1], ax[2], indexing="ij"); vol = np.empty(n, F)
    for i, x in enumerate(ax[0]): vol[i] = f.d(np.stack([np.full_like(Y, x), Y, Z], -1).reshape(-1, 3)).reshape(Y.shape)
    V, T, _, _ = marching_cubes(vol, 0, spacing=(h, h, h)); V = (V + lo).astype(F); T = T.astype(np.int32)
    if len(T) > tri: V, T = fast_simplification.simplify(V, T, target_count=int(tri), agg=4); V = V.astype(F)
    for _ in range(3):
        N = f.normal(V, h * .35); V = V - N * np.clip(f.d(V), -h, h)[:, None] * .9
    N = f.normal(V, h * .35)
    a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; fn = np.cross(b - a, c - a)
    if (fn * N[T[:, 0]]).sum() < 0: T = T[:, ::-1]
    bom = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1) > 1e-10; T = T[bom]
    return V, N, T


def pesos(f, V, ossos):
    """até 4 ossos por ponto, pela proximidade com cada forma"""
    ps = f.ds(V); W = np.zeros((len(V), len(ossos)), F); m = np.min([x for p, x in zip(f.p, ps) if p["op"] == "+"], 0); best = np.full(len(V), 1e9, F); cor = np.zeros((len(V), 3) if any(hasattr(p["cor"], "__len__") for p in f.p) else len(V), F)
    for p, x in zip(f.p, ps):
        if p["op"] != "+": continue
        o = p["osso"]; w = np.exp(-(x - m) / f.kw)
        if callable(o): W += o(V) * w[:, None]
        else: W[:, ossos.index(o)] = np.maximum(W[:, ossos.index(o)], w)
        if cor.ndim == 1: cor[x < best] = p["cor"]; best = np.minimum(best, x)
    if cor.ndim == 2:
        S = np.zeros(len(V), F) + 1e-9
        for p, x in zip(f.p, ps):
            if p["op"] != "+": continue
            w = np.exp(-(x - m) / f.kc); cor += w[:, None] * np.array(p["cor"], F); S += w
        cor /= S[:, None]
    I = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, I, 1); w[w < .03] = 0; w /= w.sum(1, keepdims=True); I[w == 0] = 0
    return I.astype(np.uint8), w, cor


def oclusao(V, N, d, alc=(.012, .03, .06, .11), f=1.0):
    ao = np.zeros(len(V), F)
    for i, h in enumerate(alc): ao += np.clip(h - d(V + N * h), 0, None) / h * .5 ** (i * .5)
    return np.clip(1 - ao * f * .42, .15, 1)


# ------------------------------------------------------------------ arquivo
def zz(d): return ((d << 1) ^ (d >> 31)).astype(np.uint32)


def empacota(nome, pasta, H, pecas):
    """pecas: nome -> dict(V,N,T,c (n ou n×3, 0..1),ao,m (n×4),I,w). Tudo quantizado, em gzip e texto."""
    H = dict(H, pecas={}); corpo = []; tv = tt = 0
    for k, p in pecas.items():
        V, N, T = p["V"], p["N"], p["T"]
        # reordena para o delta ficar pequeno
        ordem = np.unique(T.reshape(-1), return_index=True); o = ordem[0][np.argsort(ordem[1])]; inv = np.full(len(V), -1); inv[o] = np.arange(len(o)); T = inv[T]; V, N = V[o], N[o]
        lo, hi = V.min(0), V.max(0); e = max(float((hi - lo).max()), 1e-4); Q = np.round((V - lo) / e * 32767).astype(np.int32)
        for a in range(3):
            d = zz(np.diff(Q[:, a], prepend=0)); corpo += [(d & 255).astype(np.uint8).tobytes(), (d >> 8 & 255).astype(np.uint8).tobytes(), (d >> 16).astype(np.uint8).tobytes()]
        for a in range(3): corpo.append(np.round(N[:, a] * 127).astype(np.int8).tobytes())
        c = p["c"][o]; rgb = c.ndim == 2
        if rgb:
            for a in range(3): corpo.append(np.round(np.clip(c[:, a], 0, 1) * 255).astype(np.uint8).tobytes())
        else: corpo.append(c.astype(np.uint8).tobytes())
        corpo.append(np.round(p["ao"][o] * 255).astype(np.uint8).tobytes())
        if p.get("m") is not None:
            for a in range(4): corpo.append(np.round(p["m"][o][:, a] * 255).astype(np.uint8).tobytes())
        nb = 0
        if p.get("I") is not None:
            I, w = p["I"][o], p["w"][o]; nb = 4 if (w[:, 2] > 0).any() else 2; wq = np.round(w[:, :nb] / w[:, :nb].sum(1, keepdims=True) * 255).astype(np.uint8)
            for a in range(nb): corpo += [I[:, a].tobytes(), wq[:, a].tobytes()]
        d = zz(np.diff(T.reshape(-1).astype(np.int64), prepend=0).astype(np.int32))
        for s in (0, 8, 16): corpo.append((d >> s & 255).astype(np.uint8).tobytes())
        H["pecas"][k] = dict(v=len(V), i=T.size, o=[round(float(x), 5) for x in lo], e=round(e, 6), rgb=int(rgb), mt=int(p.get("m") is not None), nb=nb); tv += len(V); tt += len(T)
    h = json.dumps(H, separators=(",", ":")).encode(); z = gzip.compress(len(h).to_bytes(4, "little") + h + b"".join(corpo), 9)
    open(f"{pasta}/{nome}.js", "w").write(f'(window.M3D=window.M3D||{{}})["{nome}"]="{base64.b64encode(z).decode()}";')
    print("OK", nome, len(pecas), "peças", tv, "vértices", tt, "triângulos", round(len(z) * 4 / 3 / 1024), "KB", flush=True)
