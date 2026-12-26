from pecas import *


def financeiros():
    ilha(5)
    caminho([(0.2, -3.4), (0.2, .3)], .9)
    # banco com colunas
    caixa(.2, 1.35, CH, 3.7, 2.4, .16, "#e8edf5"); caixa(.2, 1.35, CH + .16, 3.45, 2.2, .14, "#f7f9fc")
    caixa(.2, 1.6, CH + .3, 3.0, 1.5, 1.55, "#1c6fd6")
    caixa(.2, .84, CH + .3, .6, .06, 1.0, "#0b3b78", bev=.03)
    for i in range(5):
        x = .2 + (i - 2) * .72
        cil(x, .52, CH + .3, .13, 1.55, "#ffffff"); caixa(x, .52, CH + .3, .34, .34, .1, "#ffffff"); caixa(x, .52, CH + 1.76, .34, .34, .1, "#ffffff")
    caixa(.2, 1.35, CH + 1.85, 3.5, 2.2, .2, "#ffffff", bev=.05)
    prisma(.2, 1.35, CH + 2.05, 2.2, 3.5, .85, "#1c6fd6", rotz=90)
    with novos() as nv:
        cil(.2, .22, CH + 2.4, .3, .12, "#ffc93c", rot=(90, 0, 0), centro=True, metal=.5, rug=.3)
        texto("$", .2, .145, CH + 2.4, .42, "#8a5a00", resposta=False)
    vivo("cifrao", nv.objs, (.2, .2, CH + 2.4))
    totem("10,85%", "#1257b0", tam=.56, sub="até 12,50%", larg=2.3)
    # escada de moedas (2027 -> 2033), com o pulo final
    hs = [2, 3, 4, 5, 6, 12]
    for i, n in enumerate(hs):
        moedas(-1.75 + i * .46, -1.15, CH, n, r=.2, nome="m%d" % i)
    with novos() as nv:
        placa([(-.28, -.07), (.08, -.07), (.08, -.17), (.32, 0), (.08, .17), (.08, .07), (-.28, .07)], .12, -1.2, CH + 1.0, .07, "#e5383b", rot=(90, -38, 0))
    vivo("seta", nv.objs, (.12, -1.2, CH + 1.0))
    pista("escada", -.1, -1.2, CH + .7)
    # base = spread: fatia da pilha
    z = balanca()
    z2 = moedas(-2.75, -2, z, 5, r=.4)
    cil(-2.75, -2, z2, .405, .16, "#2fb344", v=40)
    cancela("cond")
    # TARIFA fora da ilha, numa jangada
    with novos() as n:
        for i in range(5):
            cil(0, -.5 + i * .25, .1, .13, 1.7, "#b07b48", rot=(0, 90, 0), centro=True, rug=.8)
        caixa(0, .05, .2, .85, .5, 1.15, "#8d99a6", bev=.08)
        caixa(0, -.22, .85, .6, .05, .36, "#bff0d4", bev=.02, emis=.2)
        caixa(0, -.24, .55, .5, .1, .08, "#39424e", bev=.02)
        caixa(0, .05, 1.35, 1.25, .16, .38, "#ffffff", bev=.05)
        texto("TARIFA", 0, -.05, 1.54, .28, "#39424e", resposta=False)
    vivo("jangada", n.poe(4.75, -.1, 0, 8))
    pista("pega", 4.75, -.1, 1.1)
    # porquinho
    with novos() as p:
        bola(0, 0, .42, .4, "#ff9db5", esc=(1.2, .95, .95)); cil(.5, 0, .44, .14, .14, "#ff7f9f", rot=(0, 90, 0), centro=True)
        for sx in (-.22, .25):
            for sy in (-.18, .18): cil(sx, sy, 0, .08, .2, "#ff7f9f", v=16)
        for sy in (-.17, .17): bola(.28, sy, .76, .1, "#ff7f9f", esc=(.6, 1, 1.2), sub=2)
        caixa(0, 0, .79, .26, .05, .03, "#7a2f44", bev=0); bola(.42, -.2, .55, .035, "#222222", sub=2)
    vivo("porco", p.poe(2.95, 1.0, CH, -40, 1.25))
    arvore(-1.9, 2.75); arvore(2.6, 2.6, .9); arbusto(-4.1, .2); arbusto(1.4, -2.9); flores(-.7, -2.7, 6, "#4dabf7", 3); palmeira(-4.65, -.8, .8, giro=20)
    pessoa(.75, -2.2, corpo="#343a40"); pessoa(.2, -2.4, corpo="#ff922b", cabelo="#5c3a21")


def saude():
    ilha(8)
    caminho([(.3, -3.4), (.3, .3)], .9)
    caixa(.3, 1.5, CH, 3.0, 1.7, 2.1, "#ffffff", bev=.08)
    caixa(-1.05, 1.35, CH, 1.1, 1.75, 1.25, "#12a37d", bev=.08)
    caixa(1.75, 1.35, CH, 1.0, 1.75, 1.25, "#12a37d", bev=.08)
    janelas(.35, .64, CH + 1.3, 3, 1, .75, .5, .42, .42); janelas(-1.05, .47, CH + .45, 2, 1, .45, 0, .3, .45); janelas(1.75, .47, CH + .45, 2, 1, .42, 0, .3, .45)
    janelas_lado(1.82, 1.6, CH + 1.45, 3, 1, .45, 0, .3, .35)
    caixa(.35, .62, CH, .8, .06, .85, "#8fdcff", rug=.1); caixa(.35, .35, CH + .9, 1.2, .6, .1, "#12a37d")
    caixa(.3, 1.5, CH + 2.1, 3.1, 1.8, .12, "#12a37d")
    with novos() as nv:
        caixa(.3, 1.0, CH + 2.22, .32, .2, .98, "#e5383b", bev=.05); caixa(.3, 1.0, CH + 2.55, .98, .21, .32, "#e5383b", bev=.05)
    vivo("cruz", nv.objs, (.3, 1.0, CH + 2.71))
    totem("−60%", "#0b8d6b", tam=.82)
    # base = mensalidade menos o que o plano gastou
    z = balanca()
    caixa(-2.75, -1.95, z, .72, .5, .5, "#e5383b", bev=.08); caixa(-2.75, -2.21, z + .11, .1, .04, .28, "#ffffff", bev=.01); caixa(-2.75, -2.21, z + .2, .28, .04, .1, "#ffffff", bev=.01)
    anel(-2.75, -1.95, z + .53, .14, .035, "#ffffff", rot=(90, 0, 0))
    cancela("no")
    # portinha verde dos empregados ao lado da cancela
    caixa(1.0, -2.6, CH, .62, .14, .98, "#ffffff", bev=.05); caixa(1.0, -2.68, CH, .46, .08, .84, "#2fb344", bev=.03); bola(1.16, -2.75, CH + .42, .04, "#ffd34d", sub=2)
    pessoa(.52, -2.55, corpo="#1c7ed6", e=.95); pessoa(.2, -2.75, corpo="#1c7ed6", e=.95, cabelo="#a0622d")
    pista("porta", 1.0, -2.7, CH + .6)
    # pet: casinha com -30%
    with novos() as n:
        caixa(0, 0, 0, 1.25, 1.0, .82, "#ffb84d"); prisma(0, 0, .82, 1.25, 1.25, .55, "#d9480f").rotation_euler = (0, 0, math.radians(90))
        cil(0, -.5, .3, .25, .06, "#5c2e0d", rot=(90, 0, 0), centro=True); caixa(0, -.5, 0, .5, .06, .3, "#5c2e0d", bev=0)
    n.poe(3.35, 2.0, CH, 0, 1.0)
    caixa(3.4, 1.12, CH + .02, 1.3, .1, .58, "#d9480f", bev=.05); texto("−30%", 3.4, 1.055, CH + .31, .44, "#ffffff")
    with novos() as d:
        bola(0, 0, .3, .2, "#c98a4b", esc=(1.4, .9, .95)); bola(.3, 0, .52, .17, "#c98a4b"); bola(.45, 0, .47, .08, "#f1d2a9"); bola(.53, 0, .5, .035, "#222222", sub=2)
        for sy in (-.13, .13): bola(.24, sy, .56, .08, "#7b4a22", esc=(.6, .5, 1.3), sub=2)
        for sx in (-.17, .17):
            for sy in (-.09, .09): cil(sx, sy, 0, .05, .2, "#c98a4b", v=12, bev=0)
        cil(-.3, 0, .42, .03, .24, "#c98a4b", rot=(0, -40, 0), centro=True, v=10, bev=0); bola(.38, -.13, .57, .025, "#222222", sub=2)
    vivo("cao", d.poe(2.5, .72, CH, -60, 1.25))
    pista("pega", 3.4, 1.05, CH + .5)
    # plano funerário: carro escuro com coroa
    with novos() as f:
        caixa(0, 0, .12, 1.45, .56, .3, "#343a40", bev=.09); caixa(-.12, 0, .4, 1.05, .5, .27, "#495057", bev=.08); caixa(-.12, 0, .45, .95, .52, .16, "#cfeeff", bev=.02, rug=.1)
        for sx in (-.45, .45):
            for sy in (-.28, .28): cil(sx, sy, .13, .13, .1, "#15181c", rot=(90, 0, 0), centro=True, v=24)
        anel(-.12, 0, .72, .16, .06, "#51cf66"); bola(-.12, -.16, .74, .05, "#ff8787", sub=2); bola(.02, .1, .76, .05, "#ff8787", sub=2)
    vivo("carroF", f.poe(-1.0, -1.0, CH, 0, 1.0))
    pista("fun", -1.0, -1.1, CH + .5)
    arvore(-1.9, 2.75); arbusto(-4.15, .3); flores(-.8, -2.6, 6, "#38d9a9", 4); palmeira(-4.65, -.8, .8, giro=33); pedra(-.3, -4.2)


def prognosticos():
    ilha(11)
    caminho([(.3, -3.4), (.3, .3)], .9)
    # cassino com roleta gigante
    cil(.3, 1.4, CH, 1.65, 1.0, "#7a28a8", v=64, bev=.08); cil(.3, 1.4, CH + 1.0, 1.75, .12, "#ffd34d", v=64, metal=.4)
    for i in range(20):
        a = math.radians(i * 18); bola(.3 + 1.72 * math.cos(a), 1.4 + 1.72 * math.sin(a), CH + 1.18, .07, "#fff3bf", sub=2, emis=1.2)
    caixa(.3, -.2, CH, .75, .12, .75, "#ffd34d", bev=.05); caixa(.3, -.26, CH, .56, .1, .62, "#3d0b57", bev=.03)
    # roda
    with novos() as n:
        with novos() as gira:
            cil(0, 0, 0, 1.12, .2, "#ffffff", rot=(90, 0, 0), centro=True, v=64)
            for i in range(12):
                a0, a1 = math.radians(i * 30), math.radians(i * 30 + 30)
                pts = [(0, 0)] + [(1.02 * math.cos(a0 + (a1 - a0) * k / 6), 1.02 * math.sin(a0 + (a1 - a0) * k / 6)) for k in range(7)]
                placa(pts, 0, -.12, 0, .05, ["#e5383b", "#2b2d42", "#ffd34d", "#2b2d42"][i % 4], bev=0)
            cil(0, -.17, 0, .24, .12, "#ffd34d", rot=(90, 0, 0), centro=True, metal=.5)
        vivo("roleta", gira.objs, (0, 0, 0))
        placa([(-.14, .2), (.14, .2), (0, -.16)], 0, -.2, 1.15, .1, "#2fb344")
    n.poe(.3, 1.0, CH + 2.2)
    totem("CHEIA", "#7a28a8", tam=.72, sub="sem redução")
    # base: fichas menos prêmios (taça saindo)
    z = balanca()
    for dx, dy, k, c in ((-.3, .05, 6, "#e5383b"), (.08, .12, 4, "#1c7ed6"), (-.02, -.22, 3, "#2b2d42")):
        for i in range(k): cil(-2.75 + dx, -2 + dy, z + i * .08, .2, .075, c if i % 2 == 0 else "#ffffff", v=28, bev=.01)
    with novos() as t:
        cil(0, 0, 0, .2, .08, "#5c3d10"); cil(0, 0, .08, .05, .2, "#ffc93c", metal=.6); cil(0, 0, .26, .1, .3, "#ffc93c", r2=.24, metal=.6, rug=.25)
        for s in (-1, 1): anel(.24 * s, 0, .43, .1, .03, "#ffc93c", rot=(90, 0, 0), metal=.6)
    vivo("taca", t.poe(-1.45, -2.3, CH, 0, 1.25))
    placa([(-.28, -.06), (.05, -.06), (.05, -.16), (.28, 0), (.05, .16), (.05, .06), (-.28, .06)], -1.93, -2.45, CH + .75, .06, "#e5383b")
    cancela("no")
    # fantasy sport: telão com craque
    caixa(3.3, 1.3, CH, .14, .14, .8, "#5b6470"); caixa(3.3, 1.25, CH + .7, 1.7, .16, 1.15, "#2b2d42", bev=.07); caixa(3.3, 1.15, CH + .78, 1.52, .06, .99, "#3bc9a7", bev=.02, emis=.25)
    placa([(-.2, -.3), (.2, -.3), (.2, .08), (.36, 0), (.44, .18), (.18, .36), (.08, .28), (-.08, .28), (-.18, .36), (-.44, .18), (-.36, 0), (-.2, .08)], 3.05, 1.08, CH + 1.24, .05, "#ffd34d")
    with novos() as nv:
        bola(3.72, 1.06, CH + 1.2, .2, "#ffffff", esc=(1, .4, 1)); placa([(.07 * math.cos(math.radians(90 + 72 * i)), .07 * math.sin(math.radians(90 + 72 * i))) for i in range(5)], 3.72, .97, CH + 1.2, .03, "#222222", bev=0)
    vivo("bolao", nv.objs, (3.72, 1.0, CH + 1.2))
    pista("pega", 3.3, 1.1, CH + 1.25)
    # globo de loteria
    cil(2.0, -.35, CH, .3, .3, "#ffd34d", r2=.2, metal=.4); bola(2.0, -.35, CH + .72, .5, "#eaf8ff", alfa=.12, rug=.02)
    with novos() as nv:
        for i, c in enumerate(["#e5383b", "#1c7ed6", "#2fb344", "#ffd34d", "#ff922b", "#f06595", "#ffffff"]):
            bola(2.0 + .22 * math.cos(i * 1.8), -.35 + .22 * math.sin(i * 1.8), CH + .5 + .07 * (i % 4), .12, c, sub=3)
    vivo("bolas", nv.objs, (2.0, -.35, CH + .62))
    # cavalo do turfe -> pista simples de dados
    for x, y, r in ((-1.2, -.7, 20), (-.75, -.95, -25)):
        with novos() as d:
            caixa(0, 0, 0, .4, .4, .4, "#ffffff", bev=.07)
            for px, pz in ((-.1, .1), (.1, .3), (0, .2)): bola(px, -.2, pz, .035, "#e5383b", sub=2)
            for px, py in ((-.1, -.1), (.1, .1), (.1, -.1), (-.1, .1)): bola(px, py, .4, .035, "#e5383b", sub=2)
        vivo("dado%d" % (r < 0), d.poe(x, y, CH, r))
    arvore(-1.85, 2.7); arvore(2.35, 2.8, .9); arbusto(-4.15, .3); flores(1.0, -3.0, 6, "#cc5de8", 5); palmeira(-4.65, -.8, .8, giro=5); pessoa(.8, -1.6, corpo="#f06595"); pessoa(-.2, -1.9, corpo="#ffd34d")


def imoveis():
    ilha(14)
    caminho([(-3.9, -.75), (4.0, -.75)], .8, "#8a929c")
    # casa (venda)
    with novos() as n:
        caixa(0, 0, 0, 1.9, 1.5, 1.15, "#fff1d6"); prisma(0, 0, 1.15, 2.25, 1.85, .85, "#d9480f")
        caixa(-.45, -.76, 0, .46, .06, .8, "#8a5a35"); bola(-.3, -.81, .4, .035, "#ffd34d", sub=2)
        janelas(.4, -.76, .4, 1, 1, 0, 0, .55, .45); janelas_lado(.96, 0, .4, 1, 1, 0, 0, .55, .45); caixa(.6, .3, 1.4, .28, .28, .75, "#b5442a")
    n.poe(-.45, 1.2, CH)
    # torre em construção (incorporação)
    for k in range(4):
        caixa(1.95, 1.75, CH + k * .72, 1.5, 1.35, .1, "#cfd6dd", bev=.02)
        for sx in (-.65, .65):
            for sy in (-.55, .55): caixa(1.95 + sx, 1.75 + sy, CH + k * .72 + .1, .12, .12, .62, "#e9edf1", bev=.01)
        if k < 2: caixa(1.95, 1.75, CH + k * .72 + .1, 1.35, 1.2, .6, "#9a5b2e", bev=.02); janelas(1.95, 1.13, CH + k * .72 + .2, 3, 1, .42, 0, .26, .36)
    caixa(1.95, 1.75, CH + 4 * .72, 1.5, 1.35, .1, "#cfd6dd", bev=.02)
    cil(3.0, 2.4, CH, .07, 4.1, "#ffb800")
    with novos() as nv:
        caixa(2.25, 2.4, CH + 4.0, 2.5, .12, .12, "#ffb800", bev=.02); caixa(3.5, 2.4, CH + 3.85, .35, .25, .35, "#5b6470"); cil(1.35, 2.4, CH + 3.35, .015, .65, "#39424e", v=8, bev=0)
    vivo("grua", nv.objs, (3.0, 2.4, CH + 4.0))
    # placas VENDE / ALUGA
    totem("−50%", "#8a4b1f", tam=.62, sub="VENDA", tamsub=.27, x=-3.3, y=1.75, alt=1.05, larg=1.85, pe=1.5)
    caixa(-3.3, 1.80, CH + .32, 2.01, .16, 1.17, "#ffffff", bev=.07); caixa(-3.3, 1.72, CH + .38, 1.85, .12, 1.05, "#e07a1f", bev=.05)
    texto("−70%", -3.3, 1.645, CH + 1.07, .62, "#ffffff"); texto("ALUGUEL", -3.3, 1.645, CH + .59, .27, "#ffffff")
    pista("aluga", -3.3, 1.65, CH + .85)
    # base com redutor: casinha com pedaço cortado pela tesoura
    z = balanca()
    caixa(-2.75, -1.95, z, .72, .6, .45, "#fff1d6"); prisma(-2.75, -1.95, z + .45, .88, .74, .36, "#2f9e44")
    with novos() as t:
        for s in (-1, 1):
            with novos() as lam:
                caixa(.0, .03 * s, .22, .06, .04, .62, "#e9edf1", rot=(0, 18 * s, 0), metal=.7, rug=.25, bev=.01); anel(-.16 * s, .03 * s, .1, .11, .035, "#e5383b", rot=(90, 0, 0))
            vivo("lam%d" % (s > 0), lam.objs, (0, 0, .4))
    t.poe(-1.75, -2.35, CH, 0, 1.15)
    pista("redutor", -1.75, -2.3, CH + .5)
    cancela("yes")
    # temporada -> aponta para a ilha do hotel
    cil(3.55, .85, CH, .06, 1.5, "#8a5a35"); placa([(-.62, -.2), (.5, -.2), (.78, 0), (.5, .2), (-.62, .2)], 3.6, .8, CH + 1.25, .1, "#f59f00", bev=.03); texto("até 90 DIAS", 3.55, .72, CH + 1.25, .22, "#ffffff")
    with novos() as m:
        caixa(0, 0, .06, .55, .28, .7, "#1098ad", bev=.07); caixa(0, -.15, .15, .5, .03, .06, "#ffffff", bev=0); caixa(0, -.15, .55, .5, .03, .06, "#ffffff", bev=0); anel(0, 0, .82, .12, .03, "#39424e", rot=(90, 0, 0))
    vivo("mala", m.poe(3.1, .35, CH, -14))
    pista("pega", 3.55, .75, CH + 1.1)
    vivo("carro0", carro(.5, -.75, "#e5383b", 0, CH + .03)); vivo("carro1", carro(-1.4, -.75, "#1c7ed6", 0, CH + .03, .95))
    arvore(.55, 2.85, .9); arbusto(-4.3, .2); arbusto(-.1, -2.7); flores(.9, -2.9, 6, "#ffa94d", 6); palmeira(-4.65, -.95, .75, giro=12); pessoa(-1.75, .15, corpo="#2f9e44")


def cooperativas():
    ilha(17, grama="#9acb57")
    # celeiro
    with novos() as n:
        caixa(0, 0, 0, 2.0, 1.9, 1.25, "#d6402b"); prisma(0, 0, 1.25, 2.2, 2.3, .95, "#6b3a22").rotation_euler = (0, 0, math.radians(90))
        for x in (-.96, .96): caixa(x, -.93, 0, .1, .1, 1.25, "#ffffff", bev=.01)
        caixa(0, -.95, 0, .95, .06, .95, "#ffffff", bev=.01); caixa(0, -.97, .05, .83, .06, .85, "#a82c1a", bev=.01)
        for a in (42, -42): caixa(0, -1.0, .44, 1.1, .04, .07, "#ffffff", rot=(0, a, 0), bev=0)
        cil(0, -.98, 1.55, .24, .08, "#ffffff", rot=(90, 0, 0), centro=True)
    n.poe(.1, 1.55, CH, 0, 1.1)
    for x, h in ((1.75, 2.2), (2.45, 1.8)):
        cil(x, 2.1, CH, .38, h, "#e9edf1", metal=.4, rug=.35); bola(x, 2.1, CH + h, .38, "#cfd6dd", esc=(1, 1, .6), metal=.4, rug=.35)
        for k in range(4): anel(x, 2.1, CH + .3 + k * .45, .385, .02, "#aeb6bf")
    totem("0%", "#2b8a3e", tam=1.0, sub="com associados", tamsub=.25)
    # plantação
    for i in range(6):
        for j in range(3):
            x, y = 2.35 + i * .32, .55 - j * .38
            ao_vento([cil(x, y, CH, .025, .4, "#51a63a", v=8, bev=0), bola(x, y, CH + .45, .1, "#ffd43b", esc=(.8, .8, 1.5), sub=2)], CH, .6, 1.)
    # roda de associados com carimbo zero
    with novos() as nv:
      for k, c in enumerate(["#1c7ed6", "#f59f00", "#e5383b", "#2f9e44", "#9c36b5", "#0ca678", "#f06595"]):
        a = math.radians(k * 360 / 7 + 12); pessoa(-.35 + 1.0 * math.cos(a), -1.35 + .8 * math.sin(a), corpo=c, cabelo=["#3b2a22", "#a0622d", "#1b1b1b"][k % 3], pele=["#e0a47c", "#8d5a3b", "#f1c9a5"][k % 3])
    vivo("roda", nv.objs, (-.35, -1.35, CH))
    cil(-.35, -1.35, CH - .01, 1.25, .04, "#f3e3c0", v=64, bev=0, rug=.9)
    for i in range(3): bola(-.35 + (i - 1) * .22, -1.35 + (i % 2) * .15, CH + .15, .17, "#d9a35b", esc=(1, .9, 1.15), sub=3, rug=.9)
    pista("roda", -.35, -1.35, CH + .5)
    z = balanca()
    bola(-2.75, -2, z + .32, .33, "#d9a35b", esc=(1, .85, 1.1), rug=.9); cil(-2.75, -2, z + .62, .09, .16, "#c08a45", r2=.17, rug=.9)
    cancela("yes")
    # mochila de créditos atravessando
    with novos() as m:
        caixa(0, 0, 0, .52, .34, .62, "#2f9e44", bev=.13); caixa(0, -.18, .08, .36, .1, .26, "#51cf66", bev=.05); anel(0, 0, .66, .09, .025, "#1e6b2e", rot=(90, 0, 0)); cil(0, -.24, .21, .1, .04, "#ffd34d", rot=(90, 0, 0), centro=True, metal=.4)
    vivo("mochila", m.poe(1.05, -2.45, CH, 10, 1.1))
    pista("mochila", 1.05, -2.5, CH + .45)
    # livro de opção
    caixa(3.35, 1.35, CH, .5, .4, .72, "#8a5a35")
    with novos() as l:
        for s in (-1, 1): caixa(.33 * s, 0, 0, .66, .85, .08, "#ffffff", rot=(0, -8 * s, 0), bev=.02); caixa(.33 * s, 0, -.03, .7, .9, .05, "#1c6fd6", rot=(0, -8 * s, 0), bev=.02)
        texto("OPÇÃO", 0, .02, .13, .27, "#e5383b", rot=(0, 0, 0))
    gl = l.poe(3.35, 1.3, CH + .85, 0); gl.rotation_euler = (math.radians(38), 0, 0); vivo("livro", gl)
    pista("pega", 3.35, 1.2, CH + 1.0)
    # trator
    with novos() as t:
        caixa(.15, 0, .32, .95, .42, .34, "#2f9e44", bev=.07); caixa(-.38, 0, .3, .5, .55, .3, "#2f9e44", bev=.06); caixa(-.38, 0, 1.05, .62, .62, .07, "#2f9e44")
        for sx in (-.6, -.16):
            for sy in (-.24, .24): cil(sx, sy, .55, .03, .52, "#39424e", v=10, bev=0)
        for sy in (-.35, .35): cil(-.38, sy, .33, .33, .18, "#2a2f36", rot=(90, 0, 0), centro=True); cil(-.38, sy * 1.2, .33, .15, .14, "#ffd43b", rot=(90, 0, 0), centro=True); cil(.42, sy * .85, .2, .2, .14, "#2a2f36", rot=(90, 0, 0), centro=True); cil(.42, sy * 1.02, .2, .09, .12, "#ffd43b", rot=(90, 0, 0), centro=True)
        cil(.35, 0, .66, .04, .36, "#39424e", v=12)
    vivo("trator", t.poe(-2.25, .05, CH, -20, 1.0))
    arvore(-1.7, 2.75); arbusto(-4.15, .4); flores(.9, -3.4, 6, "#ffd43b", 7); palmeira(-4.65, -.9, .75, giro=22); pedra(4.75, -.8)


def bares():
    ilha(20)
    caminho([(.2, -3.4), (.2, .2)], .9)
    caixa(.2, 1.6, CH, 3.3, 1.7, 1.7, "#fff1d6", bev=.07); caixa(.2, 1.6, CH + 1.7, 3.45, 1.85, .16, "#d9382f")
    caixa(.2, .74, CH, .72, .07, 1.05, "#8c2a1f"); janelas(-.85, .74, CH + .42, 1, 1, 0, 0, .85, .6, cor="#ffe8a3"); janelas(1.25, .74, CH + .42, 1, 1, 0, 0, .85, .6, cor="#ffe8a3")
    toldo(.2, .78, CH + 1.42, 3.3, .85, "#d9382f", n=10); janelas_lado(1.87, 1.6, CH + .5, 2, 1, .7, 0, .45, .5, cor="#ffe8a3")
    # hambúrguer gigante no teto
    with novos() as h:
        cil(0, 0, 0, .62, .2, "#e8a04a", bev=.08); cil(0, 0, .2, .68, .1, "#69b34c", bev=.03); cil(0, 0, .3, .63, .18, "#7a4322", bev=.07); caixa(0, 0, .48, 1.0, 1.0, .05, "#ffc93c", rot=(0, 0, 30), bev=.01); bola(0, 0, .52, .64, "#e8a04a", esc=(1, 1, .62))
        for i in range(9): bola(.4 * math.cos(i * 2.4) * (.4 + i * .06), .4 * math.sin(i * 2.4) * (.4 + i * .06), .87 - i * .012, .035, "#fff1d6", esc=(1, .6, .5), sub=2)
    vivo("burger", h.poe(.2, 1.4, CH + 1.86, 0, 1.15))
    totem("−40%", "#c92a2a", tam=.82)
    # mesas
    for x, y, c in ((-1.35, -.55, "#d9382f"), (1.75, -.5, "#ffb84d")):
        cil(x, y, CH, .05, .5, "#5b6470", v=12); cil(x, y, CH + .48, .42, .06, "#ffffff"); cil(x, y, CH + .54, .03, .95, "#e9edf1", v=10); vivo("sol%d" % (x > 0), [cil(x, y, CH + 1.35, .8, .38, c, r2=.03, v=10, bev=.01)], (x, y, CH + 1.35))
        for s in (-1, 1): cil(x + .62 * s, y, CH, .15, .3, "#8a5a35", v=20)
    pessoa(-1.98, -.52, z=CH + .28, corpo="#1c7ed6", e=.9); pessoa(2.38, -.45, z=CH + .28, corpo="#9c36b5", e=.9, cabelo="#a0622d")
    # base: prato + suco
    z = balanca()
    cil(-2.85, -2, z, .4, .05, "#ffffff"); bola(-2.95, -1.98, z + .1, .16, "#e8a04a", esc=(1.2, 1, .7)); bola(-2.72, -2.08, z + .1, .1, "#e5383b", sub=3); bola(-2.72, -1.88, z + .1, .12, "#69b34c", sub=3)
    cil(-2.3, -2.05, z, .11, .42, "#ff922b", r2=.15, rug=.1); cil(-2.26, -2.05, z + .35, .015, .35, "#e5383b", rot=(0, 15, 0), v=8, bev=0)
    # pote de gorjeta fora da balança
    cil(-1.2, -2.55, CH, .22, .42, "#e8f7ff", alfa=.3, rug=.05); moedas(-1.2, -2.55, CH + .02, 4, r=.15, nome="gorjeta"); caixa(-1.2, -2.8, CH + .46, .72, .05, .28, "#ffffff", bev=.03); texto("15%", -1.2, -2.84, CH + .6, .24, "#c92a2a")
    pista("gorjeta", -1.2, -2.7, CH + .45)
    cancela("no")
    # bebida alcoólica barrada
    with novos() as b:
        cil(0, 0, 0, .27, .85, "#2f7d4f", rug=.1, coat=.8); cil(0, 0, .85, .27, .22, "#2f7d4f", r2=.09, rug=.1); cil(0, 0, 1.07, .09, .3, "#2f7d4f", rug=.1); cil(0, 0, 1.35, .1, .1, "#ffd34d", metal=.4); cil(0, 0, .25, .28, .4, "#fff1d6", bev=0)
        cil(.55, 0, 0, .19, .04, "#dff3ff"); cil(.55, 0, .04, .03, .28, "#dff3ff", v=12); cil(.55, 0, .3, .03, .3, "#ffd8a8", r2=.25, rug=.08)
    vivo("garrafa", b.poe(3.05, 1.45, CH, 0, 1.05))
    RESPOSTAS.extend([anel(3.3, 1.0, CH + .85, .78, .07, "#e5383b", rot=(90, 0, 0)), caixa(3.3, 1.0, CH + .80, 1.5, .1, .12, "#e5383b", rot=(0, 45, 0), bev=.03)])
    pista("pega", 3.3, 1.0, CH + .85)
    arvore(-1.9, 2.75); arvore(2.35, 2.75, .85); arbusto(-4.15, .3); flores(.9, -3.0, 6, "#ff8787", 8); palmeira(-4.65, -.85, .8, giro=2)


def hotelaria():
    ilha(23)
    caminho([(-.2, -3.4), (-.2, .3)], .9)
    # hotel
    caixa(-.2, 1.6, CH, 2.3, 1.6, 2.7, "#f7b733", bev=.08); caixa(-.2, 1.6, CH + 2.7, 2.45, 1.75, .16, "#ffffff")
    janelas(-.2, .79, CH + 1.0, 4, 3, .52, .56, .3, .36); janelas_lado(.96, 1.6, CH + 1.0, 3, 3, .48, .56, .28, .36)
    caixa(-.2, .79, CH, .62, .06, .8, "#8fdcff", rug=.1); toldo(-.2, .82, CH + .92, 1.5, .6, "#e8590c", n=6)
    for i, l in enumerate("HOTEL"):
        caixa(-.96 + i * .38, 1.05, CH + 2.86, .34, .12, .44, "#e8590c", bev=.04); texto(l, -.96 + i * .38, .97, CH + 3.08, .33, "#ffffff", resposta=False)
    # roda-gigante
    cx, cy, cz = 2.8, 1.85, CH + 1.85
    for s in (-1, 1):
        for a in (-20, 20):
            cil(cx + .34 * (1 if a > 0 else -1), cy + .3 * s, cz - .92, .05, 1.96, "#ffffff", rot=(0, -a, 0), centro=True, v=12)
    with novos() as nv:
        for s in (-1, 1): anel(cx, cy + .14 * s, cz, 1.45, .045, "#f06595", rot=(90, 0, 0))
        for i in range(10):
            a = math.radians(i * 36)
            caixa(cx + .72 * math.cos(a), cy, cz + .72 * math.sin(a) - .025, 1.4, .05, .05, "#ffd6e4", rot=(0, -i * 36, 0), bev=0)
    vivo("roda", nv.objs, (cx, cy, cz))
    for i in range(10):
        a = math.radians(i * 36)
        c = ["#e5383b", "#ffd43b", "#1c7ed6", "#2fb344", "#9c36b5"][i % 5]
        px, pz = cx + 1.45 * math.cos(a), cz + 1.45 * math.sin(a)
        vivo("cab%d" % i, [bola(px, cy, pz - .16, .2, c, esc=(1, 1, .85), sub=3), cil(px, cy, pz - .16, .205, .07, "#ffffff", centro=True, bev=0)], (cx, cy, cz))
    cil(cx, cy, cz, .18, .5, "#ffd43b", rot=(90, 0, 0), centro=True)
    pista("parque", cx, cy - .4, cz)
    totem("−40%", "#c77700", tam=.82)
    # base: diária (cama)
    z = balanca()
    caixa(-2.75, -2, z, 1.0, .62, .16, "#8a5a35"); caixa(-2.75, -2, z + .16, .96, .58, .16, "#ffffff", bev=.06); caixa(-2.6, -2, z + .22, .66, .6, .13, "#1c7ed6", bev=.05); caixa(-3.13, -2, z + .3, .22, .4, .1, "#ffffff", bev=.05); caixa(-3.27, -2, z, .08, .64, .6, "#8a5a35")
    cancela("no")
    # calendário 90 dias: aluguel de temporada vem para cá
    with novos() as c:
        caixa(0, 0, 0, 1.15, .14, 1.05, "#ffffff", bev=.05); caixa(0, -.03, .75, 1.17, .14, .32, "#e5383b", bev=.04)
        for s in (-.32, .32): cil(s, -.03, .98, .04, .22, "#39424e", v=12)
        texto("90", 0, -.09, .44, .56, "#39424e"); texto("dias", 0, -.09, .13, .21, "#39424e"); texto("ATÉ", 0, -.12, .9, .2, "#ffffff")
    vivo("calendario", c.poe(3.7, .55, CH, -4, 1.0))
    pista("pega", 3.7, .45, CH + .55)
    # carrinho de compras do hotel: fornecedor credita
    with novos() as k:
        caixa(0, 0, .3, .8, .5, .38, "#2fb344", bev=.05); caixa(0, 0, .5, .66, .38, .3, "#fff1d6", bev=.05); caixa(.1, 0, .72, .3, .3, .22, "#74c0fc", bev=.04)
        caixa(-.5, 0, .72, .22, .5, .06, "#39424e")
        for sx in (-.3, .3):
            for sy in (-.2, .2): cil(sx, sy, .1, .1, .07, "#2a2f36", rot=(90, 0, 0), centro=True, v=20)
    vivo("carrinho", k.poe(.85, -.85, CH, -12, 1.05))
    pista("forn", .85, -.9, CH + .6)
    pessoa(.18, -.8, corpo="#2f9e44"); pessoa(-.3, -2.2, corpo="#e8590c")
    with novos() as m:
        caixa(0, 0, .05, .34, .2, .42, "#9c36b5", bev=.05); anel(0, 0, .5, .08, .02, "#39424e", rot=(90, 0, 0))
    vivo("mala", m.poe(.08, -2.25, CH, 10))
    arvore(-2.05, 2.75, .9); arbusto(-4.15, .3); flores(.7, -2.9, 6, "#ff8cc3", 9); palmeira(-4.65, -.8, .85, giro=15)


def transporte():
    ilha(26, r=5.35)
    # rodovia ao fundo, trilho urbano na frente
    caminho([(-3.6, .15), (4.2, .15)], .85, "#6b7480")
    for x in (-3, -1.8, -.6, .6, 1.8, 3): caixa(x, .15, CH + .045, .5, .07, .02, "#ffffff", bev=0)
    with novos() as nv:
        onibus(-.75, .2, "#1098ad", 0, CH + .04, 1.15)
        caixa(-.75, .2, CH + 1.17, 1.5, .1, .42, "#ffffff", bev=.05); texto("−40%", -.75, .13, CH + 1.39, .4, "#0b7285")
    vivo("onibus", nv.objs, (-.75, .2, CH))
    pista("onibus", -.75, 0, CH + 1.2)
    # terminal
    caixa(.6, 2.0, CH, 3.0, 1.1, .85, "#e3fafc", bev=.06); janelas(.6, 1.44, CH + .22, 5, 1, .55, 0, .38, .42)
    placa([(-1.8, 0), (1.8, 0), (1.55, .42), (.6, .72), (-.6, .72), (-1.55, .42)], .6, 2.0, CH + .85, 1.5, "#1098ad", bev=.05)
    # trem urbano na frente
    for s in (-.2, .2): caixa(-.2, -1.05 + s, CH + .02, 4.2, .05, .07, "#8a929c", metal=.6, bev=.01)
    for i in range(14): caixa(-2.15 + i * .3, -1.05, CH - .01, .1, .62, .05, "#8a5a35", bev=.01)
    nv = novos(); nv.__enter__()
    with novos() as t:
        for k in range(2):
            x = k * 1.42
            caixa(x, 0, .12, 1.36, .56, .74, "#f03e3e", bev=.12); caixa(x, 0, .44, 1.2, .6, .24, "#cfeeff", bev=.03, rug=.1); caixa(x, 0, .2, 1.37, .585, .07, "#ffffff", bev=.01)
            for w in (-.22, .22): caixa(x + w, -.29, .16, .02, .03, .6, "#a61e1e", bev=0)
    t.poe(-1.35, -1.05, CH + .06, 0, 1.0)
    caixa(-.65, -1.05, CH + .95, 1.6, .1, .42, "#ffffff", bev=.05); texto("−100%", -.65, -1.12, CH + 1.17, .4, "#c92a2a")
    nv.__exit__(); vivo("trem", nv.objs, (-.65, -1.05, CH))
    pista("trem", -.65, -1.2, CH + .9)
    totem("−40%", "#0b7285", tam=.62, sub="ou −100% na cidade", tamsub=.2)
    # avião regional
    with novos() as a:
        cil(0, 0, 0, .27, 1.7, "#ffffff", rot=(0, 90, 0), centro=True, bev=.1); bola(.85, 0, 0, .27, "#ffffff", esc=(1.5, 1, 1)); cil(-1.1, 0, .05, .27, .6, "#ffffff", r2=.1, rot=(0, -90, 0), centro=True)
        placa([(-.25, -1.5), (.05, -1.5), (.38, 0), (.05, 1.5), (-.25, 1.5), (-.15, 0)], .05, 0, -.03, .07, "#15aabf", rot=(0, 0, 0)); placa([(-.14, -.55), (.04, -.55), (.2, 0), (.04, .55), (-.14, .55)], -1.2, 0, .1, .05, "#15aabf", rot=(0, 0, 0)); placa([(-.2, 0), (.28, 0), (-.08, .55), (-.28, .55)], -1.15, 0, .15, .06, "#f59f00")
        for s in (-.65, .65): cil(.28, s, -.04, .1, .36, "#39424e", rot=(0, 90, 0), centro=True)
        for i in range(6): bola(-.55 + i * .22, -.262, .06, .05, "#1c7ed6", esc=(1, .3, 1), sub=2)
    g = a.poe(2.55, 1.6, CH + 3.0, 14, 1.0); g.rotation_euler = (math.radians(-8), math.radians(-10), math.radians(14)); vivo("aviao", g)
    for x, y, z, r in ((1.3, 2.2, 3.1, .28), (1.6, 2.2, 3.2, .36), (1.95, 2.2, 3.08, .26), (3.7, 2.1, 2.35, .22), (3.95, 2.1, 2.42, .28)): bola(x, y, z, r, "#ffffff", sub=3, rug=1, coat=0)
    pista("aereo", 2.55, 1.4, CH + 3.0)
    # base: bilhete
    z = balanca()
    with novos() as b:
        caixa(0, 0, 0, .95, .07, .52, "#ffe066", bev=.04); caixa(-.1, -.05, .12, .5, .02, .06, "#8a6d00", bev=0); caixa(-.1, -.05, .28, .5, .02, .06, "#8a6d00", bev=0); caixa(.3, -.05, .06, .03, .02, .4, "#8a6d00", bev=0)
    b.poe(-2.75, -1.95, z + .02, 0)
    # duas cancelas numa só pista: aqui o sinal é condicional (depende do modal)
    cancela("cond")
    # barca urbana na água
    with novos() as f:
        placa([(-1.0, -.3), (.75, -.3), (1.15, 0), (.75, .3), (-1.0, .3)], 0, 0, .1, .34, "#f03e3e", rot=(0, 0, 0), bev=.05); caixa(-.2, 0, .26, 1.05, .44, .36, "#ffffff", bev=.05); caixa(-.2, 0, .36, .95, .47, .16, "#8fdcff", bev=.02, rug=.1); caixa(-.2, 0, .62, 1.15, .52, .05, "#f03e3e")
    vivo("barca", f.poe(4.35, -4.15, -.02, 24, .95))
    pista("pega", 4.35, -4.2, .5)
    arvore(-1.75, 2.85, .9); arbusto(-4.2, .8); flores(.7, -2.8, 6, "#3bc9db", 10); palmeira(-4.75, -.7, .8, giro=8); pessoa(1.75, -1.75, corpo="#f59f00"); pessoa(.7, 1.0, corpo="#e5383b")


def agencia():
    ilha(29)
    caminho([(.2, -3.4), (.2, .2)], .9)
    # loja
    caixa(.1, 1.5, CH, 2.5, 1.5, 1.45, "#fff0f6", bev=.07); caixa(.1, 1.5, CH + 1.45, 2.65, 1.65, .15, "#e64980")
    caixa(.55, .74, CH, .6, .06, 1.0, "#a61e4d"); janelas(-.5, .74, CH + .38, 1, 1, 0, 0, .95, .62, cor="#fff3bf"); toldo(.1, .76, CH + 1.24, 2.5, .72, "#e64980", n=8)
    # globo no telhado com aviãozinho
    cil(.1, 1.4, CH + 1.6, .32, .14, "#ffffff"); nv = novos(); nv.__enter__(); bola(.1, 1.4, CH + 2.45, .72, "#339af0", rug=.25)
    for a, b, r in ((-.32, .2, .3), (.15, .38, .26), (.28, -.12, .32), (-.2, -.3, .22)):
        v = (Vector((.277, -.76, .588)) + Vector((a * 1.25, a * .3, b * 1.2))).normalized() * .66; bola(.1 + v.x, 1.4 + v.y, CH + 2.45 + v.z, r, "#51cf66", esc=(1, .5, .8), rot=(math.degrees(math.asin(v.z / .66)) * -1, 0, math.degrees(math.atan2(v.x, -v.y))), sub=3)
    nv.__exit__(); vivo("globo", nv.objs, (.1, 1.4, CH + 2.45))
    anel(.1, 1.4, CH + 2.45, .98, .03, "#ffd43b", rot=(72, 12, 0), metal=.4)
    with novos() as a:
        cil(0, 0, 0, .06, .42, "#ffffff", rot=(0, 90, 0), centro=True); placa([(-.1, -.3), (.02, -.3), (.1, 0), (.02, .3), (-.1, .3)], 0, 0, 0, .03, "#e5383b", rot=(0, 0, 0)); placa([(-.08, 0), (.06, 0), (-.06, .16)], -.18, 0, .04, .03, "#e5383b")
    vivo("aviao", a.poe(1.15, 1.0, CH + 2.85, 25, 1.3))
    totem("−40%", "#d6336c", tam=.74, sub="igual ao hotel", tamsub=.25)
    # base = pacote menos o repasse: bolo fatiado de malas
    z = balanca()
    caixa(-2.75, -1.95, z, .82, .55, .5, "#ff922b", bev=.09); caixa(-2.95, -1.95, z + .0, .08, .57, .51, "#8a4b1f", bev=.02); caixa(-2.55, -1.95, z, .08, .57, .51, "#8a4b1f", bev=.02); anel(-2.75, -1.95, z + .52, .13, .03, "#39424e", rot=(90, 0, 0))
    # carteiro levando o repasse para fora
    with novos() as nv:
      for i, (c, w) in enumerate((("#1c7ed6", .75), ("#2fb344", .62), ("#ffd43b", .5))): caixa(-1.05, -1.9, CH + sum((.34, .3, .26)[:i]), w, .48, (.34, .3, .26)[i], c, bev=.07)
    vivo("repasse", nv.objs, (-1.05, -1.9, CH))
    placa([(-.3, -.07), (.05, -.07), (.05, -.18), (.32, 0), (.05, .18), (.05, .07), (-.3, .07)], -1.72, -2.35, CH + .62, .07, "#e5383b", rot=(90, 0, 0))
    caixa(-1.05, -2.35, CH, 1.0, .1, .36, "#ffffff", bev=.04); texto("REPASSE", -1.05, -2.41, CH + .18, .22, "#a61e4d")
    pista("repasse", -1.05, -2.2, CH + .6)
    cancela("yes")
    # maleta gigante com adesivos
    with novos() as m:
        caixa(0, 0, .12, 1.45, .55, 1.5, "#15aabf", bev=.16)
        for k in range(4): caixa(-.48 + k * .32, -.28, .28, .06, .04, 1.18, "#0c8599", bev=.02)
        for s in (-.5, .5): cil(s, 0, .08, .1, .1, "#2a2f36", rot=(90, 0, 0), centro=True, v=20)
        for s in (-.25, .25): caixa(s, 0, 1.6, .05, .05, .5, "#adb5bd", metal=.5, bev=.01)
        caixa(0, 0, 2.08, .6, .1, .09, "#39424e"); cil(.33, -.31, 1.12, .24, .04, "#ffd43b", rot=(90, 0, 0), centro=True); cil(-.3, -.31, .62, .22, .04, "#ff6b6b", rot=(90, 0, 0), centro=True)
    vivo("maleta", m.poe(3.05, 1.35, CH, -8, 1.0))
    pista("pega", 3.05, 1.05, CH + 1.0)
    pessoa(.95, -.55, corpo="#e64980", cabelo="#5c3a21"); pessoa(1.4, -.7, corpo="#1c7ed6"); pessoa(-.5, -.35, corpo="#ffd43b")
    arvore(-1.75, 2.75); arvore(1.95, 2.8, .9, cor="#69b34c"); arbusto(-4.15, .3); flores(.9, -3.0, 6, "#f783ac", 12); palmeira(-4.65, -.8, .85, giro=28); palmeira(4.55, -.9, .8, giro=3)


def futebol():
    ilha(32, grama="#63b84f")
    # estádio
    cx, cy = .35, 1.1
    n = 40
    for k in range(3):
        for i in range(n):
            a = 2 * math.pi * i / n
            if -2.35 < math.atan2(math.sin(a), math.cos(a)) < -.80: continue
            rx, ry = 1.95 + k * .24, 1.3 + k * .24
            caixa(cx + rx * math.cos(a), cy + ry * math.sin(a), CH, .36, .3, .42 + k * .34, ["#4263eb", "#ffffff"][i // 3 % 2] if k < 2 else "#364fc7", rot=(0, 0, math.degrees(a)), bev=.02)
    caixa(cx, cy - .1, CH + .02, 2.9, 1.75, .06, "#2f9e44", bev=.02)
    for i in range(3): caixa(cx - .96 + i * .96, cy - .1, CH + .035, .48, 1.72, .055, "#40b858", bev=0)
    caixa(cx, cy - .1, CH + .05, .04, 1.66, .05, "#ffffff", bev=0); anel(cx, cy - .1, CH + .095, .3, .018, "#ffffff")
    for s in (-1, 1):
        for w in (-.28, .28): cil(cx + 1.34 * s, cy - .1 + w, CH + .05, .025, .4, "#ffffff", v=10)
        cil(cx + 1.34 * s, cy - .1, CH + .45, .025, .58, "#ffffff", rot=(90, 0, 0), centro=True, v=10)
    for x, y in ((-1.85, 2.45), (2.6, 2.5)):
        cil(x, y, CH, .06, 2.7, "#adb5bd", metal=.3); caixa(x, y - .05, CH + 2.6, .72, .14, .46, "#39424e", rot=(-14, 0, 0))
        for i in range(3):
            for j in range(2): bola(x - .21 + i * .21, y - .14, CH + 2.72 + j * .2, .075, "#fff9db", emis=1.5, sub=2)
    vivo("bola", [bola(.35, .55, CH + .24, .17, "#ffffff")], (.35, .55, CH + .24)); pessoa(-.2, .8, corpo="#ffd43b", z=CH + .08, e=.85); pessoa(1.0, 1.3, corpo="#e5383b", z=CH + .08, e=.85)
    totem("6%", "#364fc7", tam=.92, sub="4 + 1 + 1", tamsub=.34)
    # camisa 6
    with novos() as c:
        placa([(-.42, -.62), (.42, -.62), (.42, .2), (.7, .02), (.86, .34), (.38, .66), (.16, .6), (0, .5), (-.16, .6), (-.38, .66), (-.86, .34), (-.7, .02), (-.42, .2)], 0, 0, 1.0, .2, "#ffd43b", bev=.05)
        texto("6", 0, -.115, .94, .82, "#364fc7")
        cil(0, .05, 0, .05, .5, "#5b6470"); cil(0, .05, 0, .3, .07, "#5b6470")
    vivo("camisa", c.poe(-.85, -1.75, CH, -6, .92))
    pista("camisa", -.85, -1.85, CH + .9)
    # base: caixa registradora / dinheiro recebido
    z = balanca()
    caixa(-2.75, -1.95, z, .8, .5, .26, "#2f9e44", bev=.05); caixa(-2.75, -1.85, z + .26, .62, .28, .3, "#2f9e44", bev=.05); caixa(-2.75, -2.01, z + .32, .46, .04, .16, "#d3f9d8", bev=.01, emis=.2)
    for i in range(3): caixa(-2.98 + i * .23, -2.23, z + .1, .15, .04, .09, "#ffffff", bev=.01)
    moedas(-2.28, -2.15, z, 4, r=.13)
    cancela("no")
    # atleta com direitos desportivos (exceção do crédito)
    with novos() as p:
        cil(0, 0, 0, .55, .22, "#ffd34d", metal=.45, rug=.3); cil(0, 0, .22, .46, .1, "#fff3bf")
        for s in (-.12, .12): cil(s, 0, .32, .09, .4, "#ffffff", v=20)
        cil(0, 0, .7, .27, .62, "#2fb344", r2=.2, bev=.08); bola(0, 0, 1.52, .23, "#8d5a3b"); bola(0, .03, 1.6, .235, "#1b1b1b", esc=(1, 1, .72))
        cil(-.34, 0, 1.24, .06, .55, "#8d5a3b", rot=(0, -40, 0), centro=True, v=16); cil(.34, 0, 1.24, .06, .55, "#8d5a3b", rot=(0, 40, 0), centro=True, v=16); bola(.5, -.05, 1.62, .17, "#ffffff")
    vivo("atleta", p.poe(3.35, .55, CH, 0, .95))
    RESPOSTAS.append(placa([(-.2, .0), (-.13, .07), (-.05, -.02), (.14, .19), (.21, .12), (-.05, -.16)], 3.35, .28, CH + .98, .06, "#ffffff"))
    pista("pega", 3.35, .4, CH + 1.0)
    arbusto(-4.15, .3); arvore(-2.6, 3.0, .7); flores(.9, -3.0, 6, "#91a7ff", 13); palmeira(-4.65, -.8, .8, giro=18); pedra(.1, -4.15)


def diplomacia():
    ilha(35)
    caminho([(.3, -3.4), (.3, .2)], .9)
    # embaixada
    caixa(.3, 1.6, CH, 3.3, 1.7, .2, "#e9e2cf"); caixa(.3, 1.65, CH + .2, 3.0, 1.5, 1.65, "#fbf3df", bev=.05)
    janelas(-.75, .88, CH + .55, 1, 2, 0, .65, .4, .42); janelas(1.35, .88, CH + .55, 1, 2, 0, .65, .4, .42); janelas_lado(1.82, 1.65, CH + .55, 2, 2, .6, .65, .35, .42)
    for x in (-.35, .08, .52, .95): cil(x, .55, CH + .2, .1, 1.55, "#ffffff")
    caixa(.3, .75, CH + 1.75, 1.75, .8, .16, "#ffffff"); prisma(.3, .72, CH + 1.91, .85, 1.75, .48, "#c9a227", rotz=90); caixa(.3, .86, CH + .2, .5, .06, 1.0, "#5c3d10"); caixa(.3, 1.65, CH + 1.85, 3.15, 1.65, .16, "#c9a227")
    cil(.3, 1.75, CH + 2.0, .62, .25, "#fbf3df"); bola(.3, 1.75, CH + 2.25, .6, "#2b6777", esc=(1, 1, .85)); cil(.3, 1.75, CH + 2.7, .03, .4, "#ffd34d", metal=.4)
    bandeira(-1.35, .2, CH, 2.3, "#2f9e44", listra="#ffd43b"); bandeira(1.6, .2, CH, 2.3, "#e5383b", listra="#ffffff")
    totem("DEVOLVE", "#7d6b2a", tam=.5, sub="reembolso", larg=2.3)
    # base: recibos já pagos
    z = balanca()
    for i, a in enumerate((-8, 5, -2)):
        caixa(-2.75 + i * .03, -1.95, z + i * .05, .56, .78, .045, "#ffffff", rot=(0, 0, a), bev=.01)
    for k in range(3): caixa(-2.72, -1.8 - k * .16, z + .147, .36, .04, .01, "#adb5bd", bev=0)
    with novos() as nv:
        cil(-2.55, -2.15, z + .15, .1, .06, "#e5383b"); cil(-2.55, -2.15, z + .2, .045, .2, "#8a5a35")
    vivo("carimbo", nv.objs, (-2.55, -2.15, z + .15))
    cancela("ree")
    # espelho gigante = reciprocidade
    with novos() as e:
        cil(0, 0, 0, .55, .12, "#c9a227", metal=.4); cil(0, .02, .1, .08, .5, "#c9a227", metal=.4)
        cil(0, 0, 1.35, 1.0, .14, "#c9a227", rot=(90, 0, 0), centro=True, metal=.5, rug=.3, v=64); cil(0, -.05, 1.35, .86, .1, "#dff4ff", rot=(90, 0, 0), centro=True, rug=.03, metal=.55, v=64)
        placa([(-.2, -.045), (.1, -.045), (.1, -.13), (.3, 0), (.1, .13), (.1, .045), (-.2, .045)], .05, -.13, 1.52, .05, "#2f9e44"); placa([(.2, -.045), (-.1, -.045), (-.1, -.13), (-.3, 0), (-.1, .13), (-.1, .045), (.2, .045)], -.05, -.13, 1.16, .05, "#e5383b")
    vivo("espelho", e.poe(3.2, 1.3, CH, -4, 1.0))
    pista("pega", 3.2, 1.1, CH + 1.35)
    # carro diplomático e diplomatas
    with novos() as nv:
        carro(-1.05, -.95, "#212529", 0, CH, 1.15); caixa(-.53, -1.25, CH + .5, .03, .03, .3, "#e9edf1", bev=0); caixa(-.42, -1.25, CH + .68, .2, .02, .13, "#ffd43b", bev=0)
    vivo("carro", nv.objs, (-1.05, -.95, CH))
    pessoa(.9, -1.0, corpo="#212529"); pessoa(1.35, -1.1, corpo="#364fc7", cabelo="#a0622d")
    arvore(-1.8, 2.75, .95, cor="#2f8f5b"); pinheiro(2.25, 2.75, .95); arbusto(-4.15, .3); flores(.9, -3.0, 6, "#ffd43b", 14); palmeira(-4.65, -.8, .8, giro=30)


def centro():
    ilha(38, r=5.3)
    caminho([(.1, -3.6), (.1, -.2)], 1.1); caixa(.1, 1.0, CH, 5.0, 2.9, .12, "#f3efe4")
    # congresso: torres gêmeas, cúpula e cuia
    for x in (-.24, .24): caixa(.1 + x, 1.6, CH + .1, .36, .8, 3.4, "#f8f9fa", bev=.03)
    for x in (-.24, .24):
        for k in range(12): caixa(.1 + x, 1.19, CH + .35 + k * .25, .28, .03, .1, "#74b9d8", bev=0, rug=.15)
    caixa(.1, 1.75, CH + 1.5, .5, .4, .25, "#f8f9fa")
    caixa(.1, .95, CH + .1, 4.4, 1.3, .5, "#ffffff", bev=.04); caixa(.1, .3, CH + .18, 4.1, .06, .3, "#5aa9c9", bev=.01, rug=.12)
    bola(-1.35, .95, CH + .55, .62, "#f8f9fa", esc=(1, 1, .72))
    cil(1.55, .95, CH + .6, .3, .42, "#f8f9fa", r2=.82, bev=.03); cil(1.55, .95, CH + 1.0, .74, .04, "#dee2e6", bev=0)
    # livro da Constituição
    with novos() as l:
        caixa(0, 0, 0, .7, .5, .8, "#e9e2cf")
        for s in (-1, 1): caixa(.42 * s, 0, .95, .84, 1.05, .1, "#ffffff", rot=(0, -9 * s, 0), bev=.02); caixa(.42 * s, 0, .90, .9, 1.12, .06, "#2f9e44", rot=(0, -9 * s, 0), bev=.02)
        texto("156-A", 0, .1, 1.12, .3, "#2b3a42", rot=(0, 0, 0), resposta=False); texto("§ 6º", 0, -.2, 1.12, .24, "#e5383b", rot=(0, 0, 0), resposta=False)
    g = l.poe(-2.8, -1.7, CH, 0, 1.1); vivo("livro", g); pista("cf", -2.8, -1.8, CH + 1.1)
    # calendário mensal
    with novos() as c:
        caixa(0, 0, 0, 1.3, .14, 1.15, "#ffffff", bev=.05); caixa(0, -.03, .85, 1.32, .14, .32, "#1c7ed6", bev=.04); texto("MÊS", 0, -.115, 1.0, .24, "#ffffff")
        for i in range(5):
            for j in range(3): caixa(-.46 + i * .23, -.08, .12 + j * .22, .15, .03, .13, "#e5383b" if (i, j) == (4, 0) else "#dbe4ec", bev=.01)
    vivo("calendario", c.poe(3.2, .1, CH, -4)); pista("mensal", 3.2, 0, CH + .65)
    # geladeira 5 anos (base negativa sem correção)
    with novos() as f:
        caixa(0, 0, 0, .95, .8, 1.75, "#d0ebff", bev=.09); caixa(0, -.4, 1.12, .9, .05, .56, "#e7f5ff", bev=.04); caixa(.34, -.46, 1.2, .06, .06, .3, "#868e96", metal=.5)
        with novos() as pt:
            caixa(0, -.4, .06, .9, .05, 1.0, "#e7f5ff", bev=.04); caixa(.34, -.46, .6, .06, .06, .36, "#868e96", metal=.5)
            texto("5", -.08, -.435, .68, .6, "#1c7ed6"); texto("ANOS", -.08, -.435, .28, .2, "#1c7ed6")
        vivo("porta", pt.objs, (-.45, -.4, .06))
    f.poe(2.1, -1.75, CH, -4, 1.0); pista("cinco", 2.1, -2.1, CH + .8)
    # bandeira nacional e jardim
    bandeira(-3.2, 1.6, CH, 3.2, "#2f9e44", 1.3, .85, listra="#ffd43b")
    for x in (-1.5, -.9, 1.1, 1.7): pinheiro(x, -1.0 if x < 0 else -.85, .55)
    arvore(3.3, 1.9); arvore(-2.2, 2.6, .9); arbusto(-4.1, -.2); arbusto(4.1, -.8); flores(-1.2, -2.6, 7, "#ffd43b", 15); flores(.9, -2.6, 7, "#ff6b8b", 16)
    pessoa(-.25, -1.7, corpo="#1c7ed6"); pessoa(.45, -2.3, corpo="#e5383b", cabelo="#a0622d")
