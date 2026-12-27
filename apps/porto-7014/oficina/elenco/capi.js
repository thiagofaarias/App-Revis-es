/* Capi: capivara, comandante do porto. Quepe, colete de piloto, lenço, cinto e tela de pulso. */
import { Boneco, Camada, MAT, ruido, passo, cor, misturaCor, smin, smax } from "../malha.js";
import { T, esqueleto, olhos, caixa, tubo, torno, contorno, ancora, aba, testa } from "./comum.js";
const PELO = "#a0622f", ESC = "#6e3d1f", CLARO = "#d3a068", FOC = "#8a5230", COURO = "#3a241a";
const m = {
  quadril: [0, .72, 0], barriga: [0, .92, .01], peito: [0, 1.15, 0], pescoco: [0, 1.36, .02], cabeca: [0, 1.5, .04], mandibula: [0, 1.6, .2], topo: [0, 1.985, -.03], focinho: [0, 1.74, .46],
  orelha: [.255, 1.93, -.1], olho: [.2, 1.825, .262], sobr: [.2, 1.95, .3], boca: [.175, 1.67, .4], ombro: [.12, 1.27, 0], braco: [.335, 1.255, 0], ante: [.5, 1.02, .015], mao: [.6, .8, .06], dedos: [.628, .7, .09], polegar: [.565, .745, .125],
  coxa: [.185, .64, .0], canela: [.215, .36, .045], pe: [.225, .1, -.01], ponta: [.232, .045, .16], rabo: [[0, .72, -.31]], raioOlho: .1
};
const torso = L => L.el("quadril", [0, .75, -.012], [.335, .27, .305], { cor: PELO, pelo: .05, k: .12 }).el("barriga", [0, .93, .035], [.365, .31, .345], { cor: PELO, pelo: .05, k: .16 }).el([["peito", .8], ["barriga", .2]], [0, 1.17, .0], [.31, .27, .262], { cor: PELO, pelo: .05, k: .16 });
const soTorso = torso(new Camada("t", {})), sem = /braco|ante|mao|dedos|polegar/;

export default function capi() {
  const b = new Boneco("capi", esqueleto(m));
  b.camada("pele", { h: .0145, mat: MAT.pelo, pelo: true, r: .82, alvo: 12500, erro: .004, gama: 24, beta: 17, forma: (d, x, y, z) => z > .19 && y > 1.55 && y < 1.76 ? smax(d, -fenda(d, x, y, z), .007) : d,
    pinta: i => {
      const { x, y, z, n } = i, cab = y > 1.44; let c = i.cor;
      if (cab) { const foc = passo(.3, .52, z) * passo(1.86, 1.7, y); c = misturaCor(c, cor(FOC), foc * .55); const boca = passo(linha(Math.abs(x)) + .03, linha(Math.abs(x)) - .01, y) * passo(.16, .38, z); c = misturaCor(c, cor(CLARO), boca * .8); const testa = passo(1.86, 1.98, y); c = misturaCor(c, cor(ESC), testa * .45); const olho = Math.hypot(Math.abs(x) - m.olho[0], (y - m.olho[1]) * 1.15, z - m.olho[2]); c = misturaCor(c, cor(CLARO), passo(.155, .115, olho) * .55); const ore = Math.hypot(Math.abs(x) - .262, y - 1.945, z + .06); if (n[2] > .1) { const t = passo(.066, .04, ore); c = misturaCor(c, cor("#c98a72"), t); i.pelo *= 1 - t * .9; } }
      else { const fr = passo(.1, .75, n[2]) * passo(.3, .06, Math.abs(x)); c = misturaCor(c, cor(CLARO), fr * .85); c = misturaCor(c, cor(ESC), passo(-.2, -.8, n[2]) * .4); }
      const ma = ruido(x * 7, y * 7, z * 7); i.cor = misturaCor(c, cor(ESC), passo(.55, .85, ma) * .3);
      const [f, sulco] = risco(x, y, z); if (z > .2) { i.cor = misturaCor(cor("#5a201f"), i.cor, passo(.009, .02, f)); i.pelo *= passo(.011, .045, f); if (f < .011) { i.mat = MAT.couro; i.r = .4; } i.cor = misturaCor(cor("#4a2318"), i.cor, passo(.002, .009, sulco)); i.pelo *= passo(.004, .03, sulco); }
      if (x > .44 && y > .84 && y < 1.0) i.pelo = 0; const nariz = Math.hypot(x / 1.3, y - 1.775, z - .53); i.pelo *= passo(.055, .1, nariz); i.pelo *= passo(0, .02, Math.abs(Math.hypot(Math.abs(x) - m.olho[0], y - m.olho[1], z - m.olho[2]) - .07)) * .5 + .5;
      if (i.pelo < .005) { i.pelo = 0; const pele = i.cor[0] < .06; if (pele) { i.mat = MAT.couro; i.r = .6; } }
    },
    pesa: (x, y, z, W) => { if (y > 1.45 && z > .16) { const ax = Math.abs(x), t = passo(.18, .3, z) * passo(.26, .15, ax), baixo = y < linha(ax) ? 1 : 0; const mand = W.mandibula || 0, resto = W.cabeca || 0, s = mand + resto; W.mandibula = s * (baixo * t + (1 - t) * mand / (s || 1)); W.cabeca = s - W.mandibula; if (!baixo) for (const [sg, L] of [[1, "E"], [-1, "D"]]) { const q = passo(.15, .03, Math.hypot(x - .175 * sg, (y - 1.68) * 1.1, (z - .39) * .8)); W["boca" + L] = W.cabeca * q; W.cabeca *= 1 - q; } } }
  }, L => {
    torso(L); L.el("rabo0", [0, .74, -.32], [.05, .05, .05], { cor: ESC, pelo: .03, k: .06 }).cp([["pescoco", .75], ["peito", .25]], [0, 1.28, 0], [0, 1.52, .03], .215, .2, { cor: PELO, pelo: .05, k: .14 });
    /* cabeça comprida e quadrada, de capivara */
    L.el("cabeca", [0, 1.79, .0], [.292, .25, .29], { cor: PELO, pelo: .042, k: .14 }).cx("cabeca", [0, 1.7, .33], [.175, .115, .225], .1, { rot: [4, 0, 0], cor: PELO, pelo: .026, k: .14 }).cp("cabeca", [0, 1.86, .1], [0, 1.795, .43], .13, .105, { cor: PELO, pelo: .026, k: .1 })
      .el("mandibula", [0, 1.565, .315], [.148, .068, .19], { cor: CLARO, pelo: .03, k: .035 }).par((s, l) => L.el("cabeca", [.165 * s, 1.665, .2], [.14, .135, .19], { cor: PELO, pelo: .05, k: .1 }).el("boca" + l, [.105 * s, 1.672, .485], [.078, .062, .07], { cor: CLARO, pelo: .02, k: .05 })
        .el("orelha" + l, [.262 * s, 1.945, -.09], [.074, .088, .042], { rot: [-8, 24 * s, -26 * s], cor: ESC, pelo: .02, k: .03 }).el("orelha" + l, [.27 * s, 1.95, -.045], [.045, .058, .03], { rot: [-8, 24 * s, -26 * s], menos: true, k: .02 }).el("cabeca", [m.olho[0] * s, m.olho[1], m.olho[2] + .012], [.106, .106, .108], { menos: true, k: .03 }));
    
    /* braços, mãos de quatro dedos, pernas e pés de três dedos */
    L.par((s, l) => { const X = ([x, y, z]) => [x * s, y, z];
      L.el([["ombro" + l, .5], ["peito", .5]], X([.25, 1.265, 0]), [.115, .115, .115], { cor: PELO, pelo: .05, k: .1 }).cp("braco" + l, X(m.braco), X(m.ante), .1, .083, { cor: PELO, pelo: .042, k: .07 }).cp("ante" + l, X(m.ante), X([.588, .825, .055]), .083, .07, { cor: ESC, pelo: .036, k: .05 })
        .el("mao" + l, X([.612, .765, .075]), [.05, .068, .062], { rot: [-14, 0, 14 * s], cor: COURO, k: .04 });
      [[-.034, 0, .06], [-.012, -.012, .063], [.014, -.012, .06], [.037, .002, .052]].forEach(([dz, dy, c]) => { L.cp([["mao" + l, .5], ["dedos" + l, .5]], X([.622, .715 + dy, .083 + dz]), X([.632, .69 + dy, .089 + dz * 1.12]), .0195, .0195, { cor: COURO, k: .012 }).cp("dedos" + l, X([.632, .69 + dy, .089 + dz * 1.12]), X([.634, .7 - c + dy, .098 + dz * 1.2]), .0195, .015, { cor: COURO, k: .008 }); });
      L.cp("polegar" + l, X([.592, .755, .118]), X([.575, .7, .146]), .022, .016, { cor: COURO, k: .014 });
      L.cp("coxa" + l, X([.175, .62, 0]), X(m.canela), .165, .118, { cor: PELO, pelo: .04, k: .1 }).cp("canela" + l, X(m.canela), X([.225, .12, 0]), .112, .082, { cor: ESC, pelo: .034, k: .05 }).cp("pe" + l, X([.225, .075, -.045]), X([.232, .062, .11]), .072, .062, { cor: COURO, pelo: .0, k: .05, achata: [1.15, .9, 1] });
      [-.062, 0, .062].forEach((d, i) => L.cp("ponta" + l, X([.232 + d, .05, .12]), X([.234 + d * 1.35, .04, .2 + (i === 1 ? .02 : 0)]), .036, .03, { cor: COURO, k: .02 })); });
  });
  /* focinho: couro com narinas */
  b.camada("nariz", { h: .009, mat: MAT.couro, r: .3, alvo: 1500, erro: .004, cor: "#2a1a16" }, L => L.el("focinho", [0, 1.79, .528], [.108, .058, .05], { k: .02 }).el("focinho", [0, 1.755, .545], [.04, .05, .03], { k: .03 }).par(s => L.el("focinho", [.055 * s, 1.795, .578], [.024, .014, .026], { rot: [0, 0, 24 * s], menos: true, k: .016 })));
  /* colete de piloto, em gomos, aberto na frente */
  const TQ = "#0bb3a9", TE = "#07708c";
  b.camada("colete", { h: .0135, mat: MAT.pano, r: .7, alvo: 6000, erro: .004, segue: "pele", sem, limite: [-.5, .72, -.44, .5, 1.47, .5], folga: .02,
    forma: (_, x, y, z) => { const t = soTorso.bruto(x, y, z), g = Math.abs(Math.sin((y - .8) * Math.PI / .125)), abre = .035 + Math.max(0, y - .86) * .2, ax = Math.abs(x), meio = z > 0 ? abre - ax : -1, gomo = (y > .84 && y < 1.33 ? 1 : 0) * .018 * Math.sqrt(g); let d = t - .052 - gomo * passo(0, .06, Math.max(0, z > 0 ? ax - abre : .2)); d = smax(d, .815 - y, .035); d = smax(d, y - 1.385 + ax * .25, .03); d = smax(d, meio, .035); const cava = Math.hypot((ax - .36) * 1.0, (y - 1.24) * .92, z * .95) - .158; return smax(d, -cava, .03); },
    pinta: i => { i.cor = cor(i.y > 1.19 ? TE : TQ); } });
  const col = b.camadas.at(-1).o.forma, abreEm = y => .035 + Math.max(0, y - .86) * .2;
  b.camada("refletor", { h: .0115, mat: MAT.liso, r: .28, l: .22, cor: "#eaf4ef", alvo: 2200, erro: .003, segue: "pele", sem, limite: [-.5, 1.14, -.44, .5, 1.24, .5], folga: 9, forma: (_, x, y, z) => smax(col(0, x, y, z) - .007, Math.abs(y - 1.188) - .017, .006) });
  b.camada("vies", { h: .0115, mat: MAT.pano, r: .7, cor: "#ff5a43", alvo: 3200, erro: .003, segue: "pele", sem, limite: [-.5, .78, -.44, .5, 1.47, .5], folga: 9, forma: (_, x, y, z) => { const c = col(0, x, y, z) - .0085, f = z > 0 ? Math.abs(x) - abreEm(y) - .03 : 1; return smax(c, Math.min(f, y - .855), .006); } });
  /* calça curta e cinto */
  const pernas = new Camada("p", {}); pernas.par((s, l) => pernas.cp("coxa" + l, [.175 * s, .62, 0], [.215 * s, .36, .045], .165, .122, { k: .06 }));
  b.camada("calca", { h: .0155, mat: MAT.pano, r: .8, alvo: 3600, erro: .004, segue: "pele", sem, limite: [-.5, .36, -.42, .5, .92, .44], forma: (_, x, y, z) => { const c = smin(soTorso.bruto(x, y, z), pernas.bruto(x, y, z), .07) - .034 - .006 * ruido(x * 22, y * 9, z * 22); return smax(smax(c, .43 - y, .02), y - .85, .02); },
    cor: "#17404d" });
  const cal = b.camadas.at(-1).o.forma; b.camada("barra", { h: .0125, mat: MAT.pano, r: .7, cor: "#ff5a43", alvo: 1600, erro: .003, segue: "pele", sem, limite: [-.5, .38, -.42, .5, .52, .44], folga: 9, forma: (_, x, y, z) => smax(cal(0, x, y, z) - .008, y - .478, .006) });
  b.camada("cinto", { h: .0135, mat: MAT.couro, r: .5, alvo: 1800, erro: .004, segue: "pele", sem, limite: [-.5, .76, -.46, .5, .9, .5], cor: "#5a3420", forma: (_, x, y, z) => smax(soTorso.bruto(x, y, z) - .074, Math.abs(y - .823) - .032, .014) });
  /* lenço no pescoço, com nó e pontas */
  b.camada("lenco", { h: .0095, mat: MAT.pano, r: .75, alvo: 3000, erro: .003, cor: "#ffb91f", forma: (q, x, y, z) => { const a = Math.atan2(x, z); return q - .006 * Math.sin(a * 9 + y * 55) * passo(.1, .2, Math.hypot(x, z)) + (y < 1.3 ? .004 * Math.abs(Math.sin(x * 95 + y * 20)) : 0); } }, L => { L.to([["pescoco", .5], ["peito", .5]], [0, 1.38, .01], .24, .046, { rot: [78, 0, 0], esc: [1, .98], k: .03 }).to([["pescoco", .5], ["peito", .5]], [0, 1.43, .008], .226, .038, { rot: [82, 0, 0], k: .03 }).el("peito", [0, 1.325, .288], [.05, .04, .036], { k: .01 }).cp("peito", [.012, 1.31, .295], [.085, 1.165, .372], .016, .05, { achata: [1.15, 1, .34], k: .006 }).cp("peito", [-.012, 1.31, .295], [-.078, 1.185, .366], .016, .046, { achata: [1.15, 1, .34], k: .006 }); });

  /* peças pequenas */
  olhos(b, m, { iris: "#7a3f16", palp: "#7d4a28", ir: .8, pup: .54, alto: 50, baixo: 54, abre: 12 });
  const Q = "quepe", y0 = 2.008, qr = [-15, 0, 0], P = (y, z = -.045) => ({ p: [0, y, z], rot: qr });
  b.peca(Q, torno([[.238, 0], [.248, .012], [.246, .085], [.236, .095], [.23, .09]]), { ...P(y0), cor: "#ff5a43", mat: MAT.pano, r: .7 })
    .peca(Q, torno([[.24, .085], [.252, .1], [.276, .15], [.294, .19], [.288, .214], [.225, .238], [.12, .252], [0, .256]]), { ...P(y0), cor: "#f4f1ea", mat: MAT.pano, r: .72 })
    .peca(Q, new T.TorusGeometry(.294, .008, 8, 56), { p: [0, y0 + .183, -.094], rot: [75, 0, 0], cor: "#ffbf3d", mat: MAT.metal, r: .3, m: .7 }).peca(Q, new T.TorusGeometry(.249, .007, 8, 56), { p: [0, y0 + .081, -.067], rot: [75, 0, 0], cor: "#ffbf3d", mat: MAT.metal, r: .3, m: .7 })
    .peca(Q, new T.CylinderGeometry(.24, .235, .05, 40), { ...P(y0 + .03), cor: "#0b1f27", mat: MAT.pano, r: .9 }).peca(Q, aba(.24, .15, .055), { p: [0, y0 + .035, -.045], rot: [-4, 0, 0], cor: "#0f2e38", mat: MAT.verniz, r: .14 }).peca(Q, tubo(Array.from({ length: 25 }, (_, i) => { const a = (i / 24 * 2 - 1) * 74 * Math.PI / 180, f = Math.pow(Math.cos(a * 90 / 74 * .98), .55) || 0, r2 = .24 + .15 * f; return [Math.sin(a) * r2, -.055 * f - .014, Math.cos(a) * r2]; }), .0075, 48, 6), { p: [0, y0 + .035, -.045], rot: [-4, 0, 0], cor: "#ffbf3d", mat: MAT.metal, r: .28, m: .75 });
  b.peca(Q, new T.CylinderGeometry(.062, .062, .016, 28), { p: [0, y0 + .186, .186], rot: [78, 0, 0], cor: "#0f4c5c", mat: MAT.verniz, r: .25 }).peca(Q, new T.TorusGeometry(.062, .009, 8, 30), { p: [0, y0 + .186, .19], rot: [-12, 0, 0], cor: "#ffbf3d", mat: MAT.metal, r: .25, m: .8 }); ancora(.95).forEach(g => b.peca(Q, g, { p: [0, y0 + .189, .203], rot: [-12, 0, 0], cor: "#ffcf5a", mat: MAT.metal, r: .22, m: .85 }));
  b.peca(Q, tubo([[-.235, .045, .05], [-.15, .03, .21], [0, .024, .26], [.15, .03, .21], [.235, .045, .05]], .011, 40, 8), { p: [0, y0 + .035, -.035], rot: [-10, 0, 0], cor: "#ffbf3d", mat: MAT.metal, r: .3, m: .75 }); [-1, 1].forEach(s => b.peca(Q, new T.SphereGeometry(.018, 14, 10), { p: [.236 * s, y0 + .085, .008], cor: "#ffbf3d", mat: MAT.metal, r: .25, m: .8 }));
  /* dentes, língua */
  [-1, 1].forEach(s => b.peca("cabeca", caixa(.031, .05, .018, .009), { p: [.0165 * s, 1.594, .5], rot: [5, 0, 0], cor: "#f7efdc", mat: MAT.verniz, r: .2 }).peca("mandibula", caixa(.026, .026, .014, .006), { p: [.014 * s, 1.583, .468], cor: "#f2e8d0", mat: MAT.verniz, r: .25 })); b.peca("mandibula", new T.SphereGeometry(.07, 20, 12), { p: [0, 1.578, .375], s: [1.15, .3, 1.3], cor: "#d2635f", mat: MAT.couro, r: .35 });
  /* bigodes */ [-1, 1].forEach(s => [[1.71, .1, .05], [1.69, .12, .0], [1.67, .1, -.05]].forEach(([y, w, d]) => b.peca("boca" + (s > 0 ? "E" : "D"), tubo([[.15 * s, y, .5], [(.15 + w) * s, y + d * .5, .48], [(.15 + w * 1.9) * s, y + d - .02, .43]], .0032, 10, 4), { cor: "#3b2417", mat: MAT.liso, r: .6 })));
  testa(b, m, [[.115, 1.935], [.155, 1.95], [.2, 1.95], [.25, 1.93], [.284, 1.9]], { cor: "#4b2814", g: .013 });
  /* zíper, botões, bolso, dragonas, crachá */
  const sup = (x, y, fora = 0) => { let z = .6; while (z > 0 && b.camadas.find(c => c.nome === "colete").d(x, y, z) > fora) z -= .002; return z; };
  for (const s of [-1, 1]) { const L = s > 0 ? "E" : "D"; b.peca("peito", caixa(.17, .036, .1, .014), { p: [.235 * s, 1.405, -.005], rot: [0, 0, -17 * s], cor: "#0f2e38", mat: MAT.pano, r: .7, segue: "pele", sem }); [0, 1, 2].forEach(i => b.peca("peito", caixa(.016, .01, .085, .004), { p: [(.19 + i * .034) * s, 1.436 - i * .0104, -.005], rot: [0, 0, -17 * s], cor: "#ffbf3d", mat: MAT.metal, r: .3, m: .75, segue: "pele", sem }));
    const x = .205 * s, z = sup(x, .98); b.peca("barriga", caixa(.15, .125, .03, .012), { p: [x, .96, z + .004], rot: [-4, 24 * s, 0], cor: "#099e96", mat: MAT.pano, r: .7, segue: "pele", sem }).peca("barriga", caixa(.16, .045, .036, .012), { p: [x, 1.015, z + .008], rot: [-4, 24 * s, 0], cor: "#07708c", mat: MAT.pano, r: .7, segue: "pele", sem }).peca("barriga", new T.SphereGeometry(.011, 12, 8), { p: [x + .008 * s, 1.005, z + .032], cor: "#ffbf3d", mat: MAT.metal, r: .25, m: .8, segue: "pele", sem }); }
  { const x = -.175, y = 1.265, z = sup(x, y); b.peca("peito", contorno([[-.045, .045], [.045, .045], [.045, -.02], [0, -.058], [-.045, -.02]], .012), { p: [x, y, z + .01], rot: [-10, -24, 0], cor: "#ffbf3d", mat: MAT.metal, r: .28, m: .75, segue: "pele", sem }); ancora(.75).forEach(g => b.peca("peito", g, { p: [x - .004, y + .002, z + .022], rot: [-10, -24, 0], cor: "#7a4a08", mat: MAT.metal, r: .4, m: .5, segue: "pele", sem })); }
  { const x = .17, y = 1.27, z = sup(x, y); b.peca("peito", caixa(.13, .04, .012, .005), { p: [x, y, z + .008], rot: [-10, 24, 0], cor: "#f4f1ea", mat: MAT.verniz, r: .3, segue: "pele", sem }).peca("peito", caixa(.085, .01, .006, .002), { p: [x + .002, y, z + .016], rot: [-10, 24, 0], cor: "#17404d", mat: MAT.liso, r: .5, segue: "pele", sem }); }
  { const z = (() => { let q = .6; while (b.camadas.find(c => c.nome === "cinto").d(0, .823, q) > 0) q -= .002; return q; })(); b.peca("barriga", contorno([[-.05, -.036], [.05, -.036], [.05, .036], [-.05, .036]], .014, .005, [[[-.03, -.02], [-.03, .02], [.03, .02], [.03, -.02]]]), { p: [0, .823, z + .006], cor: "#ffbf3d", mat: MAT.metal, r: .25, m: .8, segue: "pele", sem }).peca("barriga", caixa(.012, .05, .012, .004), { p: [.006, .823, z + .01], cor: "#ffbf3d", mat: MAT.metal, r: .25, m: .8, segue: "pele", sem }); }
  b.peca("quadril", caixa(.13, .13, .085, .025), { p: [-.345, .77, .12], rot: [0, -66, 0], cor: "#6e4226", mat: MAT.couro, r: .55 }).peca("quadril", caixa(.138, .055, .094, .02), { p: [-.35, .815, .122], rot: [0, -66, 0], cor: "#5a3420", mat: MAT.couro, r: .5 });
  /* tela de pulso, no antebraço esquerdo */
  b.peca("anteE", new T.CylinderGeometry(.099, .093, .12, 26, 1, true), { p: [.548, .92, .037], rot: [-10, 0, 24], cor: "#12343f", mat: MAT.verniz, r: .3 }).peca("anteE", caixa(.03, .145, .105, .012), { p: [.638, .945, .06], rot: [-10, 0, 24], cor: "#0d2730", mat: MAT.verniz, r: .22 }).peca("anteE", caixa(.008, .118, .08, .003), { p: [.6535, .9515, .0615], rot: [-10, 0, 24], cor: "#46f0dc", mat: MAT.luz, r: .2, l: 1.3 });
  /* comunicador na orelha */
  b.peca("cabeca", new T.CylinderGeometry(.042, .046, .03, 24), { p: [-.302, 1.83, .03], rot: [0, 0, 90], cor: "#0f2e38", mat: MAT.verniz, r: .22 }).peca("cabeca", new T.TorusGeometry(.03, .006, 6, 24), { p: [-.32, 1.83, .03], rot: [0, 90, 0], cor: "#46f0dc", mat: MAT.luz, l: 1.6 }).peca("cabeca", tubo([[-.31, 1.81, .05], [-.315, 1.72, .2], [-.25, 1.66, .4], [-.2, 1.645, .47]], .008, 24, 6), { cor: "#12343f", mat: MAT.verniz, r: .3 }).peca("cabeca", new T.SphereGeometry(.019, 14, 10), { p: [-.196, 1.645, .478], cor: "#ff5a43", mat: MAT.liso, r: .4 });
  /* unhas */ [-1, 1].forEach(s => { [-.062, 0, .062].forEach((d, i) => b.peca("ponta" + (s > 0 ? "E" : "D"), new T.SphereGeometry(.019, 12, 8), { p: [(.234 + d * 1.35) * s, .044, .228 + (i === 1 ? .02 : 0)], s: [1, .7, 1.25], cor: "#1c120e", mat: MAT.verniz, r: .25 })); });
  b.extra = { abre: [70, 46], altura: 2.25, perna: [.284, .264], braco: [.287, .246], passo: .2 }; return b;
}
/* boca: um corte que acompanha o focinho, sobe nos cantos e abre quando a mandíbula gira */
const linha = ax => 1.603 + 2.3 * ax * ax + .009 * Math.exp(-((ax / .028) ** 2)), larg = .212;
const fenda = (d, x, y, z) => { const ax = Math.abs(x), t = ax / larg, esp = .0105 * (1 - t * t * .55), fundo = .16 * (1 - passo(.35, .85, t)) + .024; return Math.max(Math.abs(y - linha(ax)) - esp, ax - larg, .2 - z, -d - fundo, -(z - .2) * 1); };
const risco = (x, y, z) => { const ax = Math.abs(x), a = z > .2 ? Math.hypot(Math.abs(y - linha(ax)), Math.max(0, ax - larg)) : 1, f = z > .5 && y > 1.615 && y < 1.755 ? ax : 1; return [a, f]; };
