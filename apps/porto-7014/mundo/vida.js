/* Quem dá vida ao porto: a tripulação, o drone de carga, os confetes e a bancada de contas em blocos. */
window.Vida = (() => {
  const { Vector3, Group, Mesh, InstancedMesh, Object3D, Color, MeshStandardMaterial, MeshBasicMaterial, TorusGeometry, PlaneGeometry, RoundedBoxGeometry, DoubleSide } = T3, { Peca, OURO } = Kit, PI = Math.PI, S = Math.sin, C = Math.cos;
  const damp = T3.MathUtils.damp, V = {};

  /* ---------- a tripulação entra por aqui ---------- */
  V.capi = (d, k, ja) => Trip.cena(d, k, ja); V.humor = h => Trip.humor(h); V.semCapi = () => Trip.some();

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
    const p = new Peca(), cor = "coral"; p.cx(3.1, 1.75, 1.8, cor, { y: -2.35, b: .09 }); for (let i = 0; i < 7; i++) p.cx(.12, 1.5, 1.9, "#d8402b", { x: -1.26 + i * .42, y: -2.22, b: .02 }); p.placa("ICMS ?", 1.75, .74, "branco", { y: -1.85, z: .96, cor: "preto" }).placa("ICMS ?", 1.75, .74, "branco", { y: -1.85, z: -.96, ry: 180, cor: "preto" });
    [[-1.2, .7], [1.2, .7], [-1.2, -.7], [1.2, -.7]].forEach(([x, z]) => p.tb([[x, -.62, z], [x * .4, .05, z * .4]], .03, "grafite", { seg: 4 }));
    p.es(.72, "branco", { sy: .5, y: .2, r: .2 }).cx(4.2, .13, .24, "grafite", { y: .1, ry: 32 }).cx(4.2, .13, .24, "grafite", { y: .1, ry: -32 }).es(.16, "sol", { y: .04, z: .62, l: 3 }).es(.13, "ceu", { y: .55, l: 2.5 });
    D.h = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz], i) => { const x = 1.78 * sx, z = 1.11 * sz; p.to(.72, .07, "branco", { x, z, y: .3, rx: 90 }); const h = p.parte(x, .3, z); h.cx(1.3, .035, .14, "petro", { b: 0 }).cl(.09, .09, .16, "ouro", { y: -.06, ...OURO }); return h; });
    D.g = p.fim(Kit.material()); D.g.visible = false; Motor.cena.add(D.g);
  };
  const sobre = d => new Vector3(d.pos.x + .5, d.pos.y + 6.4, d.pos.z + 5.6);
  V.carga = (d, ja) => { if (!D.g) return; D.a.copy(sobre(d)); if (!D.on || ja) { D.p.copy(D.a).add(new Vector3(-26, 16, 22)); D.v.set(0, 0, 0); } D.on = true; D.g.visible = true; };
  V.semCarga = () => { D.on = false; if (D.g) D.g.visible = false; };
  function passoCarga(dt, t) {
    if (!D.on) return; const k = 3.4, ax = _v.copy(D.a).sub(D.p).multiplyScalar(k).addScaledVector(D.v, -2 * Math.sqrt(k) * .92); D.v.addScaledVector(ax, dt); D.p.addScaledVector(D.v, dt); if (Motor.calmo) { D.p.copy(D.a); D.v.set(0, 0, 0); }
    D.g.position.copy(D.p); if (!Motor.calmo) { D.g.position.y += S(t * 1.6) * .16; D.h.forEach((h, i) => { h.g.rotation.y = t * (i % 2 ? 21 : -21); }); } D.g.rotation.z = damp(D.g.rotation.z, T3.MathUtils.clamp(-D.v.x * .018, -.35, .35), 6, dt); D.g.rotation.x = damp(D.g.rotation.x, T3.MathUtils.clamp(D.v.z * .018, -.35, .35), 6, dt); D.g.rotation.y = damp(D.g.rotation.y, .32, 3, dt);
  }
  const _v = new Vector3();

  /* ---------- bancada: valores viram blocos empilhados ---------- */
  const B = { pos: new Vector3(0, .2, 66), blocos: [], on: false }, NB = 16;
  V.bancada = B;
  V.criaBancada = () => {
    const p = new Peca(); p.tr([[0, 0], [8.4, .02], [9, -.05], [9.3, -.35], [9.2, -.8], [8, -1.3], [0, -1.7]].reverse(), "branco", { n: 72, r: .34 }).to(8.7, .1, "turq", { rx: 90, y: .05, l: .8 }).to(5.2, .05, "ouro", { rx: 90, y: .05, ...OURO }).cl(7, 6, 1.8, "gelo", { y: -3, n: 40 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + .55; if (i === 7) continue; p.cl(.09, .12, 1.1, "branco", { x: S(a) * 8.7, z: C(a) * 8.7 }).es(.19, "sol", { x: S(a) * 8.7, y: 1.2, z: C(a) * 8.7, l: 1.5 }); }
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

  V.cria = () => { V.criaEfeitos(); V.criaCarga(); V.criaBancada(); Motor.passos.push((dt, t) => { Trip.passo(dt, t); passoEfeitos(dt); passoCarga(dt, t); passoBancada(dt); }); };
  return V;
})();
