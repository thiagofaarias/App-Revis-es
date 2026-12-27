"""A Capi: capivara economista. Corpo com pelo, colete, boné, crachá, olhos com pálpebra, boca que abre, mãos com dedos."""
import sys
from sdf import *

# ---------------------------------------------------------------- esqueleto (x para a direita da tela, y para cima, z para a frente)
OMB, COT, PUN = (.345, 1.225, -.01), (.575, .985, .0), (.745, .735, .045)
QUA, JOE, TOR = (.19, .575, .0), (.225, .325, .045), (.225, .095, -.02)
OLHO = (.200, 1.872, .186); OG = 24                                       # centro do olho e abertura para o lado
OSSOS = {"raiz": (None, (0, 0, 0)), "quadril": ("raiz", (0, .62, 0)), "barriga": ("quadril", (0, .80, 0)), "peito": ("barriga", (0, 1.06, -.01)), "pescoco": ("peito", (0, 1.36, -.01)), "cabeca": ("pescoco", (0, 1.52, .02)),
         "mandibula": ("cabeca", (0, 1.63, .13)), "nariz": ("cabeca", (0, 1.75, .58)), "cracha": ("peito", (0, 1.02, .42))}
for s, k in (("E", -1), ("D", 1)):
    m = lambda a: (a[0] * k, a[1], a[2])
    OSSOS.update({"clav" + s: ("peito", m((.12, 1.25, -.01))), "braco" + s: ("clav" + s, m(OMB)), "anteb" + s: ("braco" + s, m(COT)), "mao" + s: ("anteb" + s, m(PUN)),
        "ded" + s: ("mao" + s, m((.805, .625, .085))), "dedp" + s: ("ded" + s, m((.835, .560, .105))), "ind" + s: ("mao" + s, m((.798, .640, .125))), "indp" + s: ("ind" + s, m((.826, .575, .150))), "pol" + s: ("mao" + s, m((.735, .670, .115))),
        "coxa" + s: ("quadril", m(QUA)), "canela" + s: ("coxa" + s, m(JOE)), "pe" + s: ("canela" + s, m(TOR)), "ponta" + s: ("pe" + s, m((.235, .045, .15))),
        "olho" + s: ("cabeca", m(OLHO)), "pals" + s: ("cabeca", m(OLHO)), "pali" + s: ("cabeca", m(OLHO)), "sobr" + s: ("cabeca", m((.18, 1.965, .20))), "canto" + s: ("cabeca", m((.158, 1.615, .48))), "orelha" + s: ("cabeca", m((.275, 1.945, -.10)))})

# ---------------------------------------------------------------- formas
def tronco(q):
    d = une(elip(q, (0, .70, -.01), (.405, .30, .365)), elip(q, (0, .90, .035), (.435, .40, .405)), .12)
    d = une(d, elip(q, (0, 1.16, -.005), (.375, .30, .315)), .14); return une(d, caps(q, (0, 1.30, -.01), (0, 1.52, .0), .255, .25), .12)
def braco(q):
    d = une(caps(q, (.27, 1.22, -.01), OMB, .135, .13), caps(q, OMB, COT, .122, .098), .06); return une(d, caps(q, COT, PUN, .098, .076), .04)
DED = [((.795, .632, .045), (.822, .560, .058), (.826, .505, .080), .030, .024), ((.807, .628, .085), (.836, .552, .103), (.838, .495, .128), .032, .025), ((.798, .640, .125), (.826, .575, .150), (.826, .515, .178), .031, .024), ((.735, .672, .112), (.708, .612, .158), (.704, .570, .186), .031, .024)]
def mao(q):
    d = une(caps(q, PUN, (.765, .700, .055), .066, .066), elip(q, (.780, .672, .078), (.052, .075, .074), giro(0, 0, 22)), .05)
    for a, b, c, r1, r2 in DED: d = une(d, une(caps(q, a, b, r1, (r1 + r2) / 2), caps(q, b, c, (r1 + r2) / 2, r2), .01), .022)
    return d
def perna(q): return une(caps(q, (.17, .62, 0), JOE, .195, .135), caps(q, JOE, (TOR[0], .13, 0), .130, .105), .06)
def pe(q):
    d = une(elip(q, (.228, .070, .045), (.105, .072, .155)), caps(q, (.225, .13, -.01), (.225, .07, -.03), .098, .080), .05)
    for x, z, a in ((.158, .165, -.02), (.232, .195, 0), (.303, .160, .02)): d = une(d, caps(q, (x + a * -1, .055, z - .06), (x + a, .043, z), .046, .040), .03)
    return cruza(d, -(q[:, 1]) + .002, .02)
def cranio(q):
    d = elip(q, (0, 1.80, -.03), (.292, .275, .315)); f = caixa(q, (0, 1.695, .345), (.185, .152, .275), .125, giro(7)); d = une(d, f, .16)
    d = une(d, elip(q, (.115, 1.615, .30), (.125, .125, .20)), .09)                                        # bochechas
    d = une(d, elip(q, (.098, 1.660, .520), (.102, .098, .10)), .05)                                       # focinho em dois gomos
    return d
def cabeca(p, q):
    d = cranio(q); jaw = une(caixa(q, (0, 1.553, .335), (.138, .058, .235), .055, giro(6)), elip(q, (0, 1.545, .50), (.105, .052, .085)), .05); d = une(d, jaw, .035)
    o = v(*OLHO); d = une(d, elip(q, OLHO, (.112, .106, .092), giro(0, OG)), .06)                                      # órbita saliente
    d = une(d, caps(q, (.095, 1.965, .215), (.235, 1.985, .150), .030, .026), .05)                          # arcada da sobrancelha
    u = v(np.sin(np.radians(OG)), .06, np.cos(np.radians(OG))); d = corta(d, caps(q, OLHO, o + u * .16, .0850, .108), .014)
    # nariz: almofada escura com narinas
    d = une(d, elip(q, (0, 1.765, .592), (.122, .060, .054), giro(-14)), .035); d = corta(d, caps(q, (.056, 1.752, .652), (.098, 1.776, .622), .0175, .012), .012)
    d = corta(d, caps(q, (0, 1.700, .640), (0, 1.625, .640), .008, .010), .025)                            # filtro
    # boca: cunha fina em forma de sorriso, com o canto para cima
    s = linha(q, [(0, 1.600, .63), (.05, 1.582, .62), (.11, 1.586, .575), (.158, 1.612, .49), (.186, 1.650, .40)], [.013, .013, .013, .011, .005]); l = q.copy(); l[:, 1] -= 2.1 * q[:, 0] ** 2; cav = elip(l, (0, 1.580, .41), (.152, .018, .235), giro(3)); d = corta(corta(d, cav, .012), s, .012)
    e = une(elip(q, (.312, 1.985, -.105), (.036, .088, .078), giro(0, -24, -24)), caps(q, (.262, 1.925, -.10), (.295, 1.965, -.105), .046, .040), .03); e = corta(e, elip(q, (.340, 1.997, -.085), (.030, .064, .054), giro(0, -30, -24)), .012); return une(d, e, .02)
def corpo(p):
    q = espelha(p); d = une(tronco(q), braco(q), .075); d = une(d, mao(q), .025); d = une(d, perna(q), .10); d = une(d, pe(q), .035); return une(d, cabeca(p, q), .09)

# colete: casca por fora do tronco, com decote em V, cavas, vivos, zíper, bolsos
def pele(p): q = espelha(p); return une(tronco(q), caps(q, (.27, 1.22, -.01), OMB, .135, .13), .075)
def cortes(p):
    q = espelha(p); y = p[:, 1]; d = -(y - (.605 + .05 * lim(p[:, 2] * 2.2, -.2, 1)))                       # barra
    d = np.maximum(d, y - 1.405); dec = np.where(p[:, 2] > 0, (y - 1.10) * .56 - q[:, 0], -1.) ; d = -une(-d, -dec, .05)   # decote
    cav = -caps(q, (.300, 1.215, -.01), (.62, .90, .0), .172, .19); return np.maximum(d, -caps(q, (.335, 1.185, -.01), (.72, .79, 0), .158, .205))
def camada(p, a, b): e = pele(p); return np.maximum(a - e, e - b)
def colete(p): return cruza(camada(p, .012, .050), cortes(p), .014)
def vivo(p): return cruza(camada(p, .010, .060), np.abs(cortes(p) + .006) - .013, .010)
def ziper(p): y = p[:, 1]; return une(cruza(camada(p, .03, .062), np.maximum(np.maximum(np.abs(p[:, 0]) - .017, -p[:, 2]), np.maximum(.655 - y, y - 1.09)), .008), np.maximum(caixa(p, (0, 1.03, .455), (.016, .045, .02), .008), -1), 0)
def ret(p, x0, x1, y0, y1, r=.02): q = espelha(p); return comp(np.maximum(np.stack([np.abs(q[:, 0] - (x0 + x1) / 2) - (x1 - x0) / 2 + r, np.abs(q[:, 1] - (y0 + y1) / 2) - (y1 - y0) / 2 + r], 1), 0)) - r
def bolsos(p):
    f = np.maximum(-p[:, 2], -1.); a = cruza(camada(p, .03, .066), np.maximum(ret(p, .085, .285, .675, .845), f), .010); b = cruza(camada(p, .03, .078), np.maximum(ret(p, .078, .292, .825, .880, .015), f), .010)
    c = cruza(camada(p, .03, .064), np.maximum(np.maximum(ret(p, .150, .275, 1.03, 1.13, .012), f), p[:, 0]), .008); return une(une(a, b), c)
def cracha(p): return caixa(p, (0, .925, .505), (.066, .088, .010), .012)
def cordao(p):
    q = espelha(p); y = q[:, 1]; x = .012 + (y - 1.02) * .56; return cruza(camada(p, .034, .070), np.maximum(np.maximum(np.abs(q[:, 0] - np.maximum(x - .035, .004)) - .012, -p[:, 2] + .02), np.maximum(1.0 - y, y - 1.40)), .006)

# boné: gomos, botão, aba curva, faixa
BR = giro(-9); BC = (0, 1.955, -.035)
def casq(p, e=0.): return elip(loc(p, BC, BR), (0, 0, 0), (.318 + e, .238 + e, .342 + e))
def bone(p):
    l = loc(p, BC, BR); a = np.arctan2(l[:, 0], l[:, 2]); g = np.abs(((a / np.pi * 3) % 1) - .5) * 2; d = casq(p) + .006 * suave(.93, 1, g) * suave(.0, .1, l[:, 1]); d = np.maximum(d, -casq(p, -.020)); d = cruza(d, -l[:, 1] + .0, .010); return une(d, elip(l, (0, .240, 0), (.028, .016, .028)), .008)
def aba(p):
    l = loc(p, BC, BR); r = np.sqrt((l[:, 0] / .92) ** 2 + ((l[:, 2] - .15) / 1.0) ** 2); y = l[:, 1] - .012 + .40 * l[:, 0] ** 2 + .06 * (l[:, 2] - .3); d = cruza(cruza(np.abs(y) - .013, r - .385, .016), -(elip(l, (0, 0, 0), (.312, .5, .336))), .008); return np.maximum(d, -(l[:, 2] - .02))
def faixa(p): l = loc(p, BC, BR); return cruza(np.maximum(casq(p, .008), -casq(p, -.018)), np.abs(l[:, 1] - .024) - .024, .008)

# ---------------------------------------------------------------- pesos
def influencias():
    I = {"quadril": [((-.12, .62, 0), (.12, .62, 0), .30, .05)], "barriga": [((0, .84, .03), (0, .92, .03), .36, .05)], "peito": [((-.12, 1.14, 0), (.12, 1.14, 0), .27, .05)], "pescoco": [((0, 1.38, 0), (0, 1.46, 0), .22, .045)], "cabeca": [((0, 1.70, 0), (0, 1.72, .5), .24, .045)]}
    for s, k in (("E", -1), ("D", 1)):
        m = lambda a: (a[0] * k, a[1], a[2]); L = lambda a, b, t: tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
        I["clav" + s] = [(m((.20, 1.27, -.01)), m((.29, 1.26, -.01)), .10, .035)]; I["braco" + s] = [(m(L(OMB, COT, .12)), m(L(OMB, COT, .85)), .095, .022)]; I["anteb" + s] = [(m(L(COT, PUN, .15)), m(L(COT, PUN, .9)), .078, .018)]; I["mao" + s] = [(m(L(PUN, (.780, .672, .078), .3)), m((.785, .665, .080)), .055, .012)]
        for n, l in (("ded", DED[:2]), ("ind", DED[2:3])): I[n + s] = [(m(a), m(b), .026, .007) for a, b, c, _, _ in l]; I[{"ded": "dedp", "ind": "indp"}[n] + s] = [(m(b), m(c), .024, .007) for a, b, c, _, _ in l]
        a, b, c = DED[3][:3]; I["pol" + s] = [(m(b), m(c), .028, .008)]
        I["coxa" + s] = [(m(L(QUA, JOE, .25)), m(L(QUA, JOE, .8)), .14, .035)]; I["canela" + s] = [(m(L(JOE, TOR, .2)), m(L(JOE, TOR, .75)), .115, .025)]; I["pe" + s] = [(m((.225, .07, -.03)), m((.230, .06, .08)), .08, .015)]; I["ponta" + s] = [(m((.165, .05, .185)), m((.300, .05, .180)), .045, .015)]
    return I
def rosto(V):
    x, y, z = V.T; q = espelha(V); l = []
    # mandíbula: tudo que fica abaixo do plano da boca
    n = v(0, -.99, -.03); s = (V - v(0, 1.582, .45)) @ n + 2.1 * np.minimum(q[:, 0], .17) ** 2; larg = .008 + .09 * lim((.36 - z) / .3); jaw = suave(-larg, larg, s) * suave(.05, .24, z) * suave(1.44, 1.52, y)
    jaw = jaw * (1 - .72 * suave(.075, .165, q[:, 0]) * suave(.26, .40, z)); l.append(("mandibula", jaw))
    for s, k in (("E", -1), ("D", 1)):
        lado = suave(-.02, .03, x * k)
        c = v(.158 * k, 1.615, .48); l.append(("canto" + s, .9 * np.exp(-comp((V - c) * v(1, 1.15, .75)) ** 2 / .0050) * lado))
        l.append(("orelha" + s, suave(.265, .30, x * k + (y - 1.93) * .35) * suave(1.90, 1.95, y) * suave(.05, .0, z))); l.append(("sobr" + s, .9 * np.exp(-comp((V - v(.175 * k, 1.985, .205)) * v(.55, 1.3, .8)) ** 2 / .0016) * lado))
    l.append(("nariz", np.exp(-comp((V - v(0, 1.755, .60)) * v(.75, 1.2, 1.)) ** 2 / .0045))); return l

def gera(cel=.0115):
    I = influencias(); P = Pacote(); so = lambda n, V: pesos(V, OSSOS, {n: [((0, 0, 0), (0, 0, 0), 9, 1.)]})
    tudo = lambda p: np.minimum(np.minimum(corpo(p), colete(p)), np.minimum(bone(p), aba(p)))
    # ---- corpo com pelo
    V, N, T = malha(corpo, (-.98, -.02, -.52), (.98, 2.16, .74), cel, 17000); q = espelha(V); x, y, z = V.T; ax = q[:, 0]
    W = pesos(V, OSSOS, I, rosto); ao = oclusao(tudo, V, N); L = linear
    base, claro, esc = L("#935a33"), L("#d9a368"), L("#4a2a1a"); foc = L("#6b3d25"); C = np.broadcast_to(base, V.shape).copy()
    C = mistura(C, L("#7d4524"), suave(.1, -.35, z) * .7)                                                       # dorso
    C = mistura(C, claro, suave(.20, .42, z) * suave(1.30, 1.05, y) * suave(.62, .72, y) * suave(.33, .12, ax))   # barriga
    C = mistura(C, claro, suave(1.53, 1.62, 3.17 - y - .02) * suave(.05, .3, z) * suave(1.40, 1.47, y) * .85)      # queixo
    C = mistura(C, foc, suave(.33, .56, z) * suave(1.60, 1.72, y) * .85); C = mistura(C, claro, np.exp(-comp((q - v(.17, 1.64, .30)) * v(1, 1.1, .8)) ** 2 / .012) * .55)
    C = mistura(C, L("#e6bd86"), np.exp(-comp(q - v(.215, 1.875, .20)) ** 2 / .016) * .55)
    C = mistura(C, L("#5c3018"), suave(.42, .20, y) * .55); C = mistura(C, L("#5c3018"), suave(.90, .74, y) * suave(.55, .66, ax) * .7)
    # comprimento do pelo e couro à mostra
    pel = np.full(len(V), .036); pel += .012 * suave(1.0, .8, y) * suave(.4, .2, ax); pel *= 1 - .62 * suave(.05, .42, z) * suave(1.45, 1.55, y); pel += .022 * np.exp(-comp((q - v(.27, 1.66, .02)) * v(1, .8, .8)) ** 2 / .012); pel += .016 * suave(.12, .0, np.abs(y - 1.45)) * suave(.1, -.2, z)
    nar = np.exp(-(comp((q - v(.02, 1.765, .625)) * v(.52, 1.25, .95)) / .060) ** 4); mao_ = suave(.742, .706, y + (ax - .745) * -.45) * suave(.62, .68, ax); pe_ = suave(.100, .072, y); yb = y - 2.1 * np.minimum(ax, .17) ** 2; labio = linha(q, [(0, 1.600, .63), (.05, 1.582, .62), (.11, 1.586, .575), (.158, 1.612, .49), (.186, 1.650, .40)], [0] * 5); boca = np.maximum(suave(.004, -.006, cranio(q) + .006) * suave(1.535, 1.555, yb) * suave(1.62, 1.603, yb) * suave(.12, .2, z), suave(.027, .015, labio))
    orelha = np.exp(-comp((q - v(.345, 1.997, -.07)) * v(1.3, .8, .8)) ** 2 / .0024); olho = suave(.112, .094, comp(q - v(*OLHO)))
    couro = np.maximum.reduce([nar, mao_, pe_, olho]); C = mistura(C, L("#2c1a14"), np.maximum(nar, olho)); C = mistura(C, L("#46291d"), np.maximum(mao_, pe_)); C = mistura(C, L("#c0785c"), orelha * .8); C = mistura(C, L("#5a1f1d"), boca)
    sobr = np.exp(-(comp((q - v(.172, 2.0, .222)) * v(.42, 1.35, .9)) / .036) ** 4); C = mistura(C, L("#3a2014"), sobr * .9); pel += .010 * sobr
    pel *= suave(.016, .060, labio) * .92 + .08; pel *= (1 - couro) * (1 - boca) * (1 - .8 * orelha); sob = colete(V); pel *= suave(.004, .040, sob); pel *= suave(.0, .035, np.minimum(bone(V), np.minimum(aba(V), faixa(V))))
    P.malha("corpo", [dict(V=V, N=N, T=T, cor=C, ao=ao, W=W, x=np.stack([pel / .07 * 255, np.maximum(couro, orelha * .3) * 255, boca * 255, np.zeros(len(V))], 1))])
    # ---- roupa: x = (tipo de superfície, 0, 0, 0): 1 tecido, 2 vivo, 3 metal, 4 papel plastificado, 5 boné, 6 fita, 7 caneta
    def peca(f, lo, hi, c, alvo, cor, tipo, W=None, osso=None, k=1.):
        V, N, T = malha(f, lo, hi, c, alvo); return dict(V=V, N=N, T=T, cor=L(cor), ao=oclusao(tudo, V, N, k), W=so(osso, V) if osso else pesos(V, OSSOS, I), x=(tipo, 0, 0, 0))
    cx = (-.56, .54, -.50), (.56, 1.46, .56)
    P.malha("roupa", [peca(colete, *cx, .0115, 7000, "#ee5a12", 1), peca(vivo, *cx, .0075, 5200, "#27303a", 2), peca(ziper, (-.06, .62, .2), (.06, 1.12, .56), .006, 900, "#cfd6da", 3), peca(bolsos, (-.36, .62, .1), (.36, 1.18, .56), .008, 3200, "#ee5a12", 1),
        peca(cordao, (-.32, .96, .1), (.32, 1.44, .56), .0065, 1500, "#1c7fe0", 6), peca(cracha, (-.09, .82, .48), (.09, 1.03, .53), .006, 260, "#f7f4ec", 4, osso="cracha"), peca(lambda p: np.minimum(caixa(p, (0, 1.018, .500), (.016, .014, .013), .005), toro(p, (0, 1.034, .497), .012, .004, giro(90))), (-.04, .99, .46), (.04, 1.06, .53), .004, 260, "#cfd6da", 3, osso="cracha"),
        peca(lambda p: caps(p, (-.235, 1.09, .345), (-.247, 1.20, .335), .011, .011), (-.28, 1.05, .30), (-.20, 1.23, .39), .005, 160, "#1c7fe0", 7), peca(lambda p: caps(p, (-.200, 1.09, .360), (-.206, 1.185, .352), .010, .010), (-.24, 1.05, .31), (-.17, 1.21, .40), .005, 160, "#e0252b", 7),
        peca(bone, (-.36, 1.86, -.44), (.36, 2.26, .36), .009, 3600, "#1c7fe0", 5, osso="cabeca"), peca(faixa, (-.36, 1.86, -.44), (.36, 2.10, .36), .007, 2200, "#ffc21f", 6, osso="cabeca"), peca(aba, (-.42, 1.86, -.05), (.42, 2.16, .56), .008, 1700, "#1766c4", 5, osso="cabeca")])
    # ---- olhos, pálpebras, dentes, língua, bigodes
    def esfera(c, r, nu=28, nv=20):
        a = np.linspace(0, np.pi, nv); b = np.linspace(0, 2 * np.pi, nu + 1); N = np.stack([np.outer(np.sin(a), np.cos(b)), np.outer(np.sin(a), np.sin(b)), np.outer(np.cos(a), np.ones_like(b))], -1).reshape(-1, 3).astype(F); T = []
        for i in range(nv - 1):
            for j in range(nu): k = i * (nu + 1) + j; T += [(k, k + nu + 1, k + 1), (k + 1, k + nu + 1, k + nu + 2)]
        return N * r + v(*c), N, np.array(T, np.uint32)
    olhos = []
    for s, k in (("E", -1), ("D", 1)):
        V, N, T = esfera((OLHO[0] * k, *OLHO[1:]), .0800); g = giro(0, OG * k); lx = (N @ g) * 127 + 128; olhos.append(dict(V=V, N=N, T=T, cor=L("#ffffff"), W=so("olho" + s, V), x=np.concatenate([lx, np.full((len(V), 1), 8)], 1)))
    P.malha("olhos", olhos)
    extra = []
    for s, k in (("E", -1), ("D", 1)):
        c = (OLHO[0] * k, *OLHO[1:]); g = giro(0, OG * k)
        for n, lado in (("pals", 1), ("pali", -1)):
            def f(p, c=c, g=g, lado=lado): l = loc(p, c, g); r = comp(l); return cruza(np.maximum(r - .0935, .0815 - r), -(l[:, 1] * lado * np.cos(.05) - l[:, 2] * .0) - .002, .006)
            V, N, T = malha(f, np.array(c) - .11, np.array(c) + .11, .0055, 900); yb = np.abs((V - v(*c))[:, 1]); cor = mistura(np.broadcast_to(L("#8a5230"), V.shape), L("#33190f"), suave(.022, .004, yb)); extra.append(dict(V=V, N=N, T=T, cor=cor, W=so(n + s, V), x=(9, 0, 0, 0)))
    dente = lambda p: caixa(espelha(p), (.0275, 1.576, .578), (.0245, .030, .010), .008, giro(-6)); V, N, T = malha(dente, (-.07, 1.52, .54), (.07, 1.62, .60), .0045, 420); extra.append(dict(V=V, N=N, T=T, cor=L("#fff3d6"), W=so("cabeca", V), x=(10, 0, 0, 0)))
    ling = lambda p: elip(p, (0, 1.566, .42), (.082, .016, .135)); V, N, T = malha(ling, (-.1, 1.53, .26), (.1, 1.60, .58), .008, 300); extra.append(dict(V=V, N=N, T=T, cor=L("#e0676e"), W=so("mandibula", V), x=(11, 0, 0, 0)))
    rnd = np.random.default_rng(4); Vb, Nb, Tb = [], [], []; b = 0                                                # bigodes: fios de três faces que afinam
    for k in (-1, 1):
        for i in range(8):
            o = v((.150 + .018 * (i % 2)) * k, 1.640 + .018 * (i // 2), .505 - .03 * (i % 4)); d = v(k * (.85 + rnd.random() * .3), -.18 + .15 * (i // 2) + rnd.random() * .08, -.15 + rnd.random() * .25); d /= comp(d[None])[0]; Lg = .20 + rnd.random() * .09; u = np.cross(d, v(0, 1, 0)); u /= np.linalg.norm(u); w = np.cross(d, u); n = 6
            for j in range(n + 1):
                t = j / n; ctr = o + d * Lg * t + v(0, -.065, -.02) * t * t; r = .0030 * (1 - t) ** .7 + .0004
                for a in range(3): m = u * np.cos(a * 2.094) + w * np.sin(a * 2.094); Vb.append(ctr + m * r); Nb.append(m)
            for j in range(n):
                for a in range(3): p0, p1 = b + j * 3 + a, b + j * 3 + (a + 1) % 3; Tb += [(p0, p1, p0 + 3), (p1, p1 + 3, p0 + 3)]
            b += (n + 1) * 3
    V = np.array(Vb, F); extra.append(dict(V=V, N=np.array(Nb, F), T=np.array(Tb, np.uint32), cor=L("#f1dfc4"), W=pesos(V, OSSOS, {"cabeca": [((0, 1.7, .3), (0, 1.7, .5), 1, 1)]}, [("canto" + s, suave(0, .05, V[:, 0] * k) * .5) for s, k in (("E", -1), ("D", 1))]), x=(12, 0, 0, 0)))
    P.malha("rosto", extra); return P
if __name__ == "__main__":
    P = gera(); P.salva(sys.argv[1] if len(sys.argv) > 1 else "../../apps/macro-mundi/mundo/corpo-capi.js", "CORPO_CAPI", "Corpo da Capi: malhas com pele, pesos e oclusão.", {"ossos": [[n, p, [round(c, 4) for c in o]] for n, (p, o) in OSSOS.items()], "olho": {"g": OG}, "bone": {"c": BC, "g": -9}})
