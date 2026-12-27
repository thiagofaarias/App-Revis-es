/* O palco: liga o mundo 3D à tela. Cuida do enquadramento (o assunto fica sempre na área livre), dos rótulos e dos gestos. */
window.Palco = (() => {
  const P = { ok: false, modo: "mapa" }, LADO = matchMedia("(min-width: 860px), (orientation: landscape) and (max-height: 520px)"); P.lado = LADO; const DEITADO = matchMedia("(orientation: landscape) and (max-height: 520px)");
  let ultima = null, rots = [], camada, afasta = false, fios = null;
  const area = () => {
    const W = innerWidth, H = innerHeight, barra = $("#barra"), topo = $("#topo"), p = $("#painel"); let l = 0, t = topo.offsetParent !== null || getComputedStyle(topo).display !== "none" ? topo.offsetHeight : 0, r = W, b = H;
    if (barra && getComputedStyle(barra).position === "fixed" && getComputedStyle(barra).bottom === "0px" && getComputedStyle(barra).display !== "none") b -= barra.offsetHeight;
    if (!p.hidden) { if (LADO.matches) r -= p.offsetWidth + 28; else b = H - p.offsetHeight; } else { const c = $("#passo"); if (c && !c.hidden) { if (DEITADO.matches) r -= c.offsetWidth + 20; else b -= c.offsetHeight + (LADO.matches ? 8 : 4); } }
    return { x: (l + r) / 2, y: (t + b) / 2, w: r - l, h: Math.max(140, b - t), W, H };
  };
  const cabe = (larg, alt, a, min, max) => Math.max(min, Math.min(max, Math.max(larg / a.w, alt / a.h) * a.H / .5735));   // .5735 = 2·tan(fov/2)
  const desloca = a => ({ desX: (a.x - a.W / 2) / a.W, desY: (a.y - a.H / 2) / a.H }), LIM = [-420, 430, -190, 190];
  /* mira("cena", id, k) | ("parada", id) | ("mapa", id) | ("mundo", {x,z,larg}) | ("ilha", {…}) | ("bancada") */
  P.mira = (tipo, ...x) => { ultima = [tipo, ...x]; if (P.ok) aponta(false); };
  function aponta(ja) {
    if (!ultima) return; const [tipo, id, k] = ultima, a = area(), o = desloca(a), larga = a.w / a.h > 1.15 && !DEITADO.matches; P.fundo = a.y + a.h / 2; P.modo = tipo; Mundo.foco = null; Camera.limite = null; if (Vida.bancada.g) Vida.bancada.g.visible = tipo === "bancada"; Ilha.comercio(tipo === "ilha" || tipo === "mundo" && id && id.ilha);
    if (tipo === "cena") { Mundo.foco = [Mundo.por[id], k]; Camera.limiteD = [6, 34]; Camera.minM = .06; Camera.vai({ ...Mundo.vista.cena(id, k), ...o, dist: cabe(6.7, 4.8, a, 11.4, 28) }, ja); }
    if (tipo === "parada") { Camera.limiteD = [22, 160]; Camera.minM = .16; Camera.vai({ ...Mundo.vista.doca(id), ...o, dist: cabe(25, 17, a, 36, 96) }, ja); }
    if (tipo === "ilha") { Camera.limiteD = [34, 420]; Camera.minM = .2; Camera.vai({ ...Ilha.vista(), ...o, dist: cabe(58, 42, a, 74, 190), ...(id || {}) }, ja); }
    if (tipo === "bancada") { Camera.limiteD = [16, 60]; Camera.minM = .1; const B = Vida.bancada, n = B.cols ? B.cols.length : 3; Camera.vai({ x: B.pos.x, y: 4.2, z: B.pos.z, guina: .16, mergulho: .22, ...o, dist: cabe(Math.max(9, n * 3.4 + 2), 13.6, a, 21, 60), tempo: .8 }, ja); }
    if (tipo === "mundo") { const q = id || {}; Camera.limite = LIM; Camera.limiteD = [60, 2200]; Camera.minM = .4; Camera.vai({ x: q.x ?? 40, y: 0, z: q.z ?? 8, guina: 0, mergulho: q.m ?? .98, ...o, dist: cabe(q.larg ?? 830, q.alt ?? 330, a, 120, 2100), tempo: .95 }, ja); }
    if (tipo === "mapa") {
      Camera.limite = LIM; Camera.limiteD = [60, 980]; Camera.minM = .4; const d = Mundo.por[id || "fluxo"].pos;
      Camera.vai(larga ? { x: 34, y: 0, z: 6, guina: 0, mergulho: 1, ...o, dist: cabe(820, 350, a, 520, 900) } : { x: Math.max(-240, Math.min(300, d.x)), y: 0, z: Math.max(-110, Math.min(70, d.z)), guina: 0, mergulho: .98, ...o, dist: cabe(DEITADO.matches ? 420 : 235, DEITADO.matches ? 210 : 330, a, 240, 700) }, ja);
    }
  }
  P.refaz = () => P.ok && aponta(false);

  /* ---- rótulos em HTML presos a pontos do mundo; no mapa eles se afastam para não cobrir uns aos outros ---- */
  P.rotulos = (l, o = {}) => { rots.forEach(r => r.el.remove()); rots = l; afasta = !!o.afasta; fios = null; if (afasta) { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("class", "fios"); s.setAttribute("aria-hidden", "true"); s.innerHTML = l.map(() => `<path/>`).join(""); camada.append(s); fios = [...s.children]; rots = [...l, { el: s, fio: 1 }]; } l.forEach(r => { r.dx = r.dy = 0; camada.append(r.el); }); P.mede(); };
  P.mede = () => { if (afasta) rots.forEach(r => { if (!r.fio) { r.w = r.el.offsetWidth; r.h = r.el.offsetHeight; } }); };
  const _o = {};
  /* nome de cada coluna da bancada, com a largura presa ao espaço que a coluna ocupa na tela */
  P.nomes = B => B.cols.map(c => { const el = document.createElement("div"), a = {}, b = {}, w = new T3.Vector3(); let m0 = 0; el.className = "brot nome"; el.textContent = c.nome; return { el, v: new T3.Vector3(B.pos.x + c.x, B.pos.y + .05, B.pos.z + 2.2), anc: "0%", f: r => { Motor.projeta(w.copy(r.v).setX(B.pos.x + c.x - B.passo / 2), a); Motor.projeta(w.setX(B.pos.x + c.x + B.passo / 2), b); const m = Math.round(Math.hypot(b.x - a.x, b.y - a.y)) - 4; if (Math.abs(m - m0) > 2) { m0 = m; el.style.maxWidth = Math.max(52, Math.min(170, m)) + "px"; } } }; });
  function andaRot() {
    if (!rots.length) return; const map = P.modo === "mapa" || P.modo === "mundo", teto = map ? 70 : -40, chao = map ? P.fundo - 30 : Motor.h + 40;
    for (const r of rots) { if (r.fio) { r.some = true; continue; } if (r.f) r.f(r); Motor.projeta(r.v, _o); r.x = _o.x; r.y = _o.y; r.z = _o.z; const some = _o.z > 1 || _o.x < -90 || _o.x > Motor.w + 90 || _o.y < teto || _o.y > chao; if (some !== r.some) { r.el.style.visibility = some ? "hidden" : ""; r.some = some; } }
    if (afasta) {
      const l = rots.filter(r => !r.some); l.forEach(r => { r.dx *= .9; r.dy *= .9; });
      for (let q = 0; q < 6; q++) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], dx = b.x + b.dx - a.x - a.dx, dy = b.y + b.dy - a.y - a.dy, fx = (a.w + b.w) / 2 + 5 - Math.abs(dx), fy = (a.h + b.h) / 2 + 5 - Math.abs(dy); if (fx <= 0 || fy <= 0) continue; if (fy < fx * .9) { const s = (dy || i - j) > 0 ? fy / 2 : -fy / 2; a.dy -= s; b.dy += s; } else { const s = dx > 0 ? fx / 2 : -fx / 2; a.dx -= s; b.dx += s; } }
      l.forEach(r => { if (r.x > -4 && r.x < Motor.w + 4) { const m = r.w / 2 + 8; r.dx += Math.max(0, m - r.x - r.dx) - Math.max(0, r.x + r.dx + m - Motor.w); } });
    }
    if (fios) fios.forEach((f, i) => { const r = rots[i], x = r.x + r.dx, b = r.anc === "-100%", y = r.y + r.dy + (b ? -3 : 3); f.setAttribute("d", r.some || r.sem || Math.hypot(r.dx, r.dy) < 7 ? "" : `M${x.toFixed(1)} ${y.toFixed(1)}L${r.x.toFixed(1)} ${(r.y + (b ? 5 : -5)).toFixed(1)}m-3 0a3 3 0 106 0 3 3 0 10-6 0`); });
    for (const r of rots) if (!r.some) r.el.style.transform = `translate3d(${(r.x + r.dx).toFixed(1)}px,${(r.y + r.dy).toFixed(1)}px,0) translate(-50%,${r.anc || "-50%"})`;
  }

  /* ---- gestos ---- */
  function gestos(c) {
    const dedos = new Map(); let andou = 0, ini = 0, dp = 0; const livre = () => P.modo === "mapa" || P.modo === "mundo";
    const solta = e => {
      if (!dedos.has(e.pointerId)) return; dedos.delete(e.pointerId); dp = 0; if (e.type === "pointercancel" || dedos.size || andou > 9 || performance.now() - ini > 420) return;
      let alvo = null, d0 = 1e9; const v = P._v || (P._v = new T3.Vector3());
      if (P.modo === "mapa") { Mundo.docas.forEach(d => { Motor.projeta(v.set(d.pos.x, d.pos.y + 6, d.pos.z), _o); const q = Math.hypot(_o.x - e.clientX, (_o.y - e.clientY) * 1.2); if (q < d0) { d0 = q; alvo = [d.id]; } }); Motor.projeta(v.set(Ilha.pos.x, 3, Ilha.pos.z), _o); const q = Math.hypot(_o.x - e.clientX, _o.y - e.clientY); if (q < d0) { d0 = q; alvo = ["ilha"]; } }
      else if (P.modo === "parada" || P.modo === "cena") { const d = Mundo.por[ultima[1]]; d.pecas.forEach((p, k) => { p.s.getWorldPosition(v); v.y += 1; Motor.projeta(v, _o); const q = Math.hypot(_o.x - e.clientX, _o.y - e.clientY); if (q < d0) { d0 = q; alvo = [d.id, k]; } }); }
      if (alvo && d0 < (P.modo === "mapa" ? Math.max(38, Motor.w * .035) : P.modo === "cena" ? 110 : 60) && P.aoTocar) P.aoTocar(...alvo);
    };
    c.addEventListener("pointerdown", e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 1) { andou = 0; ini = performance.now(); } else andou = 99; try { c.setPointerCapture(e.pointerId); } catch (x) { /* dedo já saiu */ } });
    c.addEventListener("pointermove", e => {
      const a = dedos.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; a[0] = e.clientX; a[1] = e.clientY; andou += Math.abs(dx) + Math.abs(dy);
      if (dedos.size === 2) { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (dp) Camera.aproxima(dp / Math.max(1, d)); dp = d; return; }
      if (andou < 6) return; if (livre()) Camera.arrasta(dx, dy); else Camera.gira(-dx * .006, dy * .004);
    });
    ["pointerup", "pointercancel"].forEach(t => c.addEventListener(t, solta)); c.addEventListener("wheel", e => { e.preventDefault(); Camera.aproxima(Math.exp(Math.sign(e.deltaY) * Math.min(60, Math.abs(e.deltaY)) * .0022)); }, { passive: false });
  }

  P.tema = () => { const t = Estado.s.cfg.tema, escuro = t === "escuro" || t !== "claro" && (document.documentElement.dataset.theme ? document.documentElement.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches); document.documentElement.dataset.tema = escuro ? "escuro" : "claro"; if (P.ok && Motor.horaAtual !== (escuro ? "noite" : "dia")) Motor.hora(escuro ? "noite" : "dia"); return escuro; };

  P.monta = async avanca => {
    camada = $("#rotulos"); const escuro = P.tema();
    try {
      await Promise.race([Promise.all([document.fonts.load("800 40px 'Barlow Semi Condensed'"), document.fonts.load("500 16px Lexend")]), new Promise(r => setTimeout(r, 2500))]);
      Motor.inicia($("#mundo"), { hora: escuro ? "noite" : "dia", qualidade: Estado.s.cfg.qual });
      await Mundo.monta(DOCAS, async k => { avanca(k); await new Promise(r => setTimeout(r)); });
      Motor.passos.unshift((dt, t) => Camera.passo(dt, t)); Motor.passos.push(andaRot); gestos($("#mundo")); P.ok = true;
    } catch (e) { console.warn("Sem 3D neste aparelho:", e && e.message); document.body.classList.add("sem3d"); return false; }
    P.pinta(true); let r; const ro = new ResizeObserver(() => { clearTimeout(r); r = setTimeout(P.refaz, 60); }); ro.observe($("#painel")); addEventListener("resize", () => { clearTimeout(r); r = setTimeout(P.refaz, 80); }); return true;
  };
  P.pinta = ja => { if (!P.ok) return; DOCAS.forEach(d => Mundo.pinta(d.id, Estado.feitas(d.id), d.cenas.length)); if (ja) Mundo.jaPinta(); };
  P.abre = async () => { if (!P.ok) return; aponta(true); const c = Camera.m; if (!Motor.calmo) { c.dist.x = c.dist.alvo * 1.35; c.mergulho.x = c.mergulho.alvo + .2; c.X.x = c.X.alvo - 60; } Motor.liga(); };
  P.pausa = v => { if (P.ok) Motor.pausa(v); };
  P.festa = (id, k, n) => { if (!P.ok) return; const v = new T3.Vector3(); if (id === "ilha") { v.set(Ilha.pos.x, 15, Ilha.pos.z + 3); return Vida.festa(v, n, "#ffc21f"); } if (id === "bancada") { v.copy(Vida.bancada.pos); v.y += 6; return Vida.festa(v, n, "#ffc21f"); } const d = Mundo.por[id], p = d.pecas[k]; if (p) { p.s.getWorldPosition(v); v.y += 1.6; } else v.set(d.pos.x, d.pos.y + 6, d.pos.z + 4); Vida.festa(v, n, d.cor); };
  P.capi = (id, k, h) => { if (!P.ok) return; Vida.capi(Mundo.por[id], k); if (h !== undefined) Vida.humor(h); }; P.humor = h => { if (P.ok) Vida.humor(h); }; P.semGente = () => { if (P.ok) Vida.semCapi(); };
  return P;
})();

/* Painel: a folha lateral (computador) ou de baixo (celular) onde a conversa acontece. */
window.Painel = (() => {
  let t; const el = () => $("#painel");
  return {
    /* { topo, corpo, pe, tons, classe } em HTML; troca com uma passagem curta */
    mostra(o, ligar) {
      const p = el(), abre = p.hidden, poe = () => { p.className = "painel " + (o.classe || ""); p.style.cssText = o.tons || ""; p.innerHTML = `<header class="ptopo">${o.topo || ""}</header><div class="pcorpo" tabindex="-1">${o.corpo || ""}</div>${o.pe ? `<footer class="ppe">${o.pe}</footer>` : ""}`; let i = 0; $$(".pcorpo > *, .ppe > *", p).forEach(x => x.style.setProperty("--i", Math.min(9, i++))); p.hidden = false; p.classList.add(abre ? "abre" : "troca"); ligar && ligar(p); if (o.foco !== false) { const h = $("h2", p); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } };
      clearTimeout(t); document.body.classList.add("compainel"); if (abre || CALMO.matches || o.ja) poe(); else { p.classList.add("sai"); t = setTimeout(poe, 110); } return p;
    },
    fecha() { clearTimeout(t); const p = el(); p.hidden = true; p.innerHTML = ""; document.body.classList.remove("compainel"); }
  };
})();
