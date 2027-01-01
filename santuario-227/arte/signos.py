"""O que é só de cada casa: crista do elmo, ombreira própria e arma. Nome da peça: s_<casa>_<peça>."""
from sdf import *
from armadura import peca, casco, tronco, PECAS
from direta import tubo, folha, junta, esfera, SIMBOLO, traco, norm
def S(casa, n, junta, mat, f, lo, hi, res=100, tri=2000, par=False): peca(f"s_{casa}_{n}", junta, mat, f, lo, hi, res, tri, par)
def M(casa, n, junta, mat, malha, par=False): peca(f"s_{casa}_{n}", junta, mat, malha, 0, 0, 0, 0, par)   # malha direta
def hel(t, c, R, passo, lado=1): return None
def espiral(n, r0, r1, voltas, ini, abre):          # chifre enrolado ao lado da cabeça, no plano yz, abrindo em x
    u = np.linspace(0, 1, n); a = ini + voltas * 2 * np.pi * u; r = r0 + (r1 - r0) * u; return np.stack([.10 + abre * u ** 1.2, .17 + r * np.sin(a) - .02 * u, -.045 - r * np.cos(a)], 1)
def anelado(d, P, pts, passo=.03, alt=.004):         # anéis ao longo do chifre
    c = np.array(pts); k = cKDTree(c).query(P)[1]; s = np.concatenate([[0], np.cumsum(L(np.diff(c, axis=0)))])[k]; return d - alt * np.cos(s / passo * 2 * np.pi)
def densa(pts, n=120):
    from scipy.interpolate import CubicSpline; pts = np.array(pts, float); return CubicSpline(np.linspace(0, 1, len(pts)), pts)(np.linspace(0, 1, n))
def lam(P, a, b, larg, esp_, normal=0):              # lâmina chata de a até b; 'normal' é o eixo fino
    a, b = np.array(a, float), np.array(b, float); ba = b - a; h = np.linalg.norm(ba); e = ba / h; n = np.eye(3)[normal]; n = n - e * (n @ e); n /= np.linalg.norm(n); m = np.cross(e, n); q = P - a; t = (q @ e) / h; w = larg * np.clip(1.15 - t, 0, 1) ** .55 * np.clip(t * 6 + .45, 0, 1); d = np.maximum(np.abs(q @ m) - w, np.maximum(-t, t - 1) * h); return np.maximum(d, np.abs(q @ n) + (np.abs(q @ m) * esp_ / max(larg, 1e-3)) - esp_) * .75

# 1 Áries: chifres enrolados
_a = espiral(140, .088, .030, 1.25, 1.9, .085)
M("aries", "chifre", "cabeca", "friso", tubo(_a[::6], np.linspace(.040, .006, 12), 12, 110, (.024, .005)), True)
S("aries", "placa", "cabeca", "esmalte", lambda P: np.maximum(np.abs(casco(P) - .026) - .007, ext(poli(np.abs(P[:, 0]), P[:, 1], [(-.01, .345), (.030, .31), (.052, .235), (.020, .215), (-.01, .195)]), P[:, 2] - .08, .12, 0)), (-.08, .17, 0), (.08, .36, .2), 80, 800)
M("aries", "ombro", "ombreira", "friso", tubo([(.04, .10, 0), (.13, .18, 0), (.22, .16, .01), (.245, .07, .02), (.19, .02, .03), (.15, .06, .03)], [.040, .036, .028, .020, .012, .004], 12, 70, (.024, .005)), True)
# 2 Touro: chifres abertos e ombros de bloco
_t = [(.10, .20, -.01), (.20, .215, .0), (.275, .285, .02), (.285, .40, .05)]
M("touro", "chifre", "cabeca", "friso", tubo(_t, [.042, .038, .028, .002], 14, 34), True)
S("touro", "anel", "cabeca", "esmalte", lambda P: una(.01, cil(gira(P, 2, -8, (.12, .2, 0)), (.135, .203, -.008), .050, .016, 0, .006), ext(poli(np.abs(P[:, 0]), P[:, 1], [(-.01, .33), (.035, .29), (.028, .21), (-.01, .18)]), P[:, 2] - .140 + .9 * np.maximum(P[:, 1] - .2, 0), .010, .004)), (-.06, .13, -.08), (.19, .36, .18), 90, 1300, True)
S("touro", "ombro", "ombreira", "ouro", lambda P: una(.012, bx(gira(P, 2, -18), (.085, .125, 0), (.085, .035, .115), .020), *[rc(P, (.10 + .03 * np.cos(a), .13, .085 * np.sin(a)), (.16 + .06 * np.cos(a), .215, .12 * np.sin(a)), .020, .004) for a in (-1.2, 0, 1.2)]), (-.04, .03, -.16), (.28, .26, .16), 100, 1800, True)
# 3 Gêmeos: duas máscaras laterais e dupla crista
def mascara(P):
    Q = P - v3(.128, .135, -.010); d = np.maximum(el(Q, (-.02, 0, 0), (.046, .088, .066)), -Q[:, 0] - .012); olho = el(np.stack([Q[:, 0], Q[:, 1] - .018, np.abs(Q[:, 2]) - .026], 1), (.02, 0, 0), (.03, .008, .015)); boca = el(Q, (.022, -.040, 0), (.02, .005, .022)); nariz = rc(Q, (.022, .022, 0), (.033, -.016, 0), .005, .009); return ss(ss(su(d, nariz, .008), olho, .003), boca, .003)
S("gemeos", "mascara", "cabeca", "friso", mascara, (.08, .02, -.10), (.19, .25, .08), 110, 2400, True)
M("gemeos", "crista", "cabeca", "friso", junta(*[folha((.045, .255 - .05 * i, .02 - .07 * i), (.120, .46 - .09 * i, -.09 - .11 * i), .030, .008, 0, 9, -.02) for i in range(3)]), True)
M("gemeos", "ombro", "ombreira", "friso", junta(folha((.04, .09, .05), (.30, .27, .10), .045, .012, 1), folha((.04, .09, -.05), (.30, .27, -.10), .045, .012, 1)), True)
# 4 Câncer: pinças e patas
def pinca(P, o, s=1.0):
    Q = (P - np.array(o)) / s; c = fio(Q, [(0, 0, 0), (.045, .06, 0), (.05, .14, .0), (.01, .20, 0)], [.022, .030, .022, .003]); d = fio(Q, [(0, 0, 0), (-.035, .07, 0), (-.03, .13, 0), (.0, .175, 0)], [.022, .018, .013, .003]); return np.minimum(c, d) * s
S("cancer", "pinca", "cabeca", "friso", lambda P: pinca(gira(P, 2, -24, (.07, .26, 0)), (.07, .255, -.01), 1.05), (-.02, .20, -.06), (.24, .50, .05), 110, 1900, True)
M("cancer", "patas", "cabeca", "friso", junta(*[tubo([(.095, .20 - .04 * i, -.02 - .025 * i), (.185, .235 - .05 * i, -.03 - .035 * i), (.225 - .01 * i, .14 - .055 * i, .0 - .035 * i)], [.015, .012, .001], 8, 16) for i in range(3)]), True)
M("cancer", "ombro", "ombreira", "friso", junta(*[tubo([(.05, .09, z), (.19, .18 - abs(z) * .3, z * 1.3), (.28, .04 - abs(z) * .2, z * 1.6)], [.028, .022, .001], 9, 18) for z in (-.08, 0, .08)]), True)
# 5 Leão: juba de lâminas
def juba():
    r = []
    for i in range(8):
        a = np.radians(6 + i * 22); k = 1.0 - .025 * i; r.append(folha((np.sin(a) * .100, .165 + np.cos(a) * .110, -.01), (np.sin(a) * .250 * k, .155 + np.cos(a) * .300 * k, -.12), .040, .011, 2, 8, -.03))
        a += np.radians(11); r.append(folha((np.sin(a) * .09, .165 + np.cos(a) * .10, -.05), (np.sin(a) * .215 * k, .160 + np.cos(a) * .255 * k, -.215), .038, .010, 2, 8, -.03))
    return junta(*r)
M("leao", "juba", "cabeca", "friso", juba(), True)
S("leao", "testa", "cabeca", "esmalte", lambda P: np.maximum(np.abs(casco(P) - .024) - .008, ext(poli(np.abs(P[:, 0]), P[:, 1], [(-.01, .33), (.022, .30), (.062, .27), (.040, .225), (-.01, .185)]), P[:, 2] - .08, .12, 0)), (-.08, .16, 0), (.08, .35, .2), 80, 900)
M("leao", "ombro", "ombreira", "friso", junta(*[folha((.03, .08, z), (.27 - abs(z) * .3, .23 - abs(z) * .5, z * 2.0), .040, .013, 1) for z in (-.10, -.035, .035, .10)]), True)
# 6 Virgem: asas pequenas, halo e espiga
def asa(o, n, comp, larg, sobe, tras):
    r = []
    for i in range(n): t = i / (n - 1); b = np.array(o) + v3(.008 * i, .030 * (1 - 2 * t) * n / 6, -.012 * i); c = b + v3(.35 + .1 * (1 - t), sobe * (1 - t * 1.15), -tras * (1 - .25 * t)) * comp * (1 - .42 * t); r.append(folha(b, c, larg, .007, 0, 9, -.015))
    return junta(*r)
M("virgem", "asa", "cabeca", "friso", asa((.092, .17, -.01), 7, .30, .024, 1.05, .55), True)
M("virgem", "halo", "cabeca", "luz", junta(tubo([(np.cos(a) * .215, .20 + np.sin(a) * .215, -.14) for a in np.linspace(0, 2 * np.pi, 25)], [.0055, .0055], 6, 72), *[folha((np.cos(a) * .222, .20 + np.sin(a) * .222, -.14), (np.cos(a) * .27, .20 + np.sin(a) * .27, -.14), .007, .004, 2, 4) for a in np.linspace(0, 2 * np.pi, 17)[:-1]]))
M("virgem", "ombro", "ombreira", "friso", asa((.04, .10, -.01), 6, .30, .032, .55, .35), True)
# 7 Libra: travessão com dois pratos no alto do elmo
S("libra", "travessao", "cabeca", "friso", lambda P: una(.008, rc(P, (0, .28, .02), (0, .435, -.01), .014, .008), fio(P, [(-.01, .415, -.005), (.10, .435, -.005), (.205, .395, -.005)], [.013, .010, .007]), rc(P, (0, .435, -.01), (0, .475, -.01), .017, .003)), (-.03, .26, -.05), (.24, .49, .05), 100, 1100, True)
S("libra", "prato", "cabeca", "friso", lambda P: np.minimum(np.maximum(np.abs(el(P, (.205, .30, -.005), (.062, .038, .062)) ) - .005, P[:, 1] - .302), una(0, *[rc(P, (.205, .395, -.005), (.205 + .055 * np.cos(a), .302, -.005 + .055 * np.sin(a)), .0028) for a in (.5, 2.6, 4.7)])), (.12, .24, -.08), (.28, .42, .07), 110, 1700, True)
S("libra", "ombro", "ombreira", "ouro", lambda P: np.maximum(np.abs(el(P, (.10, .07, 0), (.155, .13, .165))) - .010, np.maximum(.10 - P[:, 1] + .2 * P[:, 0], -(hyp(P[:, 0] - .12, P[:, 2]) - .030))), (-.08, .05, -.19), (.28, .23, .19), 100, 1600, True)
# 8 Escorpião: cauda que arqueia por cima do elmo
_e = densa([(0, .20, -.15), (0, .30, -.235), (0, .44, -.225), (0, .525, -.12), (0, .505, .0), (0, .43, .055)], 9)
M("escorpiao", "cauda", "cabeca", "friso", junta(*[esfera(p, (.036 - .0022 * i, .038 - .002 * i, .038 - .002 * i), 10) for i, p in enumerate(_e)], tubo([(0, .44, .050), (0, .395, .095), (0, .325, .110)], [.024, .018, .001], 10, 12)))
S("escorpiao", "garra", "cabeca", "ouro", lambda P: pinca(gira(P, 2, -62, (.10, .17, -.03)), (.10, .17, -.03), .72), (.06, .12, -.07), (.30, .33, .01), 90, 1100, True)
M("escorpiao", "ombro", "ombreira", "friso", junta(*[esfera((.05 + .048 * i, .118 + .034 * np.sin(i * .8), 0), (.036 - .003 * i, .042 - .005 * i, .078 - .011 * i), 9) for i in range(5)], tubo([(.24, .11, 0), (.285, .085, 0), (.30, .01, 0)], [.018, .014, .001], 8, 10)), True)
# 9 Sagitário: asas nas costas e tiara em arco
M("sagitario", "arco", "cabeca", "friso", junta(tubo([(-.01, .300, .108), (.08, .325, .085), (.15, .30, .0), (.20, .40, -.07)], [.014, .013, .011, .002], 9, 26), folha((0, .19, .145), (0, .47, .07), .030, .010, 0)), True)
def asona():
    r = []
    for cam, (n, esc, lg, dz) in enumerate(((10, 1.0, .068, 0), (8, .62, .062, .022), (6, .36, .056, .042))):
        for i in range(n):
            t = i / (n - 1); b = v3(.07 + .20 * t ** .8, .10 + .26 * np.sin(t * 1.7), -.175 - .05 * t + dz); ang = np.radians(-66 + 134 * t); k = (.60 + .55 * t) * esc; r.append(folha(b, b + v3(np.cos(ang) * k * .62, np.sin(ang) * k * .80, -.20 * esc - .04 * t), lg, .010, 2, 10, -.05 * esc, ([0, .15, .6, .88, 1], [.35, .75, 1, .8, 0])))
    return junta(*r, tubo([(.02, .05, -.15), (.09, .22, -.160), (.19, .35, -.18), (.285, .385, -.21)], [.034, .038, .034, .010], 12, 30), *[esfera((.05 + .065 * i, .13 + .10 * i - .016 * i * i, -.145 - .012 * i), (.020, .020, .016), 8) for i in range(4)])
M("sagitario", "asa", "peito", "friso", asona(), True)
M("sagitario", "ombro", "ombreira", "friso", asa((.04, .11, .0), 5, .28, .036, .35, .15), True)
# 10 Capricórnio: chifres longos para trás
_k = densa([(.055, .26, .02), (.085, .37, -.04), (.115, .44, -.16), (.145, .42, -.29), (.165, .33, -.37)], 120)
M("capricornio", "chifre", "cabeca", "friso", tubo(_k[::10], np.linspace(.036, .002, 12), 12, 120, (.026, .005)), True)
S("capricornio", "testa", "cabeca", "esmalte", lambda P: np.maximum(np.abs(casco(P) - .025) - .008, ext(poli(np.abs(P[:, 0]), P[:, 1], [(-.01, .34), (.030, .315), (.016, .24), (-.01, .175)]), P[:, 2] - .08, .12, 0)), (-.06, .15, 0), (.06, .36, .2), 80, 800)
M("capricornio", "ombro", "ombreira", "friso", junta(folha((.03, .08, .0), (.20, .36, -.05), .060, .016, 2, 9, -.02), folha((.07, .07, .0), (.30, .24, -.03), .050, .014, 2, 9, -.02)), True)
# 11 Aquário: ânfora no alto e ondas laterais
def anfora(P, o, s=1.0):
    Q = (P - np.array(o)) / s; r = hyp(Q[:, 0], Q[:, 2]); y = Q[:, 1]; perfil = np.interp(y, [-.10, -.09, -.06, 0, .04, .06, .085, .10], [.030, .034, .026, .066, .060, .034, .030, .046]); d = np.maximum((r - perfil) * .7, np.abs(y) - .10); d = ss(d, cil(Q, (0, .10, 0), .024, .05)); al = np.abs(hyp(hyp(np.abs(Q[:, 0]) - .050, (y - .042) * .8) - .030, Q[:, 2])) - .0065; return np.minimum(d, np.maximum(al, .050 - np.abs(Q[:, 0]))) * s
S("aquario", "anfora", "cabeca", "friso", lambda P: anfora(gira(P, 2, 0), (0, .395, -.005), .95), (-.11, .28, -.09), (.11, .51, .09), 120, 2200)
M("aquario", "onda", "cabeca", "friso", junta(*[tubo([(.03 + .01 * i, .30 - .03 * i, -.02 - .03 * i), (.12, .29 - .05 * i, -.04 - .04 * i), (.17 + .01 * i, .17 - .05 * i, -.06 - .04 * i), (.235, .22 - .06 * i, -.11 - .05 * i)], [.014, .022, .016, .001], 10, 26) for i in range(3)]), True)
M("aquario", "ombro", "ombreira", "friso", junta(*[tubo([(.02, .11, z), (.13, .185, z * 1.2), (.22, .10, z * 1.35), (.29, .17, z * 1.5)], [.018, .030, .022, .001], 10, 24) for z in (-.08, 0, .08)]), True)
# 12 Peixes: barbatanas em leque
def leque(o, n, a0, a1, c0, c1, larg, tras=0., eixo=2):
    r = []
    for i in range(n): t = i / (n - 1); a = np.radians(a0 + (a1 - a0) * t); k = c0 + (c1 - c0) * np.sin(np.pi * t); r.append(folha(o, np.array(o) + v3(np.cos(a) * k, np.sin(a) * k, -tras), larg, .008, eixo, 8, -.02))
    return junta(*r)
M("peixes", "barbatana", "cabeca", "friso", junta(leque((.080, .15, -.02), 7, 80, -40, .19, .26, .030, .08), leque((.080, .15, -.05), 6, 66, -28, .15, .20, .028, .12)), True)
S("peixes", "crista", "cabeca", "esmalte", lambda P: np.maximum(np.abs(P[:, 0]) - .006 - .004 * np.cos(np.arctan2(P[:, 1] - .17, P[:, 2] + .016) * 26), np.maximum(np.maximum(.10 - hyp(P[:, 1] - .17, P[:, 2] + .016), hyp(P[:, 1] - .17, P[:, 2] + .016) - .235 - .012 * np.cos(np.arctan2(P[:, 1] - .17, P[:, 2] + .016) * 26)), .02 - P[:, 1] + .2 * P[:, 2])) * .8, (-.03, .06, -.28), (.03, .44, .24), 140, 1700)
M("peixes", "ombro", "ombreira", "friso", junta(leque((.02, .08, .0), 6, 66, -24, .20, .27, .036, .0), leque((.02, .08, .03), 5, 54, -12, .15, .20, .034, -.02)), True)
# ---------- armas: nascem na mão (origem no punho), cabo ao longo de y ----------
cabo = lambda P, a, b, r=.016: rc(P, (0, a, 0), (0, b, 0), r)
def fita(d, P, passo=.05, alt=.0025): return d - alt * np.cos((P[:, 1] + np.arctan2(P[:, 2], P[:, 0]) * passo / 6.283) / passo * 6.283)
def A(casa, n, mat, f, lo, hi, res=140, tri=2200): S(casa, "a" + n, "arma", mat, f, lo, hi, res, tri)
A("aries", "cabo", "couro", lambda P: fita(cabo(P, -.45, .60), P), (-.04, -.5, -.04), (.04, .65, .04), 120, 700)
A("aries", "cabeca", "ouro", lambda P: una(.012, bx(P, (0, .68, 0), (.075, .075, .15), .018), cil(P, (0, .68, .16), .090, .026, 2, .010), cil(P, (0, .68, -.16), .090, .026, 2, .010), rc(P, (0, .74, 0), (0, .86, 0), .022, .003)), (-.11, .55, -.21), (.11, .89, .21), 120, 1900)
A("aries", "selo", "luz", lambda P: np.minimum(toro(P, (0, .68, .188), .050, .006, 2), toro(P, (0, .68, -.188), .050, .006, 2)), (-.07, .61, -.2), (.07, .75, .2), 90, 700)
A("touro", "cabo", "couro", lambda P: fita(cabo(P, -.62, .68), P), (-.04, -.68, -.04), (.04, .72, .04), 140, 700)
def machado(P): Q = P - v3(0, .58, 0); z = np.abs(Q[:, 2]); d = np.maximum(hyp(z - .03, Q[:, 1]) - .25, .215 - hyp(z + .12, (np.abs(Q[:, 1]) - .245))); d = np.maximum(d, .0 - z); return np.maximum(d * .8, np.abs(Q[:, 0]) - .022 + .07 * np.maximum(hyp(z, Q[:, 1]) - .06, 0))
A("touro", "lamina", "friso", machado, (-.05, .28, -.31), (.05, .88, .31), 150, 1900)
A("touro", "nucleo", "ouro", lambda P: una(.01, el(P, (0, .58, 0), (.040, .085, .060)), rc(P, (0, .66, 0), (0, .84, 0), .020, .003), cil(P, (0, -.62, 0), .028, .03, 1, .008)), (-.06, -.67, -.08), (.06, .87, .08), 130, 1100)
def lamina(P, y0, y1, w, e=.012): t = (P[:, 1] - y0) / (y1 - y0); larg = w * np.clip((1.0 - t) * 5, 0, 1) ** .7 * (1 - .18 * t); return np.maximum(np.maximum(np.abs(P[:, 2]) - larg, np.abs(P[:, 0]) + np.abs(P[:, 2]) * e / w - e), np.maximum(y0 - P[:, 1], P[:, 1] - y1)) * .8
PONTA = ([0, .04, .72, .9, 1], [.7, 1, .82, .6, 0])
def guarda(P, y, a, r=.016): return una(.008, rc(P, (0, y, -a), (0, y - .02, 0), r * .7, r * 1.3), rc(P, (0, y, a), (0, y - .02, 0), r * .7, r * 1.3))
M("gemeos", "alamina", "arma", "friso", junta(folha((0, .10, 0), (0, .92, 0), .044, .013, 0, 14, 0, PONTA), folha((0, -.10, 0), (0, -.92, 0), .044, .013, 0, 14, 0, PONTA)))
A("gemeos", "punho", "ouro", lambda P: una(.008, cabo(P, -.10, .10, .018), guarda(P, .11, .10), guarda(P * [1, -1, 1], .11, .10), el(P, (0, .11, 0), (.026, .03, .035)), el(P, (0, -.11, 0), (.026, .03, .035))), (-.05, -.16, -.13), (.05, .16, .13), 100, 1500)
A("cancer", "cabo", "couro", lambda P: fita(cabo(P, -.55, .55), P), (-.04, -.6, -.04), (.04, .6, .04), 130, 700)
A("cancer", "pinca", "friso", lambda P: np.minimum(fio(P, [(0, .52, 0), (0, .66, .10), (0, .86, .11), (0, 1.0, .0)], [.030, .038, .028, .003]), fio(P, [(0, .52, 0), (0, .68, -.085), (0, .82, -.075), (0, .93, -.005)], [.030, .028, .020, .003])), (-.05, .46, -.14), (.05, 1.03, .17), 140, 1900)
M("leao", "alamina", "arma", "friso", folha((0, .13, 0), (0, 1.10, 0), .066, .017, 0, 16, 0, PONTA))
A("leao", "punho", "ouro", lambda P: una(.008, cabo(P, -.16, .12, .018), el(P, (0, -.18, 0), (.03, .032, .032)), *[lam(P, (0, .10, s * .02), (0, .10 + .06 * k, s * (.17 - .035 * k)), .020, .010, 0) for s in (-1, 1) for k in range(3)], el(P, (0, .12, 0), (.030, .045, .050))), (-.05, -.23, -.2), (.05, .29, .2), 130, 2100)
A("virgem", "haste", "ouro", lambda P: fita(cabo(P, -1.0, .85, .013), P, .09), (-.03, -1.03, -.03), (.03, .9, .03), 190, 1100)
A("virgem", "espiga", "friso", lambda P: una(.003, rc(P, (0, .84, 0), (0, 1.18, 0), .012, .004), *[el(gira(P, 0, s * 24, (0, .88 + .045 * i, 0)), (0, .91 + .045 * i, s * .030 * (1 - i * .08)), (.014, .034, .016)) for i in range(6) for s in (-1, 1)], *[el(gira(P, 2, s * 24, (0, .90 + .045 * i, 0)), (s * .028 * (1 - i * .08), .93 + .045 * i, 0), (.016, .032, .014)) for i in range(5) for s in (-1, 1)]), (-.08, .8, -.08), (.08, 1.22, .08), 130, 2500)
M("libra", "alamina", "arma", "friso", folha((0, .10, 0), (0, .98, 0), .040, .013, 0, 14, 0, PONTA))
A("libra", "punho", "ouro", lambda P: una(.007, cabo(P, -.13, .10, .016), el(P, (0, -.15, 0), (.026, .028, .028)), rc(P, (0, .105, -.17), (0, .105, .17), .011), *[np.maximum(np.abs(el(P, (0, .035, s * .17), (.045, .030, .045))) - .005, P[:, 1] - .038) for s in (-1, 1)], *[rc(P, (0, .105, s * .17), (c * .04, .038, s * .17 + e * .04), .003) for s in (-1, 1) for c, e in ((1, 0), (-1, 0), (0, 1), (0, -1))]), (-.06, -.2, -.23), (.06, .14, .23), 150, 2300)
A("escorpiao", "haste", "couro", lambda P: fita(cabo(P, -.85, .62, .015), P, .07), (-.04, -.9, -.04), (.04, .66, .04), 170, 900)
A("escorpiao", "ferrao", "friso", lambda P: una(.006, *[el(P, (0, .62 + .07 * i, .05 * np.sin(i * .75)), (.034 - .002 * i, .042 - .002 * i, .038 - .002 * i)) for i in range(5)], fio(P, [(0, .95, .01), (0, 1.07, -.03), (0, 1.14, .06), (0, 1.06, .17)], [.030, .028, .018, .002])), (-.06, .55, -.1), (.06, 1.2, .2), 150, 2200)
def arco(P):
    c = [(0, .78, -.12), (0, .66, .06), (0, .40, .11), (0, .14, .03), (0, 0, 0), (0, -.14, .03), (0, -.40, .11), (0, -.66, .06), (0, -.78, -.12)]; d = fio(P, c, [.006, .014, .020, .022, .020, .022, .020, .014, .006]); return d
A("sagitario", "arco", "ouro", arco, (-.04, -.82, -.16), (.04, .82, .22), 190, 2700)
M("sagitario", "apenas", "arma", "friso", junta(*[folha((0, s * (.20 + .12 * i), .07 + .015 * i), (0, s * (.42 + .15 * i), .20 - .01 * i), .030, .009, 0) for s in (-1, 1) for i in range(3)]))
M("sagitario", "acorda", "arma", "luz", junta(tubo([(0, .775, -.12), (0, .02, -.30), (0, -.775, -.12)][:1] + [(0, .02, -.30)], [.0045, .0045], 6, 4), tubo([(0, .02, -.30), (0, -.775, -.12)], [.0045, .0045], 6, 4), tubo([(0, .02, -.30), (0, .02, .46)], [.006, .006], 8, 4)))
M("sagitario", "aponta", "arma", "friso", junta(folha((0, .02, .42), (0, .02, .62), .034, .012, 0), folha((0, .02, -.14), (0, .08, -.34), .026, .005, 0), folha((0, .02, -.14), (0, -.04, -.34), .026, .005, 0)))
A("capricornio", "punho", "ouro", lambda P: una(.007, cabo(P, -.20, .10, .016), el(P, (0, -.215, 0), (.024, .03, .026)), fio(P, [(0, .09, 0), (0, .13, .08), (0, .09, .15)], [.018, .014, .004]), fio(P, [(0, .09, 0), (0, .06, -.07), (0, .11, -.13)], [.018, .014, .004])), (-.04, -.26, -.16), (.04, .17, .18), 120, 1300)
A("aquario", "anfora", "ouro", lambda P: anfora(P, (0, .10, .10), 1.75), (-.2, -.1, -.06), (.2, .3, .27), 140, 2700)
A("aquario", "agua", "luz", lambda P: el(P, (0, .262, .10), (.050, .010, .050)), (-.06, .24, .04), (.06, .28, .16), 50, 300)
A("peixes", "haste", "couro", lambda P: fita(cabo(P, -.90, .66, .015), P, .07), (-.04, -.95, -.04), (.04, .7, .04), 170, 900)
A("peixes", "tridente", "friso", lambda P: una(.006, fio(P, [(0, .78, -.15), (0, .69, -.10), (0, .66, 0), (0, .69, .10), (0, .78, .15)], [.014, .020, .026, .020, .014]), rc(P, (0, .62, 0), (0, .78, 0), .020)), (-.04, .58, -.2), (.04, 1.18, .2), 150, 2200)
# herói: penacho e espada curta
S("heroi", "penacho", "cabeca", "tecido", lambda P: (lambda a, r: np.maximum(np.abs(P[:, 0]) - .016 - .006 * np.cos(a * 34), np.maximum(np.maximum(.135 - r, r - .225 - .012 * np.sin(a * 17)), np.maximum(.62 - a, a - 3.0))) * .7)(np.arctan2(P[:, 1] - .172, P[:, 2] + .016), hyp(P[:, 1] - .172, P[:, 2] + .016)), (-.04, .05, -.28), (.04, .43, .24), 150, 2200)
S("heroi", "base", "cabeca", "friso", lambda P: (lambda a, r: np.maximum(np.abs(P[:, 0]) - .019, np.maximum(np.abs(r - .150) - .012, np.maximum(.55 - a, a - 3.0))))(np.arctan2(P[:, 1] - .172, P[:, 2] + .016), hyp(P[:, 1] - .172, P[:, 2] + .016)), (-.03, .05, -.2), (.03, .36, .18), 110, 800)
M("heroi", "alamina", "arma", "friso", folha((0, .09, 0), (0, .86, 0), .040, .013, 0, 14, 0, PONTA))
S("heroi", "apunho", "arma", "ouro", lambda P: una(.007, cabo(P, -.12, .09, .016), el(P, (0, -.14, 0), (.026, .028, .028)), guarda(P, .10, .11)), (-.05, -.18, -.14), (.05, .14, .14), 100, 1200)
M("peixes", "apontas", "arma", "friso", junta(*[folha((0, .70, z), (0, 1.04 + (z == 0) * .14, z * 1.05), .030, .013, 0, 10) for z in (-.15, 0, .15)]))
# punho da espada do leão em leque
# ---------- símbolo em relevo no peito, colado na couraça ----------
def no_peito(casa, esc=.072, y0=.135):
    r = []
    for t in SIMBOLO[casa]:
        p = traco(t, max(10, len(t) * 2)) * esc; x, y = p[:, 0], p[:, 1] + y0; z = np.full(len(p), .30)
        for _ in range(40): z = z - np.clip(tronco(np.stack([x, y, z], 1), .018), -.05, .05) * .9      # desce até encostar na placa
        r.append(tubo(np.stack([x, y, z], 1), [.0068, .0068], 7, len(p)))
    return junta(*r)
for _c in SIMBOLO: M(_c, "selo", "peito", "luz", no_peito(_c))
