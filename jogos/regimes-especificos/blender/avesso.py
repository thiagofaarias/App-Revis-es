"""Procura peças fechadas com as faces viradas para dentro (ficam escuras e furadas no navegador). Uso: python avesso.py [id ...]"""
import sys
sys.argv = [a for a in sys.argv if a != "--"]
import bpy, bmesh, exporta, pecas
from comum import COMUM
T = {**exporta.ILHAS, **COMUM}; ruim = 0
for i in sys.argv[1:] or T:
    pecas.limpa(); T[i](); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    for o in bpy.data.objects:
        if o.type != "MESH" or o.get("agua") or o.get("espuma"): continue
        bm = bmesh.new(); bm.from_object(o, dg)
        if bm.edges and all(len(e.link_faces) == 2 for e in bm.edges):
            v = bm.calc_volume(signed=True) * (1 if o.matrix_world.determinant() > 0 else 1)
            if v < -1e-7: ruim += 1; c = o.matrix_world.translation; print("AVESSO", flush=True, *( i, o.name, [round(x, 2) for x in c], [round(x, 2) for x in o.dimensions], o.material_slots[0].material.name))
        bm.free()
print("peças do avesso:", ruim); sys.exit(ruim > 0)
