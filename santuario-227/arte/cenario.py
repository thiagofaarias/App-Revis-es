"""Monta o templo por dentro, o templo por fora e a montanha; calcula a luz (fogo, luar, energia da casa) com três rebatidas e grava por vértice."""
import sys, os, time
import numpy as np
from direta import junta, norm, L, tubo, esfera, _orienta, curva
AQUI = os.path.dirname(os.path.abspath(__file__)); v = lambda *a: np.array(a, float)
def placa(o, u, w, nu=1, nv=1):
    """retângulo dividido; a frente olha para u x w"""
    o, u, w = map(lambda q: np.array(q, float), (o, u, w)); a, b = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1), indexing="ij"); V = o + a[..., None] * u + b[..., None] * w; N = np.broadcast_to(norm(np.cross(u, w)[None])[0], V.shape); i, j = np.meshgrid(np.arange(nu), np.arange(nv), indexing="ij"); k = (i * (nv + 1) + j).ravel(); m = nv + 1; F = np.concatenate([np.stack([k, k + m, k + 1], 1), np.stack([k + 1, k + m, k + m + 1], 1)]); return V.reshape(-1, 3), N.reshape(-1, 3).copy(), F
def caixa(c, h, d=9., fora=""):
    c, h = np.array(c, float), np.array(h, float); n = lambda t: max(1, int(np.ceil(2 * t / d))); x, y, z = h; r = []
    if "+x" not in fora: r.append(placa(c + v(x, -y, z), v(0, 0, -2 * z), v(0, 2 * y, 0), n(z), n(y)))
    if "-x" not in fora: r.append(placa(c + v(-x, -y, -z), v(0, 0, 2 * z), v(0, 2 * y, 0), n(z), n(y)))
    if "+y" not in fora: r.append(placa(c + v(-x, y, z), v(2 * x, 0, 0), v(0, 0, -2 * z), n(x), n(z)))
    if "-y" not in fora: r.append(placa(c + v(-x, -y, -z), v(2 * x, 0, 0), v(0, 0, 2 * z), n(x), n(z)))
    if "+z" not in fora: r.append(placa(c + v(-x, -y, z), v(2 * x, 0, 0), v(0, 2 * y, 0), n(x), n(y)))
    if "-z" not in fora: r.append(placa(c + v(x, -y, -z), v(-2 * x, 0, 0), v(0, 2 * y, 0), n(x), n(y)))
    return junta(*r)
def torno(c, perfil, lados=32, canelura=0, faixa=None, liso=.9):
    """perfil: (raio, altura) de baixo para cima; canelura: número de sulcos na faixa de alturas"""
    c = np.array(c, float); P = np.array(perfil, float); m = lados; a = np.linspace(0, 2 * np.pi, m, endpoint=False); V, N = [], []
    def anel(i, t): r, y = P[i]; k = np.ones(m); dk = np.zeros(m); s = canelura and faixa[0] <= y <= faixa[1]; k = 1 - .075 * np.abs(np.sin(a * canelura / 2)) ** 1.1 if s else k; dk = -.075 * np.cos(a * canelura / 2) * np.sign(np.sin(a * canelura / 2)) * canelura / 2 if s else dk; rr = r * k; pos = c + np.stack([np.cos(a) * rr, np.full(m, y), np.sin(a) * rr], 1); tg = np.stack([-np.sin(a) * k + np.cos(a) * dk, 0 * a, np.cos(a) * k + np.sin(a) * dk], 1); up = np.stack([np.cos(a) * t[0], np.full(m, t[1]), np.sin(a) * t[0]], 1); return pos, norm(np.cross(up, tg))
    F = []; o = 0; ds = np.diff(P, axis=0); ds = ds / np.maximum(L(ds)[:, None], 1e-9)
    for i in range(len(P) - 1):                       # quina viva entre trechos que dobram muito
        ta = ds[i - 1] if i and ds[i - 1] @ ds[i] > liso else ds[i]; tb = ds[i + 1] if i + 2 < len(P) and ds[i + 1] @ ds[i] > liso else ds[i]
        for q, t in ((i, ta + ds[i]), (i + 1, tb + ds[i])): p, n = anel(q, t); V.append(p); N.append(n)
        j = np.arange(m); k = (j + 1) % m; F += [np.stack([o + j, o + k, o + m + j], 1), np.stack([o + k, o + m + k, o + m + j], 1)]; o += 2 * m
    return _orienta(np.concatenate(V), np.concatenate(N), np.concatenate(F))
def coluna(c, h, r=.5, lados=60, seg=8, sulcos=20):
    b = .16 * r / .5; cap = .55 * r / .5; y = np.linspace(b * 2.1, h - cap, seg); R = r * (1 - .17 * np.linspace(0, 1, seg) ** 1.6)
    return junta(torno(c, [(r, y[0])] + [(R[i], y[i]) for i in range(1, seg)], lados, sulcos, (0, h)), torno(c, [(r * 1.34, 0), (r * 1.34, b * .7), (r * 1.26, b), (r * 1.10, b * 1.2), (r * 1.18, b * 1.5), (r * 1.14, b * 1.9), (r * 1.0, b * 2.1)], 28), torno(c, [(R[-1] * .96, h - cap), (R[-1] * 1.02, h - cap * .9), (R[-1] * .97, h - cap * .84), (R[-1] * 1.0, h - cap * .78), (R[-1] * 1.25, h - cap * .55), (R[-1] * 1.42, h - cap * .36), (R[-1] * 1.45, h - cap * .32)], 32), caixa(c + v(0, h - cap * .16, 0), (r * 1.32, cap * .16, r * 1.32)))

def assa(pecas, luzes, ceu=None, lua=None, n=128, albedo=.62, rebate=3, bloqueia=()):
    """luzes: (pos, canal, força, raio). ceu: função direção->cor do canal 1. lua: (direção, força, abertura)."""
    import trimesh; from trimesh.ray.ray_pyembree import RayMeshIntersector
    V = np.concatenate([p[0] for p in pecas]); N = np.concatenate([p[1] for p in pecas]); o = np.cumsum([0] + [len(p[0]) for p in pecas]); F = np.concatenate([p[2] + k for p, k in zip(pecas, o)]); R = RayMeshIntersector(trimesh.Trimesh(V, F, process=False)); O = V + N * .012; D = np.zeros((len(V), 3)); rng = np.random.default_rng(3)
    for pos, canal, forca, raio in luzes:
        am = 12 if raio > 0 else 1; s = np.zeros(len(V))
        for k in range(am): q = np.array(pos, float) + rng.normal(size=3) * raio * .6; d = q - O; r = L(d); d = d / r[:, None]; c = np.clip((d * N).sum(1), 0, 1); i = np.where(c > 0)[0]; loc, ray, _ = R.intersects_location(O[i], d[i], multiple_hits=False); viu = np.ones(len(i), bool); dist = L(loc - O[i][ray]); viu[ray[dist < r[i][ray] - .05]] = False; s[i[viu]] += (c / (r * r + .05))[i[viu]]
        D[:, canal] += s / am * forca
    if lua:
        d0 = norm(np.array([lua[0]], float))[0]; s = np.zeros(len(V))
        for k in range(20): d = norm((d0 + rng.normal(size=3) * lua[2])[None])[0]; c = np.clip(N @ d, 0, 1); i = np.where(c > 0)[0]; b = R.intersects_any(O[i], np.broadcast_to(d, (len(i), 3))); s[i[~b]] += c[i[~b]]
        D[:, 1] += s / 20 * lua[1]
    i = np.arange(n) + .5; ph = np.pi * (1 + 5 ** .5) * i; ct = np.sqrt(1 - i / n); st = np.sqrt(i / n); B = np.stack([np.cos(ph) * st, np.sin(ph) * st, ct], 1); a = np.where(np.abs(N[:, [1]]) < .9, [[0., 1., 0.]], [[1., 0., 0.]]); t = norm(np.cross(a, N)); b = np.cross(N, t); rot = rng.random(len(V)) * 6.283; T = np.zeros((len(V) * n,), np.int32) - 1; sky = np.zeros(len(V)); blocos = np.array_split(np.arange(len(V)), max(1, len(V) * n // 1500000))
    for g in blocos:
        cr, sr = np.cos(rot[g])[:, None], np.sin(rot[g])[:, None]; bx, by = B[:, 0] * cr - B[:, 1] * sr, B[:, 0] * sr + B[:, 1] * cr; d = (bx[..., None] * t[g][:, None] + by[..., None] * b[g][:, None] + B[:, 2][None, :, None] * N[g][:, None]).reshape(-1, 3); h = R.intersects_first(np.repeat(O[g], n, 0), d).astype(np.int32); T[g[0] * n:(g[-1] + 1) * n] = h
        if ceu: sky[g] = np.where(h < 0, ceu(d), 0).reshape(-1, n).mean(1)
    D[:, 1] += sky; T = T.reshape(-1, n); E = D.copy()
    for _ in range(rebate): Ft = E[F].mean(1) * albedo; Ft = np.concatenate([Ft, np.zeros((1, 3))]); E = D + Ft[T].mean(1)
    ab = (T < 0).mean(1); return [(E[o[k]:o[k + 1]], ab[o[k]:o[k + 1]]) for k in range(len(pecas))]
def codifica(E, teto): return np.sqrt(np.clip(E / np.array(teto), 0, 1))

# ================= salão =================
ZC = [8.6, 5.1, 1.6, -1.9, -5.4, -8.9]
def salao():
    M = {}; d = .5; X, H, ZF, ZB = 7.6, 8.4, 13.0, -12.2
    M["piso"] = placa((-X, 0, ZF), (2 * X, 0, 0), (0, 0, ZB - ZF), 66, 108)
    pare = [placa((-X, 0, ZF), (0, 0, ZB - ZF), (0, H, 0), 36, 14), placa((X, 0, ZB), (0, 0, ZF - ZB), (0, H, 0), 36, 14)]
    pare = [(a, n * s, f) for (a, n, f), s in zip(pare, (1, 1))]; pare = [_orienta(a, np.broadcast_to([(1., 0, 0), (-1., 0, 0)][i], a.shape).copy(), f) for i, (a, n, f) in enumerate(pare)]
    pl, ph = 1.75, 5.1                                # portal do fundo
    f = [placa((-X, 0, ZB), (X - pl, 0, 0), (0, H + 1.5, 0), 14, 16), placa((pl, 0, ZB), (X - pl, 0, 0), (0, H + 1.5, 0), 14, 16), placa((-pl, ph, ZB), (2 * pl, 0, 0), (0, H + 1.5 - ph, 0), 8, 8)]
    mold = [caixa((s * (pl + .22), ph / 2, ZB + .14), (.22, ph / 2, .2), .5) for s in (-1, 1)] + [caixa((0, ph + .26, ZB + .16), (pl + .75, .26, .26), .5), caixa((0, ph + .62, ZB + .12), (pl + .55, .10, .2), .5)] + [torno(v(0, 6.92, ZB + .10) * [1, 1, 1], [(1.02, 0), (1.02, .01)], 8)][:0]
    pil = [caixa((s * (X - .12), H / 2, z), (.14, H / 2, .42), .7, "+x" if s > 0 else "-x") for s in (-1, 1) for z in ZC] + [caixa((s * (X - .10), .35, .4), (.12, .35, 12.6), .7) for s in (-1, 1)]
    M["parede"] = junta(*pare, *f, *mold, *pil)
    M["coluna"] = junta(*[coluna(v(s * 4.5, 0, z), 6.5, .52) for s in (-1, 1) for z in ZC])
    viga = [caixa((s * 4.5, 6.5 + .42, .4), (.56, .42, 12.6), .6, "") for s in (-1, 1)] + [caixa((s * 4.5, 7.46, .4), (.66, .12, 12.6), .6) for s in (-1, 1)] + [caixa((0, 7.9, z), (X, .34, .30), .7) for z in ZC] + [caixa((s * 2.2, 8.05, .4), (.18, .2, 12.6), .8) for s in (-1, 1)]
    trig = [caixa((s * (4.5 - .59), 6.9, z + k * .16), (.03, .36, .055), 9) for s in (-1, 1) for z in np.arange(-11.2, 12.4, 1.17) for k in (-1, 0, 1)]
    forro = [_orienta(*(lambda a, n, f: (a, np.broadcast_to([0., -1, 0], a.shape).copy(), f))(*placa((x0, H, ZF), (x1 - x0, 0, 0), (0, 0, ZB - ZF), nx, 40))) for x0, x1, nx in ((-X, -1.7, 12), (1.7, X, 12))]   # fenda central aberta para o luar
    M["teto"] = junta(*viga, *trig, *forro)
    deg = [caixa((0, .14 * (i + .5), ZB + 1.0 + (2 - i) * .42), (3.1 - i * .25, .07, .95 + (0) * .42), .45, "-y") for i in range(3)]
    br = lambda x, z: junta(torno((x, 0, z), [(.34, 0), (.34, .07), (.26, .10), (.10, .22), (.075, .55), (.11, .80), (.075, .88), (.16, .98), (.40, 1.16), (.47, 1.26), (.44, 1.27), (.30, 1.18), (.0, 1.14)], 20, liso=.8), *[tubo([(x + np.cos(a) * .10, .55, z + np.sin(a) * .10), (x + np.cos(a) * .32, .9, z + np.sin(a) * .32), (x + np.cos(a) * .46, 1.24, z + np.sin(a) * .46)], [.022, .018, .024], 6, 8) for a in (.5, 2.6, 4.7)])
    M["degrau"] = junta(*deg); M["braseiro"] = junta(*[br(x, z) for x, z in BRAS]); return M
BRAS = [(-3.1, 3.4), (3.1, 3.4), (-3.1, -6.6), (3.1, -6.6), (-3.1, 9.6), (3.1, 9.6)]
def faz_salao():
    M = salao(); nomes = list(M); luz = [((x, 1.75, z), 0, 10.5, .22) for x, z in BRAS] + [((x, y, -11.7), 2, 3.0, .25) for x in (-1, 0, 1) for y in (.9, 2.4, 3.9)] + [((0, 6.9, -11.4), 2, 3.5, .3)] + [((np.cos(a) * 2.2, .16, np.sin(a) * 2.2 - .0), 2, .85, .2) for a in np.linspace(0, 6.283, 7)[:-1]]
    E = assa([M[n] for n in nomes], luz, lambda d: np.where(d[:, 1] > .25, 1.5, .0) + np.where(d[:, 2] > .55, .55, 0), ((.30, 1, .16), 3.6, .035), 120); return {n: (*M[n], codifica(e, (3.2, 2.2, 2.6)), {"m": n}) for n, (e, ab) in zip(nomes, E)}

# ================= templo por fora =================
def templo():
    r = []; w, c = 3.3, 4.6; r += [caixa((0, .16 * (i + .5), 0), (w + .55 - i * .2, .08, c + .55 - i * .2), 1.2, "-y") for i in range(3)]; y = .48; h = 3.1; cols = [(x, s * (c - .35)) for x in np.linspace(-w + .35, w - .35, 6) for s in (-1, 1)] + [(s * (w - .35), z) for s in (-1, 1) for z in np.linspace(-c + .35, c - .35, 7)[1:-1]]
    r += [junta(torno((x, y, z), [(.27, 0), (.265, .8), (.25, 1.8), (.215, h - .30), (.30, h - .16), (.32, h - .12)], 14, liso=.8), caixa((x, y + h - .06, z), (.33, .06, .33))) for x, z in cols]
    cw = .62                                          # cela com a porta aberta na frente
    r += [caixa((s * 2.1, y + h / 2, -.2), (.12, h / 2, 3.1), 1.0) for s in (-1, 1)] + [caixa((0, y + h / 2, -3.2), (2.1, h / 2, .12), 1.0)] + [caixa((s * (1.4 - .03), y + h / 2, 2.8), (.73 - .03, h / 2, .12), .7) for s in (-1, 1)] + [caixa((0, y + h - .35, 2.8), (cw + .1, .35, .12), .7)] + [caixa((0, y + .01, 0), (w, .01, c), 1.2, "-y")]
    t = y + h; r += [caixa((0, t + .22, 0), (w, .22, c), 1.2), caixa((0, t + .60, 0), (w - .04, .16, c - .04), 1.2), caixa((0, t + .82, 0), (w + .22, .07, c + .22), 1.2)]; r += [caixa((x + k * .07, t + .60, s * (c - .02)), (.022, .15, .03)) for s in (-1, 1) for x in np.linspace(-w + .2, w - .2, 11) for k in (-1, 0, 1)] + [caixa((s * (w - .02), t + .60, z), (.03, .15, .09)) for s in (-1, 1) for z in np.linspace(-c + .2, c - .2, 14)]
    b, a = t + .89, 1.35; W, C = w + .25, c + .25     # telhado e frontões
    for s in (-1, 1):
        o = v(s * W, b, -s * C); u = v(0, 0, s * 2 * C); k = v(-s * W, a, 0); r.append(placa(o, u, k, 10, 4)); r += [tubo([v(s * W, b + .03, z), v(0, b + a + .03, z)], [.045, .045], 5, 4) for z in np.linspace(-C, C, 19)]
    for s in (-1, 1):
        V = np.array([(-W + .3, b, s * (C - .45)), (W - .3, b, s * (C - .45)), (0, b + a - .14, s * (C - .45)), (0, b, s * (C - .45)), (-W / 2, b + a / 2 - .07, s * (C - .45)), (W / 2, b + a / 2 - .07, s * (C - .45))]); r.append(_orienta(V, np.broadcast_to([0., 0, s], V.shape).copy(), np.array([(0, 3, 4), (3, 2, 4), (3, 1, 5), (3, 5, 2)])))
        for q in (-1, 1): p0, p1 = v(q * (W + .02), b + .04, s * (C - .1)), v(0, b + a + .06, s * (C - .1)); e = norm((p1 - p0)[None])[0]; n = v(-e[1], e[0], 0) * (1 if e[0] > 0 else -1); hz = v(0, 0, .16 * s); hn = n * .07; cs = [p0 + hn + hz, p0 - hn + hz, p0 - hn - hz, p0 + hn - hz]; d = p1 - p0; cen = (p0 + p1) / 2; fs = []
        for q in (-1, 1):
            p0, p1 = v(q * (W + .02), b + .04, s * (C - .1)), v(0, b + a + .06, s * (C - .1)); d = p1 - p0; e = norm(d[None])[0]; n = np.cross(e, [0, 0, 1.]); n = n if n[1] > 0 else -n; hz = v(0, 0, .17); hn = n * .08
            for A, Bv, nn in ((p0 + hn - hz, 2 * hz, n), (p0 - hn - hz, 2 * hz, -n), (p0 - hn + hz * s, 2 * hn, v(0, 0, s)), (p0 - hn - hz * s, 2 * hn, v(0, 0, -s))): VV = np.array([A, A + d, A + Bv, A + d + Bv]); fs.append(_orienta(VV, np.broadcast_to(nn, VV.shape).copy(), np.array([(0, 1, 2), (1, 3, 2)])))
        r += fs
        r += [torno((q * (W - .02), b + .05, s * (C - .1)), [(.14, 0), (.14, .1), (.05, .2), (.13, .36), (.03, .52)], 8, liso=.8) for q in (-1, 1)] + [torno((0, b + a + .08, s * (C - .1)), [(.17, 0), (.17, .1), (.06, .2), (.18, .42), (.02, .68)], 8, liso=.8)]
    return junta(*r)
def faz_templo():
    M = templo(); ch = placa((-9, 0, 9), (18, 0, 0), (0, 0, -18), 6, 6); E = assa([M, ch], [((0, 1.5, -1.0), 2, 6, .3), ((0, 1.9, 1.4), 2, 4, .3), ((0, 1.5, 3.7), 2, 1.6, .2)] + [((s * 1.9, 1.6, 5.9), 0, 5.5, .2) for s in (-1, 1)], lambda d: .55 + .5 * np.clip(d[:, 1], 0, 1), ((-.55, .75, .55), 1.7, .04), 110)[0]; return {"templo": (*M, codifica(E[0], (3.0, 2.2, 3.0)), {"m": "templo"})}

# ================= montanha =================
NC = 13
def casas():                                         # posição, altura e para onde cada casa olha
    r = []
    for i in range(NC): t = i / (NC - 1); s = -1 if i % 2 == 0 else 1; x = s * (10.5 - 5.0 * t) * (0 if i == NC - 1 else 1); z = -i * 11.5; y = 2 + i * 7.0 + 8 * t ** 2; r.append((x, y, z, -s * .38 if i < NC - 1 else 0))
    return r
def caminho():
    C = casas(); r = []
    for i in range(-1, NC - 1):
        b = np.array(C[i + 1][:3]); g = C[i + 1][3]; fr = b + v(np.sin(g) * 6.1, 0, np.cos(g) * 6.1)
        if i < 0: a = v(1.5, -3.0, 19.); m = [(a + fr) / 2 + v(-1.5, 0, 0)]
        else: p = np.array(C[i][:3]); s = -np.sign(p[0]); a = p + v(s * 5.0, 0, -1.5); m = [a + (fr - a) * .35 + v(s * 2.2, 0, 1.8), a + (fr - a) * .72 + v(s * 1.6, 0, 2.2)]
        pts = [a, *m, fr]; c = curva(pts, 60); k = np.linspace(0, 1, 60); c[:, 1] = a[1] + (fr[1] - a[1]) * np.clip((k - .03) / .94, 0, 1); r.append(c)
    return r
def ruido(x, z, seed=5):
    rng = np.random.default_rng(seed); g = rng.random((256, 256)); 
    def n(x, z): i, j = np.floor(x).astype(int), np.floor(z).astype(int); u, w = x - i, z - j; u, w = u * u * (3 - 2 * u), w * w * (3 - 2 * w); q = lambda a, b: g[a & 255, b & 255]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - w) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * w
    return n
def faz_montanha():
    C = casas(); cam = caminho(); n = ruido(0, 0); xs = np.concatenate([np.linspace(-120, -34, 24, endpoint=False), np.linspace(-34, 34, 124), np.linspace(34, 120, 25)[1:]]); zs = np.concatenate([np.linspace(60, 26, 12, endpoint=False), np.linspace(26, -152, 300), np.linspace(-152, -250, 26)[1:]]); X, Z = np.meshgrid(xs, zs, indexing="ij")
    cz = np.array([c[2] for c in C])[::-1]; cy = np.array([c[1] for c in C])[::-1]; eixo = np.interp(Z, np.concatenate([[-250, -175], cz, [26, 60]]), np.concatenate([[30, 92], cy + np.where(cz == cz[0], 0, 0), [-4, -8]]))
    wx = X + 7 * (n(X * .06 + 9, Z * .06) - .5) * 2; wz = Z + 7 * (n(X * .06, Z * .06 + 40) - .5) * 2; cri = sum((1 - np.abs(2 * n(wx * f + 17 * k, wz * f + 5 * k) - 1)) ** 2 * a for k, (f, a) in enumerate(((.045, 9.), (.10, 5.), (.23, 2.3), (.5, .9), (1.1, .35)))); lado = np.clip((np.abs(X) - 13 + 4 * np.sin(Z * .08)) / 60, 0, 2)
    H = eixo - 3.4 + cri * (.35 + np.clip((np.abs(X) - 9) / 14, 0, 1)) - lado ** 1.15 * (62 + .35 * np.maximum(eixo, 0)) + 26 * np.exp(-((np.abs(X) - 30) / 13) ** 2) * (n(Z * .05 + 3, np.sign(X) * 7.3) - .25) * np.clip(eixo / 30 + .5, 0, 1)
    K = np.concatenate(cam); from scipy.spatial import cKDTree; d, i = cKDTree(K[:, [0, 2]]).query(np.stack([X.ravel(), Z.ravel()], 1)); d = d.reshape(X.shape); hy = K[i, 1].reshape(X.shape); t = np.clip((d - 1.9) / 3.0, 0, 1); t = t * t * (3 - 2 * t); H = (hy - .30) * (1 - t) + H * t
    for k, (x, y, z, g) in enumerate(C): u, w = (X - x) * np.cos(g) - (Z - z) * np.sin(g), (X - x) * np.sin(g) + (Z - z) * np.cos(g); R = (1.0, 1.0) if k < NC - 1 else (1.35, 1.35); q = np.maximum(np.maximum(np.abs(u) / R[0] - 5.2, np.abs(w) / R[1] - 7.0), 0); t = np.clip(q / 3.2, 0, 1); t = t * t * (3 - 2 * t); H = (y - .06) * (1 - t) + H * t
    V = np.stack([X, H, Z], -1); gx, gz = np.gradient(H, xs, axis=0), np.gradient(H, zs, axis=1); N = norm(np.stack([-gx, np.ones_like(H), -gz], -1)); a, b = X.shape; i, j = np.meshgrid(np.arange(a - 1), np.arange(b - 1), indexing="ij"); k = (i * b + j).ravel(); F = np.concatenate([np.stack([k, k + b, k + 1], 1), np.stack([k + 1, k + b, k + b + 1], 1)]); rocha = _orienta(V.reshape(-1, 3), N.reshape(-1, 3), F)
    deg, tocha = [], []
    for c in cam:
        s = np.concatenate([[0], np.cumsum(L(np.diff(c[:, [0, 2]], axis=0)))]); m = max(8, int(round((c[-1, 1] - c[0, 1]) / .26))); tt = np.linspace(0, s[-1], m + 1)
        for q in range(m):
            sm = (tt[q] + tt[q + 1]) / 2; p = v(np.interp(sm, s, c[:, 0]), c[0, 1] + (c[-1, 1] - c[0, 1]) * (q + 1) / m, np.interp(sm, s, c[:, 2])); e = v(np.interp(sm + .2, s, c[:, 0]) - np.interp(sm - .2, s, c[:, 0]), 0, np.interp(sm + .2, s, c[:, 2]) - np.interp(sm - .2, s, c[:, 2])); e = norm(e[None])[0]; l = v(-e[2], 0, e[0]); hc = (tt[1] - tt[0]) / 2 + .06; W = 1.25; B, Nn, Fc = caixa((0, 0, 0), (W, .22, hc), 9, "-y"); R = np.stack([l, v(0, 1, 0), e], 1); deg.append(_orienta(B @ R.T + p - v(0, .22, 0), Nn @ R.T, Fc))
            if q % max(1, m // 3) == m // 6: tocha += [p + l * sg * 1.55 for sg in (-1, 1)]
    def pla(x, y, z, g, k): r = np.array([[np.cos(g), 0, np.sin(g)], [0, 1, 0], [-np.sin(g), 0, np.cos(g)]]); B, Nn, Fc = caixa((0, -.6, 0), (5.0 * k, .62, 6.6 * k), 1.1, "-y"); return B @ r.T + v(x, y, z), Nn @ r.T, Fc
    terr = [pla(*c, 1 if k < NC - 1 else 1.3) for k, c in enumerate(C)]
    poste = [junta(torno(p, [(.17, -.5), (.17, .12), (.09, .22), (.08, .75), (.20, .95), (.22, 1.02), (.0, .98)], 9, liso=.8)) for p in tocha]
    M = {"rocha": rocha, "escada": junta(*deg, *terr), "poste": junta(*poste)}; TT = [p + v(0, 1.35, 0) for p in tocha]; por = []
    for x, y, z, g in C: por.append((x + np.sin(g) * 5.4, y + 1.7, z + np.cos(g) * 5.4))
    # as casas entram só como sombra
    tp = templo(); casos = []
    for k, (x, y, z, g) in enumerate(C): r = np.array([[np.cos(g), 0, np.sin(g)], [0, 1, 0], [-np.sin(g), 0, np.cos(g)]]); e = 1 if k < NC - 1 else 1.3; casos.append((tp[0] * e @ r.T + v(x, y, z), tp[1] @ r.T, tp[2]))
    nomes = list(M); E = assa([M[q] for q in nomes] + casos, [(p, 0, 3.6, 0) for p in TT] + [(p, 0, 6.5, 0) for p in por], lambda d: .42 + .5 * np.clip(d[:, 1], 0, 1), ((-.55, .62, .50), 1.9, .03), 64, .45, 2); json_pos = {"casas": [[round(float(a), 3) for a in c] for c in C], "caminho": [[[round(float(a), 2) for a in p] for p in c[::3]] + [[round(float(a), 2) for a in c[-1]]] for c in cam], "tochas": [[round(float(a), 2) for a in p] for p in TT]}
    r = {q: (*M[q], codifica(np.stack([e[:, 0] / 3.0, e[:, 1] / 2.4, ab], 1), (1, 1, 1)), {"m": q}) for q, (e, ab) in zip(nomes, E)}; return r, json_pos

if __name__ == "__main__":
    import json, warnings; warnings.filterwarnings("ignore"); import gera; t = time.time(); q = sys.argv[1]
    if q == "salao": gera.grava(faz_salao(), os.path.join(AQUI, "../modelos-salao.js"), "salao")
    if q == "templo": gera.grava(faz_templo(), os.path.join(AQUI, "../modelos-templo.js"), "templo")
    if q == "montanha": M, P = faz_montanha(); gera.grava(M, os.path.join(AQUI, "../modelos-montanha.js"), "montanha"); open(os.path.join(AQUI, "../trilha.js"), "w").write("/* posição das casas, da escadaria e das tochas; sai de arte/cenario.py */\nwindow.TRILHA=" + json.dumps(P, separators=(",", ":")) + ";\n")
    print(q, f"{time.time() - t:.0f}s")
