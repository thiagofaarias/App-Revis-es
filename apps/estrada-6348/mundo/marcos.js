/* Os 16 marcos da estrada: um monumento por parada. Cada função recebe a Peca e a cor da parada e devolve a animação, se houver. */
window.Marcos = (() => {
  const { OURO, ACO, Shape } = Kit, V = Veic, { ConeGeometry, SphereGeometry, IcosahedronGeometry } = T3, S = Math.sin, C = Math.cos, PI = Math.PI, G = PI / 180, ab = Math.abs, LATA = { r: .24, m: .05 };
  const num = (...a) => Pecas._.num(...a), banda = (...a) => Pecas._.bandBA(...a), moeda = (...a) => Pecas._.moeda(...a);
  const mini = (p, k, o = {}) => V.em(p, o, () => { p.cx(1, .22, .5, k, { y: .1, b: .07, ...LATA }).cx(.56, .2, .44, "#14303c", { x: -.05, y: .29, b: .07, r: .1 }).cx(.46, .03, .42, k, { x: -.05, y: .48, b: .01, ...LATA }); [[-.3, .24], [.3, .24], [-.3, -.24], [.3, -.24]].forEach(([x, z]) => p.cl(.11, .11, .08, "preto", { rx: 90, x, y: .11, z: z - .04, n: 10, r: .8 })); });
  const BA = [[-45.6, -10.3], [-44.9, -10.8], [-44.2, -10.6], [-43.7, -9.7], [-42.9, -9.4], [-42.2, -9.2], [-41.5, -8.8], [-40.8, -8.9], [-40.5, -9.4], [-39.9, -9.0], [-39.2, -8.6], [-38.6, -8.9], [-38.2, -9.4], [-37.9, -9.9], [-38.1, -10.7], [-37.6, -11.3], [-37.4, -11.6], [-38.0, -12.6], [-38.5, -13.0], [-38.8, -12.8], [-38.95, -13.6], [-39.05, -14.8], [-38.9, -15.9], [-39.15, -17.2], [-39.65, -18.3], [-40.3, -17.8], [-40.55, -17.0], [-39.95, -16.2], [-40.4, -15.8], [-41.3, -15.7], [-42.1, -15.1], [-43.1, -14.7], [-43.9, -14.3], [-44.5, -14.5], [-45.3, -15.0], [-46.0, -15.1], [-46.1, -14.2], [-46.3, -13.5], [-46.1, -12.8], [-46.4, -11.9], [-46.6, -11.4], [-46.1, -10.8]];
  const foguinho = (p, x, y, z, k, r) => { const q = p.parte(x, y, z); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, u = i % 2 ? 1 : .62; q.es(.1 * r, k, { x: C(a) * r * u, y: S(a) * r * u, z: S(i * 3) * .3, l: 5, n: 6 }).cx(.05, .5 * r * u, .05, k, { x: C(a) * r * u * .42 + S(a) * 0, y: S(a) * r * u * .42 - .25 * r * u * 0, rz: a / G - 90, b: 0, l: 3 }); } return q; };
  const sala = (p, w, h, d, k, o) => p.cx(w, h, d, k, { b: .04, ...o });

  return {
    /* Constituição: o livro aberto de onde o imposto sai, com o carro em órbita e o barco e o avião que só entraram em 2023 */
    cf(p, c) {
      p.cl(4.9, 5.2, .5, "branco").to(4.75, .12, c, { rx: 90, y: .5, l: .8 }).cx(6.4, .5, 3.2, "gelo", { y: .5, b: .1 }).cx(5.6, .5, 2.7, "branco", { y: 1, b: .1 });
      V.em(p, { y: 1.55, z: -.2, rx: -20 }, () => { [-1, 1].forEach(s => V.em(p, { ry: s * -16 }, () => {
        p.cx(3.5, 4.9, .3, c, { x: s * 1.75, z: -.32, b: .1, ...LATA }).cx(3.2, 4.55, .42, "#fdf6e3", { x: s * 1.68, y: .16, z: .02, b: .08, r: .9 }); for (let i = 0; i < 6; i++) p.cx(3.22, .02, .44, "#e2d6b8", { x: s * 1.68, y: .4 + i * .0, z: .02, b: 0 });
        p.tx(s < 0 ? "ART. 155" : "INCISO III", 2.5, .56, { x: s * 1.68, y: 4.1, z: .245, cor: c }); for (let i = 0; i < 7; i++) p.cx(i === 6 ? 1.5 : 2.6, .11, .02, "#b9ad92", { x: s * 1.68 - (i === 6 ? .55 : 0), y: 3.45 - i * .32, z: .235, b: 0 });
        p.tx(s < 0 ? "Estados e DF" : "veículos automotores", 2.5, .34, { x: s * 1.68, y: .85, z: .25, cor: "grafite" }); })); p.cl(.24, .24, 4.9, c, { z: -.42, ...LATA }).cx(.2, 5.4, .05, c, { y: -.7, z: .3, x: .1, b: .02 }); });
      const q = p.parte(0, 7.9, 0); q.to(3.9, .07, "ouro", { rx: 90, ...OURO }).to(3.9, .03, "sol", { rx: 90, y: .1, l: 2 }); V.carro(q, "coral", { s: .95, z: 3.9, y: .1 }); V.em(q, { ry: 120 }, () => V.lancha(q, "azul", { s: .85, z: 3.9, y: .1 })); V.em(q, { ry: 240 }, () => V.aviao(q, "sol", { s: .95, z: 3.9, y: .1 }));
      return t => { q.g.rotation.y = -t * .35; q.g.rotation.x = .1; q.g.position.y = 7.8 + S(t * .8) * .12; };
    },
    /* Fato gerador: a torre do relógio na virada do ano */
    fg(p, c) {
      p.cl(4.8, 5.2, .5, "branco").cx(3.4, .8, 3.4, "gelo", { y: .5, b: .1 }).cx(2.5, 4.6, 2.5, "branco", { y: 1.3, b: .1 }); [-1, 1].forEach(x => [-1, 1].forEach(z => p.cx(.42, 4.9, .42, c, { x: x * 1.2, y: 1.2, z: z * 1.2, b: .08, ...LATA })));
      for (let i = 0; i < 3; i++) [0, 90, 180, 270].forEach(a => p.cx(.7, .9, .06, "#ffe9a8", { x: S(a * G) * 1.26, z: C(a * G) * 1.26, y: 1.7 + i * 1.3, ry: a, l: .9, b: .02 }));
      p.cx(4.3, .35, 2.8, "branco", { y: 5.8, b: .08 }).cx(4.6, 3.9, 2.4, c, { y: 5.9, b: .3, ...LATA }).cl(2.05, 2.05, .2, "ouro", { rx: 90, y: 7.85, z: 1.12, n: 44, ...OURO }).cl(1.85, 1.85, .06, "#fffaf0", { rx: 90, y: 7.85, z: 1.3, n: 44, l: .5 });
      for (let i = 0; i < 12; i++) p.cx(.1, i % 3 ? .22 : .42, .04, "grafite", { x: S(i * 30 * G) * 1.52, y: 7.85 + C(i * 30 * G) * 1.52 - (i % 3 ? .11 : .21), z: 1.4, rz: -i * 30, b: 0 });
      p.poe(new ConeGeometry(2.9, 1.7, 4), "petro", { y: 10.65, ry: 45, sz: .62 }).es(.28, "ouro", { y: 11.6, ...OURO }).placa("1º DE JANEIRO", 3.7, .7, "sol", { y: 5.05, z: 1.65, cor: "grafite" });
      V.em(p, { x: 0, y: .5, z: 3 }, () => { p.cl(1.9, 2.05, .5, "sol", { r: .3 }).cl(1.75, 1.75, .06, "branco", { y: .5 }); V.carro(p, "coral", { s: 1.05, y: .56, ry: -28, t: "2027" }); p.cx(.24, .06, 1.6, "ouro", { y: 1.79, ry: -28, b: .02, ...OURO }).to(.24, .08, "ouro", { x: -.2, y: 1.98, rz: 20, ...OURO }).to(.24, .08, "ouro", { x: .24, y: 1.98, rz: -20, ...OURO }); });
      const m = p.parte(0, 7.85, 1.44), h = p.parte(0, 7.85, 1.42); m.cx(.12, 1.45, .05, c, { b: .02, l: .5 }).cl(.16, .16, .08, "grafite", { rx: 90 }); h.cx(.17, 1, .05, "grafite", { b: .02 });
      const f = [[-3.6, 9.6, -1, "coral", 1.4], [3.7, 10.4, -1.4, "sol", 1.7], [-2.4, 12.6, -2, "ceu", 1.6], [2.2, 13, -1.6, "rosa", 1.3]].map(([x, y, z, k, r]) => foguinho(p, x, y, z, k, r));
      return t => { const k = (t * .12) % 1; m.g.rotation.z = -(k < .75 ? k / .75 - 1 : 0) * 1.2 * PI; h.g.rotation.z = -(k < .75 ? (k / .75 - 1) * .1 * PI : 0); f.forEach((q, i) => { const u = (t * .55 + i * .27) % 1; q.g.scale.setScalar(u < .75 ? .15 + 1.05 * (1 - (1 - u / .75) ** 3) : Math.max(.01, 1.2 * (1 - (u - .75) * 4))); }); };
    },
    /* Onde é devido: o mapa da Bahia de pé e o alfinete em Salvador */
    onde(p, c) {
      p.cl(4.9, 5.2, .5, "turq", { r: .08 }).cl(3.6, 3.9, .3, "areia", { y: .5, r: .9 });
      const s = .84, f = ([x, y]) => [(x + 41.7) * s, (y + 18.3) * s + .7]; p.ex(BA.map(f), .9, "branco", { b: .1, r: .3 }).ex(BA.map(f).map(([x, y]) => [x * .955 - .02, (y - 4.6) * .955 + 4.6]), 1.12, c, { b: .06, ...LATA });
      p.tb([[-2.2, 2.2, .64], [-1.6, 4.4, .66], [-.4, 6.2, .66], [1.2, 7.6, .66]], .09, "ceu", { seg: 24, l: .4 });
      [["FEIRA", 1.6, 5.9], ["ILHÉUS", 1.5, 3.95], ["BARREIRAS", -2.4, 5.8], ["JUAZEIRO", .4, 7.55]].forEach(([t, x, y]) => p.es(.15, "sol", { x, y, z: .64, l: 1.2 }).tx(t, 1.7, .36, { x: x + (x > 1 ? -.9 : .2), y: y - .36, z: .67 }));
      const q = p.parte(2.7, 5.3, .75); q.tr([[0, 0], [.18, .5], [.62, 1.3], [.95, 2.0], [.98, 2.5], [.74, 3], [.34, 3.26], [0, 3.32]].reverse(), "verm", { n: 36, ...LATA }).cl(.46, .46, .1, "branco", { rx: 90, y: 2.3, z: .88 }).tx("BA", .7, .42, { y: 2.3, z: 1.0, cor: "verm" });
      V.taxi(p, "branco", { s: .8, x: -2.7, y: .8, z: 2.2, ry: -20 }); V.jet(p, "coral", { s: .8, x: 3.2, y: .5, z: 2.6, ry: -34 });
      return t => { const k = ab(S(t * 1.6)); q.g.position.y = 5.15 + k * .8; q.g.rotation.y = S(t * .8) * .3; };
    },
    /* Imunes: a redoma da Constituição desviando os raios */
    imune(p, c) {
      p.cl(5, 5.2, .5, "branco").to(4.6, .16, "ouro", { rx: 90, y: .55, ...OURO }).cl(4.5, 4.5, .08, "folha", { y: .5, r: .9 });
      V.em(p, { x: -1.9, y: .58, z: -1.2 }, () => { p.cx(1.7, 2.2, 1.6, "creme").ex([[-1.05, 0], [1.05, 0], [0, 1.2]], 1.8, "coral", { y: 2.2, b: .03 }).cx(.8, 3.4, .8, "branco", { x: 1.1, z: .3 }).poe(new ConeGeometry(.66, 1.1, 4), "coral", { x: 1.1, y: 3.95, z: .3, ry: 45 }).cx(.08, .6, .08, "ouro", { x: 1.1, y: 4.4, z: .3, b: 0, ...OURO }).cx(.34, .08, .08, "ouro", { x: 1.1, y: 4.7, z: .3, b: 0, ...OURO }).cx(.5, .9, .05, "madeira", { x: -.2, z: .8 }).cl(.24, .24, .06, "sol", { rx: 90, x: 1.1, y: 2.7, z: .7, l: 1.6 }); });
      V.em(p, { x: 1.7, y: .58, z: -1.5 }, () => { p.cx(3, .3, 1.8, "gelo").cx(2.7, 1.7, 1.4, "branco", { y: .3 }); for (let i = 0; i < 5; i++) p.cl(.13, .15, 1.7, "branco", { x: -1.1 + i * .55, y: .3, z: .84, n: 14 }); p.cx(3.1, .24, 1.9, "gelo", { y: 2 }).ex([[-1.55, 0], [1.55, 0], [0, .75]], 1.7, "branco", { y: 2.24, b: .03 }).cl(.04, .04, 1.6, "ouro", { y: 2.9, n: 8, ...OURO }); banda(p, .8, .5, { x: .44, y: 3.9 }); });
      V.ambulancia(p, "branco", { s: .72, x: -1.4, y: .58, z: 1.9, ry: -18 }); V.onibus(p, "sol", { s: .56, x: 1.7, y: .58, z: 1.6, ry: -14, t: "ESCOLA" });
      p.poe(new SphereGeometry(4.6, 48, 20, 0, 2 * PI, 0, PI / 2), "ceu", { v: 1, y: .55, sy: 1.18 }); for (let i = 0; i < 6; i++) p.to(4.62, .045, "gelo", { arco: 180, y: .55, ry: i * 30, sy: 1.18, ...ACO });
      const e = p.parte(0, 6.1, 2.6), s = new Shape(); s.moveTo(0, 2.1); s.bezierCurveTo(.7, 1.9, 1.3, 1.7, 1.75, 1.7); s.bezierCurveTo(1.8, .1, 1.2, -1.3, 0, -2.1); s.bezierCurveTo(-1.2, -1.3, -1.8, .1, -1.75, 1.7); s.bezierCurveTo(-1.3, 1.7, -.7, 1.9, 0, 2.1);
      e.ex(s, .34, "ouro", { b: .12, cs: 14, ...OURO }).ex(s, .4, c, { b: .08, cs: 14, sx: .87, sy: .87, ...LATA }).tx("CF", 1.7, 1, { y: .45, z: .31 }).tx("art. 150, VI", 1.8, .34, { y: -.45, z: .31 });
      const r = [[-4.6, 9.4, 2.6, -40], [4.8, 9.8, 2.2, 38], [0, 11.4, .4, 0]].map(([x, y, z, a]) => { const q = p.parte(x, y, z); q.ex([[.1, 1.6], [-.55, .1], [-.05, .1], [-.3, -1.4], [.6, .4], [.08, .4], [.45, 1.6]], .16, "sol", { rz: a, b: .04, l: 2.6 }); return [q, x, y, z]; });
      return t => { e.g.rotation.y = S(t * .7) * .22; r.forEach(([q, x, y, z], i) => { const k = (t * .55 + i * .33) % 1, u = k < .45 ? 1 - k / .45 * .55 : .45 + (k - .45) * 1.1; q.g.position.set(x * u * (k > .45 ? 1.25 : 1), 5 + (y - 5) * u, z * u); q.g.scale.setScalar(k > .93 ? .01 : .8); }); };
    },
    /* Isenções de pessoas: o portal do passe livre com tapete vermelho */
    isep(p, c) {
      p.cl(4.9, 5.2, .5, "branco"); [-1, 1].forEach(s => { p.cx(1.7, 6, 2, "branco", { x: s * 3.1, y: .5, b: .16 }).cx(1.74, .5, 2.04, c, { x: s * 3.1, y: 1.1, b: .06 }).cx(1.74, .22, 2.04, "sol", { x: s * 3.1, y: 1.75, b: .04 }).cx(2.1, .4, 2.4, "gelo", { x: s * 3.1, y: 6.4, b: .08 }); for (let i = 0; i < 2; i++) p.cx(.75, 1.2, .08, "ceu", { x: s * 3.1, y: 2.5 + i * 1.8, z: 1, l: .5, b: .06 }); });
      p.cx(8.6, 1.9, 2.2, c, { y: 6.8, b: .24, ...LATA }).cx(8.8, .24, 2.4, "sol", { y: 8.6, b: .06 }).tx("PASSE LIVRE", 7, 1.1, { y: 7.75, z: 1.12 }); for (let i = 0; i < 15; i++) p.es(.13, "sol", { x: -4.05 + i * .58, y: 6.98, z: 1.12, l: 2.6, n: 8 });
      p.cx(3.3, .06, 7.6, "verm", { y: .5, z: .7, b: 0, r: .95 }).cx(3.5, .04, 7.7, "ouro", { y: .5, z: .7, b: 0, ...OURO }); [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) { const z = 1.6 + i * .95; p.cl(.06, .08, 1.05, "ouro", { x: s * 1.85, y: .5, z, ...OURO }).es(.13, "ouro", { x: s * 1.85, y: 1.62, z, ...OURO }); if (i < 3) p.tb([[s * 1.85, 1.45, z], [s * 1.85, 1.15, z + .48], [s * 1.85, 1.45, z + .95]], .06, "vinho", { seg: 8, r: .9 }); } });
      V.taxi(p, "branco", { s: .92, y: .57, z: 2.4, x: 0, ry: -84 });
      [["embaixada", "azul", -2.6], ["pcd", "folha", 0], ["táxi", "rosa", 2.6]].forEach(([t, k, x]) => p.placa(t, 1.9, .55, k, { x, y: 9.3, z: .3 }).cl(.05, .05, .7, "cinza", { x, y: 8.75, z: .3, n: 8, ...ACO }));
      const a = [-1, 1].map(s => { const q = p.parte(s * 2.05, 2.3, 1.2); for (let i = 0; i < 5; i++) q.cx(.4, .2, .12, i % 2 ? "branco" : "folha", { x: -s * (.2 + i * .38), y: -.1, b: .02 }); q.cl(.2, .2, .24, "grafite", { rx: 90, z: -.12 }); return [q, s]; });
      return t => a.forEach(([q, s]) => { q.g.rotation.z = -s * (1.12 + S(t * 1.2) * .18); });
    },
    /* Isenções de veículos: o carrossel dos que não pagam */
    isev(p, c) {
      p.cl(4.9, 5.2, .5, "branco").cl(4.5, 4.7, .3, c, { y: .5, ...LATA }); for (let i = 0; i < 24; i++) p.es(.13, "sol", { x: C(i * 15 * G) * 4.72, z: S(i * 15 * G) * 4.72, y: .66, l: 2.4, n: 8 });
      const q = p.parte(0, .8, 0); q.cl(4.3, 4.3, .12, "creme", { n: 40 }).cl(.95, 1.1, 5.6, "branco", { y: .1 }); for (let i = 0; i < 8; i++) q.cx(.5, 4.6, .06, i % 2 ? c : "sol", { x: S(i * 45 * G) * 1.0, z: C(i * 45 * G) * 1.0, y: .5, ry: i * 45, b: .02 });
      for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; q.poe(new SphereGeometry(5, 4, 8, a, 2 * PI / 16, 0, 1.08), i % 2 ? c : "branco", { y: 3.6, sy: .78, r: .4 }); q.ex([[-.86, 0], [.86, 0], [.8, -.5], [0, -.85], [-.8, -.5]], .08, i % 2 ? "sol" : "coral", { x: S(a) * 4.42, y: 5.55, z: C(a) * 4.42, ry: a / G, b: .03 }); q.es(.1, "sol", { x: S(a) * 4.5, y: 5.6, z: C(a) * 4.5, l: 3, n: 8 }); }
      q.es(.36, "ouro", { y: 7.7, ...OURO }).poe(new ConeGeometry(.2, .9, 16), "ouro", { y: 8.3, ...OURO });
      const L = [["scooter", "turq", 1.25], ["ambulancia", "branco", .62], ["escavadeira", "sol", .58], ["antigo", "rosa", .82], ["barquinho", "coral", .9], ["eletrico", "ceu", .78]].map(([v, k, s], i) => { const a = i * 60 * G, b = q.parte(S(a) * 3, 0, C(a) * 3); V.em(b, { ry: i * 60 }, () => { V[v](b, k, { s, y: 1 }); b.cl(.06, .06, 5.2, "ouro", { y: .1, z: -.05, x: 0, ...OURO }); }); return b; });
      return t => { q.g.rotation.y = -t * .3; L.forEach((b, i) => { b.g.position.y = .15 + S(t * 1.5 + i * 2.1) * .38; }); };
    },
    /* Reconhecimento: o carimbo gigante */
    recon(p, c) {
      p.cl(4.9, 5.2, .5, "branco").cx(8, .3, 5.4, "madeira", { y: .5, b: .08, r: .7 }).cx(7, .1, 4.6, "#fdf6e3", { y: .8, z: .1, b: .02, r: .9 }).tx("REQUERIMENTO", 4.4, .5, { y: .91, z: -1.75, rx: -90, cor: "grafite" }); for (let i = 0; i < 4; i++) p.cx(5.6, .01, .12, "#c9bda2", { y: .9, z: -1.2 + i * .34, b: 0 });
      p.cx(4.7, .012, 1.6, "#ffd2cb", { y: .9, z: 1.2, b: 0 }).tx("ISENTO", 4.4, 1.35, { y: .92, z: 1.2, rx: -90, cor: "verm" });
      const q = p.parte(0, 2.4, .7); q.cx(5.2, 1, 2.5, "cafe", { b: .16, r: .6 }).cx(5, .24, 2.3, "verm", { y: -.18, b: .04 }).cx(4.3, .5, 1.9, c, { y: 1, b: .12, ...LATA }).tr([[1.05, 0], [.6, .5], [.5, 1.3], [.66, 2.1], [1.12, 2.7], [1.25, 3.4], [1, 4], [.5, 4.3], [0, 4.36]].reverse(), "madeira", { y: 1.45, n: 40, r: .35 }).to(.56, .1, "ouro", { rx: 90, y: 2.75, ...OURO }).tx("ISENTO", 3.8, .8, { y: .5, z: 1.27 });
      V.hatch(p, "sol", { s: .82, x: -3.4, y: .92, z: 2.3, ry: -22 }); V.em(p, { x: 3.5, y: .9, z: 2.1 }, () => p.cl(.9, 1, .5, "grafite").cl(.8, .8, .06, "verm", { y: .5, r: .95 }).cl(.94, .94, .12, "cinza", { x: .9, y: .7, rz: -62, ...ACO }));
      return t => { const k = (t * .32) % 1; q.g.position.y = 1.15 + (k < .16 ? (1 - k / .16) * 2 : k < .3 ? 0 : 1 - Math.cos((k - .3) / .7 * PI)) * 1.05; q.g.rotation.z = k > .3 ? S((k - .3) / .7 * PI) * .1 : 0; };
    },
    /* Alíquotas: o posto com o totem de preços */
    aliq(p, c) {
      p.cl(4.9, 5.2, .5, "#59666b", { r: .9 }).to(4.8, .12, c, { rx: 90, y: .52, l: .8 }); [[-3.4, -.6], [.9, -.6]].forEach(([x, z]) => p.cl(.22, .26, 4.2, "branco", { x, z, y: .5 })); p.cx(6.6, .75, 4.6, "branco", { x: -1.2, y: 4.7, z: -.2, b: .16 }).cx(6.7, .34, 4.7, c, { x: -1.2, y: 4.9, z: -.2, b: .1, l: .3 }).cx(6, .05, 4, "#fffbe8", { x: -1.2, y: 4.67, z: -.2, b: 0, l: 1.6 }).tx("POSTO 6.348", 4.4, .42, { x: -1.2, y: 5.08, z: 2.17, cor: "grafite" });
      [[-2.3, "#1c2429", "DIESEL"], [-.2, "sol", "FLEX"]].forEach(([x, k, t]) => { p.cx(1.7, .2, 1.1, "gelo", { x, y: .5, z: -.3 }).cx(1.1, 1.9, .7, k, { x, y: .7, z: -.3, b: .1, ...LATA }).cx(1.16, .24, .76, "branco", { x, y: 2.55, z: -.3 }).cx(.86, .5, .05, "#0b2f2a", { x, y: 1.85, z: .06, b: .02 }).tx(t, .8, .24, { x, y: 2.1, z: .1, cor: "sol" }).tb([[x + .55, 2.3, -.2], [x + .85, 1.7, .1], [x + .7, 1.1, .2], [x + .56, 1.5, .05]], .05, "preto", { seg: 14 }); });
      V.pickup(p, "vinho", { s: .82, x: -2.7, y: .5, z: 1.9, ry: -14 }); V.hatch(p, "folha", { s: .84, x: .1, y: .5, z: 2.4, ry: -20 });
      V.em(p, { x: 3.5, y: .5, z: .3, ry: -8 }, () => { p.cx(2.7, 8.6, .8, "grafite", { b: .16 }).cx(2.5, 1.2, .86, c, { y: 7.2, b: .1 }).tx("IPVA", 2.1, .8, { y: 7.8, z: .46, cor: "grafite" }); [["diesel", "3%", "verm"], ["gasolina, flex", "2,5%", "sol"], ["elétrico caro", "2,5%", "folha"], ["água e ar", "1,5%", "ceu"], ["trabalho", "1%", "branco"]].forEach(([a, b, k], i) => { const y = 5.95 - i * 1.3; p.cx(2.4, 1.15, .85, "#101c21", { y: y - .15, b: .06 }).tx(a, 2.1, .3, { y: y + .78, z: .45, cor: "gelo" }).tx(b, 2, .62, { y: y + .32, z: .45, cor: k }); }); });
      const m = p.parte(-1.2, 6.6, -.2); num(m, "%", "coral", { h: 2.1, l: .3, e: .13 }); return t => { m.g.rotation.y = S(t * .9) * .6; m.g.position.y = 6.6 + S(t * 1.6) * .12; };
    },
    /* Locadoras: a torre de vidro com os 20 carros */
    loca(p, c) {
      p.cl(4.9, 5.2, .5, "branco").cl(3.2, 3.5, .5, "grafite", { y: .5 }).cl(2.9, 2.9, .12, c, { y: 1, l: .8 });
      const K = ["coral", "azul", "sol", "folha", "branco", "rosa", "turq", "vinho", "lilas", "laranja"], q = p.parte(0, 1.1, 0); q.cl(.42, .42, 8.3, "cinza", { ...ACO });
      for (let f = 0; f < 5; f++) { const y = f * 1.62; q.cl(2.5, 2.5, .12, "gelo", { y, ...ACO }).to(2.5, .05, c, { rx: 90, y: y + .1, l: 1 }); for (let i = 0; i < 4; i++) { const a = i * 90 + f * 24; V.em(q, { ry: a }, () => mini(q, K[(f * 4 + i) % 10], { s: 1.35, z: 1.45, y: y + .12, ry: -18 })); } }
      for (let f = 0; f < 5; f++) p.cl(2.8, 2.8, .5, "ceu", { y: 1.2 + f * 1.62, v: 1, aberto: true, n: 44 }); for (let i = 0; i < 8; i++) p.cx(.1, 8.3, .1, "branco", { x: C(i * 45 * G + .39) * 2.86, z: S(i * 45 * G + .39) * 2.86, y: 1.1, b: .02 }); p.cl(3.1, 3.1, .5, "branco", { y: 9.3 }).cl(2.6, 2.9, .4, c, { y: 9.8, ...LATA });
      const n = p.parte(0, 10.35, 0); num(n, "1%", c, { h: 1.7, l: .4 }); V.suv(p, "branco", { s: .85, x: -3.3, y: .5, z: 2.6, ry: -24 }); p.cx(.7, 1.1, .4, "grafite", { x: 3.3, y: .5, z: 2.7, b: .08 }).cx(.5, .4, .05, "ceu", { x: 3.3, y: 1.1, z: 2.9, l: 1, b: .02 }).placa("+20 na frota", 2.3, .55, "coral", { x: 3, y: 1.9, z: 2.6 });
      return t => { q.g.rotation.y = t * .28; n.g.rotation.y = S(t * .8) * .5; };
    },
    /* Base de cálculo: a balança que pesa o valor */
    base(p, c) {
      p.cl(4.9, 5.2, .5, "branco").cx(7, .5, 4.4, "grafite", { y: .5, b: .1 }).cx(6.6, .22, 4, "gelo", { y: 1, b: .06, ...ACO }); for (let i = 0; i < 9; i++) p.cx(.36, .02, 4, "sol", { x: -2.9 + i * .72, y: 1.22, b: 0 });
      const q = p.parte(-.2, 1.24, .7); V.suv(q, c, { s: 1.75, ry: -16, t: "TABELA" }); p.cx(.7, 5.4, .6, "branco", { y: 1, z: -2.1, b: .12 }).cl(2.35, 2.35, .7, c, { rx: 90, y: 7.6, z: -2.4, n: 48, ...LATA }).cl(2.1, 2.1, .05, "#fffaf0", { rx: 90, y: 7.6, z: -1.7, n: 48, l: .35 });
      for (let i = 0; i <= 20; i++) { const a = (210 - i * 12) * G; p.cx(.07, i % 5 ? .22 : .42, .04, i > 15 ? "verm" : "grafite", { x: C(a) * 1.78, y: 7.6 + S(a) * 1.78 - (i % 5 ? .11 : .21), z: -1.62, rz: a / G - 90, b: 0 }); } p.tx("R$", 1.3, .8, { y: 6.75, z: -1.62, cor: "grafite" }).tx("valor venal", 1.7, .3, { y: 6.2, z: -1.62, cor: c });
      const m = p.parte(0, 7.6, -1.56); m.cx(.12, 1.6, .05, "verm", { b: .02, l: .5 }).cl(.2, .2, .1, "grafite", { rx: 90 }); [[-3, 2.6, 4], [3.2, 2.7, 7], [3.6, 1.8, 3]].forEach(([x, z, n]) => Pecas._.pilha(p, x, z, n, .42, .5));
      return t => { const w = S(t * 2.2) * Math.exp(-((t % 6) * .7)); m.g.rotation.z = -.7 + w * .7; q.g.position.y = 1.24 + w * .06; };
    },
    /* Meses: a roda-gigante de doze cabines */
    meses(p, c) {
      p.cl(4.9, 5.2, .5, "branco"); [-1, 1].forEach(s => { p.tb([[-2.7, .5, s * 1.5], [0, 6.3, s * 1.1]], .2, "branco", { seg: 2 }).tb([[2.7, .5, s * 1.5], [0, 6.3, s * 1.1]], .2, "branco", { seg: 2 }).cx(3, .16, .2, c, { y: 3, z: s * 1.32 }); }); p.cl(.4, .4, 3, "ouro", { rx: 90, y: 6.3, z: -1.5, ...OURO });
      const q = p.parte(0, 6.3, 0); [-.7, .7].forEach(z => { q.to(4.5, .12, c, { z, ...LATA }).to(3.1, .06, "gelo", { z, ...ACO }); for (let i = 0; i < 12; i++) q.cx(.09, 4.4, .09, "gelo", { rz: i * 30, z, b: 0, ...ACO }).es(.12, "sol", { x: S((i * 30 + 15) * G) * 4.5, y: C((i * 30 + 15) * G) * 4.5, z, l: 3, n: 8 }); });
      const M = "JAN FEV MAR ABR MAI JUN JUL AGO SET OUT NOV DEZ".split(" "), K = ["coral", "sol", "azul", "rosa", "turq", "laranja"], cab = M.map((m, i) => { const a = i * 30 * G, b = q.parte(S(a) * 4.5, C(a) * 4.5, 0); b.cl(.07, .07, 1.5, "cinza", { rx: 90, z: -.75, ...ACO }).cx(1.15, .62, 1, K[i % 6], { y: -1.25, b: .12, ...LATA }).cx(1.05, .4, .9, "ceu", { y: -.68, v: 1, b: .04 }).cx(1.2, .16, 1.05, "branco", { y: -.3, b: .06 }).tx(m, .9, .36, { y: -.94, z: .515 }).tx(m, .9, .36, { y: -.94, z: -.515, ry: 180 }); [[-.5, .42], [.5, .42], [-.5, -.42], [.5, -.42]].forEach(([x, z]) => b.cx(.05, .5, .05, "branco", { x, y: -.75, z, b: 0 })); return b; });
      V.hatch(p, "coral", { s: .85, x: -2.9, y: .5, z: 2.9, ry: -20 }); p.placa("fração vira mês inteiro", 3.6, .55, "grafite", { x: 1.2, y: .55, z: 3.6 });
      return t => { q.g.rotation.z = -t * .16; cab.forEach((b, i) => { b.g.rotation.z = t * .16 + S(t * 1.2 + i) * .05; }); };
    },
    /* Quem paga: o chaveiro do dono e a corrente dos solidários */
    quem(p, c) {
      p.cl(4.9, 5.2, .5, "branco").cl(3.8, 4.1, .4, c, { y: .5, ...LATA }).cl(3.5, 3.5, .06, "creme", { y: .9 }); [-1, 1].forEach(s => p.cx(.5, 9.4, .5, "branco", { x: s * 3.4, y: .8, z: -1.2, b: .1 }).cx(.56, .3, .56, c, { x: s * 3.4, y: 1.4, z: -1.2 }).cx(.56, .3, .56, c, { x: s * 3.4, y: 8.9, z: -1.2 })); p.cx(7.8, .5, .7, "branco", { y: 10, z: -1.2, b: .1 }).cl(.12, .12, 1.1, "cinza", { y: 9, z: -1.2, ...ACO });
      const q = p.parte(0, 9, -1.2); q.to(1.0, .16, "ouro", { y: -.8, ...OURO }).to(.34, .1, "ouro", { y: -2, ...OURO }).cx(2.3, 3.6, .8, "#1c2429", { y: -5.9, b: .3, ...LATA }).to(.42, .12, "#1c2429", { y: -2.35 }); [["folha", -3.35], ["verm", -4.35]].forEach(([k, y]) => q.cx(1.5, .7, .1, k, { y, z: .4, b: .12, l: .3 })); q.cl(.42, .42, .1, "gelo", { rx: 90, y: -5.1, z: .4, ...ACO }).tx("DONO", 1.2, .36, { y: -3, z: .47 }).tx("PAGA", 1.2, .36, { y: -4, z: .47 }).cx(.6, 2.2, .24, "gelo", { y: -7.4, b: .06, ...ACO });
      const N = ["antigo dono", "possuidor", "órgão", "locadora", "vendedor"]; for (let i = 0; i < 5; i++) { const a = (-64 + i * 32) * G, x = S(a) * 3.3, z = C(a) * 3.3 - .2; Pecas._.pessoa(p, ["azul", "coral", "verde", "rosa", "sol"][i], { x, y: .95, z }, 1.15); if (i < 4) { const b = (-64 + (i + 1) * 32) * G; Pecas._.corrente(p, [x, 1.5, z + .35], [S(b) * 3.3, 1.5, C(b) * 3.3 + .15], 6, .1); } }
      return t => { q.g.rotation.y = S(t * .7) * .5; q.g.rotation.z = S(t * 1.1) * .05; };
    },
    /* Lançamento: a plataforma de foguete com o carro na ponta, todo 1º de janeiro */
    lanc(p, c) {
      p.cl(4.9, 5.2, .5, "branco").cl(3, 3.2, .3, "grafite", { y: .5 }).to(3.1, .13, "sol", { y: .82, rx: 90, l: 1.6 }); const x = -3.1; p.cx(.9, 9.4, .9, c, { x, y: .5, b: .1, ...LATA }); for (let i = 0; i < 6; i++) p.cx(1.06, .2, 1.06, "branco", { x, y: 1.4 + i * 1.5, b: .04 }).cx(.6, .9, .94, "#dfe9ff", { x, y: 1.75 + i * 1.5, b: .04 }); [3.6, 6.4].forEach(y => p.cx(2.1, .24, .44, "cinza", { x: x + 1.3, y, ...ACO }));
      const f = p.parte(.4, .9, 0); f.tr([[.35, 7.9], [.9, 6.6], [1.2, 4.9], [1.24, 2.4], [1, .8], [.74, .5]], "branco", { r: .22 }).cl(1.255, 1.255, .6, c, { y: 3.1 }).cl(1.22, 1.25, .16, "coral", { y: 4.1 }).tx("01/01", 1.4, .52, { y: 3.4, z: 1.262 }).es(.46, "petro", { y: 5.5, z: .8, sz: .5, r: .1 }).to(.5, .09, "ouro", { y: 5.5, z: .92, ...OURO }).cl(.6, .82, .5, "grafite", { y: .1 }); [0, 120, 240].forEach(a => f.ex([[0, 0], [1.2, -.5], [1.2, .7], [0, 2.4]], .16, "coral", { x: C((a + 30) * G) * 1, z: -S((a + 30) * G) * 1, y: .5, ry: a + 30 }));
      V.em(f, { y: 7.95 }, () => { f.cl(.6, .36, .16, "grafite", { y: -.1 }); V.esportivo(f, "sol", { s: .95, y: .06, ry: -24, t: "2027" }); });
      const g = p.parte(.4, 1.0, 0); g.poe(new ConeGeometry(.62, 2, 18), "laranja", { y: -.8, rx: 180, l: 4 }).poe(new ConeGeometry(.34, 1.3, 14), "sol", { y: -.45, rx: 180, l: 6 }); const nv = p.parte(.4, .7, 0); for (let i = 0; i < 9; i++) nv.poe(new IcosahedronGeometry(.6 + (i % 3) * .2, 1), "branco", { x: C(i * .7) * 1.9, z: S(i * .7) * 1.9, y: .1, r: .95, l: .2 });
      V.em(p, { x: 3.6, y: .5, z: 1.4, ry: -14 }, () => p.cl(.1, .12, 2.4, "cinza", { ...ACO }).cx(2.5, 1.7, .3, "grafite", { y: 2.3, b: .1 }).cx(2.3, 1.5, .32, "#0d1b22", { y: 2.4, b: .06 }).tx("LANÇAMENTO", 2, .3, { y: 3.55, z: .17, cor: "ceu" })); const n = ["3", "2", "1"].map((t, i) => { const q = p.parte(3.65, 2.5, 1.62); num(q, t, "coral", { h: .8, l: 1.6 }); return q; });
      return t => { const k = (t * .16) % 1, sobe = k > .6 && k < .97 ? (k - .6) ** 2 * 34 : 0; f.g.position.set(.4 + (k > .5 && k < .6 ? S(t * 50) * .03 : 0), .9 + sobe, 0); f.g.scale.setScalar(k > .97 ? (k - .97) / .03 : 1); g.g.position.y = 1.2 + sobe; g.g.scale.setScalar(k > .5 && k < .97 ? .9 + S(t * 34) * .2 : .01); nv.g.scale.setScalar(k > .5 ? Math.min(1, (k - .5) * 5) * (k > .85 ? Math.max(.01, 1 - (k - .85) * 6.6) : 1) + .01 : .01); n.forEach((q, i) => { q.g.visible = k < .54 && Math.min(2, (k / .18) | 0) === i; }); };
    },
    /* Pagamento: a praça de pedágio do IPVA */
    paga(p, c) {
      p.cl(4.9, 5.2, .5, "#59666b", { r: .9 }).to(4.8, .12, c, { rx: 90, y: .52, l: .8 }).cx(9.4, .8, 3.4, "branco", { y: 5.6, z: -.6, b: .18 }).cx(9.5, .34, 3.5, c, { y: 5.8, z: -.6, b: .1, l: .3 }).cx(8.8, .05, 3, "#fffbe8", { y: 5.57, z: -.6, b: 0, l: 1.6 }); [-3.9, -1.3, 1.3, 3.9].forEach((x, i) => { p.cx(.8, .34, 5, "gelo", { x, y: .5, z: -.3, b: .1 }).cx(.24, 4.8, .3, "branco", { x, y: .8, z: -1.7 }); if (i < 3) p.cx(.84, 1.3, 1.2, "branco", { x, y: .84, z: -.4, b: .08 }).cx(.86, .8, 1, "ceu", { x, y: 2.1, z: -.4, b: .05, l: .4 }).cx(1, .2, 1.4, c, { x, y: 2.9, z: -.4, b: .05 }); });
      [["COTA ÚNICA", "folha", -2.6], ["PARCELADO", "azul", 0], ["ZERO KM", "coral", 2.6]].forEach(([t, k, x]) => p.cx(2.3, .8, .16, "grafite", { x, y: 6.55, z: 1.15, b: .06 }).placa(t, 2.1, .62, k, { x, y: 6.64, z: 1.2 }).ex([[-.24, .2], [0, -.12], [.24, .2]], .06, k, { x, y: 5.4, z: 1.15, b: .02, l: 1.6 }));
      p.cx(5.2, 1.4, .4, c, { y: 7.7, z: -.6, b: .14, ...LATA }).tx("PEDÁGIO DO IPVA", 4.7, .8, { y: 8.4, z: -.39, cor: "grafite" }); [-1.8, 1.8].forEach(x => p.cl(.1, .1, 1.4, "cinza", { x, y: 6.4, z: -.6, ...ACO }));
      const m = p.parte(0, 9.9, -.6); moeda(m, { r: 1 }, "R$"); const q = [-3.45, -.85, 1.75].map((x, i) => { const b = p.parte(x, 1.75, .9); for (let j = 0; j < 5; j++) b.cx(.38, .16, .1, j % 2 ? "branco" : "verm", { x: .2 + j * .36, y: -.08, b: .02 }); b.cl(.17, .17, .22, "grafite", { rx: 90, z: -.11 }); p.cx(.3, 1.2, .3, "sol", { x, y: .8, z: .9, b: .05 }); return b; });
      const v = [["hatch", "folha", -2.6], ["carro", "azul", 0], ["suv", "coral", 2.6]].map(([n, k, x], i) => { const a = p.parte(x, .52, 2); V[n](a, k, { s: .8, ry: 90 }); return a; });
      return t => { m.g.rotation.y = t; q.forEach((b, i) => { const k = (t * .16 + i * .34) % 1, ab1 = k > .4 && k < .86 ? Math.min(1, (k - .4) * 9, (.86 - k) * 9) : 0; b.g.rotation.z = ab1 * 1.35; const z = k < .3 ? 3.7 - k / .3 * 1.3 : k < .46 ? 2.4 : 2.4 - (k - .46) * 11; v[i].g.position.z = z; v[i].g.scale.setScalar(Math.max(.01, Math.min(1, k * 12, (.96 - k) * 9))); }); };
    },
    /* Multa: o guindaste que não deixa sair do lugar */
    multa(p, c) {
      p.cl(4.9, 5.2, .5, "#59666b", { r: .9 }).to(4.8, .12, c, { rx: 90, y: .52, l: .8 }).cx(2.4, .5, 2.4, "sol", { x: -2.7, y: .5, z: -1.2, b: .08 }); for (let i = 0; i < 7; i++) { const y = 1 + i * 1.25; [[-.45, -.45], [.45, -.45], [-.45, .45], [.45, .45]].forEach(([x, z]) => p.cx(.15, 1.3, .15, "sol", { x: -2.7 + x, y, z: -1.2 + z, b: .02 })); [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]].forEach(([a, b, d, e]) => p.tb([[-2.7 + a * .45, i % 2 ? y : y + 1.25, -1.2 + b * .45], [-2.7 + d * .45, i % 2 ? y + 1.25 : y, -1.2 + e * .45]], .045, "sol", { seg: 1 })); }
      const q = p.parte(-2.7, 9.8, -1.2); V.em(q, { ry: -20 }, () => { q.cx(1.1, 1.1, 1.1, c, { b: .1, ...LATA }).cx(.9, .5, .06, "ceu", { y: .4, z: .56, l: .6, b: .02 }); for (let i = 0; i < 8; i++) q.cx(.95, .13, .13, "sol", { x: 1 + i * .9, y: .3, z: -.3, b: .02 }).cx(.95, .13, .13, "sol", { x: 1 + i * .9, y: .3, z: .3, b: .02 }).cx(.95, .13, .13, "sol", { x: 1 + i * .9, y: 1, b: .02 }).cx(.08, .95, .08, "sol", { x: 1 + i * .9, y: .3, rz: i % 2 ? 40 : -40, b: 0 }); q.cx(2.6, .14, .7, "sol", { x: -1.4, y: .3 }).cx(1, 1.1, .9, "grafite", { x: -2.2, y: -.6 }).tb([[0, 1.1, 0], [0, 2.2, 0]], .1, "sol", { seg: 2 }).tb([[0, 2.2, 0], [5.6, 1.1, 0]], .035, "grafite", { seg: 2 }).tb([[0, 2.2, 0], [-2.2, .4, 0]], .035, "grafite", { seg: 2 }); });
      const h = p.parte(2.1, 9.9, .6); h.cl(.035, .035, 3.9, "grafite", { y: -3.6 }).cx(.5, .4, .4, "verm", { y: -4 }).to(.26, .08, "gelo", { y: -4.3, arco: 280, rz: 140, ...ACO }); [[-1, .6], [1, .6], [-1, -.6], [1, -.6]].forEach(([x, z]) => h.tb([[0, -4.5, 0], [x, -5.6, z]], .035, "grafite", { seg: 2 })); V.esportivo(h, "azul", { s: 1.15, y: -6.7, t: "ATRAS0U" }); 
      num(p, "60%", c, { x: .9, y: .6, z: 2.6, h: 1.5, l: .25, e: .14 }); Pecas._.cone(p, -2.6, 2.6, 2.4, .5); Pecas._.cone(p, 3.9, 1.6, 2.4, .5);
      return t => { h.g.rotation.x = S(t * .9) * .05; h.g.rotation.z = S(t * .7) * .06; h.g.position.y = 9.9 + S(t * .5) * .3; };
    },
    /* Repartição: a moeda partida entre o Palácio e a Prefeitura */
    reparte(p, c) {
      p.cl(4.9, 5.2, .5, "branco").cx(.12, .04, 9.6, "ouro", { y: .5, b: 0, ...OURO });
      V.em(p, { x: -3, y: .5, z: -.6 }, () => { p.cx(3, .3, 2.6, "gelo").cx(2.6, 2.5, 2, "azul", { y: .3 }); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) p.cx(.36, .66, .05, "#ffe9a8", { x: -.9 + i * .6, y: .65 + j * 1.05, z: 1, l: .8, b: .02 }); p.cx(2.8, .2, 2.2, "branco", { y: 2.8 }).placa("ESTADO", 2, .55, "petro", { y: 3.1, z: .7 }).cl(.05, .05, 2, "ouro", { x: -1, y: 3, z: .3, n: 8, ...OURO }); banda(p, .9, .6, { x: -.5, y: 4.3, z: .3 }); });
      V.em(p, { x: 3, y: .5, z: -.6 }, () => { p.cx(3, .3, 2.6, "gelo").cx(2.6, 2, 2, "creme", { y: .3 }).ex([[-1.6, 0], [1.6, 0], [0, 1.1]], 2.2, "coral", { y: 2.3, b: .05 }).cx(.6, 1.1, .06, "madeira", { y: .3, z: 1 }); [-.8, .8].forEach(x => p.cx(.5, .7, .05, "#ffe9a8", { x, y: 1, z: 1, l: .8, b: .02 })); p.placa("MUNICÍPIO", 2.1, .5, "coral", { y: 1.95, z: 1.02 }).cl(.24, .24, .06, "branco", { rx: 90, y: 2.75, z: 1.15 }); });
      const l = [-1, 1].map(s => { const q = p.parte(0, 7.2, .3), m = new Shape(), R = 2.7; if (s < 0) { m.moveTo(0, R); m.absarc(0, 0, R, PI / 2, PI * 1.5, false); } else { m.moveTo(0, -R); m.absarc(0, 0, R, -PI / 2, PI / 2, false); } const y0 = s * R; for (let i = 1; i < 8; i++) m.lineTo(i % 2 ? .22 : -.22, y0 - y0 * i / 4); q.ex(m, .6, "ouro", { b: .09, cs: 24, ...OURO }).to(2.35, .09, "#ffe08a", { arco: 172, rz: s < 0 ? 94 : -86, z: .4, ...OURO }).tx("50%", 1.7, .95, { x: s * 1.25, y: .15, z: .42, cor: "cafe" }).tx("50%", 1.7, .95, { x: s * 1.25, y: .15, z: -.42, ry: 180, cor: "cafe" }); return q; });
      V.hatch(p, c, { s: .85, x: 0, y: .54, z: 2.9, ry: -22, t: "IPVA" }); const m = [0, 1, 2, 3].map(() => { const q = p.parte(0, 0, 0); moeda(q, { r: .34 }, "$"); return q; });
      return t => { const k = .22 + (S(t * .9) + 1) * .22; l.forEach((q, i) => { q.g.position.x = (i ? 1 : -1) * k; q.g.rotation.z = (i ? -1 : 1) * k * .22; }); m.forEach((q, i) => { const u = (t * .35 + i / 4) % 1, s = i % 2 ? 1 : -1; q.g.position.set(s * (.5 + u * 2.4), 5 + S(u * PI) * 1.2 - u * 1.4, 1.1); q.g.rotation.y = t * 3 + i; q.g.scale.setScalar(u > .92 ? .01 : 1); }); };
    }
  };
})();
