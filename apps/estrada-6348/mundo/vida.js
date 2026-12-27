/* Quem dá vida à estrada: a Capi motorista, o drone que traz o veículo do caso, os confetes e a bancada de contas em blocos. */
window.Vida = (() => {
  const { Vector3, Group, Mesh, InstancedMesh, Object3D, Color, MeshStandardMaterial, MeshBasicMaterial, TorusGeometry, PlaneGeometry, RoundedBoxGeometry, DoubleSide } = T3, { Peca, OURO } = Kit, PI = Math.PI, S = Math.sin, C = Math.cos;
  const damp = T3.MathUtils.damp, V = {};

  /* ---------- Capi: capivara motorista, boné e colete refletivo ---------- */
  function modeloCapi() {
    const pelo = "#a8693c", claro = "#d9a066", esc = "#3a2416", p = new Peca();
    p.tr([[0, .16], [.34, .18], [.5, .42], [.52, .72], [.44, 1.06], [.3, 1.34], [0, 1.42]], pelo, { n: 40, r: .75 })
      .tr([[.47, .34], [.555, .5], [.565, .74], [.49, 1.06], [.36, 1.28]], "laranja", { n: 40, r: .55 })
      .es(.4, claro, { y: .74, z: .215, sx: .68, sy: 1.22, sz: .95, r: .8 })
      .tb([[-.2, .36, .5], [-.27, .72, .5], [-.17, 1.16, .39]], .035, "#e9ff5a", { seg: 14, l: .7 }).tb([[.2, .36, .5], [.27, .72, .5], [.17, 1.16, .39]], .035, "#e9ff5a", { seg: 14, l: .7 }).to(.558, .038, "#e9ff5a", { rx: 90, y: .58, l: .7 })
      .cl(.075, .075, .04, "ouro", { x: -.41, y: .98, z: .33, rx: 78, ry: -40, ...OURO })
      .es(.21, esc, { x: -.23, y: .12, z: .12, sy: .6, sz: 1.35, r: .8 }).es(.21, esc, { x: .23, y: .12, z: .12, sy: .6, sz: 1.35, r: .8 });
    const cab = p.parte(0, 1.5, .04);
    cab.es(.42, pelo, { y: .2, sx: 1.02, sy: .98, sz: 1.12, r: .75 }).es(.31, claro, { y: .1, z: .38, sx: 1.12, sy: .84, sz: .96, r: .7 })
      .es(.1, esc, { y: .23, z: .645, sx: 1.45, sy: .78, sz: .7, r: .35 }).tb([[-.17, .075, .615], [-.09, .01, .655], [0, .035, .672], [.09, .01, .655], [.17, .075, .615]], .017, esc, { seg: 24 }).cx(.11, .075, .04, "branco", { y: -.045, z: .64, b: .015 })
      .es(.075, esc, { x: -.235, y: .35, z: .33, r: .12 }).es(.075, esc, { x: .235, y: .35, z: .33, r: .12 }).es(.026, "branco", { x: -.215, y: .378, z: .395, l: .7 }).es(.026, "branco", { x: .255, y: .378, z: .395, l: .7 })
      .es(.06, "rosa", { x: -.36, y: .17, z: .3, sz: .4, r: .9 }).es(.06, "rosa", { x: .36, y: .17, z: .3, sz: .4, r: .9 })
      .es(.12, pelo, { x: -.33, y: .5, z: -.06, sz: .55, r: .8 }).es(.12, pelo, { x: .33, y: .5, z: -.06, sz: .55, r: .8 }).es(.07, claro, { x: -.335, y: .5, z: -.005, sz: .4 }).es(.07, claro, { x: .335, y: .5, z: -.005, sz: .4 })
      .tr([[0, .27], [.12, .262], [.24, .215], [.33, .12], [.36, 0]], "azul", { y: .5, z: -.02, rx: -7, r: .55, n: 36 }).tr([[.362, 0], [.374, .02], [.366, .08], [.35, .09]], "sol", { y: .5, z: -.02, rx: -7, n: 36 }).es(.045, "sol", { y: .775, z: -.05 })
      .cl(.3, .3, .035, "azul", { y: .52, z: .27, rx: 10, sx: .95, sz: .9, r: .4 }).cx(.24, .13, .03, "branco", { y: .585, z: .315, rx: -16, b: .02 }).tx("IPVA", .22, .11, { y: .65, z: .328, rx: -16, cor: "azul" });
    const braco = s => { const b = p.parte(.47 * s, 1.12, .04); b.tb([[0, 0, 0], [.1 * s, -.22, .04], [.09 * s, -.44, .13]], .105, pelo, { seg: 10, r: .75 }).es(.125, esc, { x: .09 * s, y: -.48, z: .15, r: .8 }).es(.14, "laranja", { y: -.02, r: .55 }); return b; };
    const be = braco(-1), bd = braco(1); const g = p.fim(Kit.material()); return { g, cab, be, bd };
  }
  const K = { on: false, ang: 0, r: 8.5, y: 0, humor: "", th: 0, passo: 0 };
  V.criaCapi = () => { Object.assign(K, modeloCapi()); K.raiz = new Group(); K.raiz.add(K.g); K.raiz.visible = false; Motor.cena.add(K.raiz); };
  /* a Capi anda pela borda da parada até o lado do objeto */
  V.capi = (d, k, ja) => {
    if (!K.g) return; const p = d.pecas[k], alvo = p ? p.a - 13.5 * PI / 180 : -.3, nova = K.d !== d; K.d = d; K.alvo = alvo; if (nova || !K.on || ja) { K.ang = nova ? alvo - .5 : alvo; K.sobe = nova ? 0 : 1; } K.on = true; K.raiz.visible = true;
  };
  V.humor = h => { K.humor = h; K.th = 0; };
  V.semCapi = () => { K.on = false; if (K.raiz) K.raiz.visible = false; };
  function passoCapi(dt, t) {
    if (!K.on) return; const d = K.d, dif = K.alvo - K.ang, anda = Math.abs(dif) > .012; K.ang += Math.sign(dif) * Math.min(Math.abs(dif), dt * 1.05 * (Motor.calmo ? 50 : 1)); K.passo = damp(K.passo, anda ? 1 : 0, 9, dt); K.sobe = damp(K.sobe ?? 1, 1, 5, dt); K.th += dt;
    let y = Math.abs(S(t * 9)) * .2 * K.passo, cx = 0, cz = 0, be = .12, bd = -.12, bex = 0, bdx = 0, rx = 0; const h = K.humor, q = K.th, calm = Motor.calmo;
    if (h === "feliz" && q < 1.7 && !calm) { y += Math.abs(S(q * 7.4)) * .55 * (1 - q / 1.7); be = -2.5 + S(q * 16) * .25; bd = 2.5 - S(q * 16) * .25; rx = -.12; }
    else if (h === "triste" && q < 2) { cx = .3; cz = calm ? 0 : S(q * 6) * .13; be = .05; bd = -.05; }
    else if (h === "pensa") { cz = .16; bdx = -1.95; bd = -.42; cx = -.06; }
    else if (h === "aponta") { bd = 1.45 + (calm ? 0 : S(t * 2.2) * .06); cz = -.06; }
    if (!calm) { cx += S(t * 1.3) * .03; be += S(t * 1.7) * .04; bd -= S(t * 1.7 + .5) * .04; if (K.passo > .1) { bex += S(t * 9) * .7 * K.passo; bdx -= S(t * 9) * .7 * K.passo; } }
    const f = 1 - Math.exp(-dt * 13), m = (o, a, v) => { o.rotation[a] += (v - o.rotation[a]) * f; }; m(K.cab.g, "x", cx); m(K.cab.g, "z", cz); m(K.be.g, "z", -be); m(K.bd.g, "z", -bd * -1); m(K.be.g, "x", bex); m(K.bd.g, "x", bdx); m(K.g, "x", rx);
    K.raiz.position.set(d.pos.x + S(K.ang) * K.r, d.pos.y + .02 + y, d.pos.z + C(K.ang) * K.r); K.raiz.scale.setScalar(.98 * K.sobe); if (!calm) K.g.scale.y = 1 + S(t * 2.1) * .012;
    const cam = Motor.cam.position, olha = K.passo > .35 ? K.ang + Math.sign(dif) * PI / 2 : Math.atan2(cam.x - K.raiz.position.x, cam.z - K.raiz.position.z) + .12; let a = olha - K.raiz.rotation.y; a = Math.atan2(S(a), C(a)); K.raiz.rotation.y += a * (1 - Math.exp(-dt * 8));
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

  /* ---------- drone que entrega o veículo do caso ---------- */
  const D = { on: false, p: new Vector3(), a: new Vector3(), v: new Vector3(), tipo: "" }, ESC = { onibus: .82, caminhao: .95, iate: .72, jato: .82, aviao: 1.05, helicoptero: .95, lancha: 1.2, moto: 1.55, trator: 1.25, vuc: 1.05, cegonha: .7, ambulancia: 1.1 }, TOM = { iate: "petro", jato: "coral", aviao: "sol", helicoptero: "turq", lancha: "azul", onibus: "turq", caminhao: "laranja", vuc: "coral", moto: "verm", trator: "verde", taxi: "branco", ambulancia: "branco", suv: "azul", hatch: "folha", pickup: "vinho", esportivo: "coral", eletrico: "ceu", antigo: "rosa" };
  V.criaCarga = () => {
    const p = new Peca(); p.cx(4.3, .22, 2.5, "grafite", { y: -3.5, b: .06 }).cx(4.36, .1, 2.56, "sol", { y: -3.42, b: .03, l: .3 }).cx(4.1, .04, 2.3, "gelo", { y: -3.28, b: 0 }).placa("CASO: quanto paga?", 3.6, .62, "coral", { y: -4.05, z: 1.3 }).placa("CASO: quanto paga?", 3.6, .62, "coral", { y: -4.05, z: -1.3, ry: 180 });
    [[-1.95, 1.05], [1.95, 1.05], [-1.95, -1.05], [1.95, -1.05]].forEach(([x, z]) => p.tb([[x, -3.4, z], [x * .32, .05, z * .4]], .04, "grafite", { seg: 2 }));
    p.es(.72, "branco", { sy: .5, y: .2, r: .2 }).cx(4.2, .13, .24, "grafite", { y: .1, ry: 32 }).cx(4.2, .13, .24, "grafite", { y: .1, ry: -32 }).es(.16, "sol", { y: .04, z: .62, l: 3 }).es(.13, "ceu", { y: .55, l: 2.5 });
    D.h = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz], i) => { const x = 1.78 * sx, z = 1.11 * sz; p.to(.72, .07, "branco", { x, z, y: .3, rx: 90 }); const h = p.parte(x, .3, z); h.cx(1.3, .035, .14, "petro", { b: 0 }).cl(.09, .09, .16, "ouro", { y: -.06, ...OURO }); return h; });
    D.g = p.fim(Kit.material()); D.g.visible = false; D.vaga = new Group(); D.vaga.position.y = -3.24; D.g.add(D.vaga); D.mat = Kit.material(); Motor.cena.add(D.g);
  };
  V.poeVeiculo = tipo => { if (!D.vaga || D.tipo === tipo || !Veic[tipo]) return; D.tipo = tipo; [...D.vaga.children].forEach(g => { g.traverse(o => o.geometry && o.geometry.dispose()); D.vaga.remove(g); }); const p = new Peca(); Veic[tipo](p, TOM[tipo] || "coral", { s: ESC[tipo] || 1.22 }); D.vaga.add(p.fim(D.mat)); };
  const sobre = d => new Vector3(d.pos.x + .5, d.pos.y + 7.3, d.pos.z + 5.6);
  V.carga = (d, tipo = "carro", ja) => { if (!D.g) return; V.poeVeiculo(tipo); D.a.copy(sobre(d)); if (!D.on || ja) { D.p.copy(D.a).add(new Vector3(-26, 16, 22)); D.v.set(0, 0, 0); } D.on = true; D.g.visible = true; };
  V.semCarga = () => { D.on = false; if (D.g) D.g.visible = false; };
  function passoCarga(dt, t) {
    if (!D.on) return; const k = 3.4, ax = _v.copy(D.a).sub(D.p).multiplyScalar(k).addScaledVector(D.v, -2 * Math.sqrt(k) * .92); D.v.addScaledVector(ax, dt); D.p.addScaledVector(D.v, dt); if (Motor.calmo) { D.p.copy(D.a); D.v.set(0, 0, 0); }
    D.g.position.copy(D.p); if (!Motor.calmo) { D.g.position.y += S(t * 1.6) * .16; D.h.forEach((h, i) => { h.g.rotation.y = t * (i % 2 ? 21 : -21); }); } D.g.rotation.z = damp(D.g.rotation.z, T3.MathUtils.clamp(-D.v.x * .018, -.35, .35), 6, dt); D.g.rotation.x = damp(D.g.rotation.x, T3.MathUtils.clamp(D.v.z * .018, -.35, .35), 6, dt); D.g.rotation.y = damp(D.g.rotation.y, -.42 + (Motor.calmo ? 0 : S(t * .5) * .25), 3, dt);
  }
  const _v = new Vector3();

  /* ---------- bancada: valores viram blocos empilhados ---------- */
  const B = { pos: new Vector3(0, .9, 79), blocos: [], on: false }, NB = 16;
  V.bancada = B;
  V.criaBancada = () => {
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

  V.cria = () => { V.criaCapi(); V.criaEfeitos(); V.criaCarga(); V.criaBancada(); Motor.passos.push((dt, t) => { passoCapi(dt, t); passoEfeitos(dt); passoCarga(dt, t); passoBancada(dt); }); };
  V.K = K; V.modeloCapi = modeloCapi; return V;
})();
