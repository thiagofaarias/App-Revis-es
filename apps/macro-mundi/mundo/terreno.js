/* Terreno: morros orgânicos (rocha, mato, neve) com ruído, janelas com relevo nas quatro faces e mudas de planta presas a uma peça. */
(() => {
  const { BufferGeometry, BufferAttribute, Color, MathUtils } = T3, S = Math.sin, C = Math.cos, PI = Math.PI, P = Kit.Peca.prototype, lerp = MathUtils.lerp, sv = MathUtils.smoothstep;
  /* ruído de valor em 3D, sempre igual para a mesma posição */
  const hs = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const vn = (x, y, z) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - a), v = f(y - b), w = f(z - c), k = (i, j) => lerp(hs(a, b + i, c + j), hs(a + 1, b + i, c + j), u); return lerp(lerp(k(0, 0), k(1, 0), v), lerp(k(0, 1), k(1, 1), v), w); };
  const fbm = (x, y, z) => vn(x, y, z) * .53 + vn(x * 2.1 + 7, y * 2.1, z * 2.1) * .28 + vn(x * 4.3, y * 4.3 + 3, z * 4.3) * .19;
  const crista = (x, y, z) => { const a = 1 - Math.abs(vn(x, y, z) * 2 - 1), b = 1 - Math.abs(vn(x * 2.2 + 5, y * 2.2, z * 2.2) * 2 - 1); return a * a * .68 + b * b * .32; };
  const cl = c => new Color(Kit.cor(c));
  /* pintores: recebem altura 0..1, inclinação (1 = deitado), ruído fino e a posição; devolvem cor e tipo de superfície */
  const PINTA = {
    costa: ["#8f8064", "#6e6350", "#6f9a3a", "#4c8a30"], granito: ["#9b9288", "#6f665d", "#6a8f42", "#4b7a34"], neve: ["#5d7482", "#41545f", "#f7fbfd", "#dce9f1"], fuji: ["#56739f", "#3b5480", "#fbfdff", "#dfeaf5"]
  };
  const pintor = (nome, lim) => { const [r1, r2, m1, m2] = PINTA[nome].map(cl), c = new Color(); return (t, ny, n, f, px, py, pz) => {
    if (nome === "costa" || nome === "granito") { const g = sv(ny + (n - .5) * .75, lim - .10, lim + .10); c.copy(r1).lerp(r2, sv(f, .30, .72)); if (g > .5) { c.copy(m1).lerp(m2, sv(n, .32, .66)); return [c, 6]; } return [c, 3]; }
    const linha = lim + (n - .5) * .34 + (f - .5) * .22, g = t > linha; if (g) c.copy(m1).lerp(m2, sv(f, .35, .8)); else c.copy(r1).lerp(r2, sv(f, .25, .75)); return [c, 3]; }; };
  /* o: x,y,z, h altura, rx/rz raios da base, q quão quadrado, perfil [[altura, raio]...], amp e esc do ruído, risca (sulcos), pinta, lim */
  P.morro = function (o) {
    const n = o.n || 48, m = o.m || 20, q = o.q || 2, amp = o.amp ?? .14, esc = o.esc || 1.1, pf = o.perfil, sd = o.seed || 0, cor = pintor(o.pinta || "costa", o.lim ?? .45), pos = [], I = [];
    const raio = t => { let i = 0; while (i < pf.length - 2 && t > pf[i + 1][0]) i++; const [a, ra] = pf[i], [b, rb] = pf[i + 1]; return lerp(ra, rb, sv(t, a, b) * .5 + MathUtils.clamp((t - a) / (b - a), 0, 1) * .5); };
    const ponto = (a, t) => { const c = C(a), s = S(a), k = Math.pow(Math.pow(Math.abs(c), q) + Math.pow(Math.abs(s), q), -1 / q), r = raio(t), x = c * k * r * o.rx, z = s * k * r * o.rz, y = t * o.h, ruido = o.crista ? crista(x * esc + sd, y * esc * .55, z * esc + sd) - .42 : fbm(x * esc + sd, y * esc * (o.risca || 1), z * esc) - .5, d = amp * 2 * ruido * Math.min(1, r * 3 + .15); return [x + c * k * d * o.rx * .5, y + (t > .03 ? d * (o.vert ?? .35) : 0), z + s * k * d * o.rz * .5]; };
    for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) pos.push(...ponto(i / n * 2 * PI, j / m)); const topo = n * (m + 1); pos.push(0, o.h * (o.topo || 1) + amp * .3, 0);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n, c = a + n, d = b + n; I.push(a, c, b, b, c, d); } for (let i = 0; i < n; i++) I.push(m * n + i, topo, m * n + (i + 1) % n);
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal.array, k = topo + 1, vc = new Float32Array(k * 3), vt = new Uint8Array(k);
    for (let i = 0; i < k; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], [c, t] = cor(y / o.h, N[i * 3 + 1], fbm(x * 1.7 + sd, y * 1.7, z * 1.7), o.crista ? crista(x * esc + sd, y * esc * .55, z * esc + sd) : fbm(x * 3.1, y * (o.risca ? .5 : 3.1), z * 3.1 + sd), x, y, z); vc[i * 3] = c.r; vc[i * 3 + 1] = c.g; vc[i * 3 + 2] = c.b; vt[i] = t; }
    this.poe(g, "#ffffff", { x: o.x, y: o.y, z: o.z, ry: o.ry, r: .94, tex: 3, vc, vt }); return (a, t) => { const u = ponto(a, t), G = (o.ry || 0) * PI / 180; return [(o.x || 0) + u[0] * C(G) + u[2] * S(G), (o.y || 0) + u[1], (o.z || 0) - u[0] * S(G) + u[2] * C(G)]; };
  };
  /* muda: planta de verdade presa a uma peça parada (entra na mata depois que a peça vai para o lugar) */
  P.muda = function (k, x, y, z, s = 1, cor) { const v = new T3.Vector3(x, y, z); if (this.base) v.applyMatrix4(this.base); (this.mudas = this.mudas || []).push([k, v, s, cor]); return this; };
  /* janelas com relevo: vidro no fundo, montantes e peitoris saltando; quatro faces. W, D = medidas da parede */
  P.fachada = function (W, h, D, x, y, z, nx, ny, o = {}) {
    const muro = cl(o.muro || "#e9e3d4"), claro = "#" + muro.clone().lerp(cl("branco"), .28).getHexString(), v = o.vidro || "#3a6f96", k = o.k || .62, mt = o.mt ?? .05, nz = Math.max(1, Math.round(nx * D / W)), ch = h / ny;
    [[W, D, nx, 0], [D, W, nz, 90]].forEach(([L, E, n, ry]) => [1, -1].forEach(s => { const cw = L / n, c = C(ry * PI / 180), q = S(ry * PI / 180), em = (u, w) => ({ x: x + u * c + w * q, z: z + u * -q + w * c });
      for (let i = 0; i < n; i++) for (let j = 0; j < ny; j++) { const r = hs(i + 3, j + 11, n * 7 + s + ry), a = em(-L / 2 + (i + .5) * cw, s * (E / 2 + .004)); this.cx(cw * k, ch * k, .02, r > .82 ? "#cfe3ec" : v, { ...a, ry, y: y + (j + .5) * ch - ch * k / 2, b: 0, r: .10, m: .2, tex: 8, l: o.aceso ?? (r < .30 ? .9 : .10) }); }
      if (mt) { for (let i = 0; i <= n; i++) this.cx(cw * (1 - k) * .62, h, mt, claro, { ...em(-L / 2 + Math.min(L - .02, Math.max(.02, i * cw)), s * (E / 2 + mt * .3)), ry, y, b: 0, r: .8 }); for (let j = 0; j < ny; j++) this.cx(L, ch * (1 - k) * .30, mt * 1.2, claro, { ...em(0, s * (E / 2 + mt * .25)), ry, y: y + (j + .5) * ch - ch * k / 2 - ch * (1 - k) * .30, b: 0, r: .8 }); } })); return this;
  };
  window.Terreno = { vn, fbm, crista };
})();
