"""Capi, a capivara auditora. Uso: python mascote.py <saida> [--res N]"""
import sys, os
from pecas import *
import pecas

PELO, ESC, CLARO = "#b9793f", "#8a5428", "#d9a26b"


def subd(o, n=2):
    m = o.modifiers.new("s", "SUBSURF"); m.levels = m.render_levels = n; return o


def braco(ombro, mao):
    o, m = Vector(ombro), Vector(mao); d = m - o; meio = (o + m) / 2
    with novos() as n:
        cil(*meio, .17, d.length, PELO, r2=.14, centro=True, bev=.05, rug=.8)
        c = bpy.context.object; c.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
        bola(*m, .19, PELO, rug=.8); bola(*o, .19, "#17406d", rug=.7)
    vivo("bracoD" if ombro[0] > 0 else "bracoE", n.objs, o)


def capi(pose):
    # corpo com colete
    bola(0, 0, 1.0, .85, PELO, esc=(1, .86, 1.15), rug=.85, coat=0, sub=6)
    bola(0, -.02, 1.02, .895, "#17406d", esc=(1, .875, .98), rug=.7, coat=0, sub=6)
    bola(0, -.2, .98, .80, CLARO, esc=(.6, .82, 1.07), rug=.85, coat=0, sub=6)
    for s in (-1, 1):
        caixa(.34 * s, -.72, .92, .3, .06, .05, "#ffd43b", rot=(8, 0, 22 * s), bev=.02, emis=.2)
        bola(.38 * s, -.18, .2, .3, ESC, esc=(1, 1.35, .62), rug=.85, coat=0)
    cil(.42, -.64, 1.42, .13, .05, "#ffd43b", rot=(78, 0, 30), centro=True, metal=.5, rug=.3)
    # cabeça: bloco arredondado, focinho comprido
    zc = 2.28
    h = caixa(0, .05, zc - .52, 1.22, 1.1, 1.04, PELO, bev=.36, rug=.85, coat=0); h.modifiers["b"].segments = 8
    f = caixa(0, -.52, zc - .56, .98, .86, .74, CLARO, bev=.3, rug=.85, coat=0); f.modifiers["b"].segments = 8
    caixa(0, -.93, zc - .10, .56, .2, .22, ESC, bev=.09, rug=.5)
    for s in (-1, 1):
        bola(.14 * s, -1.04, zc + .02, .045, "#2b1a10", sub=3)
        bola(.5 * s, .22, zc + .52, .17, ESC, esc=(1, .6, 1.05), rug=.85, coat=0); bola(.5 * s, .13, zc + .52, .1, "#e8a98c", esc=(1, .5, 1.05), rug=.8, coat=0)
    # boné do fisco
    b = cil(0, .1, zc + .42, .52, .3, "#e5383b", r2=.42, bev=.1); caixa(0, -.42, zc + .43, .7, .5, .07, "#c92a2a", bev=.03)
    cil(0, -.375, zc + .6, .13, .05, "#ffffff", rot=(84, 0, 0), centro=True)
    placa([(-.065, .0), (-.04, .025), (-.015, -.01), (.045, .06), (.07, .035), (-.015, -.055)], 0, -.41, zc + .6, .03, "#2fb344")
    # olhos e boca por pose
    for s in (-1, 1):
        x, y, z = .33 * s, -.525, zc + .2
        if pose == "feliz":
            anel(x, y - .02, z - .04, .1, .032, "#2b1a10", rot=(90, 0, 0)); caixa(x, y - .03, z - .22, .32, .16, .17, PELO, bev=.05, rug=.85, coat=0)
        else:
            bola(x, y, z, .15, "#ffffff", esc=(1, .5, 1.1)); bola(x + (.03 if pose == "pensa" else 0), y - .06, z + (.04 if pose == "pensa" else -.01), .088, "#22150d", esc=(1, .5, 1.1)); bola(x + .03, y - .105, z + .04, .028, "#ffffff", sub=2)
        if pose == "ops":
            caixa(x, y - .06, z + .17, .3, .07, .06, ESC, rot=(0, 20 * s, 0), bev=.025)
        elif pose == "pensa":
            caixa(x, y - .06, z + (.24 if s > 0 else .18), .28, .07, .06, ESC, rot=(0, -8 * s, 0), bev=.025)
    if pose == "ops":
        cil(0, -.95, zc - .34, .1, .06, "#5c1f1f", rot=(90, 0, 0), centro=True)
    else:
        bola(0, -.9, zc - .32, .2 if pose == "feliz" else .15, "#5c1f1f", esc=(1.15, .28, .62)); caixa(0, -.97, zc - .33, .17, .05, .12, "#ffffff", bev=.02)
    # braços
    if pose == "ola":
        braco((.72, -.1, 1.45), (1.18, -.35, 2.15)); braco((-.72, -.1, 1.45), (-.86, -.55, .95))
    elif pose == "feliz":
        braco((.72, -.1, 1.45), (1.2, -.25, 2.3)); braco((-.72, -.1, 1.45), (-1.2, -.25, 2.3))
        for i, c in enumerate(["#ffd43b", "#e5383b", "#1c7ed6", "#2fb344", "#f06595", "#ffd43b", "#1c7ed6"]):
            caixa(-1.5 + i * .5, .1 - .3 * (i % 2), 3.1 + .28 * ((i * 3) % 4), .13, .03, .18, c, rot=(i * 40, i * 25, i * 60), bev=.01)
    elif pose == "ops":
        braco((.72, -.1, 1.45), (.72, -.62, 2.18)); braco((-.72, -.1, 1.45), (-.72, -.62, 2.18))
    elif pose == "pensa":
        braco((-.72, -.1, 1.45), (-.3, -.85, 1.42)); braco((.72, -.1, 1.45), (1.05, -.7, 1.5))
        cil(1.1, -.78, 1.72, .05, .5, "#8a4b1f", rot=(0, 12, 0), centro=True); anel(1.2, -.8, 2.22, .3, .05, "#ffd43b", rot=(90, 0, 0), metal=.4); cil(1.2, -.8, 2.22, .28, .03, "#dff4ff", rot=(90, 0, 0), centro=True, alfa=.3, rug=.05)
    if pose == "mergulho":
        braco((.72, -.1, 1.45), (1.25, -.6, 1.15)); braco((-.72, -.1, 1.45), (-1.25, -.6, 1.15))
        for s in (-1, 1): anel(.33 * s, -.62, zc + .2, .25, .06, "#ffb000", rot=(90, 0, 0)); cil(.33 * s, -.62, zc + .2, .24, .05, "#c9f2ff", rot=(90, 0, 0), centro=True, alfa=.25, rug=.05)
        caixa(0, -.08, zc + .13, 1.32, 1.05, .14, "#ffb000", bev=.05)
        cil(.74, -.3, zc + .3, .07, 1.3, "#e5383b", centro=True); cil(.74, -.3, zc + .92, .085, .22, "#ffffff", centro=True)
        cil(-.32, .82, .6, .22, .95, "#ffd43b", bev=.1); cil(.32, .82, .6, .22, .95, "#ffd43b", bev=.1)
        for s in (-1, 1): vivo("pe" + "DE"[s < 0], [placa([(-.2, 0), (.2, 0), (.36, .85), (0, 1.0), (-.36, .85)], .38 * s, -.3, .08, .08, "#ff5a3c", rot=(180, 0, 0), bev=.03)], (.38 * s, -.3, .08))
    if pose == "ola":
        with novos() as p:
            caixa(0, 0, 0, .62, .08, .8, "#8a5a35", bev=.04); caixa(0, -.05, .05, .52, .03, .66, "#ffffff", bev=.01); caixa(0, -.06, .72, .24, .06, .1, "#adb5bd", metal=.5)
            for i in range(3): caixa(.05, -.07, .15 + i * .18, .3, .01, .05, "#adb5bd", bev=0); caixa(-.17, -.07, .14 + i * .18, .08, .01, .08, "#2fb344", bev=0)
        p.poe(-.92, -.78, .72, -12)


if __name__ == "__main__":
    a = sys.argv[1:]; res = int(a[a.index("--res") + 1]) if "--res" in a else 760
    os.makedirs(a[0], exist_ok=True)
    for pose in ("ola", "feliz", "ops", "pensa"):
        limpa(); estudio(res, escala=4.3, amostras=64, alvo=(0, -.1, 1.72), elev=8, azim=-14, prop=1.0)
        capi(pose); render(f"{a[0]}/capi-{pose}.png"); print("OK", pose, flush=True)
