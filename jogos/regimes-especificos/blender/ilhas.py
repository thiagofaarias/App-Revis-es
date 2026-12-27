"""As 13 ilhas. Uso: python ilhas.py <saida> [id ...] [--res N] [--amostras N]"""
import sys, os, json, math
from pecas import *


def combustiveis():
    ilha(3)
    estrada(-4.05, 4.1, -.55, .98); tunel(-4.05, -.55, -1, 1.02, 1.05, .92); tunel(4.1, -.55, 1, 1.02, 1.05, .92)
    caixa(.3, .95, CH - .02, 3.9, 2.1, .06, "#d5d9dc", bev=.015, rug=.9); [caixa(.3 + s * .6, .36, CH + .037, .05, .62, .006, "#ffd43b", bev=0) for s in (-1, 1, 3)]
    # loja de conveniência
    caixa(.3, 2.35, CH, 2.5, .85, 1.0, "#fff6e8", bev=.04); caixa(.3, 2.35, CH + 1.0, 2.62, .97, .1, "#e8590c", bev=.03); caixa(.3, 1.90, CH + .78, 2.3, .06, .2, "#e8590c", bev=.02); texto("LOJA", .3, 1.862, CH + .88, .16, "#ffffff", resposta=False)
    porta(.3, 1.90, CH + .04, .46, .68, vidro=True, degrau=False); janela(-.45, 1.90, CH + .22, .62, .42); janela(1.05, 1.90, CH + .22, .62, .42); ar_cond(1.62, 2.1, CH + .62)
    # cobertura do posto
    for x in (-.9, 1.5):
        cil(x, .95, CH, .1, 2.0, "#f4f6f8"); cil(x, .95, CH + .04, .17, .22, "#ffd43b", v=28); cil(x, .95, CH + .11, .173, .07, "#39424e", v=28, bev=0)
    caixa(.3, .95, CH + 1.95, 3.5, 1.9, .34, "#ff7a1a", bev=.12)
    caixa(.3, .95, CH + 2.02, 3.56, 1.96, .1, "#ffffff", bev=.04); caixa(.3, .95, CH + 1.925, 3.2, 1.6, .03, "#fff8ec", bev=0)
    for lx in (-.7, .3, 1.3): caixa(lx, .7, CH + 1.905, .5, .22, .03, "#fff9db", bev=.01, emis=1.2)
    for x in (-.3, .9):
        caixa(x, .8, CH, .5, .42, 1.05, "#ff7a1a", bev=.1)
        caixa(x, .58, CH + .62, .34, .04, .26, "#d8f5ff", bev=.01, rug=.1)
        caixa(x, .58, CH + .3, .34, .04, .2, "#ffffff", bev=.01)
        caixa(x, .80, CH - .0, .78, .62, .09, "#e9edf1", bev=.03); caixa(x, .8, CH + 1.05, .54, .46, .1, "#ffffff", bev=.03); caixa(x, .565, CH + .74, .26, .02, .05, "#2f9e44", bev=.004, emis=.5)
        for s in (-1, 1): caixa(x + .262 * s, .74, CH + .5, .05, .12, .26, "#39424e", bev=.015); anel(x + .30 * s, .72, CH + .5, .13, .018, "#23272c", rot=(0, 90, 0)); cil(x + .3 * s, .64, CH + .66, .022, .16, ["#2f9e44", "#ffd43b"][s > 0], rot=(35, 0, 0), centro=True, v=10, bev=.004)
        for bx in (-.48, .48): cil(x + bx, .58, CH, .03, .3, "#ffd43b", v=12, bev=.006)
    # incidência única: o grande 1x em cima da cobertura
    with novos() as nv:
        cil(.3, .5, CH + 3.02, .72, .2, "#ffffff", rot=(90, 0, 0), centro=True)
        cil(.3, .44, CH + 3.02, .63, .2, "#ff7a1a", rot=(90, 0, 0), centro=True)
        texto("1×", .3, .28, CH + 3.02, .72, "#ffffff")
    vivo("um", nv.objs, (.3, .47, CH + 3.02))
    pista("incid", .3, .3, CH + 3.0)
    caminhao_tanque("caminhao", -1.7, -.79, "#e5383b", 0, CH + .033, .74); carro("carro", 2.3, -.30, "#1c7ed6", 180, CH + .033, .78); carro("carrop", .98, .26, "#ffd43b", 0, CH + .04, .80, tipo="perua")
    for x, y in ((-1.62, .30), (-1.4, .18)): caixa(x, y, CH + .02, .15, .15, .02, "#ff6b1a", bev=.005); cil(x, y, CH + .035, .055, .19, "#ff6b1a", r2=.012, v=14, bev=0); cil(x, y, CH + .1, .042, .04, "#ffffff", r2=.034, v=14, bev=0)
    poste(-2.25, .35); poste(2.32, .32); lixeira(-1.15, 1.75); vaso(1.95, 1.75, flor="#ff922b"); faixa(.3, -.55, .9, .55)
    for k in range(3): cil(2.2 + (k % 2) * .24, 1.35 + (k // 2) * .24, CH, .115, .34, ["#1c7ed6", "#e5383b", "#ffd43b"][k], v=22, bev=.012); [cil(2.2 + (k % 2) * .24, 1.35 + (k // 2) * .24, CH + .1 + q * .11, .12, .014, "#ffffff", v=22, bev=0) for q in (0, 1)]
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
    cerca([(2.5, 1.02), (4.05, 1.02)], cor="#b0713d", h=.24); caixa(3.2, .82, CH, 1.35, .1, .62, "#2f9e44", bev=.06)
    texto("40–90%", 3.2, .75, CH + .33, .33, "#ffffff")
    pista("pega", 3.2, .8, CH + .5)
    arvore(-1.75, 2.75, .95); arvore(2.15, 2.75, 1.0); arbusto(-3.9, .75); arbusto(-.6, -2.6); arbusto(3.9, -2.4, .8); sebe(1.0, -3.55, 1.5, 6); banco(-1.15, -1.75, 180); flores(.7, -2.9, 6, "#ff922b", 2)
    palmeira(-4.35, -1.95, .8, giro=10); pedra(4.55, .6); pedra(.2, -4.1)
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
