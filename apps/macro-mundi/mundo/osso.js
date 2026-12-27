/* Esqueletos e movimento: leitura das malhas com pele, cinemática inversa, marcha sem deslize e molas. Vale para a Capi e para as pessoas. */
window.Osso = (() => {
  const { Vector3, Quaternion, Matrix4, Euler, Bone, Skeleton, BufferGeometry, BufferAttribute } = T3, S = Math.sin, C = Math.cos, PI = Math.PI, O = {};
  const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), suave = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mistura = (a, b, t) => a + (b - a) * t;
  Object.assign(O, { lim, suave, mistura });

  /* ---- malhas empacotadas: posição em 16 bits, normal e cor em 8, quatro ossos por vértice ---- */
  O.bytes = C => { if (!C.dados) { const b = atob(C.bruto), n = b.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = b.charCodeAt(i); C.dados = u.buffer; C.bruto = null; } return C.dados; };
  O.malha = (C, nome) => {
    const m = C.malhas[nome], b = O.bytes(C), P = new Uint16Array(b, m.p, m.n * 4), v = new Float32Array(m.n * 3), g = new BufferGeometry(); for (let i = 0; i < m.n; i++) for (let k = 0; k < 3; k++) v[i * 3 + k] = m.lo[k] + P[i * 4 + k] / 65535 * (m.hi[k] - m.lo[k]);
    g.setAttribute("position", new BufferAttribute(v, 3)); g.setAttribute("normal", new BufferAttribute(new Int8Array(b, m.N, m.n * 4), 4, true)); g.setAttribute("aC", new BufferAttribute(new Uint8Array(b, m.c, m.n * 4), 4, true)); g.setAttribute("skinIndex", new BufferAttribute(new Uint8Array(b, m.I, m.n * 4), 4)); g.setAttribute("skinWeight", new BufferAttribute(new Uint8Array(b, m.w, m.n * 4), 4, true)); g.setAttribute("aX", new BufferAttribute(new Uint8Array(b, m.x, m.n * 4), 4, true));
    g.setIndex(new BufferAttribute(m.i32 ? new Uint32Array(b, m.i, m.t) : new Uint16Array(b, m.i, m.t), 1)); return g;
  };

  /* ---- esqueleto: ossos do three.js com os nomes do escultor ---- */
  O.esqueleto = lista => {
    const B = {}, l = lista.map(([n, pai, p]) => { const b = new Bone(); b.name = n; b.mundo = p; b.position.set(p[0], p[1], p[2]); if (pai) { const q = B[pai]; b.position.set(p[0] - q.mundo[0], p[1] - q.mundo[1], p[2] - q.mundo[2]); q.add(b); } b.base = b.position.clone(); B[n] = b; return b; });
    B.raiz.updateMatrixWorld(true); return { B, l, sk: new Skeleton(l) };
  };

  /* ---- molas ---- */
  O.mola = (x = 0, f = 3, z = .8) => ({ x, v: 0, f, z });                                   // f = frequência em Hz, z = amortecimento
  O.anda = (m, alvo, dt) => { const n = Math.max(1, Math.ceil(dt * m.f * 7)), h = dt / n, w = 2 * PI * m.f; for (let i = 0; i < n; i++) { m.v += ((alvo - m.x) * w * w - 2 * m.z * w * m.v) * h; m.x += m.v * h; } return m.x; };
  O.mola3 = (p = [0, 0, 0], f = 3, z = .9) => ({ m: p.map(x => O.mola(x, f, z)), p: new Vector3(...p) });
  O.anda3 = (m, a, dt, f) => { for (let i = 0; i < 3; i++) { if (f) m.m[i].f = f; O.anda(m.m[i], a[i] ?? a.getComponent(i), dt); } return m.p.set(m.m[0].x, m.m[1].x, m.m[2].x); };

  /* ---- rig: gira ossos e resolve pernas e braços por cinemática inversa, tudo no espaço do modelo ---- */
  const _q = new Quaternion(), _q2 = new Quaternion(), _e = new Euler(), _a = new Vector3(), _b = new Vector3(), _c = new Vector3(), _d = new Vector3(), _n = new Vector3(), _x = new Vector3(), _y = new Vector3(), _z = new Vector3(), _m = new Matrix4(), _r = new Matrix4();
  const base = (m, x, polo) => { _z.crossVectors(x, polo).normalize(); _y.crossVectors(_z, x); return m.makeBasis(x, _y, _z); };   // x = direção do osso, polo = para onde a junta dobra
  O.rig = E => {
    const B = E.B, R = { E, B };
    R.zera = () => E.l.forEach(b => { b.quaternion.identity(); b.position.copy(b.base); });
    R.gira = (n, x = 0, y = 0, z = 0) => { B[n].quaternion.setFromEuler(_e.set(x, y, z, "YXZ")); return R; };
    R.soma = (n, x = 0, y = 0, z = 0) => { B[n].quaternion.multiply(_q.setFromEuler(_e.set(x, y, z, "YXZ"))); return R; };
    R.move = (n, x = 0, y = 0, z = 0) => { B[n].position.set(B[n].base.x + x, B[n].base.y + y, B[n].base.z + z); return R; };
    R.onde = (b, p, q) => { p.copy(b.position); q && q.copy(b.quaternion); for (let x = b.parent; x && x.isBone; x = x.parent) { p.multiply(x.scale).applyQuaternion(x.quaternion).add(x.position); q && q.premultiply(x.quaternion); } return p; };
    R.ponto = (b, l, p) => { p.copy(l).multiply(b.scale).applyQuaternion(b.quaternion).add(b.position); for (let x = b.parent; x && x.isBone; x = x.parent) p.multiply(x.scale).applyQuaternion(x.quaternion).add(x.position); return p; };
    /* leva a ponta c (pulso ou tornozelo) até o alvo; polo = lado do joelho ou cotovelo; giro = orientação da mão ou do pé no modelo */
    const mem = {};
    R.membro = (na, nb, nc, alvo, polo, giro, estica = .999) => {
      const a = B[na], b = B[nb], c = B[nc], k = mem[na] || (mem[na] = { ua: b.base.clone().normalize(), ub: c.base.clone().normalize(), la: b.base.length(), lb: c.base.length(), pr: null }), { la, lb } = k; if (!k.pr) { k.pr = new Vector3().copy(b.base).normalize(); const d = b.base.clone().add(c.base).normalize(); k.pr.addScaledVector(d, -k.pr.dot(d)); if (k.pr.length() < .02 || R.poloR && R.poloR[na]) k.pr.set(...(R.poloR && R.poloR[na] || [0, 0, 1])); k.pr.normalize(); }
      R.onde(a, _a); _d.subVectors(alvo, _a); const D = _d.length(), d = Math.min((la + lb) * estica, Math.max(Math.abs(la - lb) + .01, D)); _d.multiplyScalar(1 / Math.max(D, 1e-6)); _n.copy(polo).addScaledVector(_d, -polo.dot(_d)).normalize();
      const x = (la * la - lb * lb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, la * la - x * x)); _b.copy(_d).multiplyScalar(x).addScaledVector(_n, h).normalize(); _c.copy(_d).multiplyScalar(d).addScaledVector(_b, -la).normalize();
      const gira = (osso, u, dir) => { base(_m, dir, _n); base(_r, u, k.pr); _m.multiply(_r.transpose()); _q.setFromRotationMatrix(_m); if (osso.parent.isBone) { R.onde(osso.parent, _x, _q2); _q.premultiply(_q2.invert()); } osso.quaternion.copy(_q); };
      gira(a, k.ua, _b); gira(b, k.ub, _c); if (giro) { R.onde(b, _x, _q2); c.quaternion.copy(_q2.invert()).multiply(giro); } return D - d;
    };
    return R;
  };

  /* ---- passos: cada pé fica preso ao chão do mundo e só sai quando chega a vez dele ---- */
  /* o = { casa:[x,z] do pé direito, apoio (parte do ciclo no chão), altura, passada(v), cad (ciclos/s mínimos ao girar parado) } */
  O.passos = o => {
    const P = { f: 0, v: 0, ativo: 0, pes: [0, 1].map(i => ({ s: i ? 1 : -1, x: 0, z: 0, y: 0, g: 0, ap: 1, de: [0, 0, 0], para: [0, 0, 0], p: i * .5, arf: 0 })) }, volta = a => Math.atan2(S(a), C(a));
    const lar = (e, x, z, g) => [x + C(g) * o.casa[0] * e.s + S(g) * o.casa[1], z - S(g) * o.casa[0] * e.s + C(g) * o.casa[1], g + e.s * (o.abre || 0)];
    P.planta = (x, z, g) => { P.pes.forEach(e => { const l = lar(e, x, z, g); e.x = l[0]; e.z = l[1]; e.g = l[2]; e.y = 0; e.ap = 1; e.arf = 0; }); P.ativo = 0; P.f = 0; };
    P.anda = (dt, x, z, g, vx, vz, vg) => {
      const v = P.v = Math.hypot(vx, vz), fora = P.pes.map(e => { const l = lar(e, x, z, g); return Math.hypot(l[0] - e.x, l[1] - e.z) + Math.abs(volta(l[2] - e.g)) * .16; }), anda = v > .06 || Math.abs(vg) > .25; if (anda || Math.max(...fora) > .055) P.ativo = 1; else if (P.pes.every(e => e.ap)) P.ativo = 0;
      if (!P.ativo) { P.pes.forEach(e => { e.arf *= Math.exp(-dt * 12); e.y *= Math.exp(-dt * 14); }); return P; }
      const cad = Math.max(o.cad || 1.35, v / o.passada(v)), ap = o.apoio(v), dur = 1 / cad; P.cad = cad; P.f = (P.f + dt * cad) % 1; P.ap = ap;
      P.pes.forEach((e, i) => {
        const p = (P.f + i * .5) % 1, chao = p < ap;
        if (chao) { if (!e.ap) { e.ap = 1; e.x = e.para[0]; e.z = e.para[1]; e.g = e.para[2]; e.y = 0; if (P.aoPisar) P.aoPisar(i, v); } const k = p / ap; e.k = k; e.balanca = 0; e.arf = v > .06 ? (k < .16 ? -.26 * (1 - k / .16) * Math.min(1, v / .9) : k > .62 ? .72 * suave(.62, 1, k) * Math.min(1, v / .8) : 0) : 0; }
        else {
          if (e.ap) { e.ap = 0; e.de = [e.x, e.z, e.g]; } const s = (p - ap) / (1 - ap), falta = (1 - s) * (1 - ap) * dur, ad = falta + ap * dur * .5, l = lar(e, x + vx * ad, z + vz * ad, g + vg * (falta + ap * dur * .35)); e.para = l; const w = s * s * (3 - 2 * s) * .75 + s * .25;
          e.x = mistura(e.de[0], l[0], w); e.z = mistura(e.de[1], l[1], w); e.g = e.de[2] + volta(l[2] - e.de[2]) * w; e.y = (o.altura(v)) * S(Math.pow(s, .82) * PI); e.arf = v > .06 ? mistura(.72 * Math.min(1, v / .8) * (1 - suave(0, .5, s)), -.26 * Math.min(1, v / .9), suave(.45, 1, s)) : .18 * S(s * PI); e.k = s; e.balanca = 1;
        }
      }); return P;
    };
    return P;
  };
  return O;
})();
