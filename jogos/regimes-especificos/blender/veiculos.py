"""Veículos com carroceria, vidros, faróis e rodas soltas (cada roda é um eixo para girar no 3D ao vivo).
Nós criados por nome: X (posição), X_c (carroceria, que balança na suspensão), X_r0…X_rN (rodas, dianteiras primeiro)."""
import sys
from pecas import *
import pecas
from detalhes import *

BORR, ARO, VID = "#23272c", "#d5dbe1", "#9fd3ea"


def perfil(pts, larg, cor, y=0, topo=1., bev=.03, z0=None, z1=None, seg=3, **mk):
    """perfil lateral (x, altura) com largura em y; `topo` estreita a parte de cima"""
    o = pecas.placa(pts, 0, y, 0, larg, cor, bev=0, **mk); hs = [p[1] for p in pts]; a, b = min(hs) if z0 is None else z0, max(hs) if z1 is None else z1
    for v in o.data.vertices: v.co.z *= 1 + (topo - 1) * max(0, min(1, (v.co.y - a) / max(1e-4, b - a)))
    for p in o.data.polygons: p.use_smooth = True
    m = o.modifiers.new("b", "BEVEL"); m.width = bev; m.segments = seg; m.limit_method = "ANGLE"; m.angle_limit = math.radians(28); m.harden_normals = True
    return o


arco = lambda cx, cz, r, a0, a1, n=9: [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def roda(nome, x, y, r, w=.1, aro=ARO, raios=5, trator=False):
    lado = 1 if y > 0 else -1
    with novos() as n:
        cil(x, y, r, r, w, BORR, rot=(90, 0, 0), centro=True, v=34, bev=min(.028, w * .3), rug=.85, coat=0)
        cil(x, y + lado * w * .46, r, r * .64, w * .16, aro, rot=(90, 0, 0), centro=True, v=24, bev=.008, metal=.5, rug=.3)
        cil(x, y + lado * w * .53, r, r * .5, w * .1, "#4a5159", rot=(90, 0, 0), centro=True, v=24, bev=0)
        for i in range(raios):
            a = i * 360 / raios; caixa(x + r * .3 * math.cos(math.radians(a)), y + lado * w * .58, r + r * .3 * math.sin(math.radians(a)) - r * .06, r * .56, w * .1, r * .12, aro, rot=(0, -a, 0), bev=.004, metal=.5, rug=.3)
        cil(x, y + lado * w * .62, r, r * .15, w * .12, aro, rot=(90, 0, 0), centro=True, v=14, bev=.004, metal=.5, rug=.3)
        if trator:
            for i in range(14):
                a = i * 360 / 14
                for s in (-1, 1): caixa(x + r * .985 * math.cos(math.radians(a)), y + s * w * .24, r + r * .985 * math.sin(math.radians(a)) - .02, .05, w * .5, .04, BORR, rot=(0, 90 - a, s * 24), bev=.006, rug=.9)
    return vivo(nome, n.objs, (x, y, r))


def _monta(nome, corpo, rodas, x, y, z, rotz, e):
    """junta carroceria e rodas num grupo só"""
    with novos() as tudo:
        with novos() as c: corpo()
        vivo(nome + "_c", c.objs, (0, 0, 0))
        for i, a in enumerate(rodas): roda(f"{nome}_r{i}", *a[:3], **(a[3] if len(a) > 3 else {}))
    # o que foi criado dentro ainda não tem pai: entra no grupo
    return vivo(nome, grupo([o for o in tudo.objs], x, y, z, rotz, e))


def _farois(x, z, y, r=.042):
    for s in (-1, 1): bola(x, y * s, z, r * 1.25, "#e9eef2", esc=(.5, 1.05, .9), sub=3, metal=.4, rug=.3); bola(x + .012, y * s, z, r, "#fff6d8", esc=(.5, 1, .9), sub=3, rug=.1)


def _lanternas(x, z, y, w=.07, h=.05):
    for s in (-1, 1): caixa(x, y * s, z - h / 2, .025, w, h, "#e5383b", bev=.01, emis=.35, rug=.3)


def carro(nome, x, y, cor, rotz=0, z=CH, e=1., tipo="seda", teto=None):
    r, xf, xt = .125, .385, -.385
    def corpo():
        pt = [(-.60, .10), (-.635, .17), (-.63, .30), (-.60, .345), (-.34, .365), (.23, .355), (.50, .318), (.61, .265), (.64, .19), (.62, .10)] + arco(xf, r, .155, -8, 188) + [(.2, .085), (-.2, .085)] + arco(xt, r, .155, -8, 188)
        perfil(pt, .57, cor, topo=.90, bev=.035, z0=.2, coat=.6, rug=.3)
        longo = tipo in ("perua", "funeraria"); a, b = (-.60, -.55) if longo else (-.46, -.31)
        perfil([(a, .345), (b, .555), (.05, .555), (.25, .345)], .51, VID if tipo != "funeraria" else "#3b444d", topo=.82, bev=.03, rug=.14, coat=.9)
        perfil([(b - .03, .54), (b + .02, .582), (.03, .582), (.085, .54)], .44, teto or cor, topo=.94, bev=.018, coat=.6, rug=.3)
        for s in (-1, 1):
            for x0, x1 in ((.245, .062), (-.10, -.10), (a + .012, b + .012)) + (((-.36, -.36),) if longo else ()):
                d = math.hypot(x1 - x0, .2); o = caixa((x0 + x1) / 2, .238 * s, .45 - d / 2, .026, .028, d * 1.02, cor, rot=(6 * s, math.degrees(math.atan2(x1 - x0, .2)), 0), bev=.008)
            for lx in (-.10, .20, -.33): caixa(lx, .2855 * s, .14, .006, .004, .195, "#1d2126", rot=(3.5 * s, 0, 0), bev=0)
            for hx in (-.03, -.27): caixa(hx - .02, .284 * s, .285, .055, .012, .014, ARO, bev=.004, metal=.5)
            caixa(.205, .295 * s, .345, .045, .055, .04, cor, bev=.014); caixa(.0, .288 * s, .098, .44, .02, .03, "#2a2f36", bev=.008)
        _farois(.605, .245, .19); _lanternas(-.633, .275, .2, .09, .055)
        caixa(.632, 0, .175, .02, .22, .06, "#2a2f36", bev=.008)
        for i in range(3): caixa(.644, 0, .182 + i * .016, .006, .2, .005, ARO, bev=0, metal=.5)
        for sx in (.632, -.632): caixa(sx, 0, .098, .045, .5, .05, "#c9d0d6" if tipo != "funeraria" else "#6b747d", bev=.018, metal=.4, rug=.35)
        caixa(-.645, 0, .19, .008, .13, .045, "#ffffff", bev=.004); caixa(.655, 0, .115, .008, .13, .042, "#ffffff", bev=.004)
        cil(-.63, .16, .1, .018, .06, "#7d868f", rot=(0, 90, 0), centro=True, v=14, bev=0, metal=.5)
        for s in (-1, 1): caixa(.18, .12 * s, .372, .16, .008, .006, "#1d2126", rot=(0, 24, 0), bev=0)
        if tipo == "taxi":
            caixa(-.12, 0, .582, .14, .24, .07, "#ffffff", bev=.02, emis=.4); caixa(-.12, -.123, .597, .1, .004, .04, "#1d2126", bev=0)
            for s in (-1, 1):
                for i in range(8): caixa(-.22 + i * .055, .289 * s, .262 + (i % 2) * .02, .055, .004, .02, "#1d2126", bev=0)
        if tipo == "oficial":
            for s in (-1, 1): cil(.50, .22 * s, .31, .008, .22, ARO, v=8, bev=0, metal=.5); caixa(.435, .22 * s, .44, .13, .008, .085, "#2f9e44" if s < 0 else "#ffd43b", bev=0)
        if tipo == "funeraria":
            anel(-.2, 0, .625, .15, .052, "#51cf66", rug=.8)
            for i in range(9): bola(-.2 + .15 * math.cos(i * .698), .15 * math.sin(i * .698), .665, .034, ["#ff8787", "#ffffff", "#ffd43b"][i % 3], sub=2, rug=.7)
    return _monta(nome, corpo, [(xf, -.245, r), (xf, .245, r), (xt, -.245, r), (xt, .245, r)], x, y, z, rotz, e)


def onibus(nome, x, y, cor, rotz=0, z=CH, e=1., placa_=None):
    r = .165
    def corpo():
        pt = [(-1.06, .14), (-1.09, .3), (-1.08, .92), (-1.02, 1.0), (.94, 1.0), (1.04, .95), (1.10, .55), (1.10, .14)] + arco(.70, r, .20, -6, 186) + [(.45, .12), (-.45, .12)] + arco(-.70, r, .20, -6, 186)
        perfil(pt, .70, cor, topo=.95, bev=.05, z0=.3, coat=.5, rug=.32)
        caixa(0, 0, .30, 2.17, .706, .07, "#ffffff", bev=.01); caixa(0, 0, .385, 2.165, .704, .025, "#ffd43b", bev=.004)
        for s in (-1, 1):
            for i in range(6): caixa(-.86 + i * .285, .345 * s, .50, .245, .028, .33, "#eef4f7", bev=.03); caixa(-.86 + i * .285, .352 * s, .515, .215, .028, .30, VID, bev=.025, rug=.12, coat=.9)
            caixa(1.03, .40 * s, .56, .05, .07, .15, "#2a2f36", bev=.02); caixa(.99, .37 * s, .70, .07, .04, .02, "#2a2f36", bev=.006)
        for dx in (.83, -.29): caixa(dx, -.352, .17, .25, .02, .70, "#0b4f5c", bev=.02); [caixa(dx + q, -.360, .20, .105, .02, .64, VID, bev=.015, rug=.12) for q in (-.058, .058)]
        caixa(1.085, 0, .52, .03, .60, .36, VID, bev=.05, rug=.12, coat=.9, rot=(0, -6, 0)); caixa(1.072, 0, .885, .03, .46, .085, "#1d2126", bev=.01); caixa(1.086, 0, .9, .012, .36, .05, "#ffb000", bev=0, emis=.6)
        caixa(-1.085, 0, .60, .02, .52, .24, VID, bev=.03, rug=.12); _farois(1.09, .26, .26, .048); _lanternas(-1.09, .30, .29, .06, .13)
        for sx in (1.10, -1.09): caixa(sx, 0, .13, .05, .66, .07, "#2a2f36", bev=.02)
        caixa(-.3, 0, 1.0, .7, .42, .09, "#eef4f7", bev=.035); caixa(.45, 0, .995, .3, .3, .035, "#c9d0d6", bev=.012); caixa(1.115, 0, .17, .008, .16, .05, "#ffffff", bev=0)
        if placa_: placa_()
    return _monta(nome, corpo, [(.70, -.29, r, dict(w=.13)), (.70, .29, r, dict(w=.13)), (-.70, -.29, r, dict(w=.13)), (-.70, .29, r, dict(w=.13))], x, y, z, rotz, e)


def caminhao_tanque(nome, x, y, cor, rotz=0, z=CH, e=1.):
    r = .165
    def corpo():
        caixa(-.1, 0, .2, 2.2, .3, .09, "#39424e", bev=.02)
        cil(-.36, 0, .66, .36, 1.42, "#f1f4f6", rot=(0, 90, 0), centro=True, metal=.35, rug=.25, v=48, bev=.08)
        for s in (-1, 1): bola(-.36 + .69 * s, 0, .66, .345, "#dfe5ea", esc=(.32, 1, 1), sub=4, metal=.35, rug=.25)
        for px in (-.86, -.36, .14): anel(px, 0, .66, .364, .02, cor, rot=(0, 90, 0))
        for s in (-1, 1): placa([(-.05, -.0), (0, -.075), (.05, 0), (.03, .05), (0, .09), (-.03, .05)], -.36, .366 * s, .67, .02, "#e8590c", bev=.004); caixa(-.36, .10 * s, .30, 1.2, .06, .08, "#39424e", bev=.01); caixa(-.36, .355 * s, .45, 1.30, .02, .04, cor, bev=.006)
        caixa(-.36, 0, 1.01, 1.0, .16, .03, "#8a949e", bev=.006, metal=.4)
        for px in (-.66, -.36, -.06): cil(px, 0, 1.03, .075, .05, "#c9d0d6", v=20, metal=.5, bev=.01)
        for i in range(5): caixa(-1.10, 0, .36 + i * .12, .02, .18, .015, "#8a949e", bev=0, metal=.5)
        for s in (-.09, .09): caixa(-1.10, s, .34, .02, .015, .62, "#8a949e", bev=0, metal=.5)
        perfil([(.46, .16), (.46, .92), (.52, .98), (.80, .98), (.93, .66), (1.10, .60), (1.15, .50), (1.15, .16)] + arco(.86, r, .195, -6, 186), .64, cor, topo=.93, bev=.045, z0=.45, coat=.6, rug=.3)
        caixa(.885, 0, .665, .03, .52, .27, VID, rot=(0, -22, 0), bev=.03, rug=.12, coat=.9)
        for s in (-1, 1): caixa(.66, .305 * s, .62, .22, .02, .25, VID, bev=.03, rug=.12, coat=.9); caixa(.66, .322 * s, .2, .3, .008, .38, "#1d2126", bev=.02) if False else caixa(.58, .325 * s, .48, .06, .012, .016, ARO, bev=.004, metal=.5); cil(.44, .26 * s, .3, .035, .86, ARO, v=16, metal=.6, rug=.25, bev=.006); caixa(.90, .37 * s, .66, .04, .06, .16, "#2a2f36", bev=.015); caixa(.62, .32 * s, .12, .34, .05, .04, "#8a949e", bev=.01, metal=.4)
        caixa(1.15, 0, .30, .02, .36, .22, "#2a2f36", bev=.015)
        for i in range(4): caixa(1.163, 0, .325 + i * .05, .008, .32, .014, ARO, bev=0, metal=.5)
        _farois(1.13, .33, .245, .05); _lanternas(-1.2, .25, .2, .08, .06); caixa(1.16, 0, .15, .06, .62, .10, "#c9d0d6", bev=.025, metal=.4, rug=.35); caixa(1.195, 0, .175, .008, .16, .05, "#ffffff", bev=0); caixa(.7, 0, .98, .2, .5, .04, cor, bev=.015)
        for i in range(3): bola(.8, -.16 + i * .16, 1.0, .022, "#ffb000", sub=2, emis=.4)
    w = dict(w=.13); return _monta(nome, corpo, [(.86, -.27, r, w), (.86, .27, r, w), (-.52, -.27, r, w), (-.52, .27, r, w), (-.88, -.27, r, w), (-.88, .27, r, w)], x, y, z, rotz, e)


def trator(nome, x, y, rotz=0, z=CH, e=1.):
    V, V2, A = "#2f9e44", "#237a35", "#ffd43b"
    def corpo():
        perfil([(-.02, .30), (.02, .64), (.12, .67), (.60, .60), (.655, .54), (.655, .30)], .34, V, topo=.86, bev=.04, coat=.5, rug=.35)
        caixa(.05, 0, .2, 1.0, .2, .14, "#39424e", bev=.03); caixa(.662, 0, .33, .015, .24, .22, "#1d2126", bev=.02)
        for i in range(4): caixa(.672, 0, .35 + i * .05, .006, .2, .012, ARO, bev=0, metal=.4)
        for s in (-1, 1):
            caixa(.34, .172 * s, .42, .3, .012, .04, A, bev=.005); [caixa(.24 + i * .07, .176 * s, .50, .035, .01, .06, "#1d2126", bev=.004) for i in range(4)]
            perfil([(-.72, .42)] + arco(-.38, .33, .40, 165, 15) + [(.0, .40), (.0, .36)] + arco(-.38, .33, .355, 5, 175), .17, V2, y=.36 * s, bev=.015); caixa(-.02, .26 * s, .25, .26, .16, .03, "#39424e", bev=.01)
        caixa(-.36, 0, .28, .5, .46, .10, "#39424e", bev=.02); caixa(-.38, 0, .43, .26, .30, .07, "#23272c", bev=.03, rug=.7); caixa(-.51, 0, .46, .06, .30, .26, "#23272c", rot=(0, -10, 0), bev=.03, rug=.7); cil(-.38, 0, .36, .05, .1, "#39424e")
        cil(-.05, 0, .60, .012, .30, "#39424e", rot=(0, -38, 0), centro=True, v=10, bev=0); anel(-.14, 0, .70, .095, .013, "#23272c", rot=(0, -38, 0)); caixa(-.14, 0, .694, .012, .17, .012, "#23272c", rot=(0, -38, 0), bev=0)
        for sx in (-.66, .0):
            for s in (-1, 1): cil(sx, .25 * s, .42 if sx < 0 else .60, .016, .95 if sx < 0 else .77, "#39424e", v=10, bev=0)
        caixa(-.33, 0, 1.36, .82, .60, .05, V, bev=.022); caixa(-.33, 0, 1.405, .6, .4, .02, A, bev=.008)
        cil(.42, .10, .62, .022, .34, "#39424e", v=14, bev=.004); cil(.42, .10, .95, .03, .05, "#7d868f", v=14, bev=.004, metal=.4); _farois(.655, .575, .12, .034); _lanternas(-.72, .52, .36, .06, .05)
        caixa(-.75, 0, .22, .12, .06, .05, "#39424e", bev=.01)
    return _monta(nome, corpo, [(.48, -.25, .20, dict(w=.12, aro=A, trator=False)), (.48, .25, .20, dict(w=.12, aro=A)), (-.38, -.37, .33, dict(w=.18, aro=A, raios=6, trator=True)), (-.38, .37, .33, dict(w=.18, aro=A, raios=6, trator=True))], x, y, z, rotz, e)


def ambulancia(nome, x, y, rotz=0, z=CH, e=1.):
    r = .135
    def corpo():
        pt = [(-.72, .12), (-.735, .3), (-.72, .80), (-.67, .84), (.16, .84), (.40, .60), (.62, .50), (.70, .42), (.72, .12)] + arco(.45, r, .165, -8, 188) + [(.25, .10), (-.27, .10)] + arco(-.46, r, .165, -8, 188)
        perfil(pt, .60, "#ffffff", topo=.93, bev=.04, z0=.3, coat=.5, rug=.32); caixa(-.02, 0, .30, 1.44, .605, .065, "#e5383b", bev=.008); caixa(-.02, 0, .385, 1.43, .603, .022, "#ffd43b", bev=.003)
        caixa(.325, 0, .535, .03, .47, .27, VID, rot=(0, -46, 0), bev=.03, rug=.12, coat=.9)
        for s in (-1, 1):
            caixa(.17, .288 * s, .53, .24, .02, .20, VID, bev=.03, rug=.12, coat=.9); caixa(-.35, .298 * s, .47, .09, .012, .26, "#e5383b", bev=.012); caixa(-.35, .298 * s, .555, .26, .012, .09, "#e5383b", bev=.012); caixa(.36, .33 * s, .47, .04, .06, .09, "#2a2f36", bev=.014)
        for i, c in enumerate(("#ff3b3b", "#ffffff", "#3b82ff")): caixa(-.02, -.17 + i * .17, .84, .14, .15, .07, c, bev=.022, emis=.9)
        _farois(.69, .32, .22); _lanternas(-.735, .30, .24, .06, .12); caixa(.725, 0, .13, .04, .54, .07, "#c9d0d6", bev=.02); caixa(-.735, 0, .13, .04, .54, .06, "#c9d0d6", bev=.02); caixa(-.738, 0, .24, .008, .01, .52, "#aeb6bf", bev=0); caixa(.725, 0, .235, .012, .26, .07, "#2a2f36", bev=.008)
    return _monta(nome, corpo, [(.45, -.255, r), (.45, .255, r), (-.46, -.255, r), (-.46, .255, r)], x, y, z, rotz, e)


def moto(nome, x, y, cor, rotz=0, z=CH, e=1.):
    """moto de entrega, com baú; o piloto entra pelo jogo"""
    r = .135
    def corpo():
        perfil([(-.34, .26), (-.30, .37), (-.06, .36), (.02, .28), (.10, .26), (.20, .42), (.27, .42), (.29, .30), (.13, .14), (-.18, .13), (-.24, .22)], .15, cor, topo=.8, bev=.03, coat=.6, rug=.3); caixa(-.17, 0, .365, .30, .13, .04, "#23272c", bev=.018, rug=.8)
        cil(.245, 0, .42, .014, .22, "#39424e", rot=(0, -20, 0), centro=True, v=10, bev=0); cil(.21, 0, .525, .014, .36, "#39424e", rot=(90, 0, 0), centro=True, v=10, bev=0)
        for s in (-1, 1): cil(.21, .165 * s, .525, .02, .08, "#23272c", rot=(90, 0, 0), centro=True, v=12, bev=.004); cil(.20, .11 * s, .6, .006, .13, "#39424e", centro=True, v=6, bev=0); caixa(.195, .115 * s, .65, .01, .07, .045, "#39424e", bev=.01); cil(.31, .045 * s, .25, .012, .3, ARO, rot=(0, -22, 0), centro=True, v=8, bev=0, metal=.5)
        bola(.285, 0, .44, .05, "#fff6d8", esc=(.7, 1, 1), sub=3, emis=.3); caixa(-.40, 0, .40, .26, .30, .28, "#e5383b", bev=.03); caixa(-.40, 0, .60, .275, .315, .035, "#ffffff", bev=.012); texto("ENTREGA", -.40, -.153, .52, .062, "#ffffff", resposta=False); caixa(-.35, 0, .27, .015, .1, .035, "#e5383b", emis=.3, bev=.005)
        cil(-.10, -.09, .15, .026, .34, ARO, rot=(0, 84, 0), centro=True, v=12, metal=.5, bev=.005); caixa(-.02, 0, .13, .2, .13, .1, "#5b6470", bev=.02, metal=.4)
    return _monta(nome, corpo, [(.36, -.0001, r, dict(w=.07, raios=6)), (-.27, -.0001, r, dict(w=.08, raios=6))], x, y, z, rotz, e)


# ------------------------------------------------------------------ rua
def avenida(nome, x0, x1, y, r=.26, folga=.23, bulbo=.48, cor="#5d6670", z=CH, terra=False):
    """rua de duas mãos com balão de retorno nas pontas; a rota vai junto para o jogo"""
    def fita(b, B):
        a = math.asin(b / B); q = math.pi - a
        return [(x1 + B * math.cos(-q + 2 * q * i / 26), y + B * math.sin(-q + 2 * q * i / 26)) for i in range(27)] + [(x0 - B * math.cos(-q + 2 * q * i / 26), y - B * math.sin(-q + 2 * q * i / 26)) for i in range(27)]
    b, B = r + folga, bulbo + folga * .95
    o = placa(fita(b + .07, B + .07), 0, 0, z - .005, .05, "#e4e0d5" if not terra else "#c79a63", rot=(0, 0, 0), bev=0, rug=.9, coat=0); o = placa(fita(b, B), 0, 0, z + .008, .05, cor, rot=(0, 0, 0), bev=0, rug=.92, coat=0); o["terreno"] = 1
    n = max(2, int((x1 - x0) / .5))
    if not terra:
        for i in range(1, n - 1): caixa(x0 + (i + .5) * (x1 - x0) / n, y, z + .03, .24, .04, .008, "#fff3c4", bev=0, rug=.8)
    for cx in (x0, x1): cil(cx, y, z + .03, bulbo - .27, .05, "#e4e0d5", v=26, bev=.012, rug=.9); cil(cx, y, z + .045, bulbo - .33, .06, "#6fb64c", v=24, bev=.02, rug=.9); arbusto(cx, y, .42, z=z + .09)
    a = math.pi - math.asin(r / bulbo); u = lambda t: -a + 2 * a * t; m = 12
    pecas.ROTAS[nome] = [(x0 + .62 + (x1 - x0 - 1.24) * i / 7, y - r) for i in range(8)] + [(x1 + bulbo * math.cos(u(i / m)), y + bulbo * math.sin(u(i / m))) for i in range(1, m)] + [(x1 - .62 - (x1 - x0 - 1.24) * i / 7, y + r) for i in range(8)] + [(x0 - bulbo * math.cos(u(i / m)), y - bulbo * math.sin(u(i / m))) for i in range(1, m)]


def estrada(x0, x1, y, larg=.95, cor="#5d6670", z=CH, faixas=True):
    """rua reta que some nos túneis"""
    caixa((x0 + x1) / 2, y, z - .03, x1 - x0, larg + .14, .05, "#e4e0d5", bev=0, rug=.9, coat=0); o = caixa((x0 + x1) / 2, y, z - .017, x1 - x0, larg, .05, cor, bev=0, rug=.92, coat=0); o["terreno"] = 1
    n = int((x1 - x0) / .52)
    for i in range(n if faixas else 0): caixa(x0 + (i + .5) * (x1 - x0) / n, y, z + .032, .26, .045, .008, "#fff3c4", bev=0, rug=.8)
    for s in (-1, 1): caixa((x0 + x1) / 2, y + s * (larg / 2 - .05), z + .032, x1 - x0, .025, .006, "#ffffff", bev=0, rug=.8)


def tunel(x, y, lado, larg=1.0, alt=1.05, raio=.95, prof=.72, grama="#79bd52", bocas=None):
    """morrinho com boca de pedra; o jogo corta o veículo no plano x da boca"""
    bola(x + lado * .30, y, CH - .16, 1, grama, esc=(prof, raio, alt + .36), sub=4, rug=.9, coat=0)
    for dy, dz, q in ((-.34, .26, .16), (.3, .3, .2), (.02, .42, .15)): bola(x + lado * .3, y + dy * raio, CH + alt - .1 + dz * .1, q, ["#4f9d4a", "#5fb85a"][q > .17], sub=3, rug=.85, coat=0)
    rr = random.Random(int(abs(x) * 10) + (lado > 0)); cz = CH - .16; ez = alt + .36; folhas = [([], [], []) for _ in range(3)]
    for i in range(70 if "--leve" in sys.argv else 420):                         # touceiras, flores e pedras que quebram o liso do morro
        u, v = rr.uniform(0, 2 * math.pi), rr.uniform(.12, .96); px, py, pz = prof * math.cos(u) * math.sqrt(1 - v * v), raio * math.sin(u) * math.sqrt(1 - v * v), ez * v
        if px * lado < -.30 * prof and pz < alt * .98: continue
        n = Vector((px / prof ** 2, py / raio ** 2, pz / ez ** 2)).normalized(); c = (x + lado * .30 + px, y + py, cz + pz)
        if i % 23 == 0: bola(*c, rr.uniform(.05, .10), "#b9b6ae", esc=(1, .8, .7), sub=2, rug=.95, coat=0); continue
        if i % 11 == 0: bola(c[0] + n.x * .03, c[1] + n.y * .03, c[2] + n.z * .03, .028, rr.choice(["#ffffff", "#ffd43b", "#ff8fab"]), sub=1, coat=0)
        for k in range(4):                       # folha: triângulo fino que sai do morro e cai para o lado
            d = (n + Vector((rr.uniform(-.6, .6), rr.uniform(-.6, .6), .75))).normalized(); t = d.cross(Vector((rr.uniform(-1, 1), rr.uniform(-1, 1), .3))).normalized() * .024; h = rr.uniform(.05, .11); b0 = Vector(c) - n * .01; q = folhas[k % 3]; m0 = len(q[0])
            q[0].extend([b0 - t, b0 + t, b0 + d * h] * 2); q[1].extend([(m0, m0 + 1, m0 + 2), (m0 + 5, m0 + 4, m0 + 3)]); q[2].extend([(n * .8 + Vector((0, 0, .6))).normalized()] * 6)
    for (vs, fs, ns), tom_ in zip(folhas, ("#7fc757", "#8fd062", "#74bb4f")):
        me = bpy.data.meshes.new("f"); me.from_pydata(vs, [], fs); me.update(); o = bpy.data.objects.new("f", me); bpy.context.collection.objects.link(o); pecas._fim(o, tom_, bev=0, rug=.95, coat=0); me.normals_split_custom_set_from_vertices(ns)   # a folha herda a luz do morro
    for by, bl, ba in bocas or [(y, larg, alt)]:
        bx = x - lado * .28; w = bl / 2
        placa([(-w - .1, 0), (w + .1, 0)] + [((w + .1) * math.cos(t * math.pi / 14), ba - w * .72 + (w * .72 + .1) * math.sin(t * math.pi / 14)) for t in range(15)], bx + lado * .02, by, CH, .2, "#c9c3b4", rot=(90, 0, 90), bev=.02, rug=.9)
        placa([(-w, 0), (w, 0)] + [(w * math.cos(t * math.pi / 14), ba - w * .72 + w * .72 * math.sin(t * math.pi / 14)) for t in range(15)], bx - lado * .083, by, CH + .02, .012, "#1c2127", rot=(90, 0, 90), bev=0, rug=1, coat=0)
        for t in range(9): a = t * math.pi / 8; caixa(bx - lado * .09, by + (w + .05) * math.cos(a), CH + ba - w * .72 + (w * .72 + .05) * math.sin(a) - .055, .05, .12, .11, ["#d9d4c6", "#bdb6a6"][t % 2], rot=(math.degrees(a) - 90, 0, 0), bev=.012, rug=.9)


def faixa(x, y, larg=.95, comp=.5, z=CH):
    for i in range(5): caixa(x + (i - 2) * comp / 4.6, y, z + .033, comp / 9, larg, .006, "#ffffff", bev=0, rug=.8)


def trem(nome, x, y, cor="#f03e3e", z=CH):
    """bonde de dois carros com sanfona; roda sobre trilho"""
    def corpo():
        for k, sx in ((0, -1), (1, 1)):
            cx = .70 * sx
            perfil([(cx - .64 * sx, .13), (cx - .64 * sx, .84), (cx + .44 * sx, .84), (cx + .60 * sx, .74), (cx + .68 * sx, .42), (cx + .66 * sx, .13)][::sx], .56, cor, topo=.94, bev=.05, z0=.3, coat=.6, rug=.3)
            caixa(cx - .02 * sx, 0, .235, 1.30, .566, .05, "#ffffff", bev=.008)
            for s in (-1, 1):
                for i in range(3): caixa(cx + (-.44 + i * .32) * sx, .272 * s, .42, .26, .026, .28, VID, bev=.03, rug=.12, coat=.9)
                for q in (-.08, .08): caixa(cx + .40 * sx - .0 + q, .276 * s, .15, .145, .022, .60, tom(cor, -.25), bev=.012); caixa(cx + .40 * sx + q, .284 * s, .42, .10, .02, .28, VID, bev=.012, rug=.12)
                _far = bola(cx + .665 * sx, .19 * s, .28, .035, "#fff6d8", esc=(.6, 1, 1), sub=2, emis=.4)
            caixa(cx + .625 * sx, 0, .45, .03, .44, .28, VID, rot=(0, 13 * sx, 0), bev=.04, rug=.12, coat=.9); caixa(cx, 0, .84, .6, .34, .07, "#dfe5ea", bev=.02); caixa(cx, 0, .06, 1.1, .34, .09, "#2a2f36", bev=.02)
        for i in range(5): caixa(-.06 + i * .03, 0, .16, .016, .50, .64, "#39424e", bev=.004)
        for s in (-1, 1): cil(.55, .10 * s, 1.02, .008, .30, "#39424e", rot=(0, 32, 0), centro=True, v=6, bev=0)
        caixa(.47, 0, 1.15, .03, .38, .015, "#39424e", bev=0)
    with novos() as tudo:
        with novos() as c: corpo()
        vivo(nome + "_c", c.objs, (0, 0, 0))
        k = 0
        for wx in (-1.0, -.45, .45, 1.0):
            with novos() as w:
                for s in (-1, 1): cil(wx, .2 * s, .10, .095, .05, "#5b6470", rot=(90, 0, 0), centro=True, v=20, metal=.5); caixa(wx, .228 * s, .085, .14, .01, .03, ARO, bev=0)
            vivo(f"{nome}_r{k}", w.objs, (wx, 0, .10)); k += 1
    return vivo(nome, grupo([o for o in tudo.objs], x, y, z))


def turboelice(nome, x, y, z, rot):
    with novos() as a:
        cil(0, 0, 0, .27, 1.5, "#ffffff", rot=(0, 90, 0), centro=True, bev=.02, v=44); bola(.75, 0, 0, .27, "#ffffff", esc=(1.55, 1, 1), sub=4); cil(-1.05, 0, .055, .27, .66, "#ffffff", r2=.10, rot=(0, -84, 0), centro=True, v=44, bev=.02)
        caixa(1.0, 0, .075, .10, .30, .12, "#2c5364", rot=(0, 38, 0), bev=.035, rug=.12)
        for s in (-1, 1): caixa(-.1, .268 * s, -.02, 1.7, .02, .035, "#15aabf", bev=.006); [bola(-.62 + i * .19, .262 * s, .085, .042, "#7cc7e8", esc=(1, .3, 1.2), sub=2, rug=.12) for i in range(7)]; caixa(.60, .264 * s, -.1, .15, .015, .27, "#e6eef2", bev=.03)
        for s in (-1, 1): placa([(-.24, 0), (.24, 0), (.10, 1.5), (-.16, 1.5)], .1, .1 * s, .10, .055, "#15aabf", rot=(0, 0, 0) if s > 0 else (180, 0, 0), bev=.022); caixa(.02, 1.56 * s, .06, .22, .03, .14, "#f59f00", bev=.012)
        for i, s in enumerate((-1, 1)):
            cil(.24, .62 * s, .04, .095, .52, "#ffffff", r2=.075, rot=(0, 90, 0), centro=True, v=28, bev=.02); bola(.53, .62 * s, .04, .062, "#f59f00", esc=(1.4, 1, 1), sub=3)
            with novos() as h:
                for k in range(2): caixa(.54, .62 * s, -.23, .018, .07, .54, "#39424e", rot=(k * 90, 0, 0), bev=.006)
            vivo("helice%d" % i, h.objs, (.54, .62 * s, .04))
        for s in (-1, 1): placa([(-.15, 0), (.13, 0), (.02, .58), (-.14, .58)], -1.22, .02 * s, .62, .04, "#15aabf", rot=(0, 0, 0) if s > 0 else (180, 0, 0), bev=.014)
        placa([(-.24, 0), (.30, 0), (-.02, .58), (-.26, .58)], -1.14, 0, .10, .05, "#f59f00", bev=.02); bola(0, 0, -.27, .03, "#e5383b", sub=2, emis=1.)
        for wx, wy in ((.72, 0), (-.05, -.24), (-.05, .24)): cil(wx, wy, -.34, .012, .16, "#5b6470", v=6, bev=0); cil(wx, wy, -.36, .055, .045, BORR, rot=(90, 0, 0), centro=True, v=16, bev=.01)
    g = a.poe(x, y, z, rot[2]); g.rotation_euler = [math.radians(v) for v in rot]; return vivo(nome, g)


def balsa(nome, x, y, rotz):
    with novos() as f:
        placa([(-1.05, -.34), (.72, -.34), (1.02, -.2), (1.2, 0), (1.02, .2), (.72, .34), (-1.05, .34)], 0, 0, .08, .32, "#f03e3e", rot=(0, 0, 0), bev=.06, coat=.5); placa([(-1.07, -.355), (.72, -.355), (1.04, -.21), (1.22, 0), (1.04, .21), (.72, .355), (-1.07, .355)], 0, 0, .205, .045, "#ffffff", rot=(0, 0, 0), bev=.015); placa([(-1.0, -.29), (.70, -.29), (.98, -.17), (1.12, 0), (.98, .17), (.70, .29), (-1.0, .29)], 0, 0, .24, .02, "#c79a63", rot=(0, 0, 0), bev=0)
        caixa(-.25, 0, .25, 1.0, .44, .36, "#ffffff", bev=.05); caixa(-.25, 0, .61, 1.16, .54, .045, "#f03e3e", bev=.015)
        for s in (-1, 1): [caixa(-.61 + i * .24, .222 * s, .36, .19, .015, .17, VID, bev=.02, rug=.12) for i in range(4)]; guarda_corpo(-.8, .32, .25 * s, .655, .15); boia_salva(.12 + .0, .232 * s, .33, .06)
        caixa(.1, 0, .655, .34, .36, .25, "#ffffff", bev=.04); caixa(.275, 0, .71, .012, .30, .14, VID, bev=.015, rug=.12); caixa(.1, 0, .905, .42, .44, .035, "#f03e3e", bev=.01)
        cil(-.45, 0, .65, .075, .26, "#39424e", v=20); cil(-.45, 0, .80, .08, .06, "#ffd43b", v=20, bev=0); cil(.1, 0, .93, .01, .3, "#e9edf1", v=8, bev=0); bola(.1, 0, 1.23, .025, "#ff5a4f", sub=2, emis=1.); caixa(-.95, 0, .24, .02, .02, .4, "#e9edf1", bev=0); caixa(-1.07, 0, .5, .22, .012, .14, "#2f9e44", bev=0)
        for i in range(3): cil(-.75 + i * .6, -.37, .1, .06, .05, BORR, rot=(90, 0, 0), centro=True, v=14, bev=.012)
    return vivo(nome, f.poe(x, y, -.02, rotz, .95))
