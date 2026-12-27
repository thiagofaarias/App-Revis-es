/* Os 15 marcos do casarão: um objeto gigante no fundo de cada sala (uns 9 de largura por 9 de altura). Cada função recebe a peça e a cor e pode devolver a animação. */
window.Marcos = (() => {
  const { OURO, ACO, Shape, Path } = Kit, F = Formas, { em } = F, { SphereGeometry, ConeGeometry, IcosahedronGeometry } = T3, S = Math.sin, C = Math.cos, PI = Math.PI, G = PI / 180;
  const arco = (w, h, t) => { const s = new Shape(); s.moveTo(-w - t, 0); s.lineTo(-w - t, h); s.absarc(0, h, w + t, PI, 0, true); s.lineTo(w + t, 0); s.lineTo(w, 0); s.lineTo(w, h); s.absarc(0, h, w, 0, PI, false); s.lineTo(-w, 0); return s; };
  const folha = (w, h, dir) => { const s = new Shape(); s.moveTo(0, 0); s.lineTo(dir * w, 0); s.lineTo(dir * w, h + w); for (let i = 0; i <= 10; i++) { const a = (90 - i * 9) * G; s.lineTo(dir * (w - w * C(a)), h + S(a) * w); } s.lineTo(0, 0); return s; };
  const engr = (p, r, n, k, m = {}) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; p.cx(.34 * r ** .5, .42, .42, k, { x: C(a) * r * 1.05, y: S(a) * r * 1.05 - .21, rz: a / G, b: .04, ...m }); } p.to(r * .86, r * .15, k, { ...m }).cl(r * .24, r * .24, .5, k, { rx: 90, z: -.25, ...m }); for (let i = 0; i < 5; i++) p.cx(r * 1.7, r * .11, .2, k, { y: -r * .055 * C(i * 36 * G), x: r * .055 * S(i * 36 * G), rz: i * 36, b: 0, ...m }); };
  return {
    /* saguão: o portal com duas folhas, a da morte e a da doação, e o relógio em cima */
    fg(p, c) {
      p.cx(9.4, .5, 3, "branco", { b: .08 }).cx(8.2, .4, 2.4, "gelo", { y: .5, b: .06 }).ex(arco(2.3, 4.4, .75), 1, "branco", { y: .9, b: .08 }).ex(arco(2.3, 4.4, .18), 1.16, c, { y: .9, b: .04 });
      [-3.5, 3.5].forEach(x => { F.coluna(p, x, .1, 7.4, "branco", .42, .9); p.to(.44, .07, "ouro", { x, z: .1, y: 2.2, rx: 90, ...OURO }).to(.44, .07, "ouro", { x, z: .1, y: 6.7, rx: 90, ...OURO }); });
      p.cl(2.25, 2.25, .1, "creme", { y: 5.3, z: -.35, rx: 90, l: 1.1 }).cx(4.5, 4.5, .1, "creme", { y: .9, z: -.3, b: 0, l: 1.1 });
      p.ex([[-4.6, 0], [4.6, 0], [4.6, .5], [1.6, 1], [1.2, 1.7], [-1.2, 1.7], [-1.6, 1], [-4.6, .5]], 1.3, "branco", { y: 8.25, b: .08 });
      const a = p.parte(-2.28, .9, .1), b = p.parte(2.28, .9, .1); a.ex(folha(2.24, 4.4, 1), .22, "vinho", { b: .03 }); b.ex(folha(2.24, 4.4, -1), .22, "verde", { b: .03 }); [[a, 1], [b, -1]].forEach(([q, s]) => { [.5, 2.6].forEach(y => q.cx(1.4, 1.7, .3, s > 0 ? "#a32a3c" : "#1fbd67", { x: s * 1.1, y, b: .06 })); q.es(.16, "ouro", { x: s * 1.95, y: 2.6, z: .25, ...OURO }); });
      a.tx("MORTE", 1.5, .42, { x: 1.1, y: 5, z: .15 }); b.tx("DOAÇÃO", 1.6, .42, { x: -1.1, y: 5, z: .15 }); F.mostrador(p, "vinho", { y: 9.55, z: .75, r: 1.05 }); const h = p.parte(0, 9.55, 1), m = p.parte(0, 9.55, 1.02); h.cx(.09, .5, .05, "preto", { b: 0 }); m.cx(.07, .74, .05, c, { b: 0 });
      return t => { a.g.rotation.y = -.42 - S(t * .6) * .28; b.g.rotation.y = .42 + S(t * .6 + 1) * .28; h.g.rotation.z = -t * .05; m.g.rotation.z = -t * .6; };
    },
    /* sala dos presentes: a caixa gigante que abre a tampa */
    hip(p, c) {
      p.cl(4.4, 4.7, .5, "branco").cx(6, 4.6, 4.2, c, { y: .5, b: .12, r: .32 }).cx(1.05, 4.64, 4.3, "ouro", { y: .5, b: 0, r: .26 }).cx(6.1, 4.64, .95, "ouro", { y: .5, b: 0, r: .26 });
      const g = p.parte(0, 5.2, -2.1); g.cx(6.5, .9, 4.7, c, { y: .05, z: 2.1, b: .12, r: .3 }).cx(1.08, 1, 4.8, "ouro", { z: 2.1, b: 0, r: .26 }).cx(6.6, 1, .98, "ouro", { z: 2.1, b: 0, r: .26 }); F.laco(g, "ouro", { y: .98, z: 2.1, s: 3.1 });
      const l = ["coral", "verde", "rosa", "sol", "lilas"].map((k, i) => { const q = p.parte(0, 5, 0); i % 2 ? F.casa(q, k, { s: .62 }) : F.presente(q, k, { s: .58 }, "branco"); return q; }); p.placa("sem contraprestação", 5, .8, "branco", { y: 1.5, z: 2.2, cor: "azul" });
      return t => { const k = .55 + S(t * .7) * .25; g.g.rotation.x = -k; l.forEach((q, i) => { const a = t * .5 + i * 1.257; q.g.position.set(C(a) * 2, 6.3 + S(t * .9 + i * 2) * .7, .6 + S(a) * 1.1); q.g.rotation.y = a; }); };
    },
    /* capela: o altar dourado com o resplendor */
    nao(p, c) {
      p.cx(9, .5, 3.4, "gelo").cx(7.6, .5, 2.8, "branco", { y: .5 }).cx(4.4, 1.5, 1.8, "branco", { y: 1, z: .3 }).cx(4.7, .22, 2.1, "ouro", { y: 2.5, z: .3, ...OURO }).cx(3, .7, .1, "azul", { y: 1.35, z: 1.2, b: .03 });
      [-3.5, -2.55, 2.55, 3.5].forEach((x, i) => { F.coluna(p, x, -.4, 6, i % 3 ? "branco" : "ouro", .28, 1); for (let j = 0; j < 9; j++) p.es(.13, "ouro", { x: x + C(j * 1.2) * .27, y: 1.8 + j * .5, z: -.4 + S(j * 1.2) * .27, ...OURO, n: 10 }); });
      p.cx(8.6, .5, 1.6, "ouro", { y: 7, z: -.4, b: .08, ...OURO }).ex(arco(2, .2, 1.1), .9, "branco", { y: 7.4, z: -.4, b: .08 }).ex(arco(2, .2, .25), 1.05, "ouro", { y: 7.4, z: -.4, b: .04, ...OURO }).cx(4.6, 5.4, .3, "azul", { y: 1.4, z: -.9, b: .04 }); [-4, 4].forEach(x => p.tr([[0, 0], [.34, .1], [.3, .7], [.1, 1], [.18, 1.3], [0, 1.6]], "ouro", { x, y: 7.5, z: -.4, ...OURO, n: 20 }));
      const r = p.parte(0, 5.3, -.5); for (let i = 0; i < 20; i++) r.poe(new ConeGeometry(.13, i % 2 ? 1.9 : 1.3, 6), "ouro", { x: S(i * 18 * G) * 1.5, y: C(i * 18 * G) * 1.5, rz: -i * 18, ...OURO, l: .25 }); r.cl(.8, .8, .2, "branco", { rx: 90, z: -.1, l: .7 }).to(.86, .12, "ouro", OURO).tx("0", .9, .95, { z: .12, cor: "verde" });
      [-1.7, -.9, .9, 1.7].forEach((x, i) => p.cl(.1, .12, .9 + (i % 3 ? .4 : 0), "creme", { x, y: 2.72, z: .5 }).es(.1, "sol", { x, y: 3.8 + (i % 3 ? .4 : 0), z: .5, sy: 1.9, l: 3.4 })); [-2.2, 2.2].forEach(x => F.vaso(p, "azul", { x, y: 2.7, z: .4, s: .9 }));
      return t => { r.g.rotation.z = t * .16; };
    },
    /* quarto do ninho: a árvore com o ninho e os ovos */
    isen(p, c) {
      p.cl(3.6, 3.9, .5, "folha", { r: .95 }).tb([[-1.2, .3, 0], [-1, 2.4, 0], [-.3, 4.2, .1], [.6, 5.6, 0]], .62, "madeira", { seg: 18, r: .9 }).tb([[-.6, 3.6, 0], [-2.4, 5, .1], [-3.4, 6.6, 0]], .34, "madeira", { seg: 14, r: .9 }).tb([[.3, 5.2, 0], [1.9, 5.7, .4], [3.4, 5.3, .7]], .3, "madeira", { seg: 14, r: .9 });
      [[-3.5, 7.3, 1.35], [-2, 8, 1.5], [-4, 6, 1], [.4, 8.1, 1.7], [2, 8.3, 1.4], [3.4, 7.7, 1.2], [-1, 6.6, 1.1]].forEach(([x, y, r], i) => p.poe(new IcosahedronGeometry(r, 2), i % 2 ? "folha" : "verde", { x, y, z: -.7 + (i % 3) * .2, sy: .82, r: .95 }));
      for (let i = 0; i < 16; i++) p.es(.18, ["coral", "sol", "rosa"][i % 3], { x: -4 + (i * 2.31 % 8), y: 6.2 + (i * 1.7 % 2.8), z: .45, n: 10 });
      em(p, { x: 1.7, y: 5.75, z: 1 }, q => { for (let i = 0; i < 34; i++) { const a = i * .57, r = 1.35 + (i % 4) * .07, y = .1 + (i % 5) * .14; q.tb([[C(a) * r, y, S(a) * r * .8], [C(a + .3) * (r + .1), y + .1, S(a + .3) * r * .82], [C(a + .62) * r, y + .02, S(a + .62) * r * .8]], .085, i % 3 ? "madeira" : "areia", { seg: 5, r: .9 }); } q.cl(1.2, .9, .3, "cafe", { r: .95 }); [[-.45, "branco"], [.25, "ceu"], [.05, "creme"]].forEach(([x, k], i) => q.es(.42, k, { x, y: .62, z: i === 2 ? -.45 : .1, sy: 1.28, r: .4 })); });
      const b = p.parte(3.3, 7.3, 1.1); b.es(.55, "coral", { sx: 1.25 }).es(.4, "coral", { x: -.62, y: .42 }).poe(new ConeGeometry(.14, .4, 10), "sol", { x: -1.08, y: .42, rz: 90 }).es(.06, "preto", { x: -.78, y: .53, z: .32 }).ex([[0, 0], [1, .3], [.95, -.15]], .3, "vinho", { x: .5 }); const w = b.parte(0, .15, .45); w.ex([[-.3, 0], [.3, 0], [.5, 1.15], [.1, .9]], .1, "vinho", { rx: 30 });
      F.casa(p, "sol", { x: 2.2, y: .5, z: 1.1, s: 1.35 }); p.placa("até 170 mil", 2.7, .62, "verde", { x: -1.9, y: .7, z: 1.9 }); const r = p.parte(-2.6, 0, .9);
      return t => { b.g.position.y = 7.3 + S(t * 1.6) * .2; w.g.rotation.x = S(t * 7) * .5 * (S(t * .7) > 0 ? 1 : .1); };
    },
    /* sala de jantar: a mesa posta e o retrato de quem se foi */
    pess(p, c) {
      p.cx(8.4, .3, 2.7, "madeira", { y: 2.1, b: .08 }).cx(8.2, .5, 2.5, "branco", { y: 1.68, b: .02, r: .9 }).cx(1.4, .04, 2.72, c, { y: 2.4, b: 0, r: .8 }); [-3.6, 3.6].forEach(x => [-.9, .9].forEach(z => p.tr([[0, 0], [.2, .05], [.14, .5], [.26, 1.1], [.16, 1.7], [0, 1.75]], "cafe", { x, z, n: 16 })));
      [-3, -1.5, 1.5, 3].forEach((x, i) => { F.cadeira(p, ["coral", "azul", "sol", "verde"][i], { x, z: -1.5, s: 1.75 }); F.pessoa(p, ["coral", "azul", "sol", "verde"][i], { x, y: 1.35, z: -1.15, s: 1.45 }); p.cl(.5, .42, .07, "branco", { x, y: 2.42, z: .5, r: .2 }); F.pilha(p, 2 + i, { x, y: 2.5, z: .5 }, .22); });
      em(p, { y: 2.42, z: .1 }, q => { q.cl(.5, .6, .12, "ouro", OURO).cl(.09, .12, 1.7, "ouro", { y: .1, ...OURO }); [-1, 0, 1].forEach(x => { q.tb([[0, 1.1, 0], [x * .5, 1, 0], [x, 1.5, 0]], .06, "ouro", { seg: 10, ...OURO }).cl(.1, .1, .6, "creme", { x, y: 1.55 + (x ? 0 : .2) }).es(.09, "sol", { x, y: 2.3 + (x ? 0 : .2), sy: 2, l: 3.6 }); }); });
      p.cx(3.5, 4.3, .3, "ouro", { y: 5.2, z: -2.4, b: .12, ...OURO }).cx(2.8, 3.6, .12, "vinho", { y: 5.55, z: -2.2, b: .03 }); em(p, { y: 5.7, z: -2.05, s: 2.05 }, q => { q.tr([[.02, .86], [.17, .84], [.3, .66], [.5, .1], [.5, 0], [.02, 0]], "grafite", { n: 26, sz: .3 }).es(.25, "pele", { y: 1.1, sz: .4 }).es(.265, "gelo", { y: 1.19, z: -.02, sz: .4 }).tb([[-.12, 1, .09], [0, 1.04, .12], [.12, 1, .09]], .035, "gelo", { seg: 8 }); }); p.cx(2.9, .3, .1, "preto", { y: 8.8, z: -2.2, rz: -38, x: -.95, b: 0 });
      return null;
    },
    /* sala dos mapas: a Bahia em pé, com as rotas, e a rosa dos ventos */
    loc(p, c) {
      p.cl(4.2, 4.5, .5, "madeira").cx(5.6, .5, 1.4, "cafe", { y: .5, b: .08 });
      const ba = [[-.2, 0], [.5, .5], [.3, 1.2], [.9, 1.5], [1.1, 2.4], [1.7, 3], [1.5, 3.7], [2.5, 4.3], [2.9, 5.2], [2.5, 6], [1.8, 6.6], [1.1, 6.3], [.4, 6.9], [-.4, 6.6], [-.9, 7.1], [-1.7, 6.5], [-1.9, 5.7], [-3, 5.4], [-3.4, 4.4], [-3.2, 3.3], [-3.5, 2.4], [-2.7, 2.1], [-1.9, 2.4], [-1.2, 1.7], [-.8, .8]]; p.ex(ba, .6, c, { y: 1.1, b: .1, r: .35 }).ex(ba.map(([x, y]) => [x * .9 - .02, y * .9 + .36]), .1, "creme", { y: 1.1, z: .42, b: .02, r: .7 });
      [[2, 5.4, "Salvador", "coral"], [-2.2, 4.8, "Barreiras", "verde"], [.2, 2.6, "Itabuna", "azul"], [.4, 6.2, "Juazeiro", "laranja"]].forEach(([x, y, t, k]) => p.es(.22, k, { x, y: y + .5, z: .66, l: .4 }).tx(t, 1.7, .4, { x: x - (x > 1.5 ? 1.15 : .1), y: y + (x > 1.5 ? .5 : 1.05), z: .58, cor: "cafe" })); [[2, 5.9, -2.2, 5.3], [2, 5.9, .2, 3.1], [2, 5.9, .4, 6.7]].forEach(([a, b, d, e]) => { for (let i = 1; i < 9; i++) p.es(.055, "verm", { x: a + (d - a) * i / 9, y: b + (e - b) * i / 9 + S(i / 9 * PI) * .2, z: .6, n: 8 }); });
      const r = p.parte(-3.4, 2.4, 1.5); for (let i = 0; i < 8; i++) r.ex([[-.18, 0], [0, i % 2 ? .85 : 1.35], [.18, 0]], .12, i % 2 ? "ouro" : i ? "azul" : "verm", { rz: i * 45, b: .01 }); r.cl(.26, .26, .3, "ouro", { rx: 90, z: -.15, ...OURO }).to(1.45, .08, "ouro", OURO); p.cl(.12, .16, 1.2, "ouro", { x: -3.4, y: .5, z: 1.5, ...OURO }); const pin = p.parte(2, 6.1, .9); pin.tr([[0, 0], [.16, .3], [.42, .75], [.46, 1.05], [.3, 1.35], [0, 1.46]], "verm", { r: .28 }).es(.2, "branco", { y: 1, z: .32 });
      return t => { r.g.rotation.z = S(t * .5) * .7; pin.g.position.y = 6 + Math.abs(S(t * 1.8)) * .4; };
    },
    /* observatório: a luneta e a esfera armilar */
    ext(p, c) {
      p.cl(3.9, 4.2, .5, "petro").to(3.9, .1, "ouro", { y: .5, rx: 90, ...OURO }); [0, 120, 240].forEach(a => p.tb([[C(a * G) * 1.9 - 1.2, .4, S(a * G) * 1.3], [-1.2, 4, 0]], .17, "madeira", { seg: 4 })); p.cl(.45, .5, .7, "ouro", { x: -1.2, y: 3.8, ...OURO });
      const l = p.parte(-1.2, 4.8, 0); em(l, { rz: -52, rx: 0 }, q => q.cl(.95, .95, 3, "branco", { y: .5, r: .24 }).cl(1.05, 1.05, .4, c, { y: 3.4 }).cl(.98, 1.05, .2, "ouro", { y: 3.75, ...OURO }).cl(.9, .9, .06, "ceu", { y: 3.92, l: 1.2, r: .05 }).cl(.72, .72, 1.6, c, { y: -1 }).cl(.74, .74, .16, "ouro", { y: -.9, ...OURO }).cl(.74, .74, .16, "ouro", { y: .42, ...OURO }).cl(.4, .5, .7, "grafite", { y: -1.65 }));
      p.cl(.2, .3, 1.7, "ouro", { x: 2.7, y: .5, z: .8, ...OURO }); const e = p.parte(2.7, 3.7, .8); e.es(.75, "azul", { r: .25 }); [[.4, .4, .4], [-.45, .1, .5], [.2, -.5, .45], [-.3, .5, -.4]].forEach(([x, y, z]) => e.es(.3, "folha", { x: x * 1.1, y: y * 1.1, z: z * 1.1, r: .8, n: 12 })); const a1 = e.parte(0, 0, 0), a2 = e.parte(0, 0, 0); a1.to(1.45, .06, "ouro", OURO).to(1.45, .06, "ouro", { rx: 90, ...OURO }); a2.to(1.2, .05, "coral", { rx: 60 }).es(.16, "sol", { x: 1.2, l: 2 });
      const s = p.parte(1.6, 8, -.8); [[0, 0, .6], [1.8, .6, .34], [-1.7, .9, .3], [2.6, -.9, .26], [-3.2, -.2, .24]].forEach(([x, y, r]) => { const k = new Shape(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .45 : r, a = (90 + i * 36) * G; k[i ? "lineTo" : "moveTo"](C(a) * q, S(a) * q); } s.ex(k, .1, "sol", { x, y, l: 1.6, b: .03 }); });
      return t => { l.g.rotation.z = S(t * .35) * .16; a1.g.rotation.y = t * .5; a2.g.rotation.y = -t * .8; a2.g.rotation.x = .4; s.g.position.y = 8 + S(t * .8) * .15; };
    },
    /* sala da balança: a balança gigante */
    base(p, c) {
      p.cl(2.6, 3, .5, "branco").cl(1.7, 2.1, .5, "madeira", { y: .5 }).tr([[.7, 0], [.42, .4], [.3, 1.2], [.4, 1.6], [.24, 2.2], [.2, 6.2], [.34, 6.5], [0, 6.8]], "ouro", { y: 1, ...OURO }).es(.5, c, { y: 8, r: .15, l: .3 });
      const b = p.parte(0, 7.3, 0); b.tb([[-3.9, -.1, 0], [-2, .26, 0], [0, 0, 0], [2, .26, 0], [3.9, -.1, 0]], .19, "ouro", { seg: 30, ...OURO }); const pr = [-1, 1].map(k => { const q = p.parte(k * 3.9, 7.2, 0); [[1.2, .5], [-1.2, .5], [0, -1.2]].forEach(([x, z]) => q.tb([[0, 0, 0], [x, -3, z]], .035, "ouro", { seg: 2, ...OURO })); q.tr([[1.75, .35], [1.6, .08], [.9, -.18], [0, -.24], [0, -.12], [.9, -.06], [1.5, .16], [1.66, .4]].reverse(), "ouro", { y: -3.2, ...OURO }); return q; });
      F.casa(pr[0], "coral", { y: -3.2, s: 1.5 }); [[-.7, 0, 6], [.05, .4, 9], [.72, -.1, 7], [0, -.6, 5]].forEach(([x, z, n]) => F.pilha(pr[1], n, { x, z, y: -3.2, s: 1.1 }, .34)); p.placa("valor venal", 3, .66, c, { y: .6, z: 2.3 });
      return t => { const a = S(t * .7) * .06; b.g.rotation.z = a; pr.forEach((q, i) => { q.g.position.y = 7.2 + (i ? 1 : -1) * S(a) * 3.9; q.g.rotation.z = S(t * .7 + 1) * .03; }); };
    },
    /* varanda: a rede entre os coqueiros */
    espec(p, c) {
      p.cx(9.4, .4, 3.6, "madeira", { b: .06 }); for (let i = 0; i < 9; i++) p.cx(.9, .06, 3.62, i % 2 ? "madeira" : "#b9754a", { x: -4.2 + i * 1.05, y: .4, b: 0 }); F.palma(p, -3.9, .4, -.5, 7.6, .8); F.palma(p, 3.9, .4, -.5, 8.2, 2.4);
      const r = p.parte(0, 5.1, 0), K = ["coral", "sol", "branco", "turq", "rosa", "sol", "coral"]; for (let j = 0; j < 7; j++) { const z = (j - 3) * .3; r.tb([[-3, 0, z * .3], [-2, -1.6, z * .85], [0, -2.5, z], [2, -1.6, z * .85], [3, 0, z * .3]], .165, K[j], { seg: 24, r: .8 }); } [-1, 1].forEach(k => { for (let j = -2; j <= 2; j++) r.tb([[k * 3, 0, j * .13], [k * 3.7, .45, 0]], .025, "creme", { seg: 2 }); }); for (let i = 0; i < 17; i++) { const x = -2.4 + i * .3, y = -2.5 + (x / 2.6) ** 2 * 1.35; r.cl(.02, .035, .42, K[i % 7], { x, y: y - .52, z: 1.02, n: 6, r: .9 }); }
      F.pessoa(r, "ceu", { y: -2.35, x: .3, z: 0, s: 1.35, rz: 0 }); r.cl(.52, .52, .05, "areia", { x: .3, y: -.62 }).cl(.27, .3, .26, "areia", { x: .3, y: -.6 });
      p.cx(1.5, .16, 1.1, "madeira", { x: 0, y: 1.3, z: 1.7 }).cl(.12, .14, .9, "madeira", { y: .4, z: 1.7 }).cl(.24, .2, .55, "folha", { x: -.3, y: 1.46, z: 1.7 }).cl(.03, .03, .6, "coral", { x: -.24, y: 1.8, z: 1.7, rz: -14 }); p.placa("uso: metade", 2.7, .62, "verde", { x: -2.7, y: .5, z: 1.7 }).placa("nua: metade", 2.7, .62, "azul", { x: 2.7, y: .5, z: 1.7 }); const s = p.parte(0, 8.6, -1.4); s.es(1.05, "sol", { l: 1.1 }); for (let i = 0; i < 12; i++) s.cx(.16, .7, .1, "sol", { x: S(i * 30 * G) * 1.55, y: C(i * 30 * G) * 1.55 - .35 * C(i * 30 * G) * 0 - .35, rz: -i * 30, l: 1.1, b: .03 });
      return t => { r.g.rotation.x = S(t * 1.1) * .16; s.g.rotation.z = t * .12; };
    },
    /* escadaria: quatro lances, 0, 4, 6 e 8 */
    aliq(p, c) {
      p.cx(9.4, .4, 3.8, "branco"); [["0%", 2.1, "verde"], ["4%", 3.3, "sol"], ["6%", 5.2, "laranja"], ["8%", 7.2, "verm"]].forEach(([t, h, k], i) => { const x = -3.45 + i * 2.3; p.cx(2.3, h, 3, k, { x, y: .4, b: .05, r: .34 }).cx(2.36, .2, 3.1, "branco", { x, y: h + .4, b: .04 }).cx(.95, .05, 3.14, "vinho", { x, y: h + .6, b: 0, r: .85 }).tx(t, 1.8, 1, { x, y: h - .5, z: 1.53 }); for (let j = 1; j < 4 && i < 3; j++) p.cx(.5, .45 * j, 1.2, "branco", { x: x + 1.15 - .5 * (4 - j) + .1, y: h + .6, z: -.7, b: .02 }); });
      p.tb([[-4.5, 3.3, -1.5], [-2.3, 4.5, -1.5], [0, 6.4, -1.5], [2.3, 8.3, -1.5], [4.5, 9.7, -1.5]], .12, "ouro", { seg: 30, ...OURO }); for (let i = 0; i < 10; i++) p.cl(.05, .05, 1.4, "ouro", { x: -4.3 + i * .95, y: 2 + i * .7, z: -1.5, ...OURO, n: 8 }); [["100 mil", -2.3], ["200 mil", 0], ["300 mil", 2.3]].forEach(([t, x]) => p.placa(t, 1.55, .46, "grafite", { x, y: .5, z: 1.62 }));
      const h = p.parte(-3.45, 2.7, .7); F.pessoa(h, "azul", { s: 1.25 }); const cr = p.parte(3.45, 8.6, .4); F.cadeado(cr, "ouro", { s: 1.1 }); cr.tx("teto", .9, .34, { y: .4, z: .28, cor: "vinho" });
      return t => { const k = t * .45 % 4, i = Math.min(3, k | 0), f = k - i; h.g.position.x = -3.45 + i * 2.3; h.g.position.y = [2.7, 3.9, 5.8, 7.8][i] + Math.abs(S(f * PI * 2)) * .35; cr.g.position.y = 9.7 + S(t * 1.4) * .1; cr.g.position.x = 1.4; };
    },
    /* cozinha: o fogão a lenha com o panelão */
    suc(p, c) {
      p.cx(8.4, 2.9, 3, "coral", { b: .08, r: .7 }).cx(8.8, .35, 3.3, "branco", { y: 2.9, b: .06 }); for (let i = 0; i < 8; i++) p.cx(.98, .98, .06, i % 2 ? "sol" : "ceu", { x: -3.64 + i * 1.04, y: 1.7, z: 1.5, b: .03, r: .2 }); [-2.6, 0, 2.6].forEach(x => { p.ex(arco(.62, .5, .2), .2, "grafite", { x, y: .1, z: 1.5, b: .02 }).cx(1.24, 1.05, .1, "preto", { x, y: .1, z: 1.46, b: 0 }); [-.3, 0, .3].forEach((d, i) => p.poe(new ConeGeometry(.24, .8 - Math.abs(d), 10), i === 1 ? "sol" : "laranja", { x: x + d, y: .5, z: 1.56, l: 2.4 })); });
      F.panela(p, c, { y: 3.25, z: .1, r: 2, h: 2.3 }); p.cl(1.66, 1.66, .1, "laranja", { y: 5.25, z: .1, r: .15 }); F.panela(p, "azul", { x: -3.1, y: 3.25, r: .75, h: .85 }); F.panela(p, "verde", { x: 3.1, y: 3.25, r: .75, h: .85 }); p.placa("uma por dupla, por ano", 3.4, .7, "branco", { y: 4, z: 2.2, cor: "vinho" });
      p.poe(new T3.CylinderGeometry(.9, 3.2, 1.8, 4), "branco", { y: 8.6, z: -.6, ry: 45, sz: .7 }).cx(1.3, 2, 1, "branco", { y: 9.3, z: -.6 }).cx(7.4, .1, .1, "ouro", { y: 7.3, z: .9, ...OURO, b: 0 }); [-3.3, -2.5, 2.5, 3.3].forEach((x, i) => p.cl(.03, .03, .4, "ouro", { x, y: 6.9, z: .9, ...OURO, n: 6 }).cl(.4, .34, .14, ["ouro", "coral", "azul", "ouro"][i], { x, y: 6.3, z: .9, rx: 90, ...(i % 3 ? {} : OURO) }).cx(.1, .6, .06, "grafite", { x, y: 6.4, z: .95, b: 0 }));
      const v = p.parte(0, 6, .1), co = p.parte(0, 5.4, .2); [0, 1, 2, 3].forEach(i => v.es(.3 + i * .12, "gelo", { x: S(i * 2) * .5, y: i * .55, r: .95 })); co.cl(.09, .11, 3.6, "madeira", { rz: -16 }).es(.4, "madeira", { y: -.1, sy: .5 }); return t => { const k = t * .3 % 1; v.g.position.y = 5.8 + k * .7; v.g.scale.setScalar(.7 + k * .5); co.g.position.set(C(t * 1.4) * .7, 5.3, .1 + S(t * 1.4) * .5); };
    },
    /* sala do relógio: a máquina do tempo com pêndulo */
    pag(p, c) {
      p.cx(8.6, .5, 3, "madeira", { b: .08 }).cx(5, 1, 2.2, "cafe", { y: .5, b: .08 }).cx(4.4, 5, 1.6, "madeira", { y: 1.5, b: .1 }).cx(3.5, 4.2, .2, "preto", { y: 1.9, z: .75, b: .06 }).cx(5, .4, 2, "cafe", { y: 6.4, b: .08 }).ex([[-2.6, 0], [2.6, 0], [0, 1.6]], 1.7, "cafe", { y: 9.4, b: .08 }); F.mostrador(p, "vinho", { y: 8.1, z: .75, r: 1.95 });
      const h = p.parte(0, 8.1, 1.15), m = p.parte(0, 8.1, 1.18); h.cx(.18, .95, .06, "preto", { b: 0 }); m.cx(.13, 1.4, .06, "verm", { b: 0 }); const pe = p.parte(0, 6.2, 1.05); pe.cl(.05, .05, 3.2, "ouro", { y: -3.2, ...OURO }).cl(.62, .62, .16, "ouro", { y: -3.3, z: -.08, rx: 90, ...OURO }).tx("30", .8, .5, { y: -3.3, z: .1, cor: "vinho" });
      const a = p.parte(-3.3, 2.6, .4), b = p.parte(3.4, 3.3, .3), d = p.parte(3.1, 1.3, 1); engr(a, 1.45, 14, c); engr(b, 1.75, 16, "ouro", OURO); engr(d, .7, 9, "coral"); const e = p.parte(-3.5, 6.2, .2); engr(e, 1, 10, "sol");
      return t => { h.g.rotation.z = -t * .08; m.g.rotation.z = -t * .9; pe.g.rotation.z = S(t * 2.1) * .28; a.g.rotation.z = t * .5; b.g.rotation.z = -t * .4; d.g.rotation.z = t; e.g.rotation.z = -t * .7; };
    },
    /* oficina: o martelo de vapor batendo a multa */
    mul(p, c) {
      p.cx(7.6, .6, 3.2, "grafite", { b: .08 }); [-2.9, 2.9].forEach(x => { p.cx(1, 7.8, 1.4, c, { x, y: .6, b: .1 }); for (let i = 0; i < 6; i++) p.cl(.13, .13, .1, "ouro", { x, y: 1.6 + i * 1.1, z: .7, rx: 90, ...OURO, n: 12 }); }); p.cx(7.6, 1.2, 1.9, c, { y: 8.2, b: .12 }).cl(.8, .8, 1.4, "gelo", { y: 9.1, ...ACO }).to(.8, .1, "ouro", { y: 10.3, rx: 90, ...OURO }).tx("60%", 2.6, .85, { y: 8.8, z: .97 });
      p.cl(.9, 1.2, .9, "madeira", { y: .6, r: .85 }).cx(3, .6, 1.5, "cinza", { y: 1.9, b: .08, ...ACO }).cx(2, .45, 1.2, "cinza", { y: 1.5, b: .08, ...ACO }).cx(1.7, .1, 1.1, "branco", { y: 2.5, b: .02 }).tx("DAE", 1.1, .5, { y: 2.61, rx: -90, cor: "verm" }); const m = p.parte(0, 5, 0); m.cl(.34, .34, 3.4, "gelo", { y: 1, ...ACO }).cx(2.6, 1.6, 1.6, "verm", { y: -.6, b: .12 }).cx(2.7, .24, 1.7, "ouro", { y: -.62, b: .03, ...OURO }).tx("MULTA", 2.1, .7, { y: .3, z: .82 });
      const f = p.parte(0, 2.7, 0); for (let i = 0; i < 16; i++) f.es(.1, i % 2 ? "sol" : "laranja", { x: C(i * .4) * (1.5 + i % 3 * .3), y: (i * .37 % 1) * .9, z: S(i * .4) * 1.1, l: 3.4, n: 8 }); [-2.9, 2.9].forEach(x => p.cl(.34, .4, .3, "grafite", { x, y: 9.4 }).es(.34, "verm", { x, y: 9.85, l: 1.6 }));
      return t => { const k = t * .45 % 1, y = k < .72 ? k / .72 : Math.max(0, 1 - (k - .72) / .07); m.g.position.y = 3.35 + y * 2.3; f.g.scale.setScalar(k > .79 && k < .95 ? (k - .79) * 7 : .01); };
    },
    /* biblioteca do juiz: a Justiça de olhos vendados e o martelo */
    jur(p, c) {
      p.cx(9, .5, 3.6, "madeira", { b: .08 }).cx(6.6, 2.3, 1.5, "cafe", { y: .5, z: .7, b: .08 }).cx(7, .3, 1.9, "madeira", { y: 2.8, z: .7, b: .06 }); for (let i = 0; i < 5; i++) p.cx(1.05, 1.6, .08, "madeira", { x: -2.5 + i * 1.25, y: .85, z: 1.46, b: .04 }); p.cl(.52, .52, .1, "ouro", { y: 1.65, z: 1.5, rx: 90, ...OURO });
      p.tr([[1.5, 0], [1.35, .5], [.95, 1.8], [.72, 2.7], [.82, 3.3], [.5, 3.9], [.24, 4.05], [0, 4.1]], "branco", { y: 3, z: -.9, r: .3 }).es(.62, "branco", { y: 7.75, z: -.9, r: .3 }).es(.66, "branco", { y: 7.9, z: -1.02, r: .4 }).es(.3, "branco", { y: 8.35, z: -1.45 }).to(.56, .13, c, { y: 7.82, z: -.88, rx: 90 }).tb([[-.7, 6.6, -.9], [-1.5, 6.4, -.6], [-2.2, 7.4, -.4]], .2, "branco", { seg: 12, r: .3 }).tb([[.7, 6.6, -.9], [1.5, 5.7, -.5], [1.7, 4.8, -.2]], .2, "branco", { seg: 12, r: .3 }).cx(.16, 2.6, .1, "gelo", { x: 1.75, y: 3.2, z: -.1, ...ACO }).cx(.7, .14, .2, "ouro", { x: 1.75, y: 5, z: -.1, ...OURO });
      const b = p.parte(-2.25, 7.6, -.35); b.cx(2.4, .1, .1, "ouro", { y: -.05, ...OURO }).cl(.05, .05, .5, "ouro", OURO); [-1, 1].forEach(k => { [-.36, .36].forEach(x => b.tb([[k * 1.15, 0, 0], [k * 1.15 + x, -1.1, 0]], .02, "ouro", { seg: 2, ...OURO })); b.cl(.56, .4, .12, "ouro", { x: k * 1.15, y: -1.2, ...OURO }); });
      p.cl(.7, .8, .3, "cafe", { x: 2, y: 3.1, z: .9 }); const m = p.parte(3.6, 4.1, .9); m.cl(.13, .15, 2, "madeira", { rz: 90, x: 0 }).cl(.45, .45, 1.2, "madeira", { x: -1.6, y: -.6 }).to(.46, .07, "ouro", { x: -1.6, y: -.3, rx: 90, ...OURO }).to(.46, .07, "ouro", { x: -1.6, y: .34, rx: 90, ...OURO }); ["azul", "verde", "coral"].forEach((k, i) => p.cx(1.5, .34, 1, k, { x: -2.1 + i * .08, y: 3.1 + i * .34, z: .8, ry: i * 7, b: .04 }));
      return t => { b.g.rotation.z = S(t * .9) * .09; const k = t * .5 % 1; m.g.rotation.z = -(k < .8 ? k / .8 : Math.max(0, 1 - (k - .8) / .06)) * .6; };
    },
    /* ala de vidro: o livro novo aberto, com páginas de luz */
    lc(p, c) {
      p.cl(4, 4.3, .5, "branco", { r: .2 }).to(4, .1, c, { y: .5, rx: 90, l: 1.2 }).tr([[1.5, 0], [.7, .5], [.5, 1.4], [1.2, 2.1], [0, 2.1]], "branco", { y: .5, r: .2 }); em(p, { y: 2.9 }, q => { [-1, 1].forEach(k => { q.cx(3.6, .18, 3.1, c, { x: k * 1.75, y: .1, z: 0, rz: k * 9, rx: 26, b: .05 }).cx(3.4, .3, 2.9, "branco", { x: k * 1.72, y: .25, rz: k * 8, rx: 26, b: .06 }); }); }); p.tx("faixa\npor faixa", 2.4, 1.3, { x: -1.7, y: 3.85, z: .1, rx: -64, rz: 0, cor: "petro" }).tx("LC 227\n2026", 2.4, 1.3, { x: 1.7, y: 3.85, z: .1, rx: -64, cor: "petro" });
      const l = [["verde", 1.5], ["sol", 1.15], ["laranja", .8]].reduce((y, [k, h]) => { p.cl(1.15, 1.15, h, k, { y, z: -.7, l: .45, r: .1, n: 40 }); return y + h + .06; }, 5); p.cl(1.3, 1.3, 4, "ceu", { y: 4.9, z: -.7, v: 1, n: 40 }).cl(1.42, 1.42, .16, "branco", { y: 4.8, z: -.7 }).cl(1.42, 1.42, .16, "branco", { y: 8.9, z: -.7 });
      const a = p.parte(0, 6.8, -.7), b = p.parte(0, 6.8, -.7); a.to(2.5, .06, "ceu", { rx: 90, l: 1.6 }); for (let i = 0; i < 6; i++) a.cx(.5, .66, .05, ["coral", "sol", "verde", "azul", "rosa", "branco"][i], { x: C(i * 60 * G) * 2.5, y: -.33, z: S(i * 60 * G) * 2.5, ry: 90 - i * 60, l: .3 }); b.to(3.2, .05, c, { rx: 90, l: 1.4 }); for (let i = 0; i < 4; i++) b.es(.2, "sol", { x: C(i * 90 * G) * 3.2, z: S(i * 90 * G) * 3.2, l: 1.8 }); [-3.6, 3.6].forEach(x => p.cx(.3, 8.6, .3, "branco", { x, z: -1.4, r: .15 }).cx(.1, 8.2, .32, c, { x, y: .4, z: -1.38, l: 1, b: 0 })); p.cx(7.5, .3, .3, "branco", { y: 8.8, z: -1.4 });
      return t => { a.g.rotation.y = t * .4; a.g.rotation.x = .18; b.g.rotation.y = -t * .3; b.g.rotation.x = -.14; };
    }
  };
})();
