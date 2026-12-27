/* Monta a Estrada 6.348: 16 paradas em três patamares da serra, ligadas pelo mesmo asfalto que os carros percorrem. */
window.Estrada = (() => {
  const { Vector3, Group, InstancedMesh, Color, MeshStandardMaterial, Object3D, MathUtils } = T3, { Peca, OURO, ACO } = Kit, PI = Math.PI, S = Math.sin, C = Math.cos;
  const P = { docas: [], por: {}, RAIO: 10.6 }, FILA = [[5, 24.6, 34.5, 1.75], [5, 27, 0, 7.2], [6, 25.4, -34, 13.7]], RECUO = 13.55;
  const lugar = i => { const f = i < 5 ? 0 : i < 10 ? 1 : 2, k = i - f * 5, [n, passo, z, y] = FILA[f], c = (n - 1) / 2, x = (f === 1 ? c - k : k - c) * passo; return new Vector3(x, y, z - Math.abs(k - c) * 1.2); };
  const ang = (n, i) => (n < 2 ? 0 : (i / (n - 1) - .5) * Math.min(236, 27 * (n - 1))) * PI / 180;   // objetos em arco na frente da parada

  function base(d, n) {
    const p = new Peca(), R = P.RAIO, c = d.cor;
    p.tr([[0, -.02], [R - .9, 0], [R - .28, -.05], [R, -.32], [R - .06, -.8], [R - .6, -2.4], [0, -2.5]].reverse(), "branco", { n: 72, r: .5 });
    /* calçada de pedra em ondas, como na orla */
    for (let i = 0; i < 48; i++) { const a = i / 48 * 2 * PI, r = 6.15; p.cx(.42, .03, 1.1, i % 2 ? "#dfe6e6" : "#8fa3a8", { x: S(a) * r, z: C(a) * r, y: .005, ry: a * 180 / PI + 24, b: 0, r: .8 }); }
    p.tr([[R - 2.5, .012], [R - 2.38, .05], [R - 2.24, .05], [R - 2.12, .012]].reverse(), c, { n: 72, r: .3 }).cl(5.5, 5.5, .05, "#" + new Color(c).lerp(new Color("#eef6f4"), .8).getHexString(), { n: 56, r: .55 }).to(5.5, .07, "ouro", { rx: 90, y: .05, ...OURO }).to(R - .1, .1, c, { rx: 90, y: -.5, l: .9 });
    for (let i = 0; i < n; i++) { const a = ang(n, i), x = S(a) * 7.9, z = C(a) * 7.9; p.cl(1.42, 1.56, .26, "branco", { x, z, n: 32 }).to(1.44, .055, c, { x, z, y: .27, rx: 90, l: .5 }); }
    /* marco de quilômetro e canteiros */
    { const a = 142 * PI / 180, x = S(a) * 9.2, z = C(a) * 9.2; p.cx(.09, 2.1, .09, "cinza", { x, z, b: .02, ...ACO }).cx(1.25, 1.05, .08, "#0a6b4a", { x, y: 1.7, z, b: .03 }).cx(1.17, .97, .09, "branco", { x, y: 1.74, z, b: .02 }).cx(1.11, .91, .1, "#0a6b4a", { x, y: 1.77, z, b: .02 }).tx("km\n" + (d.i + 1), .9, .82, { x, y: 2.22, z: z + .06, cor: "branco" }); }
    [118, 242].forEach((g, j) => { const a = g * PI / 180, x = S(a) * 9.1, z = C(a) * 9.1; p.cl(.8, .7, .5, "branco", { x, z }).cl(.72, .72, .06, "cafe", { x, z, y: .46, r: .9 }); for (let i = 0; i < 9; i++) p.es(.2, i % 3 ? "folha" : ["rosa", "sol"][j], { x: x + C(i * 2.4) * .42, y: .62 + (i % 3) * .1, z: z + S(i * 2.4) * .42, n: 8, r: .8 }); });
    d.g.add(p.fim(d.mat));
    /* anel de progresso: um segmento por ideia aprendida */
    const q = P.gomos = 8; d.segs = new InstancedMesh(new T3.RoundedBoxGeometry(1, .16, .3, 1, .05), new MeshStandardMaterial({ roughness: .3 }), n * q); const o = new Object3D(), tot = 2 * PI * .74, w = tot / n; for (let i = 0; i < n * q; i++) { const a = -tot / 2 + ((i / q | 0) + .05 + (i % q + .5) / q * .9) * w; o.position.set(S(a) * (R - .62), .1, C(a) * (R - .62)); o.rotation.y = a; o.scale.set((R - .62) * w * .9 / q * 1.06, 1, 1); o.updateMatrix(); d.segs.setMatrixAt(i, o.matrix); d.segs.setColorAt(i, new Color("#cfdcdc")); } d.g.add(d.segs);
    /* festa de quem fecha a parada: coqueiros, bandeirinhas e luzes */
    const j = new Peca(), pts = [138, 162, 198, 222].map(a => [S(a * PI / 180) * 9.2, C(a * PI / 180) * 9.2]); pts.forEach(([x, z], i) => { Terra.coqueiro(j, { x, z, h: 3.4 + (i % 2) * .7, s: i + .5 }); });
    const K = ["coral", "sol", "azul", "folha", "rosa", "turq"], arco = [128, 152, 180, 208, 232].map(a => [S(a * PI / 180) * 9.6, 4.6, C(a * PI / 180) * 9.6]); arco.forEach(([x, y, z]) => j.cl(.05, .06, y, "branco", { x, z, n: 8 })); for (let q = 0; q < 4; q++) for (let i = 1; i < 12; i++) { const t = i / 12, a = arco[q], b = arco[q + 1], x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t, y = 4.55 - S(t * PI) * .7; j.ex([[-.15, 0], [.15, 0], [.15, -.34], [0, -.2], [-.15, -.34]], .02, K[(i + q) % 6], { x, y, z, ry: Math.atan2(-(b[2] - a[2]), b[0] - a[0]) * 180 / PI, b: 0, l: .25 }); if (i % 3 === 0) j.es(.07, "sol", { x, y: y + .06, z, l: 4, n: 6 }); }
    d.jardim = j.fim(P.matMata = P.matMata || Kit.material({ mata: 1 })); d.jardim.visible = false; d.g.add(d.jardim);
  }

  /* lista = [{ id, nome, cor, cenas:[{ p:[nome, ...args] }] }] */
  P.monta = async (lista, avanca = () => {}) => {
    const n = lista.length, geral = Kit.material(), pos = lista.map((_, i) => lugar(i)); P.geral = geral;
    const pts = [], y0 = -.06; pos.forEach((q, i) => { const f = i < 5 ? 0 : i < 10 ? 1 : 2; if (i === 5 || i === 10) { const s = i === 5 ? 1 : -1, a = pos[i - 1]; pts.push(new Vector3(a.x + s * 15, a.y + .3, a.z - RECUO + .6), new Vector3(a.x + s * 29, a.y + 1.2, a.z - RECUO - 5.500), new Vector3(Math.max(Math.abs(a.x), Math.abs(q.x)) * s + s * 31.5, (a.y + q.y) / 2, (a.z + q.z) / 2 - RECUO), new Vector3(q.x + s * 27, q.y - 1.1, q.z - RECUO + 5.500), new Vector3(q.x + s * 14, q.y - .2, q.z - RECUO)); } pts.push(new Vector3(q.x, q.y + y0, q.z - RECUO)); });
    const a = pts[0], b = pts[pts.length - 1]; pts.unshift(new Vector3(a.x - 58, 3.4, a.z - 15), new Vector3(a.x - 38, 2.5, a.z - 5), new Vector3(a.x - 18, 1.9, a.z - .4)); pts.push(new Vector3(b.x + 17, b.y + .1, b.z - .4), new Vector3(b.x + 36, b.y + .3, b.z + 3), new Vector3(b.x + 56, b.y + .2, b.z + 9));
    await Terra.monta(pos, pts, geral, async k => avanca(k * .3));
    for (let i = 0; i < n; i++) {
      const l = lista[i]; await avanca(.3 + (i + 1) / (n + 1) * .68);
      const d = { ...l, i, pos: pos[i], g: new Group(), mat: Kit.material(), pecas: [], cor: l.cor }; d.g.position.copy(d.pos); Motor.cena.add(d.g); P.docas.push(d); P.por[l.id] = d;
      base(d, l.cenas.length); const m = new Peca(); d.anima = (window.Marcos && Marcos[l.id] ? Marcos[l.id](m, l.cor) : (m.cx(3, 5, 3, l.cor), null)) || null; d.marco = m.fim(d.mat); d.marco.position.z = -2.2; d.marco.scale.setScalar(.92); d.g.add(d.marco);
      l.cenas.forEach((c, k) => {
        const a = ang(l.cenas.length, k), q = new Peca(), mat = Kit.material({ vida: 0, alt: 3 }), an = (window.Pecas && Pecas[c.p[0]] ? Pecas[c.p[0]] : q2 => { (P.faltam = P.faltam || new Set()).add(c.p[0]); q2.cx(1.4, 1.4, 1.4, l.cor); })(q, l.cor, ...c.p.slice(1)) || null; const g = q.fim(mat); const s = new Group(); s.add(g); s.position.set(S(a) * 7.9, .3, C(a) * 7.9); s.rotation.y = a; d.g.add(s); d.pecas.push({ s, g, mat, an, a, vida: 0, alvo: 0 });
      });
    }
    if (window.Vida) Vida.cria(); Kit.limpaCache();
    Motor.passos.push((dt, t) => {
      const c = Camera.centro, perto = Camera.m.dist.x < 62, o = Camera.olho, vx = o.x - c.x, vz = o.z - c.z, vv = vx * vx + vz * vz || 1; P.docas.forEach(d => { const q = Math.hypot(d.pos.x - c.x, d.pos.z - c.z);
        /* ao olhar um objeto de perto, a parada vizinha some se ficar entre ele e a câmera */
        const u = Math.min(1, Math.max(0, ((d.pos.x - c.x) * vx + (d.pos.z - c.z) * vz) / vv)); d.g.visible = !(P.foco && P.foco[0] !== d && o.y < 16 && Math.hypot(d.pos.x - c.x - vx * u, d.pos.z - c.z - vz * u) < P.RAIO + 1); if (d.anima && !Motor.calmo && (q < 50 || (Motor.t * 60 | 0) % 2 === d.i % 2)) d.anima(t); const longe = q > 46 && perto; d.pecas.forEach((p, k) => { p.s.visible = !longe; if (p.vida !== p.alvo) { p.vida += Math.sign(p.alvo - p.vida) * Math.min(Math.abs(p.alvo - p.vida), dt * .75); p.mat.u.uVida.value = p.vida; }
        const f = P.foco && P.foco[0] === d && P.foco[1] === k; p.f = MathUtils.damp(p.f || 0, f ? 1 : 0, 5, dt); if (q < 26 && !Motor.calmo) { p.g.rotation.y = S(t * .7 + k) * .16 * (.3 + p.f); p.g.position.y = p.f * (.16 + S(t * 1.5) * .06); if (p.an) p.an(t, p.f); } p.g.scale.setScalar(1 + p.f * .14); p.mat.u.uAceso.value = p.f * .35; }); });
      Motor.sombraViva = perto || (Motor.t * 60 | 0) % 6 === 0;
    });
  };
  P.pinta = (id, feitas, total) => { const d = P.por[id]; if (!d) return; const c = new Color(d.cor), v = new Color("#cfdcdc"); d.pecas.forEach((p, k) => { p.alvo = feitas.includes(k) ? 1 : 0; for (let i = 0; i < P.gomos; i++) d.segs.setColorAt(k * P.gomos + i, feitas.includes(k) ? c : v); }); d.segs.instanceColor.needsUpdate = true; d.jardim.visible = feitas.length >= total; Motor.sombraSuja = 3; };
  P.jaPinta = () => P.docas.forEach(d => d.pecas.forEach(p => { p.vida = p.alvo; p.mat.u.uVida.value = p.vida; }));
  P.mostra = (id, k) => { const d = P.por[id]; if (d && d.pecas[k]) d.pecas[k].alvo = 1; };
  /* enquadramentos */
  P.vista = { geral: () => ({ x: 0, y: 8, z: -3, guina: .05, mergulho: .44, dist: 150, tempo: 1 }),
    doca: (id, o = {}) => { const d = P.por[id]; return { x: d.pos.x, y: d.pos.y + 4, z: d.pos.z, guina: .28, mergulho: .36, dist: 40, tempo: .8, ...o }; },
    cena: (id, k, o = {}) => { const d = P.por[id], p = d.pecas[k]; return { x: d.pos.x + S(p.a) * 7.2, y: d.pos.y + 1.75, z: d.pos.z + C(p.a) * 7.2, guina: p.a * .86 + .16, mergulho: .2, dist: 10.5, tempo: .7, ...o }; } };
  return P;
})();
