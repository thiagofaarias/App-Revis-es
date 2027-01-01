"""Malhas montadas ponto a ponto, para o que é fino demais para esculpir: penas, lâminas, chifres e símbolos."""
import numpy as np
from scipy.interpolate import CubicSpline
L = lambda q: np.sqrt((q * q).sum(-1))
def norm(v): return v / np.maximum(L(v)[..., None], 1e-9)
def curva(pts, n):
    pts = np.array(pts, float); u = np.linspace(0, 1, n)
    pts = pts[np.concatenate([[True], L(np.diff(pts, axis=0)) > 1e-6])]
    if len(pts) == 2: return pts[0] + (pts[1] - pts[0]) * u[:, None]
    t = np.concatenate([[0], np.cumsum(L(np.diff(pts, axis=0)) ** .7)]); return CubicSpline(t / t[-1], pts)(u)
def junta(*ms):
    V, N, F, o = [], [], [], 0
    for v, n, f in ms: V.append(v); N.append(n); F.append(f + o); o += len(v)
    return np.concatenate(V), np.concatenate(N), np.concatenate(F)
def _orienta(V, N, F):
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; m = (np.cross(b - a, c - a) * (N[F[:, 0]] + N[F[:, 1]] + N[F[:, 2]])).sum(1) < 0; F = F.copy(); F[m] = F[m][:, ::-1]; ar = L(np.cross(b - a, c - a)); return V, N, F[ar > 1e-10]
def tubo(pts, raios, lados=10, n=28, anel=None, achata=None):
    """anel=(passo, altura): gomos ao longo do tubo; achata=(eixo, fator)"""
    c = curva(pts, n); T = norm(np.gradient(c, axis=0)); r = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(raios)), raios); s = np.concatenate([[0], np.cumsum(L(np.diff(c, axis=0)))])
    if anel: k = (s / anel[0]) % 1; r = r + anel[1] * (1 - (2 * k - 1) ** 4 * 1.6) * np.clip(r / max(raios), .15, 1)
    u = np.cross(T[0], [0, 0, 1.]); u = u if L(u) > .1 else np.cross(T[0], [1., 0, 0]); U = [norm(u)]
    for i in range(1, n): u = U[-1] - T[i] * (U[-1] @ T[i]); U.append(norm(u))
    U = np.array(U); W = np.cross(T, U); a = np.linspace(0, 2 * np.pi, lados, endpoint=False); dr = np.gradient(r, np.maximum(s, 1e-9) + np.arange(n) * 1e-9); O = U[:, None] * np.cos(a)[None, :, None] + W[:, None] * np.sin(a)[None, :, None]; P = c[:, None] + O * r[:, None, None]; N = norm(O - T[:, None] * dr[:, None, None])
    V, N = P.reshape(-1, 3), N.reshape(-1, 3); F = []
    for i in range(n - 1):
        for j in range(lados): p, q = i * lados + j, i * lados + (j + 1) % lados; F += [(p, q, p + lados), (q, q + lados, p + lados)]
    for e, t in ((0, -T[0]), (n - 1, T[-1])):        # tampas
        o = len(V); V = np.concatenate([V, c[e:e + 1]]); N = np.concatenate([N, t[None]]); F += [(o, e * lados + j, e * lados + (j + 1) % lados) for j in range(lados)]
    return _orienta(V, N, np.array(F))
def folha(a, b, larg, esp, normal=0, n=8, arco=0.0, perfil=None, dentes=0):
    """pena ou lâmina: miolo alto e bordas finas, com as quatro faces bem marcadas"""
    a, b = np.array(a, float), np.array(b, float); e = b - a; h = np.linalg.norm(e); e /= h; m = np.eye(3)[normal]; m = m - e * (m @ e); m /= np.linalg.norm(m); q = np.cross(e, m); t = np.linspace(0, 1, n); w = np.interp(t, *perfil) if perfil else np.clip(1.0 - t ** 2.6, 0, 1) ** .8 * np.clip(.45 + t * 2.2, 0, 1); w = np.maximum(w, .0) * larg; c = a + e * (t * h)[:, None] + m * (arco * np.sin(np.pi * t * .5) ** 2)[:, None]
    k = esp * (w / larg) ** .5; A, B, C, D = c + q * w[:, None], c + m * k[:, None], c - q * w[:, None], c - m * k[:, None]; V, N, F = [], [], []; o = 0
    for X, Y in ((A, B), (B, C), (C, D), (D, A)):
        nn = norm(np.cross(Y - X + e * 1e-6, np.gradient(c, axis=0))); nn = np.where(((((X + Y) / 2 - c) * nn).sum(1) < 0)[:, None], -nn, nn); nn[-1] = nn[-2]; V += [X, Y]; N += [nn, nn]; F += [f for i in range(n - 1) for f in ((o + i, o + n + i, o + i + 1), (o + n + i, o + n + i + 1, o + i + 1))]; o += 2 * n
    return _orienta(np.concatenate(V), np.concatenate(N), np.array(F))
def esfera(c, r, n=10): a, b = np.meshgrid(np.linspace(0, np.pi, n), np.linspace(0, 2 * np.pi, n * 2, endpoint=False), indexing="ij"); N = np.stack([np.sin(a) * np.cos(b), np.cos(a), np.sin(a) * np.sin(b)], -1).reshape(-1, 3); m = n * 2; F = [f for i in range(n - 1) for j in range(m) for f in ((i * m + j, i * m + (j + 1) % m, (i + 1) * m + j), (i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j))]; r = np.broadcast_to(np.array(r, float), (3,)); return _orienta(np.array(c) + N * r, norm(N / r), np.array(F))

# ---------- símbolos das doze casas: traços num quadro de -1 a 1 ----------
_arc = lambda cx, cy, r, a0, a1, n=9, ry=None: [(cx + r * np.cos(np.radians(a)), cy + (ry or r) * np.sin(np.radians(a))) for a in np.linspace(a0, a1, n)]
SIMBOLO = {
 "aries": [_arc(-.42, .42, .38, 200, 20, 9) + [(-.02, .1), (0, -.85)], [(0, -.85), (.02, .1)] + _arc(.42, .42, .38, 160, -20, 9)],
 "touro": [_arc(0, -.28, .5, 0, 360, 21), _arc(0, .78, .62, 190, 350, 13, .56)],
 "gemeos": [_arc(0, 1.45, 1.1, 232, 308, 9), _arc(0, -1.45, 1.1, 128, 52, 9), [(-.3, .5), (-.3, -.5)], [(.3, .5), (.3, -.5)]],
 "cancer": [_arc(-.45, .22, .2, 0, 360, 13), _arc(.0, .02, .78, 165, 40, 11, .52), _arc(.45, -.22, .2, 0, 360, 13), _arc(.0, -.02, .78, -15, -140, 11, .52)],
 "leao": [_arc(-.42, -.15, .22, 0, 360, 13), [(-.28, .02), (-.45, .35), (-.3, .72), (.1, .78), (.38, .5), (.3, .1), (.16, -.35), (.25, -.7), (.5, -.72), (.62, -.55)]],
 "virgem": [[(-.85, .55), (-.68, .6), (-.62, .35), (-.62, -.5)], [(-.62, .35), (-.42, .6), (-.26, .35), (-.26, -.5)], [(-.26, .35), (-.06, .6), (.1, .35), (.1, -.45), (.28, -.72), (.45, -.85)], [(.1, .2), (.36, .45), (.55, .2), (.45, -.2), (.1, -.55), (-.1, -.8)]],
 "libra": [[(-.8, -.55), (.8, -.55)], [(-.8, -.15), (-.34, -.15)] + _arc(0, .18, .42, 232, -52, 15) + [(.34, -.15), (.8, -.15)]],
 "escorpiao": [[(-.85, .55), (-.68, .6), (-.62, .35), (-.62, -.5)], [(-.62, .35), (-.42, .6), (-.26, .35), (-.26, -.5)], [(-.26, .35), (-.06, .6), (.1, .35), (.1, -.4), (.28, -.66), (.52, -.62), (.74, -.36)], [(.5, -.36), (.74, -.34), (.76, -.6)]],
 "sagitario": [[(-.7, -.7), (.7, .7)], [(.12, .7), (.7, .7), (.7, .12)], [(-.55, -.02), (-.02, -.55)]],
 "capricornio": [[(-.8, .55), (-.6, .6), (-.48, .3), (-.46, -.4)], [(-.46, .2), (-.2, .6), (.02, .35), (.04, -.3), (-.1, -.72), (-.36, -.8)], [(.04, -.2), (.3, .12), (.58, -.1), (.46, -.44), (.2, -.44), (.04, -.24)]],
 "aquario": [[(-.8, .2), (-.5, .48), (-.28, .16), (.02, .46), (.24, .14), (.54, .44), (.8, .14)], [(-.8, -.34), (-.5, -.06), (-.28, -.38), (.02, -.08), (.24, -.4), (.54, -.1), (.8, -.4)]],
 "peixes": [_arc(-1.15, 0, .85, 58, -58, 11), _arc(1.15, 0, .85, 122, 238, 11), [(-.62, 0), (.62, 0)]],
}
def traco(pts, n=None):
    p = np.array(pts, float); n = n or max(6, len(p) * 3)
    if len(p) <= 3: return np.concatenate([p[i] + (p[i + 1] - p[i]) * np.linspace(0, 1, 5)[:, None] for i in range(len(p) - 1)])
    return curva(p, n)
