"""As 13 ilhas. Uso: python ilhas.py <saida> [id ...] [--res N] [--amostras N]"""
import sys, os, json, math
from pecas import *


def combustiveis():
    ilha(3)
    caminho([(-4.0, -.55), (4.1, -.55)], 1.0, "#6b7480")
    for x in (-3.2, -2.0, -.8, .4, 1.6, 2.8):
        caixa(x, -.55, CH + .045, .5, .08, .02, "#ffffff", bev=0)
    # cobertura do posto
    for x in (-.9, 1.5):
        cil(x, .95, CH, .1, 2.0, "#f4f6f8")
    caixa(.3, .95, CH + 1.95, 3.5, 1.9, .34, "#ff7a1a", bev=.12)
    caixa(.3, .95, CH + 2.02, 3.56, 1.96, .1, "#ffffff", bev=.04)
    for x in (-.3, .9):
        caixa(x, .8, CH, .5, .42, 1.05, "#ff7a1a", bev=.1)
        caixa(x, .58, CH + .62, .34, .04, .26, "#d8f5ff", bev=.01, rug=.1)
        caixa(x, .58, CH + .3, .34, .04, .2, "#ffffff", bev=.01)
        anel(x + .3, .7, CH + .55, .14, .03, "#2a2f36", rot=(0, 90, 0))
    # incidência única: o grande 1x em cima da cobertura
    with novos() as nv:
        cil(.3, .5, CH + 3.02, .72, .2, "#ffffff", rot=(90, 0, 0), centro=True)
        cil(.3, .44, CH + 3.02, .63, .2, "#ff7a1a", rot=(90, 0, 0), centro=True)
        texto("1×", .3, .28, CH + 3.02, .72, "#ffffff")
    vivo("um", nv.objs, (.3, .47, CH + 3.02))
    pista("incid", .3, .3, CH + 3.0)
    vivo("caminhao", caminhao_tanque(-1.7, -.6, "#e5383b", 0, CH + .04, .95))
    totem("R$/L", "#e8590c", tam=.74, sub="por unidade")
    # base = quantidade: jarra medidora com combustível
    z = balanca()
    cil(-2.75, -2, z, .36, .95, "#e8f7ff", rug=.05, alfa=.25)
    with novos() as nv:
        cil(-2.75, -2, z + .03, .31, .62, "#ffb000", rug=.15, emis=.15)
    vivo("litros", nv.objs, (-2.75, -2, z + .03))
    for i in range(4):
        caixa(-2.6, -2.36, z + .2 + i * .17, .2 if i % 2 else .13, .03, .03, "#d9480f", bev=0)
    cancela("cond")
    # biocombustível: canavial com faixa 40-90
    for i in range(5):
        for j in range(3):
            x, y = 2.65 + i * .28, 1.25 + j * .36
            cil(x, y, CH, .035, .95 + .1 * ((i + j) % 3), "#a9c94b", v=10, bev=0)
            for a in (0, 120, 240):
                f = placa([(0, -.03), (.32, 0), (0, .03)], x, y, CH + .8, .012, "#58a83d", rot=(0, 30, a + i * 20), bev=0)
    caixa(3.2, .82, CH, 1.35, .1, .62, "#2f9e44", bev=.06)
    texto("40–90%", 3.2, .75, CH + .33, .33, "#ffffff")
    pista("pega", 3.2, .8, CH + .5)
    arvore(-1.75, 2.7, .95); arvore(1.9, 2.8, 1.05); arbusto(-4.1, .5); arbusto(-.6, -2.6); flores(.7, -2.9, 6, "#ff922b", 2)
    palmeira(-4.6, -.9, .8, giro=10); pedra(4.7, -.9); pedra(.2, -4.1)
    pessoa(-.3 + .75, .25, corpo="#1c7ed6")


from ilhas_cena import *

ILHAS = dict(comb=combustiveis, fin=financeiros, saude=saude, prog=prognosticos, imov=imoveis, coop=cooperativas,
             bar=bares, hotel=hotelaria, transp=transporte, agencia=agencia, saf=futebol, dipl=diplomacia, centro=centro)

if __name__ == "__main__":
    args = sys.argv[1:]
    def opt(n, d):
        if n in args:
            i = args.index(n); v = int(args[i + 1]); del args[i:i + 2]; return v
        return d
    res, am = opt("--res", 1400), opt("--amostras", 72)
    rapido = "--rapido" in args
    if rapido: args.remove("--rapido")
    saida = args[0]; ids = args[1:] or list(ILHAS)
    os.makedirs(saida, exist_ok=True)
    for i in ids:
        limpa(); estudio(res, amostras=am); ILHAS[i]()
        json.dump(coords(), open(f"{saida}/{i}.json", "w"))
        render(f"{saida}/{i}.png")
        if not rapido:
            maquete(); render(f"{saida}/{i}-maquete.png")
        print("OK", i, flush=True)
