/* Monta o jogo sobre o mapa: 17 paradas, cada uma no país que viveu aquela ideia, com um marco e um objeto por ideia. */
window.Mundo = (() => {
  const { Vector3, Group, InstancedMesh, Color, MeshStandardMaterial, Object3D, MathUtils } = T3, { Peca, OURO, ACO } = Kit, PI = Math.PI, S = Math.sin, C = Math.cos;
  const P = { docas: [], por: {}, RAIO: 10.6 };
  const ang = (n, i) => (n < 2 ? 0 : (i / (n - 1) - .5) * Math.min(236, 27 * (n - 1))) * PI / 180;   // objetos em arco na frente do marco

  function base(d, n) {
    const p = new Peca(), R = P.RAIO, c = d.cor;
    p.tr([[0, -.02], [R - .9, 0], [R - .28, -.05], [R, -.32], [R - .06, -.8], [R - .4, -2.4], [0, -2.5]].reverse(), "branco", { n: 72, r: .5, tex: 7 });
    /* rosa dos ventos no piso */
    for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, L = i % 4 === 0 ? 2.3 : i % 2 === 0 ? 1.7 : 1.1; p.ex([[-.3, 0], [.3, 0], [0, L]], .02, i % 4 === 0 ? c : i % 2 ? "#c3d0d8" : "#7f97a5", { x: S(a) * 5.35, z: C(a) * 5.35, y: .012, rx: -90, ry: a * 180 / PI + 180, b: 0, r: .7 }); }
    p.tr([[R - 2.5, .012], [R - 2.38, .05], [R - 2.24, .05], [R - 2.12, .012]].reverse(), c, { n: 72, r: .3 }).cl(5.1, 5.1, .05, "#" + new Color(c).lerp(new Color("#eef4f6"), .82).getHexString(), { n: 56, r: .55, tex: 7 }).to(5.1, .07, "ouro", { rx: 90, y: .05, ...OURO }).to(R - .1, .1, c, { rx: 90, y: -.5, l: .9 });
    for (let i = 0; i < 72; i++) { const a = i / 72 * 2 * PI; p.cx(i % 6 ? .05 : .09, .02, i % 6 ? .2 : .42, "#8aa0ad", { x: S(a) * (R - 1.25), z: C(a) * (R - 1.25), y: .004, ry: a * 180 / PI, b: 0 }); }
    for (let i = 0; i < n; i++) { const a = ang(n, i), x = S(a) * 7.9, z = C(a) * 7.9; p.cl(1.42, 1.56, .26, "branco", { x, z, n: 32 }).to(1.44, .055, c, { x, z, y: .27, rx: 90, l: .5 }); }
    const beira = ang(n, n - 1) * 180 / PI + 31; { const a = (beira + 17) * PI / 180, x = S(a) * 9.2, z = C(a) * 9.2; p.cl(.05, .06, 3.2, "cinza", { x, z, n: 10, ...ACO }).es(.1, "ouro", { x, y: 3.25, z, ...OURO }).placa(d.cidade, Math.max(1.6, d.cidade.length * .2 + .5), .62, c, { x, y: 2.3, z: z + .08 }); }
    [beira, -beira].forEach((g, j) => { const a = g * PI / 180, x = S(a) * 9.1, z = C(a) * 9.1; p.cl(.8, .7, .5, "branco", { x, z }).cl(.72, .72, .06, "cafe", { x, z, y: .46, r: .9 }); [[0, 0, 1.15], [.38, .22, .8], [-.36, .26, .85], [.02, -.42, .8]].forEach(([a, b, e], i) => Flora.planta("arbusto", d.pos.x + x + a, d.pos.y + .50, d.pos.z + z + b, e, i * 2, [["#ff5d8f", "#ffc83a"][j], "#ffffff"][i % 2])); });
    d.g.add(p.fim(d.mat));
    /* anel de progresso: um segmento por ideia aprendida */
    const q = P.gomos = 8; d.segs = new InstancedMesh(new T3.RoundedBoxGeometry(1, .06, .34, 1, .02), new MeshStandardMaterial({ roughness: .3 }), n * q); const o = new Object3D(), tot = 2 * PI * .74, w = tot / n; for (let i = 0; i < n * q; i++) { const a = -tot / 2 + ((i / q | 0) + .05 + (i % q + .5) / q * .9) * w; o.position.set(S(a) * (R - .62), -.012, C(a) * (R - .62)); o.rotation.y = a; o.scale.set((R - .62) * w * .9 / q * 1.06, 1, 1); o.updateMatrix(); d.segs.setMatrixAt(i, o.matrix); d.segs.setColorAt(i, new Color("#cfdcdc")); } d.g.add(d.segs);
    /* festa de quem fecha a parada: bandeirinhas e luzes */
    const j = new Peca(), K = ["coral", "sol", "azul", "folha", "rosa", "turq"], arco = [-2, -1, 0, 1, 2].map(k => 180 + k * (170 - beira) / 2).map(a => [S(a * PI / 180) * 9.6, 4.6, C(a * PI / 180) * 9.6]); arco.forEach(([x, y, z]) => j.cl(.05, .06, y, "branco", { x, z, n: 8 })); for (let q = 0; q < 4; q++) for (let i = 1; i < 12; i++) { const t = i / 12, a = arco[q], b = arco[q + 1], x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t, y = 4.55 - S(t * PI) * .7; j.ex([[-.15, 0], [.15, 0], [.15, -.34], [0, -.2], [-.15, -.34]], .02, K[(i + q) % 6], { x, y, z, ry: Math.atan2(-(b[2] - a[2]), b[0] - a[0]) * 180 / PI, b: 0, l: .25 }); if (i % 3 === 0) j.es(.07, "sol", { x, y: y + .06, z, l: 4, n: 6 }); }
    d.jardim = j.fim(P.matFesta = P.matFesta || Kit.material()); d.jardim.visible = false; d.g.add(d.jardim);
  }

  /* lista = [{ id, nome, cor, cidade, lugar:[lon,lat], cenas:[{ p:[nome, ...args] }] }] */
  P.monta = async (lista, avanca = () => {}) => {
    const n = lista.length; Gente.inicia();
    const alvo = lista.map(l => { const [x, z] = Mapa.P(...l.lugar); return { pos: new Vector3(x, 0, z), vila: l.vila }; }); if (window.Ilha) { const [x, z] = Mapa.P(...Ilha.lugar); Ilha.pos.set(x, .9, z); Mapa.chatos.push({ x, z, r: 0, y: 0 }); }
    await Mapa.monta(alvo, k => avanca(k)); if (window.Ilha) { Ilha.monta(); await avanca(.38); }
    for (let i = 0; i < n; i++) {
      const l = lista[i]; await avanca(.38 + (i + 1) / (n + 1) * .6);
      const d = { ...l, i, pos: alvo[i].pos, g: new Group(), mat: Kit.material(), pecas: [], cor: l.cor }; d.g.position.copy(d.pos); Motor.cena.add(d.g); P.docas.push(d); P.por[l.id] = d;
      base(d, l.cenas.length); const m = new Peca(); d.anima = (window.Marcos && Marcos[l.id] ? Marcos[l.id](m, l.cor) : (m.cx(3, 5, 3, l.cor), null)) || null; d.marco = m.fim(d.mat); d.marco.position.set(0, .04, -2.2); d.g.add(d.marco); if (m.mudas && window.Flora) m.mudas.forEach(([k, v, s, cor], i) => Flora.planta(k, d.pos.x + v.x, d.pos.y + .04 + v.y, d.pos.z - 2.2 + v.z, s, i * 1.7, cor, { d, v }));
      l.cenas.forEach((c, k) => {
        const a = ang(l.cenas.length, k), q = new Peca(), mat = Kit.material({ vida: 0, alt: 3 }), an = (window.Pecas && Pecas[c.p[0]] ? Pecas[c.p[0]] : q2 => { (P.faltam = P.faltam || new Set()).add(c.p[0]); q2.cx(1.4, 1.4, 1.4, l.cor); })(q, l.cor, ...c.p.slice(1)) || null; const g = q.fim(mat); const s = new Group(); s.add(g); s.position.set(S(a) * 7.9, .3, C(a) * 7.9); s.rotation.y = a; d.g.add(s); d.pecas.push({ s, g, mat, an, a, vida: 0, alvo: 0 });
      });
    }
    if (window.Vida) Vida.cria(); Kit.limpaCache();
    Motor.passos.push((dt, t) => {
      const c = Camera.centro, dist = Camera.m.dist.x, perto = dist < 62, longe = Mapa.suave(95, 460, dist); P.docas.forEach(d => { const q = Math.hypot(d.pos.x - c.x, d.pos.z - c.z);
        d.g.visible = !(perto && q > 230); Flora.porte = longe; const e = .92 + longe * (d.escala || 2.7); d.marco.scale.setScalar(e); d.marco.position.z = -2.2 * (1 - longe); d.marco.position.y = .04;
        if (d.anima && !Motor.calmo && (q < 50 || (Motor.t * 60 | 0) % 2 === d.i % 2)) d.anima(t); const some = q > 46 && perto || dist > 230; d.pecas.forEach((p, k) => { p.s.visible = !some; if (p.vida !== p.alvo) { p.vida += Math.sign(p.alvo - p.vida) * Math.min(Math.abs(p.alvo - p.vida), dt * .75); p.mat.u.uVida.value = p.vida; }
        const f = P.foco && P.foco[0] === d && P.foco[1] === k; p.f = MathUtils.damp(p.f || 0, f ? 1 : 0, 5, dt); if (q < 26 && !some && !Motor.calmo) { p.g.rotation.y = S(t * .7 + k) * .16 * (.3 + p.f); p.g.position.y = p.f * (.16 + S(t * 1.5) * .06); if (p.an) p.an(t, p.f); } p.g.scale.setScalar(1 + p.f * .14); p.mat.u.uAceso.value = p.f * .35; }); });
      Motor.sombraViva = perto || (Motor.t * 60 | 0) % 6 === 0;
    });
  };
  P.pinta = (id, feitas, total) => { const d = P.por[id]; if (!d) return; const c = new Color(d.cor), v = new Color("#cfdcdc"); d.pecas.forEach((p, k) => { p.alvo = feitas.includes(k) ? 1 : 0; for (let i = 0; i < P.gomos; i++) d.segs.setColorAt(k * P.gomos + i, feitas.includes(k) ? c : v); }); d.segs.instanceColor.needsUpdate = true; d.jardim.visible = feitas.length >= total; Motor.sombraSuja = 3; };
  P.jaPinta = () => P.docas.forEach(d => d.pecas.forEach(p => { p.vida = p.alvo; p.mat.u.uVida.value = p.vida; }));
  P.mostra = (id, k) => { const d = P.por[id]; if (d && d.pecas[k]) d.pecas[k].alvo = 1; };
  /* enquadramentos */
  P.vista = { doca: (id, o = {}) => { const d = P.por[id]; return { x: d.pos.x, y: d.pos.y + 4, z: d.pos.z, guina: .28, mergulho: .38, dist: 40, tempo: .8, ...o }; },
    cena: (id, k, o = {}) => { const d = P.por[id], p = d.pecas[k]; const m = p.a - .085; return { x: d.pos.x + S(m) * 7.75, y: d.pos.y + 1.68, z: d.pos.z + C(m) * 7.75, guina: p.a * .88 + .10, mergulho: .24, dist: 10.5, tempo: .7, ...o }; } };
  return P;
})();
