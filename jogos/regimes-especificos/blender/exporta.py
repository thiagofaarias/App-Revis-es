"""Leva as cenas do Blender para o 3D ao vivo do navegador.
Uso: python exporta.py <saida.js-dir> [id ...] [--leve]     (--leve = versão do mapa)

Cada arquivo guarda a malha com cor, brilho e sombra de contato por vértice (oclusão calculada aqui),
compactada em gzip e escrita como texto, para abrir também sem internet."""
import sys, os, json, gzip, base64, math, inspect
import numpy as np
import bpy, bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
import pecas

LEVE = "--leve" in sys.argv
F = .5 if LEVE else .62
VIVE = dict(hotel="roda cab* carro", bar="burger moto", agencia="globo aviao", imov="grua carro0", saude="cruz ambul", prog="roleta", comb="um", coop="catav trator", fin="cifrao", transp="aviao barca", saf="camisa", dipl="espelho carro", centro="chafariz")


def poda(nome, f):
    """Mesmas peças com menos polígonos: no navegador a cena roda 60 vezes por segundo."""
    orig = getattr(pecas, nome); sig = inspect.signature(orig)
    def nova(*a, **k):
        b = sig.bind(*a, **k); b.apply_defaults(); f(b.arguments); return orig(*b.args, **b.kwargs)
    setattr(pecas, nome, nova)


def _cil(a):
    r = max(a["r"], a["r2"] or 0); a["v"] = a["v"] if a["v"] <= 6 else max(6 if LEVE else 8, min(int(a["v"] * F), int(10 + r * (22 if LEVE else 30))))
    if LEVE or r < .12: a["bev"] = 0


def _bola(a):
    e = max(a["esc"]) if hasattr(a["esc"], "__len__") else 1
    r = a["r"] * e; a["sub"] = min(a["sub"], (1 if r < .13 else 2 if r < .55 else 3) if LEVE else (1 if r < .06 else 2 if r < .26 else 3))


def _bev(a):
    if LEVE and max(a.get("sx", 1), a.get("sy", 1), a.get("sz", 1)) < 1.2: a["bev"] = 0


poda("cil", _cil); poda("bola", _bola); poda("caixa", _bev)
_fim0 = pecas._fim
def _fim(o, cor, bev=.04, seg=3, **k): return _fim0(o, cor, bev=bev, seg=min(seg, 1 if LEVE or bev < .05 else 2), **k)
pecas._fim = _fim
def anel(x, y, z, R, r, cor, rot=(0, 0, 0), **mk):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=int(12 + min(1, R) * (14 if LEVE else 24)), minor_segments=5 if LEVE or r < .04 else 8, location=(x, y, z))
    return _fim(bpy.context.object, cor, bev=0, rot=rot, **mk)
pecas.anel = anel
_blob0 = pecas._blob
def _blob(*a, **k):
    o = _blob0(*a, **k); o["terreno"] = 1; return o
pecas._blob = _blob

from ilhas import ILHAS          # só depois da poda: as cenas copiam os nomes de pecas
C = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))    # z para cima -> y para cima


def linha(m): return [round(x, 5) for c in m.transposed() for x in c]


def srgb(c):
    c = max(0, min(1, c)); return c * 12.92 if c <= .0031308 else 1.055 * c ** (1 / 2.4) - .055


def props(mat):
    b = mat.node_tree.nodes.get("Principled BSDF"); v = lambda n: b.inputs[n].default_value
    return [srgb(x) for x in v("Base Color")[:3]], v("Roughness"), v("Metallic"), v("Emission Strength") if "Emission Strength" in b.inputs and sum(v("Emission Color")[:3]) else 0, 1 - v("Transmission Weight")


def malha(o, dg, id=''):
    """Vértices no mundo, já com os modificadores; terreno ganha grade para receber sombra de contato."""
    ev = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(ev, depsgraph=dg)
    bm = bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me)
    if o.type == "FONT":
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    if o.get("terreno"):
        passo = .8 if LEVE or id == 'recife' else .32; R = 6
        for eixo in (0, 1):
            n = Vector((1, 0, 0)) if eixo == 0 else Vector((0, 1, 0))
            for i in range(int(-R / passo), int(R / passo) + 1):
                bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=n * (i * passo), plane_no=n)
        fundo = [f for f in bm.faces if f.normal.z < -.9]; bmesh.ops.delete(bm, geom=fundo, context="FACES")
    bmesh.ops.triangulate(bm, faces=bm.faces)
    me = bpy.data.meshes.new("x"); bm.to_mesh(me); bm.free()
    return me


def exporta(id, cena):
    pecas.limpa(); cena()
    for c in bpy.data.curves: c.resolution_u = 1 if LEVE else 3; c.bevel_depth = 0
    for o in bpy.data.objects:
        for m in o.modifiers:
            if m.type == "BEVEL": m.segments = min(m.segments, 4)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    nos = {}                                         # empty vivo -> dados
    vive = VIVE.get(id, "").split()                  # no mapa só a peça marcante e os veículos se mexem
    for n, e in pecas.VIVOS.items():
        if not LEVE or n in vive or n.rstrip("0123456789") + "*" in vive: nos[e.name] = dict(n=n, e=e)
    def dono(o):
        p = o.parent
        while p is not None and p.name not in nos: p = p.parent
        return p.name if p is not None else ""
    resp = {o.name for o in pecas.RESPOSTAS}
    grupos = {}; bv, bt, verde = [], [], []
    contorno = None
    for o in list(bpy.data.objects):
        if o.type not in ("MESH", "FONT") or o.get("agua"): continue
        if o.get("espuma"):
            vs = [v.co for v in o.data.vertices]; contorno = [round(math.hypot(v.x, v.y), 3) for v in vs[len(vs) // 2:]]; continue
        me = malha(o, dg, id); M = o.matrix_world; N = M.to_3x3().inverted_safe().transposed(); espelha = M.determinant() < 0
        cor, rug, met, emi, alfa = props(o.material_slots[0].material)
        V = np.array([tuple(M @ v.co) for v in me.vertices], np.float32); base = len(bv)
        if alfa >= 1:
            bv.extend(map(tuple, V)); 
        me.calc_loop_triangles(); cn = me.corner_normals
        plano = o.type == "FONT"
        k = (dono(o), alfa < 1); g = grupos.setdefault(k, dict(p=[], n=[], c=[], m=[], i=[], q=0, txt=[]))
        mapa = {}
        vt, pn = o.get("vento"), o.get("pano")
        for t in me.loop_triangles:
            ids = []
            nt = (N @ t.normal).normalized()
            for li, vi in zip(t.loops, t.vertices):
                nn = nt if plano else (N @ Vector(cn[li].vector)).normalized()
                ch = (vi, round(nn.x * 24), round(nn.y * 24), round(nn.z * 24))
                if ch not in mapa:
                    p = V[vi]; w = 0
                    if vt: w = max(0, min(1, (p[2] - vt[0]) / vt[1])) ** 1.5 * vt[2] * .45
                    if pn: w = max(0, min(1, (p[0] - pn[0]) / pn[1]))
                    f = 255 if o.name in resp else 128 if pn and w else 0
                    fl = 255 if o.name in resp else int(130 + w * 110) if pn else int(w * 120)
                    mapa[ch] = g["q"] + len(mapa)
                    g["p"].append(tuple(p)); g["n"].append(tuple(nn)); g["c"].append(cor); g["m"].append((rug, met, min(1, emi / 2), fl / 255)); g["txt"].append(plano)
                ids.append(mapa[ch])
            if espelha: ids.reverse()
            g["i"].extend(ids)
            if alfa >= 1: bt.append(tuple(base + v for v in t.vertices)); verde.append(bool(o.get('grama')) and nt.z > .8)
        g["q"] += len(mapa); bpy.data.meshes.remove(me)
    # sombra de contato: raios em volta da normal, no conjunto inteiro
    bvh = BVHTree.FromPolygons(bv, bt); nr = 20 if LEVE else 28; alc = 1.5
    dirs = []
    for k in range(nr):
        z = math.sqrt((k + .5) / nr); r = math.sqrt(1 - z * z); a = k * 2.39996; dirs.append((r * math.cos(a), r * math.sin(a), z))
    cache = {}
    for g in grupos.values():
        ao = []
        for p, n, tx in zip(g["p"], g["n"], g["txt"]):
            if tx: ao.append(1); continue
            ch = tuple(round(x, 2) for x in p) + tuple(round(x, 1) for x in n)
            if ch not in cache:
                N = Vector(n); T = N.orthogonal().normalized(); B = N.cross(T); O = Vector(p) + N * .012; s = 0
                for x, y, z in dirs:
                    h = bvh.ray_cast(O, T * x + B * y + N * z, alc)
                    if h[0] is not None: s += 1 - h[3] / alc * .8
                cache[ch] = max(.12, 1 - s / nr * 1.05)
            ao.append(cache[ch])
        g["ao"] = ao
    # saída
    H = dict(n=[], pistas={k: [round(v.x, 3), round(v.z, 3), round(-v.y, 3)] for k, v in pecas.PISTAS.items()}, contorno=contorno, rotas={k: [[round(x, 3), round(-y, 3)] for x, y in r] for k, r in pecas.ROTAS.items()})
    corpo = []; tv = tt = 0
    if (contorno or id == 'portao') and not LEVE:                        # chão por onde se anda (altura) e onde nasce grama
        n, pa = 74, .15; alt = np.zeros((n, n), np.uint8); gr = np.zeros((n, n), np.uint8)
        for i in range(n):
            for j in range(n):
                x, z = (i - (n - 1) / 2) * pa, (j - (n - 1) / 2) * pa; h = bvh.ray_cast(Vector((x, -z, .97)), Vector((0, 0, -1)), 2)
                if h[0] is not None and h[0].z > -.05:
                    alt[j, i] = max(0, min(255, round(h[0].z * 200)))
                    if verde[h[2]]: q = bvh.ray_cast(Vector((x, -z, 9)), Vector((0, 0, -1)), 9.5); gr[j, i] = 255 if q[0] is not None and q[0].z - h[0].z < .02 else 120
        H["chao"] = dict(n=n, p=pa)
    mats = {k: d["e"].matrix_world.copy() for k, d in nos.items()}; mats[""] = Matrix.Identity(4)
    ordem = sorted(nos, key=lambda k: sum(1 for _ in iter_pais(nos[k]["e"])))
    usados = {k[0] for k in grupos}
    for k in [""] + ordem:
        pai = dono(nos[k]["e"]) if k else None
        rel = (mats[pai].inverted() @ mats[k]) if k else Matrix.Identity(4)
        H["n"].append(dict(n=nos[k]["n"] if k else "chao", pai=(nos[pai]["n"] if pai else "chao") if k else None, m=linha(C @ rel @ C.inverted()), g=[]))
        for vidro in (False, True):
            g = grupos.get((k, vidro))
            if not g: continue
            inv = (C @ mats[k].inverted()); R3 = (C.to_3x3() @ mats[k].to_3x3().transposed().inverted_safe().inverted() if False else inv.to_3x3())
            P = np.array([tuple(inv @ Vector(p)) for p in g["p"]]); Nn = np.array([tuple((R3 @ Vector(n)).normalized()) for n in g["n"]])
            lo, hi = P.min(0), P.max(0); esc = max(float((hi - lo).max()), 1e-3)
            Q = np.round((P - lo) / esc * 32767).astype(np.int32)
            I = np.array(g["i"], np.int64)
            zz = lambda d: ((d << 1) ^ (d >> 31)).astype(np.uint32)
            for a in range(3):
                d = zz(np.diff(Q[:, a], prepend=0)); corpo += [(d & 255).astype(np.uint8).tobytes(), (d >> 8 & 255).astype(np.uint8).tobytes(), (d >> 16).astype(np.uint8).tobytes()]
            for a in range(3): corpo.append(np.round(Nn[:, a] * 127).astype(np.int8).tobytes())
            Cc = np.round(np.array(g["c"]) * 255).astype(np.uint8)
            for a in range(3): corpo.append(Cc[:, a].tobytes())
            corpo.append(np.round(np.array(g["ao"]) * 255).astype(np.uint8).tobytes())
            Mm = np.round(np.array(g["m"]) * 255).astype(np.uint8)
            for a in range(4): corpo.append(Mm[:, a].tobytes())
            d = zz(np.diff(I, prepend=0).astype(np.int32))
            for s in (0, 8, 16): corpo.append((d >> s & 255).astype(np.uint8).tobytes())
            H["n"][-1]["g"].append(dict(v=len(P), i=len(I), o=[round(float(x), 5) for x in lo], e=round(esc, 6), vidro=int(vidro)))
            tv += len(P); tt += len(I) // 3
    if "chao" in H: corpo += [alt.tobytes(), gr.tobytes()]
    h = json.dumps(H, separators=(",", ":")).encode()
    z = gzip.compress(len(h).to_bytes(4, "little") + h + b"".join(corpo), 9)
    print("OK", id, "vértices", tv, "triângulos", tt, "KB", round(len(z) / 1024 * 4 / 3), flush=True)
    return base64.b64encode(z).decode()


def iter_pais(o):
    while o.parent is not None: o = o.parent; yield o


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    try:
        from comum import COMUM
    except ImportError: COMUM = {}
    T = {**ILHAS, **({} if LEVE else COMUM)}
    os.makedirs(a[0], exist_ok=True)
    for i in a[1:] or list(T):
        n = ("l-" if LEVE else "m-") + i
        open(f"{a[0]}/{n}.js", "w").write(f'(window.M3D=window.M3D||{{}})["{n}"]="{exporta(i, T[i])}";')
