/* Gente: abre os bonecos da oficina, monta esqueleto, pele e pelo, e anima tudo por simulação:
   pé que planta no chão, joelho e cotovelo por cinemática inversa, olhar que chega antes da cabeça, rosto e partes soltas com mola. */
window.Gente = (() => {
  const { Vector3, Quaternion, Matrix4, Euler, Group, Bone, Skeleton, SkinnedMesh, BufferGeometry, BufferAttribute, InstancedBufferGeometry, InstancedBufferAttribute, Color, Sphere } = T3;
  const S = Math.sin, C = Math.cos, PI = Math.PI, G = PI / 180, X = { modelos: {}, atores: [] }, preso = (x, a, b) => x < a ? a : x > b ? b : x, suave = (a, b, x) => { const t = preso((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mist = (a, b, t) => a + (b - a) * t, voltaPI = a => Math.atan2(S(a), C(a));

  /* ---------- leitura do arquivo gerado ---------- */
  function abre(id) {
    if (X.modelos[id]) return X.modelos[id]; const d = window.Elenco[id], bin = atob(d.b), z = new Uint8Array(bin.length); for (let i = 0; i < z.length; i++) z[i] = bin.charCodeAt(i); const u = T3.inflateSync(z, { out: new Uint8Array(d.tam) }); let k = 0;
    const lod = d.lod.map(({ nv, ni }) => {
      const canais = n => { const r = new Uint8Array(nv * n); for (let c = 0; c < n; c++) { let a = 0; for (let i = 0; i < nv; i++) { a = a + u[k++] & 255; r[i * n + c] = a; } } return r; };
      const P = new Float32Array(nv * 3); { const l = nv * 3; for (let c = 0; c < 3; c++) { let a = 0; for (let i = 0; i < nv; i++) { const j = c * nv + i; a = (a + (u[k + j] | u[k + l + j] << 8)) << 16 >> 16; P[i * 3 + c] = a / 32767 * d.esc; } } k += l * 2; }
      const N = new Int8Array(canais(3).buffer), c8 = canais(4), m8 = canais(4), Si = canais(4), W = canais(4), f8 = canais(1), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); { let a = 0; for (let i = 0; i < ni; i++) { const v = u[k + i] | u[k + ni + i] << 8; a = a + ((v >>> 1) ^ -(v & 1)) & 65535; I[i] = a; } k += ni * 2; }
      const N4 = new Int8Array(nv * 4), col = new Uint16Array(nv * 4), M = new Float32Array(nv * 4), O = new Float32Array(nv), F = new Float32Array(nv); let temPelo = false;
      for (let i = 0; i < nv; i++) { for (let c = 0; c < 3; c++) { N4[i * 4 + c] = N[i * 3 + c]; const q = c8[i * 4 + c] / 255; col[i * 4 + c] = q * q * 65535; M[i * 4 + c] = m8[i * 4 + c] / 255 * (c === 2 ? 4 : 1); } M[i * 4 + 3] = m8[i * 4 + 3]; O[i] = c8[i * 4 + 3] / 255; F[i] = f8[i] / 255 * .2; if (f8[i]) temPelo = true; }
      const poe = g => { g.setAttribute("position", new BufferAttribute(P, 3)); g.setAttribute("normal", new BufferAttribute(N4, 4, true)); g.setAttribute("color", new BufferAttribute(col, 4, true)); g.setAttribute("aM", new BufferAttribute(M, 4)); g.setAttribute("aO", new BufferAttribute(O, 1)); g.setAttribute("skinIndex", new BufferAttribute(Si, 4)); g.setAttribute("skinWeight", new BufferAttribute(W, 4, true)); g.boundingSphere = new Sphere(new Vector3(0, 1, 0), 3); return g; };
      const geo = poe(new BufferGeometry()); geo.setIndex(new BufferAttribute(I, 1)); const r = { geo };
      if (temPelo) { const J = []; for (let i = 0; i < ni; i += 3) if (F[I[i]] + F[I[i + 1]] + F[I[i + 2]] > .006) J.push(I[i], I[i + 1], I[i + 2]); r.F = F; r.J = new Uint16Array(J); r.poe = poe; }
      return r;
    });
    delete d.b; return X.modelos[id] = { id, d, lod, ix: Object.fromEntries(d.ossos.map((o, i) => [o[0], i])) };
  }
  const cascas = {}; function geoPelo(mod, q, n) { const k = mod.id + n; if (cascas[k]) return cascas[k]; const g = q.poe(new InstancedBufferGeometry()); g.setAttribute("aF", new BufferAttribute(q.F, 1)); g.setIndex(new BufferAttribute(q.J, 1)); g.setAttribute("aS", new InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => (i + 1) / n), 1)); g.instanceCount = n; return cascas[k] = g; }

  /* ---------- mola de segunda ordem, com passo exato e estável ---------- */
  class Mola { constructor(x = 0, f = 3, z = .8) { this.x = this.a = x; this.v = 0; this.f = f; this.z = z; }
    anda(dt) { const w = 2 * PI * this.f, k = 1 + 2 * dt * this.z * w, h = dt * w * w, d = 1 / (k + dt * h); this.v = (this.v + h * (this.a - this.x)) * d; this.x += dt * this.v; return this.x; } ja() { this.x = this.a; this.v = 0; } }
  const trio = (v, f, z) => v.map(x => new Mola(x, f, z));

  const _a = new Vector3(), _b = new Vector3(), _c = new Vector3(), _d = new Vector3(), _e = new Vector3(), _q = new Quaternion(), _r = new Quaternion(), _m = new Matrix4(), _eu = new Euler();
  const base3 = (dir, polo, sai) => { const x = _a.copy(dir).normalize(), z = _b.copy(polo).addScaledVector(x, -polo.dot(x)).normalize(), y = _c.crossVectors(z, x); return sai.setFromRotationMatrix(_m.makeBasis(x, y, z)); };

  class Ator {
    constructor(id, o = {}) {
      const mod = this.mod = abre(id), D = mod.d, nb = D.ossos.length; this.id = id; this.g = new Group(); this.jeito = { balanco: 1, passo: 1, ginga: 1, braco: 1, pressa: 1, molho: 1, ...(o.jeito || {}) }; this.esc = o.esc || 1; this.ix = mod.ix;
      this.ossos = D.ossos.map(([n]) => { const b = new Bone(); b.name = n; return b; }); D.ossos.forEach(([, p, x, y, z], i) => { const b = this.ossos[i]; if (p < 0) b.position.set(x, y, z); else { const q = D.ossos[p]; b.position.set(x - q[2], y - q[3], z - q[4]); this.ossos[p].add(b); } });
      this.pai = D.ossos.map(q => q[1]); this.off = this.ossos.map(b => b.position.clone()); this.rest = D.ossos.map(q => new Vector3(q[2], q[3], q[4])); this.Q = this.ossos.map(() => new Quaternion()); this.P = this.ossos.map(() => new Vector3());
      this.g.add(this.ossos[0]); this.g.updateMatrixWorld(true); this.esq = new Skeleton(this.ossos);
      const ol = D.olhos, u = { uOlhoE: { value: new Vector3(...ol.E) }, uOlhoD: { value: new Vector3(...ol.D) }, uIris: { value: new Color(ol.iris) }, uPupila: { value: new T3.Vector2(ol.ir, ol.pup) }, uVento: { value: new Vector3() } }; this.u = u;
      this.mat = Materia.cria({ gente: true, u }); this.matP = Materia.cria({ gente: true, casca: true, u, base: { alphaToCoverage: true } }); this.nivel = -1; this.lod(o.lod ?? 0); X.atores.push(this);
      /* pose: cada parâmetro é uma mola, então nenhum gesto começa ou termina seco */
      const c = this.c = { tronco: trio([0, 0, 0], 2.6, .72), barr: trio([0, 0, 0], 2.8, .7), peito: trio([0, 0, 0], 3, .72), cab: trio([0, 0, 0], 2.7, .78), qp: trio([0, 0, 0], 3, .85), maoE: trio([0, 0, 0], 2.7, .74), maoD: trio([0, 0, 0], 2.7, .74), punE: trio([0, 0, 0], 4, .8), punD: trio([0, 0, 0], 4, .8), cotE: trio([.55, -.5, -.8], 2.4, .85), cotD: trio([-.55, -.5, -.8], 2.4, .85), omb: trio([0, 0, 0], 3.5, .7), ded: trio([.35, .35, 0], 6, .85), olho: trio([0, 0, 0], 9, .9), boca: trio([0, .15, 0], 9, .8), sobr: trio([0, 0, 0], 7, .75), palp: trio([0, 0, 0], 12, .9), pulo: trio([0, 0, 0], 5, .6) };
      this.lista = Object.values(c).flat(); const R = n => this.rest[this.ix[n]]; this.R = R;
      this.memb = {}; for (const [s, L] of [[1, "E"], [-1, "D"]]) for (const [n, a, b, f, polo] of [["bra", "braco", "ante", "mao", [0, 0, -1]], ["per", "coxa", "canela", "pe", [0, 0, 1]]]) { const A = R(a + L), B = R(b + L), F = R(f + L), d1 = B.clone().sub(A), d2 = F.clone().sub(B), p = new Vector3(...polo); this.memb[n + L] = { a: this.ix[a + L], b: this.ix[b + L], f: this.ix[f + L], la: d1.length(), lb: d2.length(), r1: base3(d1, p, new Quaternion()).invert(), r2: base3(d2, p, new Quaternion()).invert() }; }
      this.per0 = this.memb.perE.la + this.memb.perE.lb; this.pos = new Vector3(); this.yaw = 0; this.vYaw = 0; this.alvoYaw = 0; this.v = 0; this.fase = 0; this.anda = null; this.vel = new Vector3(); this.velA = new Vector3();
      this.larg = Math.abs(R("peE").x) * 1.02; this.tornz = R("peE").z; this.altPe = R("peE").y; this.bola = R("pontaE").z - R("peE").z; this.pes = [1, -1].map(s => ({ s, p: new Vector3(), yaw: 0, de: new Vector3(), yde: 0, t: -1, dur: .3, pit: 0, alt: 0, solto: false }));
      this.t = Math.random() * 50; this.tg = 0; this.gesto = "nada"; this.pisca = 1 + Math.random() * 3; this.fPis = -1; this.sac = [0, 0]; this.tSac = 0; this.peso = 1; this.tPeso = 3; this.y0 = 0; this.salto = 0; this.fala = 0;
      this.soltas = []; const solta = (n, ponta, f, z, max) => { if (n in this.ix) this.soltas.push({ i: this.ix[n], pt: new Vector3(...ponta), f, z, max, x: null, v: new Vector3() }); }; const o1 = R("orelhaE"), oz = D.extra.orelha || [.05, .12, 0]; solta("orelhaE", oz, 5.5, .22, .5); solta("orelhaD", [-oz[0], oz[1], oz[2]], 5.5, .22, .5); solta("quepe", [0, .25, 0], 9, .4, .07); for (const e of D.extra.soltas || []) solta(...e);
      for (let i = 0; ("rabo" + i) in this.ix; i++) { const prox = this.ix["rabo" + (i + 1)], p = prox !== undefined ? this.off[prox].toArray() : this.off[this.ix["rabo" + i]].clone().multiplyScalar(i ? 1 : .3).toArray(); if (prox !== undefined || i) solta("rabo" + i, p, D.extra.rabo?.[0] || 3, D.extra.rabo?.[1] || .3, D.extra.rabo?.[2] || .6); } void o1;
      this.maoSolta();
    }
    lod(n) { n = Math.min(n, this.mod.lod.length - 1); if (n === this.nivel) return; this.nivel = n; const q = this.mod.lod[n]; if (!this.m) { this.m = new SkinnedMesh(q.geo, this.mat); this.m.frustumCulled = false; this.m.castShadow = this.m.receiveShadow = true; this.g.add(this.m); this.m.bind(this.esq, new Matrix4()); } else this.m.geometry = q.geo; if (this.pl) this.pl.visible = n === 0 && this.nCasca > 0; }
    pelo(n) { this.nCasca = n; const q = this.mod.lod[0]; if (!q.F) return; if (!n) { if (this.pl) this.pl.visible = false; return; } const g = geoPelo(this.mod, q, n); if (!this.pl) { this.pl = new SkinnedMesh(g, this.matP); this.pl.frustumCulled = false; this.pl.receiveShadow = true; this.pl.renderOrder = 2; this.g.add(this.pl); this.pl.bind(this.esq, new Matrix4()); } else this.pl.geometry = g; this.pl.visible = this.nivel === 0; }
    /* põe parado num lugar */
    ja(x, y, z, yaw) { this.pos.set(x, y, z); this.y0 = y; this.yaw = this.alvoYaw = yaw; this.vYaw = 0; this.v = 0; this.anda = null; this.pes.forEach(f => { this.lugarPe(f, f.p); f.yaw = yaw; f.t = -1; f.alt = f.pit = 0; }); this.lista.forEach(m => m.ja()); this.soltas.forEach(s => { s.x = null; }); this.vel.set(0, 0, 0); this.velA.set(0, 0, 0); }
    lugarPe(f, sai, yaw = this.yaw, px = this.pos.x, pz = this.pos.z) { const x = f.s * this.larg * this.esc, z = this.tornz * this.esc; return sai.set(px + C(yaw) * x + S(yaw) * z, this.y0, pz - S(yaw) * x + C(yaw) * z); }
    /* segue um caminho: p(s, sai) dá o ponto a s metros do início */
    vai(cam, chega) { this.anda = { ...cam, s: 0 }; this.chega = chega; if (this.v < .1) { const at = this.pes.map(f => { this.anda.p(.2, _a); return -(f.p.x * (_a.x - this.pos.x) + f.p.z * (_a.z - this.pos.z)); }); const k = at[0] > at[1] ? 0 : 1; this.fase = k === 0 ? .62 : .12; } }
    faz(g, o = {}) { if (g !== this.gesto || o.novo !== false) { this.gesto = g; this.tg = 0; this.sorte = Math.random(); this.fezSalto = false; } this.alvo = o.alvo ?? this.alvo; }

    /* ---------- um quadro ---------- */
    passo(dt, t) {
      if (dt <= 0) dt = 1e-4; const c = this.c, P = this.P, Q = this.Q, ix = this.ix, J = this.jeito, calmo = Motor.calmo, e = this.esc; this.t += dt; this.tg += dt; const T = this.t;
      if (this.voo) this.voar(dt); else this.locomove(dt); const vo = this.vo = X.damp(this.vo || 0, this.voo ? this.voo.k : 0, 7, dt); const w = this.w = X.damp(this.w || 0, this.v > .15 ? preso(this.v / .9, .35, 1) : 0, 9, dt), vn = this.v / e, f = this.fase * 2 * PI, corre = suave(1.7, 2.6, vn);
      /* postura de base: respiração e troca de peso */
      const resp = S(T * 1.75), ruA = S(T * .53) + S(T * .91 + 2), ruB = S(T * .47 + 1) + S(T * 1.03); if ((this.tPeso -= dt) < 0) { this.tPeso = 3.5 + Math.random() * 4; this.peso *= -1; } const ps = this.peso * (1 - w) * (calmo ? 0 : 1);
      const p = { tronco: [.02, 0, 0], barr: [.01 * resp, 0, -.035 * ps], peito: [-.018 * resp, 0, -.03 * ps], cab: [.012 * ruA, .02 * ruB, .03 * ps], qp: [.028 * ps, 0, 0], maoE: null, maoD: null, punE: [0, 0, 0], punD: [0, 0, 0], cotE: [.55, -.35, -.8], cotD: [-.55, -.35, -.8], omb: [.018 * resp, 0, 0], ded: [.42, .42, 0], boca: [.05, .45, 0], sobr: [.3, -.12, 0], palp: [0, 0, 0], olha: null, pup: 1 };
      if (calmo) { p.barr[0] = p.peito[0] = 0; p.cab = [0, 0, 0]; }
      this.rege(p, dt, T); this.p = p;
      /* tronco no passo: o quadril gira com a perna da frente e o peito compensa */
      if (vo > .01) this.asas(p, vo, dt);
      const g1 = J.ginga * w, cf = C(f), sf = S(f); p.tronco[0] += w * (.05 + .05 * vn) + preso(this.acel || 0, -4, 4) * .022; p.tronco[1] += -cf * .13 * g1; p.tronco[2] += sf * .055 * g1 * J.balanco - this.vYaw * .035 * w; p.barr[1] += cf * .1 * g1; p.barr[2] += -sf * .06 * g1 * J.balanco; p.peito[1] += cf * .17 * g1; p.peito[2] += -sf * .03 * g1; p.cab[1] += -cf * .12 * g1; p.cab[0] += -w * .04; p.qp[0] += sf * .035 * g1 * J.balanco;
      const fc = this.fase - mist(.06, .2, corre); p.qp[1] += -C(fc * 4 * PI) * (.012 + .012 * vn) * w * J.balanco - w * .012;
      for (const s of [1, -1]) { const L = s > 0 ? "E" : "D", k = "mao" + L; if (!p[k]) { p[k] = this.repouso(s, p); const fr = -s * cf * w * J.braco; p[k][2] += fr * (.09 + .07 * vn) + w * .03 + corre * .1; p[k][1] += Math.abs(fr) * .035 + corre * .1 + (fr > 0 ? fr * .06 : 0); p[k][0] -= s * w * .02; } }
      const aplica = (nome, v) => { for (let i = 0; i < 3; i++) c[nome][i].a = v[i]; }; for (const n of ["tronco", "barr", "peito", "cab", "qp", "maoE", "maoD", "punE", "punD", "cotE", "cotD", "omb", "ded", "boca", "sobr"]) aplica(n, p[n]);
      this.rosto(dt, T, p); const n = Math.max(1, Math.ceil(dt / .012)); for (let i = 0; i < n; i++) for (const m of this.lista) m.anda(dt / n);

      /* raiz e coluna */
      const q = (n, x, y, z, ord = "YXZ") => { const i = ix[n]; _q.setFromEuler(_eu.set(x, y, z, ord)); const pa = this.pai[i]; Q[i].copy(Q[pa]).multiply(_q); P[i].copy(this.off[i]).applyQuaternion(Q[pa]).add(P[pa]); return i; }, v3 = n => c[n].map(m => m.x);
      this.pular(dt); Q[0].identity(); P[0].set(0, 0, 0); const qp = v3("qp"), tr = v3("tronco"), am = this.am || 0, iq = ix.quadril; P[iq].copy(this.off[iq]); P[iq].x += qp[0]; P[iq].y += qp[1] - am + this.salto; P[iq].z += qp[2];
      /* o quadril desce o que for preciso para as duas pernas alcançarem o chão */
      Q[iq].setFromEuler(_eu.set(tr[0], tr[1], tr[2], "YXZ")); let falta = 0; for (const f2 of this.pes) { const L = f2.s > 0 ? "E" : "D", mb = this.memb["per" + L]; _a.copy(this.off[ix["coxa" + L]]).applyQuaternion(Q[iq]).add(P[iq]); this.peLocal(f2, _b); const dx = _a.x - _b.x, dz = _a.z - _b.z, al = (mb.la + mb.lb) * .992, h2 = al * al - dx * dx - dz * dz, teto = _b.y + Math.sqrt(Math.max(.02, h2)); if (_a.y > teto) falta = Math.max(falta, _a.y - teto); } falta *= 1 - (this.vo || 0); this.falta = X.damp(this.falta || 0, falta, falta > (this.falta || 0) ? 24 : 9, dt); P[iq].y -= this.falta;
      const om = c.omb[0].x, b1 = v3("barr"), b2 = v3("peito"), b3 = v3("cab"), jig = this.jig || (this.jig = new Mola(0, 3.6, .22)); jig.a = -preso(P[iq].y - (this.yq ?? P[iq].y), -.05, .05) / dt * .02; this.yq = P[iq].y; for (let i = 0; i < n; i++) jig.anda(dt / n);
      q("barriga", b1[0], b1[1], b1[2]); P[ix.barriga].y += calmo ? 0 : jig.x * .5 * J.molho; q("peito", b2[0], b2[1], b2[2]); q("pescoco", b3[0] * .4, b3[1] * .4, b3[2] * .4); const ic = q("cabeca", b3[0] * .6, b3[1] * .6, b3[2] * .6);

      /* pernas */
      for (const f2 of this.pes) { const L = f2.s > 0 ? "E" : "D", mb = this.memb["per" + L]; _a.copy(this.off[mb.a]).applyQuaternion(Q[iq]).add(P[iq]); P[mb.a].copy(_a); this.peLocal(f2, _d); const ry = voltaPI(f2.yaw - this.yaw), jo = _e.set(S(ry * .7) + f2.s * .16, 0, C(ry * .7)); this.dobra(mb, _d, jo); _q.setFromEuler(_eu.set(f2.pit, ry + f2.s * .1, 0, "YXZ")); Q[mb.f].copy(_q); P[mb.f].copy(_d); const ip = ix["ponta" + L]; q("ponta" + L, f2.pit > 0 ? -f2.pit * .85 : 0, 0, 0); void ip; }
      /* braços */
      for (const [s, L] of [[1, "E"], [-1, "D"]]) { const mb = this.memb["bra" + L], io = q("ombro" + L, 0, 0, s * (om * 2 + c.omb[s > 0 ? 1 : 2].x)); P[mb.a].copy(this.off[mb.a]).applyQuaternion(Q[io]).add(P[io]); const ip = ix.peito, h = v3("mao" + L); _d.set(h[0], h[1], h[2]).sub(this.rest[ip]).applyQuaternion(Q[ip]).add(P[ip]); const k = v3("cot" + L); _e.set(k[0], k[1], k[2]).applyQuaternion(Q[ip]); this.dobra(mb, _d, _e); const m = v3("pun" + L); q("mao" + L, m[0], m[1], m[2], "XYZ"); const cu = c.ded[s > 0 ? 0 : 1].x; q("dedos" + L, cu * .9 - .25, 0, -s * cu * 1.05); q("polegar" + L, -cu * .5, 0, -s * cu * .3); }
      /* rosto */
      const oy = c.olho[0].x, ox = c.olho[1].x, oa = this.mod.d.extra.abre || [50, 40], so = c.sobr.map(m => m.x), bo = c.boca.map(m => m.x), pl = c.palp.map(m => m.x), pis = this.vPis || 0; q("mandibula", preso(bo[0], 0, 1) * .42, 0, 0); q("focinho", 0, 0, 0);
      for (const [s, L] of [[1, "E"], [-1, "D"]]) { q("olho" + L, ox, oy, 0); const ps2 = Math.max(pis, preso(pl[0], -.25, 1)), pi = Math.max(pis, preso(pl[1], 0, 1)); q("palpS" + L, ps2 * oa[0] * G + (ox > 0 ? ox * .36 : ox * .7) * (1 - pis), oy * .3, -s * so[2] * .2); q("palpI" + L, -pi * oa[1] * G + ox * .3 * (1 - pis), oy * .3, 0); q("sobr" + L, 0, 0, s * so[1] * .5); P[ix["sobr" + L]].add(_a.set(0, so[0] * .034 + (s > 0 ? so[2] : -so[2]) * .02, 0).applyQuaternion(Q[ic])); const ib = q("boca" + L, 0, 0, s * bo[1] * .25); P[ib].add(_a.set(s * bo[1] * .02, bo[1] * .034 - bo[0] * .008, -Math.abs(bo[1]) * .012).applyQuaternion(Q[ic])); }
      for (const n2 of ["orelhaE", "orelhaD", "quepe"]) q(n2, 0, 0, 0); if (p.orelha) for (const [s, L] of [[1, "E"], [-1, "D"]]) q("orelha" + L, p.orelha[0], 0, s * p.orelha[1]);
      for (let i = 0; ("rabo" + i) in ix; i++) { const rb = p.rabo || this.mod.d.extra.pRabo; q("rabo" + i, 0, 0, 0); if (rb) { _q.setFromEuler(_eu.set(rb[0] + (rb[3] || 0) * S(T * 1.3 - i * .7), rb[1] + S(T * .9 - i * .55) * (rb[2] || 0), 0)); Q[ix["rabo" + i]].multiply(_q); } }
      if (this.fimPose) this.fimPose(dt, T, q);
      this.balanca(dt, n);

      /* escreve no esqueleto */
      for (let i = 0; i < this.ossos.length; i++) { const b = this.ossos[i], pa = this.pai[i]; if (pa < 0) { b.position.copy(P[i]); b.quaternion.copy(Q[i]); } else { _q.copy(Q[pa]).invert(); b.quaternion.copy(_q).multiply(Q[i]); b.position.copy(P[i]).sub(P[pa]).applyQuaternion(_q); } }
      this.g.position.copy(this.pos); this.g.rotation.y = this.yaw; const sq = this.achata || 0; this.g.scale.set(e * (1 + sq * .5), e * (1 - sq), e * (1 + sq * .5));
      const ve = this.u.uVento.value; if (this.nCasca) { _a.copy(this.vel).multiplyScalar(-.16).applyAxisAngle(_b.set(0, 1, 0), -this.yaw); _a.y -= this.vSalto * .06 || 0; _a.x += S(T * 1.1) * .12; _a.z += S(T * .8 + 1) * .08; _a.clampLength(0, .8); ve.lerp(_a, 1 - Math.exp(-dt * 7)); } this.u.uPupila.value.y = X.damp(this.u.uPupila.value.y, this.mod.d.olhos.pup * p.pup, 5, dt);
    }
    repouso(s) { const L = s > 0 ? "E" : "D", b = this.R("braco" + L), mb = this.memb["bra" + L], q = this.mod.d.extra.repouso || [.17, .92, .07]; return [b.x + s * q[0] * (mb.la + mb.lb), b.y - (mb.la + mb.lb) * q[1], b.z + q[2]]; }
    maoSolta() { for (const s of [1, -1]) this.repouso(s).forEach((v, i) => { const m = this.c[s > 0 ? "maoE" : "maoD"][i]; m.a = m.x = v; }); }
    /* cinemática inversa de dois ossos: alvo e lado para onde o joelho ou cotovelo aponta */
    dobra(mb, alvo, polo) {
      const Q = this.Q, P = this.P, A = P[mb.a], d = new Vector3().subVectors(alvo, A), l = preso(d.length(), .05, (mb.la + mb.lb) * .998); d.normalize(); const pl = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(), ca = preso((mb.la ** 2 + l * l - mb.lb ** 2) / (2 * mb.la * l), -1, 1), sa = Math.sqrt(1 - ca * ca), u = d.clone().multiplyScalar(ca * mb.la).addScaledVector(pl, sa * mb.la);
      P[mb.b].copy(A).add(u); const fim = _d2.copy(A).addScaledVector(d, l), v = fim.clone().sub(P[mb.b]); base3(u, pl, Q[mb.a]).multiply(mb.r1); base3(v, pl, Q[mb.b]).multiply(mb.r2); P[mb.f].copy(fim); alvo.copy(fim);
    }
    peLocal(f, sai) { const e = this.esc, dx = (f.p.x - this.pos.x) / e, dz = (f.p.z - this.pos.z) / e, c = C(this.yaw), s = S(this.yaw); sai.set(c * dx - s * dz, (f.p.y - this.pos.y) / e + this.altPe + f.alt + this.salto * (this.noAr ? 1 : 0), s * dx + c * dz); { /* o pé rola sobre a ponta ao sair e sobre o calcanhar ao chegar */ const b = f.pit > 0 ? this.bola : -this.bola * .55, h = this.altPe - .02, sp = S(f.pit), cp = C(f.pit), rz = b - (b * cp - h * sp), ry = -(-b * sp - h * cp) - h, yr = f.yaw - this.yaw; sai.x += S(yr) * rz; sai.z += C(yr) * rz; sai.y += ry; } if (this.noAr) { sai.x *= .8; sai.z -= this.salto * .25; } if (this.vo > .01) { const iq = this.ix.quadril, L = f.s > 0 ? "E" : "D"; _c.copy(this.off[this.ix["coxa" + L]]); _c.y -= this.per0 * .8; _c.z -= this.per0 * .25; _c.applyQuaternion(this.Q[iq]).add(this.P[iq]); sai.lerp(_c, preso(this.vo * 1.25, 0, 1)); } return sai; }

    /* ---------- pernas: velocidade, fase e pé plantado ---------- */
    locomove(dt) {
      const e = this.esc, J = this.jeito, A = this.anda, v0 = this.v; let yaw = this.alvoYaw; _a.copy(this.pos);
      if (A) {
        const falta = A.L - A.s, vm = (A.v || 1.6) * J.pressa; this.v = Motor.calmo ? 99 : Math.min(this.v + 4.2 * dt, vm, Math.sqrt(2 * 3.4 * Math.max(0, falta)) + .05); A.s = Math.min(A.L, A.s + this.v * dt); A.p(A.s, this.pos); this.pos.y = this.y0; if (falta > .12) { A.p(Math.min(A.L, A.s + .22), _b); yaw = Math.atan2(_b.x - this.pos.x, _b.z - this.pos.z); }
        if (falta < .012 || Motor.calmo) { this.anda = null; this.v = 0; if (Motor.calmo) this.pes.forEach(f => { this.lugarPe(f, f.p, this.alvoYaw); f.yaw = this.alvoYaw; }); const f = this.chega; this.chega = null; f && f(this); }
      } else this.v = Math.max(0, this.v - 8 * dt);
      const dy = voltaPI(yaw - this.yaw), w0 = 11, ac = dy * w0 * w0 * .5 - this.vYaw * w0 * 1.5; this.vYaw = preso(this.vYaw + ac * dt, -6.5, 6.5); this.yaw += this.vYaw * dt; if (Motor.calmo) { this.yaw = yaw; this.vYaw = 0; }
      _b.subVectors(this.pos, _a).divideScalar(Math.max(dt, 1e-3)); this.vel.lerp(_b, 1 - Math.exp(-dt * 14)); this.acel = X.damp(this.acel || 0, (this.v - v0) / dt / e, 8, dt);
      const vn = this.v / e, anda = !!this.anda && this.v > .05, duty = this.duty = mist(.62, .44, suave(1.6, 2.7, vn)), per = this.memb.perE.la + this.memb.perE.lb, ciclo = per * (.92 + .52 * vn) * J.passo * e; if (anda) this.fase = (this.fase + this.v * dt / ciclo) % 1;
      this.pes.forEach((f, k) => {
        if (anda) {
          const u = (this.fase + k * .5) % 1; if (u < duty) { if (f.t >= 0) { f.p.copy(f.para); f.yaw = f.ypara; f.t = -1; } const sai = suave(duty - .2, duty, u), cai = 1 - suave(0, .13, u); f.pit = sai * (.55 + .12 * vn) - cai * .24 * Math.min(1, vn); f.alt = 0; }
          else { const q = (u - duty) / (1 - duty); if (f.t < 0) { f.t = 0; f.de.copy(f.p); f.yde = f.yaw; f.para = f.para || new Vector3(); } const s2 = Math.min(this.anda.L, this.anda.s + (1 - q) * (1 - duty) * ciclo + duty * ciclo * .5); this.anda.p(s2, _c); const fim = s2 >= this.anda.L - .001; this.anda.p(Math.max(0, s2 - .15), _d); const y2 = fim && this.anda.L - this.anda.s < ciclo * .4 ? this.alvoYaw : Math.atan2(_c.x - _d.x, _c.z - _d.z); this.lugarPe(f, f.para, y2, _c.x, _c.z); f.ypara = y2;
            const h = suave(0, 1, q); f.p.lerpVectors(f.de, f.para, h * .85 + q * .15); f.yaw = f.yde + voltaPI(f.ypara - f.yde) * h; f.alt = S(PI * Math.pow(q, .8)) * (.075 + .055 * vn) * (this.jeito.alto || 1); f.pit = mist(.62, -.26, suave(0, .75, q)); f.t = q; f.dur = 0; }
        } else {                                                                              // parado: corrige um pé por vez
          this.lugarPe(f, _c); const o = this.pes[1 - k], longe = Math.hypot(f.p.x - _c.x, f.p.z - _c.z) / e, gira = Math.abs(voltaPI(f.yaw - this.yaw));
          if (f.t < 0) { f.alt = 0; f.pit = X.damp(f.pit, 0, 14, dt); if ((longe > .055 || gira > .34) && o.t < 0 && !this.noAr) { f.t = 0; f.dur = .27; f.de.copy(f.p); f.yde = f.yaw; f.para = f.para || new Vector3(); } } else if (!f.dur) { f.dur = .22; f.de.copy(f.p); f.yde = f.yaw; f.a0 = f.alt; f.t = 0; }
          if (f.t >= 0 && f.dur) { f.t = Math.min(1, f.t + dt / f.dur); const h = suave(0, 1, f.t); this.lugarPe(f, f.para, this.yaw + preso(this.vYaw * .06, -.2, .2)); f.p.lerpVectors(f.de, f.para, h); f.yaw = f.yde + voltaPI(this.yaw - f.yde) * h; f.alt = S(PI * f.t) * .06 + (f.a0 || 0) * (1 - h); f.pit = S(PI * f.t) * .2; if (f.t >= 1) { f.t = -1; f.alt = 0; f.a0 = 0; } }
        }
      });
    }
    /* voo: curva suave até o pouso, corpo deitado no trajeto e em pé na chegada */
    voa(o, fim) { this.anda = null; this.chega = null; this.voo = { ...o, t: 0, k: 1, fim, a: 0 }; this.pos.copy(o.de); this.y0 = o.ate.y; this.alvoYaw = o.yaw; const m = this.voo.meio = new Vector3().lerpVectors(o.de, o.ate, .55); m.y = Math.max(o.de.y * .45 + o.ate.y * .55, o.ate.y) + o.alto; this.yaw = Math.atan2(m.x - o.de.x, m.z - o.de.z); this.vYaw = 0; this.v = 0; }
    voar(dt) { const o = this.voo; o.t += dt; const u = Math.min(1, o.t / o.T), q = 1 - Math.pow(1 - u, 1.9), i = 1 - q; _d.copy(this.pos); this.pos.set(i * i * o.de.x + 2 * i * q * o.meio.x + q * q * o.ate.x, i * i * o.de.y + 2 * i * q * o.meio.y + q * q * o.ate.y, i * i * o.de.z + 2 * i * q * o.meio.z + q * q * o.ate.z); _b.subVectors(this.pos, _d).divideScalar(dt); this.vel.lerp(_b, 1 - Math.exp(-dt * 12)); o.k = 1 - suave(.86, 1, u); o.deita = 1 - suave(.42, .86, u);
      const cam = Math.hypot(_b.x, _b.z) > .8 && u < .7 ? Math.atan2(_b.x, _b.z) : o.yaw, dy = voltaPI(cam - this.yaw); const gi = preso(dy * 5, -4, 4); this.vYaw = X.damp(this.vYaw, gi, 8, dt); this.yaw += this.vYaw * dt; this.v = 0; this.pes.forEach(f => { this.lugarPe(f, f.p, this.yaw, this.pos.x, this.pos.z); f.p.y = this.pos.y; f.yaw = this.yaw; f.t = -1; f.alt = f.pit = 0; });
      if (u >= 1 || Motor.calmo) { this.pos.copy(o.ate); this.pes.forEach(f => { this.lugarPe(f, f.p, this.yaw); f.yaw = this.yaw; }); this.voo = null; this.mAm && (this.mAm.v = 1.1); o.fim && o.fim(this); } }
    /* batida das asas: desce rápido, sobe recolhendo */
    asas(p, k, dt) { const o = this.voo || { deita: 0, a: 9 }, f = o.deita > .5 ? 2.5 : 3.3; this.fAsa = ((this.fAsa || 0) + dt * f) % 1; const u = this.fAsa, s = C(u * 2 * PI - .55 * S(u * 2 * PI)), A = .82 - .12 * o.deita, fi = s * A + .16, dob = 1 - .2 * Math.max(0, S(u * 2 * PI)), de = o.deita || 0, mx = (a, b) => a + (b - a) * k; for (const [sg, L] of [[1, "E"], [-1, "D"]]) { const b = this.R("braco" + L), mb = this.memb["bra" + L], l = (mb.la + mb.lb) * .97 * dob, m = p["mao" + L] || this.repouso(sg), h = [b.x + sg * C(fi) * l, b.y + S(fi) * l * (1 - de) + .02, b.z - S(fi) * l * de]; p["mao" + L] = m.map((v, i) => mx(v, h[i])); p["cot" + L] = p["cot" + L].map((v, i) => mx(v, [sg * .05, -de - .15, -(1 - de) - .15][i])); for (const q of this.c["mao" + L]) q.f = mx(2.7, 13); }
      p.tronco[0] = mx(p.tronco[0], 1.12 * de + .1); p.tronco[2] += -this.vYaw * .16 * k; p.cab[0] = mx(p.cab[0], -.85 * de); p.qp[1] += -s * .05 * k; p.ded = [0, 0, 0]; p.rabo = [-.12 + .1 * s, 0, .05, 0]; }
    /* pulo com preparo, voo e amortecimento */
    salta(v = 3.1) { if (this.fPulo || Motor.calmo) return; this.fPulo = { t: 0, v }; }
    pular(dt) {
      const e = this.fPulo, am = this.mAm || (this.mAm = new Mola(0, 4.6, .5)); if (e) { e.t += dt; if (!e.voa) { am.a = .13; if (e.t > .17) { e.voa = true; this.noAr = true; this.vSalto = e.v; am.a = -.03; am.v = -1.6; this.salto = .001; } } else if (this.noAr) { this.vSalto -= 11.5 * dt; this.salto += this.vSalto * dt; if (this.salto <= 0) { this.salto = 0; this.noAr = false; am.a = 0; am.v = 1.7; this.vSalto = 0; this.fPulo = null; this.pes.forEach(f => { f.t = -1; f.alt = 0; }); (this.aoCair || (() => {}))(); } } } else am.a = this.p && this.p.agacha || 0;
      const k = Math.max(1, Math.ceil(dt / .012)); for (let i = 0; i < k; i++) am.anda(dt / k); this.am = am.x; this.achata = this.noAr ? preso(-this.vSalto * .012, -.05, .02) : preso(am.x * .22, -.03, .05);
    }

    /* ---------- olhar, piscar, falar ---------- */
    rosto(dt, T, p) {
      const c = this.c, ic = this.ix.cabeca, alvo = p.olha || this.camera; let gy = 0, gx = 0; if (alvo) { const e = this.esc; _a.copy(alvo).sub(this.pos).applyAxisAngle(_b.set(0, 1, 0), -this.yaw).divideScalar(e).sub(this.P[ic].lengthSq() ? this.P[ic] : this.rest[ic]); _a.y -= .3; gy = Math.atan2(_a.x, _a.z); gx = -Math.atan2(_a.y, Math.hypot(_a.x, _a.z)); if (Math.abs(gy) > 2) gy *= .3; gy = preso(gy, -1.25, 1.25); gx = preso(gx, -.6, .5); }
      if ((this.tSac -= dt) < 0) { this.tSac = .5 + Math.random() * 1.9; this.sac = [(Math.random() - .5) * .09, (Math.random() - .5) * .06]; } const mov = Math.abs(gy - (this.gy0 ?? gy)); this.gy0 = X.damp(this.gy0 ?? gy, gy, 5, dt); if (mov > .45 && this.fPis < 0 && this.pisca > .6) this.pisca = 0;
      const pc = p.cab; c.cab[1].a = pc[1] + gy * .68; c.cab[0].a = pc[0] + gx * .62; c.peito[1].a += gy * .1; const hy = c.cab[1].x + c.peito[1].x + c.barr[1].x + c.tronco[1].x, hx = c.cab[0].x + c.peito[0].x + c.barr[0].x + c.tronco[0].x; const sa = Motor.calmo ? [0, 0] : this.sac; c.olho[0].a = preso(gy - hy, -.55, .55) + sa[0]; c.olho[1].a = preso(gx - hx, -.38, .34) + sa[1];
      if (this.fPis < 0) { if ((this.pisca -= dt) < 0) this.fPis = 0; } else { this.fPis += dt; const q = this.fPis; this.vPis = q < .07 ? q / .07 : q < .1 ? 1 : 1 - (q - .1) / .13; if (q > .23) { this.vPis = 0; this.fPis = -1; this.pisca = Math.random() < .16 ? .12 : 2 + Math.random() * 3.6; } }
      c.palp[0].a = p.palp[0]; c.palp[1].a = p.palp[1]; if (this.fala > 0) { this.fala -= dt; const a = Math.max(0, S(T * 17.3) * .5 + S(T * 11.1 + 1) * .4 + S(T * 26.7) * .22) * suave(-.5, .3, S(T * 2.9) + S(T * 1.7 + 2) * .6 + .55); c.boca[0].a = Math.max(c.boca[0].a, a * .62 * suave(0, .4, this.fala)); }
    }
    /* orelhas, quepe, cauda: massa presa por mola no espaço do mundo */
    balanca(dt, n) {
      const e = this.esc, cy = C(this.yaw), sy = S(this.yaw), P = this.P, Q = this.Q, mundo = (v, s) => s.set((cy * v.x + sy * v.z) * e + this.pos.x, v.y * e + this.pos.y, (-sy * v.x + cy * v.z) * e + this.pos.z), local = (v, s) => { const x = (v.x - this.pos.x) / e, z = (v.z - this.pos.z) / e; return s.set(cy * x - sy * z, (v.y - this.pos.y) / e, sy * x + cy * z); };
      for (const s of this.soltas) { const i = s.i, pa = this.pai[i]; if (/^rabo[1-9]/.test(this.ossos[i].name)) { _q.copy(this.Qr?.[pa] || Q[pa]).invert().multiply(Q[i]); Q[i].copy(Q[pa]).multiply(_q); P[i].copy(this.off[i]).applyQuaternion(Q[pa]).add(P[pa]); } if (this.Qr) (this.Qr[i] || (this.Qr[i] = new Quaternion())).copy(Q[i]); const rp = _a.copy(s.pt).applyQuaternion(Q[i]); mundo(_b.copy(P[i]).add(rp), _c); if (!s.x || Motor.calmo || _c.distanceToSquared(s.x) > 4) { s.x = (s.x || new Vector3()).copy(_c); s.v.set(0, 0, 0); continue; }
        const w = 2 * PI * s.f; for (let k = 0; k < n; k++) { const h = dt / n, D = 1 + 2 * h * s.z * w, hh = h * w * w, q = 1 / (D + h * hh); s.v.x = (s.v.x + hh * (_c.x - s.x.x)) * q; s.v.y = (s.v.y + hh * (_c.y - s.x.y)) * q; s.v.z = (s.v.z + hh * (_c.z - s.x.z)) * q; s.x.addScaledVector(s.v, h); }
        local(s.x, _d).sub(P[i]).normalize(); rp.normalize(); _q.setFromUnitVectors(rp, _d); const an = 2 * Math.acos(preso(Math.abs(_q.w), 0, 1)); if (an > s.max) _q.slerp(_r.identity(), 1 - s.max / an); Q[i].premultiply(_q); }
    }
    /* direção (no espaço do peito) até um ponto do mundo, com a mão esticada até `alc` do braço */
    mira(s, pt, alc = .9, sobe = 0) { const L = s > 0 ? "E" : "D", b = this.R("braco" + L), mb = this.memb["bra" + L], ip = this.ix.peito, e = this.esc; _a.copy(pt).sub(this.pos).applyAxisAngle(_b.set(0, 1, 0), -this.yaw).divideScalar(e); if (this.P[ip].lengthSq()) _a.sub(this.P[ip]).applyQuaternion(_q.copy(this.Q[ip]).invert()).add(this.rest[ip]); _a.sub(b); _a.y += sobe; const l = Math.min(_a.length(), (mb.la + mb.lb) * alc); _a.normalize(); _a.z = Math.max(_a.z, -.1); if (s * _a.x < -.5) _a.x = -.5 * s; _a.normalize().multiplyScalar(l).add(b); return [_a.x, _a.y, _a.z]; }

    /* ---------- gestos: cada um só diz onde as mãos, o tronco e o rosto querem estar ---------- */
    rege(p, dt, T) {
      const q = this.tg, R = this.R, calmo = Motor.calmo, w = this.w || 0, al = this.alvo, k = this.sorte || .5, y = R("braco" + "E").y, bx = R("bracoE").x, alt = this.mod.d.extra.altura / 2.25, cin = R("quadril").y, cx = R("cabeca"), qx = R("queixo" in this.ix ? "queixo" : "mandibula"); const g = X.gestos[this.gesto]; if (g && w < .8) g.call(this, p, q, { T, calmo, al, k, y, bx, alt, cin, cx, qx, dt });
      for (const L of ["maoE", "maoD"]) if (!(this.vo > .01) && this.c[L][0].f !== 2.7) for (const q2 of this.c[L]) q2.f = 2.7;
      if (this.carga) { const z = R("peito").z + .42 * alt; p.maoE = [.2 * alt, R("barriga").y + .1, z]; p.maoD = [-.2 * alt, R("barriga").y + .1, z]; p.cotE = [.8, -.5, -.3]; p.cotD = [-.8, -.5, -.3]; p.ded = [.1, .1, 0]; p.tronco[0] -= .05; }
    }
  }
  const _d2 = new Vector3();
  X.damp = T3.MathUtils.damp; X.Ator = Ator; X.abre = abre; X.Mola = Mola;

  /* ---------- repertório ---------- */
  X.gestos = {
    nada() {},
    aponta(p, q, { T, calmo, al, k, bx, y, cin, alt }) {
      if (!al) return; const c = (q % 11), fase = c < 4.6 ? 0 : c < 8 ? 1 : 2, bate = calmo ? 0 : S(q * 5.2) * .5 + .5; p.boca[1] = .55; p.sobr[0] = .25;
      if (fase === 0) { const m = this.mira(1, al, .9, .1 + bate * .06); p.maoE = m; p.punE = [0, -.9, 0]; p.ded[0] = .04; p.cotE = [.5, -.8, -.35]; p.tronco[1] = .08; p.peito[1] = .14; p.peito[2] = -.05; p.cab[2] = .07; p.maoD = [-bx - .04, cin + .17 * alt, .14 * alt]; p.cotD = [-1, -.1, -.6]; p.ded[1] = .6; p.olha = c < 1.9 || c > 3.7 ? al : null; }
      else if (fase === 1) { p.maoE = [bx * .5, y - .16 * alt, .36 * alt]; p.punE = [0, -.35, .1]; p.ded[0] = .12; p.maoD = [-bx * .1 + (calmo ? 0 : S(q * 6) * .01), y - .12 * alt + (calmo ? 0 : Math.max(0, S(q * 6)) * .03), .4 * alt]; p.punD = [.5, 0, .2]; p.ded[1] = .7; p.cab[0] = .14; p.olha = c < 7 ? _alvo(this, [bx * .5, y - .2 * alt, .5 * alt]) : null; p.sobr[0] = .05; }
      else { p.maoE = [bx + .1, y - .05 + bate * .05, .3 * alt]; p.maoD = [-bx - .1, y - .05 + bate * .05, .3 * alt]; p.punE = [0, -1, 0]; p.punD = [0, 1, 0]; p.ded = [.05, .05, 0]; p.omb[0] = .06; p.cab[2] = -.06; }
    },
    pensa(p, q, { T, calmo, k, bx, y, qx, alt }) {
      const tm = calmo ? 0 : S(T * 1.1), c = q % 9; p.maoD = [-.035, qx.y - .1 * alt, qx.z + .26 * alt + (calmo ? 0 : Math.max(0, S(q * 7)) * .012 * (c > 5 ? 1 : 0))]; p.punD = [-.5, 0, .25]; p.ded[1] = .62; p.cotD = [-.55, -1, .1]; p.maoE = [-bx * .28, y - .27 * alt, .33 * alt]; p.punE = [0, 0, -.3]; p.ded[0] = .4; p.cotE = [.9, -.7, .1]; p.cab = [-.05 + tm * .02, 0, .16]; p.tronco[2] = .03; p.sobr = [.3, 0, .7]; p.boca = [0, -.12, 0]; p.palp = [.12, .12, 0];
      p.olha = c < 3 ? _alvo(this, [1.1, 2.6 * alt, 2]) : c < 6 ? this.alvo : null;
    },
    feliz(p, q, { T, calmo, k, bx, y, alt, cin }) {
      p.boca = [q < 1.9 ? .75 : .2, 1, 0]; p.palp = [.05, q < 2.4 ? .42 : .2, 0]; p.sobr = [.7, 0, 0]; p.pup = 1.12; if (!this.fezSalto) { this.fezSalto = true; this.salta(3 + k * .4); }
      if (q < .17) { p.maoE = [bx + .12, y - .5 * alt, -.12]; p.maoD = [-bx - .12, y - .5 * alt, -.12]; p.cab[0] = .16; }
      else if (q < 1.15) { const b = calmo ? 0 : S(q * 20) * .035; p.maoE = [bx + .16 + b, y + .36 * alt, .1]; p.maoD = [-bx - .16 + b, y + .36 * alt, .1]; p.cotE = [1, -.1, -.3]; p.cotD = [-1, -.1, -.3]; p.ded = [.02, .02, 0]; p.punE = [0, -.6, 0]; p.punD = [0, .6, 0]; p.cab[0] = -.16; p.peito[0] = -.1; }
      else if (q < 3) { const b = calmo ? 0 : Math.abs(S(q * 10.5)); p.maoE = [.03 + b * .1, y - .1 * alt, .37 * alt]; p.maoD = [-.03 - b * .1, y - .1 * alt, .37 * alt]; p.punE = [0, -.2, .25]; p.punD = [0, .2, -.25]; p.ded = [.05, .05, 0]; p.cotE = [1, -.4, -.1]; p.cotD = [-1, -.4, -.1]; p.qp[1] = -.012 * (1 - b); p.cab[2] = calmo ? 0 : S(q * 5.2) * .07; }
      else { p.maoE = [bx + .05, cin + .16 * alt, .13]; p.maoD = [-bx - .05, cin + .16 * alt, .13]; p.cotE = [1, -.1, -.5]; p.cotD = [-1, -.1, -.5]; p.ded = [.6, .6, 0]; p.peito[0] = -.07; p.cab[0] = -.05 + (calmo ? 0 : S(q * 6) * .05 * Math.max(0, 1 - (q - 3) / 1.4)); }
    },
    triste(p, q, { calmo, k, bx, y, alt }) {
      const na = calmo ? 0 : S(q * 7.5) * .2 * Math.max(0, 1 - q / 1.7); if (q < 2.1) { p.cab = [.24, na, .05]; p.barr[0] = .08; p.peito[0] = .1; p.omb[0] = -.07; p.boca = [0, -.75, 0]; p.palp = [.34, 0, 0]; p.sobr = [.35, .95, 0]; p.maoE = [bx + .06, y - .5 * alt, .12]; p.maoD = [-bx - .06, y - .5 * alt, .12]; if (q > .5) p.olha = this.alvo; }
      else { p.boca = [0, .45, 0]; p.sobr = [.35, .35, 0]; p.maoE = [bx + .1, y - .16 * alt, .36 * alt]; p.punE = [0, -1, 0]; p.ded[0] = .05; p.cab = [-.02, 0, .12]; if (q > 3.6) p.maoE = null; }
    },
    acena(p, q, { calmo, bx, y, alt }) { p.boca[1] = .85; p.sobr[0] = .5; if (q < 2.6) { p.maoE = [bx + .2 + (calmo ? 0 : S(q * 9.5) * .09), y + .3 * alt, .16]; p.cotE = [1, -.5, -.2]; p.punE = [0, -.2, calmo ? 0 : S(q * 9.5 - .5) * .3]; p.ded[0] = .02; p.peito[2] = -.06; p.cab[2] = -.09; } },
    anota(p, q, { calmo, bx, y, alt }) { p.maoE = [bx * .45, y - .2 * alt, .34 * alt]; p.punE = [-.1, -.5, 0]; p.ded[0] = .15; const e = calmo ? 0 : 1; p.maoD = [-.0 + S(q * 9) * .02 * e, y - .16 * alt + S(q * 13) * .008 * e, .4 * alt]; p.punD = [.45, .2, 0]; p.ded[1] = .7; p.cab[0] = .22; p.olha = q % 5 < 3.6 ? _alvo(this, [0, y - .25 * alt, .5 * alt]) : null; p.sobr[0] = .1; },
    confere(p, q, { calmo, bx, y, alt, al }) { p.maoD = al ? this.mira(-1, al, .74, .1) : [-bx * .6, y - .05, .42 * alt]; p.punD = [.1, .3, 0]; p.ded[1] = .62; p.peito[0] = .12; p.tronco[0] = .06; p.cab = [.1, 0, -.1]; p.palp = [.1, .28, 0]; p.sobr = [.1, 0, .9]; p.olha = al; p.maoE = [bx * .2, y - .42 * alt, -.2 * alt]; p.cotE = [1, 0, -.6]; },
    bracos(p, q, { calmo, bx, y, alt }) { p.maoE = [-bx * .45, y - .24 * alt, .3 * alt]; p.maoD = [bx * .45, y - .19 * alt, .33 * alt]; p.cotE = [1, -.6, .2]; p.cotD = [-1, -.6, .2]; p.ded = [.3, .3, 0]; p.peito[0] = -.05; p.boca[1] = .3; },
    arruma(p, q, { calmo, bx, y, alt }) { const c = q % 5; if (c < 2.4) { p.maoE = [bx * .8, y - .3 * alt, .34 * alt]; p.cotE = [1, -.2, -.2]; p.cab = [.42, .5, .1 + (calmo ? 0 : S(q * 14) * .05)]; p.peito[1] = .14; p.olha = _alvo(this, [bx * 1.4, y - .5, .5]); } },
    abre(p, q, { calmo, bx, y, alt }) { const c = q % 6; if (c < 2.6) { const b = calmo ? 0 : S(q * 11) * .1 * suave(.4, .8, c); p.maoE = [bx + .52 * alt, y + .2 * alt + b, -.02]; p.maoD = [-bx - .52 * alt, y + .2 * alt + b, -.02]; p.cotE = [.2, -.5, -1]; p.cotD = [-.2, -.5, -1]; p.peito[0] = -.12; p.cab[0] = -.1; p.boca = [.35, .8, 0]; } },
    limpa(p, q, { calmo, bx, y, alt }) { const c = q % 6; if (c < 1.8) { p.maoD = [-.1 + (calmo ? 0 : S(q * 8) * .07), this.R("cabeca").y + .36 * alt, .3 * alt]; p.cotD = [-1, .1, .1]; p.cab[0] = .12; p.palp = [.7, .4, 0]; } }
  };
  const _pt = new Vector3(), _alvo = (a, v) => _pt.set(v[0], v[1], v[2]).multiplyScalar(a.esc).applyAxisAngle(_b.set(0, 1, 0), a.yaw).add(a.pos);
  X.alvoLocal = _alvo; return X;
})();
