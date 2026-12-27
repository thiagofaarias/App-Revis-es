/* Esqueleto e partes que todos os bípedes dividem. x > 0 é o lado esquerdo do boneco (sufixo E). */
import { T, MAT } from "../malha.js";
export { T, MAT };
const G = Math.PI / 180;
/* m = medidas do boneco; devolve os ossos com nomes fixos, que o animador conhece */
export function esqueleto(m) {
  const o = { raiz: [null, [0, 0, 0]], quadril: ["raiz", m.quadril], barriga: ["quadril", m.barriga], peito: ["barriga", m.peito], pescoco: ["peito", m.pescoco], cabeca: ["pescoco", m.cabeca], mandibula: ["cabeca", m.mandibula], quepe: ["cabeca", m.topo], focinho: ["cabeca", m.focinho] };
  for (const [s, L] of [[1, "E"], [-1, "D"]]) { const p = ([x, y, z]) => [x * s, y, z];
    Object.assign(o, { ["orelha" + L]: ["cabeca", p(m.orelha)], ["olho" + L]: ["cabeca", p(m.olho)], ["palpS" + L]: ["cabeca", p(m.olho)], ["palpI" + L]: ["cabeca", p(m.olho)], ["sobr" + L]: ["cabeca", p(m.sobr)], ["boca" + L]: ["cabeca", p(m.boca)],
      ["ombro" + L]: ["peito", p(m.ombro)], ["braco" + L]: ["ombro" + L, p(m.braco)], ["ante" + L]: ["braco" + L, p(m.ante)], ["mao" + L]: ["ante" + L, p(m.mao)], ["dedos" + L]: ["mao" + L, p(m.dedos)], ["polegar" + L]: ["mao" + L, p(m.polegar)],
      ["coxa" + L]: ["quadril", p(m.coxa)], ["canela" + L]: ["coxa" + L, p(m.canela)], ["pe" + L]: ["canela" + L, p(m.pe)], ["ponta" + L]: ["pe" + L, p(m.ponta)] }); }
  (m.rabo || []).forEach((p, i) => { o["rabo" + i] = [i ? "rabo" + (i - 1) : "quadril", p]; }); return o;
}
/* olho completo: globo, duas pálpebras com cílio e brilho; a cor da íris fica no shader */
export function olhos(b, m, o) {
  const r = m.raioOlho; b.olhos = { E: m.olho, D: [-m.olho[0], m.olho[1], m.olho[2]], r, iris: o.iris, ir: o.ir ?? .66, pup: o.pup ?? .52 };
  for (const [s, L] of [[1, "E"], [-1, "D"]]) { const c = [m.olho[0] * s, m.olho[1], m.olho[2]], gira = (o.abre ?? 8) * s;
    b.peca("olho" + L, new T.SphereGeometry(r, 36, 26), { p: c, mat: MAT.olho, r: .04, cor: "#ffffff" });
    b.peca("palpS" + L, new T.SphereGeometry(r * 1.1, 30, 12, 0, Math.PI * 2, 0, Math.PI * .5), { p: c, rot: [-(o.alto ?? 40), gira, 0], mat: MAT.couro, r: .62, cor: o.palp });
    b.peca("palpS" + L, new T.TorusGeometry(r * 1.1, r * .075, 6, 30, Math.PI * .94), { p: c, rot: [90 - (o.alto ?? 40), gira, 0], mat: MAT.liso, r: .5, cor: o.cilio || "#1c1210", s: [1, 1, 1] });
    b.peca("palpI" + L, new T.SphereGeometry(r * 1.07, 30, 10, 0, Math.PI * 2, Math.PI * .5, Math.PI * .5), { p: c, rot: [o.baixo ?? 46, gira, 0], mat: MAT.couro, r: .62, cor: o.palpI || o.palp });
  }
}
export const caixa = (w, h, d, b = .02, s = 3) => { const g = new T.BoxGeometry(w, h, d, s + 1, s + 1, s + 1), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), q = new T.Vector3(), m = [w / 2 - b, h / 2 - b, d / 2 - b]; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); q.set(Math.max(-m[0], Math.min(m[0], v.x)), Math.max(-m[1], Math.min(m[1], v.y)), Math.max(-m[2], Math.min(m[2], v.z))); v.sub(q); if (v.lengthSq() < 1e-9) v.set(n.getX(i), n.getY(i), n.getZ(i)); v.normalize(); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, q.x + v.x * b, q.y + v.y * b, q.z + v.z * b); } return g; };
export const tubo = (pts, r, seg = 24, n = 8, fecha = false) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), fecha), seg, r, n, fecha);
export const torno = (pts, n = 40) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n);
export const contorno = (pts, h, b = .006, furos = []) => { const s = new T.Shape(pts.map(p => new T.Vector2(...p))); furos.forEach(f => s.holes.push(new T.Path(f.map(p => new T.Vector2(...p))))); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 16 }); g.translate(0, 0, -h / 2); return g; };
/* aba de boné ou quepe: arco que avança e cai para a frente */
export const aba = (r0, avanca, cai, ang = 74, esp = .012) => { const n = 40, m = 8, P = [], I = [], pt = (i, j, lado) => { const a = (i / n * 2 - 1) * ang * G, f = Math.pow(Math.cos(a * 90 / ang * .98), .55) || 0, t = j / m, r = r0 + avanca * f * t; return [Math.sin(a) * r, -cai * t * t * f - cai * .25 * t - lado * esp * (1 - t * .5), Math.cos(a) * r]; }; for (const l of [0, 1]) for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) P.push(...pt(i, j, l)); const W = m + 1, K = (n + 1) * W; for (const l of [0, 1]) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = l * K + i * W + j, b = a + W; l ? I.push(a, b, a + 1, b, b + 1, a + 1) : I.push(a, a + 1, b, b, a + 1, b + 1); } for (let i = 0; i < n; i++) { const a = i * W + m, b = a + W; I.push(a, a + K, b, b, a + K, b + K); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
export const estrela = (R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n + Math.PI / 2, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });
export const ancora = (e = 1) => [tubo([[0, -.05 * e, 0], [0, .045 * e, 0]], .007 * e, 4, 6), new T.TorusGeometry(.014 * e, .005 * e, 6, 14).translate(0, .058 * e, 0), tubo([[-.026 * e, .028 * e, 0], [.026 * e, .028 * e, 0]], .006 * e, 4, 6), tubo([[-.044 * e, -.018 * e, 0], [-.03 * e, -.045 * e, 0], [0, -.056 * e, 0], [.03 * e, -.045 * e, 0], [.044 * e, -.018 * e, 0]], .007 * e, 16, 6)];
/* boca: corte que acompanha o focinho e abre com a mandíbula. linha(ax) dá a altura; z0 é onde começa */
import { passo, cor, misturaCor, smax, Camada } from "../malha.js";
export function bocao({ linha, larg, z0, esp = .009, fundo = .14, dentro = "#5a201f", canto = [0, 0, 0], y0, y1 }) {
  return {
    corta(d, x, y, z) { if (z < z0 - .02 || y < y0 || y > y1) return d; const ax = Math.abs(x), t = ax / larg, e = esp * (1 - t * t * .55), f = fundo * (1 - passo(.35, .85, t)) + .02; return smax(d, -Math.max(Math.abs(y - linha(ax, z)) - e, ax - larg, z0 - z, -d - f), esp * .7); },
    tinta(i) { const { x, y, z } = i; if (z < z0) return; const ax = Math.abs(x), f = Math.hypot(Math.abs(y - linha(ax, z)), Math.max(0, ax - larg)); i.cor = misturaCor(cor(dentro), i.cor, passo(esp * .85, esp * 2, f)); i.pelo *= passo(esp, esp * 4.5, f); if (f < esp) { i.mat = MAT.couro; i.r = .4; } },
    pesa(x, y, z, W) { if (y < y0 - .1 || y > y1 + .12 || z < z0 - .04) return; const ax = Math.abs(x), t = passo(z0 - .02, z0 + .1, z) * passo(larg * 1.25, larg * .7, ax), baixo = y < linha(ax, z) ? 1 : 0, mand = W.mandibula || 0, s = mand + (W.cabeca || 0); W.mandibula = s * (baixo * t + (1 - t) * mand / (s || 1)); W.cabeca = s - W.mandibula; if (!baixo) for (const [sg, L] of [[1, "E"], [-1, "D"]]) { const q = passo(larg * .7, larg * .15, Math.hypot(x - canto[0] * sg, y - canto[1], (z - canto[2]) * .8)); W["boca" + L] = W.cabeca * q; W.cabeca *= 1 - q; } }
  };
}
/* sobrancelha deitada sobre a pálpebra */
export const testa = (b, m, pts, o) => [-1, 1].forEach(s => b.peca("sobr" + (s > 0 ? "E" : "D"), tubo(pts.map(([x, y]) => { const R = (m.raioOlho * 1.1 + (o.fora ?? .012)) ** 2, q = R - (x - m.olho[0]) ** 2 - (y - m.olho[1]) ** 2; return [x * s, y, m.olho[2] + (q > 0 ? Math.sqrt(q) : -Math.sqrt(-q) * .8)]; }), o.g || .012, 18, 8), { cor: o.cor, mat: o.mat ?? MAT.pelo, r: .85 }));
/* roupa que veste um corpo: casca com cortes de barra, gola, abertura e cavas */
export const veste = (corpo, { esp = .035, y0, y1, abre, cava, gomo, quina = .02, ruga = 0, caiOmbro = .25 }) => (_, x, y, z) => { const ax = Math.abs(x); let d = corpo.bruto(x, y, z) - esp; if (ruga) d -= ruga * (Math.sin(x * 26 + y * 13) * Math.sin(y * 31 - z * 17)); if (gomo && y > gomo[0] && y < gomo[1]) d -= gomo[3] * Math.sqrt(Math.abs(Math.sin((y - gomo[0]) * Math.PI / gomo[2]))); d = smax(d, y0 - y, quina); d = smax(d, y - y1 + ax * caiOmbro, quina); if (abre && z > 0) d = smax(d, abre(y) - ax, quina); if (cava) d = smax(d, cava[3] - Math.hypot(ax - cava[0], (y - cava[1]) * .92, z - cava[2]), quina); return d; };
export const faixa = (f, sobra, corta, q = .006) => (_, x, y, z) => smax(f(0, x, y, z) - sobra, corta(x, y, z), q);
export const acha = (f, x, y, z0 = .8, fora = 0) => { let z = z0; while (z > -.6 && f(0, x, y, z) > fora) z -= .002; return z; };
export const semBraco = /braco|ante|mao|dedos|polegar/;
/* mãos de quatro dedos e pés de três, iguais para quem usa a mesma escala e */
export function mao(L, m, l, s, { cor: c, e = 1, gordo = 1, pelo = 0, dedos = 4 }) { const X = (a, b, d) => [(m.mao[0] + a * e) * s, m.mao[1] + b * e, m.mao[2] + d * e]; L.el("mao" + l, X(.012, -.035, .015), [.05 * e * gordo, .068 * e, .062 * e * gordo], { rot: [-14, 0, 14 * s], cor: c, pelo, k: .04 * e });
  const D = dedos === 4 ? [[-.034, 0, .06], [-.012, -.012, .063], [.014, -.012, .06], [.037, .002, .052]] : [[-.03, 0, .06], [.002, -.012, .066], [.034, 0, .056]]; D.forEach(([dz, dy, k]) => { L.cp([["mao" + l, .5], ["dedos" + l, .5]], X(.022, -.085 + dy, .023 + dz), X(.032, -.11 + dy, .029 + dz * 1.12), .0195 * e * gordo, .0195 * e * gordo, { cor: c, k: .012 * e }).cp("dedos" + l, X(.032, -.11 + dy, .029 + dz * 1.12), X(.034, -.1 - k + dy, .038 + dz * 1.2), .0195 * e * gordo, .015 * e * gordo, { cor: c, k: .008 * e }); });
  L.cp("polegar" + l, X(-.008, -.045, .058), X(-.025, -.1, .086), .022 * e * gordo, .016 * e * gordo, { cor: c, k: .014 * e }); }
export function pe(L, m, l, s, { cor: c, e = 1, gordo = 1, dedos = 3, pelo = 0 }) { const X = (a, y, d) => [(m.pe[0] + a * e) * s, y * e, m.pe[2] + d * e]; L.cp("pe" + l, X(0, .075, -.035), X(.007, .062, .12), .072 * e * gordo, .062 * e * gordo, { cor: c, pelo, k: .05 * e, achata: [1.15, .9, 1] }); const D = dedos === 3 ? [-.062, 0, .062] : [-.07, -.025, .022, .066]; D.forEach((d, i) => { const meio = 1 - Math.abs(d) / .08; L.cp("ponta" + l, X(.007 + d, .05, .13), X(.009 + d * 1.35, .04, .21 + .022 * meio), .036 * e * (3 / dedos), .03 * e * (3 / dedos), { cor: c, k: .02 * e }); void i; }); }
export const unhas = (b, m, { cor: c, e = 1, dedos = 3, t = 1 }) => [-1, 1].forEach(s => (dedos === 3 ? [-.062, 0, .062] : [-.07, -.025, .022, .066]).forEach(d => b.peca("ponta" + (s > 0 ? "E" : "D"), new T.ConeGeometry(.016 * e * t, .055 * e * t, 10), { p: [(m.pe[0] + (.009 + d * 1.35) * e) * s, .036 * e, m.pe[2] + (.245 + .022 * (1 - Math.abs(d) / .08)) * e], rot: [100, 0, 0], cor: c, mat: MAT.verniz, r: .3 })));
