"""Escultura por campo de distância: formas lisas que se fundem, cortes e frisos. Cada peça vira malha leve, com normal exata tirada do próprio campo."""
import numpy as np
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
import fast_simplification

v3 = lambda *a: np.array(a, float)
L = lambda q: np.sqrt((q * q).sum(-1))
hyp = lambda a, b: np.sqrt(a * a + b * b)

def su(a, b, k):                                   # união com emenda macia
    if k <= 0: return np.minimum(a, b)
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def ss(a, b, k=0): return -su(-a, b, k)            # a menos b
def si(a, b, k=0): return -su(-a, -b, k)           # só onde há a e b
def una(k, *ds):
    r = ds[0]
    for d in ds[1:]: r = su(r, d, k)
    return r

def el(P, c, r):
    r = np.broadcast_to(np.array(r, float), (3,)); q = (P - np.array(c, float)) / r; k0 = L(q); k1 = L(q / r); return np.where(k1 > 1e-9, k0 * (k0 - 1) / np.maximum(k1, 1e-9), -r.min())
def rc(P, a, b, ra, rb=None):                       # cápsula que afina
    rb = ra if rb is None else rb; a, b = np.array(a, float), np.array(b, float); ba = b - a; t = np.clip(((P - a) @ ba) / (ba @ ba), 0, 1); return L(P - (a + t[..., None] * ba)) - (ra + (rb - ra) * t)
def bx(P, c, h, r=0.0):
    q = np.abs(P - np.array(c, float)) - (np.array(h, float) - r); return L(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
def cil(P, c, r, h, eixo=1, b=0.0):                 # cilindro de raio r e meia altura h
    q = P - np.array(c, float); o = [i for i in range(3) if i != eixo]; d = np.stack([hyp(q[..., o[0]], q[..., o[1]]) - (r - b), np.abs(q[..., eixo]) - (h - b)], -1); return L(np.maximum(d, 0)) + np.minimum(d.max(-1), 0) - b
def toro(P, c, R, r, eixo=1):
    q = P - np.array(c, float); o = [i for i in range(3) if i != eixo]; return hyp(hyp(q[..., o[0]], q[..., o[1]]) - R, q[..., eixo]) - r
def plano(P, n, d):                                # positivo para o lado de n
    n = np.array(n, float); n /= np.linalg.norm(n); return P @ n - d
def gira(P, eixo, ang, c=(0, 0, 0)):               # gira o objeto de ang graus (o ponto gira ao contrário)
    a = -np.radians(ang); q = P - np.array(c, float); i, j = [(1, 2), (2, 0), (0, 1)][eixo]; r = q.copy(); r[..., i] = np.cos(a) * q[..., i] - np.sin(a) * q[..., j]; r[..., j] = np.sin(a) * q[..., i] + np.cos(a) * q[..., j]; return r + np.array(c, float)
def esp(P): r = P.copy(); r[..., 0] = np.abs(r[..., 0]); return r   # espelho em x
def poli(x, y, pts):                               # distância a um polígono no plano
    pts = np.array(pts, float); n = len(pts); d = np.full(x.shape, 1e9); s = np.ones(x.shape)
    for i in range(n):
        a, b = pts[i], pts[i - 1]; ex, ey = b - a; wx, wy = x - a[0], y - a[1]; t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1); d = np.minimum(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
        c1, c2, c3 = y >= a[1], y < b[1], ex * wy > ey * wx; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
    return s * np.sqrt(d)
def ext(d2, z, h, r=0.0):                          # engrossa um desenho plano
    d = np.stack([d2 + r, np.abs(z) - h + r], -1); return L(np.maximum(d, 0)) + np.minimum(d.max(-1), 0) - r
def fio(P, pts, raios, n=160):                     # tubo de raio variável ao longo de uma curva
    from scipy.interpolate import CubicSpline
    pts = np.array(pts, float); t = np.linspace(0, 1, len(pts)); u = np.linspace(0, 1, n); c = CubicSpline(t, pts)(u) if len(pts) > 2 else pts[0] + (pts[1] - pts[0]) * u[:, None]; r = np.interp(u, np.linspace(0, 1, len(raios)), raios)
    k = min(10, n); d, i = cKDTree(c).query(P.reshape(-1, 3), k=k); return (d - r[i]).min(-1).reshape(P.shape[:-1])

def malha(f, lo, hi, res=90, tri=3000, alisa=True):
    """f: função de distância; caixa lo-hi; res: passos no lado maior; tri: teto de triângulos."""
    lo, hi = np.array(lo, float), np.array(hi, float); p = (hi - lo).max() / res; lo = lo - 2 * p; n = np.ceil((hi + 2 * p - lo) / p).astype(int) + 1
    g = [lo[i] + p * np.arange(n[i]) for i in range(3)]; P = np.stack(np.meshgrid(*g, indexing="ij"), -1).reshape(-1, 3); D = np.concatenate([f(b) for b in np.array_split(P, max(1, len(P) // 400000))]).reshape(n)
    if D.min() >= 0 or D.max() <= 0: raise ValueError("peça vazia ou maior que a caixa")
    V, F, _, _ = marching_cubes(D, 0, spacing=(p, p, p)); V = V + lo; F = F[:, ::-1] if _virada(V, F) else F
    if len(F) > tri: V, F = fast_simplification.simplify(V.astype(np.float32), F.astype(np.int32), target_reduction=1 - tri / len(F), agg=4); V = V.astype(float)
    for _ in range(3): d, N = campo(f, V, p * .35); V = V - N * np.clip(d, -p, p)[:, None]
    _, N = campo(f, V, p * .5); u = np.unique(F); m = np.full(len(V), -1); m[u] = np.arange(len(u)); return V[u], N[u], m[F]
def _virada(V, F): a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; return np.einsum("ij,ij->i", a, np.cross(b, c)).sum() < 0
def campo(f, V, e):
    d = f(V); G = np.stack([f(V + np.eye(3)[i] * e) - f(V - np.eye(3)[i] * e) for i in range(3)], -1); return d, G / np.maximum(L(G), 1e-9)[:, None]
