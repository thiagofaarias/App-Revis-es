"""Escultura por campos de distância: formas, junções macias, malha, pesos de osso e empacotamento."""
import base64, json
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification

F = np.float32
v = lambda *a: np.array(a, F)
comp = lambda q: np.sqrt(np.einsum("ij,ij->i", q, q))
lim = lambda x, a=0., b=1.: np.clip(x, a, b)
def suave(a, b, x):
    t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t)
def giro(rx=0, ry=0, rz=0):
    rx, ry, rz = np.radians([rx, ry, rz]); c, s = np.cos, np.sin
    X = np.array([[1, 0, 0], [0, c(rx), -s(rx)], [0, s(rx), c(rx)]]); Y = np.array([[c(ry), 0, s(ry)], [0, 1, 0], [-s(ry), 0, c(ry)]]); Z = np.array([[c(rz), -s(rz), 0], [s(rz), c(rz), 0], [0, 0, 1]])
    return (Y @ X @ Z).astype(F)
def loc(p, c, R=None):
    q = p - v(*c); return q @ R if R is not None else q
def esf(p, c, r): return comp(loc(p, c)) - r
def elip(p, c, r, R=None):
    q = loc(p, c, R); r = v(*r); k0 = comp(q / r); k1 = comp(q / (r * r)); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def caps(p, a, b, r1, r2=None):
    a, b = v(*a), v(*b); r2 = r1 if r2 is None else r2; pa, ba = p - a, b - a; h = lim(pa @ ba / max(float(ba @ ba), 1e-9)); return comp(pa - h[:, None] * ba) - (r1 + (r2 - r1) * h)
def linha(p, pts, rs):
    d = None
    for i in range(len(pts) - 1):
        e = caps(p, pts[i], pts[i + 1], rs[i], rs[i + 1]); d = e if d is None else np.minimum(d, e)
    return d
def caixa(p, c, h, r=.02, R=None):
    q = np.abs(loc(p, c, R)) - (v(*h) - r); return comp(np.maximum(q, 0)) + np.minimum(q.max(1), 0) - r
def toro(p, c, R0, r, R=None):
    q = loc(p, c, R); return np.sqrt((np.sqrt(q[:, 0] ** 2 + q[:, 2] ** 2) - R0) ** 2 + q[:, 1] ** 2) - r
def cil(p, c, r, h, e=.01, R=None):
    q = loc(p, c, R); a = np.sqrt(q[:, 0] ** 2 + q[:, 2] ** 2) - r + e; b = np.abs(q[:, 1]) - h + e; return np.minimum(np.maximum(a, b), 0) + np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2) - e
def une(a, b, k=.0):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def corta(a, b, k=.0): return -une(-a, b, k)          # a menos b
def cruza(a, b, k=.0): return -une(-a, -b, k)
def uneT(l, k):
    d = l[0]
    for e in l[1:]: d = une(d, e, k)
    return d
def espelha(p):
    q = p.copy(); q[:, 0] = np.abs(q[:, 0]); return q

def grad(f, p, e=2e-3):
    g = np.empty_like(p)
    for i in range(3):
        d = np.zeros(3, F); d[i] = e; g[:, i] = (f(p + d) - f(p - d)) / (2 * e)
    return g
def malha(f, lo, hi, cel, alvo=None, agr=5):
    """marching cubes em blocos, com vértices assentados na superfície exata e simplificação por erro quadrático"""
    lo, hi = np.array(lo, F), np.array(hi, F); B = 8; n = np.ceil((hi - lo) / cel / B).astype(int) * B + 1; vol = np.full(n, 1., F); nb = (n - 1) // B
    c = np.stack(np.meshgrid(*[np.arange(k) for k in nb], indexing="ij"), -1).reshape(-1, 3); m = lo + (c * B + B / 2).astype(F) * cel; d = f(m); perto = np.abs(d) < B * cel * 1.9
    for (i, j, k), s in zip(c[~perto], d[~perto]): vol[i * B:i * B + B + 1, j * B:j * B + B + 1, k * B:k * B + B + 1] = 1. if s > 0 else -1.
    g = np.stack(np.meshgrid(*[np.arange(B + 1)] * 3, indexing="ij"), -1).reshape(-1, 3); L = c[perto]
    for q in range(0, len(L), 400):
        l = L[q:q + 400]; P = lo + ((l[:, None] * B + g[None]).reshape(-1, 3)).astype(F) * cel; D = f(P).reshape(len(l), B + 1, B + 1, B + 1)
        for (i, j, k), x in zip(l, D): vol[i * B:i * B + B + 1, j * B:j * B + B + 1, k * B:k * B + B + 1] = x
    V, T, _, _ = marching_cubes(vol, 0., spacing=(cel,) * 3); V = V.astype(F) + lo
    def assenta(V, vezes=2, teto=.6):
        for _ in range(vezes):
            g = grad(f, V, cel * .3); s = f(V) / np.maximum((g * g).sum(1), .05); V = V - (lim(s, -teto * cel, teto * cel)[:, None] * g).astype(F)
        return V
    V = assenta(V)
    if alvo and alvo < len(T): V, T = fast_simplification.simplify(V, T.astype(np.int32), target_count=alvo, agg=agr); V = assenta(V.astype(F), 2, 1.)
    N = grad(f, V, cel * .35); N /= np.maximum(comp(N), 1e-6)[:, None]
    a, b, c2 = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; fn = np.cross(b - a, c2 - a); inv = (fn * (N[T[:, 0]] + N[T[:, 1]] + N[T[:, 2]])).sum(1).sum() < 0
    if inv: T = T[:, ::-1]
    fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[comp(fn.astype(F)) > 1e-9]
    return V.astype(F), N.astype(F), T.astype(np.uint32)

def oclusao(f, V, N, k=1.6, passos=(.02, .05, .1, .18, .3)):
    o = np.zeros(len(V), F)
    for i, h in enumerate(passos): o += np.maximum(0, h - f(V + N * (h + .004))) * (.55 ** i) / h * .9
    return np.exp(-o * k * .6)

def pesos(V, ossos, infl, extra=()):
    """infl: osso -> [(a, b, raio, sigma)]; extra: função(V) -> [(osso, máscara)] aplicadas por cima"""
    nomes = list(ossos); W = np.zeros((len(V), len(nomes)), F)
    for n, l in infl.items():
        for a, b, r, s in l: W[:, nomes.index(n)] += np.exp(-lim(caps(V, a, b, r), -.4, 2) / s)
    W /= np.maximum(W.sum(1, keepdims=True), 1e-12)
    for n, m in (extra(V) if callable(extra) else extra):
        m = lim(m)[:, None]; W *= 1 - m; W[:, nomes.index(n)] += m[:, 0]
    return W
def quatro(W):
    I = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, I, 1); w[w < .012] = 0; w /= w.sum(1, keepdims=True); q = np.floor(w * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1); I[q == 0] = 0; return I.astype(np.uint8), q.astype(np.uint8)
def linear(h):
    h = h.lstrip("#"); c = np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).astype(F)
def mistura(a, b, m): return a * (1 - m[:, None]) + b * m[:, None]

class Pacote:
    """junta malhas com atributos compactos: posição 16 bits, normal e cor 8 bits, 4 ossos por vértice, e um canal livre de 4 bytes"""
    def __init__(s): s.idx, s.bruto = {}, bytearray()
    def bloco(s, a):
        while len(s.bruto) % 4: s.bruto += b"\0"
        o = len(s.bruto); s.bruto += a.tobytes(); return o
    def malha(s, nome, partes, meta=None):
        """partes: lista de dict(V, N, T, cor (n,3 linear 0..1), ao, W ou (I,w), x (n,4 0..255))"""
        V, N, T, C, I, W, X, b = [], [], [], [], [], [], [], 0
        for q in partes:
            n = len(q["V"]); V.append(q["V"]); N.append(q["N"]); T.append(q["T"].astype(np.uint32) + b); b += n; i, w = quatro(q["W"]); I.append(i); W.append(w)
            c = np.broadcast_to(q["cor"], (n, 3)); ao = np.broadcast_to(np.asarray(q.get("ao", 1.), F), (n,)); C.append(np.concatenate([np.sqrt(lim(c)), ao[:, None]], 1)); X.append(np.broadcast_to(np.asarray(q.get("x", (0, 0, 0, 0))), (n, 4)))
        V, N, T, C, I, W, X = map(np.concatenate, (V, N, T, C, I, W, X)); lo, hi = V.min(0), V.max(0)
        P = np.round((V - lo) / np.maximum(hi - lo, 1e-9) * 65535).astype(np.uint16); P = np.concatenate([P, np.zeros((len(P), 1), np.uint16)], 1); Nq = np.concatenate([np.round(N * 127).astype(np.int8), np.zeros((len(N), 1), np.int8)], 1)
        T = T.reshape(-1); T = T.astype(np.uint16 if len(V) < 65536 else np.uint32)
        s.idx[nome] = {"n": len(V), "t": len(T), "lo": [round(float(a), 5) for a in lo], "hi": [round(float(a), 5) for a in hi], "p": s.bloco(P), "N": s.bloco(Nq), "c": s.bloco(np.round(lim(C) * 255).astype(np.uint8)), "I": s.bloco(I), "w": s.bloco(W), "x": s.bloco(np.clip(np.round(X), 0, 255).astype(np.uint8)), "i": s.bloco(T), "i32": int(T.dtype == np.uint32), **(meta or {})}
        print(f"{nome}: {len(V)} vértices, {len(T) // 3} triângulos")
    def salva(s, arq, var, cab, extra=None):
        t = f"/* {cab} Gerado por ferramentas/corpos. */\nwindow.{var} = {json.dumps({**(extra or {}), 'malhas': s.idx}, separators=(',', ':'), ensure_ascii=False)};\nwindow.{var}.bruto = \"{base64.b64encode(bytes(s.bruto)).decode()}\";\n"; open(arq, "w").write(t); print(arq, len(t) // 1024, "KB")
