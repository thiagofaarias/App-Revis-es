"""Peças de corpo comuns aos guardiões e ao herói. Frente em +z, esquerda do corpo em +x. Cada peça é dada no espaço da própria junta."""
from sdf import *

PECAS = []                                          # (nome, junta, material, função, caixa, res, triângulos, espelha)
def peca(nome, junta, mat, f, lo, hi, res=90, tri=2500, par=False): PECAS.append((nome, junta, mat, f, lo, hi, res, tri, par))

# ---------- tronco ----------
def tronco(P, g=0.0):
    Q = esp(P); costela = el(P, (0, .09, -.005), (.225, .25, .165)); ombro = rc(P, (-.19, .215, -.015), (.19, .215, -.015), .095); cint = el(P, (0, -.14, 0), (.148, .17, .112)); d = una(.08, costela, ombro, cint)
    peito = np.maximum(el(Q, (.088, .130, .070), (.150, .120, .094)), np.abs(P[:, 2] - .07) - .078 - .18 * (P[:, 1] - .05)); d = su(d, peito, .030); d = su(d, np.maximum(rc(P, (0, .22, .120), (0, -.06, .125), .030, .016), -P[:, 2]), .035); dorso = el(Q, (.09, .12, -.10), (.12, .15, .07)); return su(d, dorso, .05) - g
def couraca_cortes(P):
    Q = esp(P); baixo = (-.105 + .30 * np.minimum(Q[:, 0], .2) ** 1.2 - .02 * np.cos(P[:, 2] * 8)) - P[:, 1]; cava = -(hyp((P[:, 1] - .205) / 1.15, (P[:, 2] + .012)) - .098); cava = np.where(Q[:, 0] > .1, cava, -1.); cava = np.maximum(-cava, .185 + .1 * np.abs(P[:, 1] - .205) - Q[:, 0]); gola = hyp(P[:, 0], P[:, 2] + .01 - .10 * (P[:, 1] - .30)) - .088; gola = np.maximum(gola, .24 - P[:, 1]); return baixo * .95, cava, gola
def couraca(P):
    d = tronco(P, .016); b, c, g = couraca_cortes(P); Q = esp(P); d = si(d, b, .008); d = ss(d, c, .008); return ss(d, g, .008)
def couraca_friso(P):
    d = tronco(P, .018); b, c, g = couraca_cortes(P); e = np.minimum(hyp(d, b) - .0115, hyp(d, c) - .0105); return np.minimum(e, hyp(d, g) - .013)
def gorjal(P): Q = P - v3(0, .285, -.008); r = hyp(Q[:, 0], Q[:, 2]); alvo = .088 + .25 * np.maximum(Q[:, 1], 0) ** 1.0 * .55; d = np.maximum(np.abs(r - alvo) - .009, np.abs(Q[:, 1] - .018) - .045 - .018 * (Q[:, 2] < 0) * np.clip(-Q[:, 2] * 12, 0, 1)); return d * .9
peca("couraca", "peito", "ouro", couraca, (-.34, -.17, -.24), (.34, .34, .25), 130, 7000)
peca("couraca_friso", "peito", "friso", couraca_friso, (-.34, -.17, -.24), (.34, .34, .25), 150, 4200)
peca("gorjal", "peito", "esmalte", gorjal, (-.14, .22, -.16), (.14, .37, .14), 80, 1500)

def ventre(P): return su(el(P, (0, .06, 0), (.140, .20, .110)), el(P, (0, -.05, 0), (.155, .10, .122)), .05)
peca("ventre", "cintura", "malha", ventre, (-.2, -.16, -.16), (.2, .26, .16), 60, 900)
def laminas(P):
    r = np.full(len(P), 1e9)
    for i in range(3):
        y = .115 - i * .052; d = ventre(P) - .012 - .004 * i; faixa = np.abs(P[:, 1] - y + .18 * np.abs(P[:, 0]) * (P[:, 2] > 0) * .6 - .03) - .0235; r = np.minimum(r, si(d - .010 * np.clip((y + .03 - P[:, 1]) / .05, 0, 1), faixa, .008))
    return r
peca("laminas", "cintura", "ouro", laminas, (-.22, -.06, -.18), (.22, .20, .18), 110, 3600)

# ---------- quadril ----------
def quadril(P): return una(.06, el(P, (0, 0, 0), (.162, .11, .125)), el(esp(P), (.085, -.06, 0), (.10, .10, .11)))
peca("quadril", "bacia", "malha", quadril, (-.22, -.19, -.16), (.22, .13, .16), 60, 900)
def cinto(P): d = el(P, (0, .03, 0), (.178, .40, .140)); return si(np.abs(d) - .014, np.abs(P[:, 1] - .035 + .12 * np.abs(P[:, 0])) - .030, .008)
def cinto_friso(P): d = el(P, (0, .03, 0), (.178, .40, .140)) - .013; h = P[:, 1] - .035 + .12 * np.abs(P[:, 0]); return np.minimum(hyp(d, h - .031), hyp(d, h + .031)) - .0075
def fivela(P): Q = P - v3(0, .028, .163); d = ext(poli(Q[:, 0], Q[:, 1], [(0, .068), (.058, .03), (.05, -.03), (0, -.075), (-.05, -.03), (-.058, .03)]), Q[:, 2], .016, .010); return su(d, el(Q, (0, 0, .008), (.036, .038, .020)), .008)
peca("cinto", "bacia", "esmalte", cinto, (-.24, -.06, -.19), (.24, .1, .19), 100, 1800)
peca("cinto_friso", "bacia", "friso", cinto_friso, (-.24, -.06, -.19), (.24, .1, .19), 120, 2400)
peca("fivela", "bacia", "ouro", fivela, (-.08, -.07, .12), (.08, .11, .21), 70, 1300)
def escarcela(P, g=0.0):                            # placa lateral da coxa, pendurada no cinto
    c = el(P, (-.055, -.02, 0), (.150, .60, .165)); borda = poli(P[:, 2], P[:, 1], [(-.10, .03), (.10, .03), (.125, -.13), (.06, -.235), (0, -.27), (-.06, -.235), (-.125, -.13)]); return np.abs(c - .006) - .009 - g, np.maximum(borda, .0 - P[:, 0])
def esc_placa(P): c, b = escarcela(P); s = np.abs(P[:, 1] + .09 + .5 * P[:, 2] ** 2 * 6) - .004; return np.maximum(si(c, b, .010), -np.maximum(s, -c - .006))
def esc_friso(P): c, b = escarcela(P); return np.maximum(hyp(np.maximum(c, 0) + np.minimum(c + .004, 0) * .3, b) - .0095, .0 - P[:, 0])
peca("escarcela", "escarcela", "ouro", esc_placa, (-.01, -.30, -.15), (.14, .06, .15), 110, 2400, True)
peca("escarcela_friso", "escarcela", "friso", esc_friso, (-.01, -.30, -.15), (.14, .06, .15), 120, 1800, True)
def tanga(P, e=0.0): c = np.abs(P[:, 2] - .012 * np.cos(P[:, 0] * 22) + .10 * (P[:, 0]) ** 2 * 8) - .006; b = poli(P[:, 0], P[:, 1], [(-.062, .02), (.062, .02), (.085, -.24), (.045, -.31), (0, -.345), (-.045, -.31), (-.085, -.24)]); return c, b
peca("tanga", "tanga", "tecido", lambda P: si(*tanga(P), .005) * .8, (-.1, -.36, -.06), (.1, .03, .05), 110, 1500)
peca("tanga_friso", "tanga", "friso", lambda P: np.minimum(hyp(tanga(P)[0], tanga(P)[1]) - .007, ext(np.abs(poli(P[:, 0], P[:, 1] + .235, [(0, .045), (.03, 0), (0, -.045), (-.03, 0)])) - .004, tanga(P)[0], .004, .002)), (-.1, -.36, -.06), (.1, .03, .05), 120, 2200)

# ---------- perna ----------
peca("coxa", "coxa", "malha", lambda P: una(.05, rc(P, (0, 0, 0), (0, -.42, 0), .100, .070), el(P, (.0, -.12, .02), (.10, .17, .10))), (-.13, -.52, -.13), (.13, .12, .14), 70, 900, True)
def coxote(P): d = una(.05, rc(P, (0, 0, 0), (0, -.42, 0), .100, .070), el(P, (0, -.12, .02), (.10, .17, .10))) - .016; return d, np.maximum(np.maximum(P[:, 1] + .13 - .25 * np.abs(P[:, 0]), -.375 - P[:, 1]), -.035 - P[:, 2])
peca("coxote", "coxa", "ouro", lambda P: si(*coxote(P), .008), (-.15, -.42, -.13), (.15, -.06, .17), 100, 2000, True)
peca("coxote_friso", "coxa", "friso", lambda P: hyp(*coxote(P)) - .0085, (-.15, -.42, -.13), (.15, -.06, .17), 110, 1700, True)
def canela(P): return una(.05, rc(P, (0, .0, 0), (0, -.43, -.01), .068, .052), el(P, (.004, -.14, -.035), (.068, .13, .065)))
def greva(P):
    d = canela(P) - .018; quina = P[:, 2] - .088 + .9 * np.abs(P[:, 0]) + .05 * np.abs(P[:, 1] + .2); d = su(d, np.maximum(np.maximum(quina, -P[:, 2]), np.maximum(P[:, 1] + .02, -.40 - P[:, 1])), .018); c = np.maximum(P[:, 1] + .045 - .5 * np.maximum(P[:, 2], 0), -.405 - P[:, 1]); return d, c
peca("canela", "canela", "malha", canela, (-.1, -.5, -.12), (.1, .08, .1), 60, 700, True)
peca("greva", "canela", "ouro", lambda P: np.maximum(si(*greva(P), .008), -np.maximum(np.abs(P[:, 1] + .30 - .6 * np.abs(P[:, 0])) - .004, -.006 - greva(P)[0])), (-.13, -.43, -.14), (.13, .02, .15), 120, 3000, True)
peca("greva_friso", "canela", "friso", lambda P: hyp(*greva(P)) - .0095, (-.13, -.44, -.14), (.13, .03, .15), 120, 1800, True)
def joelho(P): Q = P - v3(0, .005, .052); d = np.maximum(np.abs(el(Q, (0, 0, -.03), (.080, .088, .068))) - .010, -.018 - Q[:, 2]); leque = ext(poli(Q[:, 2], Q[:, 1], [(.02, .05), (-.05, .075), (-.085, .02), (-.075, -.035), (-.02, -.05)]), np.abs(P[:, 0] - .083) - .0, .007, .005); ponta = rc(Q, (0, .0, .03), (0, .055, .068), .024, .005); return una(.012, d, leque, ponta)
peca("joelho", "canela", "ouro", joelho, (-.11, -.10, -.07), (.11, .12, .15), 100, 2400, True)
peca("joelho_gema", "canela", "esmalte", lambda P: el(P, (0, -.028, .092), (.024, .028, .014)), (-.04, -.07, .07), (.04, .01, .12), 40, 300, True)
def bota(P):
    Q = P; sola = poli(Q[:, 0], Q[:, 2], [(-.050, -.075), (.050, -.075), (.062, .02), (.058, .12), (.022, .195), (0, .212), (-.022, .195), (-.058, .12), (-.062, .02)]); peito = .045 + .085 * np.exp(-((Q[:, 2] + .02) / .075) ** 2) - .11 * np.maximum(Q[:, 2] - .05, 0); d = np.maximum(sola - .0, np.maximum(Q[:, 1] + .105 - peito, -.105 - Q[:, 1])); d = su(d * .8, rc(P, (0, 0, -.012), (0, -.05, -.005), .060, .062), .03)
    for z in (.045, .090, .135): d = np.maximum(d, -(np.maximum(np.abs(Q[:, 2] - z - .25 * Q[:, 1]) - .0035, -d - .006)))
    return d
peca("bota", "pe", "ouro", bota, (-.08, -.12, -.10), (.08, .07, .23), 130, 3200, True)
peca("sola", "pe", "friso", lambda P: np.maximum(poli(P[:, 0], P[:, 2], [(-.050, -.075), (.050, -.075), (.062, .02), (.058, .12), (.022, .195), (0, .212), (-.022, .195), (-.058, .12), (-.062, .02)]) - .007, np.abs(P[:, 1] + .112) - .010) * .9, (-.08, -.13, -.10), (.08, -.095, .23), 90, 700, True)

# ---------- braço ----------
peca("braco", "braco", "malha", lambda P: una(.04, rc(P, (0, 0, 0), (0, -.30, 0), .070, .054), el(P, (0, -.13, .012), (.066, .11, .068))), (-.1, -.38, -.1), (.1, .09, .1), 60, 800, True)
def bracal(P): d = una(.04, rc(P, (0, 0, 0), (0, -.30, 0), .070, .054), el(P, (0, -.13, .012), (.066, .11, .068))) - .013; return d, np.maximum(P[:, 1] + .165, -.235 - P[:, 1])
peca("bracal", "braco", "ouro", lambda P: si(*bracal(P), .006), (-.11, -.26, -.11), (.11, -.14, .11), 70, 900, True)
peca("bracal_friso", "braco", "friso", lambda P: hyp(*bracal(P)) - .0085, (-.11, -.26, -.11), (.11, -.14, .11), 90, 1300, True)
def antebraco(P): return una(.04, rc(P, (0, 0, 0), (0, -.26, 0), .056, .042), el(P, (0, -.08, .004), (.062, .09, .060)))
def manopla(P): d = antebraco(P) - .014 - .030 * np.clip((P[:, 1] + .09) / .07, 0, 1) ** 2; aba = np.maximum(np.abs(P[:, 0] - .067 - .16 * (P[:, 1] + .16)) - .008, poli(P[:, 1], P[:, 2], [(-.25, .0), (-.22, .030), (-.10, .046), (.015, .030), (.055, 0), (.015, -.030), (-.10, -.046), (-.22, -.030)])); return su(d, aba, .010), np.maximum(P[:, 1] + .028 - 1.0 * np.maximum(P[:, 0], 0), -.262 - P[:, 1])
peca("antebraco", "antebraco", "malha", antebraco, (-.09, -.33, -.09), (.09, .07, .09), 60, 700, True)
peca("manopla", "antebraco", "ouro", lambda P: si(*manopla(P), .007), (-.12, -.28, -.12), (.14, .09, .12), 120, 3000, True)
peca("manopla_friso", "antebraco", "friso", lambda P: hyp(*manopla(P)) - .0085, (-.12, -.29, -.12), (.14, .09, .12), 120, 1700, True)
peca("cotovelo", "antebraco", "ouro", lambda P: np.maximum(el(P, (0, 0, -.022), (.060, .062, .052)), P[:, 2] - .012), (-.08, -.08, -.09), (.08, .08, .03), 50, 500, True)
def punho(P):
    d = bx(P, (0, -.062, .006), (.030, .045, .046), .020)
    for i in range(4): z = -.030 + i * .0235; d = su(d, una(.006, rc(P, (.018, -.085, z), (-.026, -.108, z), .0155), rc(P, (-.026, -.108, z), (-.040, -.066, z), .0150)), .007)
    return su(d, una(.008, rc(P, (-.012, -.035, .046), (-.036, -.072, .050), .0165, .015), rc(P, (-.036, -.072, .050), (-.042, -.092, .022), .015, .013)), .010)
peca("punho", "mao", "couro", punho, (-.08, -.14, -.07), (.07, .01, .08), 90, 1900, True)
def palma(P):
    d = bx(P, (0, -.060, .004), (.019, .045, .044), .016)
    for i, (z, l, ab) in enumerate([(-.034, .060, -7), (-.011, .078, -2), (.012, .082, 2), (.034, .072, 7)]):
        a = np.radians(ab); m = v3(-.008, -.10 - l * .5 * np.cos(a), z + np.sin(a) * l * .5); f = v3(-.026, -.10 - l * np.cos(a), z + np.sin(a) * l); d = su(d, una(.004, rc(P, (0, -.095, z), m, .0140, .0125), rc(P, m, f, .0125, .0100)), .008)
    return su(d, una(.006, rc(P, (-.002, -.030, .040), (-.014, -.062, .078), .0165, .0140), rc(P, (-.014, -.062, .078), (-.026, -.092, .092), .0140, .0110)), .012)
peca("palma", "mao", "couro", palma, (-.06, -.21, -.07), (.05, .01, .12), 110, 2200, True)
peca("dorso", "mao", "ouro", lambda P: np.maximum(np.abs(bx(P, (0, -.055, .004), (.030, .050, .050), .022) - .006) - .006, np.maximum(.012 - P[:, 0], np.abs(P[:, 1] + .050) - .046)), (0, -.11, -.07), (.06, .01, .08), 70, 800, True)

# ---------- ombreira: três lâminas que descem do ombro ----------
def ombro(P):
    r = np.full(len(P), 1e9); f = np.full(len(P), 1e9)
    for i, (a, s, t) in enumerate([(38, 1.0, 0), (10, .90, 1), (-16, .80, 2)]):
        Q = gira(P, 2, a - 30); c = np.abs(el(Q, (.012, -.008, 0), (.155 * s, .135 * s, .150 * s))) - .0085; b = np.maximum(.012 + .01 * i - Q[:, 1] + .9 * np.maximum(-Q[:, 0], 0), -.055 - Q[:, 0]); r = np.minimum(r, si(c, b, .007)); f = np.minimum(f, hyp(c * .6, b) - .0095)
    return r, f
peca("ombreira", "ombreira", "ouro", lambda P: ombro(P)[0], (-.13, -.17, -.18), (.21, .19, .18), 130, 4600, True)
peca("ombreira_friso", "ombreira", "friso", lambda P: ombro(P)[1], (-.13, -.18, -.18), (.21, .19, .18), 130, 3200, True)

# ---------- cabeça ----------
peca("pescoco", "cabeca", "malha", lambda P: rc(P, (0, -.10, -.008), (0, .08, .0), .058, .052), (-.08, -.17, -.08), (.08, .14, .08), 50, 400)
def casco(P, g=0.0):
    d = una(.045, el(P, (0, .172, -.016), (.112, .128, .138)), el(P, (0, .080, .018), (.082, .105, .100)), el(P, (0, .018, .058), (.046, .050, .046))); return d - g
def fenda(P):                                       # abertura do elmo: olhos puxados e um corte que desce até o queixo
    Q = esp(P); return np.maximum(ext(poli(Q[:, 0], P[:, 1], [(-.01, .158), (.030, .158), (.088, .186), (.092, .156), (.060, .126), (.022, .112), (.013, .060), (.016, -.03), (-.01, -.03)]), P[:, 2] - .12, .10, .003), -P[:, 2])
def casco_base(P): return .012 + .55 * np.maximum(P[:, 2] - .02, 0) * -1 - P[:, 1] - .005
def casco_corpo(P):
    d = casco(P, .016); Q = esp(P); quilha = np.maximum(el(P, (0, .172, -.016), (.016, .155, .170)), .14 - P[:, 1]); d = su(d, quilha, .018)
    face = ext(poli(P[:, 2], P[:, 1], [(.085, .118), (.105, .02), (.070, -.030), (.000, .010), (-.030, .085), (.020, .125)]), Q[:, 0] - .078 + .55 * np.maximum(P[:, 2] - .03, 0) - .10 * (P[:, 1] - .03), .010, .006); d = su(d, face, .010)
    d = np.maximum(d, casco_base(P)); return ss(d, fenda(P), .006)
def casco_friso(P):
    d = casco(P, .019); Q = esp(P); r = np.where(P[:, 2] > .02, hyp(d, fenda(P)) - .0070, 1.); r = np.minimum(r, hyp(d, casco_base(P)) - .0095); testa = np.abs(P[:, 1] - .205 - .35 * np.maximum(P[:, 2], 0) ** 1 * (Q[:, 0] < .2) + .9 * Q[:, 0] ** 1.0 * (P[:, 2] > 0) * .55); return np.minimum(r, np.where(P[:, 2] > -.02, hyp(d, testa) - .0060, 1.))
peca("casco", "cabeca", "ouro", casco_corpo, (-.15, -.06, -.18), (.15, .36, .18), 140, 5400)
peca("casco_friso", "cabeca", "friso", casco_friso, (-.16, -.07, -.19), (.16, .36, .19), 150, 3000)
peca("face", "cabeca", "sombra", lambda P: casco(P, -.006), (-.14, -.05, -.16), (.14, .34, .16), 60, 800)
def olhos(P): Q = gira(esp(P), 2, 17, (.044, .147, .1)); return el(Q, (.044, .147, .104), (.023, .0068, .016))
peca("olhos", "cabeca", "luz", olhos, (-.09, .12, .07), (.09, .18, .14), 90, 700)
