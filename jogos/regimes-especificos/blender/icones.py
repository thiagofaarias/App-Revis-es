"""Ícones dos treinos, barco da Capi e cancela animada.
Uso: python icones.py <saida> [ids...] [--res N]"""
import sys, os
from pecas import *
from mascote import capi

X = dict(resposta=False)


def ilhota(x, y, cor, e=1.):
    cil(x, y, 0, 1.0 * e, .22, "#f8dfa6", r2=.94 * e, bev=.08, rug=.85)
    cil(x, y, .2, .84 * e, .2, "#86c85c", r2=.8 * e, bev=.07, rug=.8)
    caixa(x, y + .1, .38, .62 * e, .5 * e, .55 * e, "#ffffff"); prisma(x, y + .1, .38 + .55 * e, .8 * e, .68 * e, .4 * e, cor)
    caixa(x, y - .16 * e, .38, .16 * e, .06, .32 * e, cor)


def duelo():
    ilhota(-1.15, 0, "#e5383b"); ilhota(1.15, 0, "#1c6fd6")
    caixa(0, -.7, 0, .2, .2, 1.25, "#8a5a35", bev=.04)
    placa([(-.75, 0), (-.45, .3), (-.45, .13), (.45, .13), (.45, .3), (.75, 0), (.45, -.3), (.45, -.13), (-.45, -.13), (-.45, -.3)], 0, -.85, 1.5, .16, "#ffd43b", bev=.04)


def triagem():
    caixa(0, 0, .5, 3.6, 1.2, .22, "#39424e", bev=.1)
    for i in range(9): cil(-1.6 + i * .4, 0, .73, .09, 1.05, "#8a97a5", rot=(90, 0, 0), centro=True, metal=.4)
    for x in (-1.4, 1.4):
        for y in (-.45, .45): cil(x, y, 0, .09, .52, "#ffb000")
    for x, c in ((-1.0, "#e8590c"), (.95, "#2b8a3e")):
        caixa(x, 0, .82, .85, .8, .75, c, bev=.07); caixa(x, 0, .83, .2, .83, .76, "#ffe8a3", bev=.02)
    caixa(0, .1, 2.0, 1.3, .5, .2, "#e5383b", bev=.08); cil(0, .1, 1.4, .07, .65, "#5b6470"); cil(0, .1, 1.25, .28, .2, "#ffd43b", r2=.12)


def auditoria():
    caixa(-.35, .1, .25, 1.9, .12, 2.5, "#ffffff", rot=(-8, 0, 6), bev=.05)
    for i, (w, c) in enumerate(((1.1, "#10303a"), (1.4, "#b9c6cc"), (1.4, "#b9c6cc"), (1.4, "#e5383b"), (.9, "#b9c6cc"))):
        caixa(-.35 - (1.4 - w) / 2, -.13 + .01 * i, 2.25 - i * .4, w, .05, .13, c, rot=(-8, 0, 6), bev=.02)
    anel(.75, -.6, 1.35, .62, .1, "#ffb000", rot=(82, 0, 0), metal=.35, rug=.3)
    cil(.75, -.6, 1.35, .58, .04, "#dff4ff", rot=(82, 0, 0), centro=True, alfa=.35, rug=.05)
    cil(1.28, -.6, .52, .12, .85, "#8a4b1f", rot=(0, -33, 0), centro=True)
    caixa(-.2, .1, 0, 2.6, 1.2, .2, "#1c6fd6", bev=.09)


def cancelaic(): _gate(48, "yes", .95)


def _gate(ang, estado, e=1.):
    cor = SINAL[estado]
    cil(.0, .2, 0, 2.0 * e, .16, "#e9dcc0", r2=1.94 * e, bev=.06, rug=.85)
    caixa(1.0 * e, 0, .14, .72 * e, .6 * e, 1.15 * e, "#f4f6f8", bev=.09); caixa(1.0 * e, 0, .14 + 1.15 * e, .82 * e, .7 * e, .14, "#39424e")
    with novos() as n:
        for i in range(6): caixa(-.1 - (i + .5) * .42 * e, 0, -.1, .42 * e, .14, .2 * e, cor if i % 2 == 0 else "#ffffff", bev=.02)
        cil(0, 0, 0, .19, .34, "#39424e", rot=(90, 0, 0), centro=True)
    g = n.poe(.85 * e, -.42 * e, 1.0 * e); g.rotation_euler = (0, math.radians(ang), 0)
    cil(1.0 * e, .02, 1.3 * e, .06, .45, "#5b6470")
    z = 2.0 * e + .08
    cil(1.0 * e, 0, z, .46 * e, .16, "#ffffff", rot=(90, 0, 0), centro=True); cil(1.0 * e, -.07, z, .39 * e, .1, cor, rot=(90, 0, 0), centro=True, emis=.25)
    if estado == "no":
        for a in (45, -45): caixa(1.0 * e, -.15, z - .05, .46 * e, .07, .1, "#ffffff", rot=(0, a, 0), bev=.02)
    elif estado == "yes":
        placa([(-.2, .0), (-.13, .07), (-.05, -.02), (.14, .19), (.21, .12), (-.05, -.16)], 1.0 * e, -.15, z, .07, "#ffffff")
    else:
        texto("?", 1.0 * e, -.15, z, .55, "#ffffff", **X)


def prova():
    caixa(0, .1, .15, 2.1, .16, 2.7, "#8a5a35", rot=(-10, 0, -5), bev=.09)
    caixa(0, -.02, .3, 1.8, .06, 2.3, "#ffffff", rot=(-10, 0, -5), bev=.03)
    caixa(0, .32, 2.62, .8, .2, .3, "#adb5bd", rot=(-10, 0, -5), metal=.6, rug=.3, bev=.08)
    for i, c in enumerate(("#2fb344", "#2fb344", "#e5383b", "#ced4da")):
        z = 2.15 - i * .47; y = .14 - i * .085
        caixa(-.58, y - .06, z - .1, .28, .08, .28, c, rot=(-10, 0, -5)); caixa(.2, y - .08, z, .95, .05, .11, "#b9c6cc", rot=(-10, 0, -5), bev=.02)
    with novos() as n:
        cil(0, 0, .3, .13, 1.4, "#ffb000", v=6, bev=.02); cil(0, 0, 0, .02, .3, "#f3d2a2", r2=.13, v=6, bev=0); cil(0, 0, 1.7, .135, .2, "#f06595", v=20)
    g = n.poe(1.0, -.7, .1); g.rotation_euler = (0, math.radians(-24), 0)


def revisao():
    for i, (c, h) in enumerate((("#e5383b", .55), ("#ffb000", .85), ("#2fb344", 1.15))):
        x = -1.15 + i * 1.15
        caixa(x, 0, 0, 1.0, 1.1, h, c, bev=.07); caixa(x, 0, h - .06, .84, .94, .08, "#10303a", bev=.02)
        for k in range(i + 1): caixa(x + (k - i / 2) * .2, .15 - k * .1, h - .1, .7, .06, .62, "#ffffff", rot=(-10, 0, 0), bev=.03)
        cil(x, -.56, h * .5, .17, .05, "#ffffff", rot=(90, 0, 0), centro=True)
    n = 26; R, r = .55, .1
    pts = [(math.cos(math.radians(30 + a * 270 / n)) * (R + r), math.sin(math.radians(30 + a * 270 / n)) * (R + r)) for a in range(n + 1)]
    pts += [(math.cos(math.radians(30 + a * 270 / n)) * (R - r), math.sin(math.radians(30 + a * 270 / n)) * (R - r)) for a in range(n, -1, -1)]
    placa(pts, -.35, -.1, 2.35, .16, "#1c6fd6"); placa([(.25, .1), (.85, .1), (.62, .62)], -.35, -.1, 2.35, .16, "#1c6fd6")


def quadro():
    for x in (-1.2, 1.2): cil(x, .15, 0, .08, 2.7, "#8a5a35", rot=(-6, 0, 0))
    caixa(0, 0, .55, 3.0, .16, 2.1, "#8a5a35", rot=(-6, 0, 0), bev=.07); caixa(0, -.09, .68, 2.76, .08, 1.84, "#0e5a5e", rot=(-6, 0, 0), bev=.03)
    cs = ["#e8590c", "#1c6fd6", "#0b8d6b", "#8a2fb0", "#a0561c", "#d9382f", "#c77700", "#0b7285", "#d6336c", "#364fc7", "#2b8a3e", "#7d6b2a"]
    for i in range(12):
        caixa(-.99 + (i % 4) * .66, -.16 + (2 - i // 4) * .06 - .06, .82 + (2 - i // 4) * .56, .56, .07, .44, cs[i] if i not in (5, 10) else "#ffffff", rot=(-6, 0, 0), bev=.05)


def relampago():
    cil(0, .1, 1.35, 1.2, .35, "#ffffff", rot=(82, 0, 0), centro=True, bev=.1); cil(0, -.02, 1.35, 1.32, .3, "#e5383b", rot=(82, 0, 0), centro=True, bev=.1); cil(0, -.12, 1.37, 1.1, .3, "#ffffff", rot=(82, 0, 0), centro=True, bev=.04)
    cil(0, .1, 2.62, .16, .3, "#39424e"); caixa(0, .1, 2.88, .6, .34, .2, "#39424e", bev=.07)
    placa([(.18, .85), (-.5, -.1), (-.06, -.1), (-.22, -.85), (.5, .18), (.06, .18)], 0, -.42, 1.35, .2, "#ffb000", rot=(82, 0, 0), bev=.04)


def reconstruir():
    cil(0, 0, 0, .85, 1.45, "#f4f6f8", r2=.95, metal=.35, rug=.3, bev=.06); anel(0, 0, 1.45, .93, .07, "#adb5bd", metal=.5); cil(0, 0, 1.36, .86, .06, "#ff5a3c", rug=.1)
    cil(0, 0, 1.44, .84, .06, "#ff5a3c", rug=.1); cil(0, 0, .38, .895, .62, "#ff5a3c", r2=.935, bev=.03, rug=.3)
    for a, h in ((-100, .55), (-70, .32), (-35, .7)): cil(math.cos(math.radians(a)) * .95, math.sin(math.radians(a)) * .95, 1.46 - h, .09, h, "#ff5a3c", bev=.05, rug=.1); bola(math.cos(math.radians(a)) * .95, math.sin(math.radians(a)) * .95, 1.46 - h, .1, "#ff5a3c", rug=.1)
    with novos() as n:
        cil(0, 0, 0, .1, 1.3, "#8a5a35"); caixa(0, 0, 1.2, .55, .22, .3, "#adb5bd", metal=.6, rug=.3); caixa(0, 0, 1.46, .6, .24, .5, "#ff5a3c", bev=.1)
    g = n.poe(.55, -.1, 1.2); g.rotation_euler = (0, math.radians(28), 0)


def carimbo():
    cil(0, 0, 0, .95, .25, "#2b3a42", bev=.08); cil(0, 0, .25, .85, .3, "#e5383b", bev=.1); cil(0, 0, .5, .3, .9, "#8a4b1f", r2=.22, bev=.1); bola(0, 0, 1.65, .45, "#a65a26", esc=(1, 1, .9), sub=5)


def barco():
    with novos() as c: capi("ola")
    c.poe(.35, .1, .15, 0, .62)
    pts = [(-1.9, .55), (-1.55, -.25), (1.35, -.25), (2.2, .7), (1.2, .5), (-1.2, .5)]
    for i in range(3): pass
    placa(pts, 0, -.45, .35, .14, "#ffffff", bev=.05); placa(pts, 0, .75, .35, .14, "#ffffff", bev=.05)
    caixa(-.1, .15, .12, 3.0, 1.2, .16, "#c98f55", bev=.04); caixa(-1.62, .15, .1, .2, 1.2, .75, "#ffffff", rot=(0, -20, 0)); caixa(1.72, .15, .18, .2, 1.2, .8, "#ffffff", rot=(0, 38, 0))
    placa([(-1.86, .62), (-1.8, .42), (1.75, .42), (2.05, .62)], 0, -.55, .3, .08, "#ff5a3c", bev=.02)
    cil(-1.05, .2, .2, .07, 3.0, "#8a5a35"); f = placa([(0, 0), (1.35, .15), (0, 1.75)], -1.0, .2, 1.4, .06, "#fff3d6"); placa([(0, .7), (.86, .82), (.6, 1.15), (0, 1.1)], -1.0, .15, 1.4, .06, "#ff5a3c")
    bola(1.55, -.6, .28, .0001, "#ffffff")


def mergulho():
    cil(0, 0, 0, 1.7, .3, "#e8cf98", r2=1.55, bev=.1, rug=.9)
    with novos() as b:
        caixa(0, 0, 0, 1.7, 1.1, .7, "#9a5b2e", bev=.06)
        for x in (-.62, .62): caixa(x, 0, -.01, .15, 1.16, .73, "#ffc93c", metal=.5, rug=.3, bev=.02)
        for i in range(10): bola(-.55 + (i % 5) * .27, -.2 + (i // 5) * .36, .76, .17, ["#ffe066", "#ffffff", "#ffd43b"][i % 3], metal=.25, rug=.25, emis=.2)
        with novos() as t:
            o = cil(0, 0, 0, .58, 1.7, "#b06c38", rot=(0, 90, 0), centro=True, v=36); o.scale = (.8, 1, 1)
            for x in (-.62, .62): cil(x, 0, 0, .6, .15, "#ffc93c", rot=(0, 90, 0), centro=True, metal=.5, rug=.3).scale = (.8, 1, 1)
        g = t.poe(0, .52, 1.2); g.rotation_euler = (math.radians(-62), 0, 0)
    b.poe(-.15, 0, .28)
    for x, y, z, r in ((1.0, -.3, 1.2, .2), (1.25, -.1, 1.75, .27), (.95, 0, 2.35, .16), (1.3, .1, 2.75, .22)): bola(x, y, z, r, "#aef0f5", alfa=.45, rug=.05)
    for j in range(3): placa([(-.08, 0), (.08, 0), (.13, .7), (0, 1.3 + .25 * j), (-.12, .7)], -1.25 + j * .2, .5, .25, .05, ["#2f9e6b", "#51b87f"][j % 2], rot=(90, 0, j * 40), bev=0, rug=.8)


def lab():
    caixa(0, 0, 0, 3.0, 1.5, .25, "#8a5a35", bev=.08); z = .27
    for h, c in ((.55, "#1c7ed6"), (.4, "#ffd43b"), (.7, "#2fb344")): caixa(-.7, 0, z, 1.05, 1.0, h, c, bev=.07); z += h + .03
    caixa(.65, 0, .27, 1.05, 1.0, .55, "#1c7ed6", bev=.07); caixa(.95, -.1, 1.25, 1.05, 1.0, .4, "#ff922b", rot=(0, 14, -14), bev=.07)
    caixa(0, -.95, .1, 2.6, .14, .14, "#39424e", bev=.05); bola(.55, -1.0, .17, .23, "#e5383b")


def tempo():
    caixa(0, 0, 0, 3.3, 1.3, .22, "#0e5a5e", bev=.08)
    for i, h in enumerate((.45, .6, .85, 1.1, 1.4, 2.2)): caixa(-1.3 + i * .52, .05, .24, .42, .62, h, "#ffb000" if i < 5 else "#e5383b", bev=.05)
    cil(-.75, -.35, 2.15, .62, .16, "#ffffff", rot=(84, 0, 0), centro=True, bev=.05); anel(-.75, -.4, 2.15, .62, .08, "#1c6fd6", rot=(84, 0, 0))
    caixa(-.75, -.5, 2.13, .08, .05, .42, "#10303a", bev=.01); caixa(-.6, -.5, 2.1, .34, .05, .08, "#10303a", bev=.01)


def casos():
    cil(0, .1, 0, 1.2, .2, "#86c85c", r2=1.1, bev=.07, rug=.85); cil(0, .1, .1, .11, 2.9, "#8a5a35")
    for z, s, c in ((2.35, 1, "#e5383b"), (1.7, -1, "#1c6fd6"), (1.05, 1, "#2fb344")):
        placa([(-.55 * s, -.26), (.85 * s, -.26), (1.25 * s, 0), (.85 * s, .26), (-.55 * s, .26)][::s], 0, -.06, z, .16, c, bev=.03); caixa(.15 * s, -.17, z - .06, .8, .04, .11, "#ffffff", bev=.02)


def lacunas():
    for s in (-1, 1):
        caixa(.78 * s, 0, .5, 1.5, .2, 2.0, "#fff8ea", rot=(-14, 0, 9 * s), bev=.05); caixa(.8 * s, .13, .44, 1.62, .1, 2.12, "#1c6fd6", rot=(-14, 0, 9 * s), bev=.06)
        for i, w in enumerate((1.1, 1.1, .5 if s > 0 else 1.1, 1.1, .8)):
            if s > 0 and i == 2: continue
            caixa(.78 * s - (1.1 - w) / 2, -.16 + .085 * i - .2, 2.08 - i * .34, w, .05, .11, "#9db0b7", rot=(-14, 0, 9 * s), bev=.02)
    caixa(1.0, -.75, 1.05, 1.15, .22, .42, "#ffd43b", rot=(-14, -10, 9), bev=.07); caixa(1.0, -.9, 1.17, .7, .05, .11, "#10303a", rot=(-14, -10, 9), bev=.02)


def entra():
    caixa(-.62, .12, .35, 1.35, .14, 1.95, "#e5383b", rot=(-10, -13, 0), bev=.12); caixa(.62, -.12, .35, 1.35, .14, 1.95, "#2fb344", rot=(-10, 13, 0), bev=.12)
    for a in (45, -45): caixa(-.86, -.12, 1.32, .75, .09, .17, "#ffffff", rot=(-10, a - 13, 0), bev=.03)
    placa([(-.36, .02), (-.23, .15), (-.08, -.02), (.26, .36), (.39, .23), (-.08, -.28)], .92, -.36, 1.42, .1, "#ffffff", rot=(80, 13, 0))


ICONES = dict(duelo=duelo, triagem=triagem, auditoria=auditoria, cancela=cancelaic, prova=prova, revisao=revisao,
              quadro=quadro, relampago=relampago, reconstruir=reconstruir, carimbo=carimbo, barco=barco,
              mergulho=mergulho, lab=lab, tempo=tempo, casos=casos, lacunas=lacunas, entra=entra)

if __name__ == "__main__":
    a = sys.argv[1:]; res = 420
    if "--res" in a: i = a.index("--res"); res = int(a[i + 1]); del a[i:i + 2]
    os.makedirs(a[0], exist_ok=True); ids = a[1:] or list(ICONES) + ["anima"]
    for i in ids:
        if i == "anima":
            for k in range(8):
                for est in ("no", "yes"):
                    if est == "no" and k > 2: continue      # treme fechada
                    limpa(); estudio(res, escala=5.2, amostras=48, alvo=(-.25, 0, 1.45), elev=16, azim=10, prop=.8)
                    _gate({0: 0, 1: 5, 2: -2}[k] if est == "no" else k * 10.5, est if est == "no" or k > 1 else "cond"); render(f"{a[0]}/gate-{est}-{k}.png")
            print("OK anima", flush=True); continue
        limpa(); b = i == "barco"
        estudio(res if not b else int(res * 1.2), escala=5.2 if b else 4.4, amostras=48, alvo=(.1, 0, 1.55) if b else (0, 0, 1.3), elev=18 if b else 24, azim=-12 if b else 18, prop=1.)
        ICONES[i](); render(f"{a[0]}/ic-{i}.png"); print("OK", i, flush=True)
