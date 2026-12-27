/* Oficina: transforma um boneco descrito por volumes (campo de distância) em malha sem emendas,
   com normais exatas, sombra embutida, pesos de osso e níveis de detalhe. */
import * as T from "three";
import { deflateSync } from "fflate";
import { MeshoptSimplifier as Simp } from "meshoptimizer/meshopt_simplifier.module.js";
import { MeshoptEncoder as Enc } from "meshoptimizer/meshopt_encoder.module.js";
await Simp.ready; await Enc.ready;

const G = Math.PI / 180, { max, min, abs, sqrt, hypot, exp } = Math;
const grampo = (x, a, b) => x < a ? a : x > b ? b : x;
export const passo = (a, b, x) => { const t = grampo((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const mistura = (a, b, t) => a + (b - a) * t;
export const cor = c => { const q = new T.Color(c); return [q.r, q.g, q.b]; };
export const misturaCor = (a, b, t) => [mistura(a[0], b[0], t), mistura(a[1], b[1], t), mistura(a[2], b[2], t)];
/* materiais: o número diz ao shader que textura aplicar */
export const MAT = { liso: 0, pelo: 1, pano: 2, metal: 3, couro: 4, olho: 5, casco: 6, pena: 7, verniz: 8, luz: 9, escama: 10, palha: 11, listra: 18, gravata: 19 };

/* ruído de valor 3D, para manchas e fios */
const H = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export const ruido = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h), L = mistura; return L(L(L(H(i, j, k), H(i + 1, j, k), u), L(H(i, j + 1, k), H(i + 1, j + 1, k), u), v), L(L(H(i, j, k + 1), H(i + 1, j, k + 1), u), L(H(i, j + 1, k + 1), H(i + 1, j + 1, k + 1), u), v), w); };

/* ---- volumes ---- */
class Volume {
  constructor(c, rot, o) {
    this.c = c; this.o = o; this.k = o.k ?? .08; this.osso = o.osso; this.cor = cor(o.cor || "#888888"); this.pelo = o.pelo ?? 0; this.menos = !!o.menos; this.soCorta = !!o.menos;
    const m = new T.Matrix4().makeRotationFromEuler(new T.Euler((rot[0] || 0) * G, (rot[1] || 0) * G, (rot[2] || 0) * G, "YXZ")).transpose().elements; this.m = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]];
  }
  local(x, y, z) { const m = this.m, a = x - this.c[0], b = y - this.c[1], d = z - this.c[2]; this.x = m[0] * a + m[1] * b + m[2] * d; this.y = m[3] * a + m[4] * b + m[5] * d; this.z = m[6] * a + m[7] * b + m[8] * d; }
}
class Elipsoide extends Volume { constructor(c, r, o) { super(c, o.rot || [0, 0, 0], o); this.r = typeof r === "number" ? [r, r, r] : r; }
  d(x, y, z) { this.local(x, y, z); const r = this.r, a = this.x / r[0], b = this.y / r[1], c = this.z / r[2], k0 = sqrt(a * a + b * b + c * c); if (k0 < 1e-4) return -min(r[0], r[1], r[2]); const k1 = hypot(a / r[0], b / r[1], c / r[2]); return k0 * (k0 - 1) / k1; } }
class Capsula extends Volume { constructor(a, b, ra, rb, o) { super(a, [0, 0, 0], o); this.a = a; this.b = b; this.ra = ra; this.rb = rb; this.v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; this.vv = this.v[0] ** 2 + this.v[1] ** 2 + this.v[2] ** 2; this.ch = o.achata || null; }
  d(x, y, z) { const v = this.v, X = x - this.a[0], Y = y - this.a[1], Z = z - this.a[2], t = grampo((X * v[0] + Y * v[1] + Z * v[2]) / this.vv, 0, 1), r = this.ra + (this.rb - this.ra) * t; let a = X - v[0] * t, b = Y - v[1] * t, c = Z - v[2] * t; const h = this.ch; if (h) { const q = hypot(a / h[0], b / h[1], c / h[2]), l = hypot(a / (h[0] * h[0]), b / (h[1] * h[1]), c / (h[2] * h[2])); return q < 1e-4 ? -r * min(...h) : q * (q - r) / l; } return sqrt(a * a + b * b + c * c) - r; } }
class Caixa extends Volume { constructor(c, m, r, o) { super(c, o.rot || [0, 0, 0], o); this.h = m; this.r = r; }
  d(x, y, z) { this.local(x, y, z); const h = this.h, r = this.r, a = abs(this.x) - h[0] + r, b = abs(this.y) - h[1] + r, c = abs(this.z) - h[2] + r; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r; } }
class Toro extends Volume { constructor(c, R, r, o) { super(c, o.rot || [0, 0, 0], o); this.R = R; this.r = r; this.e = o.esc || [1, 1]; }      // eixo z
  d(x, y, z) { this.local(x, y, z); return hypot(hypot(this.x / this.e[0], this.y / this.e[1]) - this.R, this.z) * min(this.e[0], this.e[1], 1) - this.r; } }

const smin = (a, b, k) => { if (k <= 0) return min(a, b); const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
const smax = (a, b, k) => -smin(-a, -b, k);
export { smin, smax };

/* ---- camada: um grupo de volumes que vira uma superfície ---- */
export class Camada {
  constructor(nome, o) { this.nome = nome; this.o = { h: .02, mat: MAT.liso, r: .6, m: 0, l: 0, alvo: 6000, gama: 26, beta: 13, ...o }; this.v = []; }
  el(osso, c, r, o = {}) { this.v.push(new Elipsoide(c, r, { ...o, osso })); return this; }
  cp(osso, a, b, ra, rb, o = {}) { this.v.push(new Capsula(a, b, ra, rb, { ...o, osso })); return this; }
  cx(osso, c, m, r, o = {}) { this.v.push(new Caixa(c, m, r, { ...o, osso })); return this; }
  to(osso, c, R, r, o = {}) { this.v.push(new Toro(c, R, r, { ...o, osso })); return this; }
  tubo(osso, pts, r, o = {}) { for (let i = 0; i + 1 < pts.length; i++) this.cp(Array.isArray(osso) ? osso[i] : osso, pts[i], pts[i + 1], Array.isArray(r) ? r[i] : r, Array.isArray(r) ? r[i + 1] : r, { k: .02, ...o }); return this; }
  par(f) { f(1, "E"); f(-1, "D"); return this; }
  bruto(x, y, z) { let d = 1e9; for (const v of this.v) { const q = v.d(x, y, z); d = v.menos ? smax(d, -q, v.k) : smin(d, q, v.k); } return d; }
  d(x, y, z) { const q = this.v.length ? this.bruto(x, y, z) : 1e9; return this.o.forma ? this.o.forma(q, x, y, z) : q; }
  pesos(x, y, z, g, sem) { let s = 0; const w = []; let m = 1e9; const ds = this.v.map(v => (v.soCorta && !v.o.pinta) || (sem && sem.test(String(v.osso))) ? 9 : v.d(x, y, z)); ds.forEach(d => { if (d < m) m = d; }); ds.forEach(d => { const q = exp(-(d - m) * g); w.push(q); s += q; }); return w.map(q => q / s); }
  caixa() { const b = [9, 9, 9, -9, -9, -9]; const poe = (x, y, z, r) => { b[0] = min(b[0], x - r); b[1] = min(b[1], y - r); b[2] = min(b[2], z - r); b[3] = max(b[3], x + r); b[4] = max(b[4], y + r); b[5] = max(b[5], z + r); }; const de = this.o.limite || this.v.filter(v => !v.menos); if (Array.isArray(this.o.limite)) return [...this.o.limite]; de.forEach(v => { if (v.a) { poe(...v.a, v.ra * 1.3); poe(...v.b, v.rb * 1.3); } else if (v.h) poe(...v.c, hypot(...v.h)); else if (v.R) poe(...v.c, v.R * max(...v.e) + v.r); else poe(...v.c, max(...v.r)); }); return b.map((x, i) => x + (i < 3 ? -.05 : .05)); }

  /* redes de superfície: um vértice por célula cortada, depois empurrado até a superfície exata */
  malha() {
    const h = this.o.h, b = this.caixa(), n = [0, 1, 2].map(i => Math.ceil((b[i + 3] - b[i]) / h) + 1), [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz), id = (i, j, k) => (k * ny + j) * nx + i, B = 6;
    for (let K = 0; K < nz; K += B) for (let J = 0; J < ny; J += B) for (let I = 0; I < nx; I += B) {
      const c = this.d(b[0] + (I + B / 2) * h, b[1] + (J + B / 2) * h, b[2] + (K + B / 2) * h), longe = abs(c) > h * B * 1.9; for (let k = K; k < min(nz, K + B); k++) for (let j = J; j < min(ny, J + B); j++) for (let i = I; i < min(nx, I + B); i++) D[id(i, j, k)] = longe ? c : this.d(b[0] + i * h, b[1] + j * h, b[2] + k * h);
    }
    const P = [], cel = new Int32Array(nx * ny * nz).fill(-1), I = [];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let sx = 0, sy = 0, sz = 0, q = 0; const v = []; for (let c = 0; c < 8; c++) v.push(D[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]); const s0 = v[0] < 0; if (v.every(x => (x < 0) === s0)) continue;
      for (const [a, c] of ARESTAS) if ((v[a] < 0) !== (v[c] < 0)) { const t = v[a] / (v[a] - v[c]); sx += mistura(a & 1, c & 1, t); sy += mistura(a >> 1 & 1, c >> 1 & 1, t); sz += mistura(a >> 2, c >> 2, t); q++; }
      cel[id(i, j, k)] = P.length / 3; P.push(b[0] + (i + sx / q) * h, b[1] + (j + sy / q) * h, b[2] + (k + sz / q) * h);
    }
    const quad = (a, c, d, e, inv) => { if (min(a, c, d, e) < 0) return; inv ? I.push(a, d, c, a, e, d) : I.push(a, c, d, a, d, e); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const s = D[id(i, j, k)] < 0; if (s !== D[id(i + 1, j, k)] < 0) quad(cel[id(i, j - 1, k - 1)], cel[id(i, j, k - 1)], cel[id(i, j, k)], cel[id(i, j - 1, k)], !s);
      if (s !== D[id(i, j + 1, k)] < 0) quad(cel[id(i - 1, j, k - 1)], cel[id(i - 1, j, k)], cel[id(i, j, k)], cel[id(i, j, k - 1)], !s);
      if (s !== D[id(i, j, k + 1)] < 0) quad(cel[id(i - 1, j - 1, k)], cel[id(i, j - 1, k)], cel[id(i, j, k)], cel[id(i - 1, j, k)], !s);
    }
    for (let i = 0; i < P.length; i += 3) for (let r = 0; r < 4; r++) { const d = this.d(P[i], P[i + 1], P[i + 2]), g = this.grad(P[i], P[i + 1], P[i + 2]); const p = grampo(d / max(.35, g[3]), -h * .6, h * .6); P[i] -= g[0] * p; P[i + 1] -= g[1] * p; P[i + 2] -= g[2] * p; }
    return { P, I };
  }
  grad(x, y, z, e = .0022) { const a = this.d(x + e, y, z) - this.d(x - e, y, z), b = this.d(x, y + e, z) - this.d(x, y - e, z), c = this.d(x, y, z + e) - this.d(x, y, z - e), l = hypot(a, b, c) || 1; return [a / l, b / l, c / l, l / (2 * e)]; }
}
const ARESTAS = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];

/* ---- boneco: ossos + camadas + peças rígidas ---- */
export class Boneco {
  constructor(id, ossos) { this.id = id; this.ossos = Object.entries(ossos).map(([n, [pai, p]]) => ({ n, pai, p })); this.ix = Object.fromEntries(this.ossos.map((o, i) => [o.n, i])); this.camadas = []; this.rig = []; this.olhos = null; }
  camada(nome, o, f) { const c = new Camada(nome, o); f && f(c); this.camadas.push(c); return c; }
  /* peça rígida, presa a um osso (ou aos pesos de uma camada, com segue) */
  peca(osso, geo, o = {}) {
    const g = geo.clone(), m = new T.Matrix4().compose(new T.Vector3(...(o.p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(o.rot || [0, 0, 0]).map(a => a * G), o.ordem || "YXZ")), Array.isArray(o.s) ? new T.Vector3(...o.s) : new T.Vector3(1, 1, 1).multiplyScalar(o.s || 1)); g.applyMatrix4(m);
    this.rig.push({ osso, g, o: { mat: MAT.liso, r: .4, m: 0, l: 0, cor: "#888888", ...o } }); return this;
  }
  gera(nives = [1, .3, .1]) {
    if (process.env.RASCUNHO > 1) this.camadas.forEach(c => { c.o.h *= 1.35; });
    const pele = this.camadas[0], partes = [];
    for (const c of this.camadas) {
      let { P, I } = c.malha(); const o = c.o, nv = P.length / 3;
      /* corta o que nunca aparece: pele debaixo da roupa e roupa por dentro do corpo */
      const fora = new Uint8Array(nv); for (let i = 0; i < nv; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; let e = 0; for (const q of this.camadas) if (q !== c && !q.o.solto && q.d(x, y, z) < -(q === pele ? .006 : q.o.folga ?? .022)) e = 1; fora[i] = e; }
      const J = []; for (let i = 0; i < I.length; i += 3) if (!(fora[I[i]] && fora[I[i + 1]] && fora[I[i + 2]])) J.push(I[i], I[i + 1], I[i + 2]);
      const V = { P: [], N: [], C: [], M: [], F: [], S: [], W: [] }, base = o.segue ? this.camadas.find(q => q.nome === o.segue) : c;
      const cobre = o.pelo ? this.camadas.filter(q => q !== c && !q.o.solto) : [];
      for (let i = 0; i < nv; i++) {
        const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], g = c.grad(x, y, z); V.P.push(x, y, z); V.N.push(g[0], g[1], g[2]);
        const w = (c.v.length ? c : base).pesos(x, y, z, o.gama), L = c.v.length ? c.v : base.v; let k = o.cor ? cor(o.cor) : [0, 0, 0], pl = 0; w.forEach((q, a) => { if (!o.cor) { k[0] += L[a].cor[0] * q; k[1] += L[a].cor[1] * q; k[2] += L[a].cor[2] * q; } pl += L[a].pelo * q; });
        const info = { x, y, z, n: g, pelo: o.pelo ? pl : 0, mat: o.mat, r: o.r, m: o.m, l: o.l, cor: k }; if (o.pinta) o.pinta(info); if (info.pelo) { let e = 1; for (const q of cobre) e = min(e, passo(-.004, .034, q.d(x, y, z))); info.pelo *= e; } V.C.push(...info.cor); V.M.push(info.r, info.m, info.l, info.mat); V.F.push(info.pelo);
        const W = {}; base.pesos(x, y, z, o.beta, o.sem).forEach((q, a) => { const b = base.v[a].osso; for (const [n, f] of Array.isArray(b) ? b : [[b, 1]]) W[n] = (W[n] || 0) + q * f; }); if (base.o.pesa) base.o.pesa(x, y, z, W); let l = Object.entries(W).sort((a, b) => b[1] - a[1]).slice(0, 4); const s = l.reduce((a, b) => a + b[1], 0); while (l.length < 4) l.push([l[0][0], 0]); l.forEach(([n, q]) => { if (!(n in this.ix)) throw Error(this.id + ": osso " + n); V.S.push(this.ix[n]); V.W.push(q / s); });
      }
      partes.push({ nome: c.nome, V, I: J, alvo: o.alvo, erro: o.erro });
    }
    const soltas = { V: { P: [], N: [], C: [], M: [], F: [], S: [], W: [] }, I: [], nome: "pecas", rigida: true };
    for (const { osso, g, o } of this.rig) {
      const b = soltas.V.P.length / 3, p = g.attributes.position, n = g.attributes.normal, k = cor(o.cor); if (!(osso in this.ix)) throw Error(this.id + ": osso " + osso);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); soltas.V.P.push(x, y, z); soltas.V.N.push(n.getX(i), n.getY(i), n.getZ(i)); const inf = { x, y, z, n: [n.getX(i), n.getY(i), n.getZ(i)], cor: [...k], r: o.r, m: o.m, l: o.l, mat: o.mat, pelo: 0 }; if (o.pinta) o.pinta(inf); soltas.V.C.push(...inf.cor); soltas.V.M.push(inf.r, inf.m, inf.l, inf.mat); soltas.V.F.push(0);
        if (o.segue) { const q = this.camadas.find(c => c.nome === o.segue), W = {}; q.pesos(x, y, z, q.o.beta, o.sem).forEach((v, a) => { const b2 = q.v[a].osso; for (const [nn, f] of Array.isArray(b2) ? b2 : [[b2, 1]]) W[nn] = (W[nn] || 0) + v * f; }); let l = Object.entries(W).sort((a, b2) => b2[1] - a[1]).slice(0, 4); const s = l.reduce((a, b2) => a + b2[1], 0); while (l.length < 4) l.push([l[0][0], 0]); l.forEach(([nn, v]) => { soltas.V.S.push(this.ix[nn]); soltas.V.W.push(v / s); }); } else { soltas.V.S.push(this.ix[osso], 0, 0, 0); soltas.V.W.push(1, 0, 0, 0); } }
      const x = g.index ? g.index.array : Array.from({ length: p.count }, (_, i) => i); for (const i of x) soltas.I.push(i + b);
    }
    if (soltas.I.length) partes.push(soltas);
    /* sombra embutida: raios curtos em volta da normal */
    const dirs = []; for (let i = 0; i < 26; i++) { const u = (i + .5) / 26, a = i * 2.39996; const s = sqrt(u); dirs.push([Math.cos(a) * s, Math.sin(a) * s, sqrt(1 - u)]); }
    const cena = (x, y, z) => { let d = 9; for (const c of this.camadas) d = min(d, c.d(x, y, z)); return d; };
    const nivel = nives.map(() => ({ V: { P: [], N: [], C: [], M: [], F: [], S: [], W: [], A: [] }, I: [] }));
    for (const p of partes) {
      const nv = p.V.P.length / 3, A = new Float32Array(nv * 7); for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++) { A[i * 7 + k] = p.V.N[i * 3 + k]; A[i * 7 + 3 + k] = p.V.C[i * 3 + k]; } A[i * 7 + 6] = p.V.M[i * 4 + 3] / 4; }
      const pos = new Float32Array(p.V.P), idx = new Uint32Array(p.I);
      nives.forEach((f, z) => {
        let I = idx; const cheio = p.rigida ? idx.length : min(idx.length, (p.alvo || 6000) * 3), alvo = Math.round(cheio * f / 3) * 3; if (!(p.rigida && z === 0) && idx.length > alvo) [I] = Simp.simplifyWithAttributes(idx, pos, 3, A, 7, [.35, .35, .35, .5, .5, .5, .4], null, alvo, z === 0 ? (p.erro || .02) : .08);
        const q = nivel[z], mapa = new Map(), b = q.V.P.length / 3; const J = Array.from(I, i => { if (!mapa.has(i)) { mapa.set(i, mapa.size); for (const [k, n] of [["P", 3], ["N", 3], ["C", 3], ["M", 4], ["F", 1], ["S", 4], ["W", 4]]) for (let a = 0; a < n; a++) q.V[k].push(p.V[k][i * n + a]); } return b + mapa.get(i); }); q.I.push(...J);
      });
    }
    for (const q of nivel) {
      const n = q.V.P.length / 3; if (process.env.RASCUNHO) { for (let i = 0; i < n; i++) q.V.A.push(1); continue; } for (let i = 0; i < n; i++) { const [x, y, z] = q.V.P.slice(i * 3, i * 3 + 3), N = q.V.N.slice(i * 3, i * 3 + 3), t = abs(N[1]) < .9 ? [0, 1, 0] : [1, 0, 0], X = [t[1] * N[2] - t[2] * N[1], t[2] * N[0] - t[0] * N[2], t[0] * N[1] - t[1] * N[0]], l = hypot(...X); X.forEach((v, a) => { X[a] = v / l; }); const Y = [N[1] * X[2] - N[2] * X[1], N[2] * X[0] - N[0] * X[2], N[0] * X[1] - N[1] * X[0]]; let luz = 0;
        for (const d of dirs) { const a = X[0] * d[0] + Y[0] * d[1] + N[0] * d[2], b = X[1] * d[0] + Y[1] * d[1] + N[1] * d[2], c = X[2] * d[0] + Y[2] * d[1] + N[2] * d[2]; let s = .02, v = 1; for (let k = 0; k < 7 && s < .55; k++) { const e = cena(x + N[0] * .012 + a * s, y + N[1] * .012 + b * s, z + N[2] * .012 + c * s); v = min(v, grampo(7 * e / s + .1, 0, 1)); if (v < .02) break; s += grampo(e, .03, .12); } luz += v; } q.V.A.push(luz / dirs.length); }
    }
    return nivel;
  }
  /* empacota: posições em 16 bits, normais e pesos em 8, tudo comprimido */
  arquivo(nives) {
    const lod = [], blocos = []; let esc = 0;
    for (const q of (this.nivel = this.gera(nives))) {
      const idx = new Uint32Array(q.I); const [mapa, un] = Enc.reorderMesh(idx, true, true), nv = un, V = q.V, novo = (T2, n) => new T2(nv * n), P = novo(Int16Array, 3), N = novo(Int8Array, 3), C = novo(Uint8Array, 4), M = novo(Uint8Array, 4), S = novo(Uint8Array, 4), W = novo(Uint8Array, 4), F = novo(Uint8Array, 1); if (!esc) esc = max(...V.P.map(abs)) * 1.02 || 1;
      for (let i = 0; i < V.P.length / 3; i++) { const j = mapa[i]; if (j > 4e9) continue; for (let a = 0; a < 3; a++) { P[j * 3 + a] = grampo(Math.round(V.P[i * 3 + a] / esc * 32767), -32767, 32767); N[j * 3 + a] = Math.round(V.N[i * 3 + a] * 127); C[j * 4 + a] = Math.round(sqrt(grampo(V.C[i * 3 + a], 0, 1)) * 255); } C[j * 4 + 3] = Math.round(V.A[i] * 255);
        for (let a = 0; a < 3; a++) M[j * 4 + a] = Math.round(grampo(V.M[i * 4 + a] / (a === 2 ? 4 : 1), 0, 1) * 255); M[j * 4 + 3] = V.M[i * 4 + 3]; F[j] = Math.round(grampo(V.F[i] / .2, 0, 1) * 255); let s = 0; for (let a = 0; a < 4; a++) { S[j * 4 + a] = V.S[i * 4 + a]; const w = Math.round(V.W[i * 4 + a] * 255); W[j * 4 + a] = w; s += w; } W[j * 4] += 255 - s; }
      const I = nv > 65535 ? idx : new Uint16Array(idx); lod.push({ nv, ni: I.length }); const canais = (a, n) => { const o = new a.constructor(a.length), l = a.length / n; for (let c = 0; c < n; c++) for (let i = 0; i < l; i++) o[c * l + i] = i ? a[i * n + c] - a[(i - 1) * n + c] : a[c]; return o; };
      const bytes = a => new Uint8Array(a.buffer, a.byteOffset, a.byteLength), d16 = a => { const o = canais(a, 3), u = bytes(o), l = o.length, r = new Uint8Array(l * 2); for (let i = 0; i < l; i++) { r[i] = u[i * 2]; r[l + i] = u[i * 2 + 1]; } return r; }, di = a => { const l = a.length, r = new Uint8Array(l * 2); let ant = 0; for (let i = 0; i < l; i++) { let x = a[i] - ant; ant = a[i]; x = (x << 1) ^ (x >> 31); r[i] = x & 255; r[l + i] = x >> 8 & 255; } return r; };
      blocos.push(d16(P), bytes(canais(N, 3)), bytes(canais(C, 4)), bytes(canais(M, 4)), bytes(canais(S, 4)), bytes(canais(W, 4)), bytes(canais(F, 1)), di(I));
    }
    const tot = blocos.reduce((s, b) => s + b.length, 0), u = new Uint8Array(tot); let k = 0; blocos.forEach(b => { u.set(b, k); k += b.length; }); const z = deflateSync(u, { level: 9 });
    return { id: this.id, esc: +esc.toFixed(5), ossos: this.ossos.map(o => [o.n, o.pai ? this.ix[o.pai] : -1, ...o.p.map(x => +x.toFixed(4))]), olhos: this.olhos, extra: this.extra || {}, lod, tam: tot, b: Buffer.from(z).toString("base64") };
  }
}
export { T };
