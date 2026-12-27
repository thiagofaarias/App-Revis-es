"""Capi, a capivara fiscal, esculpida e articulada. Peças: pelo (com cor e comprimento por ponto), rosto, uniforme,
boné, prancheta, lupa e o equipamento de mergulho. Uso: python capi_viva.py <pasta de saída>"""
import sys, math
from concurrent.futures import ProcessPoolExecutor
import gente as G
from gente import *

OMB, COT, PUN = (.158, .492, -.004), (.252, .384, -.012), (.330, .290, .010)
QUA, JOE, TOR = (.086, .222, 0), (.092, .138, .016), (.094, .052, -.006)
OLHO3 = (.0925, .824, .112); RO = .041
OSSOS = [("raiz", None, (0, 0, 0)), ("quadril", "raiz", (0, .24, 0)), ("tronco", "quadril", (0, .31, 0)), ("peito", "tronco", (0, .42, 0)), ("pescoco", "peito", (0, .545, -.01)), ("cabeca", "pescoco", (0, .60, -.012)), ("queixo", "cabeca", (0, .668, .085)), ("bone", "cabeca", (0, .890, -.026)), ("cabelo", "peito", (0, .46, .13))]
for s, l in ((1, "D"), (-1, "E")):
    q = lambda p: (p[0] * s, p[1], p[2])
    OSSOS += [("olho" + l, "cabeca", q(OLHO3)), ("palp" + l, "cabeca", q(OLHO3)), ("sobr" + l, "cabeca", q((.095, .876, .116))), ("orelha" + l, "cabeca", q((.108, .868, -.05))), ("braco" + l, "peito", q(OMB)), ("ante" + l, "braco" + l, q(COT)), ("mao" + l, "ante" + l, q(PUN)), ("coxa" + l, "quadril", q(QUA)), ("canela" + l, "coxa" + l, q(JOE)), ("pe" + l, "canela" + l, q(TOR))]
NO = [o[0] for o in OSSOS]; G.NO = NO
hx = lambda h: tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
PELO, CLARO, ESC, FOC, PATA, BARR = map(hx, ("#b98048", "#cf9a60", "#80552f", "#94643a", "#5d3d27", "#dcb07a"))
NAVY, NAVY2, OURO, AMAR, VERM, VERM2, BRANCO_, PRETO_, VERDE, MAD, PAP, CINZA, VIDRO, LAR, DENTE, LING, NARIZ, IRIS = map(hx, ("#1b4470", "#12304f", "#ffc93c", "#ffd84a", "#e5383b", "#b3252a", "#ffffff", "#1c1613", "#2fb344", "#8f5c34", "#fffdf6", "#aab3bd", "#bfe9ff", "#ff6b3d", "#fffaf0", "#e2736f", "#4b3227", "#5b3317"))
DIR = np.array(PUN) - np.array(COT); DIR = DIR / np.linalg.norm(DIR); LAT = np.array([0, 0, 1.]); NOR = np.cross(DIR, LAT)
PD = lambda a, b=0, c=0: tuple(np.array(PUN) + DIR * a + LAT * b + NOR * c)


def tronco(off=0):
    f = Forma(k=.05, cor=PELO, kw=.05); f.esf((0, .325, .012), (.182, .15, .172), osso="tronco").esf((0, .455, -.004), (.15, .105, .132), osso="peito", k=.06).esf((0, .245, 0), (.165, .095, .152), osso="quadril", k=.05); f.off = off; return f


fenda = lambda P: .646 + np.clip(.25 - P[:, 2], 0, 1) ** 1.6 * 1.25 + np.abs(P[:, 0]) * .10 + np.clip(np.abs(P[:, 0]) - .016, 0, .08) ** 1.35 * 1.25 * np.clip((P[:, 2] - .10) / .10, 0, 1)        # boca que sobe nos cantos


def pelo():
    f = tronco(); f.k = .04; f.kw = .016
    f.esf((0, .30, .09), (.12, .13, .10), osso="tronco", cor=BARR, k=.03)
    f.cap((0, .49, -.008), (0, .66, -.012), .108, .112, osso="pescoco", k=.05)
    f.kc = .022
    f.cx((0, .755, -.026), (.134, .128, .132), .105, osso="cabeca", k=.05)                       # crânio
    f.cx((0, .722, .128), (.098, .094, .158), .066, osso="cabeca", cor=mistura(PELO, CLARO, .3), k=.055)   # focinho alto e quadrado
    f.cap((0, .826, .06), (0, .794, .232), .058, .052, osso="cabeca", cor=FOC, k=.045)
    n = len(f.p); f.esf((.094, .70, .05), (.066, .078, .088), osso="cabeca", cor=mistura(PELO, CLARO, .6), k=.06); f.esf((.047, .678, .243), (.05, .045, .046), osso="cabeca", cor=CLARO, k=.03)
    f.esf((.112, .890, -.05), (.034, .038, .021), osso="orelhaD", cor=ESC, k=.014)
    f.cap(OMB, COT, .053, .046, osso="bracoD", cor=PELO, k=.03).cap(COT, PUN, .046, .038, osso="anteD", cor=mistura(PELO, ESC, .3), k=.012)
    f.cap(QUA, JOE, .076, .064, osso="coxaD", cor=PELO, k=.04).cap(JOE, (TOR[0], .06, TOR[2]), .062, .05, osso="canelaD", cor=mistura(PELO, ESC, .5), k=.014); f.espelha(n)
    m = len(f.p); f.esf((.113, .893, -.026), (.021, .025, .019), op="-", k=.008); f.esf(OLHO3, (RO * 1.02,) * 3, op="-", k=.012); f.espelha(m)
    f.livre(lambda P: np.maximum(np.maximum(np.abs(P[:, 1] - fenda(P)) - .0040, .085 - P[:, 2]), -1), op="-", k=.012)      # fenda da boca
    return f


def lingua():
    f = Forma(k=.01, cor=hx("#6d2f2c"), osso="cabeca"); f.esf((0, .65, .16), (.066, .012, .105)); return f


def queixo():
    f = Forma(k=.02, cor=CLARO, osso="queixo", kw=.02); f.cx((0, .627, .145), (.064, .026, .108), .022).esf((0, .628, .215), (.056, .028, .042), k=.02); f.livre(lambda P: P[:, 1] - fenda(P) + .004, op="-", k=.004) if False else f.livre(lambda P: P[:, 1] - fenda(P) + .003, op="&", k=.004); f.esf((0, .647, .165), (.048, .012, .082), op="-", k=.006); return f


def dentro_boca():
    f = Forma(k=.004, cor=LING, osso="queixo"); f.esf((0, .639, .165), (.036, .011, .066)); return f


def dentes():
    f = Forma(k=.002, cor=DENTE, osso="cabeca")
    for s in (1, -1): f.cx((.0095 * s, .640, .268), (.0086, .0155, .0055), .0045, rot=(6, 0, 0))
    return f


def nariz():
    f = Forma(k=.016, cor=NARIZ, osso="cabeca"); f.cx((0, .790, .272), (.066, .030, .020), .019, rot=(-20, 0, 0)); f.esf((.036, .792, .28), (.03, .022, .018)).esf((-.036, .792, .28), (.03, .022, .018)); f.cap((0, .77, .287), (0, .72, .292), .0055, .004, k=.010)
    for s in (1, -1): f.esf((.036 * s, .791, .298), (.0085, .0145, .012), op="-", k=.006, rot=(0, 0, 38 * s))
    return f


def esfera_olho():
    """globo com branco, íris, pupila e brilho pintados por ângulo"""
    r = []
    for s, l in ((1, "D"), (-1, "E")):
        b = bolinha((0, 0, 0), 1, "olho" + l, 0, n=30, m=24); M = gira(90, 0, 0); N = b["N"] @ M.T; eixo = v3(.13 * s, -.02, 1); eixo /= np.linalg.norm(eixo); a = np.degrees(np.arccos(np.clip(N @ eixo, -1, 1)))
        c = np.where(a[:, None] < 31, np.array(PRETO_), np.where(a[:, None] < 52, np.array(IRIS), np.where(a[:, None] < 57, np.array(hx("#2c1a0f")), np.array(BRANCO_)))).astype(F)
        b.update(V=(N * RO + v3(OLHO3[0] * s, *OLHO3[1:])).astype(F), N=N.astype(F), c=c); r.append(b)
        for dx, dy, q in ((.30, .40, .0105), (-.26, -.26, .005)): d = v3(dx + .13 * s, dy, 1); d /= np.linalg.norm(d); p = d * RO * .985 + v3(OLHO3[0] * s, *OLHO3[1:]); e = bolinha(tuple(p), (q, q, q * .28), "olho" + l, 0, n=10, m=6); e["c"] = np.tile(np.array(BRANCO_, F), (len(e["V"]), 1)); r.append(e)
    return junta(*r)


def palpebras():
    """meia casca que gira sobre o olho; em repouso cobre só o alto (olhar tranquilo de capivara)"""
    f = Forma(k=.004, cor=mistura(PELO, ESC, .25), osso="palpD"); c = v3(*OLHO3)
    f.livre(lambda P: np.maximum(np.maximum(n2(P - c) - RO * 1.15, RO * 1.045 - n2(P - c)), -((P - c) @ v3(0, .94, -.34)) + .006)); return f.espelha()


def sobrancelhas():
    f = Forma(k=.01, cor=ESC, osso="sobrD"); f.cap((.068, .878, .130), (.124, .871, .102), .0078, .005); return f.espelha()


def patas():
    f = Forma(k=.012, cor=PATA, osso="maoD", kw=.01); p = lambda a, b, c=0: tuple(np.array(PUN) + DIR * a + LAT * b + NOR * c)
    f.cap(p(-.004, 0), p(.026, 0), .038, .037, k=.014)
    for i, b in enumerate((-.026, -.009, .009, .026)): f.cap(p(.036, b), p(.066 - .004 * abs(i - 1.5), b * 1.12, .006), .0138, .0118, k=.006)
    f.cap(p(.018, .03), p(.043, .047, .012), .0135, .0115, k=.01); return f.espelha()


def pes():
    f = Forma(k=.014, cor=PATA, osso="peD", kw=.008); x = TOR[0]; f.esf((x, .034, .03), (.05, .034, .062)).cap((x, .055, -.004), (x, .08, -.004), .046, .046, k=.02)
    for i, d in enumerate((-.03, 0, .03)): f.cap((x + d * .8, .02, .06), (x + d * 1.25, .0165, .098 - abs(i - 1) * .008), .0195, .0165, k=.007)
    f.plano((0, .003, 0), (0, -1, 0), k=.004); return f.espelha()


# ------------------------------------------------------------------ uniforme
def camisa():
    f = tronco(.014); f.cor = NAVY
    for q in f.p: q["cor"] = NAVY
    f.k = .03; f.kw = .03; i = len(f.p); p = v3(*mistura(OMB, COT, .72)); f.cap(OMB, COT, .052, .049, osso="bracoD", cor=NAVY, k=.035); q = f.p[-1]; q["f"] = (lambda g: lambda P: -smin(-g(P), -((P - p) @ DIR.astype(F)), .004))(q["f"]); f.espelha(i)
    f.livre(lambda P: np.hypot(P[:, 0], P[:, 2] + .006) - .118 - (P[:, 1] - .545) * .5, op="-", k=.008) if False else None
    f.plano((0, .548, 0), (0, 1, 0), k=.006); f.plano((0, .232, 0), (0, -1, 0), k=.006); f.onda = lambda P: .0022 * np.sin(P[:, 1] * 85 + np.abs(P[:, 0]) * 40) * np.clip((.33 - P[:, 1]) * 9, 0, 1); return f


def detalhes():
    """gola, faixas refletivas, dragonas, botões, cinto e crachá"""
    b = tronco(.018); casca = lambda P, e=.0045: np.maximum(b.d(P) - .001, -(b.d(P) + e)); f = Forma(k=.0, cor=AMAR, kw=.05)
    f.livre(lambda P: np.maximum(casca(P), np.maximum(np.maximum(np.abs(P[:, 1] - .285 - np.abs(P[:, 0]) * .62) - .0125, .02 - P[:, 2]), np.maximum(np.abs(P[:, 0]) - .148, .012 - np.abs(P[:, 0])))), osso=lambda V: peso_tronco(V), cor=AMAR)
    f.livre(lambda P: np.maximum(np.maximum(b.d(P) - .003, -(b.d(P) + .006)), np.abs(P[:, 1] - .2535) - .0135), osso="quadril", cor=PRETO_, k=0)
    f.cx((0, .2535, .176), (.024, .019, .006), .004, osso="quadril", cor=OURO, k=0)
    p = v3(*mistura(OMB, COT, .66)); mg = Forma(); mg.cap(OMB, COT, .0545, .0515); g = lambda P: np.maximum(np.maximum(mg.d(P), -(mg.d(P) + .008)), np.abs((P - p) @ DIR.astype(F)) - .007)
    f.livre(g, osso="bracoD", cor=AMAR, k=0); f.livre(lambda P: g(P * v3(-1, 1, 1)), osso="bracoE", cor=AMAR, k=0)
    f.cx((-.078, .437, .142), (.03, .027, .005), .005, rot=(-10, -26, 0), osso="peito", cor=NAVY2, k=0); f.cx((-.078, .457, .1465), (.032, .008, .004), .003, rot=(-10, -26, 0), osso="peito", cor=NAVY2, k=0)
    dr = lambda l: (lambda V: ombreira(V, l))
    for s in (1, -1):
        f.cx((.112 * s, .541, -.004), (.034, .006, .024), .005, rot=(0, 0, -22 * s), osso=dr("D" if s > 0 else "E"), cor=OURO, k=0); f.cx((.05 * s, .532, .108), (.043, .022, .0065), .006, rot=(-46, 18 * s, -28 * s), osso="peito", cor=NAVY2, k=.003)
    for y, z in ((.47, .1485), (.415, .1685), (.355, .195)): f.esf((0, y, z), (.0085, .0085, .005), osso="peito" if y > .4 else "tronco", cor=OURO, k=0)
    return f


def ombreira(V, l): W = np.zeros((len(V), len(NO)), F); t = np.clip((np.abs(V[:, 0]) - .06) / .09, 0, 1) * .55; W[:, NO.index("braco" + l)] = t; W[:, NO.index("peito")] = 1 - t; return W


def peso_tronco(V):
    W = np.zeros((len(V), len(NO)), F); t = np.clip((V[:, 1] - .32) / .12, 0, 1); q = np.clip((V[:, 1] - .22) / .10, 0, 1); W[:, NO.index("peito")] = t; W[:, NO.index("tronco")] = (1 - t) * q; W[:, NO.index("quadril")] = (1 - t) * (1 - q); return W


def _placa(pts, prof):
    """prisma de um polígono no plano xy, espessura prof em z"""
    A = np.array(pts, F); B = np.roll(A, -1, 0)
    def f(P):
        p = P[:, None, :2]; e = B - A; w = p - A; t = np.clip((w * e).sum(-1) / (e * e).sum(-1), 0, 1); d = n2(w - e * t[..., None]).min(1); y = P[:, None, 1]
        cr = ((A[:, 1] > y) != (B[:, 1] > y)) & (P[:, None, 0] < (B[:, 0] - A[:, 0]) * (y - A[:, 1]) / np.where(B[:, 1] - A[:, 1] == 0, 1e-9, B[:, 1] - A[:, 1]) + A[:, 0]); dd = np.where(cr.sum(1) % 2 == 1, -d, d); return np.maximum(dd, np.abs(P[:, 2]) - prof)
    return f


def _solta(g, c, rot): M = gira(*rot); c = v3(*c); return lambda P: g((P - c) @ M)


def distintivo():
    f = Forma(k=0, cor=OURO, osso="peito"); est = [(math.sin(i * math.pi / 5) * (.03 if i % 2 == 0 else .0135), math.cos(i * math.pi / 5) * (.03 if i % 2 == 0 else .0135)) for i in range(10)]; f.livre(_solta(_placa(est, .006), (.078, .437, .147), (-10, 26, 0))); return f


def bone():
    f = Forma(k=.008, cor=VERM, osso="bone"); c = v3(0, .890, -.028)
    f.livre(lambda P: np.maximum(n2((P - c) / v3(1.0, .76, 1.02)) * 1.0 - .132, c[1] - .012 - P[:, 1]) * .8)
    f.livre(lambda P: np.maximum(np.abs(P[:, 1] - .892 + (P[:, 2] - .075) ** 2 * 1.1 + P[:, 0] ** 2 * 2.2) - .0075, np.sqrt((P[:, 0] / .112) ** 2 + ((P[:, 2] - .092) / .122) ** 2) * .112 - .112) * .75, cor=VERM2, k=.005)
    f.esf((0, .993, -.028), (.016, .010, .016), k=0); f.toro((0, .886, -.028), .132, .0065, esc=(1, 1, 1.02), cor=VERM2, k=.002); f.cil((0, .934, .093), .034, .005, .003, rot=(62, 0, 0), cor=BRANCO_, k=0); return f


def visto():
    f = Forma(k=0, cor=VERDE, osso="bone"); p = [(-.021, .001), (-.0135, .009), (-.005, -.001), (.0135, .0185), (.021, .011), (-.005, -.0165)]; f.livre(_solta(_placa(p, .004), (0, .937, .0985), (-28, 0, 0))); return f


def costura():
    f = Forma(k=0, cor=VERM2, osso="bone"); c = v3(0, .890, -.028)
    for a in (0, 60, 120): n = v3(math.cos(math.radians(a)), 0, math.sin(math.radians(a))); f.livre((lambda n: lambda P: np.maximum(np.abs(n2((P - c) / v3(1.0, .76, 1.02)) - .1322) - .0014, np.maximum(np.abs((P - c) @ n) - .0016, c[1] - P[:, 1])))(n))
    return f


# ------------------------------------------------------------------ objetos
def prancheta():
    f = Forma(k=.0, cor=MAD, osso="maoE"); c = v3(*PD(.05, .02)) * v3(-1, 1, 1) + v3(.045, .045, .03); R = (-58, 0, 0); M = gira(*R); q = lambda x, y, z: tuple(c + M @ v3(x, y, z))
    f.cx(tuple(c), (.078, .10, .007), .007, rot=R); f.cx(q(0, -.006, .0085), (.067, .084, .003), .002, rot=R, cor=PAP); f.cx(q(0, .088, .012), (.03, .013, .008), .005, rot=R, cor=CINZA)
    for i in range(3): f.cx(q(.014, .04 - i * .036, .0122), (.036, .005, .0012), .001, rot=R, cor=CINZA); f.cx(q(-.043, .04 - i * .036, .0122), (.0095, .0095, .0014), .001, rot=R, cor=VERDE)
    return f


def lupa():
    c = v3(*PD(.045)); f = Forma(k=.0, cor=MAD, osso="maoD"); f.cap(tuple(c + v3(0, -.055, 0)), tuple(c + v3(0, .05, 0)), .0135, .012, k=.0); f.cil(tuple(c + v3(0, .056, 0)), .0145, .008, .003, cor=OURO); f.toro(tuple(c + v3(0, .128, 0)), .066, .010, rot=(90, 0, 0), cor=OURO); return f


def lente():
    c = v3(*PD(.045)) + v3(0, .128, 0); f = Forma(k=0, cor=VIDRO, osso="maoD"); f.esf(tuple(c), (.061, .061, .012)); return f


def mascara():
    f = Forma(k=.008, cor=LAR, osso="cabeca"); g = lambda P: np.minimum(n2((P - v3(.078, .818, .135)) * v3(1, 1.08, .9)), n2((P - v3(-.078, .818, .135)) * v3(1, 1.08, .9)))
    f.livre(lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) * .62 + np.abs(P[:, 1] - .818) * .9 - .13, np.abs(P[:, 2] - .147) - .036), -np.maximum(np.maximum(np.abs(P[:, 0]) * .62 + np.abs(P[:, 1] - .818) * .9 - .108, np.abs(P[:, 2] - .147) - .05), -1)))
    f.livre(lambda P: np.maximum(np.abs(np.sqrt((P[:, 0] / 1.02) ** 2 + ((P[:, 2] + .02) / 1.02) ** 2) - .149) - .006, np.maximum(np.abs(P[:, 1] - .818) - .021, P[:, 2] - .125)), k=0, cor=PRETO_)
    f.cap((.168, .74, .07), (.168, 1.0, -.02), .0165, k=0); f.cap((.168, .955, -.004), (.168, 1.0, -.02), .0185, k=0, cor=BRANCO_); f.cap((.168, .74, .07), (.10, .66, .20), .0145, k=.006); return f


def visor():
    f = Forma(k=0, cor=VIDRO, osso="cabeca"); f.livre(lambda P: np.maximum(np.abs(P[:, 0]) * .62 + np.abs(P[:, 1] - .818) * .9 - .112, np.abs(P[:, 2] - .172) - .003)); return f


def nadadeiras():
    f = Forma(k=.012, cor=LAR, osso="peD", kw=.02); x = TOR[0]
    f.livre(lambda P: np.maximum(np.maximum(np.abs(P[:, 0] - x) - (.055 + np.clip(P[:, 2], 0, .3) * .22), np.abs(P[:, 1] - .016 - .002 * np.cos((P[:, 0] - x) * 160)) - .008), np.maximum(-.045 - P[:, 2], P[:, 2] - .235 + (P[:, 0] - x) ** 2 * 6)) * .8); f.esf((x, .034, .0), (.056, .04, .062)); return f.espelha()


def cilindro():
    f = Forma(k=.01, cor=OURO, osso="peito")
    for s in (1, -1): f.cap((.058 * s, .33, -.185), (.058 * s, .50, -.175), .052); f.cil((.058 * s, .565, -.172), .015, .02, .004, cor=CINZA, k=0)
    f.cx((0, .41, -.19), (.118, .012, .058), .006, cor=PRETO_, k=0); return f


M_ = lambda rug, met=0, emi=0: (rug, met, emi, 0)
PEC = dict(pelo=(pelo, 5200, .0062, M_(.9)), queixo=(queixo, 420, .0045, M_(.9)), patas=(patas, 1000, .0042, M_(.7)), pes=(pes, 760, .005, M_(.75)), nariz=(nariz, 640, .0034, M_(.28)), boca=(lingua, 200, .005, M_(.6)), lingua=(dentro_boca, 160, .0045, M_(.4)), dentes=(dentes, 200, .003, M_(.3)), olhos=esfera_olho, palpebras=(palpebras, 700, .0034, M_(.85)), sobrancelhas=(sobrancelhas, 240, .0036, M_(.9)),
           camisa=(camisa, 2400, .006, M_(.8)), detalhes=(detalhes, 3200, .0032, M_(.5)), distintivo=(distintivo, 300, .0026, M_(.28, .55)), bone=(bone, 2600, .0034, M_(.72)), costura=(costura, 420, .0028, M_(.8)), visto=(visto, 260, .0014, M_(.5)),
           prancheta=(prancheta, 1900, .0024, M_(.6)), lupa=(lupa, 900, .0036, M_(.3, .4)), lente=(lente, 240, .005, M_(.05)), mascara=(mascara, 1500, .0042, M_(.4)), visor=(visor, 160, .005, M_(.05)), nadadeiras=(nadadeiras, 900, .0048, M_(.55)), cilindro=(cilindro, 900, .0055, M_(.25, .3)))


def faz(k):
    q = PEC[k]
    if callable(q): p = q(); m = M_(.09)
    else: p = peca(q[0](), q[1], q[2]); m = q[3]
    n = len(p["V"]); p["m"] = np.tile(np.array(m, F), (n, 1))
    if p["c"].ndim == 1: p["c"] = np.tile(np.array(PRETO_, F), (n, 1))
    corpo = [f() for f in (pelo, camisa, bone, patas)] + ([] if callable(q) else [q[0]()]); d = lambda P: np.min([f.d(P) for f in corpo], 0)
    p["ao"] = oclusao(p["V"], p["N"], d) if k != "olhos" else np.clip(oclusao(p["V"], p["N"], d, f=.8) + .15, 0, 1)
    if k in ("pelo", "queixo"):                                              # comprimento do pelo; some debaixo da roupa e no focinho
        V = p["V"]; r = np.min([f.d(V) for f in (camisa(), bone(), detalhes(), nariz(), patas(), pes(), nadadeiras())], 0); L = np.clip((r - .003) / .016, 0, 1)
        cab = V[:, 1] > .6; L *= np.where(cab, np.clip(1.0 - (V[:, 2] - .08) * 4.0, .30, 1), .9); eo = np.min([n2(V - v3(OLHO3[0] * s, *OLHO3[1:])) for s in (1, -1)], 0); L *= np.clip((eo - RO * 1.08) / .02, .12, 1); L *= np.where((np.abs(V[:, 0]) > .085) & (V[:, 1] > .855), .55, 1); boca = np.abs(V[:, 1] - fenda(V)) + np.clip(.1 - V[:, 2], 0, 1); L *= np.clip((boca - .004) / .012, .1, 1); p["m"][:, 1] = L
        rn = np.random.default_rng(1); p["c"] = np.clip(p["c"] * (1 + .05 * np.sin(V @ np.array([31., 17, 23], F)))[:, None], 0, 1)
        p["c"] = p["c"] * (.34 + .66 * np.clip((np.abs(V[:, 1] - fenda(V)) - .0045) / .0075 + np.clip((.10 - V[:, 2]) / .03, 0, 1), 0, 1))[:, None]        # linha da boca: sorriso de repouso
        # tira o que a roupa cobre
        d2 = camisa().d(V); cob = d2 < -.007; T = p["T"]; p["T"] = T[~(cob[T].all(1))]
    return k, p


if __name__ == "__main__":
    pasta = sys.argv[1]
    with ProcessPoolExecutor(4) as ex: P = dict(ex.map(faz, sys.argv[2:] or PEC))
    empacota("m-capi", pasta, dict(ossos=[[n, NO.index(p) if p else -1, [round(float(x), 4) for x in v]] for n, p, v in OSSOS]), P)
