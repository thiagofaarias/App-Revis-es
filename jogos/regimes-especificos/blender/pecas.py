"""Biblioteca de peças 3D do Arquipélago dos Regimes (Blender como módulo Python).

Convenção de eixos: x = direita da tela, y = para o fundo, z = para cima.
Toda ilha repete a mesma gramática visual, sempre nos mesmos lugares:
  totem (fundo-esquerda)   = alíquota
  balança (frente-esquerda)= base de cálculo
  cancela (frente-direita) = crédito de quem compra
  pegadinha (fundo-direita)
"""
import math, os, random
import bpy
from mathutils import Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
FONTE = None
RESPOSTAS = []      # objetos escondidos na versão "maquete em branco"
PISTAS = {}         # nome da pista -> ponto 3D (vira coordenada 2D no jogo)
ROTAS = {}          # nome do veículo -> pontos (x, y) do caminho fechado que ele percorre
VIVOS = {}          # nome -> eixo (empty) de um conjunto que se mexe no 3D ao vivo
_MATS = {}

SINAL = dict(no="#e5383b", yes="#2fb344", cond="#f7a917", ree="#3d7be0")


def lin(h):
    h = h.lstrip("#")
    f = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))


def mat(cor, rug=.5, metal=0., emis=0., alfa=1., coat=.15):
    k = (cor, rug, metal, emis, alfa, coat)
    if k in _MATS:
        return _MATS[k]
    m = bpy.data.materials.new(str(k))
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    c = lin(cor)
    b.inputs["Base Color"].default_value = (*c, 1)
    b.inputs["Roughness"].default_value = rug
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = .25
    if emis:
        b.inputs["Emission Color"].default_value = (*c, 1)
        b.inputs["Emission Strength"].default_value = emis
    if alfa < 1:
        b.inputs["Transmission Weight"].default_value = 1 - alfa
        b.inputs["IOR"].default_value = 1.2
    _MATS[k] = m
    return m


def limpa():
    global FONTE
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _MATS.clear(); RESPOSTAS.clear(); PISTAS.clear(); VIVOS.clear(); ROTAS.clear()
    FONTE = bpy.data.fonts.load(os.path.join(AQUI, "Fredoka-Bold.ttf"))


def _fim(o, cor, bev=.04, seg=3, liso=True, rot=None, **mk):
    if rot is not None:
        o.rotation_euler = [math.radians(a) for a in rot]
    if isinstance(cor, str):
        cor = mat(cor, **mk)
    if cor:
        o.data.materials.clear(); o.data.materials.append(cor)
    if liso:
        for p in o.data.polygons:
            p.use_smooth = True
    if bev:
        b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = seg
        b.limit_method = "ANGLE"; b.angle_limit = math.radians(35); b.harden_normals = True
    return o


def caixa(x, y, z, sx, sy, sz, cor, rot=(0, 0, 0), bev=.05, **mk):
    """z = base da caixa."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + sz / 2))
    o = bpy.context.object
    o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _fim(o, cor, bev=min(bev, min(sx, sy, sz) * .45), rot=rot, **mk)


def cil(x, y, z, r, h, cor, r2=None, rot=(0, 0, 0), v=40, bev=.03, centro=False, **mk):
    zc = z if centro else z + h / 2
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2,
                                    depth=h, location=(x, y, zc))
    return _fim(bpy.context.object, cor, bev=min(bev, h * .3, r * .3), rot=rot, **mk)


def bola(x, y, z, r, cor, esc=(1, 1, 1), rot=(0, 0, 0), sub=4, **mk):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=(x, y, z))
    o = bpy.context.object
    o.scale = esc
    return _fim(o, cor, bev=0, rot=rot, **mk)


def anel(x, y, z, R, r, cor, rot=(0, 0, 0), **mk):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64,
                                     minor_segments=16, location=(x, y, z))
    return _fim(bpy.context.object, cor, bev=0, rot=rot, **mk)


def prisma(x, y, z, sx, sy, sz, cor, rotz=0, bev=.04, **mk):
    """Telhado de duas águas, cumeeira ao longo de x."""
    a, b = sx / 2, sy / 2
    vs = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-a, 0, sz), (a, 0, sz)]
    fs = [(0, 3, 2, 1), (0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5)]
    me = bpy.data.meshes.new("p"); me.from_pydata(vs, [], fs); me.update()
    o = bpy.data.objects.new("p", me); bpy.context.collection.objects.link(o)
    o.location = (x, y, z)
    return _fim(o, cor, bev=bev, rot=(0, 0, rotz), **mk)


def placa(pts, x, y, z, esp, cor, rot=(90, 0, 0), bev=.02, **mk):
    """Polígono 2D extrudado (ícones, setas, camisas)."""
    if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1])) < 0: pts = pts[::-1]      # horário vira a face para dentro
    n = len(pts)
    vs = [(p[0], p[1], -esp / 2) for p in pts] + [(p[0], p[1], esp / 2) for p in pts]
    fs = [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + \
         [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new("pl"); me.from_pydata(vs, [], fs); me.update()
    o = bpy.data.objects.new("pl", me); bpy.context.collection.objects.link(o)
    o.location = (x, y, z)
    return _fim(o, cor, bev=bev, rot=rot, liso=False, **mk)


def texto(t, x, y, z, tam, cor, rot=(90, 0, 0), esp=.018, resposta=True, alinh="CENTER", **mk):
    c = bpy.data.curves.new("t", "FONT")
    c.body = t; c.font = FONTE; c.size = tam; c.extrude = esp; c.bevel_depth = min(.006, tam * .015)
    c.bevel_resolution = 2; c.align_x = alinh; c.align_y = "CENTER"; c.space_line = .82
    o = bpy.data.objects.new("t", c); bpy.context.collection.objects.link(o)
    o.location = (x, y, z); o.rotation_euler = [math.radians(a) for a in rot]
    c.materials.append(mat(cor, **mk) if isinstance(cor, str) else cor)
    if resposta:
        RESPOSTAS.append(o)
    return o


def grupo(objs, x=0, y=0, z=0, rotz=0, esc=1):
    e = bpy.data.objects.new("g", None); bpy.context.collection.objects.link(e)
    for o in objs:
        if o.parent is None:
            o.parent = e
    e.location = (x, y, z); e.rotation_euler = (0, 0, math.radians(rotz)); e.scale = (esc,) * 3
    return e


class novos:
    """with novos() as n: ...  -> n.objs traz tudo que foi criado dentro do bloco."""
    def __enter__(self):
        self.antes = set(bpy.data.objects); return self

    def __exit__(self, *a):
        self.objs = [o for o in bpy.data.objects if o not in self.antes]

    def poe(self, *a, **k):
        return grupo(self.objs, *a, **k)


def vivo(nome, alvo, pivo=None):
    """Marca um grupo (ou uma lista de peças, com o ponto de giro) para se mexer no 3D ao vivo."""
    if not isinstance(alvo, bpy.types.Object):
        e = bpy.data.objects.new("v", None); bpy.context.collection.objects.link(e)
        e.location = pivo
        for o in alvo:
            if o.parent is None:
                o.parent = e; o.location = Vector(o.location) - Vector(pivo)
        alvo = e
    VIVOS[nome] = alvo
    return alvo


def ao_vento(objs, base, alt, forca=1.):
    for o in objs:
        o["vento"] = [float(base), float(alt), float(forca)]


def pista(nome, x, y, z):
    PISTAS[nome] = Vector((x, y, z))


# ------------------------------------------------------------------ terreno
def _blob(r, z0, z1, cor, seed, var=.06, ry=.86, fundo=1., bev=.12, **mk):
    rnd = random.Random(seed)
    fases = [(k, rnd.random() * 6.28, rnd.uniform(.4, 1)) for k in (2, 3, 5)]
    n = 120
    def raio(a): return 1 + var * sum(w * math.sin(k * a + f) for k, f, w in fases) / 1.6
    vs, fs = [], []
    for z, e in ((z0, fundo), (z1, 1.)):
        for i in range(n):
            a = 2 * math.pi * i / n
            vs.append((math.cos(a) * r * raio(a) * e, math.sin(a) * r * ry * raio(a) * e, z))
    fs = [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + \
         [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new("b"); me.from_pydata(vs, [], fs); me.update()
    o = bpy.data.objects.new("b", me); bpy.context.collection.objects.link(o)
    return _fim(o, cor, bev=bev, seg=4, **mk)


def _agua(r, seed):
    """Disco de água rasa que some nas bordas (a ilha é um recorte transparente)."""
    bpy.ops.mesh.primitive_circle_add(vertices=128, radius=r, fill_type="NGON", location=(0, 0, 0))
    o = bpy.context.object; o.scale = (1, .88, 1)
    m = bpy.data.materials.new("agua"); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    N = lambda t: nt.nodes.new("ShaderNode" + t)
    out, mix, tr, pb = N("OutputMaterial"), N("MixShader"), N("BsdfTransparent"), N("BsdfPrincipled")
    pb.inputs["Base Color"].default_value = (*lin("#5fe3dc"), 1)
    pb.inputs["Roughness"].default_value = .25
    tc, mp, gr, rp = N("TexCoord"), N("Mapping"), N("TexGradient"), N("ValToRGB")
    gr.gradient_type = "SPHERICAL"
    mp.inputs["Scale"].default_value = (1 / r,) * 3
    rp.color_ramp.elements[0].position = .0; rp.color_ramp.elements[0].color = (0, 0, 0, 1)
    rp.color_ramp.elements[1].position = .22; rp.color_ramp.elements[1].color = (.85, .85, .85, 1)
    L = nt.links.new
    L(tc.outputs["Object"], mp.inputs[0]); L(mp.outputs[0], gr.inputs[0]); L(gr.outputs[0], rp.inputs[0])
    L(rp.outputs[0], mix.inputs[0]); L(tr.outputs[0], mix.inputs[1]); L(pb.outputs[0], mix.inputs[2])
    L(mix.outputs[0], out.inputs[0])
    o.data.materials.append(m); o["agua"] = 1
    return o


def ilha(seed=1, grama="#86c85c", areia="#f8dfa6", r=5.3):
    _agua(6.95, seed)
    e = _blob(r * 1.075, -.05, .06, "#ffffff", seed, var=.075, bev=.03, rug=.6); e["espuma"] = 1
    _blob(r, -.3, .28, areia, seed, var=.05, bev=.2, rug=.85, coat=0)
    _blob(r * .91, .1, .5, grama, seed, var=.045, bev=.14, rug=.8, coat=0)["grama"] = 1
    return .5   # altura do chão


CH = .5


# ------------------------------------------------------------------ natureza
def tom(cor, k):
    """mesma cor, mais clara (k>0) ou mais escura"""
    c = [int(cor[i:i + 2], 16) for i in (1, 3, 5)]; return "#" + "".join("%02x" % max(0, min(255, round(v + (255 - v) * k if k > 0 else v * (1 + k)))) for v in c)


def arvore(x, y, e=1., cor="#3fa34d", z=CH):
    r = random.Random(int(x * 97 + y * 31)); g = r.random() * 6
    with novos() as _n:
        cil(x, y, z - .02, .115 * e, .16 * e, "#7d5130", r2=.075 * e, rug=.9, v=14); cil(x, y, z + .1 * e, .078 * e, .56 * e, "#8a5a35", r2=.052 * e, rug=.9, v=14, bev=0)
        for k in range(3): a = g + k * 2.1; cil(x + .09 * e * math.cos(a), y + .09 * e * math.sin(a), z + .62 * e, .032 * e, .32 * e, "#8a5a35", r2=.02 * e, rot=(-math.degrees(math.sin(a)) * .6, math.degrees(math.cos(a)) * .6, 0), centro=True, v=8, bev=0)
        bola(x, y, z + .98 * e, .40 * e, cor, sub=3, rug=.85, coat=0)
        for k in range(5): a = g + k * 1.257; bola(x + .27 * e * math.cos(a), y + .27 * e * math.sin(a), z + (.80 + .09 * (k % 2)) * e, (.225 + .04 * r.random()) * e, tom(cor, -.12 + .06 * (k % 3)), sub=3, rug=.85, coat=0)
        for k in range(4): a = g + .5 + k * 1.571; bola(x + .17 * e * math.cos(a), y + .17 * e * math.sin(a), z + (1.19 + .06 * (k % 2)) * e, (.19 + .03 * r.random()) * e, tom(cor, .10 + .05 * (k % 2)), sub=3, rug=.85, coat=0)
        bola(x + .02 * e, y, z + 1.36 * e, .17 * e, tom(cor, .2), sub=3, rug=.85, coat=0)
    ao_vento(_n.objs, z, 1.5 * e, 1.)


def pinheiro(x, y, e=1., cor="#2f8f5b", z=CH):
    with novos() as _n:
        cil(x, y, z, .08 * e, .4 * e, "#7b4f2e")
        for i, (r, h) in enumerate(((.5, .7), (.4, .6), (.28, .55))):
            cil(x, y, z + (.3 + i * .4) * e, r * e, h * e, cor, r2=.02, v=24, rug=.75, coat=0)
    ao_vento(_n.objs, z, 1.7 * e, .7)


def palmeira(x, y, e=1., z=.28, giro=0):
    with novos() as _n:
        for i in range(8):
            q = x + .012 * i * i * e; cil(q, y, z + i * .21 * e, (.105 - i * .006) * e, .235 * e, ["#a8733f", "#9a6838"][i % 2], r2=(.083 - i * .005) * e, v=14, bev=.012 * e, rug=.9)
        cil(x, y, z - .03, .15 * e, .1 * e, "#9a6838", r2=.1 * e, v=14, rug=.9)
        tx, tz = x + .012 * 64 * e, z + 8 * .21 * e
        for k in range(9):                          # folha com nervura, dobrada em três trechos e franjada
            a = math.radians(k * 40 + giro); c, s_ = math.cos(a), math.sin(a); ca = .1 if k % 2 else -.02; vs, fs = [], []
            perf = [(0, .0, .03), (.3, .16 + ca, .13), (.62, .14 + ca, .16), (.92, -.06 + ca, .12), (1.14, -.36 + ca, .02)]
            for d, h, w in perf:
                for u, q in ((-1, -.05), (0, .0), (1, -.05)): vs.append((tx + (d * c - u * w * s_) * e, y + (d * s_ + u * w * c) * e, tz + (h + q * (w > .05)) * e))
            for i in range(4):
                for j in (0, 1): m = i * 3 + j; fs.append((m, m + 3, m + 4, m + 1))
            me = bpy.data.meshes.new("fo"); me.from_pydata(vs, [], fs); me.update(); o = bpy.data.objects.new("fo", me); bpy.context.collection.objects.link(o); _fim(o, ["#36a35a", "#43b567", "#2f9350"][k % 3], bev=0, rug=.75, coat=0); m = o.modifiers.new("s", "SOLIDIFY"); m.thickness = .022 * e
        for k in range(4): a = k * 1.571 + .4; bola(tx + .1 * e * math.cos(a), y + .1 * e * math.sin(a), tz - .07 * e, .075 * e, ["#7a4a22", "#8f9c3a"][k % 2], sub=2, rug=.6)
    ao_vento(_n.objs, z, 2.2 * e, 1.3)


def arbusto(x, y, e=1., cor="#57b85a", z=CH):
    with novos() as _n:
        for dx, dy, r, k in ((-.17, .02, .18, -.1), (.02, .06, .245, 0), (.2, .0, .175, -.06), (-.06, -.1, .15, .08), (.1, -.1, .14, .14)): bola(x + dx * e, y + dy * e, z + r * .72 * e, r * e, tom(cor, k), sub=3, rug=.85, coat=0)
        for k in range(5): a = k * 2.4; bola(x + .2 * e * math.cos(a), y - .1 * e + .1 * e * math.sin(a), z + (.22 + .05 * (k % 3)) * e, .026 * e, ["#ff8787", "#ffffff"][k % 2], sub=1, rug=.7)
    ao_vento(_n.objs, z, .6 * e, .6)


def flores(x, y, n=5, cor="#ff6b8b", seed=0, esp=.35):
    with novos() as _n:
        r = random.Random(seed)
        for i in range(n + 3):
            a, b = x + r.uniform(-esp, esp), y + r.uniform(-esp, esp) * .7; h = r.uniform(.11, .2); g = r.random() * 6; c = cor if i % 3 else tom(cor, .45)
            cil(a, b, CH, .010, h, "#3f9a4d", v=6, bev=0)
            for k in range(5): q = g + k * 1.257; bola(a + .034 * math.cos(q), b + .034 * math.sin(q), CH + h + .008, .026, c, esc=(1, 1, .55), sub=1, rug=.7)
            bola(a, b, CH + h + .016, .018, "#ffd43b", sub=1); bola(a + .04, b, CH + .045, .035, "#4caf50", esc=(1.3, .5, .35), rot=(0, -35, g * 57), sub=1, rug=.8)
    ao_vento(_n.objs, CH, .2, .5)


def pedra(x, y, e=1., z=.28):
    for dx, dy, q, c in ((0, 0, .22, "#b9b6ae"), (.2, -.08, .13, "#a7a49c"), (-.14, -.13, .09, "#c8c5bd")): bola(x + dx * e, y + dy * e, z + q * .35 * e, q * e, c, esc=(1, .8, .68), rot=(0, 0, x * 50 + q * 300), sub=2, rug=.95, coat=0)


def caminho(pts, larg=.7, cor="#f3e3c0", z=CH):
    r = random.Random(int(pts[0][0] * 10 + 3))
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        d = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0); g = math.degrees(a); L = d + larg * .5
        caixa((x0 + x1) / 2, (y0 + y1) / 2, z - .02, L, larg, .055, tom(cor, -.10), rot=(0, 0, g), rug=.9, coat=0)
        n = max(1, round(L / .34)); m = max(2, round(larg / .3))                              # lajotas em fiadas desencontradas
        for i in range(n):
            for j in range(m):
                u, v = -L / 2 + (i + .5) * L / n, -larg / 2 + (j + .5) * larg / m; cx, cy = (x0 + x1) / 2 + u * math.cos(a) - v * math.sin(a), (y0 + y1) / 2 + u * math.sin(a) + v * math.cos(a)
                caixa(cx, cy, z + .018, L / n - .03, larg / m - .035, .025, tom(cor, r.uniform(-.07, .16)), rot=(0, 0, g), bev=.007, rug=.9, coat=0)


PESSOAS = False


def pessoa(x, y, z=CH, corpo="#ff7a59", pele="#e0a47c", e=1., cabelo="#3b2a22"):
    """No jogo as pessoas são articuladas e entram pelo elenco (src/vida.js); aqui só servem à imagem de reserva."""
    if not PESSOAS: return
    cil(x, y, z, .15 * e, .42 * e, corpo, r2=.10 * e, v=24, bev=.04); bola(x, y, z + .55 * e, .145 * e, pele, sub=3); bola(x, y + .02 * e, z + .60 * e, .15 * e, cabelo, sub=3, esc=(1, 1, .75))


# ------------------------------------------------------------------ gramática
def totem(txt, cor, x=-3.05, y=1.75, larg=2.1, alt=1.35, tam=.78, sub=None, tamsub=.31, pe=1.0, nome="aliq"):
    """Outdoor da ALÍQUOTA, com passarela, refletores e sapatas."""
    for s in (-1, 1):
        px = x + s * larg * .32; cil(px, y + .06, CH, .075, pe + .3, "#5b6470", metal=.2); caixa(px, y + .06, CH - .02, .3, .3, .09, "#b9c0c7", bev=.02, rug=.9)
        for k in range(4): cil(px + .1 * (1 if k % 2 else -1), y + .06 + .1 * (1 if k > 1 else -1), CH + .06, .014, .03, "#5b6470", v=6, bev=0)
        caixa(px, y + .16, CH + pe - .28, .05, .3, .05, "#5b6470", rot=(0, 0, 0), bev=.01)
    caixa(x, y - .16, CH + pe - .1, larg + .1, .2, .035, "#8a949e", bev=.008, metal=.3)
    caixa(x, y + .05, CH + pe, larg + .16, .16, alt + .16, "#ffffff", bev=.07)
    caixa(x, y - .03, CH + pe + .08, larg, .12, alt, cor, bev=.05); caixa(x, y - .085, CH + pe + .13, larg - .1, .02, alt - .1, tom(cor, .1), bev=.03)
    for s in (-1, 0, 1):
        lx = x + s * larg * .33; cil(lx, y - .15, CH + pe + alt + .19, .012, .26, "#39424e", rot=(62, 0, 0), centro=True, v=8, bev=0); caixa(lx, y - .28, CH + pe + alt + .2, .17, .09, .05, "#39424e", rot=(-26, 0, 0), bev=.012); caixa(lx, y - .285, CH + pe + alt + .188, .13, .06, .02, "#fff3c4", rot=(-26, 0, 0), bev=0, emis=1.)
    zc = CH + pe + .08 + alt / 2
    if sub:
        texto(txt, x, y - .115, zc + .17, tam, "#ffffff")
        texto(sub, x, y - .115, zc - alt * .30, tamsub, "#ffffff")
    else:
        texto(txt, x, y - .115, zc, tam, "#ffffff")
    pista(nome, x, y - .1, zc)


def balanca(x=-2.75, y=-2.0):
    """Balança da BASE; devolve a altura do prato, onde entra o objeto da ilha."""
    for sx in (-1, 1):
        for sy in (-1, 1): cil(x + .62 * sx, y + .4 * sy, CH - .02, .09, .06, "#23272c", v=18, bev=.012)
    caixa(x, y, CH + .015, 1.5, 1.05, .145, "#39424e", bev=.06); caixa(x, y, CH + .062, 1.515, 1.065, .03, "#ffd43b", bev=.008)
    caixa(x, y, CH + .16, 1.3, .9, .1, "#cfd6dd", metal=.4, rug=.3); caixa(x, y, CH + .252, 1.2, .8, .012, "#e6ebef", bev=.004, metal=.3, rug=.4)
    caixa(x, y - .56, CH + .02, .62, .1, .3, "#232a33", rot=(-18, 0, 0))
    caixa(x - .04, y - .62, CH + .12, .40, .04, .14, "#8ff0c8", rot=(-18, 0, 0), emis=.6, bev=.01)
    for i in range(3): cil(x + .23, y - .625 + i * .018, CH + .11 + i * .055, .017, .02, ["#e5383b", "#ffd43b", "#51cf66"][i], rot=(72, 0, 0), centro=True, v=12, bev=0, emis=.3)
    pista("base", x, y, CH + .7)
    return CH + .26


def cancela(estado, x=2.35, y=-2.1, giro=0):
    """Cancela do CRÉDITO: no=fechada, yes=aberta, cond=meio aberta, ree=reembolso."""
    cor = SINAL[estado]
    caixa(x + .95, y, CH - .02, .95, .85, .07, "#c3c9cf", bev=.02, rug=.9)
    caixa(x + 1.0, y, CH + .04, .62, .5, .96, "#f4f6f8", bev=.08); caixa(x + 1.0, y, CH + .04, .635, .515, .13, "#39424e", bev=.03)
    caixa(x + 1.0, y - .01, CH + 1.0, .7, .58, .12, "#39424e"); caixa(x + 1.0, y - .255, CH + .3, .38, .02, .5, tom("#f4f6f8", -.12), bev=.01); caixa(x + 1.14, y - .27, CH + .5, .03, .02, .1, "#5b6470", bev=.004)
    for i in range(4): caixa(x + 1.0, y - .268, CH + .36 + i * .035, .22, .01, .012, "#5b6470", bev=0)
    bola(x + .72, y - .16, CH + 1.16, .055, cor, esc=(1, 1, 1.1), sub=2, emis=.9); cil(x + .72, y - .16, CH + 1.1, .06, .035, "#23272c", v=16, bev=.006)
    cil(x - 1.72, y - .34, CH, .045, .62, "#39424e", v=14, bev=.01); caixa(x - 1.72, y - .34, CH + .6, .18, .12, .05, "#39424e", bev=.012); caixa(x - 1.72, y - .34, CH - .01, .22, .22, .05, "#c3c9cf", bev=.012, rug=.9)
    ang = {"no": 0, "yes": 68, "cond": 30, "ree": 30}[estado]
    with novos() as n:
        comp = 2.5
        for i in range(6):
            caixa(-.1 - (i + .5) * comp / 6, 0, -.09, comp / 6, .12, .18, cor if i % 2 == 0 else "#ffffff", bev=.015)
        cil(.0, 0, 0, .17, .3, "#39424e", rot=(90, 0, 0), centro=True); cil(0, -.155, 0, .09, .03, "#cfd6dd", rot=(90, 0, 0), centro=True, metal=.5, v=20, bev=.006); caixa(.24, 0, -.12, .26, .2, .24, "#39424e", bev=.03)
        for i in range(3): bola(-.5 - i * .85, -.075, 0, .028, "#ff5a4f" if estado == "no" else "#ffd43b", sub=2, emis=1.)
    g = n.poe(x + .85, y - .34, CH + .74); g.rotation_euler = (0, math.radians(ang), 0); vivo("braco", g)
    RESPOSTAS.extend(n.objs)
    # disco com o símbolo
    with novos() as s:
        cil(x + 1.0, y - .02, CH + 1.12, .05, .4, "#5b6470")
        cil(x + 1.0, y - .02, CH + 1.82, .42, .14, "#ffffff", rot=(90, 0, 0), centro=True)
        cil(x + 1.0, y - .08, CH + 1.82, .36, .1, cor, rot=(90, 0, 0), centro=True, emis=.25)
        zs, ys = CH + 1.82, y - .16
        if estado == "no":
            for a in (45, -45):
                caixa(x + 1.0, ys, zs - .045, .42, .06, .09, "#ffffff", rot=(0, a, 0), bev=.02)
        elif estado == "yes":
            placa([(-.2, .0), (-.13, .07), (-.05, -.02), (.14, .19), (.21, .12), (-.05, -.16)], x + 1.0, ys, zs, .06, "#ffffff")
        elif estado == "cond":
            caixa(x + 1.0, ys, zs - .04, .1, .06, .25, "#ffffff", bev=.03)
            bola(x + 1.0, ys, zs - .14, .06, "#ffffff", sub=2)
        else:
            texto("R$", x + 1.0, ys, zs, .34, "#ffffff", resposta=False)
    RESPOSTAS.extend(s.objs)
    pista("cred", x + .55, y - .2, CH + 1.15)


# ------------------------------------------------------------------ arquitetura
def janelas(x, y, z, nx, nz, dx, dz, w, h, cor="#bfe9ff", prof=.05, moldura="#ffffff"):
    for i in range(nx):
        for k in range(nz):
            px = x + (i - (nx - 1) / 2) * dx; pz = z + k * dz
            caixa(px, y, pz, w + .07, prof, h + .07, moldura, bev=.015)
            caixa(px, y - .02, pz + .035, w, prof, h, cor, bev=.01, rug=.12, coat=.6)
            caixa(px, y - .05, pz + .035, .016, .012, h, moldura, bev=0); caixa(px, y - .05, pz + .035 + h * .55, w, .012, .016, moldura, bev=0); caixa(px, y - .055, pz - .012, w + .13, .09, .03, moldura, bev=.008)


def janelas_lado(x, y, z, ny, nz, dy, dz, w, h, cor="#bfe9ff", moldura="#ffffff"):
    for i in range(ny):
        for k in range(nz):
            py = y + (i - (ny - 1) / 2) * dy; pz = z + k * dz
            caixa(x, py, pz, .05, w + .07, h + .07, moldura, bev=.015)
            caixa(x + .02, py, pz + .035, .05, w, h, cor, bev=.01, rug=.12, coat=.6)
            caixa(x + .05, py, pz + .035, .012, .016, h, moldura, bev=0); caixa(x + .055, py, pz - .012, .09, w + .13, .03, moldura, bev=.008)


def toldo(x, y, z, larg, prof, c1, c2="#ffffff", n=8):
    for i in range(n):
        w = larg / n
        caixa(x - larg / 2 + (i + .5) * w, y - prof / 2, z, w, prof, .07, c1 if i % 2 == 0 else c2, rot=(20, 0, 0), bev=.02)
        cil(x - larg / 2 + (i + .5) * w, y - prof + .02, z - .2, w / 2, .06, c1 if i % 2 == 0 else c2, rot=(90, 0, 0), centro=True, v=24, bev=.01)


def bandeira(x, y, z, h, cor, larg=.8, alt=.5, listra=None):
    cil(x, y, z, .035, h, "#e9edf1", metal=.5, v=16)
    bola(x, y, z + h, .06, "#ffd34d", sub=2, metal=.4)
    n = 10; vs = []; fs = []
    for i in range(n + 1):
        t = i / n; dy = math.sin(t * 5) * .07
        vs += [(t * larg, dy, 0), (t * larg, dy, alt)]
    fs = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]
    me = bpy.data.meshes.new("f"); me.from_pydata(vs, [], fs); me.update()
    o = bpy.data.objects.new("f", me); bpy.context.collection.objects.link(o)
    o.location = (x + .03, y, z + h - alt - .08)
    _fim(o, cor, bev=0)
    s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = .03
    o["pano"] = [x + .03, larg]
    if listra:
        bola(x + .03 + larg * .5, y - .06, z + h - alt / 2 - .08, alt * .27, listra, esc=(1, .2, 1), sub=3)


def carro(x, y, cor, rotz=0, z=CH, e=1.):
    with novos() as n:
        caixa(0, 0, .12, 1.0, .52, .24, cor, bev=.09)
        caixa(-.04, 0, .34, .58, .46, .22, "#dff3ff", bev=.09, rug=.15)
        caixa(-.04, 0, .53, .5, .42, .05, cor)
        for sx in (-.3, .3):
            for sy in (-.26, .26):
                cil(sx, sy, .12, .12, .1, "#2a2f36", rot=(90, 0, 0), centro=True, v=24)
    return n.poe(x, y, z, rotz, e)


def onibus(x, y, cor, rotz=0, z=CH, e=1., texto_=None):
    with novos() as n:
        caixa(0, 0, .14, 2.0, .66, .82, cor, bev=.1)
        caixa(0, 0, .52, 1.86, .7, .28, "#cfeeff", bev=.04, rug=.12)
        for i in range(5):
            caixa(-.76 + i * .38, 0, .5, .05, .72, .32, cor, bev=.01)
        caixa(0, 0, .22, 2.03, .69, .08, "#ffffff", bev=.02)
        for sx in (-.62, .62):
            for sy in (-.32, .32):
                cil(sx, sy, .15, .16, .12, "#2a2f36", rot=(90, 0, 0), centro=True, v=28)
                cil(sx, sy * 1.12, .15, .08, .1, "#dfe5ea", rot=(90, 0, 0), centro=True, v=20)
    return n.poe(x, y, z, rotz, e)


def caminhao_tanque(x, y, cor, rotz=0, z=CH, e=1.):
    with novos() as n:
        caixa(0, 0, .16, 2.3, .5, .12, "#39424e")
        cil(-.3, 0, .62, .38, 1.6, "#f4f6f8", rot=(0, 90, 0), centro=True, metal=.3, rug=.25)
        for px in (-.85, -.3, .25):
            anel(px, 0, .62, .385, .025, cor, rot=(0, 90, 0))
        caixa(.86, 0, .2, .55, .6, .7, cor, bev=.1)
        caixa(1.0, 0, .52, .3, .54, .28, "#cfeeff", bev=.05, rug=.12)
        for sx in (-.85, -.45, .75):
            for sy in (-.28, .28):
                cil(sx, sy, .17, .17, .12, "#2a2f36", rot=(90, 0, 0), centro=True, v=28)
    return n.poe(x, y, z, rotz, e)


def moedas(x, y, z, n, r=.2, cor="#ffc93c", nome=None):
    if nome:
        with novos() as g:
            t = moedas(x, y, z, n, r, cor)
        vivo(nome, g.objs, (x, y, z)); return t
    for i in range(n):
        cil(x + .015 * math.sin(i * 2.3), y + .015 * math.cos(i * 1.7), z + i * .075, r, .07, cor, metal=.55, rug=.28, v=32, bev=.012)
    return z + n * .075


# ------------------------------------------------------------------ câmera, luz, render
def estudio(res=1400, escala=13.9, amostras=72, alvo=(0, .1, .95), elev=36, azim=20, prop=.78):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device = "CPU"; c.samples = amostras; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"
    c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 2; c.transparent_max_bounces = 6
    sc.render.film_transparent = True
    sc.render.resolution_x = res; sc.render.resolution_y = int(res * prop)
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
    sc.view_settings.view_transform = "Khronos PBR Neutral"
    sc.view_settings.exposure = 0
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (*lin("#cfe6ff"), 1); bg.inputs[1].default_value = .75
    s = bpy.data.lights.new("sol", "SUN"); s.energy = 3.6; s.angle = math.radians(6); s.color = lin("#fff0d2")
    so = bpy.data.objects.new("sol", s); sc.collection.objects.link(so)
    so.rotation_euler = (math.radians(46), math.radians(-24), math.radians(-28))
    k = bpy.data.cameras.new("cam"); k.type = "ORTHO"; k.ortho_scale = escala; k.clip_end = 200
    ko = bpy.data.objects.new("cam", k); sc.collection.objects.link(ko); sc.camera = ko
    e = math.radians(elev); az = math.radians(azim); alvo = Vector(alvo)
    ko.location = alvo + Vector((math.sin(az) * math.cos(e), -math.cos(az) * math.cos(e), math.sin(e))) * 40
    ko.rotation_euler = (math.radians(90) - e, 0, az)
    return ko


def coords():
    from bpy_extras.object_utils import world_to_camera_view
    bpy.context.view_layer.update()
    sc = bpy.context.scene
    r = {}
    for k, p in PISTAS.items():
        v = world_to_camera_view(sc, sc.camera, p)
        r[k] = [round(v.x, 4), round(1 - v.y, 4)]
    return r


def render(saida):
    bpy.context.scene.render.filepath = saida
    bpy.ops.render.render(write_still=True)


def maquete():
    """Vira a cena uma maquete branca, sem as respostas."""
    for o in RESPOSTAS:
        o.hide_render = True
    branco = mat("#f3f0ea", rug=.75, coat=0)
    papel = mat("#e6e1d8", rug=.85, coat=0)
    for o in bpy.data.objects:
        if o.get("agua") or o.get("espuma") or not getattr(o.data, "materials", None):
            continue
        o.data.materials.clear(); o.data.materials.append(papel if o.name.startswith("b") else branco)
