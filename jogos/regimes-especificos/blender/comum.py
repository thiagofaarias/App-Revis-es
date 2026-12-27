"""Peças que não pertencem a uma ilha: Capi, barco, bichos, nuvens, baús e o recife do mergulho."""
from pecas import *
from pecas import _blob
from detalhes import *
from veiculos import carro

PASSO, NIVEIS = 3.6, 8                     # o jogo usa os mesmos números (ver mergulho em cenas.js)
raio = lambda k: 4.5 - .27 * k


def casco(cor1, cor2, cor3):
    """casco em cavernas: cada seção é um U, da quilha às bordas"""
    sec = [(-1.95, .62, .42, .98), (-1.7, .70, .08, .92), (-1.0, .78, -.16, .84), (0, .80, -.20, .82), (.9, .72, -.14, .88), (1.5, .50, .06, 1.0), (1.95, .24, .40, 1.16), (2.2, .03, .80, 1.30)]
    def U(x, w, k, g, t): a = t * math.pi / 2; return (x, w * math.sin(a) ** .72, k + (g - k) * (1 - math.cos(a)) ** 1.05)
    for t0, t1, c, ex in ((0, .62, cor1, 0), (.62, .72, cor3, .012), (.72, 1, cor2, 0)):
        for s in (-1, 1):
            n = 7; vs, fs = [], []
            for x, w, k, g in sec:
                for i in range(n): q = U(x, w + ex, k, g, t0 + (t1 - t0) * i / (n - 1)); vs.append((q[0], q[1] * s, q[2]))
            for j in range(len(sec) - 1):
                for i in range(n - 1): f = (j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1); fs.append(f if s < 0 else f[::-1])
            me = bpy.data.meshes.new("ca"); me.from_pydata(vs, [], fs); me.update(); o = bpy.data.objects.new("ca", me); bpy.context.collection.objects.link(o)
            o.data.materials.append(mat(c, rug=.35, coat=.5)); m = o.modifiers.new("s", "SOLIDIFY"); m.thickness = .05
            for f in me.polygons: f.use_smooth = True
    x, w, k, g = sec[0]; placa([(U(x, w, k, g, i / 8)[1], U(x, w, k, g, i / 8)[2]) for i in range(9)] + [(-U(x, w, k, g, i / 8)[1], U(x, w, k, g, i / 8)[2]) for i in range(8, 0, -1)], x + .02, 0, 0, .06, cor2, rot=(90, 0, 90), bev=.01)
    for s in (-1, 1):
        for (x0, w0, _, g0), (x1, w1, _, g1) in zip(sec, sec[1:]): L = math.dist((x0, w0, g0), (x1, w1, g1)); caixa((x0 + x1) / 2, s * (w0 + w1) / 2, (g0 + g1) / 2 - .02, L * 1.04, .09, .05, "#a8703f", rot=(0, -math.degrees(math.asin((g1 - g0) / L)), s * math.degrees(math.atan2(w1 - w0, x1 - x0))), bev=.015, rug=.6)


def barco():
    casco("#e8483a", "#ffffff", "#ffd43b")
    for i in range(9): y = -.6 + i * .15; L = 3.1 - abs(y) * 1.5; caixa(-.25, y, .10, L, .14, .05, ["#c98f55", "#bd8449", "#d49c64"][i % 3], bev=.008, rug=.8)
    for x in (-1.15, 1.05): caixa(x, 0, .42, .34, 1.4 if x < 0 else 1.05, .06, "#a8703f", bev=.015, rug=.7)
    cil(-.55, 0, .12, .065, 3.1, "#8a5a35", r2=.045, rug=.7); bola(-.55, 0, 3.24, .075, "#ffd43b", sub=3, metal=.4); cil(.10, -.02, 1.12, .035, 1.5, "#8a5a35", rot=(0, 90, 0), centro=True, rug=.7)
    # vela estufada
    def vela(pts0, pts1, cor, nome=None, n=9, m=7, dy=0):
        vs, fs = [], []
        for i in range(n + 1):
            v = i / n; a = Vector(pts0[0]).lerp(Vector(pts0[1]), v); b = Vector(pts1[0]).lerp(Vector(pts1[1]), v)
            for j in range(m + 1): u = j / m; q = a.lerp(b, u); q.y += -.30 * math.sin(u * math.pi) ** .8 * math.sin(min(1, v * 1.25 + .1) * math.pi) + dy; vs.append(tuple(q))
        for i in range(n):
            for j in range(m): k = i * (m + 1) + j; fs.append((k, k + 1, k + m + 2, k + m + 1))
        me = bpy.data.meshes.new("ve"); me.from_pydata(vs, [], fs); me.update(); o = bpy.data.objects.new("ve", me); bpy.context.collection.objects.link(o); o.data.materials.append(mat(cor, rug=.9, coat=0)); [setattr(f, "use_smooth", True) for f in me.polygons]; q = o.modifiers.new("s", "SOLIDIFY"); q.thickness = .02; return o
    with novos() as v:
        vela(((-.48, 0, 1.2), (-.50, 0, 3.05)), ((.82, 0, 1.18), (-.46, 0, 3.04)), "#fff6de"); vela(((-.485, 0, 1.75), (-.492, 0, 2.15)), ((.45, 0, 1.75), (.17, 0, 2.15)), "#e8483a", dy=-.012, n=4)
    vivo("vela", v.objs, (-.55, 0, 1.1)); ao_vento(v.objs, 1.1, 2.2, .5)
    for a, b in (((-.55, 0, 3.15), (2.1, 0, 1.25)), ((-.55, 0, 3.15), (-1.9, 0, .98))): d = Vector(b) - Vector(a); c = (Vector(a) + Vector(b)) / 2; o = cil(c.x, c.y, c.z, .011, d.length, "#e9e2cf", centro=True, v=6, bev=0); o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    with novos() as f: caixa(-.67, 0, 3.0, .28, .015, .17, "#2f9e44", bev=0)
    ao_vento(f.objs, 2.5, .6, 1.)
    boia_salva(-.1, -.835, .60, .17); caixa(-1.5, .28, .14, .42, .38, .34, "#b0713d", bev=.03, rug=.8); caixa(-1.5, .28, .29, .44, .40, .045, "#8a5a35", bev=.01, rug=.8); anel(-1.45, -.3, .19, .14, .035, "#e9dcb8", rug=.9); anel(-1.45, -.3, .24, .11, .035, "#e9dcb8", rug=.9)
    with novos() as l: caixa(-2.05, 0, -.05, .1, .05, .95, "#8a5a35", bev=.02); cil(-1.75, 0, .95, .028, .7, "#8a5a35", rot=(0, 84, 0), centro=True, v=10, bev=0)
    vivo("leme", l.objs, (-2.03, 0, .5))
    with novos() as l: cil(2.02, 0, 1.28, .02, .3, "#39424e", v=8, bev=0); cil(2.02, 0, 1.5, .06, .13, "#fff3c4", v=14, bev=0, emis=1.6); cil(2.02, 0, 1.63, .075, .05, "#39424e", r2=.02, v=14, bev=0); cil(2.02, 0, 1.47, .07, .03, "#39424e", v=14, bev=0)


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
    carro("comprador", 6, 4, "#7048e8", 0, 0, .95)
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


def portao():
    """A cancela da pergunta de crédito: um pedaço de rua com a cabine, em três estados (dúvida, abre, barra)."""
    X, Y = .2, .65                          # mesma cancela das ilhas, deslocada (-2.15, +2.75)
    _blob(2.75, -.3, .28, "#f8dfa6", 5, var=.05, ry=.92, bev=.2, rug=.85, coat=0); _blob(2.5, .1, .5, "#86c85c", 5, var=.045, ry=.92, bev=.14, rug=.8, coat=0)["grama"] = 1
    caixa(-.2, 0, CH - .06, 1.16, 4.46, .07, "#cfd6dd", bev=.02, rug=.9); caixa(-.2, 0, CH - .055, .98, 4.42, .085, "#4a525d", bev=.01, rug=.95)
    for i in range(8): caixa(-.2, -1.95 + i * .55, CH + .03, .05, .26, .004, "#f1f3f5", bev=0, rug=.9)
    caixa(-.2, -.42, CH + .03, .94, .10, .005, "#ffffff", bev=0, rug=.9)
    caixa(X + .95, Y, CH - .02, .95, .85, .07, "#c3c9cf", bev=.02, rug=.9); caixa(X + 1.0, Y, CH + .04, .62, .5, .96, "#f4f6f8", bev=.08); caixa(X + 1.0, Y, CH + .04, .635, .515, .13, "#39424e", bev=.03)
    caixa(X + 1.0, Y - .01, CH + 1.0, .7, .58, .12, "#39424e"); caixa(X + 1.0, Y - .255, CH + .3, .38, .02, .5, tom("#f4f6f8", -.12), bev=.01); caixa(X + 1.14, Y - .27, CH + .5, .03, .02, .1, "#5b6470", bev=.004)
    for i in range(4): caixa(X + 1.0, Y - .268, CH + .36 + i * .035, .22, .01, .012, "#5b6470", bev=0)
    cil(X + .72, Y - .16, CH + 1.1, .06, .035, "#23272c", v=16, bev=.006); cil(X + 1.0, Y - .02, CH + 1.12, .05, .4, "#5b6470")
    cil(X - 1.72, Y - .34, CH, .045, .62, "#39424e", v=14, bev=.01); caixa(X - 1.72, Y - .34, CH + .6, .18, .12, .05, "#39424e", bev=.012); caixa(X - 1.72, Y - .34, CH - .01, .22, .22, .05, "#c3c9cf", bev=.012, rug=.9)
    for k, est in enumerate(("cond", "yes", "no")):
        cor = SINAL[est]; comp = 2.5
        with novos() as n:
            for i in range(6): caixa(-.1 - (i + .5) * comp / 6, 0, -.09, comp / 6, .12, .18, cor if i % 2 == 0 else "#ffffff", bev=.015)
            cil(0, 0, 0, .17, .3, "#39424e", rot=(90, 0, 0), centro=True); cil(0, -.155, 0, .09, .03, "#cfd6dd", rot=(90, 0, 0), centro=True, metal=.5, v=20, bev=.006); caixa(.24, 0, -.12, .26, .2, .24, "#39424e", bev=.03)
            for i in range(3): bola(-.5 - i * .85, -.075, 0, .028, "#ff5a4f" if est == "no" else "#ffd43b", sub=2, emis=1.)
        vivo(f"b{k}", n.poe(X + .85, Y - .34, CH + .74))
        with novos() as n: bola(0, 0, 0, .055, cor, esc=(1, 1, 1.1), sub=2, emis=.9)
        vivo(f"l{k}", n.poe(X + .72, Y - .16, CH + 1.16))
        with novos() as n:
            cil(0, 0, 0, .42, .14, "#ffffff", rot=(90, 0, 0), centro=True); cil(0, -.06, 0, .36, .1, cor, rot=(90, 0, 0), centro=True, emis=.25)
            if est == "no":
                for a in (45, -45): caixa(0, -.14, -.045, .42, .06, .09, "#ffffff", rot=(0, a, 0), bev=.02)
            elif est == "yes": placa([(-.2, .0), (-.13, .07), (-.05, -.02), (.14, .19), (.21, .12), (-.05, -.16)], 0, -.14, 0, .06, "#ffffff")
            else: texto("?", 0, -.125, 0, .50, "#ffffff", resposta=False)
        vivo(f"s{k}", n.poe(X + 1.0, Y - .02, CH + 1.82))
    arvore(-1.62, 1.2, .82); arbusto(1.75, 1.25, .9); arbusto(-1.15, 1.72, .7); arbusto(1.95, .2, .6); pedra(-2.15, -1.25, .8); pedra(2.2, -.95, .6)
    flores(-1.5, -.75, 6, "#ff922b", 3); flores(1.75, -.7, 5, "#ff6b8b", 8); flores(-1.75, .25, 4, "#ffffff", 5)


COMUM = dict(barco=barco, fauna=fauna, recife=recife, portao=portao)
