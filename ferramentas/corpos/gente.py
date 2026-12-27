"""As pessoas: dois corpos com zonas de cor, cabelos, chapéus e objetos de mão. Cada zona recebe a cor na hora, então as mesmas malhas viram centenas de pessoas diferentes."""
import sys
from sdf import *
PELE, CAMISA, CALCA, SAPATO, ANTEB, SOLA, GOLA, CABELO, OLHO, LABIO, FIXA, CANELA = range(12)
OMB, COT, PUN = (.172, 1.300, -.008), (.330, 1.095, -.018), (.462, .915, .022)
QUA, JOE, TOR = (.092, .880, 0), (.100, .480, .014), (.102, .088, -.012)
DEDO = (.497, .858, .034); OG, OC, OR = 13, (.0510, 1.562, .0900), .0425
OSSOS = {"raiz": (None, (0, 0, 0)), "quadril": ("raiz", (0, .92, 0)), "coluna": ("quadril", (0, 1.03, 0)), "peito": ("coluna", (0, 1.17, -.005)), "pescoco": ("peito", (0, 1.345, -.012)), "cabeca": ("pescoco", (0, 1.425, -.004))}
for s, k in (("E", -1), ("D", 1)):
    m = lambda a: (a[0] * k, a[1], a[2])
    OSSOS.update({"clav" + s: ("peito", m((.050, 1.300, -.010))), "braco" + s: ("clav" + s, m(OMB)), "anteb" + s: ("braco" + s, m(COT)), "mao" + s: ("anteb" + s, m(PUN)), "ded" + s: ("mao" + s, m(DEDO)),
        "coxa" + s: ("quadril", m(QUA)), "canela" + s: ("coxa" + s, m(JOE)), "pe" + s: ("canela" + s, m(TOR)), "ponta" + s: ("pe" + s, m((.108, .030, .095)))})
L3 = lambda a, b, t: tuple(a[i] + (b[i] - a[i]) * t for i in range(3))

def cranio(q): return une(elip(q, (0, 1.606, -.020), (.124, .128, .142)), elip(q, (0, 1.520, .026), (.099, .112, .104)), .07)
def cabeca(q, f):
    d = cranio(q); d = une(d, caps(q, (0, 1.428, .076), (.020 if f else .030, 1.430, .070), .030 if f else .037, .030 if f else .036), .06); d = une(d, esf(q, (.056, 1.497, .072), .045), .05)
    d = une(d, caps(q, (.022, 1.600, .112), (.086, 1.597, .084), .017 if f else .021, .015), .035)
    d = corta(d, elip(q, (.052, 1.560, .130), (.040, .026, .030)), .03)
    d = une(d, caps(q, (0, 1.580, .116), (0, 1.520, .143), .0105, .0170 if f else .0195), .020); d = une(d, esf(q, (.0155, 1.513, .131), .0125 if f else .015), .012); d = corta(d, esf(q, (.0085, 1.5015, .137), .0055), .006)
    d = une(d, elip(q, (0, 1.466, .098), (.040, .020, .020)), .022)
    e = elip(q, (.1235, 1.553, -.012), (.013, .035, .023), giro(8, -20, -8)); e = corta(e, elip(q, (.1345, 1.556, -.006), (.009, .022, .013), giro(8, -20, -8)), .006); d = une(d, e, .014)
    g = giro(0, OG); d = corta(d, esf(q, OC, OR + .0012), .004); l = loc(q, OC, g); r = comp(l); pal = cruza(np.maximum(r - OR - .0052, OR + .0008 - r), -(l[:, 1] - .0265 + .12 * np.abs(l[:, 0])), .004); pi = cruza(np.maximum(r - OR - .0040, OR + .0008 - r), l[:, 1] + .0285 - .10 * np.abs(l[:, 0]), .004); return une(une(d, np.maximum(pal, -l[:, 2]), .010), np.maximum(pi, -l[:, 2]), .010)
def pescoco(q, f): return caps(q, (0, 1.28, -.020), (0, 1.455, -.012), .060 if f else .070, .056 if f else .066)
def braco(q, e=0., f=0): k = .90 if f else 1.; return une(caps(q, OMB, COT, .050 * k + e, .040 * k + e), caps(q, COT, PUN, .040 * k + e, .0265 * k + e), .02)
def mao(q):
    d = elip(q, L3(PUN, DEDO, .72), (.0165, .040, .031), giro(0, 0, 32)); d = une(d, caps(q, PUN, L3(PUN, DEDO, .4), .024, .022), .02)
    for z, c, r in ((.056, .92, .0100), (.0385, 1.04, .0106), (.0205, 1.0, .0102), (.0035, .84, .0092)):
        a = (DEDO[0] - .006, DEDO[1] + .010, z); b = (a[0] + .022 * c, a[1] - .036 * c, z + .003); e = (b[0] + .006 * c, b[1] - .033 * c, z + .007); d = une(d, np.minimum(caps(q, a, b, r + .0012, r), caps(q, b, e, r, r * .86)), .005)
    a, b, c = (.470, .892, .046), (.474, .862, .071), (.480, .838, .080); return une(d, np.minimum(caps(q, a, b, .0125, .0110), caps(q, b, c, .0110, .0090)), .010)
def tronco(q, f, e=0.):
    if f: d = uneT([elip(q, (0, .935, -.008), (.158 + e, .115, .118 + e)), elip(q, (0, 1.070, .000), (.118 + e, .15, .090 + e)), elip(q, (0, 1.215, -.010), (.142 + e, .135, .100 + e))], .09); d = une(d, elip(q, (.058, 1.215, .070), (.058, .055, .048 + e)), .05); return une(d, caps(q, (0, 1.302, -.012), (.148, 1.297, -.012), .052 + e, .048 + e), .06)
    d = uneT([elip(q, (0, .940, -.005), (.150 + e, .115, .112 + e)), elip(q, (0, 1.070, .004), (.143 + e, .15, .104 + e)), elip(q, (0, 1.215, -.006), (.168 + e, .145, .116 + e))], .09); return une(d, caps(q, (0, 1.305, -.012), (.160, 1.300, -.012), .058 + e, .056 + e), .07)
def camisa(q, f):
    a = v(*OMB); u = v(*COT) - a; t = (q - a) @ u / (u @ u); m = cruza(caps(q, OMB, COT, .061 if not f else .053, .056 if not f else .046), (t - .74) * .26, .008)
    d = une(une(tronco(q, f, .012), elip(q, (0, .925, -.006), (.170 if not f else .176, .120, .131 if not f else .136)), .05), m, .035); d = cruza(d, .872 - q[:, 1], .008)
    d = corta(d, caps(q, (0, 1.29, -.012), (0, 1.50, .012), .066 if not f else .062, .078), .012); return d + .0022 * np.sin(q[:, 1] * 70 + q[:, 2] * 34) * suave(1.12, 1.02, q[:, 1]) * suave(.88, .96, q[:, 1])
def gola(q, f): r = .074 if f else .080; y = q[:, 1] - 1.348 - .30 * -q[:, 2]; d = np.abs(np.sqrt(q[:, 0] ** 2 + (q[:, 2] + .010) ** 2 * 1.02) - r - .10 * np.abs(y)) - .0068; return cruza(d, np.abs(y + .006) - .024, .006)
def perna(q, e0, e1, e2): return une(caps(q, QUA, JOE, e0, e1), caps(q, JOE, TOR, e1, e2), .03)
def calca(q, f):
    d = une(elip(q, (0, .930, -.006), (.156 if not f else .162, .105, .117 if not f else .122)), caps(q, (.080, .885, -.004), JOE, .086 if not f else .088, .062 if not f else .058), .05); d = une(d, caps(q, JOE, (TOR[0], .115, -.008), .060 if not f else .055, .056 if not f else .046), .035); d = cruza(d, .072 - q[:, 1], .010); d = cruza(d, q[:, 1] - .985, .008); return d + .0024 * np.sin(q[:, 1] * 105 + q[:, 2] * 25) * np.exp(-((q[:, 1] - .48) / .07) ** 2) + .0026 * np.sin(q[:, 1] * 120) * np.exp(-((q[:, 1] - .12) / .05) ** 2)
def sapato(q): d = une(elip(q, (.106, .050, .052), (.047, .044, .105)), caps(q, (.102, .110, -.012), (.102, .050, -.022), .040, .042), .035); return cruza(d, .018 - q[:, 1], .006)
def sola(q): r = np.maximum(np.abs(loc(q, (.106, 0, .040))[:, 0]) / .0465, 0) ** 2 + (loc(q, (.106, 0, .040))[:, 2] / .117) ** 2; return np.maximum((np.sqrt(r) - 1) * .045, np.abs(q[:, 1] - .012) - .012)
def saia(q):
    y = q[:, 1]; t = lim((.99 - y) / .42); a = np.arctan2(q[:, 0], q[:, 2]); R = np.sqrt((q[:, 0] / (.142 + .085 * t ** .8)) ** 2 + ((q[:, 2] + .004) / (.112 + .095 * t ** .8)) ** 2) - 1 - .055 * t * np.sin(a * 11); d = np.abs(R * .13) - .006; return cruza(np.where(y > .975, np.maximum(d, y - .99), d), np.maximum(.575 - y, y - .992), .006)

def influencias():
    I = {"quadril": [((-.06, .93, 0), (.06, .93, 0), .10, .020)], "coluna": [((0, 1.05, 0), (0, 1.08, 0), .11, .022)], "peito": [((-.06, 1.22, 0), (.06, 1.22, 0), .11, .020)], "pescoco": [((0, 1.36, -.012), (0, 1.40, -.012), .055, .012)], "cabeca": [((0, 1.52, 0), (0, 1.62, -.01), .09, .014)]}
    for s, k in (("E", -1), ("D", 1)):
        m = lambda a: (a[0] * k, a[1], a[2]); I.update({"clav" + s: [(m((.09, 1.31, -.01)), m((.145, 1.31, -.01)), .045, .016)], "braco" + s: [(m(L3(OMB, COT, .1)), m(L3(OMB, COT, .85)), .045, .011)], "anteb" + s: [(m(L3(COT, PUN, .14)), m(L3(COT, PUN, .9)), .034, .010)], "mao" + s: [(m(L3(PUN, DEDO, .3)), m(L3(PUN, DEDO, .75)), .026, .006), (m((.471, .885, .050)), m((.478, .845, .076)), .012, .004)], "ded" + s: [(m((.505, .838, .012)), m((.505, .838, .052)), .022, .005)],
            "coxa" + s: [(m(L3(QUA, JOE, .22)), m(L3(QUA, JOE, .86)), .070, .018)], "canela" + s: [(m(L3(JOE, TOR, .14)), m(L3(JOE, TOR, .88)), .052, .014)], "pe" + s: [(m((.102, .06, -.02)), m((.105, .04, .05)), .04, .008)], "ponta" + s: [(m((.108, .03, .125)), m((.108, .03, .140)), .035, .007)]})
    return I
INF = influencias(); FE = {}

def gera():
    P = Pacote(); so = lambda n, V: pesos(V, OSSOS, {n: [((0, 0, 0), (0, 0, 0), 9, 1.)]}); L = linear; um = L("#ffffff")
    for f, n in ((0, "homem"), (1, "mulher")):
        E = lambda F_: (lambda p: F_(espelha(p))); pele = E(lambda q: une(cabeca(q, f), pescoco(q, f), .03)); tudo = lambda p: np.minimum.reduce([pele(p), camisa(espelha(p), f), calca(espelha(p), f), braco(espelha(p)), mao(espelha(p)), sapato(espelha(p))]); corpo = lambda p: np.minimum(camisa(espelha(p), f), calca(espelha(p), f))
        for lod, k in (("", 1.), ("_l", .20)):
            pp = []
            def add(F_, lo, hi, cel, alvo, zona, W=None, expr=None, cor=um, esc=None):
                V, N, T = malha(F_, lo, hi, cel, max(40, int(alvo * k))); W = pesos(V, OSSOS, INF, W or []); x = np.zeros((len(V), 4), F); x[:, 0] = zona(V) if callable(zona) else zona; x[:, 3] = suave(1.40, 1.46, V[:, 1]) * 255 * suave(.2, .16, np.abs(V[:, 0])); x[:, 1] = 128; x[:, 2] = 128
                if expr: expr(V, x)
                pp.append(dict(V=V, N=N, T=T, cor=cor(V) if callable(cor) else cor, ao=oclusao(tudo, V, N, 1.3, (.01, .025, .05, .1, .18)), W=W, x=x))
            def face(V, x):
                q = espelha(V); m = np.exp(-(comp((q - v(.036, 1.466, .106)) * v(1, 1.1, .7)) / .021) ** 2); x[:, 1] = 128 + 127 * m
            def cor_face(V): q = espelha(V); c = np.ones_like(V); r = np.exp(-(comp((q - v(.066, 1.505, .095)) / 1.) / .030) ** 2) * .5 + np.exp(-(comp(q - v(0, 1.515, .150)) / .020) ** 2) * .35; c[:, 1] -= .16 * r; c[:, 2] -= .14 * r; return c
            add(pele, (-.16, 1.27, -.18), (.16, 1.75, .18), .0056 if k == 1 else .010, 4400, PELE, None, face, cor_face)
            add(E(lambda q: cruza(braco(q, 0, f), -((q - v(*OMB)) @ (v(*COT) - v(*OMB)) / .068 - .60) * .26, .004)), (-.52, .87, -.07), (.52, 1.22, .07), .0085, 620, ANTEB); add(E(mao), (-.56, .76, -.03), (.56, .95, .11), .0050 if k == 1 else .008, 1900, PELE)
            add(E(lambda q: camisa(q, f)), (-.36, .86, -.18), (.36, 1.40, .18), .0092, 1900, CAMISA); add(E(lambda q: gola(q, f)), (-.12, 1.30, -.12), (.12, 1.41, .11), .0052 if k == 1 else .009, 420, GOLA)
            add(E(lambda q: calca(q, f)), (-.21, .06, -.17), (.21, 1.0, .17), .0095, 1700, lambda V: np.where(V[:, 1] < .47, CANELA, CALCA)); add(E(sapato), (-.17, .0, -.10), (.17, .16, .18), .0075, 620, SAPATO); add(E(sola), (-.17, -.004, -.10), (.17, .03, .18), .0062 if k == 1 else .010, 300, SOLA)
            # olhos e sobrancelhas
            for s in (-1, 1):
                nu, nv = (14, 7) if k == 1 else (8, 4); a = np.linspace(0, np.pi * .52, nv); b = np.linspace(0, 2 * np.pi, nu + 1); Nn = np.stack([np.outer(np.sin(a), np.cos(b)), np.outer(np.sin(a), np.sin(b)), np.outer(np.cos(a), np.ones_like(b))], -1).reshape(-1, 3).astype(F); T = []
                for i in range(nv - 1):
                    for j in range(nu): z = i * (nu + 1) + j; T += [(z, z + nu + 1, z + 1), (z + 1, z + nu + 1, z + nu + 2)]
                g = giro(0, OG * s); N = Nn @ g.T; V = N * OR + v(OC[0] * s, OC[1], OC[2]); x = np.zeros((len(V), 4), F); x[:, 0] = OLHO; x[:, 1:3] = Nn[:, :2] * 127 + 128; x[:, 3] = 255; pp.append(dict(V=V, N=N, T=np.array(T, np.uint32), cor=um, ao=.95, W=so("cabeca", V), x=x))
            P.malha(n + lod, pp)
    # ---- cabelos: casca sobre o crânio cortada pela linha do cabelo
    def linhaC(p, frente=1.668, lado=1.556, nuca=1.462):
        x, y, z = p.T; a = np.arctan2(np.abs(x), z + .02); h = np.where(a < .85, frente - .02 * suave(.2, .85, a), np.where(a < 1.5, frente - .02 + (lado - frente + .02) * suave(.85, 1.5, a), lado + (nuca - lado) * suave(1.62, 2.3, a))); return h - y
    capa = lambda p, e: cranio(espelha(p)) - e
    onda = lambda p, a, f: a * np.sin(p[:, 0] * f + 1.3 * np.sin(p[:, 1] * f * .5)) * np.sin(p[:, 1] * f * .8 + p[:, 2] * f * .6) * np.sin(p[:, 2] * f + 1.)
    orelhas = lambda p: elip(espelha(p), (.127, 1.553, -.010), (.022, .040, .028))
    def cab(nome, F_, lo, hi, cel, alvo, W=None, zona=CABELO, cor=um, lod=True):
        for suf, k in ((("", 1.), ("_l", .28)) if lod else (("", 1.),)):
            V, N, T = malha(F_, lo, hi, cel if k == 1 else cel * 1.5, max(36, int(alvo * k))); x = np.zeros((len(V), 4), F); x[:, 0] = zona(V) if callable(zona) else zona; x[:, 1:3] = 128; cb = W is None or W == "longo"; x[:, 3] = 255 * suave(1.36, 1.42, V[:, 1]) if cb else 0
            w = so("cabeca", V) if W is None else pesos(V, OSSOS, INF, [("cabeca", suave(1.33, 1.46, V[:, 1]))]) if W == "longo" else pesos(V, OSSOS, INF) if W == "corpo" else so(W, V)
            P.malha(nome + suf, [dict(V=V, N=N, T=T, cor=cor(V) if callable(cor) else cor, ao=oclusao(F_, V, N, 1.), W=w, x=x)])
    cz = (-.24, 1.40, -.26), (.24, 1.90, .20)
    base = lambda e, a, f, **k: (lambda p: cruza(corta(np.maximum(capa(p, e) + onda(p, a, f), -capa(p, -.012)), orelhas(p), .008), linhaC(p, **k), .012))
    cab("cab_curto", lambda p: une(base(.015, .0045, 62)(p), cruza(elip(p, (.012, 1.735, .055), (.092, .034, .075), giro(-14, 0, -6)) + onda(p, .006, 70), linhaC(p), .012), .03), *cz, .0068, 1100)
    cab("cab_afro", lambda p: cruza(corta(np.maximum(elip(p, (0, 1.652, -.030), (.182, .168, .182)) + onda(p, .009, 95) + onda(p, .004, 170), -capa(p, -.010)), une(orelhas(p), elip(p, (0, 1.53, .16), (.115, .115, .13)), .03), .012), linhaC(p, 1.658, 1.520, 1.450), .016), *cz, .0075, 1700)
    cab("cab_longo", lambda p: une(base(.019, .0035, 46, lado=1.50)(p), cruza(corta(une(caps(espelha(p), (.085, 1.62, -.035), (.108, 1.30, -.045), .050, .040), caps(p, (0, 1.60, -.10), (0, 1.27, -.115), .092, .070), .05) + onda(p, .005, 52), elip(p, (0, 1.40, .07), (.115, .20, .10)), .02), 1.235 - p[:, 1], .02), .03), (-.24, 1.2, -.26), (.24, 1.80, .20), .0080, 1700, "longo")
    cab("cab_coque", lambda p: une(base(.015, .0025, 60)(p), une(elip(p, (0, 1.755, -.085), (.062, .056, .062)) + onda(p, .004, 90), toro(p, (0, 1.725, -.070), .040, .012, giro(-30)), .01), .012), *cz, .0068, 1300)
    cab("cab_rabo", lambda p: une(base(.014, .0025, 60)(p), linha(p, [(0, 1.665, -.150), (0, 1.660, -.215), (0, 1.560, -.240), (0, 1.420, -.215)], [.026, .040, .036, .012]) + onda(p, .004, 60), .015), (-.2, 1.36, -.32), (.2, 1.82, .18), .0070, 1300)
    cab("cab_cacho", lambda p: cruza(corta(np.maximum(une(elip(p, (0, 1.640, -.035), (.160, .140, .160)), elip(p, (0, 1.50, -.075), (.150, .125, .105)), .06) + onda(p, .012, 70), -capa(p, -.010)), une(elip(p, (0, 1.52, .15), (.108, .118, .12)), orelhas(p), .02), .012), linhaC(p, 1.660, 1.40, 1.39), .015), *cz, .0078, 1800, "longo")
    cab("cab_calvo", lambda p: cruza(corta(np.maximum(capa(p, .011) + onda(p, .003, 80), -capa(p, -.010)), orelhas(p), .006), np.maximum(linhaC(p, 1.80, 1.545, 1.465), p[:, 1] - 1.625 + .25 * np.abs(p[:, 2])), .010), *cz, .0068, 600)
    cab("barba", lambda p: cruza(corta(cabeca(espelha(p), 0) - .0070 + onda(p, .002, 120), une(elip(p, (0, 1.468, .13), (.036, .0125, .04)), elip(p, (0, 1.56, .10), (.085, .055, .12)), .01), .006), np.maximum(p[:, 1] - 1.525 + .15 * np.maximum(p[:, 2], 0), np.maximum(-.01 - p[:, 2], -caps(p, (0, 1.25, -.03), (0, 1.40, -.03), .085))), .006), (-.14, 1.37, -.03), (.14, 1.55, .16), .0060, 800)
    # ---- chapéus e acessórios (cor fixa no vértice, multiplicada pela cor do acessório)
    copa = lambda p, e: elip(p, (0, 1.632, -.020), (.146 + e, .140 + e, .166 + e))
    cab("capacete", lambda p: une(une(np.maximum(np.maximum(copa(p, 0), -copa(p, -.010)), 1.640 - p[:, 1]), cruza(np.abs(p[:, 1] - 1.640 - .06 * p[:, 2]) - .006, np.sqrt((p[:, 0] / .172) ** 2 + ((p[:, 2] - .016) / .222) ** 2) * .19 - .19, .006), .012), cruza(copa(p, .008), np.maximum(np.abs(p[:, 0]) - .018, 1.65 - p[:, 1]), .008), .010), (-.20, 1.60, -.24), (.20, 1.80, .26), .0070, 900, None, FIXA)
    cab("bone", lambda p: une(np.maximum(np.maximum(copa(p, -.004), -copa(p, -.014)), 1.632 - p[:, 1]), cruza(np.abs(p[:, 1] - 1.642 + 1.5 * p[:, 0] ** 2 + .10 * (p[:, 2] - .12)) - .005, np.maximum(np.sqrt((p[:, 0] / .115) ** 2 + ((p[:, 2] - .10) / .150) ** 2) * .12 - .12, .10 - p[:, 2]), .006), .008), (-.18, 1.60, -.22), (.18, 1.80, .28), .0068, 800, None, FIXA)
    cab("chapeu", lambda p: une(np.maximum(cil(p, (0, 1.725, -.020), .132, .062, .03), 1.665 - p[:, 1]), cruza(np.abs(p[:, 1] - 1.672 + 1.2 * (np.sqrt(p[:, 0] ** 2 + (p[:, 2] + .02) ** 2) - .2) ** 2) - .005, np.sqrt(p[:, 0] ** 2 + (p[:, 2] + .02) ** 2) - .235, .006), .016), (-.26, 1.62, -.28), (.26, 1.80, .24), .0080, 800, None, FIXA)
    cab("oculos", lambda p: np.minimum(np.minimum(toro(espelha(p), (.0500, 1.560, .1345), .0325, .0034, giro(90) @ giro(0, 0, -10)), caps(p, (-.018, 1.566, .143), (.018, 1.566, .143), .0032)), caps(espelha(p), (.0815, 1.565, .129), (.1290, 1.566, -.015), .0032)), (-.15, 1.51, -.03), (.15, 1.61, .16), .0036, 1100, None, FIXA, linear("#1b2328"), lod=False)
    g3 = lambda p, a, b, r, e: np.maximum(np.abs(p[:, 0]) - (r + e * lim((a - p[:, 1]) / (a - b))), np.maximum(p[:, 1] - a, b - p[:, 1]))
    for f, n in ((0, "gravata"),): cab(n, lambda p: une(cruza(np.abs(tronco(espelha(p), 0, .012) - .006) - .006, np.maximum(np.maximum(g3(p, 1.325, 1.01, .010, .020), -(p[:, 1] - 1.000 - np.abs(p[:, 0]) * .9)), -p[:, 2]), .004), caixa(p, (0, 1.332, .086), (.017, .016, .012), .006, giro(-18)), .004), (-.05, .98, .02), (.05, 1.36, .16), .0055, 420, "corpo", FIXA)
    cab("colete", lambda p: cruza(np.abs(tronco(espelha(p), 0, .022)) - .006, np.maximum(np.maximum(.915 - p[:, 1], -caps(espelha(p), (.180, 1.30, -.01), (.33, 1.09, -.02), .078, .085)), np.maximum(-caps(p, (0, 1.28, -.01), (0, 1.5, .02), .082, .10), np.where(p[:, 2] > 0, (.010 + .10 * suave(1.1, 1.34, p[:, 1])) - np.abs(p[:, 0]), -1))), .006), (-.24, .90, -.18), (.24, 1.38, .18), .0080, 1500, "corpo", FIXA, lambda V: np.where(((np.abs(V[:, 1] - 1.03) < .020) | (np.abs(np.abs(V[:, 0]) - .088) < .015) & (V[:, 1] > 1.04))[:, None], linear("#e9ffb0"), v(1, 1, 1)))
    cab("mochila", lambda p: une(une(caixa(p, (0, 1.165, -.175), (.110, .150, .062), .045), caixa(p, (0, 1.110, -.240), (.075, .075, .022), .02), .006), cruza(np.abs(tronco(espelha(p), 0, .020)) - .006, np.maximum(np.abs(np.abs(p[:, 0]) - .098) - .016, 1.03 - p[:, 1]), .004), .004), (-.2, .98, -.28), (.2, 1.39, .16), .0085, 1000, "corpo", FIXA)
    cab("avental", lambda p: une(cruza(np.abs(tronco(espelha(p), 0, .024)) - .005, np.maximum(np.maximum(-p[:, 2] + .02, np.abs(p[:, 0]) - (.075 + .075 * suave(1.14, 1.04, p[:, 1]))), np.maximum(p[:, 1] - 1.27, .93 - p[:, 1])), .004), cruza(np.abs(p[:, 2] - .125 - .012 * np.cos(p[:, 0] * 14) + .25 * p[:, 0] ** 2 * 6) - .005, np.maximum(np.abs(p[:, 0]) - .150, np.maximum(p[:, 1] - .96, .62 - p[:, 1])), .004), .02), (-.2, .60, 0), (.2, 1.30, .19), .0080, 900, "corpo", FIXA)
    cab("saia", lambda p: saia(p), (-.28, .55, -.26), (.28, 1.01, .26), .0085, 1500, "corpo", CALCA)
    eixo_m = giro(0, 0, 31); pend = lambda Fn: (lambda p: Fn((p - v(*DEDO)) @ eixo_m + v(*DEDO))); cab("maleta", pend(lambda p: une(caixa(p, (.510, .655, .034), (.028, .105, .150), .014), np.maximum(np.abs(np.sqrt((p[:, 1] - .770) ** 2 + (p[:, 2] - .034) ** 2) - .046) - .007, np.maximum(np.abs(p[:, 0] - .510) - .010, .755 - p[:, 1])), .004)), (.44, .50, -.14), (.76, .90, .20), .0085, 420, "maoD", FIXA)
    cab("celular", lambda p: caixa(p, (.478, .838, .060), (.0050, .052, .026), .005, giro(0, 0, 30)), (.43, .77, .02), (.53, .90, .10), .0048, 260, "maoD", FIXA, lod=False)
    cab("sacola", pend(lambda p: une(cruza(caixa(p, (.510, .640, .034), (.045, .110, .085), .010), -caixa(p, (.510, .660, .034), (.040, .115, .080), .008), .003), np.maximum(np.abs(np.sqrt(((p[:, 1] - .750) * .62) ** 2 + (p[:, 2] - .034) ** 2) - .042) - .005, np.maximum(np.abs(p[:, 0] - .510) - .007, .745 - p[:, 1])), .003)), (.42, .48, -.06), (.78, .90, .13), .0070, 460, "maoD", FIXA)
    cab("prancheta", lambda p: une(caixa(p, (.470, .800, .080), (.006, .110, .080), .005, giro(0, 0, 30)), caixa(p, (.480, .905, .080), (.012, .012, .030), .005, giro(0, 0, 30)), .003), (.42, .67, -.02), (.54, .94, .18), .0065, 420, "maoD", FIXA)
    return P
if __name__ == "__main__":
    P = gera(); P.salva(sys.argv[1] if len(sys.argv) > 1 else "../../apps/macro-mundi/mundo/corpo-gente.js", "CORPO_GENTE", "Corpos, cabelos e acessórios das pessoas.", {"ossos": [[n, p, [round(c, 4) for c in o]] for n, (p, o) in OSSOS.items()]})
