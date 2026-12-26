"""Peças que não pertencem a uma ilha: Capi, barco, bichos, nuvens, baús e o recife do mergulho."""
from pecas import *
from pecas import _blob
from mascote import capi
from icones import barco as _barco

PASSO, NIVEIS = 3.6, 8                     # o jogo usa os mesmos números (ver mergulho em cenas.js)
raio = lambda k: 4.5 - .27 * k


def barco():
    _barco()


def mergulhador():
    capi("mergulho")


def peixe(nome, c1, c2, x=0):
    with novos() as n:
        bola(0, 0, 0, .3, c1, esc=(1.35, .5, .85)); cil(.08, 0, 0, .262, .1, c2, rot=(0, 90, 0), centro=True, bev=0).scale = (1, .52, 1)
        with novos() as r: placa([(0, 0), (-.34, .26), (-.26, 0), (-.34, -.26)], -.34, 0, 0, .05, c2)
        vivo("rabo" + nome, r.objs, (-.34, 0, 0))
        placa([(-.12, 0), (.16, 0), (-.1, .2)], 0, 0, .2, .04, c2)
        for s in (-1, 1): bola(.25, .1 * s, .07, .055, "#ffffff"); bola(.275, .125 * s, .075, .03, "#10303a")
    vivo(nome, n.poe(x, 0, 0))


def fauna():
    peixe("peixe0", "#ff922b", "#ffffff"); peixe("peixe1", "#ffd43b", "#1c7ed6", 2); peixe("peixe2", "#e64980", "#ffd6e4", 4)
    with novos() as t:                    # tartaruga
        bola(0, 0, 0, .6, "#2b8a3e", esc=(1.1, .95, .5)); bola(0, 0, -.06, .6, "#ffe8a3", esc=(1.08, .93, .32)); bola(.82, 0, .02, .22, "#8ce99a", esc=(1.2, .9, .9))
        for s in (-1, 1): bola(.93, .13 * s, .09, .05, "#10303a")
        for i, s in enumerate((-1, 1)):
            vivo("nad%d" % i, [placa([(0, 0), (.3, .06), (-.1, .8), (-.3, .7)], .3, .42 * s, -.05, .07, "#69db7c", rot=(0 if s > 0 else 180, 0, 0), bev=.02)], (.3, .42 * s, -.05))
            placa([(0, 0), (.2, .04), (-.12, .4), (-.24, .3)], -.5, .3 * s, -.05, .06, "#69db7c", rot=(0 if s > 0 else 180, 0, 0), bev=.02)
        for a in range(6): bola(.32 * math.cos(a * 1.047), .28 * math.sin(a * 1.047), .22, .13, "#51cf66", esc=(1, 1, .35))
    vivo("tartaruga", t.poe(0, 4, 0))
    with novos() as b:                    # baleia
        bola(0, 0, 0, 1.2, "#3b82c4", esc=(1.6, 1, .85)); bola(.1, 0, -.16, 1.16, "#eaf6ff", esc=(1.5, .9, .74)); cil(-1.9, 0, .1, .5, 1.3, "#3b82c4", r2=.12, rot=(0, -78, 0), centro=True, bev=.1)
        for s in (-1, 1):
            bola(1.25, .72 * s, .12, .09, "#10303a"); placa([(0, 0), (.4, 0), (-.1, .95), (-.4, .85)], .3, .8 * s, -.35, .12, "#2f6fa8", rot=(0 if s > 0 else 180, 0, 0), bev=.04)
        vivo("caudaB", [placa([(.1, 0), (-.25, .85), (-.7, .95), (-.42, 0), (-.7, -.95), (-.25, -.85)], -2.45, 0, .25, .12, "#3b82c4", rot=(0, 0, 0), bev=.04)], (-2.4, 0, .25))
    vivo("baleia", b.poe(0, 9, 0))
    with novos() as g:                    # gaivota
        bola(0, 0, 0, .2, "#ffffff", esc=(1.7, .8, .8)); bola(.33, 0, .1, .13, "#ffffff"); cil(.5, 0, .09, .04, .16, "#ffb000", r2=.01, rot=(0, 90, 0), centro=True)
        for i, s in enumerate((-1, 1)): vivo("asa%d" % i, [placa([(.12, 0), (.1, .5), (-.1, .95), (-.18, .5), (-.14, 0)], 0, .1 * s, .06, .05, "#f1f5f8", rot=(0 if s > 0 else 180, 0, 0), bev=.01)], (0, .1 * s, .06))
    vivo("gaivota", g.poe(0, 14, 0))
    with novos() as n:
        for x, y, z, r in ((-1.2, 0, 0, .7), (-.3, .1, .25, 1.0), (.75, -.05, .1, .82), (1.5, 0, -.05, .5), (.2, -.4, -.1, .7)): bola(x, y, z, r, "#ffffff", esc=(1, .9, .72), rug=1, coat=0)
    vivo("nuvem", n.poe(0, 18, 0))
    with novos() as c: carro(0, 0, "#7048e8", 0, 0, 1.0)
    vivo("comprador", c.poe(6, 4, 0))
    with novos() as b:                    # baú da camada funda
        caixa(0, 0, 0, 1.3, .85, .55, "#9a5b2e", bev=.05)
        for x in (-.5, .5): caixa(x, 0, -.01, .12, .9, .58, "#ffc93c", metal=.5, rug=.3, bev=.02)
        caixa(0, 0, .38, 1.12, .68, .16, "#ffc93c", metal=.35, rug=.3, bev=.04, emis=.35)
        for i in range(9): bola(-.42 + (i % 5) * .21, -.16 + (i // 5) * .28, .56, .12, ["#ffe066", "#ffffff", "#ffd43b"][i % 3], metal=.25, rug=.25, emis=.25)
        with novos() as t:
            o = cil(0, 0, .55, .44, 1.3, "#b06c38", rot=(0, 90, 0), centro=True, v=36); o.scale = (.8, 1, 1)
            for x in (-.5, .5): cil(x, 0, .55, .46, .12, "#ffc93c", rot=(0, 90, 0), centro=True, metal=.5, rug=.3).scale = (.8, 1, 1)
            caixa(0, -.44, .42, .24, .08, .26, "#ffc93c", metal=.5, rug=.3)
        vivo("tampa", t.objs, (0, .42, .55))
    vivo("bau", b.poe(9, 0, 0))


def recife():
    """Rocha embaixo da ilha: uma varanda por nível de profundidade."""
    rnd = random.Random(4)
    for k in range(NIVEIS + 1):
        z, r = -PASSO * k, raio(k)
        cor = ["#c9b28a", "#b7a689", "#a39a8a", "#8f8f8f", "#7f8894", "#6f7f94", "#627690", "#586c88", "#4f6280"][k]
        _blob(r, z - .75, z - .15, cor, 50 + k, var=.09, ry=.92, fundo=.8, bev=.22, rug=.95, coat=0)
        _blob(r * .95, z - .3, z, "#e8cf98" if k < 4 else "#bfb59c", 50 + k, var=.09, ry=.92, bev=.1, rug=.95, coat=0)
        if k < NIVEIS:
            _blob(r * .62, z - PASSO * .55, z - .6, cor, 70 + k, var=.12, ry=.95, fundo=.85, bev=.3, rug=.95, coat=0); _blob(r * .52, z - PASSO, z - PASSO * .45, cor, 90 + k, var=.12, ry=.95, fundo=1.2, bev=.3, rug=.95, coat=0)
        if not k: continue                    # a varanda da superfície fica dentro da ilha
        ab = .5 + (k - 1) * .85; bau = math.atan2(-math.cos(ab), math.sin(ab))
        for i in range(15):
            a = rnd.random() * 6.28; q = r * rnd.uniform(.6, .86); x, y = q * math.cos(a), q * .92 * math.sin(a); t = rnd.randrange(6)
            if abs((a - bau + math.pi) % math.tau - math.pi) < 1.35 / r + .12: continue      # lugar do baú e da Capi
            vivos = ["#ff6b8b", "#ff922b", "#cc5de8", "#4dabf7", "#20c997"]; brilho = .12 * max(0, k - 3)
            if t == 0:                    # alga
                with novos() as n:
                    for j in range(4): placa([(-.06, 0), (.06, 0), (.11, .6), (0, 1.2 + .25 * j), (-.1, .6)], x + (j - 1.5) * .14, y, z, .03, ["#2f9e6b", "#69db7c"][j % 2], rot=(90, 0, j * 50), bev=0, rug=.8)
                ao_vento(n.objs, z, 1.6, 2.)
            elif t in (1, 2):             # coral em galhos, que passa a brilhar no fundo
                c = vivos[(k + i) % 5]
                for j in range(5):
                    b = j * 1.257; cil(x + .16 * math.cos(b), y + .16 * math.sin(b), z, .075, .55 + .14 * (j % 3), c, r2=.05, rot=(-18 * math.sin(b), 18 * math.cos(b), 0), v=14, rug=.8, emis=brilho); bola(x + .24 * math.cos(b), y + .24 * math.sin(b), z + .6 + .14 * (j % 3), .105, c, rug=.8, emis=brilho * 2)
            elif t == 3:                  # coral-cérebro
                bola(x, y, z + .1, .28 + .12 * rnd.random(), ["#f783ac", "#ffd43b", "#63e6be"][(k + i) % 3], esc=(1, 1, .7), rug=.9, emis=brilho)
            elif t == 4:                  # estrela-do-mar
                placa([(math.cos(e * .628) * (.3 if e % 2 == 0 else .12), math.sin(e * .628) * (.3 if e % 2 == 0 else .12)) for e in range(10)], x, y, z + .05, .08, ["#ff922b", "#e64980"][i % 2], rot=(0, 0, i * 40), bev=.02)
            else: bola(x, y, z + .06, .24, "#8c96a3", esc=(1.2, 1, .7), rug=.95, coat=0, sub=2)


COMUM = dict(barco=barco, mergulhador=mergulhador, fauna=fauna, recife=recife)
