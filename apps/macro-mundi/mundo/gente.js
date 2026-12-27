/* A gente do jogo: um corpo com esqueleto, vinte e tantos movimentos gravados numa textura e centenas de pessoas desenhadas de uma vez, cada uma com cor, cabelo, roupa e expressão próprias. */
window.Gente = (() => {
  const { Vector3, Quaternion, Matrix4, Euler, Object3D, Color, DataTexture, InstancedMesh, InstancedBufferAttribute, MeshStandardMaterial, MeshDepthMaterial, RGBADepthPacking, HalfFloatType, RGBAFormat, LinearFilter, ClampToEdgeWrapping, DynamicDrawUsage } = T3, { lim, suave, mistura } = Osso, S = Math.sin, C = Math.cos, PI = Math.PI, TAU = 2 * PI, G = { todos: [], CLIPES: {} }, QPS = 30;
  const _v = new Vector3(), _w = new Vector3(), _q = new Quaternion(), _q2 = new Quaternion(), _e = new Euler(), _m = new Matrix4(), _r = new Matrix4(), _x = new Vector3(), _y = new Vector3(), _z = new Vector3(), _f = new Vector3(), _n = new Vector3();

  /* ---------- gravação dos movimentos ---------- */
  const F0 = [.52, -.85, .12], N0 = [-.85, -.52, 0], eixo = (m, f, n) => { _x.copy(f).normalize(); _z.crossVectors(_x, n).normalize(); _y.crossVectors(_z, _x); return m.makeBasis(_x, _y, _z); };
  const giroMao = (l, f, n, q) => { eixo(_m, _f.set(f[0] * l, f[1], f[2]), _n.set(n[0] * l, n[1], n[2])); eixo(_r, _f.set(F0[0] * l, F0[1], F0[2]), _n.set(N0[0] * l, N0[1], 0)); return q.setFromRotationMatrix(_m.multiply(_r.transpose())); };
  const SOLTO = { p: [.232, .822, .045], f: [.02, -1, .10], n: [-1, -.05, .12], ded: .45, c: [.4, -.1, -1] }, LP = Math.hypot(.008, .4, .014) + Math.hypot(.002, .392, .026), CASA = .098;
  const pe = (s, x = 0, z = 0, y = 0, arf = 0, g = .12) => ({ x: s * CASA + x, z, y, arf, g: g * s });
  let R;
  /* o: quad [x,y,z], qr/col/pei/pesc/cab [rx,ry,rz], pes [e,d], maos [e,d], clav [e,d], solto = não prende o quadril ao alcance das pernas */
  function pose(o) {
    R.zera(); const z3 = [0, 0, 0], q = o.quad || z3, qr = o.qr || z3, pes = o.pes || [pe(-1), pe(1)]; let qy = q[1] - .006;
    const T = pes.map((f, i) => { const pv = f.arf > 0 ? .098 : -.055, qt = new Quaternion().setFromEuler(_e.set(f.arf, f.g, 0, "YXZ")), a = new Vector3(0, .088, -.012 - pv).applyQuaternion(qt).add(_v.set(f.x + S(f.g) * pv, f.y, f.z + C(f.g) * pv)); if (!o.solto && f.y < .02) { const dx = a.x - (i ? .092 : -.092) - q[0], dz = a.z - q[2]; qy = Math.min(qy, a.y + Math.sqrt(Math.max(.1, LP * LP * .998 - dx * dx * .7 - dz * dz)) - .88); } return [a, qt, f]; });
    R.move("quadril", q[0], qy, q[2]); R.gira("quadril", ...qr); R.gira("coluna", ...(o.col || z3)); R.gira("peito", ...(o.pei || z3)); R.gira("pescoco", ...(o.pesc || z3)); R.gira("cabeca", ...(o.cab || z3));
    T.forEach(([a, qt, f], i) => { const l = i ? "D" : "E"; R.membro("coxa" + l, "canela" + l, "pe" + l, a, _w.set((o.joelho ?? .12) * (i ? 1 : -1), 0, 1), qt); R.gira("ponta" + l, f.arf > 0 ? -f.arf * .85 : 0); });
    (o.maos || [SOLTO, SOLTO]).forEach((g, i) => { const s = i ? 1 : -1, l = i ? "D" : "E", cl = o.clav ? o.clav[i] : 0; R.gira("clav" + l, 0, -(g.p[2] > .2 ? .12 : 0) * s, (cl + Math.max(0, g.p[1] - 1.25) * .5) * s); const p = new Vector3(g.p[0] * s, g.p[1], g.p[2]); if (!g.fixo) { p.sub(_v.fromArray(R.B.peito.mundo)); R.ponto(R.B.peito, p, p); } giroMao(s, g.f, g.n, _q2); if (!g.fixo) { R.onde(R.B.peito, _v, _q); _q2.premultiply(_q); } R.membro("braco" + l, "anteb" + l, "mao" + l, p, _w.set((g.c || SOLTO.c)[0] * s, (g.c || SOLTO.c)[1], (g.c || SOLTO.c)[2]), _q2.clone()); R.gira("ded" + l, 0, 0, -s * (g.ded ?? .4)); });
  }
  const mais = (g, d = [0, 0, 0], o = {}) => ({ ...g, p: g.p.map((v, i) => v + d[i]), ...o });
  const M = {   /* gestos de mão no espaço do peito */
    cruzaD: { p: [-.085, 1.115, .185], f: [-1, .15, -.15], n: [0, 0, -1], ded: .25, c: [1, -.7, .2] }, cruzaE: { p: [-.060, 1.080, .150], f: [-1, .05, -.1], n: [0, .2, -1], ded: .4, c: [1, -.7, .2] },
    aberta: { p: [.265, 1.055, .285], f: [.35, .15, 1], n: [-.4, 1, 0], ded: .12, c: [.8, -.8, -.5] }, cintura: { p: [.200, .985, .060], f: [-.8, -.5, .25], n: [-.2, .1, -1], ded: .5, c: [1, -.1, -.6] },
    celular: { p: [.095, 1.130, .290], f: [-.15, .85, .35], n: [-.35, .35, -1], ded: 1.0, c: [.8, -1, -.2] }, alto: { p: [.300, 1.700, .040], f: [.15, 1, 0], n: [0, 0, 1], ded: 1.6, c: [1, .2, -.3] }, acena: { p: [.330, 1.580, .100], f: [.1, 1, .1], n: [0, -.1, 1], ded: .05, c: [1, -.6, -.4] },
    caixa: { p: [.175, 1.035, .290], f: [-.35, .1, 1], n: [-1, .15, -.2], ded: .15, c: [.9, -.9, -.4] }, empurra: { p: [.150, 1.230, .430], f: [.05, 1, .15], n: [0, -.1, 1], ded: .1, c: [.9, -.8, -.2] }, puxa: { p: [.03, 1.080, .330], f: [-.35, .1, 1], n: [-1, .1, 0], ded: 1.7, c: [.9, -.8, -.3] },
    queixo: { p: [.060, 1.340, .150], f: [-.25, 1, .1], n: [-.2, .1, -1], ded: 1.3, c: [.8, -1, .1] }, aponta: { p: [.36, 1.36, .34], f: [.55, .12, .85], n: [-.3, -1, 0], ded: .9, c: [.7, -1, -.4] }, balcao: { p: [.150, 1.010, .340], f: [-.1, -.15, 1], n: [0, -1, -.1], ded: .35, c: [.9, -.5, -.5] },
    volante: { p: [.150, 1.120, .330], f: [-.5, .5, .7], n: [-.5, -.2, .5], ded: 1.4, c: [.9, -.9, -.2] }, colo: { p: [.105, .900, .235], f: [-.25, -.1, 1], n: [0, -1, 0], ded: .3, c: [.9, -.2, -.6] }, asas: { p: [.545, 1.300, .06], f: [1, .1, .1], n: [0, -1, 0], ded: .1, c: [.2, -1, -.4] }, nuca: { p: [.115, 1.500, -.075], f: [-.7, .6, -.3], n: [-.4, 0, .9], ded: .6, c: [1, .4, .1] }
  };
  const seno = (k, n = 1, f = 0) => S(TAU * (k * n + f));
  function marcha(k, o) {                                  // k = fase; ciclo completo = dois passos; o = { v, T, ap, alt, corre, maos }
    const passo = o.v * o.T, ap = o.ap, corre = o.corre || 0, meio = C(TAU * (k - ap / 2)), pes = [0, 1].map(i => { const p = (k + i * .5) % 1, s = i ? 1 : -1; if (p < ap) { const q = p / ap; return pe(s, 0, passo * ap * (.5 - q), 0, q < .15 ? -.32 * (1 - q / .15) * (1 - corre) : q > .58 ? .80 * suave(.58, 1, q) : 0, .08); } const q = (p - ap) / (1 - ap), w = q * q * (3 - 2 * q) * .7 + q * .3; return pe(s, 0, passo * ap * (-.5 + w), (o.alt || .07) * S(Math.pow(q, .75) * PI), mistura(.80 * (1 - suave(0, .55, q)), -.32 * (1 - corre), suave(.45, 1, q)), .08); });
    const g = .13 * C(TAU * k) * (1 + corre * .3), am = o.braco ?? .23, mao = i => { const b = (i ? 1 : -1) * C(TAU * k + .15); return corre ? { p: [.215 - Math.max(0, b) * .06, 1.02 + b * .10, .12 + b * .20], f: [-.2, .35 + b * .4, 1], n: [-1, 0, .1], ded: 1.5, c: [.6, -.3, -1] } : { p: [.235, .826 + Math.abs(b) * .030, .045 + b * am], f: [.02, -1, .12 + b * .45], n: [-1, 0, .1], ded: .5, c: [.4, -.1, -1] }; };
    return { quad: [-meio * .022, (corre ? -.055 - .035 * C(2 * TAU * (k - ap / 2)) : .014 * C(2 * TAU * (k - ap / 2)) - .012), 0], qr: [corre * .16 + (o.incl || 0), g, -meio * .045], col: [.02 + corre * .06, -g * .8, meio * .030], pei: [corre * .04, -g * .8, meio * .022], pesc: [-corre * .1 - (o.incl || 0) * .6, g * .35, 0], cab: [-corre * .08 + .015 * C(2 * TAU * k), g * .3, 0], pes, maos: o.maos ? o.maos(k) : [mao(0), mao(1)], solto: corre > 0 };
  }
  const respira = k => seno(k, 1) * .006, CL = {
    parado: [5, k => { const w = seno(k); return { quad: [w * .022, 0, 0], qr: [0, .03 * seno(k, 1, .1), w * -.035], col: [respira(k), 0, w * .030], pei: [-.01 + .008 * seno(k, 2), -.02, w * .012], cab: [.02 + .03 * seno(k, 1, .3), .22 * S(TAU * k + .6 * seno(k)), .03 * w], maos: [mais(SOLTO, [0, 0, .012 * seno(k, 1, .2)]), mais(SOLTO, [0, 0, .012 * seno(k, 1, .7)])] }; }],
    fala: [5, k => { const a = suave(-.4, .5, seno(k, 2)), b = suave(-.2, .7, seno(k, 2, .35)); return { quad: [.014 * seno(k), 0, 0], col: [.01, .05 * seno(k, 1), 0], pei: [0, .06 * seno(k, 1, .1), 0], cab: [.05 * seno(k, 4), .10 * seno(k, 1, .2), .05 * seno(k, 2)], maos: [0, 1].map(i => { const t = i ? a : b; const g = M.aberta; return { p: SOLTO.p.map((v, j) => mistura(v, g.p[j] + [.04 * seno(k, 3, i * .2), .05 * seno(k, 5, i * .3), .03 * seno(k, 4)][j], t)), f: SOLTO.f.map((v, j) => mistura(v, g.f[j], t)), n: SOLTO.n.map((v, j) => mistura(v, g.n[j], t)), ded: mistura(.45, .12, t), c: [.7, -.6, -.6] }; }) }; }],
    ouve: [4, k => ({ quad: [-.016, 0, 0], qr: [0, 0, .02], col: [.01 + respira(k), 0, 0], cab: [.05 + .07 * Math.max(0, seno(k, 3)) * suave(-.2, .4, seno(k, 1)), .06 * seno(k), .06], maos: [M.cruzaE, M.cruzaD], pes: [pe(-1, .01, .03), pe(1, .02, -.02, 0, 0, .3)] })],
    espera: [4, k => ({ quad: [.024, 0, 0], qr: [0, -.05, -.03], col: [.02 + respira(k), .03, .03], cab: [.02, .35 * seno(k, 1) * Math.abs(seno(k, 1)), 0], maos: [M.cruzaE, M.cruzaD], pes: [pe(-1, -.02, .06, 0, -.26 * Math.max(0, seno(k, 8)) * suave(-.3, .2, seno(k, 1, .4)), .35), pe(1)] })],
    anda: [1.06, k => marcha(k, { v: 1.22, T: 1.06, ap: .62 }), 1.22], corre: [.66, k => marcha(k, { v: 2.7, T: .66, ap: .38, alt: .16, corre: 1 }), 2.7],
    leva: [1.16, k => marcha(k, { v: 1.0, T: 1.16, ap: .64, incl: -.05, maos: k => [mais(M.caixa, [0, .008 * seno(k, 2), 0]), mais(M.caixa, [0, .008 * seno(k, 2), 0])] }), 1.0],
    empurra: [1.3, k => { const o = marcha(k, { v: .62, T: 1.3, ap: .68, maos: () => [M.empurra, M.empurra] }); return { ...o, qr: [.26, o.qr[1] * .5, o.qr[2]], col: [.10, -o.qr[1] * .4, 0], pesc: [-.2, 0, 0], quad: [o.quad[0], o.quad[1] - .05, -.06] }; }, .62],
    acena: [1.8, k => ({ quad: [.018, 0, 0], col: [0, 0, .03], cab: [-.02, .04 * seno(k), .07 * seno(k, 1, .1)], maos: [SOLTO, mais(M.acena, [.055 * seno(k, 3), 0, 0], { f: [.12 + .5 * seno(k, 3, .08), 1, .1] })] })],
    comemora: [1.2, k => { const q = k % .5 * 2, v = Math.max(0, S((q - .28) / .62 * PI)) * (q > .28 && q < .90 ? 1 : 0), ag = Math.max(0, 1 - Math.abs(q - .16) / .16) + Math.max(0, 1 - Math.abs(q - .96) / .08) * .6 + (q < .04 ? .4 : 0); return { quad: [0, v * .20 - ag * .10, 0], qr: [ag * .16, 0, 0], col: [ag * .12 - v * .06, .06 * seno(k), 0], cab: [-.16 * v + .1 * ag, 0, .05 * seno(k)], pes: [pe(-1, 0, 0, v * .19, v * .6), pe(1, 0, 0, v * .19, v * .6)], solto: v > 0, maos: [mais(M.alto, [.03, -.24 + .24 * suave(.1, .5, q) * suave(1, .8, q), .04]), mais(M.alto, [.03, -.24 + .24 * suave(.1, .5, q) * suave(1, .8, q), .04])] }; }],
    torce: [1, k => { const v = Math.abs(seno(k, 1)); return { quad: [0, .012 * v - .012, 0], col: [0, .12 * seno(k), 0], pei: [0, .10 * seno(k), 0], cab: [-.08, -.12 * seno(k), 0], pes: [pe(-1, 0, 0, 0, .2 * v), pe(1, 0, 0, 0, .2 * v)], maos: [mais(M.alto, [0, .06 * seno(k) - .05, 0]), mais(M.alto, [0, -.06 * seno(k) - .05, 0])] }; }],
    palmas: [.6, k => { const a = Math.abs(seno(k, 1)); return { col: [-.02, 0, 0], cab: [-.05, .04 * seno(k), 0], maos: [0, 1].map(() => ({ p: [.045 + .10 * a, 1.215, .285], f: [-.1, .75, .65], n: [-1, 0, 0], ded: .08, c: [1, -.6, -.3] })) }; }],
    triste: [5, k => ({ quad: [-.012, -.012, .012], qr: [.02, 0, 0], col: [.15 + respira(k), 0, 0], pei: [.12 + respira(k), .03 * seno(k), 0], pesc: [.14, .05 * seno(k), 0], cab: [.17 + .02 * seno(k), .07 * seno(k), 0], clav: [-.08, -.08], maos: [mais(SOLTO, [-.01, -.02, .03], { ded: .6 }), mais(SOLTO, [-.01, -.02, .03], { ded: .6 })] })],
    aflito: [3.4, k => ({ quad: [.012 * seno(k), 0, 0], col: [.10, .05 * seno(k), 0], pei: [.06, 0, 0], cab: [.13, .10 * seno(k, 2), .04], maos: [M.cintura, mais(M.nuca, [0, .012 * seno(k, 4), 0])] })],
    celular: [5, k => ({ quad: [.020, 0, 0], col: [.05 + respira(k), 0, .02], pei: [.04, 0, 0], pesc: [.16, 0, 0], cab: [.17, .04 * seno(k), .02], maos: [mais(M.cruzaE, [0, -.06, .02]), mais(M.celular, [0, .003 * seno(k, 7), 0])] })],
    martela: [1.1, k => { const q = k < .55 ? suave(0, .55, k) : 1 - Math.pow(suave(.55, .78, k), 1.6), b = k > .74 && k < .86 ? .02 * S((k - .74) / .12 * PI) : 0; return { quad: [0, -.02, 0], qr: [.10 - q * .08, 0, 0], col: [.16 - q * .16, .12 * q, 0], pei: [.06 - q * .1, .14 * q, 0], cab: [.12 + .05 * (1 - q), -.12 * q, 0], pes: [pe(-1, -.03, .10), pe(1, .03, -.10)], maos: [mais(M.balcao, [0, -.04, -.02]), { p: [.20 + q * .06, 1.00 + q * .50 + b, .40 - q * .28], f: [-.1, -.2 + q * 1.1, 1 - q * .7], n: [-1, 0, .1], ded: 1.7, c: [1, -.4, -.5] }] }; }],
    opera: [2.4, k => ({ col: [.10, .04 * seno(k), 0], pei: [.05, 0, 0], cab: [.20, .10 * seno(k), 0], maos: [mais(M.balcao, [.02 * seno(k, 2), .018 * Math.max(0, seno(k, 4)), .02 * seno(k)]), mais(M.balcao, [.02 * seno(k, 2, .3), .018 * Math.max(0, seno(k, 4, .5)), .02 * seno(k, 1, .5)])] })],
    segura: [4, k => ({ quad: [.012 * seno(k), 0, 0], qr: [-.03, 0, 0], col: [-.02 + respira(k), 0, 0], cab: [.02, .16 * seno(k), 0], maos: [mais(M.caixa, [0, .006 * seno(k, 2), 0]), mais(M.caixa, [0, .006 * seno(k, 2), 0])] })],
    entrega: [2.6, k => { const t = suave(-.3, .6, seno(k, 1, -.25)); return { col: [.02 + .06 * t, -.08 * t, 0], pei: [0, -.14 * t, 0], cab: [.06, .05 * seno(k), 0], maos: [mais(M.cintura), { p: [mistura(.20, .13, t), mistura(1.03, 1.13, t), mistura(.20, .44, t)], f: [-.1, .1, 1], n: [-.3, 1, 0], ded: .5, c: [.8, -.9, -.4] }] }; }],
    aponta: [3.2, k => ({ quad: [.016, 0, 0], col: [0, -.10, 0], pei: [0, -.12, 0], cab: [-.02, .28 + .06 * seno(k), 0], maos: [M.cintura, mais(M.aponta, [0, .010 * seno(k, 4), .008 * seno(k, 4)])] })],
    pensa: [5, k => ({ quad: [-.018, 0, 0], col: [.03 + respira(k), 0, 0], pei: [.03, 0, 0], cab: [.03 + .03 * seno(k), .10 * seno(k), .11], maos: [mais(M.cruzaE, [.03, -.02, .02]), mais(M.queixo, [0, .004 * seno(k, 6), 0])] })],
    puxa: [1.7, k => { const t = seno(k); return { quad: [0, -.10 - .02 * t, -.13 - .05 * t], qr: [-.24 - .05 * t, -.20, 0], col: [.04, .05, 0], pei: [.05, .05, 0], cab: [.10, .20, .03 * seno(k, 2)], pes: [pe(-1, -.02, .17, 0, 0, .1), pe(1, .03, -.10, 0, 0, .5)], maos: [mais(M.puxa, [.01, .03, .10 - .05 * t]), mais(M.puxa, [.02, -.01, -.02 - .05 * t])] }; }],
    senta: [5, k => ({ solto: 1, joelho: .10, quad: [0, -.415, -.02], qr: [-.05, 0, 0], col: [.05 + respira(k), 0, 0], pei: [.02, 0, 0], cab: [.02, .20 * seno(k), .03], pes: [pe(-1, 0, .34), pe(1, 0, .36)], maos: [mais(M.colo, [.02, -.40, .02]), mais(M.colo, [.02, -.40, .02])].map(g => ({ ...g, fixo: 1, p: [g.p[0], .60, .30] })) })],
    dirige: [3, k => ({ solto: 1, joelho: .10, quad: [0, -.415, -.02], qr: [-.12, 0, 0], col: [.02, 0, 0], cab: [.05, .14 * seno(k), 0], pes: [pe(-1, 0, .38), pe(1, 0, .42)], maos: [mais(M.volante, [0, .03 * seno(k), 0]), mais(M.volante, [0, -.03 * seno(k), 0])] })],
    chuta: [1.5, k => { const p = suave(.0, .32, k) * suave(.46, .34, k), f = suave(.34, .50, k) * suave(.92, .60, k); return { quad: [-.05, -.02, -.02 * p], qr: [-.05 * f + .05 * p, .16 * p - .30 * f, .03], col: [.06, -.12 * p + .24 * f, 0], cab: [.22, 0, 0], pes: [pe(-1, .02), pe(1, -.01, -.26 * p + .36 * f, .10 * p + .20 * f, .7 * p + .35 * f)], maos: [mais(SOLTO, [.12 + .06 * f, .10, .05 - .12 * p + .2 * f]), mais(SOLTO, [.14, .10, .02 + .14 * p - .16 * f])] }; }],
    equilibra: [2.6, k => ({ quad: [.02 * seno(k), -.03, 0], qr: [0, 0, -.05 * seno(k)], col: [.04, 0, .09 * seno(k)], pei: [0, 0, .05 * seno(k)], cab: [.06, .10 * seno(k, 1, .2), -.10 * seno(k)], pes: [pe(-1, -.03, .02), pe(1, .03, -.02)], maos: [mais(M.asas, [0, .13 * seno(k, 1, .05), .02 * seno(k, 3)]), mais(M.asas, [0, -.13 * seno(k, 1, .05), .02 * seno(k, 3)])] })],
    apertado: [1.6, k => ({ quad: [.02, -.03, -.03], qr: [-.14, 0, -.10], col: [-.06, .05 * seno(k), -.08], cab: [-.04, -.10, .10 * seno(k)], pes: [pe(-1, .02, .05), pe(1, .06, -.04, 0, 0, .4)], maos: [mais(M.asas, [-.10, .06 * seno(k, 2), .06]), mais(M.asas, [-.04, .12 + .06 * seno(k, 2, .3), 0])] })],
    fixo: [4, k => ({ quad: [.010 * seno(k), 0, 0], col: [respira(k), 0, 0], cab: [0, .10 * seno(k), 0] })]
  };
  function grava() {
    const E = Osso.esqueleto(CORPO_GENTE.ossos), n = E.l.length; R = Osso.rig(E); R.poloR = { bracoE: [-.3, -.1, -1], bracoD: [.3, -.1, -1], coxaE: [0, 0, 1], coxaD: [0, 0, 1] }; const inv = E.sk.boneInverses; let linhas = 0;
    for (const k in CL) { const [d] = CL[k], q = Math.round(d * QPS); G.CLIPES[k] = { i: linhas, q, d, v: CL[k][2] || 0 }; linhas += q + 1; }
    const W = n * 3, D = new Uint16Array(W * linhas * 4), hf = T3.MathUtils, f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer), meio = v => { f32[0] = v; const x = u32[0], s = x >>> 16 & 0x8000, e = (x >>> 23 & 255) - 112; if (e <= 0) return s; return s | e << 10 | x >>> 13 & 0x3ff; };
    for (const k in CL) { const c = G.CLIPES[k]; for (let j = 0; j <= c.q; j++) { pose(CL[k][1](j % c.q / c.q)); E.B.raiz.updateMatrixWorld(true); E.l.forEach((b, i) => { const e = _m.multiplyMatrices(b.matrixWorld, inv[i]).elements; for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) D[((c.i + j) * W + i * 3 + r) * 4 + q] = meio(e[q * 4 + r]); }); } }
    const t = new DataTexture(D, W, linhas, RGBAFormat, HalfFloatType); t.minFilter = t.magFilter = LinearFilter; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.needsUpdate = true; G.tex = t; G.dim = [W, linhas]; G.E = E;
  }

  /* ---------- materiais ---------- */
  const VCOM = () => `attribute vec4 skinIndex,skinWeight,aC,aX; attribute vec4 iA,iB,iV; vec4 iP; vec3 cam_,cal_,cab_; float est_,fl_,ace_; uniform highp sampler2D tOsso; uniform float uT;
    vec3 abre(float f){ return vec3(floor(f/65536.),mod(floor(f/256.),256.),mod(f,256.))/255.; }
    void ficha(){ float f=iV.w; iP=vec4(abre(iB.x),mod(floor(f/16384.),256.)/255.); cam_=abre(iB.y); cal_=abre(iB.z); cab_=abre(iB.w); ace_=mod(f,32.)/31.; fl_=mod(floor(f/32.),32.); est_=mod(floor(f/1024.),16.); }
    mat4 osso(float b, float l){ float y=(l+.5)/${G.dim[1]}.; vec4 a=texture2D(tOsso,vec2((b*3.+.5)/${G.dim[0]}.,y)), c=texture2D(tOsso,vec2((b*3.+1.5)/${G.dim[0]}.,y)), d=texture2D(tOsso,vec2((b*3.+2.5)/${G.dim[0]}.,y)); return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.); }
    mat4 peleM(float l){ return osso(skinIndex.x,l)*skinWeight.x+osso(skinIndex.y,l)*skinWeight.y+osso(skinIndex.z,l)*skinWeight.z+osso(skinIndex.w,l)*skinWeight.w; }
    mat4 pele(){ mat4 m=peleM(iA.x); if(iA.z>.004) m=m*(1.-iA.z)+peleM(iA.y)*iA.z; return m; }
    vec3 forma(vec3 p){ float h=aX.w; p=mix(p,vec3(0.,1.425,-.004)+(p-vec3(0.,1.425,-.004))*iV.z,h); float z=aX.x*255.; float e=iP.w*2.-1.;
      if(z<.5||abs(z-9.)<.5){ float m=max(0.,aX.y*2.-1.); p.y+=m*.0085*e; p.x+=sign(p.x)*m*.003*max(0.,e); p.z-=m*.003*max(0.,e); }
      if(abs(z-4.)<.5&&mod(fl_,2.)>.5) p+=normal*.0125;
      if(abs(z-7.)<.5&&mod(floor(fl_/8.),2.)>.5&&position.y>1.60){ vec3 o=vec3(0.,1.632,-.02), rr=vec3(.138,.132,.158), q=(position-o)/rr; float l=length(q); p=o+q/l*min(l,.90)*rr; p=vec3(0.,1.425,-.004)+(p-vec3(0.,1.425,-.004))*iV.z; } return p; }`;
  function material() {
    const u = { tOsso: { value: G.tex } }, m = new MeshStandardMaterial({ roughness: 1, metalness: 0 }); m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u, { uT: Motor.u.uT, uCristal: { value: new Color("#b9f3ee") }, uLamp: Motor.u.uLamp });
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${VCOM()} varying vec4 vC; varying vec3 vR,vNR,vCor,vPele; flat varying vec4 vZ; flat varying vec4 vI; varying vec2 vE; varying float vY;`)
        .replace("#include <beginnormal_vertex>", `ficha(); mat4 PM=pele(); vec3 objectNormal=mat3(PM)*normal; vR=position; vNR=normal; vC=aC*aC; vC.a=aC.a;
          float z=floor(aX.x*255.+.5); vec3 pl=iP.rgb*iP.rgb, cm=cam_*cam_, cl=cal_*cal_, cb=cab_*cab_; vPele=pl; float fl=fl_, manga=mod(fl,2.);
          vCor=z<.5?cb:z<1.5?cm:z<2.5?cl:z<3.5?mix(vec3(.05,.035,.03),vec3(.85),step(16.,fl)*.95+.0):z<4.5?mix(pl,cm,manga):z<5.5?vec3(.62,.60,.56):z<6.5?cm*1.12+.02:z<7.5?cb:z<8.5?vec3(1.):z<10.5?cm:cl;
          vZ=vec4(z,fl,est_,iA.w); vE=aX.yz*2.-1.; float ps=fract(uT*.23+iA.w*7.31+.37*floor(uT*.23+iA.w*7.31)); vI=vec4(smoothstep(.0,.012,ps)*smoothstep(.040,.018,ps),iP.w*2.-1.,iV.x,ace_); vY=iV.y+position.y*length(instanceMatrix[1].xyz);`)
        .replace("#include <begin_vertex>", "vec3 transformed=(PM*vec4(forma(position),1.)).xyz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
        varying vec4 vC; varying vec3 vR,vNR,vCor,vPele; flat varying vec4 vZ; flat varying vec4 vI; varying vec2 vE; varying float vY; uniform vec3 uCristal; uniform float uT,uLamp; float rug,cris,corte; float fx(float a,float w,float px){ return smoothstep(w+px,w,abs(a)); }
        float hg(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }`)
        .replace("#include <color_fragment>", `
          float z=vZ.x, fl=vZ.y, es=floor(vZ.z+.5); vec3 c=vCor*vC.rgb; rug=.62; float px=length(fwidth(vR))*.7, ax=abs(vR.x), fr=step(0.,vNR.z);
          if(z>.5&&z<1.5||z>3.5&&z<4.5&&mod(fl,2.)>.5){                    // camisa
            rug=.85; float y=vR.y+(z>3.5?ax*.4:0.);
            if(es==1.){ c=mix(c,vec3(.92,.91,.87),smoothstep(-.1-px*40.,.1+px*40.,sin(y*150.))); }
            else if(es==2.){ float a=smoothstep(-.1,.1,sin(vR.x*110.)), b=smoothstep(-.1,.1,sin(y*110.)); c=mix(c*.55,c,a*.5+b*.5); c=mix(c,vec3(.9),max(fx(fract(vR.x*17.5)-.5,.03,px*17.),fx(fract(y*17.5)-.5,.03,px*17.))*.7); }
            else if(es==3.){ c=mix(c,c*.72+.02,smoothstep(.55,.75,sin(vR.x*330.))*smoothstep(.006,.002,px)); }
            else if(es==4.){ vec2 q=vec2(vR.x*30.+vR.z*8.,y*30.); vec2 i=floor(q); vec2 f=fract(q)-.5; f.x+=mod(i.y,2.)*.5-.25; c=mix(c,vec3(.96,.93,.86),smoothstep(.24+px*30.,.24,length(f))); }
            else if(es==6.){ c=mix(c,vec3(.93),fx(y-1.17,.022,px)); }
            if(es==5.||es==7.){ float w=es==7.?.012+.105*smoothstep(1.03,1.33,vR.y):0.; float pal=es==7.?fx(vR.x,w,px)*fr*step(1.02,vR.y)*step(z,1.5):0.; c=mix(c,vec3(.93,.94,.96),pal); if(es==7.){ float lap=smoothstep(.004+px,.0015,abs(ax-w))+smoothstep(.0035+px,.0012,abs(ax-w-.034-.02*smoothstep(1.1,1.3,vR.y)))*step(1.08,vR.y); c*=1.-.55*lap*fr*step(1.0,vR.y)*step(z,1.5); if(vR.y<1.03) c*=1.-.6*fx(vR.x,.0014,px)*fr*step(z,1.5); } }
            if((es==5.||es==3.)&&z<1.5&&fr>.5){ c*=1.-.35*smoothstep(.0022+px,.0008,abs(vR.x-.011)); vec2 b=vec2(vR.x,mod(vR.y+.01,.062)-.031); c=mix(c,vec3(.95),smoothstep(.0052+px,.0038,length(b))); }
            c*=.92+.10*hg(floor(vR.xy*900.))*smoothstep(.002,.0006,px)+.04; }
          else if(z>1.5&&z<2.5||z>10.5){                                    // calça, bermuda, jeans
            rug=.88; bool be=mod(floor(fl/2.),2.)>.5, sa=mod(floor(fl/4.),2.)>.5; float lim=sa?.60:.455; float pe=(be||sa)?smoothstep(lim-.0+px,lim-.0-px,vR.y):0.; c*=.90+.14*hg(floor(vR.xy*vec2(1300.,420.)))*smoothstep(.0016,.0005,px); if(!sa){ c*=1.-.35*smoothstep(.0022+px,.0008,abs(vR.z+.01))*step(.09,ax)*step(vR.y,.9); c*=1.-.4*fx(vR.y-.945,.0015,px); } c*=1.-.45*fx(vR.y-lim-.012,.0018,px)*((be||sa)?1.:0.); c=mix(c,vPele*vC.rgb,pe); rug=mix(rug,.6,pe); if((be||sa)&&vR.y<.17) c=vec3(.86); }
          else if(z>2.5&&z<3.5){ rug=.42; float la=step(.045,vR.z)*step(vR.z,.095)*step(abs(ax-.106),.018); c=mix(c,vec3(.93),la*smoothstep(-.2,.2,sin(vR.z*420.))*step(.06,vR.y)); }
          else if(z>6.5&&z<7.5){ rug=.52; float f=sin(vR.x*260.+vR.y*70.+sin(vR.z*90.)*2.)*.5+.5; c*=mix(1.,.72+.5*f,smoothstep(.004,.0015,px)); }
          else if(z>7.5&&z<8.5){                                            // olho: branco, íris, pupila, brilho e pálpebra
            rug=.12; vec2 olh=vec2(sin(floor(uT*.5+vZ.w*9.)*2.4+vZ.w*40.)*.16-sign(vR.x)*.12,sin(floor(uT*.5+vZ.w*9.)*5.1)*.06); vec2 l=vE-olh; float r=length(l), w=fwidth(r); vec3 ir=mix(vec3(.10,.045,.018),mix(vec3(.22,.11,.035),vec3(.10,.19,.14),step(.82,fract(vZ.w*13.7))),smoothstep(.44,.18,r)); c=mix(ir*1.5,vec3(.90,.885,.86),smoothstep(.45-w,.45+w,r)); c=mix(vec3(.012),c,smoothstep(.215-w,.215+w,r)); c*=1.-.8*smoothstep(.05,.0,abs(r-.45)); c=mix(c,vec3(1.6),smoothstep(.12+w,.12-w,length(l-vec2(-.15,.18))));
            float lt=mix(.76-.26*max(0.,-vI.y),-.55,vI.x), lb=-.78+.26*max(0.,vI.y)*(1.-vI.x); float pl=max(smoothstep(lt-w,lt+w,vE.y),smoothstep(lb+w,lb-w,vE.y)); c=mix(c*(1.-.45*smoothstep(lt-.35,lt,vE.y)),vPele*.88,pl); c=mix(c,vec3(.05,.03,.025),smoothstep(.055+w,.03,abs(vE.y-lt-.03))*.9); rug=mix(rug,.6,pl); }
          else if(z>9.5&&z<10.5) rug=.38; else if(z<.5){ rug=.56; c=vPele*vC.rgb; float e=vI.y;
            if(vR.z>.055&&vR.y>1.40&&vR.y<1.66){ float w=mix(.030,.044,max(0.,e)), u=ax/w, yc=1.4665+e*(.0125*u*u-.0045), ab=.026*smoothstep(.42,.95,e)*(1.-u*u), y=vR.y, d=u<1.?1.:0.;
              vec3 lab=mix(vPele,vec3(.46,.10,.085),.45); float dl=y>yc?(y-yc)/.0062:(yc-ab-y)/.0085; c=mix(c,lab,(1.-smoothstep(.55,1.05,dl+u*u*.55))*d*.8);
              float dentro=smoothstep(px,-px,y-yc)*smoothstep(-px,px,y-yc+ab)*d; vec3 bo=mix(vec3(.16,.022,.022),vec3(.62,.16,.15),smoothstep(yc-ab*.45,yc-ab,y)*step(.001,ab)); bo=mix(bo,vec3(.93,.91,.87),smoothstep(-px,px,y-yc+min(.0092,ab*.55))); c=mix(c,bo,dentro);
              c=mix(c,vPele*.22,smoothstep(.0019+px,.0007,abs(y-yc))*smoothstep(1.06,.94,u));
              float s=(ax-.019)/.070, ys=1.6185+.0095*sin(clamp(s,0.,1.)*2.6)+(1.-s)*max(0.,-e)*.013-(1.-s)*.002+.004*max(0.,e), gr=.0062*(1.-.55*s*s)*smoothstep(-.04,.10,s)*smoothstep(1.03,.90,s); c=mix(c,vCor*.85,smoothstep(gr+px,gr-px,abs(y-ys))*step(.0008,gr)); } }
          c*=mix(.62,1.,vC.a); diffuseColor.rgb=c;`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor=rug;")
        .replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse*=vC.a; reflectedLight.indirectSpecular*=vC.a*vC.a; if(vZ.x<.5){ vec3 sss=vec3(.95,.32,.18)*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.)*.16; reflectedLight.indirectDiffuse+=sss*diffuseColor.rgb; }")
        .replace("#include <emissivemap_fragment>", `corte=vI.z*4.2-.6-vY; cris=vI.z>=1.?0.:smoothstep(.12,-.12,corte); diffuseColor.rgb=mix(diffuseColor.rgb,uCristal*.62,cris); roughnessFactor=mix(roughnessFactor,.16,cris); float ff=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.4); totalEmissiveRadiance+=uCristal*cris*(.1+ff*.85); if(vI.z<1.) totalEmissiveRadiance+=vec3(.55,1.,.92)*smoothstep(.3,0.,abs(corte))*2.2*step(.001,vI.z); totalEmissiveRadiance+=diffuseColor.rgb*vI.w*(.10+ff*.5);`);
    }; m.customProgramCacheKey = () => "gente"; return m;
  }
  function materialSombra() { const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { tOsso: { value: G.tex }, uT: Motor.u.uT }); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${VCOM()}`).replace("#include <begin_vertex>", "ficha(); vec3 transformed=(pele()*vec4(forma(position),1.)).xyz;"); }; m.customProgramCacheKey = () => "gente-sombra"; return m; }

  /* ---------- lotes: uma malha por peça de roupa, cheia de instâncias ---------- */
  const LOTE = {}; let mat, matS; const AT = ["iA", "iB", "iV"], MAX = 220;
  const lote = n => { if (LOTE[n]) return LOTE[n]; if (!CORPO_GENTE.malhas[n]) return null; const g = Osso.malha(CORPO_GENTE, n), m = new InstancedMesh(g, mat, MAX); m.instanceMatrix.setUsage(DynamicDrawUsage); AT.forEach(a => { const b = new InstancedBufferAttribute(new Float32Array(MAX * 4), 4); b.setUsage(DynamicDrawUsage); g.setAttribute(a, b); }); m.customDepthMaterial = matS; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; m.visible = false; Motor.cena.add(m); return LOTE[n] = { m, n: 0, A: AT.map(a => g.attributes[a].array), M: m.instanceMatrix.array }; };

  /* ---------- quem é quem ---------- */
  const _c = new Color(), rgb = h => { _c.set(h); return [Math.sqrt(_c.r), Math.sqrt(_c.g), Math.sqrt(_c.b)]; }, PELES = ["#f2c9a5", "#e3ab7f", "#cf9163", "#b3744a", "#92582f", "#6d3f22", "#4d2b18", "#dba27a", "#a5673f"], CAB = ["#17100c", "#2b1a10", "#3d2415", "#5b371d", "#7a4a24", "#a8763c"], CAMISAS = ["#e2574c", "#2f7fd6", "#f0b429", "#2ea36a", "#8a63c9", "#ef8a3c", "#16a3a0", "#f3efe6", "#d9508a", "#34495e"], CALCAS = ["#2b3f5c", "#3b4a59", "#5a4a3a", "#26303a", "#7b6a52", "#4a5b73", "#8a7f6c"];
  const HC = ["cab_curto", "cab_curto", "cab_afro", "cab_calvo", "cab_curto", "cab_cacho"], MC = ["cab_longo", "cab_coque", "cab_rabo", "cab_cacho", "cab_afro", "cab_longo"]; let sem = 11; const rnd = () => (sem = sem * 16807 % 2147483647) / 2147483647, um = l => l[rnd() * l.length | 0];
  /* o: corpo, cab, camisa, estampa, calca, pele, cabelo, extras [[nome, cor]], manga, bermuda, saia, esc, cabeca, clipe, humor, obj | (x,y,z,g) */
  G.nova = (o = {}) => {
    const f = o.corpo ? o.corpo === "mulher" : rnd() < .5, saia = o.saia ?? (f && !o.calca && rnd() < .3), be = o.bermuda ?? false, manga = o.manga ?? (o.estampa === 7 || rnd() < .25), cr = o.cor || {};
    const p = { corpo: f ? "mulher" : "homem", cab: o.cab === undefined ? um(f ? MC : HC) : o.cab, extras: (o.extras || []).map(([n, c]) => [n, rgb(c || "#ffffff")]), pele: rgb(o.pele || um(PELES)), camisa: rgb(o.camisa || um(CAMISAS)), estampa: o.estampa ?? um([0, 0, 1, 2, 3, 4, 5, 5]), calca: rgb(o.calca || um(CALCAS)), cabelo: rgb(o.cabelo || um(CAB)), fl: (manga ? 1 : 0) + (be ? 2 : 0) + (saia ? 4 : 0) + ((o.extras || []).some(e => /capacete|bone|chapeu/.test(e[0])) ? 8 : 0) + (rnd() < .4 ? 16 : 0), esc: o.esc ?? 1, larg: o.larg ?? .95 + rnd() * .12, cabeca: o.cabeca ?? 1.26, humor: o.humor ?? .25, H: o.humor ?? .25, sem: rnd(), obj: o.obj || null, vida: o.vida || null, aceso: 0, x: o.x || 0, y: o.y || 0, z: o.z || 0, g: o.g || 0, on: true, a: o.clipe || "parado", ta: rnd() * 5, b: null, tb: 0, k: 0, vel: o.vel ?? .92 + rnd() * .16 };
    if (saia) p.extras.push(["saia", [1, 1, 1]]); p.partes = [p.corpo, p.cab, ...p.extras.map(e => e[0])].filter(Boolean); G.todos.push(p); return p;
  };
  G.tira = p => { const i = G.todos.indexOf(p); if (i >= 0) G.todos.splice(i, 1); };
  /* troca de movimento com passagem suave; mant = manter a fase (andar → correr) */
  G.toca = (p, c, o = {}) => { if ((p.b || p.a) === c) return; if (p.b && p.k > .5) { p.a = p.b; p.ta = p.tb; } p.b = c; p.tb = o.fase !== undefined ? o.fase * G.CLIPES[c].d : o.mant ? p.ta / G.CLIPES[p.a].d * G.CLIPES[c].d : rnd() * G.CLIPES[c].d; p.k = 0; p.dk = 1 / (o.t ?? .28); if (o.vel) p.vel = o.vel; };

  const pac = c => Math.round(c[0] * 255) * 65536 + Math.round(c[1] * 255) * 256 + Math.round(c[2] * 255), _mw = new Matrix4(), _pos = new Vector3(), _esc = new Vector3(), UP = new Vector3(0, 1, 0);
  G.passo = (dt, t) => {
    if (!mat) return; const cam = Motor.cam.position, tg = Math.tan(Motor.cam.fov * PI / 360), H = Motor.h || 700, L = Motor.nivel; for (const n in LOTE) LOTE[n].n = 0;
    const calmo = Motor.calmo, lod = [150, 120, 95, 70][L];
    for (const p of G.todos) {
      if (!p.on) continue; let vis = true;
      if (p.obj) { for (let o = p.obj; o; o = o.parent) if (!o.visible) { vis = false; break; } if (!vis) continue; p.obj.updateWorldMatrix(true, false); _mw.copy(p.obj.matrixWorld); _pos.setFromMatrixPosition(_mw); }
      else { _mw.makeRotationY(p.g); _mw.setPosition(p.x, p.y, p.z); _pos.set(p.x, p.y, p.z); }
      const dist = _pos.distanceTo(cam), px = p.esc * 1.7 / Math.max(.1, dist * tg * 2) * H; if (px < 5 || dist > (p.ate || 260)) continue; _v.copy(_pos).setY(_pos.y + .7).project(Motor.cam); if (Math.abs(_v.x) > 1.25 || Math.abs(_v.y) > 1.45 || _v.z > 1) { if (px < 500) { if (!calmo) avanca(p, dt); continue; } }
      if (!calmo) avanca(p, dt); const A = G.CLIPES[p.a], la = A.i + (calmo ? .2 : p.ta / A.d % 1) * A.q; let lb = la, k = 0; if (p.b) { const B = G.CLIPES[p.b]; lb = B.i + p.tb / B.d % 1 * B.q; k = p.k * p.k * (3 - 2 * p.k); }
      p.H = mistura(p.H, p.fala && !calmo ? lim(p.humor * .4 + Math.max(0, S(t * 13 + p.sem * 9) * S(t * 5.1 + p.sem * 5)) * .8, -1, 1) : p.humor, 1 - Math.exp(-dt * (p.fala ? 22 : 5))); const e = p.esc, ew = e * p.larg, m = _mw.elements, suf = px < lod ? "_l" : "", vida = p.vida ? p.vida.u ? p.vida.u.uVida.value : p.vida.v : 1, ac = p.vida && p.vida.u ? p.vida.u.uAceso.value : p.aceso;
      for (let q = 0; q < p.partes.length; q++) {
        const n = p.partes[q], l = lote(n + suf) || (suf ? null : lote(n)); if (!l || l.n >= MAX) continue; const i = l.n++, j = i * 16, w = i * 4, a = l.A, x = q > 1 ? p.extras[q - 2][1] : null;
        for (let r = 0; r < 12; r++) l.M[j + r] = m[r] * (r > 3 && r < 8 ? e : ew); for (let r = 12; r < 16; r++) l.M[j + r] = m[r];
        a[0][w] = la; a[0][w + 1] = lb; a[0][w + 2] = k; a[0][w + 3] = p.sem; const cm = x && n !== "saia" ? x : p.camisa; a[1][w] = pac(p.pele); a[1][w + 1] = pac(cm); a[1][w + 2] = pac(p.calca); a[1][w + 3] = pac(p.cabelo);
        a[2][w] = vida; a[2][w + 1] = p.y0 || 0; a[2][w + 2] = p.cabeca; a[2][w + 3] = Math.round(lim(p.H * .5 + .5) * 255) * 16384 + p.estampa * 1024 + (n === "saia" ? 0 : p.fl) * 32 + Math.round(lim(ac) * 31);
      }
    }
    for (const n in LOTE) { const l = LOTE[n]; l.m.count = l.n; l.m.visible = l.n > 0; if (l.n) { l.m.instanceMatrix.clearUpdateRanges(); l.m.instanceMatrix.addUpdateRange(0, l.n * 16); l.m.instanceMatrix.needsUpdate = true; AT.forEach(a => { const b = l.m.geometry.attributes[a]; b.clearUpdateRanges(); b.addUpdateRange(0, l.n * 4); b.needsUpdate = true; }); } }
  };
  function avanca(p, dt) { p.ta += dt * p.vel; if (p.b) { p.tb += dt * p.vel; p.k += dt * p.dk; if (p.k >= 1) { p.a = p.b; p.ta = p.tb; p.b = null; p.k = 0; } } }

  /* ---------- quem mora dentro de um objeto: a peça guarda o lugar e a pessoa acompanha ---------- */
  G.poe = (h, pai, m) => { const o = new Object3D(); h.m.decompose(o.position, o.quaternion, _esc); pai.add(o); const { x, y, z, g, ...r } = h.o; h.q = G.nova({ ...r, esc: _esc.y, obj: o, vida: m && m.u ? m : null }); h.q.y0 = o.position.y; o.scale.setScalar(1); return h.q; };

  /* ---------- andar pelo chão: percorre pontos, vira o corpo, acerta a passada à velocidade e para com calma ---------- */
  G.vai = (p, pts, o = {}) => { p.rota = pts.slice(); p.chega = o; p.corre = !!o.corre; };
  const volta = a => Math.atan2(S(a), C(a));
  G.caminha = (p, dt) => {
    if (!p.rota) { if (p.rumo !== undefined) { const d = volta(p.rumo - p.g); p.g += d * (1 - Math.exp(-dt * 5)); } return; }
    const [x, z] = p.rota[0], dx = x - p.x, dz = z - p.z, D = Math.hypot(dx, dz), ult = p.rota.length < 2; if (Motor.calmo) { const q = p.rota[p.rota.length - 1]; p.x = q[0]; p.z = q[1]; p.rota = null; return fim(p); }
    if (D < (ult ? .04 : .35) * p.esc) { p.rota.shift(); if (!p.rota.length) { p.rota = null; p.v = 0; return fim(p); } return; }
    const c = p.leva ? "leva" : p.corre ? "corre" : "anda", vc = G.CLIPES[c].v * p.esc, alvo = vc * (p.pressa || 1) * (ult ? Math.min(1, .35 + D / (vc * .7)) : 1); p.v = mistura(p.v || 0, alvo, 1 - Math.exp(-dt * 5)); const g = Math.atan2(dx, dz), dg = volta(g - p.g); p.g += dg * (1 - Math.exp(-dt * 7)); const an = p.v * dt * Math.max(.15, C(dg)); p.x += S(mistura(g, p.g, .35)) * an; p.z += C(mistura(g, p.g, .35)) * an; G.toca(p, c, { mant: 1 }); p.vel = Math.max(.35, p.v / vc);
  };
  function fim(p) { const o = p.chega || {}; if (o.g !== undefined) p.rumo = o.g; p.vel = .92 + p.sem * .16; if (o.clipe) G.toca(p, o.clipe, { t: .35 }); if (o.humor !== undefined) p.humor = o.humor; if (o.fim) o.fim(p); }

  /* ---------- visitantes: passeiam na parada em que a câmera está, param diante dos objetos e reagem ---------- */
  const vis = [], ROUPA = [[["celular", "#1c2230"]], [["mochila", "#e2574c"]], [["maleta", "#6b3b22"]], [["bone", "#1c7fe0"]], [["oculos"]], [["sacola", "#ffc21f"]], [["chapeu", "#e9c99a"]], [["mochila", "#2ea36a"], ["bone", "#e2574c"]], []]; let casa = null, festa = 0;
  function destino(v, d) { const n = d.pecas.length, k = rnd() * n | 0, a = d.pecas[k].a + (rnd() - .5) * .24; return { k, a, r: 5.72 + (rnd() - .5) * .34 }; }
  const rumoA = (d, a, r) => [d.pos.x + S(a) * r, d.pos.z + C(a) * r];
  function sai(v, d) { const q = destino(v, d), pts = [], da = volta(q.a - v.a), n = Math.max(1, Math.ceil(Math.abs(q.a - v.a) / .16)); for (let i = 1; i <= n; i++) pts.push(rumoA(d, v.a + (q.a - v.a) * i / n, i === n ? q.r : 5.72 + v.faixa)); v.a = q.a; v.foco = q.k; const cr = v.p.extras.map(e => e[0]); G.vai(v.p, pts, { g: q.a + (rnd() - .5) * .3, clipe: cr.includes("celular") && rnd() < .6 ? "celular" : um(["pensa", "ouve", "aponta", "fala", "parado", "espera"]), humor: .35, fim: () => { v.p.fala = (v.p.b || v.p.a) === "fala"; v.t = 4 + rnd() * 7; } }); v.t = 99; v.p.fala = false; }
  G.visitas = (dt, t) => {
    if (!window.Mundo || !Mundo.docas.length) return; if (!vis.length) for (let i = 0; i < 9; i++) { const p = G.nova({ extras: ROUPA[i], esc: .60, vel: 1, ate: 60 }); p.on = false; vis.push({ p, a: 0, t: 0, faixa: (i % 3 - 1) * .20 }); }
    const c = Camera.centro, perto = Camera.m.dist.x < 62 ? Mundo.docas.find(d => Math.hypot(d.pos.x - c.x, d.pos.z - c.z) < 14) : null, max = [3, 5, 7, 9][Motor.nivel];
    if (perto !== casa) { if (perto) { casa = perto; vis.forEach((v, i) => { const q = destino(v, casa); v.a = q.a; [v.p.x, v.p.z] = rumoA(casa, q.a, q.r); v.p.y = casa.pos.y + .06; v.p.g = q.a; v.p.rumo = q.a; v.p.rota = null; v.p.b = null; v.p.a = um(["pensa", "ouve", "parado", "espera"]); v.p.fala = false; v.t = 1 + i * 1.3 + rnd() * 3; }); } else casa = null; }
    vis.forEach((v, i) => { v.p.on = !!casa && i < max; if (!v.p.on || Motor.calmo) return; G.caminha(v.p, dt); if (festa > 0 && !v.p.rota) return; if ((v.t -= dt) < 0) sai(v, casa); }); if (festa > 0 && (festa -= dt) <= 0) vis.forEach(v => { v.t = 1 + rnd() * 4; G.toca(v.p, "parado"); v.p.humor = .3; });
  };
  G.reage = h => { if (!casa || Motor.calmo) return; if (h === "feliz") { festa = 3.4; vis.forEach(v => { v.p.rota = null; v.p.fala = false; v.p.humor = 1; const cam = Motor.cam.position; v.p.rumo = Math.atan2(cam.x - v.p.x, cam.z - v.p.z); G.toca(v.p, um(["comemora", "torce", "palmas", "palmas", "acena"])); }); } else if (h === "triste") { festa = 2.4; vis.forEach(v => { if (v.p.rota) return; v.p.humor = -.5; v.p.fala = false; G.toca(v.p, um(["aflito", "pensa", "triste", "espera"])); }); } };
  G.vis = vis;
  G.inicia = () => { if (mat) return; grava(); mat = material(); matS = materialSombra(); Motor.passos.push(G.visitas); Motor.depois.push(G.passo); };
  G.rnd = rnd; G.um = um; G.PELES = PELES; G.CAMISAS = CAMISAS; G.CL = CL;
  return G;
})();
