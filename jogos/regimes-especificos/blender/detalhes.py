"""Mobiliário e acabamento usados em todas as ilhas: portas, janelas com caixilho, postes, bancos, vasos, cercas, telhas."""
from pecas import *


def porta(x, y, z, w=.5, h=.95, cor="#8a5a35", moldura="#ffffff", vidro=False, dupla=False, degrau=True, prof=.07):
    caixa(x, y, z, w + .12, prof, h + .07, moldura, bev=.015)
    if degrau: caixa(x, y - .12, z - .02, w + .26, .26, .07, "#d9d4c7", bev=.015, rug=.9)
    for s in ((-1, 1) if dupla else (0,)):
        lw = w / 2 if dupla else w; cx = x + s * w / 4
        caixa(cx, y - .022, z, lw - .02, prof, h, "#a9def0" if vidro else cor, bev=.012, rug=.12 if vidro else .55)
        if not vidro:
            for k, (pz, ph) in enumerate(((.10, .3), (.52, .34))): caixa(cx, y - .055, z + h * pz, lw * .68, .012, h * ph, cor, bev=.012, rug=.45)
        hx = cx + (-s if dupla else 1) * lw * .36; caixa(hx, y - .068, z + h * .44, .022, .03, .11, "#ffd166", bev=.008, metal=.5, rug=.3)


def janela(x, y, z, w=.42, h=.46, cor="#bfe9ff", moldura="#ffffff", floreira=None, veneziana=None, arco=False):
    caixa(x, y, z, w + .09, .05, h + .09, moldura, bev=.014); caixa(x, y - .016, z + .045, w, .05, h, cor, bev=.008, rug=.12, coat=.7)
    caixa(x, y - .046, z + .045, .018, .012, h, moldura, bev=.003); caixa(x, y - .046, z + .045 + h * .52, w, .012, .018, moldura, bev=.003); caixa(x, y - .05, z - .02, w + .15, .10, .035, moldura, bev=.01)
    if veneziana:
        for s in (-1, 1):
            caixa(x + s * (w / 2 + .115), y - .02, z + .03, .13, .03, h + .03, veneziana, bev=.008)
            for i in range(5): caixa(x + s * (w / 2 + .115), y - .038, z + .07 + i * h / 5.4, .1, .012, .022, veneziana, rot=(24, 0, 0), bev=.003)
    if floreira:
        caixa(x, y - .11, z - .10, w + .06, .13, .10, "#a9683c", bev=.018, rug=.8)
        for i in range(5): fx = x - w * .4 + i * w * .2; bola(fx, y - .11, z + .02, .05, "#4f9d4a", sub=2, rug=.9); bola(fx + .01, y - .13, z + .06, .034, floreira if i % 2 == 0 else "#ffffff", sub=2, rug=.7)


def poste(x, y, z=CH, h=1.35, cor="#2f3a45", dois=False):
    ROTAS.setdefault("luz", []).append((x, y)); cil(x, y, z, .065, .07, cor, v=16, bev=.012); cil(x, y, z + .05, .026, h, cor, r2=.018, v=12, bev=0)
    for s in ((-1, 1) if dois else (0,)):
        px = x + s * .17
        if dois: caixa(x + s * .085, y, z + h - .02, .18, .018, .018, cor, bev=.004)
        bola(px, y, z + h + .10, .082, "#fff6dc", esc=(1, 1, 1.12), sub=3, rug=.1); cil(px, y, z + h + .175, .075, .05, cor, r2=.012, v=16, bev=.004); cil(px, y, z + h + .005, .036, .03, cor, v=12, bev=.004)


def banco(x, y, rotz=0, z=CH, cor="#b0713d", e=1.):
    with novos() as n:
        for i in range(3): caixa(0, -.07 + i * .075, .20, .72, .06, .024, cor, bev=.008, rug=.7)
        for i in range(2): caixa(0, .125, .30 + i * .09, .72, .024, .065, cor, rot=(-10, 0, 0), bev=.008, rug=.7)
        for s in (-1, 1): caixa(.29 * s, .02, 0, .035, .2, .205, "#39424e", bev=.008); caixa(.29 * s, .13, .2, .035, .03, .24, "#39424e", rot=(-10, 0, 0), bev=.006)
    return n.poe(x, y, z, rotz, e)


def vaso(x, y, z=CH, e=1., cor="#c96f45", flor=None, alto=False):
    cil(x, y, z, .11 * e, .19 * e, cor, r2=.15 * e, v=24, bev=.012, rug=.8); cil(x, y, z + .175 * e, .163 * e, .035 * e, cor, v=24, bev=.01, rug=.8)
    with novos() as n:
        if alto:
            for k in range(3): bola(x, y, z + (.36 + k * .24) * e, (.17 - k * .035) * e, "#3f9a4d", sub=3, rug=.85, coat=0)
        else:
            for k in range(6): a = k * 1.047; bola(x + .08 * e * math.cos(a), y + .08 * e * math.sin(a), z + .27 * e, .08 * e, "#4fa64f", sub=2, rug=.85, coat=0)
            bola(x, y, z + .33 * e, .1 * e, "#5fb85a", sub=2, rug=.85, coat=0)
            if flor:
                for k in range(6): a = k * 1.047 + .4; bola(x + .09 * e * math.cos(a), y + .09 * e * math.sin(a), z + .37 * e, .04 * e, flor, sub=2, rug=.7)
    ao_vento(n.objs, z + .2, .8 * e, .5)


def cerca(pts, z=CH, cor="#ffffff", h=.3):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        d = math.hypot(x1 - x0, y1 - y0); a = math.degrees(math.atan2(y1 - y0, x1 - x0)); n = max(1, round(d / .16))
        for zz in (.10, .22): caixa((x0 + x1) / 2, (y0 + y1) / 2, z + zz, d, .022, .035, cor, rot=(0, 0, a), bev=.005, rug=.8)
        for i in range(n + 1): px, py = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n; placa([(-.035, 0), (.035, 0), (.035, h - .04), (0, h), (-.035, h - .04)], px, py, z, .028, cor, rot=(90, 0, a), bev=.004, rug=.8)


def lixeira(x, y, z=CH, cor="#2f9e44"): cil(x, y, z + .04, .09, .24, cor, r2=.105, v=20, bev=.01); cil(x, y, z + .28, .112, .03, "#39424e", v=20, bev=.008); caixa(x, y, z, .04, .04, .06, "#39424e", bev=.004)


def telhas(x, y, z, larg, prof, alt, cor, fileiras=5, rotz=0):
    """fiadas de telha sobre um telhado de duas águas (mesmas medidas do prisma)"""
    with novos() as n:
        ang = math.degrees(math.atan2(alt, prof / 2)); L = math.hypot(alt, prof / 2)
        for s in (-1, 1):
            for i in range(fileiras):
                t = (i + .5) / fileiras; caixa(0, s * prof / 2 * (1 - t), alt * t + .012, larg + .03, L / fileiras * 1.12, .03, cor, rot=(ang * -s, 0, 0), bev=.01, rug=.75)
        cil(0, 0, alt + .015, .04, larg + .05, cor, rot=(0, 90, 0), centro=True, v=14, bev=.01, rug=.75)
    return n.poe(x, y, z, rotz)


def tijolinhos(x, y, z, larg, alt, cor="#c4683f", n=14, seed=1, esp=.012):
    r = random.Random(seed)
    for _ in range(n): caixa(x + r.uniform(-larg / 2, larg / 2), y, z + r.uniform(0, alt), .13, esp, .05, cor, bev=.006, rug=.9)


def ar_cond(x, y, z): caixa(x, y, z, .28, .18, .18, "#e9edf1", bev=.02); cil(x, y - .092, z + .09, .066, .01, "#5b6470", rot=(90, 0, 0), centro=True, v=20, bev=0)
def caixa_correio(x, y, z=CH, cor="#1c7ed6"): cil(x, y, z, .02, .42, "#5b6470", v=10, bev=0); caixa(x, y, z + .4, .16, .24, .15, cor, bev=.05); caixa(x + .09, y + .02, z + .46, .012, .03, .1, "#e5383b", bev=.003)


def pier(x, y, rotz=0, comp=1.5, larg=.62, z=.2):
    with novos() as n:
        m = int(comp / .13)
        for i in range(m): caixa(0, -(i + .5) * comp / m, 0, larg, comp / m * .88, .045, ["#b0804f", "#a57546", "#bb8b5a"][i % 3], bev=.008, rug=.85, rot=(0, 0, (i * 37 % 5 - 2) * .4))
        for s in (-1, 1):
            for t in (.15, .95): cil(larg / 2 * s * .92, -comp * t, -.5, .045, .78, "#7f5530", v=12, bev=.008, rug=.9); cil(larg / 2 * s * .92, -comp * t, .24, .05, .035, "#ffffff", v=12, bev=.006)
    return n.poe(x, y, z, rotz)


def boia_salva(x, y, z, r=.13, rot=(90, 0, 0)):
    anel(x, y, z, r, r * .3, "#ffffff", rot=rot)
    for i in range(4): a = i * 90 + 45; bola(x + r * math.cos(math.radians(a)), y, z + r * math.sin(math.radians(a)), r * .33, "#e5383b", sub=2)


def guarda_corpo(x0, x1, y, z, h=.3, cor="#ffffff"):
    n = max(2, round((x1 - x0) / .22))
    for i in range(n + 1): cil(x0 + (x1 - x0) * i / n, y, z, .013, h, cor, v=8, bev=0)
    cil((x0 + x1) / 2, y, z + h, .018, x1 - x0 + .04, cor, rot=(0, 90, 0), centro=True, v=10, bev=0)


def sebe(x, y, comp, rotz=0, z=CH, h=.26, cor="#4f9d4a"):
    with novos() as n:
        m = max(2, int(comp / .15))
        for i in range(m): bola(-comp / 2 + (i + .5) * comp / m, (i * 7 % 3 - 1) * .015, h * .55, .135, cor, esc=(1, .8, h / .24), sub=2, rug=.9, coat=0)
    return n.poe(x, y, z, rotz)
