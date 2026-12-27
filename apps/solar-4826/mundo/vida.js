/* Quem dá vida ao solar: o mico Quinhão, o drone que traz os baús, os confetes e a bancada de contas em blocos. */
window.Vida = (() => {
  const { Vector3, Group, Mesh, InstancedMesh, Object3D, Color, MeshStandardMaterial, MeshBasicMaterial, TorusGeometry, PlaneGeometry, RoundedBoxGeometry, DoubleSide } = T3, { Peca, OURO } = Kit, em = Formas.em, PI = Math.PI, S = Math.sin, C = Math.cos;
  const damp = T3.MathUtils.damp, V = {};

  /* ---------- Quinhão: mico-leão-da-cara-dourada, mordomo do solar ---------- */
  function modeloMico() {
    const pelo = "#2b211f", ouro = "#f2a51d", claro = "#ffc34a", rosto = "#6b4233", p = new Peca();
    p.tr([[0, .16], [.3, .18], [.41, .42], [.42, .72], [.36, 1.04], [.24, 1.28], [0, 1.34]], pelo, { n: 40, r: .85 })
      .tr([[.385, .4], [.445, .52], [.45, .74], [.4, 1.02], [.3, 1.24]], "vinho", { n: 40, r: .5 }).ex([[-.17, 0], [.17, 0], [.21, .66], [-.21, .66]], .12, "branco", { y: .5, z: .33, rx: -6, b: .03, r: .6 })
      .ex([[0, 0], [.2, .11], [.2, -.11]], .07, "coral", { y: 1.16, z: .38, b: .03 }).ex([[0, 0], [-.2, .11], [-.2, -.11]], .07, "coral", { y: 1.16, z: .38, b: .03 }).es(.055, "ouro", { y: 1.16, z: .43, ...OURO });
    [.66, .84, 1].forEach(y => p.es(.026, "ouro", { y, z: .455 - (y - .66) * .1, ...OURO }));
    [-1, 1].forEach(k => p.es(.17, ouro, { x: k * .2, y: .1, z: .13, sy: .58, sz: 1.5, r: .85 }).cl(.13, .15, .2, pelo, { x: k * .19, y: .14, z: 0, r: .85 }));
    em(p, { x: .37, y: .62, z: .26, rz: 14, s: .2 }, q => Formas.chave(q, "ouro", { y: -1.75 }));
    const rabo = p.parte(0, .34, -.32); rabo.tb([[0, 0, 0], [.1, -.12, -.34], [.32, .12, -.6], [.42, .62, -.6], [.24, 1.0, -.5]], .1, pelo, { seg: 26, r: .85 }).tb([[.42, .62, -.6], [.24, 1.0, -.5], [.02, 1.12, -.46], [-.1, .96, -.44]], .115, ouro, { seg: 16, r: .85 }).es(.125, claro, { x: -.11, y: .92, z: -.44, r: .85 });
    const cab = p.parte(0, 1.42, .03);
    cab.es(.37, pelo, { y: .28, z: -.1, sx: 1.05, r: .85 }); for (let q = 0; q < 2; q++) for (let i = 0; i < 24; i++) { const a = (i + q * .5) / 24 * 2 * PI, r = (q ? .33 : .43) + (i * 7 % 3) * .02; cab.poe(new T3.ConeGeometry(.085, .34, 9), (i + q) % 2 ? ouro : claro, { x: S(a) * r, y: .3 + C(a) * r * .96, z: q ? .1 : -.02 - (i % 3) * .04, rz: -a * 180 / PI, r: .9 }); }
    cab.es(.35, claro, { y: .29, z: .1, sz: .75, r: .9 }).es(.285, rosto, { y: .24, z: .2, sx: 1, sy: 1, sz: .72, r: .65 }).es(.165, "#8a5a45", { y: .12, z: .34, sx: 1.2, sy: .8, r: .65 }).es(.042, pelo, { y: .19, z: .47, sx: 1.4, sy: .8 })
      .tb([[-.1, .1, .455], [-.05, .06, .48], [0, .05, .488], [.05, .06, .48], [.1, .1, .455]], .014, pelo, { seg: 14 });
    [-1, 1].forEach(k => cab.es(.085, "branco", { x: k * .125, y: .31, z: .355, r: .2 }).es(.06, "#3b1f12", { x: k * .12, y: .31, z: .405, r: .1 }).es(.022, "branco", { x: k * .12 + .025, y: .335, z: .455, l: .8 }).es(.055, "rosa", { x: k * .21, y: .17, z: .34, sz: .4, r: .9 }).tb([[k * .06, .44, .39], [k * .13, .47, .38], [k * .2, .44, .34]], .017, ouro, { seg: 8 }));
    cab.cl(.3, .3, .035, "vinho", { y: .7, z: -.02, rx: -8 }).cl(.2, .22, .26, "vinho", { y: .72, z: -.02, rx: -8 }).cl(.225, .225, .06, "ouro", { y: .74, z: -.02, rx: -8, ...OURO });
    const braco = s => { const b = p.parte(.36 * s, 1.1, .04); b.tb([[0, 0, 0], [.1 * s, -.22, .04], [.1 * s, -.34, .08]], .1, "vinho", { seg: 10, r: .5 }).tb([[.1 * s, -.3, .07], [.1 * s, -.42, .12], [.09 * s, -.5, .16]], .085, claro, { seg: 8, r: .85 }).es(.1, "branco", { x: .09 * s, y: -.56, z: .18, r: .6 }).cl(.115, .115, .06, "branco", { x: .1 * s, y: -.36, z: .09, rx: -18 }); return b; };
    const be = braco(-1), bd = braco(1); const g = p.fim(Kit.material()); return { g, cab, be, bd, rabo };
  }
  const K = { on: false, ang: 0, r: 8.5, y: 0, humor: "", th: 0, passo: 0 };
  V.criaMico = () => { Object.assign(K, modeloMico()); K.raiz = new Group(); K.raiz.add(K.g); K.raiz.visible = false; Motor.cena.add(K.raiz); };
  /* o Quinhão anda pela sala até ficar ao lado do objeto */
  V.mico = (d, k, ja) => {
    if (!K.g) return; const p = d.pecas[k], nova = K.d !== d; K.d = d; let x = -4, z = 5.2;
    if (p) { const l = p.a > .1 ? -1 : 1, c = C(p.gu), s = S(p.gu); x = p.l.x + l * c * 2.15 + s * .75; z = p.l.z - l * s * 2.15 + c * .75; }
    K.ax = x; K.az = Math.min(z, 6.6); if (nova || !K.on || ja) { K.x = nova && !ja ? x - 2.2 : x; K.z = K.az; K.sobe = nova && !ja ? 0 : 1; } K.on = true; K.raiz.visible = true;
  };
  V.humor = h => { K.humor = h; K.th = 0; };
  V.semMico = () => { K.on = false; if (K.raiz) K.raiz.visible = false; };
  function passoMico(dt, t) {
    if (!K.on) return; const d = K.d, dx = K.ax - K.x, dz = K.az - K.z, falta = Math.hypot(dx, dz), anda = falta > .08; if (falta > 0) { const q = Math.min(1, dt * (Motor.calmo ? 500 : Math.max(6, falta * 1.9)) / falta); K.x += dx * q; K.z += dz * q; } K.passo = damp(K.passo, anda ? 1 : 0, 9, dt); K.sobe = damp(K.sobe ?? 1, 1, 5, dt); K.th += dt;
    let y = Math.abs(S(t * 9)) * .2 * K.passo, cx = 0, cz = 0, be = .12, bd = -.12, bex = 0, bdx = 0, rx = 0; const h = K.humor, q = K.th, calm = Motor.calmo;
    if (h === "feliz" && q < 1.7 && !calm) { y += Math.abs(S(q * 7.4)) * .55 * (1 - q / 1.7); be = -2.5 + S(q * 16) * .25; bd = 2.5 - S(q * 16) * .25; rx = -.12; }
    else if (h === "triste" && q < 2) { cx = .3; cz = calm ? 0 : S(q * 6) * .13; be = .05; bd = -.05; }
    else if (h === "pensa") { cz = .16; bdx = -1.95; bd = -.42; cx = -.06; }
    else if (h === "aponta") { bd = 1.45 + (calm ? 0 : S(t * 2.2) * .06); cz = -.06; }
    if (!calm) { cx += S(t * 1.3) * .03; be += S(t * 1.7) * .04; bd -= S(t * 1.7 + .5) * .04; if (K.passo > .1) { bex += S(t * 9) * .7 * K.passo; bdx -= S(t * 9) * .7 * K.passo; } }
    const f = 1 - Math.exp(-dt * 13), m = (o, a, v) => { o.rotation[a] += (v - o.rotation[a]) * f; }; m(K.cab.g, "x", cx); m(K.cab.g, "z", cz); m(K.be.g, "z", -be); m(K.bd.g, "z", -bd * -1); m(K.be.g, "x", bex); m(K.bd.g, "x", bdx); m(K.g, "x", rx);
    K.raiz.position.set(d.pos.x + K.x, d.pos.y + .06 + y, d.pos.z + K.z); K.raiz.scale.setScalar(1.12 * K.sobe); if (K.rabo && !calm) { K.rabo.g.rotation.z = S(t * 1.9) * .16; K.rabo.g.rotation.x = S(t * 1.3) * .08; } if (!calm) K.g.scale.y = 1 + S(t * 2.1) * .012;
    const cam = Motor.cam.position, olha = K.passo > .35 ? Math.atan2(dx, dz) : Math.atan2(cam.x - K.raiz.position.x, cam.z - K.raiz.position.z) + .12; let a = olha - K.raiz.rotation.y; a = Math.atan2(S(a), C(a)); K.raiz.rotation.y += a * (1 - Math.exp(-dt * 8));
  }

  /* ---------- confete e onda de luz ---------- */
  let conf, anel, bits = [], iB = 0; const o = new Object3D(), CORES = ["#ff5a43", "#ffc21f", "#17a557", "#1c7fe0", "#ff4f8b", "#0cc0b4", "#ffffff"];
  V.criaEfeitos = () => {
    conf = new InstancedMesh(new PlaneGeometry(.2, .32), new MeshStandardMaterial({ side: DoubleSide, roughness: .45 }), 150); conf.frustumCulled = false; conf.visible = false; for (let i = 0; i < 150; i++) { bits.push({ v: 0 }); conf.setColorAt(i, new Color(CORES[i % CORES.length])); o.scale.setScalar(0); o.updateMatrix(); conf.setMatrixAt(i, o.matrix); } Motor.cena.add(conf);
    anel = new Mesh(new TorusGeometry(1, .035, 8, 64), new MeshBasicMaterial({ transparent: true, depthWrite: false })); anel.rotation.x = PI / 2; anel.visible = false; Motor.cena.add(anel);
  };
  V.festa = (pos, n = 45, cor = "#ffffff") => {
    if (!conf) return; anel.position.set(pos.x, pos.y - 1.1, pos.z); anel.material.color.set(cor); anel.t = 0; anel.visible = true; if (Motor.calmo) return; conf.visible = true;
    for (let i = 0; i < n; i++) { const b = bits[iB = (iB + 1) % 150], a = Math.random() * 2 * PI, f = 1.4 + Math.random() * 3; Object.assign(b, { v: 1, x: pos.x, y: pos.y, z: pos.z, vx: C(a) * f, vz: S(a) * f, vy: 5 + Math.random() * 5, r: Math.random() * 6, w: 4 + Math.random() * 9, d: 1.5 + Math.random() }); }
  };
  function passoEfeitos(dt) {
    if (anel && anel.visible) { anel.t += dt; const k = anel.t / .8; anel.scale.setScalar(.6 + 3.4 * (1 - (1 - Math.min(1, k)) ** 3)); anel.material.opacity = Math.max(0, 1 - k); if (k >= 1) anel.visible = false; }
    if (!conf || !conf.visible) return; let vivo = 0;
    bits.forEach((b, i) => { if (b.v <= 0) return; b.v -= dt / b.d; vivo++; b.vy -= 11 * dt; const k = Math.exp(-dt * 1.9); b.vx *= k; b.vz *= k; if (b.vy < -2.1) b.vy = -2.1; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.r += b.w * dt; o.position.set(b.x + S(b.r) * .1, b.y, b.z); o.rotation.set(b.r, b.r * .7, b.r * .3); o.scale.setScalar(Math.max(0, Math.min(1, b.v * 4))); o.updateMatrix(); conf.setMatrixAt(i, o.matrix); });
    conf.instanceMatrix.needsUpdate = true; if (!vivo) conf.visible = false;
  }

  /* ---------- drone de carga da Rota ---------- */
  const D = { on: false, p: new Vector3(), a: new Vector3(), v: new Vector3() };
  V.criaCarga = () => {
    const p = new Peca(); p.cx(3, 1.25, 1.9, "madeira", { y: -2.4, b: .08 }).cl(.95, .95, 3, "madeira", { x: 1.5, y: -1.16, rz: 90, sx: .62 }); [-1.15, 0, 1.15].forEach(x => p.cx(.24, 1.27, 1.96, "ouro", { x, y: -2.41, b: .02, ...OURO }).cl(.98, .98, .24, "ouro", { x: x + .12, y: -1.16, rz: 90, sx: .63, ...OURO })); p.cx(.6, .56, .2, "ouro", { y: -1.5, z: .95, b: .06, ...OURO }).cl(.08, .08, .1, "preto", { y: -1.24, z: 1.02, rx: 90 }).placa("ITD ?", 1.7, .62, "branco", { y: -2.25, z: 1, cor: "vinho" }).placa("ITD ?", 1.7, .62, "branco", { y: -2.25, z: -1, ry: 180, cor: "vinho" });
    [[-1.2, .7], [1.2, .7], [-1.2, -.7], [1.2, -.7]].forEach(([x, z]) => p.tb([[x, -.62, z], [x * .4, .05, z * .4]], .03, "grafite", { seg: 4 }));
    p.es(.72, "branco", { sy: .5, y: .2, r: .2 }).cx(4.2, .13, .24, "grafite", { y: .1, ry: 32 }).cx(4.2, .13, .24, "grafite", { y: .1, ry: -32 }).es(.16, "sol", { y: .04, z: .62, l: 3 }).es(.13, "ceu", { y: .55, l: 2.5 });
    D.h = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz], i) => { const x = 1.78 * sx, z = 1.11 * sz; p.to(.72, .07, "branco", { x, z, y: .3, rx: 90 }); const h = p.parte(x, .3, z); h.cx(1.3, .035, .14, "petro", { b: 0 }).cl(.09, .09, .16, "ouro", { y: -.06, ...OURO }); return h; });
    D.g = p.fim(Kit.material()); D.g.visible = false; Motor.cena.add(D.g);
  };
  const sobre = d => new Vector3(d.pos.x + 1.4, d.pos.y + 8.2, d.pos.z + 8.6);
  V.carga = (d, ja) => { if (!D.g) return; D.a.copy(sobre(d)); if (!D.on || ja) { D.p.copy(D.a).add(new Vector3(-30, 14, 40)); D.v.set(0, 0, 0); } D.on = true; D.g.visible = true; };
  V.semCarga = () => { D.on = false; if (D.g) D.g.visible = false; };
  function passoCarga(dt, t) {
    if (!D.on) return; const k = 3.4, ax = _v.copy(D.a).sub(D.p).multiplyScalar(k).addScaledVector(D.v, -2 * Math.sqrt(k) * .92); D.v.addScaledVector(ax, dt); D.p.addScaledVector(D.v, dt); if (Motor.calmo) { D.p.copy(D.a); D.v.set(0, 0, 0); }
    D.g.position.copy(D.p); if (!Motor.calmo) { D.g.position.y += S(t * 1.6) * .16; D.h.forEach((h, i) => { h.g.rotation.y = t * (i % 2 ? 21 : -21); }); } D.g.rotation.z = damp(D.g.rotation.z, T3.MathUtils.clamp(-D.v.x * .018, -.35, .35), 6, dt); D.g.rotation.x = damp(D.g.rotation.x, T3.MathUtils.clamp(D.v.z * .018, -.35, .35), 6, dt); D.g.rotation.y = damp(D.g.rotation.y, .32, 3, dt);
  }
  const _v = new Vector3();

  /* ---------- bancada: valores viram blocos empilhados ---------- */
  const B = { pos: new Vector3(0, .75, 26), blocos: [], on: false }, NB = 16;
  V.bancada = B;
  V.criaBancada = () => {
    const p = new Peca(); p.tr([[0, 0], [8.4, .02], [9, -.05], [9.3, -.35], [9.2, -.8], [8, -1.3], [0, -1.7]].reverse(), "branco", { n: 72, r: .34 }).to(8.7, .1, "turq", { rx: 90, y: .05, l: .8 }).to(5.2, .05, "ouro", { rx: 90, y: .05, ...OURO }).cl(9.6, 10, .5, "gelo", { y: -.75, n: 56 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + .2; p.cl(.09, .12, 1.1, "branco", { x: S(a) * 8.7, z: C(a) * 8.7 }).es(.19, "sol", { x: S(a) * 8.7, y: 1.2, z: C(a) * 8.7, l: 1.5 }); }
    B.g = new Group(); B.g.add(p.fim(Kit.material())); B.g.position.copy(B.pos); Motor.cena.add(B.g);
    const geo = new RoundedBoxGeometry(1, 1, 1, 3, .045); for (let i = 0; i < NB; i++) { const m = new Mesh(geo, new MeshStandardMaterial({ roughness: .32, metalness: .02 })); m.castShadow = m.receiveShadow = true; m.visible = false; B.g.add(m); B.blocos.push({ m, h: 0, H: 0, y: 0, Y: 0, x: 0, X: 0, c: new Color() }); }
  };
  /* colunas = [{ nome, blocos: [{ v, cor, t }] }]; a altura é proporcional ao maior total, ou ao teto */
  V.mostraBlocos = (cols, teto = 0) => {
    if (!B.g) return; const tot = Math.max(1e-6, teto, ...cols.map(c => c.blocos.reduce((s, b) => s + Math.max(0, b.v), 0))), larg = Math.min(3, 12.5 / cols.length - .5), passo = larg + .75; let i = 0; B.rot = []; B.cols = [];
    cols.forEach((c, j) => { const x = (j - (cols.length - 1) / 2) * passo; let y = .1; c.blocos.forEach(b => { if (i >= NB) return; const q = B.blocos[i++], H = Math.max(0, b.v) / tot * 7.4; q.usa = H > .001; q.X = x; q.L = larg; q.H = H; q.Y = y; q.c.set(b.cor); if (!q.m.visible && q.usa) { q.x = x; q.h = 0; q.y = y; q.m.material.color.copy(q.c); } y += H + (H ? .05 : 0); B.rot.push({ q, t: b.t, v: b.v }); }); B.cols.push({ x, y, nome: c.nome, tot: c.tot }); });
    for (; i < NB; i++) { B.blocos[i].H = 0; B.blocos[i].usa = false; } B.on = true;
  };
  function passoBancada(dt) { if (!B.on) return; const l = Motor.calmo ? 60 : 7; B.blocos.forEach(q => { q.h = damp(q.h, q.H, l, dt); q.y = damp(q.y, q.Y, l, dt); q.x = damp(q.x, q.X, l, dt); q.m.visible = q.h > .012; if (!q.m.visible) return; q.m.material.color.lerp(q.c, 1 - Math.exp(-dt * 8)); q.m.scale.set(q.L || 2, q.h, 2.1); q.m.position.set(q.x, q.y + q.h / 2, 0); }); }

  V.cria = () => { V.criaMico(); V.criaEfeitos(); V.criaCarga(); V.criaBancada(); Motor.passos.push((dt, t) => { passoMico(dt, t); passoEfeitos(dt); passoCarga(dt, t); passoBancada(dt); }); };
  V.K = K; V.modeloMico = modeloMico; return V;
})();
