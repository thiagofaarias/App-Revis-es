/* Tripulação: põe os personagens em cena. Cada um tem um papel na lei, um lugar na doca e uma reação própria. */
window.Trip = (() => {
  const { Vector3, Group } = T3, PI = Math.PI, G = PI / 180, S = Math.sin, C = Math.cos, ARO = 9.78, T = { por: {}, lista: ["capi", "mico", "tatu", "tartaruga", "arara"], modo: "" };
  /* quem acompanha a Capi em cada doca */
  const PAR = { incid: "mico", naoinc: "tatu", fg: "mico", local: "arara", contrib: "tatu", resp: "tartaruga", base: "tatu", aliq: "tartaruga", difal: "arara", st: "mico", antec: "tartaruga", cred: "tatu", apur: "tatu", obrig: "arara", multas: "tartaruga" }; T.PAR = PAR;
  const JEITO = { capi: { jeito: { balanco: 1.15, molho: 1.1 }, esc: 1 }, mico: { jeito: { balanco: .8, passo: .95, pressa: 1.15, braco: 1.2 }, esc: 1.04 }, tatu: { jeito: { balanco: 1.3, passo: .86, alto: .9 }, esc: 1.02 }, tartaruga: { jeito: { balanco: 1.25, passo: 1.02, pressa: .82 }, esc: 1 }, arara: { jeito: { balanco: 1.4, passo: .8, braco: .35, alto: 1.2 }, esc: 1.06 } };
  /* gesto de cada um quando a cena está calma; muda de tempos em tempos */
  const OCIO = { capi: ["nada", "bracos", "acena"], mico: ["bracos", "limpa", "nada", "bracos"], tatu: ["anota", "nada", "bracos", "anota"], tartaruga: ["confere", "anota", "nada", "confere"], arara: ["nada", "arruma", "nada", "abre"] };

  /* ---- carregar sob demanda ---- */
  const espera = {}; T.carrega = id => espera[id] || (espera[id] = new Promise((ok, erro) => { if (window.Elenco && Elenco[id]) return ok(); const s = document.createElement("script"); s.src = `mundo/elenco/${id}.js`; s.onload = ok; s.onerror = () => { delete espera[id]; erro(new Error("elenco " + id)); }; document.head.append(s); }).then(() => nasce(id)));
  function nasce(id) { if (T.por[id]) return T.por[id]; const j = JEITO[id], a = new Gente.Ator(id, { jeito: j.jeito, esc: j.esc, lod: 1 }); a.g.visible = false; Motor.cena.add(a.g); const x = T.por[id] = { id, a, on: false, d: null, ang: 0, r: ARO, oc: 0, tOc: 2 + Math.random() * 3 }; if (id === "mico") { x.cx = caixote(); x.cx.visible = false; Motor.cena.add(x.cx); x.cxT = 1; } return x; }
  function caixote() { const p = new Kit.Peca(); p.cx(.62, .46, .46, "madeira", { y: -.23, b: .03, t: "madeira" }); [-.2, .2].forEach(x => p.cx(.07, .5, .5, "areia", { x, y: -.25, b: .015, t: "madeira" })); p.cx(.3, .16, .012, "branco", { y: -.09, z: .236, b: .004 }).cx(.22, .03, .014, "coral", { y: -.05, z: .238, b: 0 }).cx(.16, .02, .014, "grafite", { y: -.0, z: .238, b: 0 }); const g = p.fim(Kit.material()); const q = new Group(); q.add(g); return q; }
  T.prepara = async () => { await T.carrega("capi"); const a = T.por.capi.a; a.g.visible = true; a.lod(0); a.pelo(8); try { Motor.r.compile(a.g, Motor.cam, Motor.cena); } catch (e) { /* compila na primeira vez que aparecer */ } a.g.visible = false; };

  /* ---- caminhos sobre a doca: anda pela borda, na frente dos objetos ---- */
  const mundo = (d, ang, r, s = new Vector3()) => s.set(d.pos.x + S(ang) * r, d.pos.y, d.pos.z + C(ang) * r);
  function trilha(d, a0, r0, a1, r1, v) {
    const n = 40, pts = [], arco = Math.abs(a1 - a0) * 9, corte = Math.min(.42, 1.6 / Math.max(1.6, arco)), sv = x => x * x * (3 - 2 * x); let L = 0; const ls = [0];
    for (let i = 0; i <= n; i++) { const u = i / n, k0 = sv(Math.min(1, u / corte)), k1 = sv(Math.min(1, (1 - u) / corte)), r = Math.min(r0 + (ARO - r0) * k0, r1 + (ARO - r1) * k1), a = a0 + (a1 - a0) * sv(u) * .35 + (a1 - a0) * u * .65; pts.push(mundo(d, a, arco < .9 ? r0 + (r1 - r0) * u : r)); if (i) { L += pts[i].distanceTo(pts[i - 1]); ls.push(L); } }
    let j = 0; return { L, v, p: (s, o) => { s = Math.max(0, Math.min(L, s)); if (ls[j] > s) j = 0; while (j < n - 1 && ls[j + 1] < s) j++; return o.lerpVectors(pts[j], pts[j + 1], (s - ls[j]) / Math.max(1e-6, ls[j + 1] - ls[j])); } };
  }
  function poe(x, d, ang, r, yaw) { x.d = d; x.ang = ang; x.r = r; mundo(d, ang, r, _v); x.a.ja(_v.x, _v.y, _v.z, yaw ?? ang); }
  function manda(x, d, ang, r, yaw, v, fim) { const t = trilha(d, x.ang, x.r, ang, r, v); x.ang = ang; x.r = r; x.a.alvoYaw = yaw; if (t.L < .05) { fim && fim(); return; } x.a.vai(t, () => { x.a.alvoYaw = yaw; fim && fim(); }); }
  const _v = new Vector3(), _w = new Vector3();
  function voa(x, d, ang, r, yaw, longe, fim) { const a = x.a, ate = mundo(d, ang, r), de = a.pos.clone(); x.ang = ang; x.r = r; if (longe) { const lado = new Vector3(C(yaw), 0, -S(yaw)); de.copy(ate).addScaledVector(lado, 9.5).add(_w.set(S(yaw) * -7, 6.5, C(yaw) * -7)); } const m = de.distanceTo(ate); a.voa({ de, ate, alto: longe ? 1.2 : 1.1 + m * .12, T: longe ? 2.5 : .9 + m * .14, yaw }, fim); }

  /* ---- cena de estudo ---- */
  T.cena = (d, k, ja) => {
    T.modo = "cena"; T.d = d; T.k = k; const p = d.pecas[k], a = p ? p.a : 0, gu = a * .86 + .16, id = PAR[d.id] || "tatu"; T.alvo = p ? mundo(d, a, 7.9).add(_v.set(0, 1.55, 0)) : null;
    T.lista.forEach(i => { if (i !== "capi" && i !== id) some(i); }); const calmo = Motor.calmo;
    entra("capi", x => { const ang = a - 12.6 * G, r = 9.2, yaw = gu + .34, novo = !x.on || x.d !== d || Math.abs(x.ang - ang) > 1; x.on = true; if (novo || ja || calmo) poe(x, d, ja || calmo ? ang : ang - .55, ja || calmo ? r : ARO, ja || calmo ? yaw : ang + PI / 2); if (!(ja || calmo)) manda(x, d, ang, r, yaw, 2.5, () => refaz(x)); });
    entra(id, x => { const ang = a + 15.5 * G, r = 8.55, yaw = gu - .5, novo = !x.on || x.d !== d || Math.abs(x.ang - ang) > 1; x.on = true; x.d = d;
      if (id === "arara") { if (ja || calmo) poe(x, d, ang, r, yaw); else voa(x, d, ang, r, yaw, novo, () => refaz(x)); }
      else { if (novo || ja || calmo) { poe(x, d, ja || calmo ? ang : ang + .62, ja || calmo ? r : ARO, ja || calmo ? yaw : ang - PI / 2); if (x.cx) { x.cxT = ja || calmo ? 1 : 0; x.cxD = 0; x.depois = null; } } if (!(ja || calmo)) ergue(x, () => manda(x, d, ang, r, yaw, 2.3, () => { refaz(x); if (x.cx && x.cxT === 0) x.cxT = .001; })); } if (x.cx) { x.cx.visible = true; if (x.cxT >= 1) solta(x); } });
  };
  const PED = { n: 0 }; function entra(id, f) { const n = ++PED.n, g = T.geracao = T.geracao || {}; g[id] = n; const x = T.por[id]; if (x) { f(x); x.a.g.visible = true; return; } T.carrega(id).then(q => { if (g[id] !== n) return; f(q); q.a.g.visible = true; humorDe(q); }).catch(() => { /* sem este personagem a aula segue igual */ }); }
  function some(id) { if (T.geracao) T.geracao[id] = 0; const x = T.por[id]; if (!x) return; x.on = false; x.vaga = undefined; x.a.g.visible = false; x.a.anda = null; x.a.voo = null; if (x.cx) { x.cx.visible = false; x.cxD = 0; x.depois = null; } }
  T.some = () => { T.modo = ""; T.lista.forEach(some); };

  /* ---- humor: cada um reage do seu jeito, com um pequeno atraso natural ---- */
  let humor = "", tH = 0, fila = [];
  T.humor = h => { humor = h; tH = 0; fila = []; T.lista.forEach((id, i) => { const x = T.por[id]; if (!x || !x.on) return; const at = id === "capi" || Motor.calmo ? 0 : .16 + i * .05; fila.push([at, x]); }); };
  function humorDe(x) { const a = x.a, al = T.alvo; x.tOc = 2.5 + Math.random() * 3; if (T.modo !== "cena") return;
    if (x.id === "capi") { if (humor === "aponta") { a.faz("aponta", { alvo: al }); a.fala = 5.5; } else if (humor === "pensa") a.faz("pensa", { alvo: al }); else if (humor === "feliz") { a.faz("feliz"); a.fala = 0; } else if (humor === "triste") a.faz("triste", { alvo: al }); else a.faz("nada"); }
    else if (humor === "feliz") a.faz("feliz"); else if (humor === "triste") a.faz(x.id === "tartaruga" ? "confere" : "triste", { alvo: al }); else if (humor === "pensa") a.faz(x.id === "tartaruga" ? "confere" : x.id === "arara" ? "nada" : "pensa", { alvo: al }); else a.faz(OCIO[x.id][0], { alvo: al }); }
  const refaz = x => { if (T.modo === "cena") { const s = humor; if (s !== "feliz" || tH < 1) humorDe(x); } };

  /* ---- passeio: na visão da doca ou do porto, a tripulação trabalha de verdade ---- */
  T.passeio = (d, quem) => { T.modo = "passeio"; T.d = d; const q = quem || ["capi", PAR[d.id]]; T.lista.forEach(i => { if (!q.includes(i)) some(i); }); q.forEach((id, i) => entra(id, x => { const novo = !x.on || x.d !== d; x.on = true; if (novo) { const n = d.pecas.length, k = Math.min(n - 1, i ? n - 1 - (n > 4 ? 1 : 0) : 0); poe(x, d, d.pecas[k].a + (i ? .24 : -.24), ARO); x.kp = k; x.dir = i ? -1 : 1; } x.tP = i ? .6 : 1.4; x.a.faz(i ? "nada" : "acena"); if (x.cx) { x.cx.visible = true; x.cxT = 0; x.cxD = 0; x.depois = null; } })); };
  function passeia(x, dt) { if (x.a.anda || x.a.voo) return; if ((x.tP -= dt) > 0) return; const d = x.d, n = d.pecas.length; x.kp += x.dir; if (x.kp < 0 || x.kp >= n) { x.dir *= -1; x.kp += 2 * x.dir; x.kp = Math.max(0, Math.min(n - 1, x.kp)); } const a = d.pecas[x.kp].a, ang = a + (x.dir > 0 ? -.13 : .13), al = mundo(d, a, 7.9).add(_v.set(0, 1.4, 0)); x.a.carga = !!x.cx;
    manda(x, d, ang, ARO, a + PI + (x.dir > 0 ? .5 : -.5), x.id === "tartaruga" ? 1.3 : 1.7, () => { const g = { capi: ["aponta", "anota", "pensa"], mico: ["nada"], tatu: ["anota", "pensa"], tartaruga: ["confere", "anota"], arara: ["arruma", "abre", "nada"] }[x.id]; x.a.faz(g[Math.random() * g.length | 0], { alvo: al }); x.tP = 2.6 + Math.random() * 2.6; }); }

  /* ---- galeria: todos no palco redondo ---- */
  /* quem é escolhido vai até a marca da frente; quem estava lá troca de lugar com ele */
  const VAGA = [-2.05, 2.05, -4.1, 4.1], MARCA = new Vector3(), lugar = (n, s = new Vector3()) => { const B = Vida.bancada.pos; return n < 0 ? s.set(0, B.y + .02, B.z + 3.4) : s.set(VAGA[n], B.y + .02, B.z - .5 + Math.abs(VAGA[n]) * .16); };
  T.lugarDe = () => lugar(-1, MARCA);
  function cruza(x, n) {
    const a = x.a, ate = lugar(n), de = a.pos.clone(), yaw = n < 0 ? .14 : -ate.x * .07 + .1, L = de.distanceTo(ate); x.vaga = n;
    const chega = () => { a.alvoYaw = yaw; if (x.cx) x.cxT = .001; if (T.modo !== "galeria") return; if (T.foco === x.id) destaque(x); else a.faz(OCIO[x.id][0]); };
    if (Motor.calmo) { a.ja(ate.x, ate.y, ate.z, yaw); if (x.cx) { x.cxT = 1; solta(x); } return chega(); } if (L < .3) return chega();
    if (x.id === "arara") return a.voa({ de, ate, alto: 1.5, T: 1 + L * .16, yaw }, chega);
    const lx = -(ate.z - de.z) / L, lz = (ate.x - de.x) / L; a.faz("nada"); ergue(x, () => a.vai({ L: L * 1.05, v: 2.3, p: (s, o) => { const u = Math.max(0, Math.min(1, s / (L * 1.05))), b = S(u * PI) * .72; o.lerpVectors(de, ate, u); o.x += lx * b; o.z += lz * b; return o; } }, chega));
  }
  const destaque = x => { x.a.faz({ capi: "acena", mico: "bracos", tatu: "anota", tartaruga: "confere", arara: "abre" }[x.id], { alvo: null }); x.a.fala = 2.6; x.tOc = 5; };
  T.galeria = foco => {
    const nova = T.modo !== "galeria", antes = T.foco; T.modo = "galeria"; T.foco = foco; T.d = null; T.alvo = null; let n = 0;
    T.lista.forEach(id => { const vaga = id === foco ? -1 : n++; entra(id, x => {
      if (nova || !x.on || x.vaga === undefined) { x.on = true; x.d = null; x.vaga = vaga; const v = lugar(vaga); x.a.anda = null; x.a.voo = null; x.a.ja(v.x, v.y, v.z, vaga < 0 ? .14 : -v.x * .07 + .1); x.a.carga = false; if (x.cx) { x.cxT = 1; x.cx.visible = true; solta(x); } id === T.foco ? destaque(x) : x.a.faz(OCIO[id][0]); x.tOc = 3 + Math.random() * 3; }
    }); });
    if (!nova && antes !== foco) { const a = T.por[antes], b = T.por[foco]; if (a && b && b.vaga >= 0) { const v = b.vaga; cruza(b, -1); cruza(a, v); } } else if (!nova && T.por[foco]) destaque(T.por[foco]);
  };

  /* ---- toque: reage e se apresenta ---- */
  const _o = {}, _o2 = {}; T.acerta = (x, y) => { let r = null, m = 1; for (const id of T.lista) { const q = T.por[id]; if (!q || !q.on || !q.a.g.visible) continue; Motor.projeta(_v.copy(q.a.pos).setY(q.a.pos.y + 1), _o); Motor.projeta(_w.copy(q.a.pos).setY(q.a.pos.y + 2.1), _o2); const h = Math.abs(_o.y - _o2.y), d = Math.hypot((x - _o.x) / Math.max(20, h * .62), (y - _o.y) / Math.max(26, h * 1.1)); if (d < m && h > 9) { m = d; r = id; } } return r; };
  T.toca = id => { const x = T.por[id]; if (!x) return; x.a.faz(x.a.gesto === "feliz" && x.a.tg < 2 ? "acena" : "feliz"); x.a.fala = 1.4; x.tOc = 3.5; if (x.tP !== undefined) x.tP = Math.max(x.tP, 3); };

  /* ---- caixote do estivador ---- */
  function solta(x) { const a = x.a, y = a.yaw; x.cxP = x.cxP || new Vector3(); x.cxP.set(a.pos.x + S(y + 1.2) * .94, a.y0 + .255, a.pos.z + C(y + 1.2) * .94); x.cxY = y + .3; }
  /* abaixa, pega o caixote e só então anda */
  function ergue(x, f) { if (!x.cx || !x.cxT || Motor.calmo) { if (x.cx) { x.cxT = 0; x.cxD = 0; } return f(); } x.cxT = Math.min(1, x.cxT); x.cxD = -1; x.depois = f; x.a.faz("nada"); if (x.a.mAm) x.a.mAm.v = 1.5; }
  function passoCaixa(x, dt) { if (!x.cx || !x.cx.visible) return; const a = x.a, c = x.cx; if (x.cxD < 0) { x.cxT = Math.max(0, x.cxT - dt / .42); if (!x.cxT) { x.cxD = 0; const f = x.depois; x.depois = null; f && f(); } } else if (x.cxT < 1 && x.cxT > 0) { if (x.cxT < .01) solta(x); x.cxT = Math.min(1, x.cxT + dt / .75); }
    a.carga = x.cxT < .55; const E = a.ossos[a.ix.maoE], D = a.ossos[a.ix.maoD]; a.g.updateMatrixWorld(true); _v.setFromMatrixPosition(E.matrixWorld).add(_w.setFromMatrixPosition(D.matrixWorld)).multiplyScalar(.5); _v.y += .17; _v.x += S(a.yaw) * .1; _v.z += C(a.yaw) * .1; const k = x.cxT <= 0 ? 0 : x.cxT >= 1 ? 1 : x.cxT * x.cxT * (3 - 2 * x.cxT); if (x.cxP && k) { _v.lerp(x.cxP, k); } c.position.copy(_v); c.rotation.y = k >= 1 ? x.cxY : a.yaw + (x.cxY !== undefined ? (x.cxY - a.yaw) * k : 0); }

  /* ---- quadro ---- */
  T.passo = (dt, t) => {
    if (!T.modo) return; tH += dt; if (fila.length) fila = fila.filter(f => { f[0] -= dt; if (f[0] > 0) return true; humorDe(f[1]); return false; }); const cam = Motor.cam.position, N = Motor.nivel;
    for (const id of T.lista) { const x = T.por[id]; if (!x || !x.on) continue; const a = x.a, dist = Math.hypot(cam.x - a.pos.x, cam.y - a.pos.y - 1, cam.z - a.pos.z) / (Motor.h > 700 ? 1 : .8);
      a.camera = cam; a.lod(dist < (N > 1 ? 19 : 14) ? 0 : dist < 46 ? 1 : 2); const fios = dist > 17 ? 0 : [0, 7, 13, 18][N]; if (a.nCasca !== fios) a.pelo(fios); a.olho2 = null;
      if (T.modo === "passeio") passeia(x, dt); else if (T.modo === "cena" && (humor === "aponta" || humor === "") && !a.anda && !a.voo) { if ((x.tOc -= dt) < 0) { x.tOc = 4 + Math.random() * 4; if (x.id !== "capi") { const l = OCIO[x.id]; x.oc = (x.oc + 1) % l.length; a.faz(l[x.oc], { alvo: T.alvo }); } } }
      else if (T.modo === "galeria" && !a.anda && !a.voo && (x.tOc -= dt) < 0) { x.tOc = 5 + Math.random() * 4; const l = OCIO[x.id]; x.oc = (x.oc + 1) % l.length; a.faz(l[x.oc], { alvo: null }); }
      if (dist > 60 && N < 3) { x.pula = !x.pula; if (x.pula) { x.dt = dt; continue; } dt += x.dt || 0; } a.passo(dt, t); passoCaixa(x, dt); }
  };
  return T;
})();
