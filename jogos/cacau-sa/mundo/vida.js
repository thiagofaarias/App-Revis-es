/* Quem dá vida ao campus: a Capi e os confetes. A bancada das simulações mora em banca.js. */
window.Vida = (() => {
  const { Vector3, Group, Mesh, InstancedMesh, Object3D, Color, MeshStandardMaterial, MeshBasicMaterial, TorusGeometry, PlaneGeometry, DoubleSide } = T3, { Peca, OURO } = Kit, PI = Math.PI, S = Math.sin, C = Math.cos;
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

  V.cria = () => { V.criaCapi(); V.criaEfeitos(); Motor.passos.push((dt, t) => { passoCapi(dt, t); passoEfeitos(dt); }); };
  V.K = K; return V;
})();
