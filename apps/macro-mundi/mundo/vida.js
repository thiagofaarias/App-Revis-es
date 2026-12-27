/* Quem dá vida ao mapa: a Capi economista, os confetes e a bancada de contas em blocos, no meio do Atlântico. */
window.Vida = (() => {
  const { Vector3, Group, Mesh, InstancedMesh, Object3D, Color, MeshStandardMaterial, MeshBasicMaterial, TorusGeometry, PlaneGeometry, RoundedBoxGeometry, DoubleSide } = T3, { Peca, OURO } = Kit, PI = Math.PI, S = Math.sin, C = Math.cos;
  const damp = T3.MathUtils.damp, V = {};

  /* ---------- Capi: onde ela fica e por onde anda. O corpo e os gestos moram em capi.js ---------- */
  const K = { on: false, ang: 0, r: 9.3, v: 0 }, FORA = 9.86, FICA = 9.28, _alvo = new Vector3();
  V.criaCapi = () => { Capi.cria(); };
  const lugar = p => p ? p.a - 13.5 * PI / 180 : -.3;
  /* chega andando pela borda: se está longe, começa a poucos metros, nunca atravessa um pedestal */
  V.capi = (d, k, ja) => {
    if (!Capi.raiz) return; const p = d.pecas[k], alvo = lugar(p), nova = K.d !== d || !K.on; K.d = d; K.p = p; K.alvo = alvo; if (nova || ja || Motor.calmo) { K.ang = ja || Motor.calmo ? alvo : alvo - .50; K.v = 0; } else if (Math.abs(alvo - K.ang) > .85) K.ang = alvo - Math.sign(alvo - K.ang) * .85;
    K.chegou = Math.abs(K.alvo - K.ang) < .02; K.on = true; if (nova || ja || Motor.calmo) { K.r = K.chegou ? FICA : FORA; Capi.poe(d.pos.x + S(K.ang) * K.r, d.pos.y + .03, d.pos.z + C(K.ang) * K.r, K.ang + PI / 2); }
  };
  V.humor = h => { K.humor = h; if (K.chegou || h === "feliz" || h === "triste") Capi.sente(h); Capi.diz({ aponta: 6, feliz: 2.6, triste: 2.8, pensa: 1.6 }[h] || 0); if (window.Gente) Gente.reage(h); };
  V.semCapi = () => { K.on = false; if (Capi.raiz) Capi.some(); };
  function passoCapi(dt, t) {
    if (Capi.raiz && K.nv !== Motor.nivel) { K.nv = Motor.nivel; Capi.pelo(); } if (!K.on) return; const d = K.d, dif = K.alvo - K.ang, falta = Math.abs(dif) * FORA, teto = falta > 3.6 ? 3.3 : 1.7; K.v = Math.min(teto, K.v + dt * 5, Math.sqrt(2 * 3.2 * falta) + .02); K.ang += Math.sign(dif) * Math.min(Math.abs(dif), K.v * dt / FORA); if (falta < .02) { K.ang = K.alvo; K.v = 0; }
    K.r += ((falta > .9 ? FORA : mistura(FICA, FORA, falta / .9)) - K.r) * (1 - Math.exp(-dt * 6)); if (!K.chegou && falta < .05) { K.chegou = true; Capi.sente(K.humor === "aponta" && !K.oi ? (K.oi = 1, "acena") : K.humor); K.tOi = 0; } if (K.chegou && Capi.humor === "acena" && (K.tOi += dt) > 2.3) Capi.sente(K.humor);
    const x = d.pos.x + S(K.ang) * K.r, z = d.pos.z + C(K.ang) * K.r, cam = Motor.cam.position; if (K.p) K.p.s.getWorldPosition(_alvo).setY(_alvo.y + 1.05); if (Capi.voz) Capi.diz(.4);
    Capi.passo(dt, t, { x, y: d.pos.y + .03, z, g: Math.atan2(cam.x - x, cam.z - z) + .16, alvo: _alvo });
  }
  const mistura = (a, b, k) => a + (b - a) * Math.min(1, Math.max(0, k));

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

  /* ---------- bancada: valores viram blocos empilhados ---------- */
  const B = { pos: new Vector3(0, .9, 0), lugar: [-42, 27], blocos: [], on: false }, NB = 16;
  V.bancada = B;
  V.criaBancada = () => {
    { const [x, z] = Mapa.P(...B.lugar); B.pos.x = x; B.pos.z = z; }
    const p = new Peca(); p.tr([[0, 0], [8.4, .02], [9, -.05], [9.3, -.35], [9.2, -.8], [8, -1.3], [0, -1.7]].reverse(), "branco", { n: 72, r: .34 }).to(8.7, .1, "coral", { rx: 90, y: .05, l: .8 }).to(5.2, .05, "ouro", { rx: 90, y: .05, ...OURO }).cl(7, 6, 1.8, "gelo", { y: -3, n: 40 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + .2; p.cl(.09, .12, 1.1, "branco", { x: S(a) * 8.7, z: C(a) * 8.7 }).es(.19, "sol", { x: S(a) * 8.7, y: 1.2, z: C(a) * 8.7, l: 1.5 }); }
    B.g = new Group(); B.g.add(p.fim(Kit.material())); B.g.position.copy(B.pos); Motor.cena.add(B.g);
    const geo = new RoundedBoxGeometry(1, 1, 1, 3, .045); for (let i = 0; i < NB; i++) { const m = new Mesh(geo, new MeshStandardMaterial({ roughness: .32, metalness: .02 })); m.castShadow = m.receiveShadow = true; m.visible = false; B.g.add(m); B.blocos.push({ m, h: 0, H: 0, y: 0, Y: 0, x: 0, X: 0, c: new Color() }); }
  };
  /* colunas = [{ nome, blocos: [{ v, cor, t }] }]; a altura é proporcional ao maior total, ou ao teto */
  V.mostraBlocos = (cols, teto = 0) => {
    if (!B.g) return; const tot = Math.max(1e-6, teto, ...cols.map(c => c.blocos.reduce((s, b) => s + Math.max(0, b.v), 0))), larg = Math.min(3, 12.5 / cols.length - .5), passo = B.passo = larg + (cols.length < 4 ? 1.5 : .75); let i = 0; B.rot = []; B.cols = [];
    cols.forEach((c, j) => { const x = (j - (cols.length - 1) / 2) * passo; let y = .1; c.blocos.forEach(b => { if (i >= NB) return; const q = B.blocos[i++], H = Math.max(0, b.v) / tot * 7.4; q.usa = H > .001; q.X = x; q.L = larg; q.H = H; q.Y = y; q.c.set(b.cor); if (!q.m.visible && q.usa) { q.x = x; q.h = 0; q.y = y; q.m.material.color.copy(q.c); } y += H + (H ? .05 : 0); B.rot.push({ q, t: b.t, v: b.v }); }); B.cols.push({ x, y, nome: c.nome, tot: c.tot }); });
    for (; i < NB; i++) { B.blocos[i].H = 0; B.blocos[i].usa = false; } B.on = true;
  };
  function passoBancada(dt) { if (!B.on) return; const l = Motor.calmo ? 60 : 7; B.blocos.forEach(q => { q.h = damp(q.h, q.H, l, dt); q.y = damp(q.y, q.Y, l, dt); q.x = damp(q.x, q.X, l, dt); q.m.visible = q.h > .012; if (!q.m.visible) return; q.m.material.color.lerp(q.c, 1 - Math.exp(-dt * 8)); q.m.scale.set(q.L || 2, q.h, 2.1); q.m.position.set(q.x, q.y + q.h / 2, 0); }); }

  V.cria = () => { V.criaCapi(); V.criaEfeitos(); V.criaBancada(); Motor.passos.push((dt, t) => { passoCapi(dt, t); passoEfeitos(dt); passoBancada(dt); }); };
  V.K = K; return V;
})();
