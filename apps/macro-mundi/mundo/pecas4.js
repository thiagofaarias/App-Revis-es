/* Objetos de memória dos pontos que a prova de 2019 cobrou. */
(() => {
  const { LATA, chao, moeda, papel, seta, pessoa, banco, casa, fabrica, palacio, saco, caixa, plinto, trilho, mo, todas } = PK, { OURO, ACO } = Kit, V = Veic, S = Math.sin, PI = Math.PI;
  Object.assign(Pecas, {
    /* quatro setores enchem a mesma máquina: a capacidade de produzir */
    quatroFontes(p, c) {
      chao(p, "gelo", 1.45);
      p.cx(.95, .5, .75, "grafite", { y: .1, z: -.3, b: .05 }).cx(.8, .62, .62, "sol", { y: .58, z: -.3, b: .05, ...LATA }).tx("FBCF", .74, .32, { y: .9, z: .02, cor: "cafe" }).cl(.42, .2, .3, "gelo", { y: 1.2, z: -.3, n: 30, ...ACO }).to(.42, .03, "ouro", { y: 1.5, z: -.3, rx: 90, ...OURO });
      const e = p.parte(.52, .9, -.3); e.cl(.2, .2, .1, "coral", { rz: 90, x: .05, n: 10, ...LATA }).cx(.06, .5, .1, "gelo", { x: .02, y: -.25, b: .01 }).cx(.06, .1, .5, "gelo", { x: .02, y: -.05, b: .01 });
      const L = [[-1.02, .15, "azul", "empresas"], [-.42, .78, "petro", "bancos"], [.42, .78, "verde", "governo"], [1.02, .15, "coral", "famílias"]];
      L.forEach(([x, z, k, t]) => p.placa(t, .66, .2, k, { x, y: .1, z: z + .4 }));
      fabrica(p, { x: L[0][0], y: .09, z: L[0][1], s: .42 }, "azul"); banco(p, { x: L[1][0], y: .09, z: L[1][1], s: .34 }, "petro", ""); palacio(p, { x: L[2][0], y: .09, z: L[2][1], s: .34 }, "verde", ""); casa(p, { x: L[3][0], y: .09, z: L[3][1], s: .52 }, "coral");
      const f = L.map(([x, z], i) => trilho(p, [[x, .6, z], [x * .55, 1.75 + (i % 2) * .15, z * .4], [0, 1.45, -.3]], 1, u => caixa(u, { y: -.1, s: .42 }, L[i][2]), .3 + i * .03));
      return (t, k) => { f.forEach((g, i) => g(t + i * .8, k)); e.g.rotation.x = t * 1.4; };
    },
    /* um balcão comprido com quatro guichês e o prazo de cada um */
    quatroGuiches(p, c) {
      p.cx(2.9, .1, 1.3, "branco", { b: .04 }).cx(2.72, 1.25, .5, "creme", { y: .1, z: -.3, b: .03 }).cx(2.86, .12, .66, c, { y: 1.35, z: -.28, b: .03 }).tx("MERCADO FINANCEIRO", 2.1, .2, { y: 1.62, z: -.02, cor: "grafite" });
      [["monetário", "1 dia", "azul"], ["crédito", "banco", "verde"], ["capitais", "ações", "coral"], ["cambial", "US$", "petro"]].forEach(([t, s, k], i) => {
        const x = -1.02 + i * .68; p.cx(.52, .5, .06, "ceu", { x, y: .56, z: -.05, b: .02, r: .1, l: .25 }).cx(.6, .07, .3, "madeira", { x, y: .5, z: .06, b: .02 }); for (let j = 0; j < 5; j++) p.cx(.125, .035, .3, j % 2 ? "branco" : k, { x: x - .25 + j * .125, y: 1.1, z: .08, rx: 18, b: 0 });
        p.placa(t, .62, .2, k, { x, y: .11, z: .5 }).tx(s, .46, .2, { x, y: .33, z: -.045, cor: k });
      });
      moeda(p, { x: -1.02, y: .72, z: .1, r: .13 }); saco(p, { x: -.34, y: .57, z: .1, s: .3 }); papel(p, { x: .34, y: .57, z: .12, w: .22, h: .3 }, 2, "coral"); const q = p.parte(1.02, .74, .12); moeda(q, { r: .14 }, "US$");
      const u = p.parte(-.34, .1, .92); const quem = pessoa(u, "vinho", { g: 0, estampa: 7, extras: [["maleta", "#6b3b22"]], humor: .3 }, .6); return t => { q.g.rotation.y = t * 1.6; const k = (t * .16 + 1) % 4, i = Math.floor(k), z = Math.min(1, (k - i) * 2.4), a = -1.02 + i * .68, b = -1.02 + ((i + 1) % 4) * .68; u.g.position.x = a + (b - a) * (z * z * (3 - 2 * z)); u.g.position.y = .1; u.g.rotation.y = z < .97 && z > .03 ? (b > a ? PI / 2 : -PI / 2) : PI; if (quem.q) Gente.toca(quem.q, z < .97 && z > .03 ? "anda" : "fala"); };
    },
    /* o ponteiro do juro tem cadeado; o nível de moeda sobe e desce */
    juroTravado(p, c) {
      plinto(p, c, 1.36);
      p.cx(.2, .5, .2, "grafite", { x: -.62, y: .1, b: .03 }).cl(.56, .56, .14, "grafite", { x: -.62, y: 1.15, z: -.07, rx: 90, n: 44 }).to(.55, .045, "ouro", { x: -.62, y: 1.15, z: .07, ...OURO }).cl(.5, .5, .02, "branco", { x: -.62, y: 1.15, z: .07, rx: 90, n: 40 });
      for (let i = 0; i < 15; i++) { const a = (-120 + i * 17.1) * PI / 180; p.cx(.05, .11, .02, "azul", { x: -.62 + S(a) * .41, y: 1.15 + Math.cos(a) * .41 - .055, z: .095, rz: -a * 180 / PI, b: 0 }); }
      p.ex([[-.03, -.08], [.03, -.08], [0, .36]], .03, "verm", { x: -.62, y: 1.15, z: .11, rz: -30, b: .006 }).placa("juro", .5, .22, "azul", { x: -.62, y: .16, z: .52 });
      p.cx(.3, .24, .12, "ouro", { x: -.62, y: .72, z: .13, b: .03, ...OURO }).tb([[-.71, .94, .19], [-.71, 1.06, .19], [-.62, 1.12, .19], [-.53, 1.06, .19], [-.53, .94, .19]], .028, "gelo", { seg: 16, ...ACO }).cl(.03, .03, .03, "cafe", { x: -.62, y: .84, z: .25, rx: 90, n: 10 });
      p.cl(.5, .5, 1.55, "ceu", { x: .62, y: .1, n: 36, v: 1 }).to(.5, .025, "azul", { x: .62, y: 1.65, rx: 90 }).to(.5, .025, "azul", { x: .62, y: .12, rx: 90 }).placa("moeda", .66, .22, "ouro", { x: .62, y: .16, z: .56, cor: "cafe" });
      const n = p.parte(.62, .12, 0); n.cl(.45, .45, 1, "ouro", { n: 32, ...OURO }); const s = p.parte(.62, 1.9, 0); seta(s, "verde", { rz: 90 }, .4, .13);
      return t => { const k = .62 + S(t * .9) * .34; n.g.scale.y = k; s.g.position.y = 1.95 + S(t * .9) * .12; s.g.rotation.z = Math.cos(t * .9) > 0 ? 0 : PI; };
    },
    /* duas escadas que sobem juntas: preços e dólar. A régua de cima fica na horizontal */
    degrausPeg(p, c) {
      p.cx(2.9, .1, 1.5, "branco", { b: .04 }); const N = 6, X = i => -1.1 + i * .44, H = i => .14 + i * .17;
      for (let i = 0; i < N; i++) p.cx(.43, H(i), .5, i % 2 ? "#ff7a5e" : "coral", { x: X(i), y: .1, z: -.34, b: .02 }).cx(.43, H(i), .5, i % 2 ? "#2f8f9f" : "petro", { x: X(i), y: .1, z: .26, b: .02 });
      p.cl(.03, .03, 1.3, "cinza", { x: 1.36, y: .1, z: -.62, n: 8, ...ACO }).placa("preços", .66, .22, "coral", { x: 1.1, y: 1.36, z: -.6 }).placa("dólar, degrau a degrau", 1.5, .2, "petro", { x: -.3, y: .1, z: .64 });
      const a = p.parte(X(0), .1 + H(0), -.34), b = p.parte(X(0), .1 + H(0), .26), r = p.parte(0, 1.72, -.04); caixa(a, { s: .72 }); moeda(b, { y: .24, r: .22 }, "US$"); r.cx(1.9, .07, .16, "ouro", { y: 0, b: .02, ...OURO }).placa("câmbio real: igual", 1.5, .24, "verde", { y: .12, z: .06 });
      const pos = (q, k, z) => { const i = Math.min(N - 1, Math.floor(k)), f = Math.min(1, (k - i) * 2.2), j = Math.min(N - 1, i + 1); q.g.position.set(X(i) + (X(j) - X(i)) * f, .1 + H(i) + (H(j) - H(i)) * f + S(f * PI) * .2, z); };
      return t => { const k = (t * .75) % (N + .8); pos(a, Math.min(k, N - 1), -.34); pos(b, Math.min(Math.max(0, k - .22), N - 1), .26); };
    },
    /* três esferas: bloco do primário e bloco dos juros. O superávit dos estados é um buraco no chão */
    tresEsferas(p, c) {
      p.cx(2.8, .1, 1.3, "branco", { b: .04 });
      [["União e BC", .34, .98, -.88, .74], ["estados", -.1, .34, .02, .6], ["estatais", -.1, .16, .8, .56]].forEach(([t, pr, j, x, w], i) => {
        if (pr > 0) p.cx(.56, pr, .56, "azul", { x, y: .1, z: -.15, b: .03 }).tx("primário", .5, .16, { x, y: .1 + pr / 2, z: .135, cor: "branco" });
        else p.cx(.66, .04, .66, "folha", { x, y: .1, z: -.15, b: .01 }).cx(.56, .03, .56, "mata", { x, y: .125, z: -.15, b: 0 }).tx("superávit", .52, .13, { x, y: .185, z: .2, cor: "mata", rx: -90 });
        const y = pr > 0 ? .1 + pr : .16; p.cx(.56, j, .56, "verm", { x, y, z: -.15, b: .03 }); if (j > .3) p.tx("juros", .44, .18, { x, y: y + j / 2, z: .135, cor: "branco" }); p.placa(t, w, .2, ["petro", c, "madeira"][i], { x, y: .1, z: .56 });
      });
      const q = p.parte(.42, 1.35, 0); q.placa("+ é déficit", .96, .26, "verm", {}); return todas(t => { q.g.position.y = 1.35 + S(t * 1.3) * .06; }, trilho(p, [[-.88, 1.5, -.15], [-.3, 1.75, .1], [.42, 1.25, -.1]], 3, mo(.1), .2));
    }
  });
})();
