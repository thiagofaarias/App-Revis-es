from pecas import *
from detalhes import *
from veiculos import *


def financeiros():
    ilha(5)
    caminho([(0.2, -3.4), (0.2, .3)], .9)
    # banco com colunas
    caixa(.2, 1.35, CH, 3.7, 2.4, .16, "#e8edf5"); caixa(.2, 1.35, CH + .16, 3.45, 2.2, .14, "#f7f9fc")
    caixa(.2, 1.6, CH + .3, 3.0, 1.5, 1.55, "#1c6fd6")
    caixa(.2, .06, CH, 2.2, .3, .10, "#d5dce6", bev=.02); caixa(.2, .16, CH + .1, 2.0, .24, .10, "#e3e9f1", bev=.02)
    porta(.2, .84, CH + .3, .66, 1.0, moldura="#ffd166", vidro=True, dupla=True, degrau=False)
    for s in (-1, 1): janela(.2 + 1.08 * s, .84, CH + .72, .34, .58, cor="#ffe9b0"); vaso(.2 + 1.62 * s, .1, CH + .0, .95, "#ffffff", alto=True); janelas_lado(1.70, 1.6, CH + .8, 2, 1, .6, 0, .3, .5) if s > 0 else None
    for i in range(16): caixa(-1.42 + i * .216, .235, CH + 1.79, .1, .07, .07, "#e3e9f1", bev=.008)
    for i in range(5):
        x = .2 + (i - 2) * .72
        cil(x, .52, CH + .3, .13, 1.55, "#ffffff"); caixa(x, .52, CH + .3, .34, .34, .1, "#ffffff"); caixa(x, .52, CH + 1.76, .34, .34, .1, "#ffffff")
    caixa(.2, 1.35, CH + 1.85, 3.5, 2.2, .2, "#ffffff", bev=.05)
    prisma(.2, 1.35, CH + 2.05, 2.2, 3.5, .85, "#ffffff", rotz=90); telhas(.2, 1.35, CH + 2.05, 2.16, 3.62, .88, "#1c6fd6", 7, rotz=90)
    for s in (-1, 1): bandeira(.2 + 2.05 * s, .15, CH, 1.7, "#1c6fd6", .5, .32, listra="#ffd43b")
    with novos() as nv:
        cil(.2, .235, CH + 2.4, .335, .1, "#c98a10", rot=(90, 0, 0), centro=True, metal=.5, rug=.3); cil(.2, .22, CH + 2.4, .3, .12, "#ffc93c", rot=(90, 0, 0), centro=True, metal=.5, rug=.3)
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
    poste(-.62, -.35, dois=True); poste(1.02, -.35, dois=True); banco(1.75, -.75, 200); lixeira(1.25, -.72, cor="#1c6fd6"); caixa_correio(-.75, .35); sebe(-1.75, .25, .9); sebe(2.35, .25, .7)
    cancela("cond")
    # TARIFA fora da ilha, numa jangada
    with novos() as n:
        for i in range(5):
            cil(0, -.5 + i * .25, .1, .13, 1.7, "#b07b48", rot=(0, 90, 0), centro=True, rug=.8)
        caixa(0, .05, .2, .85, .5, 1.15, "#8d99a6", bev=.08)
        caixa(0, -.22, .85, .6, .05, .36, "#bff0d4", bev=.02, emis=.2)
        caixa(0, -.24, .55, .5, .1, .08, "#39424e", bev=.02)
        for i in range(6): caixa(-.1 + (i % 3) * .07, -.285, .60 + (i // 3) * .035, .045, .012, .025, "#dfe5ea", bev=0)
        for q in (-.55, .55): cil(q, -.42, .24, .012, .5, "#e9dcb8", v=6, bev=0)
        boia_salva(.52, -.24, .5, .11); caixa(0, .05, 1.35, 1.25, .16, .38, "#ffffff", bev=.05)
        texto("TARIFA", 0, -.05, 1.54, .28, "#39424e", resposta=False)
    vivo("jangada", n.poe(4.75, -.1, 0, 8))
    pista("pega", 4.75, -.1, 1.1)
    # porquinho
    with novos() as p:
        bola(0, 0, .42, .4, "#ff9db5", esc=(1.2, .95, .95)); cil(.5, 0, .44, .14, .14, "#ff7f9f", rot=(0, 90, 0), centro=True)
        for sx in (-.22, .25):
            for sy in (-.18, .18): cil(sx, sy, 0, .08, .2, "#ff7f9f", v=16)
        for sy in (-.17, .17): bola(.28, sy, .76, .1, "#ff7f9f", esc=(.6, 1, 1.2), sub=2)
        caixa(0, 0, .79, .26, .05, .03, "#7a2f44", bev=0); [bola(.40, .17 * q, .56, .04, "#1d1512", sub=2, rug=.15) for q in (-1, 1)]; [bola(.575, .045 * q, .45, .02, "#b5506c", sub=1) for q in (-1, 1)]; anel(-.5, 0, .5, .07, .018, "#ff7f9f", rot=(70, 0, 0)); cil(.02, 0, .86, .1, .03, "#ffc93c", rot=(90, 0, 25), centro=True, metal=.5)
    vivo("porco", p.poe(2.95, 1.0, CH, -40, 1.25))
    arvore(-1.9, 2.75); arvore(2.6, 2.6, .9); arbusto(-4.1, .2); arbusto(1.4, -2.9); flores(-.7, -2.7, 6, "#4dabf7", 3); palmeira(-4.65, -.8, .8, giro=20)
    pessoa(.75, -2.2, corpo="#343a40"); pessoa(.2, -2.4, corpo="#ff922b", cabelo="#5c3a21")


def saude():
    ilha(8)
    caminho([(.3, -3.4), (.3, -1.5)], .9); caminho([(.3, .25), (.3, .32)], .9); avenida("ambul", -2.95, 3.05, -.58, r=.25); faixa(.3, -.58)
    poste(-1.75, .22); poste(2.25, .12); banco(1.5, .25, 0); vaso(-.25, .42, flor="#ffffff"); vaso(.85, .42, flor="#ffffff"); sebe(-1.1, .33, 1.0); lixeira(1.05, .3, cor="#12a37d")
    ambulancia("ambul", 1.6, -.83, 0, CH + .033, .74)
    caixa(.3, 1.5, CH, 3.0, 1.7, 2.1, "#ffffff", bev=.08)
    caixa(-1.05, 1.35, CH, 1.1, 1.75, 1.25, "#12a37d", bev=.08)
    caixa(1.75, 1.35, CH, 1.0, 1.75, 1.25, "#12a37d", bev=.08)
    janelas(.35, .64, CH + 1.3, 3, 1, .75, .5, .42, .42); janelas(-1.05, .47, CH + .45, 2, 1, .45, 0, .3, .45); janelas(1.75, .47, CH + .45, 2, 1, .42, 0, .3, .45)
    janelas_lado(1.82, 1.6, CH + 1.45, 3, 1, .45, 0, .3, .35)
    porta(.35, .63, CH, .74, .84, vidro=True, dupla=True, degrau=False); caixa(.35, .35, CH + .9, 1.3, .62, .1, "#12a37d", bev=.03); caixa(.35, .035, CH + .905, 1.1, .02, .09, "#ffffff", bev=.005); [cil(.35 + .56 * s, .12, CH, .03, .9, "#ffffff", v=14, bev=0) for s in (-1, 1)]
    cil(1.05, 1.85, CH + 2.2, .5, .035, "#5d6670", v=40, bev=.006); anel(1.05, 1.85, CH + 2.24, .42, .018, "#ffffff"); [caixa(1.05 + .13 * s, 1.85, CH + 2.235, .06, .36, .012, "#ffffff", bev=0) for s in (-1, 1)]; caixa(1.05, 1.85, CH + 2.235, .26, .06, .012, "#ffffff", bev=0); ar_cond(-.55, 2.0, CH + 2.22); ar_cond(-1.2, 1.9, CH + 1.25)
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
    n.poe(3.35, 2.0, CH, 0, 1.0); cil(2.35, 1.35, CH, .12, .07, "#1c7ed6", r2=.14, v=22, bev=.012); cil(2.35, 1.35, CH + .055, .1, .025, "#8a5a35", v=18, bev=0); cerca([(2.72, 1.48), (2.72, 2.6)], cor="#ffffff", h=.26)
    caixa(3.4, 1.12, CH + .02, 1.3, .1, .58, "#d9480f", bev=.05); texto("−30%", 3.4, 1.055, CH + .31, .44, "#ffffff")
    with novos() as d:
        bola(0, 0, .3, .2, "#c98a4b", esc=(1.4, .9, .95)); bola(.3, 0, .52, .17, "#c98a4b"); bola(.45, 0, .47, .08, "#f1d2a9"); bola(.53, 0, .5, .035, "#222222", sub=2)
        for sy in (-.13, .13): bola(.24, sy, .56, .08, "#7b4a22", esc=(.6, .5, 1.3), sub=2); bola(.40, sy * .58, .585, .03, "#1d1512", sub=2, rug=.15)
        anel(.2, 0, .42, .13, .025, "#e5383b", rot=(0, 60, 0)); bola(.31, 0, .36, .03, "#ffd43b", sub=2, metal=.5); bola(.52, 0, .42, .03, "#ff8a9a", esc=(1, .8, .5), sub=2)
        for sx in (-.17, .17):
            for sy in (-.09, .09): cil(sx, sy, 0, .05, .2, "#c98a4b", v=12, bev=0)
        with novos() as r: cil(-.33, 0, .46, .035, .26, "#c98a4b", rot=(0, -40, 0), centro=True, v=12, bev=0); bola(-.41, 0, .555, .04, "#f1d2a9", sub=2)
        vivo("rabo", r.objs, (-.25, 0, .36))
    vivo("cao", d.poe(2.5, .72, CH, -60, 1.25))
    pista("pega", 3.4, 1.05, CH + .5)
    # plano funerário: carro escuro com coroa
    carro("carroF", -1.0, -.33, "#343a40", 180, CH + .033, .80, tipo="funeraria")
    pista("fun", -1.0, -.4, CH + .5)
    arvore(-1.9, 2.75); arbusto(-4.15, .3); flores(-.8, -2.6, 6, "#38d9a9", 4); palmeira(-4.65, -.8, .8, giro=33); pedra(-.3, -4.2)


def prognosticos():
    ilha(11)
    caminho([(.3, -3.4), (.3, .3)], .9)
    # cassino com roleta gigante
    cil(.3, 1.4, CH, 1.65, 1.0, "#7a28a8", v=64, bev=.08); cil(.3, 1.4, CH + 1.0, 1.75, .12, "#ffd34d", v=64, metal=.4)
    for i in range(20):
        a = math.radians(i * 18); bola(.3 + 1.72 * math.cos(a), 1.4 + 1.72 * math.sin(a), CH + 1.18, .07, "#fff3bf", sub=2, emis=1.2)
    porta(.3, -.22, CH, .66, .78, cor="#8f1d3f", moldura="#ffd34d", dupla=True, degrau=False); caixa(.3, -1.55, CH + .035, .62, 2.6, .02, "#c2255c", bev=0, rug=.95); caixa(.3, -.42, CH + .92, 1.15, .5, .07, "#ffd34d", bev=.02, metal=.4)
    for i in range(9): bola(-.22 + i * .13, -.68, CH + .95, .028, "#fff3bf", sub=1, emis=1.2)
    for s in (-1, 1):
        for k in range(3): cil(.3 + .42 * s, -.75 - k * .55, CH + .03, .024, .34, "#ffd34d", v=10, bev=0, metal=.5); bola(.3 + .42 * s, -.75 - k * .55, CH + .39, .035, "#ffd34d", sub=2, metal=.5)
        for k in range(2): cil(.3 + .42 * s, -1.02 - k * .55, CH + .30, .014, .54, "#8f1d3f", rot=(90, 0, 0), centro=True, v=8, bev=0)
        vaso(.3 + .78 * s, -.48, alto=True, cor="#ffd34d")
    for k in range(12): a = math.radians(-168 + k * 13 + (26 if k > 5 else 0)); caixa(.3 + 1.655 * math.cos(a), 1.4 + 1.655 * math.sin(a), CH + .22, .04, .30, .50, "#ffd8f0" if k % 2 else "#ffe8a3", rot=(0, 0, math.degrees(a)), bev=.02, rug=.12) if not 4 < k < 7 else None
    poste(-1.15, -1.6, cor="#5a1d80", dois=True); poste(1.55, -1.45, cor="#5a1d80"); banco(-1.35, -1.75, 150)
    # caça-níqueis
    caixa(-1.75, .45, CH, .5, .42, .95, "#e5383b", bev=.07); caixa(-1.75, .24, CH + .5, .4, .03, .26, "#fff6de", bev=.02, emis=.3); [texto("7", -1.87 + i * .12, .222, CH + .63, .17, "#c2255c", resposta=False) for i in range(3)]; caixa(-1.75, .2, CH + .32, .4, .14, .05, "#ffd34d", bev=.015, metal=.4); cil(-1.46, .42, CH + .5, .018, .3, "#cfd6dd", v=8, bev=0, metal=.5); bola(-1.46, .42, CH + .83, .045, "#ffd34d", sub=2); caixa(-1.75, .45, CH + .95, .4, .3, .12, "#ffd34d", bev=.04, emis=.4)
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
    avenida("carro0", -2.95, 3.0, -.68, r=.26); faixa(-.95, -.68); caminho([(-.90, -.02), (-.90, .28)], .42)
    # casa (venda)
    with novos() as n:
        caixa(0, 0, 0, 1.9, 1.5, 1.15, "#fff1d6"); prisma(0, 0, 1.15, 2.25, 1.85, .85, "#d9480f")
        telhas(0, 0, 1.15, 2.25, 1.85, .85, "#d9480f", 6); caixa(0, 0, -.01, 2.0, 1.6, .14, "#c9a37a", bev=.02, rug=.9)
        porta(-.45, -.75, .0, .44, .84, cor="#8a5a35"); caixa(-.45, -.98, .98, .78, .5, .06, "#d9480f", rot=(14, 0, 0), bev=.015); [cil(-.45 + .33 * q, -1.16, 0, .03, .93, "#ffffff", v=12, bev=0) for q in (-1, 1)]
        janela(.42, -.755, .40, .48, .44, floreira="#ff6b8b", veneziana="#2f9e44"); janelas_lado(.96, 0, .4, 2, 1, .62, 0, .4, .42); caixa(.6, .3, 1.4, .28, .28, .75, "#b5442a"); caixa(.6, .3, 2.13, .36, .36, .07, "#e9e2cf", bev=.015); tijolinhos(.6, .158, 1.72, .18, .3, "#d06a4a", 5, 2)
    n.poe(-.45, 1.2, CH); cerca([(-1.62, .12), (-1.12, .12)], h=.26); cerca([(-.68, .12), (.72, .12), (.72, .75)], h=.26); caixa_correio(-1.25, -.02, cor="#d9480f"); flores(.15, .30, 5, "#ff6b8b", 21, .3); poste(.95, -.02); poste(-1.75, -.02)
    # torre em construção (incorporação)
    for k in range(4):
        caixa(1.95, 1.75, CH + k * .72, 1.5, 1.35, .1, "#cfd6dd", bev=.02)
        for sx in (-.65, .65):
            for sy in (-.55, .55): caixa(1.95 + sx, 1.75 + sy, CH + k * .72 + .1, .12, .12, .62, "#e9edf1", bev=.01)
        if k > 1:
            for q in (-1, 1): caixa(1.95 + .72 * q, 1.75, CH + k * .72 + .32, .02, 1.3, .02, "#ff922b", bev=0)
            caixa(1.95, 1.10, CH + k * .72 + .32, 1.46, .02, .02, "#ff922b", bev=0); caixa(1.95, 1.10, CH + k * .72 + .2, 1.46, .02, .02, "#ff922b", bev=0)
        if k < 2: caixa(1.95, 1.75, CH + k * .72 + .1, 1.35, 1.2, .6, "#9a5b2e", bev=.02); janelas(1.95, 1.13, CH + k * .72 + .2, 3, 1, .42, 0, .26, .36)
    caixa(1.95, 1.75, CH + 4 * .72, 1.5, 1.35, .1, "#cfd6dd", bev=.02)
    for q in range(4): cil(3.0 + .09 * (1 if q % 2 else -1), 2.4 + .09 * (1 if q > 1 else -1), CH, .02, 4.05, "#ffb800", v=6, bev=0)
    for q in range(13): caixa(3.0, 2.30, CH + .1 + q * .31, .27, .015, .02, "#ffb800", rot=(0, 48 * (1 if q % 2 else -1), 0), bev=0); caixa(3.10, 2.4, CH + .1 + q * .31, .015, .27, .02, "#ffb800", rot=(48 * (1 if q % 2 else -1), 0, 0), bev=0)
    caixa(3.0, 2.4, CH, .6, .6, .12, "#aeb6bf", bev=.02, rug=.9)
    # canteiro de obras: betoneira, tijolos, areia e cones
    with novos() as bt:
        for q in (-1, 1): caixa(0, .15 * q, 0, .05, .04, .36, "#39424e", bev=.008); cil(-.2, .17 * q, .09, .09, .05, "#23272c", rot=(90, 0, 0), centro=True, v=18, bev=.01)
        with novos() as tb: cil(0, 0, .42, .19, .22, "#ff922b", r2=.23, centro=True, v=26); cil(0, 0, .60, .23, .16, "#ff922b", r2=.12, centro=True, v=26); cil(0, 0, .685, .10, .02, "#5b4a3a", centro=True, v=20, bev=0); [caixa(.215 * math.cos(q * 1.571), .215 * math.sin(q * 1.571), .36, .03, .03, .16, "#d9660a", bev=0) for q in range(4)]
        vivo("beton", tb.objs, (0, 0, .42))
    g = bt.poe(.92, 1.28, CH, 20, 1.0)
    for q in range(12): caixa(3.45 + (q % 3) * .15, 1.55 + (q // 3 % 2) * .09, CH + (q // 6) * .07, .14, .08, .065, ["#c4683f", "#b5532d"][q % 2], bev=.006, rug=.9)
    cil(1.05, .72, CH, .24, .17, "#e3c98f", r2=.03, v=20, bev=0, rug=1); [(cil(qx, qy, CH, .055, .19, "#ff6b1a", r2=.012, v=12, bev=0), cil(qx, qy, CH + .065, .043, .04, "#ffffff", r2=.034, v=12, bev=0)) for qx, qy in ((1.15, .28), (2.75, .55))]
    with novos() as nv:
        for q in range(12): caixa(1.15 + q * .2, 2.4, CH + 4.09, .015, .02, .2, "#ffb800", rot=(0, 45 * (1 if q % 2 else -1), 0), bev=0)
        caixa(2.2, 2.4, CH + 4.2, 2.3, .03, .03, "#ffb800", bev=0); caixa(2.98, 2.24, CH + 3.72, .26, .22, .28, "#ffffff", bev=.03); caixa(2.98, 2.125, CH + 3.80, .2, .02, .14, "#bfe9ff", bev=.01, rug=.12); caixa(1.35, 2.4, CH + 3.18, .34, .2, .16, "#b5532d", bev=.01); caixa(2.25, 2.4, CH + 4.0, 2.5, .12, .08, "#ffb800", bev=.02); caixa(3.5, 2.4, CH + 3.85, .35, .25, .35, "#5b6470"); cil(1.35, 2.4, CH + 3.35, .015, .65, "#39424e", v=8, bev=0)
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
        [cil(.2 * q, .02, .035, .035, .05, "#23272c", rot=(90, 0, 0), centro=True, v=12, bev=0) for q in (-1, 1)]; [caixa(.12 * q, .03, .7, .025, .03, .32, "#cfd6dd", bev=0, metal=.5) for q in (-1, 1)]; caixa(0, 0, .06, .55, .28, .7, "#1098ad", bev=.07); caixa(0, -.15, .15, .5, .03, .06, "#ffffff", bev=0); caixa(0, -.15, .55, .5, .03, .06, "#ffffff", bev=0); anel(0, 0, .82, .12, .03, "#39424e", rot=(90, 0, 0))
    vivo("mala", m.poe(3.1, .35, CH, -14))
    pista("pega", 3.55, .75, CH + 1.1)
    carro("carro0", .5, -.94, "#e5383b", 0, CH + .033, .76); carro("carro1", -1.4, -.42, "#1c7ed6", 180, CH + .033, .76, tipo="perua"); carro("carro2", 1.9, -.42, "#ffc400", 180, CH + .033, .76, tipo="taxi")
    arvore(.55, 2.85, .9); arbusto(-4.3, .2); arbusto(-.1, -2.7); flores(.9, -2.9, 6, "#ffa94d", 6); palmeira(-4.65, -.95, .75, giro=12); pessoa(-1.75, .15, corpo="#2f9e44")


def cooperativas():
    ilha(17, grama="#9acb57")
    # celeiro
    with novos() as n:
        caixa(0, 0, 0, 2.0, 1.9, 1.25, "#d6402b"); prisma(0, 0, 1.25, 2.2, 2.3, .95, "#6b3a22").rotation_euler = (0, 0, math.radians(90))
        for x in (-.96, .96): caixa(x, -.93, 0, .1, .1, 1.25, "#ffffff", bev=.01)
        for i in range(13): caixa(-.90 + i * .15, -.953, .02, .012, .01, 1.22, "#a82c1a", bev=0); caixa(1.003, -.9 + i * .15, .02, .01, .012, 1.22, "#a82c1a", bev=0)
        telhas(0, 0, 1.25, 2.2, 2.3, .95, "#6b3a22", 6, rotz=90); janelas_lado(1.0, .1, .45, 2, 1, .8, 0, .34, .4); cil(0, .2, 2.18, .02, .5, "#39424e", v=8, bev=0)
        with novos() as gv: caixa(0, .2, 2.52, .5, .015, .02, "#39424e", bev=0); placa([(-.16, 0), (.04, 0), (.13, .12), (.10, .2), (.05, .13), (-.05, .10), (-.17, .20)], 0, .2, 2.58, .02, "#e5383b", rot=(90, 0, 0), bev=.004)
        vivo("galo", gv.objs, (0, .2, 2.5))
        caixa(0, -.95, 0, .95, .06, .95, "#ffffff", bev=.01); [caixa(0, -.965, .05 + q * .14, .82, .055, .125, ["#a82c1a", "#b8341f"][q % 2], bev=.006) for q in range(6)]; caixa(0, -.97, .05, .83, .06, .85, "#a82c1a", bev=.01)
        for a in (42, -42): caixa(0, -1.0, .44, 1.1, .04, .07, "#ffffff", rot=(0, a, 0), bev=0)
        cil(0, -.98, 1.55, .24, .08, "#ffffff", rot=(90, 0, 0), centro=True)
    n.poe(.1, 1.55, CH, 0, 1.1)
    for x, h in ((1.75, 2.2), (2.45, 1.8)):
        cil(x, 2.1, CH, .38, h, "#e9edf1", metal=.4, rug=.35); bola(x, 2.1, CH + h, .38, "#cfd6dd", esc=(1, 1, .6), metal=.4, rug=.35)
        for k in range(4): anel(x, 2.1, CH + .3 + k * .45, .385, .02, "#aeb6bf")
    totem("0%", "#2b8a3e", tam=1.0, sub="com associados", tamsub=.25)
    # plantação, cerca, espantalho, fardos, galinheiro e cata-vento
    avenida("trator", -2.85, 1.74, .0, r=.2, bulbo=.46, cor="#c99a62", terra=True); cerca([(2.52, .82), (4.12, .82), (4.12, -.42)], cor="#b0713d", h=.26)
    for q in range(3): caixa(3.3, .55 - q * .38, CH - .01, 1.7, .22, .05, "#9a6a3f", bev=.02, rug=1)
    with novos() as ep:
        cil(0, 0, 0, .025, .8, "#8a5a35", v=8, bev=0); cil(0, 0, .55, .022, .6, "#8a5a35", rot=(0, 90, 0), centro=True, v=8, bev=0); caixa(0, 0, .34, .24, .14, .28, "#1c7ed6", bev=.04, rug=.9)
        for q in (-1, 1): caixa(.2 * q, 0, .49, .22, .11, .11, "#1c7ed6", bev=.03, rug=.9); [cil(.31 * q, .02 * k, .545, .008, .1, "#ffd43b", rot=(20 * k, 90, 0), centro=True, v=5, bev=0) for k in (-1, 0, 1)]
        bola(0, 0, .76, .11, "#e9c68a", sub=3, rug=.9); cil(0, 0, .83, .19, .02, "#c98f3f", v=22, bev=.006, rug=.9); cil(0, 0, .84, .1, .12, "#c98f3f", r2=.07, v=20, bev=.02, rug=.9); [bola(.04 * q, -.1, .78, .014, "#23272d", sub=1) for q in (-1, 1)]
    vivo("espanta", ep.poe(2.42, -.32, CH, 10))
    for fx, fy, fz, fr in ((1.62, 1.2, .16, 0), (1.62, 1.55, .16, 0), (1.62, 1.38, .44, 0)): cil(fx, fy, CH + fz, .17, .34, "#e2b84f", rot=(90, 0, 90), centro=True, v=22, bev=.03, rug=1); cil(fx, fy, CH + fz, .174, .03, "#b5842c", rot=(90, 0, 90), centro=True, v=22, bev=0, rug=1); cil(fx + .172, fy, CH + fz, .11, .006, "#c99a3a", rot=(90, 0, 90), centro=True, v=18, bev=0, rug=1)
    for q in range(3):
        a = q * 2.094 + .5; bx, by = -1.55 + .2 * math.cos(a), 2.35 + .2 * math.sin(a); o = cil((bx - 1.55) / 2, (by + 2.35) / 2, CH + .87, .02, 1.78, "#8a949e", centro=True, v=6, bev=0); o.rotation_euler = Vector((-1.55 - bx, 2.35 - by, 1.76)).to_track_quat("Z", "Y").to_euler()
    for q in range(3): caixa(-1.55, 2.35, CH + .45 + q * .45, .24 - q * .06, .24 - q * .06, .018, "#8a949e", bev=0)
    with novos() as cv:
        for q in range(8): a = q * 45; placa([(.05, -.035), (.42, -.085), (.42, .085), (.05, .035)], -1.55, 2.18, CH + 1.78, .012, ["#ffffff", "#e5383b"][q % 2], rot=(90, -a, 0), bev=0)
        cil(-1.55, 2.17, CH + 1.78, .05, .05, "#e5383b", rot=(90, 0, 0), centro=True, v=14, bev=.008)
    vivo("catav", cv.objs, (-1.55, 2.18, CH + 1.78)); cil(-1.55, 2.32, CH + 1.78, .02, .3, "#8a949e", rot=(90, 0, 0), centro=True, v=8, bev=0)
    for gi, (gx, gy, gr) in enumerate(((-3.75, -.75, 30), (-1.15, .74, 200), (1.45, -1.0, 100))):
        with novos() as g:
            bola(0, 0, .15, .11, "#ffffff", esc=(1.25, .9, .95), sub=3, rug=.9); placa([(0, 0), (-.10, .14), (-.17, .10), (-.13, 0)], -.08, 0, .16, .06, "#f1ece2", bev=.015); [cil(.01, .04 * q, .0, .009, .07, "#ff922b", v=6, bev=0) for q in (-1, 1)]; [bola(-.01, .09 * q, .15, .065, "#f1ece2", esc=(1.3, .35, .8), sub=2, rug=.9) for q in (-1, 1)]
            with novos() as cb: bola(.12, 0, .27, .06, "#ffffff", sub=2, rug=.9); cil(.09, 0, .22, .045, .1, "#ffffff", rot=(0, 28, 0), centro=True, v=12, bev=0); cil(.19, 0, .265, .02, .05, "#ff922b", r2=.003, rot=(0, 90, 0), centro=True, v=8, bev=0); [bola(.10 + .025 * q, 0, .325, .018, "#e5383b", sub=1) for q in (-1, 0, 1)]; bola(.165, 0, .235, .015, "#e5383b", sub=1); [bola(.145, .042 * q, .285, .010, "#1d1512", sub=1) for q in (-1, 1)]
            vivo("bico%d" % gi, cb.objs, (.06, 0, .20))
        vivo("gal%d" % gi, g.poe(gx, gy, CH, gr))
    for i in range(6):
        for j in range(3):
            x, y = 2.6 + i * .28, .55 - j * .38
            ao_vento([cil(x, y, CH, .018, .46, "#51a63a", v=7, bev=0), bola(x, y - .03, CH + .34, .05, "#ffd43b", esc=(.8, .8, 1.9), sub=2), bola(x, y, CH + .50, .035, "#e9c46a", esc=(.8, .8, 2.), sub=1)] + [placa([(0, -.022), (.16, 0), (0, .022)], x, y, CH + .16 + .1 * q, .008, "#58b04a", rot=(0, -38, q * 130 + i * 40), bev=0) for q in range(3)], CH, .6, 1.)
    # roda de associados com carimbo zero
    cil(-.35, -1.78, CH - .01, 1.2, .045, "#f3e3c0", v=64, bev=0, rug=.9); anel(-.35, -1.78, CH + .035, 1.08, .016, "#2b8a3e")
    with novos() as nv:                          # sacas e caixote de colheita no meio da roda, giram com ela
        for i in range(3): a = i * 2.094; bola(-.35 + .2 * math.cos(a), -1.78 + .2 * math.sin(a), CH + .17, .17, "#d9a35b", esc=(1, .9, 1.15), sub=3, rug=.95); cil(-.35 + .2 * math.cos(a), -1.78 + .2 * math.sin(a), CH + .33, .04, .08, "#c08a45", r2=.08, v=14, bev=0, rug=.95)
        bola(-.35, -1.78, CH + .46, .13, "#ff922b", sub=3, rug=.8); cil(-.35, -1.78, CH + .57, .015, .06, "#2f9e44", v=8, bev=0)
    vivo("roda", nv.objs, (-.35, -1.78, CH)); pista("roda", -.35, -1.78, CH + .5)
    z = balanca()
    bola(-2.75, -2, z + .32, .33, "#d9a35b", esc=(1, .85, 1.1), rug=.9); cil(-2.75, -2, z + .62, .09, .16, "#c08a45", r2=.17, rug=.9)
    cancela("yes")
    # mochila de créditos atravessando
    with novos() as m:
        caixa(0, 0, 0, .52, .34, .62, "#2f9e44", bev=.13); caixa(0, -.18, .08, .36, .1, .26, "#51cf66", bev=.05); anel(0, 0, .66, .09, .025, "#1e6b2e", rot=(90, 0, 0)); cil(0, -.24, .21, .1, .04, "#ffd34d", rot=(90, 0, 0), centro=True, metal=.4)
    vivo("mochila", m.poe(1.2, -2.5, CH, 10, 1.0))
    pista("mochila", 1.2, -2.5, CH + .45)
    # livro de opção
    caixa(3.35, 1.35, CH, .5, .4, .72, "#8a5a35")
    with novos() as l:
        for s in (-1, 1): caixa(.33 * s, 0, 0, .66, .85, .08, "#ffffff", rot=(0, -8 * s, 0), bev=.02); caixa(.33 * s, 0, -.03, .7, .9, .05, "#1c6fd6", rot=(0, -8 * s, 0), bev=.02)
        texto("OPÇÃO", 0, .02, .13, .27, "#e5383b", rot=(0, 0, 0))
    gl = l.poe(3.35, 1.3, CH + .85, 0); gl.rotation_euler = (math.radians(38), 0, 0); vivo("livro", gl)
    pista("pega", 3.35, 1.2, CH + 1.0)
    trator("trator", -1.6, -.2, 0, CH + .033, .74)
    arvore(-2.3, 2.75, .9); arbusto(-4.2, .55); poste(-1.35, .75); flores(.9, -3.4, 6, "#ffd43b", 7); palmeira(-4.65, -.9, .75, giro=22); pedra(4.75, -.8)


def bares():
    ilha(20)
    caminho([(.2, -3.4), (.2, -2.42)], .9); caminho([(.2, -.58), (.2, .22)], .9); avenida("moto", -1.5, 2.42, -1.44, r=.2, bulbo=.42); faixa(.2, -1.44, .82, .5)
    moto("moto", 1.2, -1.64, "#1d2126", 0, CH + .033, .95)
    caixa(.2, 1.6, CH, 3.3, 1.7, 1.7, "#fff1d6", bev=.07); caixa(.2, 1.6, CH + 1.7, 3.45, 1.85, .16, "#d9382f")
    caixa(.2, 1.6, CH - .01, 3.42, 1.82, .22, "#b5532d", bev=.02, rug=.9); tijolinhos(-.85, .738, CH + .26, .9, .1, "#d9a37a", 6, 3); tijolinhos(1.25, .738, CH + 1.15, .9, .2, "#d9a37a", 6, 4)
    porta(.2, .74, CH, .66, .98, cor="#8c2a1f", dupla=True); caixa(.2, .70, CH + .55, .5, .08, .34, "#ffe8a3", bev=.015, rug=.12)
    for q in range(17): bola(-1.42 + q * .2025, .10, CH + 1.06 - .05 * abs(math.sin(q * math.pi / 4)), .028, ["#fff3bf", "#ffd43b", "#ff8787", "#74c0fc"][q % 4], sub=1, emis=1.3)
    cil(1.45, 2.0, CH + 1.85, .11, .55, "#b5532d", v=18, rug=.9); cil(1.45, 2.0, CH + 2.4, .14, .05, "#7a3a1f", v=18, bev=.01); ar_cond(-1.05, 1.3, CH + 1.86)
    # lousa do dia, vasos, barril e lixeira
    with novos() as lo: caixa(0, -.05, 0, .46, .03, .66, "#8a5a35", rot=(-9, 0, 0), bev=.01); caixa(0, -.068, .06, .38, .02, .52, "#2b3a36", rot=(-9, 0, 0), bev=0); caixa(0, .09, 0, .46, .03, .62, "#8a5a35", rot=(12, 0, 0), bev=.01); texto("HOJE", 0, -.055, .47, .12, "#ffffff", rot=(81, 0, 0), resposta=False); [caixa(-.03 * (q % 2), -.093 + q * .013, .33 - q * .085, .26 - .05 * (q % 2), .008, .022, "#ffd43b" if q == 0 else "#e9edf1", rot=(-9, 0, 0), bev=0) for q in range(3)]
    lo.poe(.98, -.35, CH, -12); vaso(-1.52, .48, flor="#ff6b8b"); vaso(1.95, .48, flor="#ffd43b"); lixeira(-.45, .45); poste(-2.35, -.35); poste(2.85, -.3)
    for q in range(2): cil(2.32, 1.15 + q * .5, CH, .17, .4, "#a8703f", v=22, bev=.03, rug=.8); [cil(2.32, 1.15 + q * .5, CH + .07 + k * .24, .178, .03, "#5b6470", v=22, bev=0, metal=.4) for k in (0, 1)]
    caixa(.2, .74, CH, .02, .02, .02, "#8c2a1f"); janelas(-.85, .74, CH + .42, 1, 1, 0, 0, .85, .6, cor="#ffe8a3"); janelas(1.25, .74, CH + .42, 1, 1, 0, 0, .85, .6, cor="#ffe8a3")
    toldo(.2, .78, CH + 1.42, 3.3, .85, "#d9382f", n=10); janelas_lado(1.87, 1.6, CH + .5, 2, 1, .7, 0, .45, .5, cor="#ffe8a3")
    # hambúrguer gigante no teto
    with novos() as h:
        cil(0, 0, 0, .62, .2, "#e8a04a", bev=.08); cil(0, 0, .2, .68, .1, "#69b34c", bev=.03); cil(0, 0, .3, .63, .18, "#7a4322", bev=.07); caixa(0, 0, .48, 1.0, 1.0, .05, "#ffc93c", rot=(0, 0, 30), bev=.01); bola(0, 0, .52, .64, "#e8a04a", esc=(1, 1, .62))
        for i in range(7): bola(.62 * math.cos(i * .9), .62 * math.sin(i * .9), .22, .12, "#7cc65a", esc=(1.2, 1.2, .35), rot=(0, 0, i * 50), sub=2, rug=.7); bola(.52 * math.cos(i * .9 + .4), .52 * math.sin(i * .9 + .4), .34, .09, "#e5383b", esc=(1.2, 1.2, .4), sub=2, rug=.3) if i % 2 else None
        for i in range(14): bola(.4 * math.cos(i * 2.4) * (.4 + i * .06), .4 * math.sin(i * 2.4) * (.4 + i * .06), .87 - i * .012, .035, "#fff1d6", esc=(1, .6, .5), sub=2)
    vivo("burger", h.poe(.2, 1.4, CH + 1.86, 0, 1.15))
    totem("−40%", "#c92a2a", tam=.82)
    # mesas
    for x, y, c in ((-1.35, -.34, "#d9382f"), (1.85, -.30, "#ffb84d")):
        cil(x, y, CH - .01, .16, .05, "#5b6470", v=24); cil(x - .2, y - .08, CH + .54, .11, .015, "#ffffff", v=22, bev=0); bola(x - .2, y - .08, CH + .565, .06, ["#e8a04a", "#69b34c"][x > 0], esc=(1, 1, .6), sub=2); cil(x + .2, y - .1, CH + .54, .035, .12, "#ff922b", r2=.045, v=16, bev=0, rug=.1); cil(x + .12, y + .2, CH + .54, .035, .12, "#ff922b", r2=.045, v=16, bev=0, rug=.1)
        cil(x, y, CH, .05, .5, "#5b6470", v=12); cil(x, y, CH + .48, .42, .06, "#ffffff"); cil(x, y, CH + .54, .03, .95, "#e9edf1", v=10); vivo("sol%d" % (x > 0), [cil(x, y, CH + 1.35, .8, .38, c, r2=.03, v=10, bev=.01)], (x, y, CH + 1.35))
        for s in (-1, 1): cil(x + .60 * s, y, CH + .20, .14, .04, "#8a5a35", v=20); [cil(x + .60 * s + .09 * math.cos(k * 2.094), y + .09 * math.sin(k * 2.094), CH, .016, .21, "#39424e", v=6, bev=0) for k in range(3)]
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
    caminho([(-.2, -3.4), (-.2, -1.52)], .9); caminho([(-.2, .22), (-.2, .36)], .9); avenida("carro", -2.9, 2.75, -.62, r=.25); faixa(-.2, -.62)
    carro("carro", 1.4, -.87, "#ffc400", 0, CH + .033, .76, tipo="taxi"); carro("carrob", -1.6, -.37, "#e64980", 180, CH + .033, .76)
    # piscina com espreguiçadeiras e boia
    caixa(-2.35, .72, CH - .02, 1.45, 1.0, .09, "#f4efe2", bev=.02, rug=.9); caixa(-2.35, .72, CH + .05, 1.14, .68, .035, "#38c5e8", bev=.03, rug=.10); [caixa(-2.72 + q * .25, .72, CH + .078, .10, .5, .004, "#7fe0f5", rot=(0, 0, 12 * q), bev=0, rug=.11) for q in range(4)]
    with novos() as bo: anel(0, 0, .0, .12, .045, "#ff6b8b"); [bola(.12 * math.cos(q * 1.571), .12 * math.sin(q * 1.571), 0, .05, "#ffffff", sub=2) for q in range(4)]
    vivo("boia", bo.poe(-2.55, .80, CH + .10)); cil(-1.78, 1.08, CH + .05, .015, .34, "#cfd6dd", v=8, bev=0, metal=.6); cil(-1.78, .98, CH + .05, .015, .34, "#cfd6dd", v=8, bev=0, metal=.6)
    for q in range(2):
        with novos() as es: caixa(.08, 0, .10, .46, .22, .03, "#ffffff", bev=.01); caixa(-.23, 0, .14, .26, .22, .03, "#ffffff", rot=(0, 42, 0), bev=.01); caixa(.1, 0, .125, .4, .18, .025, ["#e8590c", "#1c7ed6"][q], bev=.01, rug=.9); [caixa(.24 * k, .08 * j, 0, .025, .025, .1, "#cfd6dd", bev=0) for k in (-1, 1) for j in (-1, 1)]
        es.poe(-3.45 + q * .02, .52 + q * .36, CH, 0)
    # hotel
    caixa(-.2, 1.6, CH, 2.3, 1.6, 2.7, "#f7b733", bev=.08); caixa(-.2, 1.6, CH + 2.7, 2.45, 1.75, .16, "#ffffff")
    caixa(-.2, 1.6, CH - .01, 2.42, 1.72, .16, "#d98b1a", bev=.02); [caixa(-.2, .775, CH + .86 + q * .56, 2.32, .05, .05, "#ffffff", bev=.01) for q in range(3)]
    for i in range(4):
        for k in range(3): bx, bz = -.98 + i * .52, CH + .98 + k * .56; caixa(bx, .70, bz - .03, .40, .20, .035, "#ffffff", bev=.008); [cil(bx - .17 + q * .085, .61, bz, .008, .15, "#ffffff", v=6, bev=0) for q in range(5)]; caixa(bx, .61, bz + .145, .38, .02, .02, "#e8590c", bev=0); (bola(bx - .1 + .1 * (i % 3), .66, bz + .05, .045, ["#ff6b8b", "#ffd43b", "#51cf66"][(i + k) % 3], sub=1) if (i + k) % 2 == 0 else None)
    janelas(-.2, .79, CH + 1.0, 4, 3, .52, .56, .3, .36); janelas_lado(.96, 1.6, CH + 1.0, 3, 3, .48, .56, .28, .36)
    porta(-.2, .78, CH, .70, .80, vidro=True, dupla=True, moldura="#ffd166"); caixa(-.2, .40, CH + .045, .5, .62, .012, "#c92a2a", bev=0, rug=.95); [vaso(-.2 + .66 * q, .50, alto=True, cor="#ffffff") for q in (-1, 1)]; [cil(-.2 + .7 * q, .26, CH, .022, .92, "#ffd166", v=10, bev=0, metal=.4) for q in (-1, 1)]; poste(-1.55, .16, dois=True); poste(1.35, -.02, dois=True); toldo(-.2, .82, CH + .92, 1.5, .6, "#e8590c", n=6)
    for i, l in enumerate("HOTEL"):
        caixa(-.96 + i * .38, 1.05, CH + 2.86, .34, .12, .44, "#e8590c", bev=.04); [bola(-.96 + i * .38 + .13 * a, .985, CH + 2.90 + .36 * b, .016, "#fff3bf", sub=1, emis=1.5) for a in (-1, 1) for b in (0, 1)]; texto(l, -.96 + i * .38, .97, CH + 3.08, .33, "#ffffff", resposta=False)
    # roda-gigante
    cx, cy, cz = 2.8, 1.85, CH + 1.85
    for s in (-1, 1):
        for a in (-20, 20):
            cil(cx + .34 * (1 if a > 0 else -1), cy + .3 * s, cz - .92, .05, 1.96, "#ffffff", rot=(0, -a, 0), centro=True, v=12)
    with novos() as nv:
        for s in (-1, 1): anel(cx, cy + .14 * s, cz, 1.45, .045, "#f06595", rot=(90, 0, 0))
        for i in range(10):
            a = math.radians(i * 36)
            [bola(cx + 1.45 * math.cos(a + q), cy - .19, cz + 1.45 * math.sin(a + q), .032, ["#fff3bf", "#ffd43b"][q > 0], sub=1, emis=1.5) for q in (0, .314)]; caixa(cx + .72 * math.cos(a), cy, cz + .72 * math.sin(a) - .025, 1.4, .05, .05, "#ffd6e4", rot=(0, -i * 36, 0), bev=0)
    vivo("roda", nv.objs, (cx, cy, cz))
    for i in range(10):
        a = math.radians(i * 36)
        c = ["#e5383b", "#ffd43b", "#1c7ed6", "#2fb344", "#9c36b5"][i % 5]
        px, pz = cx + 1.45 * math.cos(a), cz + 1.45 * math.sin(a)
        vivo("cab%d" % i, [bola(px, cy, pz - .22, .19, c, esc=(1, 1, .72), sub=3), cil(px, cy, pz - .17, .195, .05, "#ffffff", centro=True, bev=0, v=24), cil(px, cy, pz + .04, .21, .07, c, r2=.03, centro=True, bev=0, v=20)] + [cil(px + .15 * q, cy, pz - .06, .012, .2, "#ffffff", centro=True, v=6, bev=0) for q in (-1, 1)], (cx, cy, cz))
    cil(cx, cy, cz, .18, .5, "#ffd43b", rot=(90, 0, 0), centro=True)
    pista("parque", cx, cy - .4, cz); caixa(cx, cy, CH, 1.7, .95, .08, "#e9d9f2", bev=.02, rug=.9); caixa(cx + .95, cy - .72, CH, .42, .4, .62, "#f06595", bev=.04); prisma(cx + .95, cy - .72, CH + .62, .56, .54, .26, "#ffd43b"); caixa(cx + .95, cy - .93, CH + .28, .28, .03, .2, "#ffe8a3", bev=.01, rug=.12); cerca([(cx - .95, cy - .62), (cx + .62, cy - .62)], h=.22, cor="#ffd6e4")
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
            for sy in (-.2, .2): cil(sx, sy, .1, .1, .07, "#2a2f36", rot=(90, 0, 0), centro=True, v=20); cil(sx, sy * 1.2, .1, .05, .03, "#cfd6dd", rot=(90, 0, 0), centro=True, v=14, bev=0)
        for sx in (-.38, .38):
            for sy in (-.23, .23): cil(sx, sy, .3, .016, .68, "#cfd6dd", v=8, bev=0, metal=.5)
        caixa(-.12, .05, .8, .26, .3, .07, "#ffffff", bev=.02); caixa(-.12, .05, .87, .24, .28, .06, "#ffd6e4", bev=.02)
    vivo("carrinho", k.poe(1.35, .40, CH, 0, .82))
    pista("forn", 1.35, .35, CH + .5)
    pessoa(.18, -.8, corpo="#2f9e44"); pessoa(-.3, -2.2, corpo="#e8590c")
    with novos() as m:
        [cil(.11 * q, .02, .03, .03, .04, "#23272c", rot=(90, 0, 0), centro=True, v=12, bev=0) for q in (-1, 1)]; [caixa(0, -.103, .12 + q * .12, .3, .012, .03, "#7a2890", bev=0) for q in range(3)]; caixa(0, 0, .05, .34, .2, .42, "#9c36b5", bev=.05); anel(0, 0, .5, .08, .02, "#39424e", rot=(90, 0, 0))
    vivo("mala", m.poe(.08, -2.25, CH, 10))
    arvore(-2.05, 2.75, .9); arbusto(-4.15, .3); flores(.7, -2.9, 6, "#ff8cc3", 9); palmeira(-4.65, -.8, .85, giro=15)


def transporte():
    ilha(26, r=5.35)
    # rodovia ao fundo, trilho urbano na frente; os dois passam pelos morros
    estrada(-4.05, 4.1, .15, 1.08)
    for x, l in ((-4.05, -1), (4.1, 1)): tunel(x, -.42, l, alt=1.5, raio=1.42, prof=.80, bocas=[(.15, 1.12, 1.55), (-1.05, .74, 1.5)]); pinheiro(x + l * .35, .25, .5, z=CH + 1.15); pinheiro(x + l * .5, -.7, .42, z=CH + 1.05)
    with novos() as nv:
        onibus("onibusx", -.75, -.12, "#1098ad", 0, CH + .033, .86)
        with novos() as pl: caixa(-.75, -.12, CH + .97, 1.2, .08, .34, "#ffffff", bev=.04); texto("−40%", -.75, -.165, CH + 1.145, .32, "#0b7285")
    pai = pecas.VIVOS["onibusx"]; [setattr(o, "parent", pecas.VIVOS["onibusx_c"]) or setattr(o, "matrix_parent_inverse", (pai.matrix_basis).inverted()) for o in pl.objs]
    for k in list(pecas.VIVOS):
        if k.startswith("onibusx"): pecas.VIVOS[k.replace("onibusx", "onibus")] = pecas.VIVOS.pop(k)
    carro("carro", 1.4, .43, "#e64980", 180, CH + .033, .78); pista("onibus", -.75, -.3, CH + 1.15)
    # terminal
    caixa(.6, 2.0, CH, 3.0, 1.1, .85, "#e3fafc", bev=.06); porta(.6, 1.44, CH, .62, .70, vidro=True, dupla=True, degrau=False); janelas(-.35, 1.44, CH + .22, 2, 1, .5, 0, .38, .42); janelas(1.55, 1.44, CH + .22, 2, 1, .5, 0, .38, .42)
    placa([(-1.8, 0), (1.8, 0), (1.55, .42), (.6, .72), (-.6, .72), (-1.55, .42)], .6, 2.0, CH + .85, 1.5, "#1098ad", bev=.05)
    caixa(.6, 1.24, CH + 1.02, 1.3, .06, .26, "#ffffff", bev=.03); texto("TERMINAL", .6, 1.20, CH + 1.15, .19, "#0b7285", resposta=False); cil(.6, 1.22, CH + 1.45, .13, .04, "#ffffff", rot=(90, 0, 0), centro=True, v=28)
    with novos() as rl: caixa(.6, 1.19, CH + 1.45, .012, .008, .09, "#e5383b", bev=0)
    vivo("ponteiro", rl.objs, (.6, 1.19, CH + 1.45)); caixa(.6, 1.98, CH - .02, 3.3, 1.5, .06, "#d9dfe3", bev=.015, rug=.9)
    # ponto de ônibus, plataforma do trem, postes e bancos
    with novos() as pt:
        caixa(0, 0, 0, 1.15, .5, .05, "#d9dfe3", bev=.012); [cil(.5 * q, .16, .05, .022, .86, "#39424e", v=8, bev=0) for q in (-1, 1)]; caixa(0, .02, .9, 1.2, .55, .05, "#15aabf", rot=(-5, 0, 0), bev=.02); caixa(0, .18, .16, .96, .015, .62, "#c5eef5", bev=0, rug=.1); caixa(-.08, .06, .22, .66, .16, .035, "#b0713d", bev=.01); [caixa(-.08 + .27 * q, .06, .05, .03, .12, .17, "#39424e", bev=0) for q in (-1, 1)]; caixa(.62, -.12, .05, .025, .025, .95, "#39424e", bev=0); caixa(.62, -.13, .82, .2, .03, .2, "#1098ad", bev=.02); caixa(.62, -.15, .88, .11, .012, .08, "#ffffff", bev=.01)
    pt.poe(2.72, 1.05, CH, 0); caixa(-.4, -1.62, CH - .01, 2.3, .34, .09, "#d9dfe3", bev=.015, rug=.9); caixa(-.4, -1.475, CH + .082, 2.3, .05, .006, "#ffd43b", bev=0); banco(-1.05, -1.68, 180, z=CH + .08, e=.85); poste(.55, -1.66, h=1.1); lixeira(.28, -1.7, z=CH + .08, cor="#0b7285"); poste(-1.45, .92); poste(1.95, .92)
    # trem urbano na frente
    for q in (-.2, .2): caixa(0, -1.05 + q, CH + .02, 8.1, .045, .06, "#aeb6bf", metal=.6, bev=0, rug=.3)
    for i in range(27): caixa(-4.0 + i * .31, -1.05, CH - .01, .1, .62, .045, "#8a5a35", bev=0, rug=.95)
    caixa(0, -1.05, CH - .02, 8.1, .74, .035, "#b3aa98", bev=0, rug=1); trem("tremx", -.65, -1.05, z=CH + .08)
    with novos() as pl: caixa(-.95, -1.05, CH + .98, 1.0, .08, .33, "#ffffff", bev=.04); texto("−100%", -.95, -1.10, CH + 1.15, .29, "#c92a2a")
    pai = pecas.VIVOS["tremx"]; [setattr(o, "parent", pecas.VIVOS["tremx_c"]) or setattr(o, "matrix_parent_inverse", (pai.matrix_basis).inverted()) for o in pl.objs]
    for k in list(pecas.VIVOS):
        if k.startswith("tremx"): pecas.VIVOS[k.replace("tremx", "trem")] = pecas.VIVOS.pop(k)
    pista("trem", -.65, -1.3, CH + .95)
    totem("−40%", "#0b7285", tam=.62, sub="ou −100% na cidade", tamsub=.2)
    # avião regional
    turboelice("aviao", 2.55, 1.6, CH + 3.0, (-8, -10, 14))
    for x, y, z, r in ((1.3, 2.2, 3.1, .28), (1.6, 2.2, 3.2, .36), (1.95, 2.2, 3.08, .26), (3.7, 2.1, 2.35, .22), (3.95, 2.1, 2.42, .28)): bola(x, y, z, r, "#ffffff", sub=3, rug=1, coat=0)
    pista("aereo", 2.55, 1.4, CH + 3.0)
    # base: bilhete
    z = balanca()
    with novos() as b:
        caixa(0, 0, 0, .95, .07, .52, "#ffe066", bev=.04); caixa(-.1, -.05, .12, .5, .02, .06, "#8a6d00", bev=0); caixa(-.1, -.05, .28, .5, .02, .06, "#8a6d00", bev=0); caixa(.3, -.05, .06, .03, .02, .4, "#8a6d00", bev=0)
    b.poe(-2.75, -1.95, z + .02, 0)
    # duas cancelas numa só pista: aqui o sinal é condicional (depende do modal)
    cancela("cond")
    # barca urbana na água, com píer
    balsa("barca", 4.35, -4.15, 24); pier(2.6, -3.55, 24, 1.25, .5)
    pista("pega", 4.35, -4.2, .5)
    arvore(-1.75, 2.85, .9); arbusto(-3.9, 1.15, .8); flores(.7, -2.8, 6, "#3bc9db", 10); palmeira(-4.4, -2.0, .75, giro=8); pessoa(1.75, -1.75, corpo="#f59f00"); pessoa(.7, 1.0, corpo="#e5383b")


def agencia():
    ilha(29)
    caminho([(.2, -3.4), (.2, .2)], .9)
    # loja
    caixa(.1, 1.5, CH, 2.5, 1.5, 1.45, "#fff0f6", bev=.07); caixa(.1, 1.5, CH + 1.45, 2.65, 1.65, .15, "#e64980")
    caixa(.1, 1.5, CH - .01, 2.62, 1.62, .15, "#c2255c", bev=.02); porta(.62, .74, CH, .54, .92, cor="#a61e4d", vidro=True); janela(-.5, .74, CH + .30, 1.0, .66, cor="#fff3bf", floreira="#ffd43b")
    for q, c in enumerate(("#4dabf7", "#ff922b", "#51cf66")): caixa(-.82 + q * .32, .685, CH + .40, .24, .012, .33, c, bev=.01); bola(-.82 + q * .32 + .05, .678, CH + .62, .04, "#fff3bf", esc=(1, .2, 1), sub=2); placa([(-.10, 0), (.10, 0), (.02, .12), (-.03, .07)], -.82 + q * .32, .675, CH + .42, .01, "#ffffff", bev=0)
    janelas_lado(1.36, 1.5, CH + .42, 2, 1, .62, 0, .4, .5); vaso(1.18, .52, flor="#f783ac"); vaso(-1.22, .52, flor="#f783ac"); caixa(.1, .70, CH + 1.03, 1.9, .05, .19, "#ffffff", bev=.03); texto("VIAGENS", .1, .668, CH + 1.125, .15, "#d6336c", resposta=False)
    poste(-1.75, -.15, dois=True, cor="#7a1f48"); poste(1.95, -.1, dois=True, cor="#7a1f48"); banco(1.35, -1.75, 200); banco(-.72, -.85, 95); lixeira(1.75, -1.5, cor="#d6336c")
    # placa de destinos
    cil(-1.85, .62, CH, .035, 1.45, "#8a5a35", v=12, rug=.8); bola(-1.85, .62, CH + 1.47, .05, "#ffd43b", sub=2)
    for q, (tx, c, gz) in enumerate((("PRAIA", "#4dabf7", 8), ("SERRA", "#51cf66", 172), ("CIDADE", "#ff922b", -14))):
        with novos() as pl: placa([(-.05, -.075), (.42, -.075), (.50, 0), (.42, .075), (-.05, .075)] if gz < 90 else [(.05, -.075), (-.42, -.075), (-.50, 0), (-.42, .075), (.05, .075)], 0, -.045, 0, .03, c, bev=.008); texto(tx, .2 if gz < 90 else -.2, -.066, 0, .1, "#ffffff", resposta=False)
        pl.poe(-1.85, .62, CH + 1.28 - q * .2, gz if gz < 90 else 8); toldo(.1, .76, CH + 1.24, 2.5, .72, "#e64980", n=8)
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
        for s in (-.5, .5): cil(s, 0, .08, .1, .1, "#2a2f36", rot=(90, 0, 0), centro=True, v=20); [caixa(s * 1.25, -.19, .22 + 1.12 * q, .2, .2, .16, "#0c8599", bev=.05) for q in (0, 1)]
        for q in (-.34, .34): caixa(q, -.285, .95, .12, .05, .1, "#ffd43b", bev=.02, metal=.4)
        placa([(-.13, -.08), (.13, -.08), (.13, .08), (-.13, .08)], .30, -.305, .60, .02, "#ffffff", bev=.01); texto("RIO", .30, -.32, .60, .1, "#1c7ed6", resposta=False); placa([(0, .13), (.04, .04), (.13, .04), (.06, -.02), (.08, -.11), (0, -.05), (-.08, -.11), (-.06, -.02), (-.13, .04), (-.04, .04)], -.28, -.305, 1.2, .02, "#ffd43b", bev=0)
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
            if k == 2 and i % 2 == 0: cil(cx + (rx + .13) * math.cos(a), cy + (ry + .13) * math.sin(a), CH + 1.05, .014, .22, "#e9edf1", v=6, bev=0)
            if k == 0 and i % 2 == 0: caixa(cx + (rx - .17) * math.cos(a), cy + (ry - .17) * math.sin(a), CH + .02, .04, .5, .2, ["#ffd43b", "#e5383b", "#2fb344", "#1c7ed6"][i // 2 % 4], rot=(0, 0, math.degrees(a)), bev=.006, emis=.15)
            caixa(cx + rx * math.cos(a), cy + ry * math.sin(a), CH, .36, .3, .42 + k * .34, ["#4263eb", "#ffffff"][i // 3 % 2] if k < 2 else "#364fc7", rot=(0, 0, math.degrees(a)), bev=.02)
    caixa(cx, cy - .1, CH + .02, 2.9, 1.75, .06, "#2f9e44", bev=.02)
    for i in range(3): caixa(cx - .96 + i * .96, cy - .1, CH + .035, .48, 1.72, .055, "#40b858", bev=0)
    caixa(cx, cy - .1, CH + .055, .03, 1.66, .05, "#ffffff", bev=0); anel(cx, cy - .1, CH + .095, .3, .018, "#ffffff")
    for s in (-1, 1):
        for a, b, w, h in ((1.41, 0, .03, 1.66), (1.13, 0, .025, .95), (1.29, 0, .025, .55)): caixa(cx + a * s, cy - .1, CH + .055, w, h, .05, "#ffffff", bev=0)
        for q in (-1, 1): caixa(cx + 1.27 * s, cy - .1 + .475 * q, CH + .055, .3, .025, .05, "#ffffff", bev=0); caixa(cx, cy - .1 + .83 * q, CH + .055, 2.84, .025, .05, "#ffffff", bev=0); cil(cx + 1.41 * s, cy - .1 + .83 * q, CH + .1, .01, .26, "#ffffff", v=6, bev=0); caixa(cx + 1.41 * s + .05, cy - .1 + .83 * q, CH + .28, .1, .008, .07, "#ffd43b", bev=0)
        for q in range(7): caixa(cx + 1.50 * s, cy - .1 - .28 + q * .093, CH + .08, .006, .006, .37, "#eef2f5", bev=0); caixa(cx + 1.50 * s, cy - .1, CH + .1 + q * .055, .006, .56, .006, "#eef2f5", bev=0)
        for q in (-.28, .28): cil(cx + 1.42 * s, cy - .1 + q, CH + .44, .010, .17, "#ffffff", rot=(0, 90, 0), centro=True, v=6, bev=0); cil(cx + 1.50 * s, cy - .1 + q, CH + .06, .010, .39, "#ffffff", v=6, bev=0)
    for s in (-1, 1):
        for w in (-.28, .28): cil(cx + 1.34 * s, cy - .1 + w, CH + .05, .025, .4, "#ffffff", v=10)
        cil(cx + 1.34 * s, cy - .1, CH + .45, .025, .58, "#ffffff", rot=(90, 0, 0), centro=True, v=10)
    for x, y in ((-1.85, 2.45), (2.6, 2.5)):
        caixa(x, y, CH - .01, .34, .34, .12, "#b9c0c7", bev=.02, rug=.9); [caixa(x + .075, y, CH + .3 + q * .28, .12, .02, .015, "#8a949e", bev=0) for q in range(8)]; cil(x, y, CH, .06, 2.7, "#adb5bd", metal=.3); caixa(x, y - .05, CH + 2.6, .72, .14, .46, "#39424e", rot=(-14, 0, 0))
        for i in range(3):
            for j in range(2): bola(x - .21 + i * .21, y - .14, CH + 2.72 + j * .2, .075, "#fff9db", emis=1.5, sub=2)
    with novos() as bo:
        bola(.35, .55, CH + .24, .115, "#ffffff", sub=4, rug=.4)
        for v in ((0, 0, 1), (0, 0, -1)) + tuple((.894 * math.cos(q * 1.257 + (.628 if z < 0 else 0)), .894 * math.sin(q * 1.257 + (.628 if z < 0 else 0)), z) for z in (.447, -.447) for q in range(5)): o = cil(.35 + .108 * v[0], .55 + .108 * v[1], CH + .24 + .108 * v[2], .036, .018, "#1d2126", centro=True, v=6, bev=0); o.rotation_euler = Vector(v).to_track_quat("Z", "Y").to_euler()
    vivo("bola", bo.objs, (.35, .55, CH + .24))
    for s in (-1, 1): caixa(cx + .75 * s, cy - 1.22, CH + .02, .62, .16, .13, "#4263eb", bev=.03); caixa(cx + .75 * s, cy - 1.32, CH + .02, .66, .03, .32, "#cfe8f5", bev=.01, rug=.1)
    caixa(cx, 2.98, CH + 1.15, 1.15, .1, .62, "#23272d", bev=.03); caixa(cx, 2.92, CH + 1.21, 1.05, .02, .5, "#101418", bev=.01); texto("2 x 1", cx, 2.905, CH + 1.42, .3, "#ffd43b", resposta=False, emis=1.2); [cil(cx + .4 * q, 3.0, CH, .04, 1.2, "#8a949e", v=10, bev=0) for q in (-1, 1)]
    caixa(1.75, -1.15, CH, .55, .5, .95, "#ffffff", bev=.03); prisma(1.75, -1.15, CH + .95, .72, .66, .28, "#364fc7"); caixa(1.75, -1.41, CH + .42, .38, .03, .28, "#ffe8a3", bev=.01, rug=.12); caixa(1.75, -1.46, CH + .36, .46, .12, .04, "#364fc7", bev=.01); texto("INGRESSO", 1.75, -1.42, CH + .8, .09, "#364fc7", resposta=False)
    cerca([(-2.25, -.55), (-1.45, -.75)], h=.24); poste(-1.75, -1.05); banco(.6, -1.75, 180); lixeira(1.15, -1.75, cor="#364fc7"); pessoa(-.2, .8, corpo="#ffd43b", z=CH + .08, e=.85); pessoa(1.0, 1.3, corpo="#e5383b", z=CH + .08, e=.85)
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
        cil(0, 0, -.02, .62, .06, "#c98a10", metal=.45, rug=.35); texto("CRAQUE", 0, -.553, .11, .15, "#8a5a00", resposta=False)
    vivo("atleta", p.poe(3.35, .55, CH, 0, .95))
    RESPOSTAS.append(placa([(-.2, .0), (-.13, .07), (-.05, -.02), (.14, .19), (.21, .12), (-.05, -.16)], 3.35, .28, CH + .98, .06, "#ffffff"))
    pista("pega", 3.35, .4, CH + 1.0)
    arbusto(-4.15, .3); arvore(-2.6, 3.0, .7); flores(.9, -3.0, 6, "#91a7ff", 13); palmeira(-4.65, -.8, .8, giro=18); pedra(.1, -4.15)


def diplomacia():
    ilha(35)
    caminho([(.3, -3.4), (.3, -1.62)], .9); avenida("carro", -2.85, 2.65, -.72, r=.25); faixa(.3, -.72)
    carro("carrob", 1.3, -.47, "#5f3dc4", 180, CH + .033, .78)
    for q in (-1, 1): sebe(.3 + 1.45 * q, .22, 1.0); poste(.3 + .62 * q, .12, dois=True, cor="#5c4a12"); vaso(.3 + .5 * q, .42, CH + .0, .95, "#e9d9a8", alto=True); banco(.3 + .95 * q, -2.2, 90 * q)
    caixa(.3, .52, CH, 1.7, .5, .10, "#e3d9c0", bev=.02); caixa(.3, .40, CH - .0, 1.9, .5, .05, "#d8ccb0", bev=.02)
    # guarita e mastros das nações
    caixa(2.35, .35, CH, .46, .46, .92, "#fbf3df", bev=.03); cil(2.35, .35, CH + .92, .42, .3, "#2b6777", r2=.03, v=4, rot=(0, 0, 45), bev=.01); caixa(2.35, .11, CH + .42, .3, .03, .34, "#bfe9ff", bev=.01, rug=.12); caixa(2.35, .11, CH + .02, .3, .02, .34, "#c9a227", bev=.01)
    for q, c in enumerate(("#1c7ed6", "#ffffff", "#ff922b")): bandeira(-2.6 + q * .52, .50 + .1 * q, CH, 1.3 + .12 * q, c, .36, .24)
    # embaixada
    caixa(.3, 1.6, CH, 3.3, 1.7, .2, "#e9e2cf"); caixa(.3, 1.65, CH + .2, 3.0, 1.5, 1.65, "#fbf3df", bev=.05)
    janelas(-.75, .88, CH + .55, 1, 2, 0, .65, .4, .42); janelas(1.35, .88, CH + .55, 1, 2, 0, .65, .4, .42); janelas_lado(1.82, 1.65, CH + .55, 2, 2, .6, .65, .35, .42)
    for x in (-.35, .08, .52, .95): cil(x, .55, CH + .2, .085, 1.55, "#ffffff"); caixa(x, .55, CH + .2, .25, .25, .08, "#f1e7cd", bev=.015); caixa(x, .55, CH + 1.66, .25, .25, .08, "#f1e7cd", bev=.015); [cil(x + .083 * math.cos(q * .785), .55 + .083 * math.sin(q * .785), CH + .3, .012, 1.34, "#eee4ca", v=5, bev=0) for q in range(8)]
    [caixa(-1.1 + i * .2, .885, CH + 1.72, .1, .06, .07, "#e6d9b6", bev=.006) for i in range(15)]; caixa(.3, 1.65, CH + .2, 3.08, 1.58, .16, "#d8ccb0", bev=.02)
    caixa(.3, .75, CH + 1.75, 1.75, .8, .16, "#ffffff"); prisma(.3, .72, CH + 1.91, .85, 1.75, .48, "#c9a227", rotz=90); porta(.3, .87, CH + .2, .56, .98, cor="#5c3d10", moldura="#c9a227", dupla=True, degrau=False); cil(.3, .28, CH + 1.80, .13, .04, "#c9a227", rot=(90, 0, 0), centro=True, metal=.5) if False else None; caixa(.3, 1.65, CH + 1.85, 3.15, 1.65, .16, "#c9a227")
    cil(.3, 1.75, CH + 2.0, .62, .25, "#fbf3df"); [cil(.3 + .64 * math.cos(q * .5236), 1.75 + .64 * math.sin(q * .5236), CH + 2.0, .03, .25, "#ffffff", v=8, bev=0) for q in range(12)]; anel(.3, 1.75, CH + 2.27, .62, .035, "#c9a227", metal=.4); [caixa(.3 + .3 * math.cos(q * .7854), 1.75 + .3 * math.sin(q * .7854), CH + 2.25, .02, .02, .02, "#2b6777", bev=0) for q in range(1)]; bola(.3, 1.75, CH + 2.25, .6, "#2b6777", esc=(1, 1, .85)); cil(.3, 1.75, CH + 2.7, .03, .4, "#ffd34d", metal=.4)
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
    carro("carro", -1.05, -.97, "#212529", 0, CH + .033, .86, tipo="oficial")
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
    # rampa, espelho d'água, colunas e jardim
    placa([(-1.3, 0), (0, 0), (0, .52)], -.55, .02, CH + .1, .55, "#f1ede2", rot=(90, 0, 90), bev=.01) if False else None
    for q in range(9): x = -1.9 + q * .5; placa([(-.05, 0), (.05, 0), (.10, .26), (.02, .5), (-.02, .5), (-.10, .26)], x, .27, CH + .1, .05, "#ffffff", bev=.008)
    for q in (-1, 1): caixa(.1 + 1.45 * q, -.95, CH - .01, 1.45, .95, .07, "#e6e1d2", bev=.02, rug=.9); caixa(.1 + 1.45 * q, -.95, CH + .045, 1.25, .75, .03, "#4cc3e0", bev=.01, rug=.10)
    for q in (-1, 1): poste(.1 + .75 * q, -.5, dois=True); poste(.1 + .75 * q, -2.0, dois=True); banco(.1 + .92 * q, -1.65, 90 * q)
    caixa(.1, .24, CH + .1, 1.0, .08, .44, "#bfe9ff", bev=.01, rug=.12); [caixa(.1 + .12 * q, .19, CH + .1, .015, .03, .44, "#ffffff", bev=0) for q in range(-4, 5)]
    with novos() as ch:
        for q in range(7): a = q * .8976; [bola(1.55 + .05 * k * math.cos(a) * 1.3, -.95 + .05 * k * math.sin(a) * 1.3, CH + .08 + .42 * (1 - ((k - 3) / 3) ** 2), .022, "#e9fbff", sub=1, rug=.1) for k in range(6)]
        cil(1.55, -.95, CH + .05, .09, .1, "#e6e1d2", v=20)
    vivo("chafariz", ch.objs, (1.55, -.95, CH + .06))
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
    for x in (-1.5, -.9, 1.1, 1.7): arbusto(x, -.18, .5)
    arvore(3.35, 1.95, 1.0, cor="#f2b705"); arvore(-2.2, 2.6, .95, cor="#e86fa3"); arvore(2.3, 2.75, .8, cor="#5cb85c"); arbusto(-4.1, -.2); arbusto(4.1, -.8); flores(-1.2, -2.6, 7, "#ffd43b", 15); flores(.9, -2.6, 7, "#ff6b8b", 16)
    pessoa(-.25, -1.7, corpo="#1c7ed6"); pessoa(.45, -2.3, corpo="#e5383b", cabelo="#a0622d")
