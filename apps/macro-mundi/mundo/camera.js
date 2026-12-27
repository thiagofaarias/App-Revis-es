/* Câmera com molas: todo movimento é interrompível, e ela recua sozinha quando o destino está longe. */
window.Camera = (() => {
  const { Vector3 } = T3, C = { livre: true };
  const mola = (v = 0) => ({ x: v, alvo: v, v: 0 });
  const anda = (m, t, dt) => { const w = 2 / t, k = w * dt, e = 1 / (1 + k + .48 * k * k + .235 * k * k * k), d = m.x - m.alvo, q = (m.v + w * d) * dt; m.v = (m.v - w * q) * e; m.x = m.alvo + (d + q) * e; };
  const X = mola(), Y = mola(3), Z = mola(), guina = mola(0), mergulho = mola(.6), dist = mola(130), desX = mola(), desY = mola(); C.m = { X, Y, Z, guina, mergulho, dist, desX, desY };
  let tempo = .62, sway = 1; const olho = new Vector3(), centro = new Vector3(); C.centro = centro; C.olho = olho;
  /* destino: { x,y,z, guina, mergulho, dist, desX, desY, tempo }. desX/desY deslocam o assunto na tela (fração), para abrir espaço ao painel. */
  C.vai = (d, ja = false) => {
    if (d.x != null) { X.alvo = d.x; Y.alvo = d.y; Z.alvo = d.z; } if (d.guina != null) { let g = d.guina; while (g - guina.x > Math.PI) g -= 2 * Math.PI; while (g - guina.x < -Math.PI) g += 2 * Math.PI; guina.alvo = g; }
    if (d.mergulho != null) mergulho.alvo = d.mergulho; if (d.dist != null) dist.alvo = d.dist; desX.alvo = d.desX || 0; desY.alvo = d.desY || 0; tempo = d.tempo || .62; if (d.sway != null) sway = d.sway;
    if (ja || Motor.calmo) for (const k in C.m) { C.m[k].x = C.m[k].alvo; C.m[k].v = 0; }
  };
  C.gira = (dg, dm) => { guina.alvo += dg; mergulho.alvo = Math.min(1.5, Math.max(C.minM ?? .12, mergulho.alvo + dm)); tempo = .3; };
  C.arrasta = (dx, dz) => { const g = guina.x, k = dist.x * .0011; X.alvo += (-dx * Math.cos(g) - dz * Math.sin(g)) * k * 1.0; Z.alvo += (dx * Math.sin(g) - dz * Math.cos(g)) * k * 1.35; const l = C.limite; if (l) { X.alvo = Math.max(l[0], Math.min(l[1], X.alvo)); Z.alvo = Math.max(l[2], Math.min(l[3], Z.alvo)); } tempo = .28; };
  C.aproxima = f => { const l = C.limiteD || [14, 175]; dist.alvo = Math.max(l[0], Math.min(l[1], dist.alvo * f)); tempo = .3; };
  C.parada = () => Math.abs(X.x - X.alvo) + Math.abs(Z.x - Z.alvo) + Math.abs(dist.x - dist.alvo) < .8;
  C.passo = (dt, t) => {
    const lx = X.alvo - X.x, lz = Z.alvo - Z.x, longe = Math.hypot(lx, lz); const T = tempo * (1 + Math.min(1.7, longe / 110)) * .5;
    anda(X, T, dt); anda(Y, T, dt); anda(Z, T, dt); anda(guina, T * 1.1, dt); anda(mergulho, T * 1.1, dt); anda(dist, T, dt); anda(desX, T, dt); anda(desY, T, dt);
    const s = Motor.calmo ? 0 : sway, d = dist.x + Math.min(260, longe * .85), g = guina.x + Math.sin(t * .13) * .035 * s, m = Math.min(1.5, mergulho.x + Math.sin(t * .17 + 1) * .012 * s + Math.min(.5, longe * .0045));
    centro.set(X.x, Y.x, Z.x); olho.set(X.x + Math.sin(g) * Math.cos(m) * d, Math.max(.4, Y.x + Math.sin(m) * d), Z.x + Math.cos(g) * Math.cos(m) * d);
    const c = Motor.cam; c.near = Math.max(.5, d * .035); c.far = d * 4 + 2200; c.updateProjectionMatrix(); Motor.cena.fog.density = 1 / (540 + d * 3.6); c.position.copy(olho); c.lookAt(centro); const w = Motor.w, h = Motor.h; if (Math.abs(desX.x) + Math.abs(desY.x) > .001) c.setViewOffset(w, h, -desX.x * w, -desY.x * h, w, h); else if (c.view) c.clearViewOffset(); c.updateMatrixWorld(); if (Motor.frente) { Motor.frente.target.position.copy(centro); Motor.frente.target.updateMatrixWorld(); Motor.frente.position.set(olho.x, olho.y + d * .25, olho.z); }
    if (Motor.u) Motor.u.uPerto.value = dist.x < 62 ? Math.max(0, dist.x - (window.Mundo && Mundo.foco ? 2.6 : 9)) : 0;   // some a mata que ficaria na frente do objeto
    Motor.focaSombra(centro, Math.max(15, dist.x * (dist.x > 60 ? .7 : .85)));
  };
  return C;
})();
