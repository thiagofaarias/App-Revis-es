"""O elenco: um corpo articulado e um guarda-roupa de peças que o jogo combina (pele, cabelo, roupa, chapéu, objeto na mão).
Uso: python gente.py <pasta de saída> [peça ...]"""
import sys, math
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from escultura import *

# nome, pai, posição da junta. Braços em repouso a 40 graus do corpo.
OMB, COT, PUN = (.112, .583, -.004), (.192, .487, -.008), (.266, .399, .004)
QUA, JOE, TOR = (.054, .36, 0), (.057, .207, .006), (.058, .058, -.006)
OSSOS = [("raiz", None, (0, 0, 0)), ("quadril", "raiz", (0, .37, 0)), ("tronco", "quadril", (0, .425, 0)), ("peito", "tronco", (0, .51, 0)), ("pescoco", "peito", (0, .615, -.006)), ("cabeca", "pescoco", (0, .66, -.004)),
         ("olhoD", "cabeca", (.06, .792, .134)), ("olhoE", "cabeca", (-.06, .792, .134)), ("sobrD", "cabeca", (.062, .85, .137)), ("sobrE", "cabeca", (-.062, .85, .137)), ("boca", "cabeca", (0, .722, .137)), ("fala", "cabeca", (0, .718, .137)), ("cabelo", "cabeca", (0, .87, -.13))]
for s, l in ((1, "D"), (-1, "E")):
    q = lambda p: (p[0] * s, p[1], p[2])
    OSSOS += [("braco" + l, "peito", q(OMB)), ("ante" + l, "braco" + l, q(COT)), ("mao" + l, "ante" + l, q(PUN)), ("coxa" + l, "quadril", q(QUA)), ("canela" + l, "coxa" + l, q(JOE)), ("pe" + l, "canela" + l, q(TOR))]
NO = [o[0] for o in OSSOS]
PELE, CAB, A, B, C, BAIXO, SAP, OLHO, BRANCO, BOCA, BLUSH, METAL, PRETO, X1, X2, X3 = range(16)       # gavetas de cor
mistura = lambda a, b, t: tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
DIR = (np.array(PUN) - np.array(COT)); DIR = DIR / np.linalg.norm(DIR)
MAO = tuple(np.array(PUN) + DIR * .036)


def bolinha(c, r, osso, cor, rot=None, n=12, m=8):
    """elipsoide leve, direto em triângulos: olhos, botões, enfeites"""
    r = np.broadcast_to(np.asarray(r, F), 3); P, T = [], []
    for j in range(m + 1):
        t = math.pi * j / m
        for i in range(n): a = 2 * math.pi * i / n; P.append((math.sin(t) * math.cos(a), math.cos(t), math.sin(t) * math.sin(a)))
    for j in range(m):
        for i in range(n):
            a, b, c1, d = j * n + i, j * n + (i + 1) % n, (j + 1) * n + i, (j + 1) * n + (i + 1) % n
            if j: T.append((a, b, c1))
            if j < m - 1: T.append((b, d, c1))
    P = np.array(P, F); N = P / r; N /= np.maximum(n2(N), 1e-9)[:, None]; V = P * r
    if rot is not None: M = gira(*rot).T; V, N = V @ M, N @ M
    I = np.zeros((len(V), 4), np.uint8); I[:, 0] = NO.index(osso); w = np.zeros((len(V), 4), F); w[:, 0] = 1
    return dict(V=(V + v3(*c)).astype(F), N=N.astype(F), T=np.array(T, np.int32), c=np.full(len(V), cor), I=I, w=w)


def junta(*ps):
    q = 0; T = []
    for p in ps: T.append(p["T"] + q); q += len(p["V"])
    return dict(V=np.concatenate([p["V"] for p in ps]), N=np.concatenate([p["N"] for p in ps]), T=np.concatenate(T), c=np.concatenate([p["c"] for p in ps]), I=np.concatenate([p["I"] for p in ps]), w=np.concatenate([p["w"] for p in ps]))


def peca(f, tri, h=.0055):
    V, N, T = malha(f, h, tri); I, w, c = pesos(f, V, NO); return dict(V=V, N=N, T=T, c=c, I=I, w=w)


# ------------------------------------------------------------------ corpo
def cabeca():
    f = Forma(k=.03, cor=PELE, osso="cabeca", kw=.02)
    f.esf((0, .812, -.004), (.156, .15, .148)).esf((0, .752, .018), (.128, .1, .122), k=.06)
    n = len(f.p); f.esf((.075, .748, .068), (.062, .052, .056), k=.04).esf((.155, .775, -.006), (.022, .036, .026), k=.012, rot=(0, 0, -8)).espelha(n)
    f.esf((0, .762, .147), (.0155, .0135, .017), k=.014)                       # nariz
    f.cap((0, .60, -.012), (0, .69, -.006), .047, .05, osso="pescoco", k=.02)
    for s in (1, -1): f.esf((.166 * s, .775, .006), (.01, .02, .012), op="-", k=.012)
    return f


def olhos():
    r = []
    for s, l in ((1, "D"), (-1, "E")):
        o = "olho" + l
        r += [bolinha((.06 * s, .792, .1335), (.0205, .0275, .0145), o, OLHO, rot=(-2, 16 * s, 0), n=16, m=10), bolinha((.06 * s + .0075, .803, .1475), (.0068, .0078, .0045), o, BRANCO, n=8, m=6), bolinha((.06 * s - .006, .7815, .1485), (.0035, .004, .0025), o, BRANCO, n=6, m=4),
              bolinha((.062 * s, .848, .1335), (.0225, .0056, .0075), "sobr" + l, CAB, rot=(0, 20 * s, 5 * -s), n=8, m=6), bolinha((.098 * s, .752, .1085), (.021, .0135, .008), "cabeca", BLUSH, rot=(-8, 40 * s, 0), n=12, m=6)]
    return junta(*r)


def cilios():
    r = []
    for s, l in ((1, "D"), (-1, "E")):
        for k, (dx, a) in enumerate(((.012, 30), (.0185, 48))): r.append(bolinha((.06 * s + dx * s, .817 - k * .008, .133 - k * .005), (.0115, .0032, .0035), "olho" + l, OLHO, rot=(0, 25 * s, a * s), n=6, m=5))
    return junta(*r)


def boca():
    f = Forma(k=.002, cor=BOCA, osso="boca"); X = np.linspace(-.029, .029, 9); p = [(x, .7225 + 13 * x * x, .1425 - 6.5 * x * x) for x in X]
    for a, b in zip(p, p[1:]): f.cap(a, b, .0042)
    t = [peca(f, 240, .0024)]
    return junta(*t, bolinha((0, .718, .1385), (.0225, .0165, .009), "fala", BOCA, n=14, m=8), bolinha((0, .7095, .1435), (.013, .0065, .006), "fala", BLUSH, n=10, m=6))


def tronco_base(off=0, ate=.40):
    f = Forma(k=.035, cor=A, kw=.03)
    f.esf((0, .545, -.004), (.112, .088, .078), osso="peito").esf((0, .455, .002), (.1, .085, .08), osso="tronco", k=.05).esf((0, .39, 0), (.099, .062, .078), osso="quadril", k=.045)
    f.cap((-.075, .585, -.004), (.075, .585, -.004), .042, osso="peito", k=.03); f.off = off
    return f


def manga(f, r0=.041, r1=.036, curta=False, cor=A, fim=1.86):
    """manga com a boca cortada reta em `fim` (0 a 1 no braço, 1 a 2 no antebraço)"""
    p = v3(*(mistura(OMB, COT, fim) if fim <= 1 else mistura(COT, PUN, fim - 1))); i = len(f.p); f.cap(OMB, COT, r0, r1, osso="bracoD", k=.022, cor=cor)
    if fim > 1: f.cap(COT, PUN, r1, r1 * .93, osso="anteD", k=.012, cor=cor)
    for q in f.p[i:]: q["f"] = (lambda g: lambda P: smin(-g(P), -((P - p) @ v3(*DIR)), .004) * -1)(q["f"])
    return f.espelha(i)


def bracos():
    f = Forma(k=.02, cor=PELE, kw=.012); f.cap(OMB, COT, .033, .029, osso="bracoD").cap(COT, PUN, .0285, .0225, osso="anteD", k=.01).espelha(); return f


def pernas():
    f = Forma(k=.02, cor=PELE, kw=.014); f.cap(QUA, JOE, .047, .036, osso="coxaD").cap(JOE, (TOR[0], TOR[1] - .01, TOR[2]), .036, .026, osso="canelaD", k=.012).espelha(); return f


def maos(cor=PELE):
    f = Forma(k=.009, cor=cor, kw=.01, osso="maoD"); u = v3(*DIR); lat = v3(0, 0, 1); nor = np.cross(u, lat); p = lambda a, b, c=0: tuple(np.array(PUN) + u * a + lat * b + nor * c)
    f.cap(p(-.012, 0), p(.012, 0), .0225, .022, osso="maoD", k=.01)
    f.livre((lambda c, M: lambda P: (lambda q: (lambda k0, k1: k0 * (k0 - 1) / np.maximum(k1, 1e-6))(n2(q / v3(.027, .017, .028)), n2(q / v3(.027, .017, .028) ** 2)))((P - v3(*c)) @ M))(p(.026, 0), np.stack([u, nor, lat], 1).astype(F)), k=.012)
    for i, b in enumerate((-.0205, -.007, .0065, .019)): f.cap(p(.034, b * 1.06), p(.069 - .005 * abs(i - 1.6), b * 1.16, .005), .0096, .0084, k=.0035)
    f.cap(p(.012, .024), p(.041, .041, .008), .0104, .009, k=.008)
    return f.espelha()


# ------------------------------------------------------------------ roupa
def _barra(f, y, k=.004): return f.plano((0, y, 0), (0, -1, 0), k=k)


def _gola(f, y=.612, r=.052, z=.012): return f.livre(lambda P: np.sqrt(P[:, 0] ** 2 + (P[:, 2] - z) ** 2) - r - (P[:, 1] - y) * .15 + np.maximum(y - .035 - P[:, 1], 0) * 9, op="-", k=.006)


def _fralda(f): return f.esf((0, .392, .001), (.1055, .056, .082), osso="quadril", k=.03)
def solta(off): return _fralda(tronco_base(off))                                # camisa para fora da calça


def camiseta(cor=A):
    f = manga(solta(.007), .038, .036, cor=cor, fim=.66); _barra(f, .362); f.onda = lambda P: .0016 * np.sin(P[:, 1] * 90 + P[:, 0] * 40) * np.clip((.47 - P[:, 1]) * 12, 0, 1); return _gola(f)


def blusa():                                                                   # por dentro do macacão
    f = manga(tronco_base(.006), .038, .036, fim=.66); _barra(f, .40); return _gola(f)


def camisa(cor=A):
    f = manga(tronco_base(.006), .043, .037, cor=cor); _barra(f, .392); f.onda = lambda P: .0014 * np.sin(P[:, 1] * 110 + P[:, 0] * 30) * np.clip((np.abs(P[:, 0]) - .10) * 16, 0, 1); return _gola(f, r=.05)


def gola(cor=B):                                                               # colarinho com as pontas viradas
    f = Forma(k=.004, cor=cor, osso="peito", kw=.02); c = lambda P: (P[:, 1] - .604) * .55
    f.livre(lambda P: np.maximum(np.maximum(np.abs(np.hypot(P[:, 0], (P[:, 2] - .004) * .92) - .0575 + c(P)) - .0052, np.abs(P[:, 1] - .622) - .02), .0045 - np.abs(P[:, 0]) + np.where(P[:, 2] < 0, 1., (P[:, 1] - .64) * .0)) * .85)
    for s in (1, -1): f.cx((.034 * s, .606, .0605), (.025, .0165, .0052), .0045, rot=(-34, 24 * s, -24 * s), k=.004)
    return f


def botoes(): return junta(*[bolinha((0, y, z), (.0052, .0052, .003), o, BRANCO, n=8, m=4) for y, z, o in ((.565, .0795, "peito"), (.52, .0855, "peito"), (.475, .0875, "tronco"), (.43, .0865, "tronco"))])


def gravata():
    f = Forma(k=.003, cor=C, kw=.025); f.cx((0, .598, .071), (.0125, .0115, .008), .005, osso="peito", rot=(-12, 0, 0))
    f.livre(lambda P: np.maximum(np.abs(P[:, 0]) - (.0085 + np.clip(.585 - P[:, 1], 0, .13) * .085) , np.maximum(np.maximum(P[:, 1] - .592, .437 - P[:, 1] + np.abs(P[:, 0]) * .8), np.abs(P[:, 2] - .0875 + np.clip(P[:, 1] - .53, 0, 1) ** 2 * 3.2) - .0055)) * .8, osso=lambda V: _torso(V))
    return f


def _torso(V):
    W = np.zeros((len(V), len(NO)), F); t = np.clip((V[:, 1] - .45) / .09, 0, 1); q = np.clip((V[:, 1] - .37) / .07, 0, 1); W[:, NO.index("peito")] = t; W[:, NO.index("tronco")] = (1 - t) * q; W[:, NO.index("quadril")] = (1 - t) * (1 - q); return W


def paleto(cor=A, barra=.335, abre=.040):
    f = manga(tronco_base(.0135), .048, .042, cor=cor, fim=1.80); f.esf((0, .385, 0), (.108, .085, .086), osso="quadril", k=.04); _barra(f, barra)
    f.livre(lambda P: np.maximum(np.abs(P[:, 0]) - np.clip((P[:, 1] - .455) * .36, 0, .05), .02 - P[:, 2]), op="-", k=.004); f.livre(lambda P: np.maximum(np.abs(P[:, 0]) - np.clip((.42 - P[:, 1]) * .45, 0, .04), .02 - P[:, 2]), op="-", k=.004)
    return _gola(f, .622, .056, .008)


def lapela(cor=B):
    f = Forma(k=.003, cor=cor, kw=.03, osso="peito")
    for s in (1, -1): f.cx((.043 * s, .553, .0865), (.0145, .046, .005), .004, rot=(-14, 14 * s, -22 * s)); f.cx((.058 * s, .598, .063), (.017, .011, .005), .004, rot=(-30, 30 * s, 28 * s))
    f.cx((-.066, .535, .0835), (.013, .0065, .004), .003, rot=(-8, -22, 0), cor=BRANCO); return f


def jaleco():
    f = manga(tronco_base(.014), .049, .043, fim=1.84)
    c = lambda P, e=0: (np.sqrt((P[:, 0] / 1.1) ** 2 + (P[:, 2] / .9) ** 2) - (.103 + e + np.clip(.43 - P[:, 1], 0, 1) * .15)) * .88
    f.livre(lambda P: np.maximum(c(P), np.maximum(P[:, 1] - .44, .20 - P[:, 1])), osso=_saia, k=.03)
    f.livre(lambda P: np.maximum(c(P, -.009), P[:, 1] - .375), op="-", k=.004); _barra(f, .222)
    f.livre(lambda P: np.maximum(np.abs(P[:, 0]) - np.where(P[:, 1] > .46, np.clip((P[:, 1] - .46) * .34, 0, .05), np.where(P[:, 1] < .37, .002 + (.37 - P[:, 1]) * .12, -.01)), .02 - P[:, 2]), op="-", k=.002)
    return _gola(f, .622, .056, .008)


def _saia(V):                                                                  # a barra acompanha as duas coxas
    W = np.zeros((len(V), len(NO)), F); t = np.clip((.40 - V[:, 1]) / .14, 0, 1) * .62; d = np.clip(V[:, 0] / .09 + .5, 0, 1); d = d * d * (3 - 2 * d)
    W[:, NO.index("quadril")] = 1 - t; W[:, NO.index("coxaD")] = t * d; W[:, NO.index("coxaE")] = t * (1 - d); return W


def saia(y=.225, roda=.36, cor=BAIXO, topo=.405, r0=.099):
    f = Forma(k=.02, cor=cor, kw=.03); pregas = lambda P: 1 + .05 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 12) * np.clip((.38 - P[:, 1]) * 9, 0, 1)
    c = lambda P, e=0: (np.sqrt((P[:, 0] / 1.06) ** 2 + (P[:, 2] / .88) ** 2) - (r0 + e + np.clip(topo - P[:, 1], 0, 1) * roda) * pregas(P)) * .8
    f.livre(lambda P: np.maximum(c(P), P[:, 1] - topo), osso=_saia); f.livre(lambda P: np.maximum(c(P, -.0085), P[:, 1] - topo + .03), op="-", k=.004); return _barra(f, y)


def vestido():
    f = manga(tronco_base(.007), .045, .043, fim=.52); _barra(f, .372); return _gola(f, r=.06)


def calca(ate=.075, r=(.055, .046, .041), cor=BAIXO):
    f = Forma(k=.03, cor=cor, kw=.014); f.esf((0, .388, 0), (.103, .054, .081), osso="quadril"); i = len(f.p)
    f.cap(QUA, JOE, r[0], r[1], osso="coxaD", k=.03).cap(JOE, (TOR[0], .05, TOR[2]), r[1], r[2], osso="canelaD", k=.012).espelha(i); f.onda = lambda P: .0018 * np.sin(P[:, 1] * 120) * np.clip((.16 - P[:, 1]) * 14, 0, 1); return f.plano((0, ate, 0), (0, -1, 0), k=.004)


def bermuda(): return calca(.225, (.06, .054, .05))


def cinto():
    c = calca(); f = Forma(k=.002, cor=PRETO, osso="quadril"); f.livre(lambda P: np.maximum(np.abs(c.d(P) - .003) - .0045, np.abs(P[:, 1] - .397) - .0115)); f.cx((0, .397, .0885), (.016, .0135, .004), .003, cor=METAL, k=0); return f


def sapatos(sola=False, cano=0):
    f = Forma(k=.02, cor=SAP, osso="peD", kw=.008); x = TOR[0]
    f.esf((x, .034, .052), (.036, .032, .046)).esf((x, .036, -.012), (.031, .035, .036)).cap((x, .05, -.008), (x, .072 + cano, -.008), .031, .032 + cano * .3, k=.012)
    f.plano((0, .010, 0), (0, -1, 0), k=.004); i = len(f.p)
    f.livre(lambda P: np.maximum(np.minimum(n2((P - v3(x, .0, .053)) * v3(1, 0, .82)) - .0395, n2((P - v3(x, .0, -.012)) * v3(1, 0, .9)) - .0335), np.abs(P[:, 1] - .008) - .008) * .9, cor=BRANCO if sola else PRETO, k=.0)
    return f.espelha()


def tenis(): return sapatos(True)
def botas(): return sapatos(False, .055)


def avental(cor=B):
    b = tronco_base(.0145); f = Forma(k=.004, cor=cor, kw=.03)
    f.livre(lambda P: np.maximum(np.maximum(b.d(P), -(b.d(P) + .008)), np.maximum(np.abs(P[:, 0]) - (.052 + np.clip(.52 - P[:, 1], 0, .06) * .6), np.maximum(.03 - P[:, 2], np.maximum(P[:, 1] - .565, .38 - P[:, 1])))), osso=_torso)
    g = lambda P, e=0: (np.sqrt((P[:, 0] / 1.06) ** 2 + (P[:, 2] / .88) ** 2) - (.106 + e + np.clip(.40 - P[:, 1], 0, 1) * .1)) * .9
    f.livre(lambda P: np.maximum(np.maximum(g(P), -g(P, -.008)), np.maximum(np.abs(P[:, 0]) - .083, np.maximum(.02 - P[:, 2], np.maximum(P[:, 1] - .405, .235 - P[:, 1])))), osso=_saia, k=.008)
    f.livre(lambda P: np.maximum(np.abs(np.sqrt((P[:, 0] / 1.03) ** 2 + (P[:, 2] / .8) ** 2) - .109) - .004, np.abs(P[:, 1] - .40) - .008) * .85, osso="quadril", k=.002)
    for s in (1, -1): f.cap((.045 * s, .555, .083), (.04 * s, .622, .03), .0055, osso="peito", k=.002); f.cap((.04 * s, .622, .03), (.03 * s, .626, -.045), .0055, osso="peito", k=.002)
    f.cx((0, .33, .108), (.04, .024, .004), .004, rot=(-6, 0, 0), osso="quadril", cor=A, k=0); return f


def macacao():
    f = calca(.075, (.058, .049, .044)); b = tronco_base(.0135)
    f.livre(lambda P: np.maximum(np.maximum(b.d(P), -(b.d(P) + .009)), np.maximum(P[:, 1] - np.where(P[:, 2] > 0, np.where(np.abs(P[:, 0]) < .058, .545, .43), .45), .36 - P[:, 1])), osso=_torso, k=.004)
    for s in (1, -1):
        f.cap((.046 * s, .535, .087), (.052 * s, .60, .052), .0085, osso="peito", k=.003); f.cap((.052 * s, .60, .052), (.05 * s, .624, -.01), .0085, osso="peito", k=.003); f.cap((.05 * s, .624, -.01), (.03 * s, .44, -.083), .0085, osso="peito", k=.003); f.esf((.046 * s, .535, .097), (.0085, .0085, .005), osso="peito", cor=METAL, k=0)
    f.cx((0, .487, .0985), (.03, .021, .004), .004, osso="tronco", k=0, cor=BAIXO); return f


def colete():
    b = solta(.0145); f = Forma(k=.004, cor=B, kw=.03); f.livre(lambda P: np.maximum(np.maximum(b.d(P), -(b.d(P) + .009)), np.maximum(.385 - P[:, 1], np.maximum(np.abs(P[:, 0]) - .098, np.sqrt(P[:, 0] ** 2 + (P[:, 2] - .01) ** 2) * 0 + P[:, 1] - .625))), osso=_torso)
    _gola(f, .615, .058); f.livre(lambda P: np.maximum(np.abs(P[:, 0]) - .006 - np.clip(P[:, 1] - .5, 0, 1) * .3, .02 - P[:, 2]), op="-", k=.003)
    c = solta(.0165)
    for y in (.43, .485): f.livre((lambda y: lambda P: np.maximum(np.maximum(c.d(P), -(c.d(P) + .006)), np.maximum(np.abs(P[:, 1] - y) - .0085, np.maximum(np.abs(P[:, 0]) - .099, .007 - np.abs(P[:, 0])))))(y), osso=_torso, cor=BRANCO, k=0)
    return f


def numero():                                                                  # faixa do uniforme
    b = solta(.009); f = Forma(k=0, cor=B, kw=.03); f.livre(lambda P: np.maximum(np.maximum(b.d(P), -(b.d(P) + .006)), np.maximum(np.abs(P[:, 1] - .49) - .017, np.abs(P[:, 0]) - .105)), osso=_torso); return f


# ------------------------------------------------------------------ cabelo
_cr = lambda f, off, k=.0: f.esf((0, .815, -.008), (.156 + off, .152 + off, .152 + off), k=k)
_rosto = lambda f, y=.858, z=.03, k=.012: f.livre(lambda P: np.maximum(np.maximum(P[:, 1] - y - .02 * np.cos(P[:, 0] * 14), z - P[:, 2]), -1.), op="-", k=k)


def cabelo_curto():
    f = Forma(k=.02, cor=CAB, osso="cabeca"); _cr(f, .014); f.esf((.045, .925, .075), (.095, .045, .075), rot=(0, 0, -12)).esf((-.075, .905, .09), (.055, .04, .05), rot=(0, 0, 18)); f.esf((0, .955, -.02), (.09, .035, .1))
    _rosto(f, .868); f.livre(lambda P: np.maximum(P[:, 1] - .80 - np.clip(-P[:, 2], -.03, .12) * -.7, -1), op="-", k=.012); f.livre(lambda P: np.maximum(np.abs(np.abs(P[:, 0]) - .165) - .03, np.abs(P[:, 1] - .775) - .045) , op="-", k=.006); return f


def cabelo_topete():
    f = Forma(k=.022, cor=CAB, osso="cabeca"); _cr(f, .01); f.esf((.0, .955, .07), (.1, .055, .075), rot=(-20, 0, 0)).esf((.03, .985, .06), (.075, .04, .06), rot=(-10, 0, -10)); _rosto(f, .875, .05); f.livre(lambda P: P[:, 1] - .82 + np.clip(-P[:, 2], -.03, .12) * .75, op="-", k=.012); return f


def cabelo_chanel():
    f = Forma(k=.02, cor=CAB, osso="cabeca"); _cr(f, .018); i = len(f.p); f.cap((.13, .82, -.015), (.137, .715, .005), .052, .046, k=.03).cap((.075, .80, -.1), (.08, .71, -.085), .06, .052, k=.03).espelha(i); f.esf((0, .75, -.105), (.09, .08, .05), k=.03)
    f.esf((.03, .915, .1), (.11, .042, .05), rot=(0, 0, -10), k=.02); _rosto(f, .862, .055, .01); f.livre(lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - .118, .06 - P[:, 2]), P[:, 1] - .86), op="-", k=.012); return f


def cabelo_longo():
    f = Forma(k=.02, cor=CAB, osso="cabeca", kw=.05); _cr(f, .018); i = len(f.p); f.cap((.13, .82, -.02), (.135, .66, -.005), .05, .036, k=.03).espelha(i); f.cap((0, .80, -.09), (0, .56, -.09), .1, .06, k=.05, osso="cabelo"); f.cap((-.05, .80, -.09), (-.06, .57, -.075), .07, .035, k=.03, osso="cabelo").cap((.05, .80, -.09), (.06, .57, -.075), .07, .035, k=.03, osso="cabelo")
    f.esf((-.04, .915, .1), (.1, .04, .05), rot=(0, 0, 14), k=.02); _rosto(f, .866, .055, .01); f.livre(lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - .118, .055 - P[:, 2]), P[:, 1] - .86), op="-", k=.012); return f


def cabelo_rabo():
    f = Forma(k=.018, cor=CAB, osso="cabeca", kw=.02); _cr(f, .012); f.esf((0, .92, .095), (.115, .035, .05), rot=(0, 0, 0), k=.02); _rosto(f, .878, .04); f.livre(lambda P: P[:, 1] - .815 + np.clip(-P[:, 2], -.03, .12) * .8, op="-", k=.012)
    f.toro((0, .885, -.15), .02, .012, rot=(65, 0, 0), osso="cabeca", cor=X1, k=0); f.cap((0, .885, -.165), (0, .80, -.225), .03, .045, osso="cabelo", k=.01).cap((0, .80, -.225), (0, .69, -.21), .045, .012, osso="cabelo", k=.02); return f


def cabelo_coque():
    f = Forma(k=.018, cor=CAB, osso="cabeca"); _cr(f, .012); f.esf((.02, .92, .095), (.115, .036, .05), rot=(0, 0, -8), k=.02); _rosto(f, .872, .04); f.livre(lambda P: P[:, 1] - .81 + np.clip(-P[:, 2], -.03, .12) * .8, op="-", k=.012); f.esf((0, .985, -.085), (.062, .056, .06), k=.012); f.toro((0, .957, -.07), .045, .008, rot=(-25, 0, 0), cor=X1, k=0); return f


def cabelo_crespo():
    f = Forma(k=.03, cor=CAB, osso="cabeca"); r = np.random.default_rng(3)
    for i in range(46):
        a = i * 2.39996; z = 1 - (i + .5) / 46 * 1.35; q = math.sqrt(max(0, 1 - z * z)); x, y, w = q * math.cos(a), z, q * math.sin(a)
        if w > .45 and y < .42 or y < -.1 and w > -.2: continue
        f.esf((x * .168, .83 + y * .158, -.012 + w * .165), .046 + r.random() * .012, k=.018)
    _cr(f, .012); _rosto(f, .872, .04); return f


def cabelo_careca():
    f = Forma(k=.02, cor=CAB, osso="cabeca"); _cr(f, .011); f.livre(lambda P: .845 - P[:, 1] + 0 * P[:, 0], op="-", k=.01) if False else f.plano((0, .852, 0), (0, 1, 0), k=.012); f.livre(lambda P: np.maximum(.045 - P[:, 2], -1), op="-", k=.012) if False else f.plano((0, 0, .02), (0, 0, 1), k=.012); f.livre(lambda P: P[:, 1] - .80 + np.clip(-P[:, 2], -.03, .12) * .7, op="-", k=.012); return f


def bigode():
    f = Forma(k=.01, cor=CAB, osso="cabeca"); f.cap((.006, .741, .154), (.043, .733, .135), .0095, .004).espelha(); return f


def barba():
    f = Forma(k=.02, cor=CAB, osso="cabeca"); f.esf((0, .752, .018), (.135, .108, .13), k=.03); f.esf((0, .70, .075), (.085, .055, .065), k=.03); f.plano((0, .775, 0), (0, 1, 0), k=.015); f.livre(lambda P: np.maximum(-(P[:, 2] - .0), -1), op="-", k=.01); f.esf((0, .728, .152), (.043, .026, .045), op="-", k=.012); return f


def oculos():
    f = Forma(k=.002, cor=PRETO, osso="cabeca")
    for s in (1, -1): f.toro((.06 * s, .792, .154), .035, .0048, rot=(88, 0, 12 * s)); f.cap((.093 * s, .797, .145), (.158 * s, .795, -.005), .004)
    f.cap((-.027, .798, .161), (.027, .798, .161), .004); return f


# ------------------------------------------------------------------ chapéus
def _casco(f, y0, off, k=0, **a): f.livre(lambda P: np.maximum(n2((P - v3(0, .822, -.008)) / v3(1.0, .96, .98)) - .164 - off, y0 - P[:, 1]), k=k, **a); return f


def bone():
    f = Forma(k=.006, cor=X1, osso="cabeca"); _casco(f, .866, .022); f.livre(lambda P: np.maximum(np.abs(P[:, 1] - .874 + (P[:, 2] - .1) ** 2 * .9 + P[:, 0] ** 2 * 1.6) - .0065, np.sqrt((P[:, 0] / .105) ** 2 + ((P[:, 2] - .14) / .135) ** 2) * .105 - .105) * .8, k=.006)
    f.esf((0, 1.006, -.008), (.014, .009, .014), k=0); f.cil((0, .93, .163), .031, .004, .003, rot=(72, 0, 0), cor=BRANCO, k=0); return f


def capacete():
    f = Forma(k=.008, cor=X1, osso="cabeca"); _casco(f, .865, .03); f.livre(lambda P: np.maximum(np.abs(P[:, 1] - .868) - .007, np.sqrt(P[:, 0] ** 2 + ((P[:, 2] - .018) * .92) ** 2) - .218), k=.008); f.cx((0, .99, -.01), (.018, .034, .13), .014, k=.012); f.cx((.06, .97, -.01), (.01, .03, .11), .009, k=.01, rot=(0, 0, -20)); f.cx((-.06, .97, -.01), (.01, .03, .11), .009, k=.01, rot=(0, 0, 20)); return f


def quepe():
    f = Forma(k=.008, cor=X1, osso="cabeca"); f.cil((0, .905, -.008), .172, .035, .008, k=0, cor=PRETO); f.cil((0, .965, .0), .185, .032, .016, rot=(-9, 0, 0), r2=.205, k=.004); f.livre(lambda P: np.maximum(np.abs(P[:, 1] - .878 + (P[:, 2] - .1) * .35) - .006, np.sqrt((P[:, 0] / .13) ** 2 + ((P[:, 2] - .12) / .105) ** 2) * .105 - .105) * .8, k=0, cor=PRETO); f.esf((0, .925, .172), (.022, .022, .01), cor=METAL, k=0); return f


def palha():
    f = Forma(k=.01, cor=X1, osso="cabeca"); f.livre(lambda P: (np.maximum(n2((P - v3(0, .875, -.008)) / v3(1, .82, 1)) - .158, .875 - P[:, 1])) * .85, k=0); f.livre(lambda P: np.maximum(np.abs(P[:, 1] - .885 + .022 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 2) * np.clip((np.hypot(P[:, 0], P[:, 2]) - .15) * 7, 0, 1)) - .0065, np.hypot(P[:, 0], P[:, 2] + .008) - .275) * .7, k=.012); f.cil((0, .912, -.008), .1635, .019, .005, cor=X2, r2=.156, k=0); f.onda = lambda P: .0012 * np.sin(np.hypot(P[:, 0], P[:, 2]) * 260); return f


def chef():
    f = Forma(k=.02, cor=BRANCO, osso="cabeca"); f.cil((0, .93, -.008), .165, .05, .008)
    for i in range(7): a = i * math.tau / 7; f.esf((.105 * math.cos(a), 1.035, -.008 + .105 * math.sin(a)), (.085, .068, .085), k=.022)
    return f.esf((0, 1.06, -.008), (.12, .07, .12), k=.03)


def touca():
    f = Forma(k=.012, cor=X1, osso="cabeca"); _casco(f, .872, .02); f.toro((0, .874, -.006), .178, .012, k=.004); f.onda = lambda P: .0025 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 22) * np.clip((.93 - P[:, 1]) * 20, 0, 1); return f


def viseira():
    f = Forma(k=.006, cor=X1, osso="cabeca"); f.livre(lambda P: np.maximum(np.abs(np.sqrt(P[:, 0] ** 2 + (P[:, 2] + .008) ** 2) - .172) - .007, np.abs(P[:, 1] - .888) - .018), k=0); f.livre(lambda P: np.maximum(np.abs(P[:, 1] - .876 + (P[:, 2] - .1) ** 2 * .9 + P[:, 0] ** 2 * 1.4) - .006, np.sqrt((P[:, 0] / .12) ** 2 + ((P[:, 2] - .13) / .135) ** 2) * .12 - .12) * .8, k=.004); return f


# ------------------------------------------------------------------ na mão e no corpo (seguem o osso)
PD = lambda a, b=0, c=0: tuple(np.array(PUN) + DIR * a + np.array([0, 0, 1]) * b + np.cross(DIR, [0, 0, 1]) * c)


def estetoscopio():
    f = Forma(k=.004, cor=PRETO, osso="peito", kw=.03); pts = [(.034, .632, -.03), (.056, .618, .02), (.05, .575, .082), (.03, .52, .099)]
    for s in (1, -1):
        for a, b in zip(pts, pts[1:]): f.cap((a[0] * s, a[1], a[2]), (b[0] * s, b[1], b[2]), .0058)
    f.cap((.03, .52, .099), (.028, .485, .1), .0058); return f.cil((.028, .468, .1015), .0165, .006, .004, rot=(90, 0, 0), cor=METAL, k=0)


def cracha():
    f = Forma(k=.002, cor=X3, osso="peito", kw=.03)
    for s in (1, -1): f.cap((.04 * s, .618, .035), (.0, .50, .098), .0036)
    f.cx((0, .478, .099), (.0195, .026, .003), .003, cor=BRANCO, k=0, osso="tronco"); return f.cx((0, .485, .1025), (.011, .009, .002), .002, cor=X3, k=0, osso="tronco")


def pasta():                                                                   # maleta de executivo, pendurada na mão direita
    c = PD(.045); f = Forma(k=.004, cor=X2, osso="maoD"); y = c[1] - .098; f.cx((c[0], y, c[2]), (.022, .062, .088), .012); f.cx((c[0], y + .012, c[2]), (.0235, .005, .0895), .002, cor=PRETO, k=0); f.toro((c[0], y + .066, c[2]), .026, .0065, rot=(0, 0, 90), cor=PRETO, k=0); return f.cx((c[0], y + .03, c[2] + .089), (.008, .008, .004), .002, cor=METAL, k=0)


def prancheta():
    f = Forma(k=.002, cor=X2, osso="maoE", kw=.02); c = v3(*PD(.05, .035)) * v3(-1, 1, 1); r = (0, 0, 0); f.cx(tuple(c + v3(.03, .03, .02)), (.058, .075, .005), .005, rot=(-62, 0, 0)); f.cx(tuple(c + v3(.03, .0335, .0215)), (.05, .064, .003), .002, rot=(-62, 0, 0), cor=BRANCO, k=0); return f.cx(tuple(c + v3(.03, .062, -.036)), (.022, .009, .006), .004, rot=(-62, 0, 0), cor=METAL, k=0)


def bandeja():
    f = Forma(k=.003, cor=METAL, osso="maoE", kw=.02); c = v3(*PD(.05)) * v3(-1, 1, 1) + v3(0, .03, 0); f.cil(tuple(c), .105, .005, .004); f.livre(lambda P: np.hypot(np.hypot(P[:, 0] - c[0], P[:, 2] - c[2]) - .103, P[:, 1] - c[1] - .006) - .006)
    f.cil(tuple(c + v3(.035, .04, .02)), .02, .034, .004, cor=X1, r2=.026, k=0); f.cil(tuple(c + v3(-.04, .04, -.025)), .02, .034, .004, cor=X2, r2=.026, k=0); f.esf(tuple(c + v3(-.025, .018, .045)), (.028, .02, .028), cor=X3, k=0); return f


def celular():
    f = Forma(k=.002, cor=PRETO, osso="maoD", kw=.02); c = v3(*PD(.05, .0)) + v3(0, .014, .012); f.cx(tuple(c), (.021, .005, .037), .005, rot=(-12, 0, 0)); return f.cx(tuple(c + v3(0, .0045, .001)), (.0175, .002, .032), .001, rot=(-12, 0, 0), cor=X3, k=0)


def camera():
    f = Forma(k=.004, cor=PRETO, osso="peito", kw=.03); f.cx((0, .50, .118), (.042, .026, .017), .008); f.cil((0, .50, .142), .021, .014, .004, rot=(90, 0, 0), cor=METAL, k=0); f.cil((0, .50, .157), .015, .002, .001, rot=(90, 0, 0), cor=X3, k=0); f.cx((.022, .53, .118), (.011, .007, .009), .003, k=0)
    for s in (1, -1): f.cap((.04 * s, .515, .11), (.05 * s, .62, .03), .0045)
    return f


def mochila():
    f = Forma(k=.012, cor=X2, osso="peito", kw=.03); f.cx((0, .515, -.122), (.074, .088, .043), .03); f.cx((0, .485, -.166), (.05, .042, .014), .012, k=.004, cor=X1); f.toro((0, .612, -.115), .018, .006, rot=(90, 0, 0), k=.002)
    for s in (1, -1): f.cap((.052 * s, .595, -.085), (.056 * s, .625, -.01), .0105, k=.003); f.cap((.056 * s, .625, -.01), (.06 * s, .57, .078), .0105, k=.003); f.cap((.06 * s, .57, .078), (.095 * s, .46, .03), .0105, k=.003); f.cap((.095 * s, .46, .03), (.065 * s, .45, -.09), .0105, k=.003)
    return f


def enxada():
    f = Forma(k=.003, cor=X2, osso="maoD", kw=.02); c = v3(*PD(.045)); f.cap(tuple(c + v3(0, -.30, .0)), tuple(c + v3(0, .22, 0)), .0095); return f.cx(tuple(c + v3(0, -.30, .045)), (.036, .006, .05), .004, rot=(18, 0, 0), cor=METAL, k=0)


def bandeirinha():
    f = Forma(k=.003, cor=X2, osso="maoD", kw=.02); c = v3(*PD(.045)); f.cap(tuple(c + v3(0, -.05, 0)), tuple(c + v3(0, .26, 0)), .006); return f.livre(lambda P: np.maximum(np.abs(P[:, 2] - c[2] - .008 * np.sin((P[:, 0] - c[0]) * 55)) - .0045, np.maximum(np.abs(P[:, 0] - c[0] - .062) - .062, np.abs(P[:, 1] - c[1] - .205) - .046)) * .8, cor=X1, k=0)


def carimbo():
    f = Forma(k=.008, cor=X2, osso="maoD", kw=.02); c = v3(*PD(.05)); f.esf(tuple(c + v3(0, .022, 0)), .02).cap(tuple(c), tuple(c + v3(0, -.035, 0)), .009); return f.cx(tuple(c + v3(0, -.045, 0)), (.027, .01, .027), .005, cor=X1, k=0)


def caneta():
    f = Forma(k=.002, cor=X1, osso="maoD", kw=.02); c = v3(*PD(.052)); return f.cap(tuple(c + v3(.004, -.03, .012)), tuple(c + v3(-.006, .05, -.012)), .0055)


def luva_bola():                                                               # bola de futebol debaixo do braço
    f = Forma(k=.002, cor=BRANCO, osso="maoE", kw=.02); c = v3(*PD(.05)) * v3(-1, 1, 1) + v3(.0, -.01, .06); f.esf(tuple(c), .062)
    for i in range(12):
        t = math.acos(1 - 2 * (i + .5) / 12); a = i * 2.39996; f.esf(tuple(c + .056 * v3(math.sin(t) * math.cos(a), math.cos(t), math.sin(t) * math.sin(a))), .0195, cor=PRETO, k=0); f.p[-1]["f"] = (lambda g: lambda P: np.maximum(g(P), n2(P - c) - .0632))(f.p[-1]["f"])
    return f


PECAS = dict(cabeca=(cabeca, 1300, .0055), olhos=olhos, cilios=cilios, boca=boca, bracos=(bracos, 620), pernas=(pernas, 560), maos=(maos, 900, .0034),
             camiseta=(camiseta, 1000), camisa=(camisa, 1300), gola=(gola, 420, .0036), botoes=botoes, gravata=(gravata, 220, .0036), paleto=(paleto, 1500, .0045), lapela=(lapela, 420, .0032), jaleco=(jaleco, 1700, .0045), vestido=(vestido, 1000), saia=(saia, 1100, .0045), calca=(calca, 900), bermuda=(bermuda, 700), cinto=(cinto, 420, .0034),
             blusa=(blusa, 800), sapatos=(sapatos, 720, .0045), tenis=(tenis, 760, .0045), botas=(botas, 820, .0045), avental=(avental, 1000, .0036), macacao=(macacao, 1700, .0042), colete=(colete, 1300, .0038), faixa=(numero, 420, .0038),
             curto=(cabelo_curto, 800), topete=(cabelo_topete, 760), chanel=(cabelo_chanel, 900), longo=(cabelo_longo, 1100), rabo=(cabelo_rabo, 1000), coque=(cabelo_coque, 900), crespo=(cabelo_crespo, 1500), careca=(cabelo_careca, 420), bigode=(bigode, 200, .0036), barba=(barba, 620), oculos=(oculos, 700, .0028),
             bone=(bone, 900, .0045), capacete=(capacete, 900, .0045), quepe=(quepe, 900, .0045), palha=(palha, 1100, .0045), chef=(chef, 1000), touca=(touca, 800, .0045), viseira=(viseira, 700, .004),
             estetoscopio=(estetoscopio, 700, .003), cracha=(cracha, 420, .0028), pasta=(pasta, 700, .0036), prancheta=(prancheta, 420, .0032), bandeja=(bandeja, 1200, .0038), celular=(celular, 260, .0028), camera=(camera, 900, .0032), mochila=(mochila, 1300, .0045), enxada=(enxada, 420, .0036), bandeirinha=(bandeirinha, 420, .0034), carimbo=(carimbo, 420, .0032), caneta=(caneta, 140, .0028), bolapeito=(luva_bola, 1100, .0032))
VESTE_AO = [lambda: cabeca(), lambda: camisa(), lambda: calca(), lambda: sapatos(), lambda: maos()]


def faz(k):
    q = PECAS[k]; p = q() if callable(q) else peca(q[0](), q[1], *(q[2:]))
    corpo = [f() for f in VESTE_AO]; eu = None if callable(q) else q[0]()
    def d(P):
        r = np.min([f.d(P) for f in corpo], 0); return r if eu is None else np.minimum(r, eu.d(P))
    p["ao"] = oclusao(p["V"], p["N"], d); return k, p


def leve(p, tri):
    """versão do mapa: menos triângulos, mesma normal"""
    if len(p["T"]) <= tri: return p
    from scipy.spatial import cKDTree
    V, T = fast_simplification.simplify(p["V"].astype(F), p["T"].astype(np.int32), target_count=tri, agg=6); j = cKDTree(p["V"]).query(V)[1]
    return dict(V=V.astype(F), N=p["N"][j], T=T.astype(np.int32), c=p["c"][j], I=p["I"][j], w=p["w"][j], ao=p["ao"][j])


if __name__ == "__main__":
    pasta, so = sys.argv[1], sys.argv[2:]
    with ProcessPoolExecutor(4) as ex: P = dict(ex.map(faz, so or PECAS))
    H = dict(ossos=[[n, NO.index(p) if p else -1, [round(float(x), 4) for x in v]] for n, p, v in OSSOS])
    empacota("m-gente", pasta, H, P)
    if not so: empacota("l-gente", pasta, H, {k: leve(p, max(60, int(len(p["T"]) * .24))) for k, p in P.items() if k not in ("cilios", "caneta", "botoes", "celular")})
