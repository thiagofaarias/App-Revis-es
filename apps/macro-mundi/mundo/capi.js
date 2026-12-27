/* A Capi viva: anda com os pés presos ao chão, olha, pisca, fala, gesticula e reage. Os gestos são alvos de mão ligados por molas, então um emenda no outro sem salto. */
window.Capi = (() => {
  const { Vector3, Quaternion, Matrix4, Euler, Group } = T3, { lim, suave, mistura, mola, anda, mola3, anda3 } = Osso, S = Math.sin, C = Math.cos, PI = Math.PI, ab = Math.abs, volta = a => Math.atan2(S(a), C(a));
  const K = { on: false, humor: "", th: 0, fala: 0, cansa: 0, calmo: false }, _p = new Vector3(), _w = new Vector3(), _h = new Vector3(), _q = new Quaternion(), _q2 = new Quaternion(), _e = new Euler(), _m = new Matrix4(), _r = new Matrix4(), _x = new Vector3(), _y = new Vector3(), _z = new Vector3(), eX = new Vector3(1, 0, 0), eY = new Vector3(0, 1, 0);
  const OLHO0 = 24 * PI / 180, ALT = { quad: .62 }, CASA = [.225, .0];

  /* orientação da mão: f = para onde os dedos apontam, n = para onde a palma olha */
  const F0 = new Vector3(.33, -.93, .14).normalize(), N0 = new Vector3(-.93, -.33, 0), eixo = (m, f, n) => { _x.copy(f).normalize(); _z.crossVectors(_x, n).normalize(); _y.crossVectors(_z, _x); return m.makeBasis(_x, _y, _z); }, _f = new Vector3(), _n = new Vector3(), _f0 = new Vector3(), _n0 = new Vector3();
  const giroMao = (l, f, n, q) => { eixo(_m, _f.set(f[0] * l, f[1], f[2]), _n.set(n[0] * l, n[1], n[2])); eixo(_r, _f0.copy(F0).setX(F0.x * l), _n0.copy(N0).setX(N0.x * l)); return q.setFromRotationMatrix(_m.multiply(_r.transpose())); };

  /* gestos: p = pulso no espaço do peito, f/n = dedos e palma, ded/ind/pol = quanto cada dedo fecha, c = cotovelo */
  const G = {
    solto: { p: [.665, .735, .10], f: [.10, -1, .12], n: [-1, -.05, .1], ded: .35, ind: .25, pol: .2, c: [.6, -.2, -1] },
    cintura: { p: [.575, .84, .20], f: [-.75, -.55, .15], n: [-.3, .1, -1], ded: .5, ind: .4, pol: .1, c: [1, -.1, -.55] },
    aberta: { p: [.60, 1.06, .50], f: [.45, .12, 1], n: [-.35, 1, .05], ded: .12, ind: .02, pol: -.15, c: [.8, -.7, -.5] },
    abertaB: { p: [.70, 1.20, .42], f: [.75, .45, .75], n: [-.5, .8, .3], ded: .08, ind: .0, pol: -.2, c: [.8, -.8, -.4] },
    queixo: { p: [.235, 1.285, .590], f: [-.30, 1, .02], n: [-.1, .1, -1], ded: 1.15, ind: .55, pol: .1, c: [.75, -1, .1] },
    apoio: { p: [.120, 1.000, .575], f: [-1, .12, .10], n: [0, .3, -1], ded: .5, ind: .45, pol: .3, c: [1, -.6, -.2] },
    alto: { p: [.62, 1.86, .10], f: [.18, 1, .05], n: [0, 0, 1], ded: 1.35, ind: 1.3, pol: .9, c: [1, .1, -.4] },
    palma: { p: [.155, 1.26, .62], f: [-.25, .65, .75], n: [-1, 0, -.1], ded: .06, ind: .04, pol: -.1, c: [1, -.6, -.3] },
    acena: { p: [.74, 1.66, .22], f: [.12, 1, .10], n: [0, -.1, 1], ded: .05, ind: .02, pol: -.25, c: [1, -.5, -.4] },
    caido: { p: [.60, .70, .16], f: [-.05, -1, .15], n: [-1, 0, -.1], ded: .55, ind: .5, pol: .3, c: [.5, -.2, -1] },
    ombros: { p: [.66, 1.10, .34], f: [.85, .25, .5], n: [-.2, 1, .1], ded: .2, ind: .1, pol: -.1, c: [.5, -1, -.4] },
    relogio: { p: [.10, 1.24, .60], f: [-1, .05, .15], n: [.1, .2, -1], ded: .8, ind: .8, pol: .4, c: [1, -.35, .1] },
    coca: { p: [.43, 1.80, .02], f: [-.55, .80, .1], n: [-.8, -.4, .1], ded: .7, ind: .6, pol: .2, c: [1, .1, -.3] }
  };
  const mao = l => ({ l, p: mola3([.665 * l, .735, .1], 3.2, .82), q: new Quaternion(), c: new Vector3(.6 * l, -.2, -1), ded: .3, ind: .3, pol: .2, g: G.solto });

  K.cria = () => {
    const E = Osso.esqueleto(CORPO_CAPI.ossos), nv = Motor.nivel; K.E = E; K.R = Osso.rig(E); K.R.poloR = { braco0: 0 }; K.R.poloR = { bracoE: [-.3, -.2, -1], bracoD: [.3, -.2, -1], coxaE: [0, 0, 1], coxaD: [0, 0, 1] };
    K.raiz = new Group(); K.raiz.add(E.B.raiz); K.corpo = CapiPele.monta(E, [0, 8, 16, 22][nv]); K.corpo.L.forEach(m => K.raiz.add(m)); K.raiz.visible = false; Motor.cena.add(K.raiz);
    K.P = Osso.passos({ casa: CASA, abre: .16, cad: 1.7, apoio: v => mistura(.62, .40, suave(1, 3.4, v)), passada: v => .46 + .20 * v, altura: v => .075 + .035 * Math.min(3, v) }); K.maos = [mao(-1), mao(1)];
    K.x = 0; K.z = 0; K.y = 0; K.g = 0; K.vx = K.vz = K.vg = 0; K.m = { cabX: mola(0, 2.4, .72), cabY: mola(0, 2.2, .78), cabZ: mola(0, 1.9, .7), peX: mola(0, 2, .8), peY: mola(0, 1.7, .85), peZ: mola(0, 1.8, .8), agacha: mola(0, 3.4, .55), incl: mola(0, 1.6, .7), crX: mola(0, 1.5, .16), crZ: mola(0, 1.4, .16), bar: mola(0, 4.2, .28), ore: [mola(0, 5, .3), mola(0, 5, .3)], sorri: mola(.35, 3, .8), sob: [mola(0, 4, .7), mola(0, 4, .7)], man: mola(0, 9, .75), palp: mola(1, 7, .8) };
    K.pisca = 1; K.tPisca = 2; K.olhoY = K.olhoX = 0; K.sac = [0, 0, 0]; K.E.B.cabeca.scale.setScalar(1.13); K.alvo = new Vector3(0, 2, 10); K.vz0 = 0; K.pulo = 0;
  };
  K.pelo = () => K.corpo && K.corpo.camadas([0, 8, 16, 22][Motor.nivel]);
  K.poe = (x, y, z, g) => { Object.assign(K, { x, y, z, g, vx: 0, vz: 0, vg: 0 }); K.P.planta(x, z, g); K.on = true; K.raiz.visible = true; };
  K.some = () => { K.on = false; if (K.raiz) K.raiz.visible = false; };
  K.sente = h => { if (h !== K.humor || h === "feliz" || h === "triste") { K.humor = h; K.th = 0; } };
  K.diz = s => { K.fala = Math.max(K.fala, s); };

  /* ---- comportamento: cada humor escolhe gestos, olhar e expressão conforme o tempo ---- */
  /* devolve { d, e: gestos das mãos; olho: "alvo" | "camera" | "cima" | "baixo"; ... } */
  function roteiro(t, o) {
    const h = K.humor, q = K.th, a = { d: "solto", e: "solto", olho: "camera", sorri: .35, sob: [0, 0], palp: 1, cabZ: 0, cabX: 0, peX: 0, peY: 0, ore: 0, bate: 0 };
    if (K.vel > .5) { a.anda = 1; a.olho = "frente"; a.sorri = .5; return a; }
    if (h === "aponta") {
      const c = q % 11; if (c < 3.6) { a.d = "aponta"; a.e = "cintura"; a.olho = c < .5 || c > 2.6 ? "camera" : "alvo"; a.peY = .22; a.cabZ = -.05; a.sorri = .55; a.sob = [.5, .5]; }
      else if (c < 7.4) { a.d = "aberta"; a.e = c > 5.4 ? "aberta" : "cintura"; a.olho = "camera"; a.bate = 1; a.sorri = .45; a.cabX = S(q * 2.6) * .05; a.cabZ = S(q * 1.1) * .07; a.sob = [.3 + .5 * S(q * 1.7), .3 + .5 * S(q * 1.7)]; }
      else if (c < 9) { a.d = "aponta"; a.e = "aberta"; a.olho = "alvo"; a.peY = .18; a.sorri = .5; a.bate = .5; }
      else { a.d = "abertaB"; a.e = "cintura"; a.olho = "camera"; a.sorri = .6; a.cabX = .06 * S(q * 5) * suave(9, 9.4, c) * suave(10.6, 10, c); a.sob = [.6, .6]; }
    } else if (h === "pensa") {
      const c = q % 14; a.d = "queixo"; a.e = "apoio"; a.cabZ = .13; a.cabX = -.05; a.sorri = .1; a.olho = c < 1 ? "alvo" : c < 4 ? "cima" : c < 7 ? "alvo" : c < 9 ? "camera" : c < 11.4 ? "cima" : "alvo"; a.sob = [.8, -.25]; a.palp = .84; a.toca = 1; if (c > 9 && c < 11.2) { a.d = "relogio"; a.e = "solto"; a.olho = "pulso"; a.cabX = .12; a.cabZ = 0; a.sob = [.2, .2]; } if (c > 12.4) { a.sob = [.1, .9]; a.cabZ = -.06; }
    } else if (h === "feliz") {
      if (q < 1.25) { a.d = a.e = q < .2 ? "caido" : "alto"; a.sorri = 1; a.sob = [1, 1]; a.boca = q > .2 ? .7 : 0; a.olho = "camera"; a.cabX = -.16; }
      else if (q < 3.1) { a.d = a.e = "palma"; a.palmas = 1; a.sorri = 1; a.sob = [.7, .7]; a.boca = .35; a.cabZ = S(q * 8) * .06; a.olho = "camera"; }
      else { a.d = "aberta"; a.e = "cintura"; a.sorri = .8; a.sob = [.5, .5]; a.olho = q % 6 < 3.5 ? "camera" : "alvo"; a.bate = .7; }
      a.ore = .5;
    } else if (h === "triste") {
      if (q < 1.7) { a.d = a.e = "caido"; a.sorri = -.75; a.sob = [-.1, -.1]; a.tristeza = 1; a.olho = "baixo"; a.cabX = .06; a.peX = .14; a.ore = -1; a.palp = .72; a.nao = suave(.25, .5, q) * suave(1.6, 1.2, q); }
      else if (q < 3.2) { a.d = a.e = "ombros"; a.sobe = 1; a.sorri = -.1; a.sob = [.8, .8]; a.olho = "camera"; a.cabZ = .12; a.ore = -.4; }
      else { a.d = "aberta"; a.e = "cintura"; a.sorri = .35; a.olho = q % 7 < 4 ? "camera" : "alvo"; a.bate = .8; a.sob = [.3, .3]; }
    } else if (h === "acena") { if (q < 2.3) { a.d = "acena"; a.aceno = 1; a.e = "cintura"; a.sorri = .9; a.boca = .25; a.sob = [.7, .7]; a.cabZ = -.08; } }
    else { const c = (q + 3) % 17; if (c > 9 && c < 11.5) { a.d = "coca"; a.coca = 1; a.cabZ = -.12; a.sorri = .2; a.olho = "cima"; } else if (c > 14) a.olho = "alvo"; }
    return a;
  }

  const L1 = .494;
  function alcance(sg, cg, esc) { let y = 9; K.P.pes.forEach((e, i) => { if (!e.ap) return; const dx = e.x - K.x, dz = e.z - K.z, x = (dx * cg - dz * sg) / esc - (i ? .19 : -.19), z = (dx * sg + dz * cg) / esc, g = volta(e.g - K.g), pv = e.arf > 0 ? .150 : -.085, c = C(e.arf), s = S(e.arf), az = z + C(g) * (pv + s * .097 + c * (-.02 - pv)), ay = c * .097 - s * (-.02 - pv); y = Math.min(y, ay + Math.sqrt(Math.max(.05, L1 * L1 - x * x * .6 - az * az)) - .575); }); return y; }
  /* o = { x, z, vai, g (rumo), alvo: Vector3 do assunto, chao } : onde ela quer estar e para onde quer olhar */
  K.passo = (dt, t, o) => {
    if (!K.on || dt <= 0) return; const { E, R, P, m } = K, B = E.B, calmo = Motor.calmo; K.th += dt; if (K.fala > 0) K.fala -= dt;
    /* deslocamento */
    const vx0 = K.vx, vz0 = K.vz; K.vx = (o.x - K.x) / dt; K.vz = (o.z - K.z) / dt; if (calmo) K.vx = K.vz = 0; const vel = Math.hypot(K.vx, K.vz); K.vel = vel; K.x = o.x; K.z = o.z; K.y = o.y;
    const dg = volta((vel > .35 ? Math.atan2(K.vx, K.vz) : o.g) - K.g), g0 = K.g; K.g += dg * (1 - Math.exp(-dt * (vel > .35 ? 9 : 5.5))) * (calmo ? 99 : 1) > PI ? dg : dg * (1 - Math.exp(-dt * (vel > .35 ? 9 : 5.5))); if (calmo) { K.g = o.g; P.planta(K.x, K.z, K.g); } K.vg = volta(K.g - g0) / dt;
    if (!calmo) P.anda(dt, K.x, K.z, K.g, K.vx, K.vz, K.vg); const sg = S(K.g), cg = C(K.g), esc = K.esc || 1, ax = (K.vx - vx0) / Math.max(dt, .008), az = (K.vz - vz0) / Math.max(dt, .008), frente = lim(K.vx * sg + K.vz * cg, -6, 6), aF = lim(ax * sg + az * cg, -14, 14), aL = lim(ax * cg - az * sg, -14, 14);
    const a = roteiro(t, o), corre = suave(1.2, 3.2, vel), andando = suave(.12, .8, vel), cic = P.f * 2 * PI, ap = P.ap || .6, meio = C(cic - ap * PI), resp = calmo ? 0 : S(t * 1.75), th = K.th;
    /* pulo da alegria: agacha, voa, amortece */
    let pulo = 0, prep = 0; if (K.humor === "feliz" && !calmo) { const q = th, saltos = [[.16, .52, .50], [.80, .40, .26]]; saltos.forEach(([t0, d, h]) => { if (q > t0 && q < t0 + d) { const k = (q - t0) / d; pulo = 4 * h * k * (1 - k); } prep += Math.exp(-((q - t0 + .05) ** 2) / .0035) * .5 + Math.exp(-((q - t0 - d - .05) ** 2) / .0035) * .9; }); }
    const ag = anda(m.agacha, prep * .11 + corre * .055 + andando * .012 + (a.tristeza ? .02 : 0), dt); K.raiz.position.set(K.x, K.y, K.z); K.raiz.rotation.y = K.g; K.raiz.scale.setScalar(esc);
    R.zera();
    /* quadril, coluna e peito */
    const bob = andando * (mistura(.016, -.042, corre) * C(2 * (cic - ap * PI))), idleX = calmo ? 0 : S(t * .62) * .022 * (1 - andando), qx = -meio * .034 * andando + idleX, qy = Math.min(-ag + bob - .010 + resp * .002, alcance(sg, cg, esc)), incl = anda(m.incl, lim(aF * .016 + frente * .035, -.22, .30), dt);
    R.move("quadril", qx, qy + pulo, a.tristeza ? .01 : 0); const gy = .17 * C(cic) * andando * (1 - .3 * corre), gz = -meio * .070 * andando + idleX * .9, peX = anda(m.peX, a.peX, dt), peY = anda(m.peY, a.peY, dt), peZ = anda(m.peZ, idleX * -2.2, dt); R.gira("quadril", incl * .55, gy, gz);
    R.gira("barriga", incl * .25 + peX * .5 + ag * .7, -gy * .7 + peY * .45, -gz * .6 + peZ * .5); R.gira("peito", -ag * .5 + peX * .5 + resp * .006, -gy * .9 + peY * .55, -gz * .5 + peZ * .5 - aL * .004);
    const bs = anda(m.bar, lim(-(qy + pulo - (K.qy0 ?? qy)) / Math.max(dt, .008) * .05, -.06, .06), dt); K.qy0 = qy + pulo; B.barriga.scale.set(1 + resp * .010 + bs * .55, 1 - bs * .5, 1 + resp * .016 + bs * .7);
    /* cabeça: olha o alvo; os olhos chegam antes, a cabeça vem depois */
    const cam = Motor.cam.position; if (a.olho === "alvo" && o.alvo) K.alvo.copy(o.alvo); else if (a.olho === "camera") K.alvo.copy(cam); else if (a.olho === "frente") K.alvo.set(K.x + sg * 6, K.y + 1.7, K.z + cg * 6); else if (a.olho === "cima") K.alvo.set(K.x + sg * 3 + cg * 1.7, K.y + 3.6, K.z + cg * 3 - sg * 1.7); else if (a.olho === "baixo") K.alvo.set(K.x + sg * 1.6, K.y + .1, K.z + cg * 1.6); else if (a.olho === "pulso") K.alvo.set(K.x + sg * .9 + cg * .1, K.y + 1.05, K.z + cg * .9 - sg * .1);
    _w.set(K.alvo.x - K.x, K.alvo.y - K.y, K.alvo.z - K.z); const lx = _w.x * cg - _w.z * sg, lz = _w.x * sg + _w.z * cg, ly = _w.y / esc - (1.86 + qy); const alvY = lim(Math.atan2(lx, lz), -1.15, 1.15), alvX = lim(-Math.atan2(ly, Math.hypot(lx, lz)), -.42, .40), cabY = anda(m.cabY, alvY * .80 - peY * .8, dt), cabX = anda(m.cabX, alvX * .72 + a.cabX - incl * .75 - peX * .7, dt), cabZ = anda(m.cabZ, a.cabZ - gz * .3, dt);
    const nao = a.nao ? S(th * 9.5) * .20 * a.nao : 0, acena = K.fala > 0 ? S(t * 7.3) * .018 + S(t * 3.1) * .022 : 0; R.gira("pescoco", cabX * .35 + ag * .4, cabY * .4 + nao * .3, cabZ * .4); R.gira("cabeca", cabX * .65 + acena + ab(meio) * .02 * andando, cabY * .6 + nao, cabZ * .6); B.cabeca.position.y -= .045;
    /* olhos, piscar e pálpebras */
    K.tPisca -= dt; if (K.tPisca < 0) { K.tPisca = Math.random() < .18 ? .22 : 1.6 + Math.random() * 3.6; K.pz = 0; } if (K.pz !== undefined && K.pz < 1) K.pz = Math.min(1, K.pz + dt / .17); const fecha = calmo || K.pz === undefined ? 0 : K.pz < 1 ? Math.pow(S(K.pz * PI), .7) : 0;
    if ((K.sac[2] -= dt) < 0) K.sac = [(Math.random() - .5) * .07, (Math.random() - .5) * .05, .4 + Math.random() * 1.6]; if (ab(alvY - (K.aY0 ?? alvY)) > .5 && K.tPisca > .3) K.tPisca = .02; K.aY0 = alvY;
    const palp = anda(m.palp, a.palp + (a.sob[0] + a.sob[1]) * .05, dt), feliz = K.humor === "feliz" && th < 3 ? 1 : 0;
    [["E", -1, 0], ["D", 1, 1]].forEach(([l, s, i]) => {
      const ex = lim(alvY - cabY - peY * .8 + (calmo ? 0 : K.sac[0]) - OLHO0 * s, s > 0 ? -.62 : -.22, s > 0 ? .22 : .62), ey = lim(alvX - cabX - incl * .2 + (calmo ? 0 : K.sac[1]), -.38, .34); K["ox" + l] = mistura(K["ox" + l] ?? ex, ex, 1 - Math.exp(-dt * 26)); K["oy" + l] = mistura(K["oy" + l] ?? ey, ey, 1 - Math.exp(-dt * 26));
      const gy2 = OLHO0 * s; B["olho" + l].quaternion.setFromEuler(_e.set(0, K["ox" + l] + gy2, 0, "YXZ")).multiply(_q.setFromAxisAngle(eX, K["oy" + l])).multiply(_q.setFromAxisAngle(eY, -gy2));
      const sob = anda(m.sob[i], a.sob[i], dt), abre = lim(palp, .3, 1.15) * (1 - fecha), cima = -(.90 * abre - K["oy" + l] * .5 * abre) + (a.tristeza ? .10 : 0), baixo = (.86 * abre + K["oy" + l] * .35 * abre) * (1 - .55 * feliz * (1 - fecha)); const pal = (n, x, z) => B[n + l].quaternion.setFromAxisAngle(eY, gy2).multiply(_q.setFromAxisAngle(eX, x)).multiply(_q.setFromEuler(_e.set(0, 0, z))).multiply(_q.setFromAxisAngle(eY, -gy2)); pal("pals", cima, (a.tristeza ? -.28 : 0) * s); pal("pali", baixo, 0);
      R.move("sobr" + l, a.tristeza ? -s * .006 : 0, sob * .022 + (a.tristeza ? .006 : 0), sob * .004); R.soma("sobr" + l, 0, 0, (a.tristeza ? -.45 : -.12 * sob) * s);
      /* boca e orelhas */
      const so = anda(m.sorri, a.sorri, dt * .5); R.move("canto" + l, s * .016 * Math.max(0, so), .040 * (so - .25), -.018 * Math.max(0, so)); K.flick = K.flick || [2, 3.1]; K.flick[i] -= dt; if (K.flick[i] < 0) { K.flick[i] = 2 + Math.random() * 6; m.ore[i].v += 9; } const oz = anda(m.ore[i], a.ore * .35 - lim(aL * s * .02 + (pulo > 0 ? .3 : 0), -.4, .4) + incl * -.4, dt); R.gira("orelha" + l, calmo ? 0 : oz * .3, -oz * .5 * s, oz * .8 * s);
    });
    let sil = 0; if (K.fala > 0 && !calmo) { const f = t * 8.4; sil = Math.max(0, S(f) * .6 + S(f * 1.73 + 1) * .5) * (S(f * .23) > -.55 ? 1 : 0) * Math.min(1, K.fala * 3); } const man = anda(m.man, Math.max(sil * .8, a.boca || 0), dt); R.gira("mandibula", -.085 + .36 * lim(man, 0, 1.1)); R.move("nariz", 0, calmo ? 0 : Math.max(0, S(t * 9)) * .004 * (S(t * .7) > .6 ? 1 : 0)); K.corpo.u.uPupila.value = mistura(K.corpo.u.uPupila.value, feliz ? .62 : a.olho === "alvo" ? .52 : .47, 1 - Math.exp(-dt * 4));
    /* pernas: tornozelo a partir da sola, girando na ponta quando o calcanhar sobe */
    P.pes.forEach((e, i) => {
      const l = i ? "D" : "E", dx = e.x - K.x, dz = e.z - K.z, x = (dx * cg - dz * sg) / esc, z = (dx * sg + dz * cg) / esc, g = volta(e.g - K.g), arf = e.arf + (pulo > .02 ? .5 * Math.min(1, pulo * 5) : 0), y = e.y / esc + pulo * .96, pivo = arf > 0 ? .150 : -.085; _q.setFromEuler(_e.set(arf, g, 0, "YXZ"));
      /* sola: ponto de apoio fica no chão enquanto o resto do pé gira */
      _p.set(0, .097, -.02 - pivo).applyQuaternion(_q); _h.set(x + S(g) * pivo, y, z + C(g) * pivo).add(_p); const fd = R.membro("coxa" + l, "canela" + l, "pe" + l, _h, _w.set(i ? .16 : -.16, 0, 1), _q, .9985); if (e.ap) K.falta = Math.max(K.falta || 0, fd); R.gira("ponta" + l, arf > 0 ? -arf * .9 : -arf * .3);
    });
    /* braços */
    K.maos.forEach((M, i) => {
      const s = M.l, l = i ? "D" : "E", nome = i ? a.d : a.e; let g = G[nome] || G.solto; if (g !== M.g) { M.g = g; }
      let px = g.p[0], py = g.p[1], pz = g.p[2], f = g.f, n = g.n, freq = 3.1; const beat = a.bate && !calmo ? a.bate : 0;
      if (a.anda) { const b = (i ? 1 : -1) * C(cic), am = mistura(.16, .26, corre); px = .62; py = .735 + corre * .20 + Math.max(0, b) * am * .55; pz = .10 + b * am + corre * .12; f = [.05, -1 + corre * .9, .1 + corre * .8 + b * .3]; n = [-1, -.05, .1]; freq = 6; g = { ...G.solto, ded: mistura(.4, 1.1, corre), ind: mistura(.3, 1.1, corre), pol: .4, c: [.45, -.2, -1] }; }
      else if (nome === "aponta" && o.alvo) { R.onde(B["braco" + l], _x); const ombro = _h.copy(_x); _w.set(o.alvo.x - K.x, o.alvo.y - K.y, o.alvo.z - K.z); const ax2 = (_w.x * cg - _w.z * sg) / esc - ombro.x, ay2 = _w.y / esc - ombro.y, az2 = (_w.x * sg + _w.z * cg) / esc - ombro.z, L = Math.hypot(ax2, ay2, az2), cut = calmo ? 0 : Math.max(0, S(th * 5)) * .035 * (th % 11 < 2.4 ? 1 : 0); K.dirAp = [ax2 / L, ay2 / L, az2 / L]; const al = .565 + cut; px = (ombro.x + ax2 / L * al) * s; py = ombro.y + ay2 / L * al; pz = ombro.z + az2 / L * al; f = [ax2 / L * s, ay2 / L, az2 / L]; n = [-.2, -1, 0]; g = { ded: 1.45, ind: .0, pol: .75, c: [.5, -1, -.4] }; M.mod = 1; }
      if (nome !== "aponta" && !a.anda) M.mod = 0;
      if (!calmo) {
        if (nome === "aberta" || nome === "abertaB") { px += S(t * 2.1 + i * 2) * .045 * beat; py += (S(t * 4.3 + i * 1.4) * .040 + S(t * 2.7) * .025) * beat; pz += S(t * 3.2 + i) * .035 * beat; }
        if (nome === "palma") { const b = ab(S(th * 13)); px = .085 + b * .15; } if (nome === "acena") { px += S(th * 11) * .10; f = [.12 + S(th * 11 + .5) * .5, 1, .1]; } if (nome === "coca") { py += S(t * 24) * .018; px += C(t * 24) * .012; } if (nome === "alto") { py += S(th * 15 + i) * .05; px += C(th * 15) * .04; } if (a.sobe) py += .03;
        py += resp * .004; if (nome === "solto" || nome === "caido") pz += S(t * .9 + i * 2) * .012;
      }
      const alvo = _p.set(px * s, py, pz); if (!M.mod) { alvo.sub(_h.fromArray(B.peito.mundo)); R.ponto(B.peito, alvo, alvo); }        // o gesto acompanha o peito
      if (!M.ini || calmo) { M.p.m.forEach((q, k) => { q.x = alvo.getComponent(k); q.v = 0; }); M.ini = 1; } anda3(M.p, alvo, dt, freq); M.p.p.y = Math.max(M.p.p.y, .3); const k = calmo ? 1 : 1 - Math.exp(-dt * (a.anda ? 16 : 11));
      giroMao(s, f, n, _q2); if (!M.qi) { M.q.copy(_q2); M.qi = 1; } M.q.slerp(_q2, k); M.c.lerp(_w.set(g.c[0] * s, g.c[1], g.c[2]), k); M.ded = mistura(M.ded, g.ded, k); M.ind = mistura(M.ind, g.ind, k); M.pol = mistura(M.pol, g.pol, k);
      const sobe = anda(M.cl || (M.cl = mola(0, 3, .8)), lim((M.p.p.y - 1.15) * .55 + (a.sobe ? .30 : 0) - (a.tristeza ? .10 : 0), -.12, .45), dt); R.gira("clav" + l, 0, -s * lim(M.p.p.z - .25, -.2, .4) * .45, sobe * s); R.membro("braco" + l, "anteb" + l, "mao" + l, M.p.p, M.c, M.q);
      const tb = a.toca && nome === "queixo" && !calmo ? Math.max(0, S(t * 5.2)) * .35 : 0; R.gira("ded" + l, 0, 0, -s * M.ded * .85); R.gira("dedp" + l, 0, 0, -s * M.ded * .95); R.gira("ind" + l, 0, 0, -s * (M.ind + tb) * .85); R.gira("indp" + l, 0, 0, -s * (M.ind + tb) * .9); R.gira("pol" + l, M.pol * .35, 0, -s * M.pol * .7);
    });
    R.gira("cracha", anda(m.crX, lim(-aF * .05 + (ag - .02) * -1.2 - incl, -.7, .35), dt), 0, anda(m.crZ, lim(aL * .05 - gz * 1.4, -.6, .6), dt)); K.corpo.u.uVento.value.set(-K.vx * cg * .0 - aL * .02, 0, -frente * .16);
    E.B.raiz.updateMatrixWorld(true);
  };
  return K;
})();
