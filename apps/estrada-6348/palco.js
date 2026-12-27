/* O palco: liga o mundo 3D à tela. Cuida do enquadramento (o assunto fica sempre na área livre), dos rótulos e dos gestos. */
window.Palco = (() => {
  const P = { ok: false, modo: "estrada" }, LADO = matchMedia("(min-width: 860px), (orientation: landscape) and (max-height: 520px)"); P.lado = LADO; const DEITADO = matchMedia("(orientation: landscape) and (max-height: 520px)");
  let ultima = null, rots = [], camada;
  const area = () => {
    const W = innerWidth, H = innerHeight, barra = $("#barra"), topo = $("#topo"), p = $("#painel"); let l = 0, t = topo.offsetParent !== null || getComputedStyle(topo).display !== "none" ? topo.offsetHeight : 0, r = W, b = H;
    if (barra && getComputedStyle(barra).position === "fixed" && getComputedStyle(barra).bottom === "0px" && getComputedStyle(barra).display !== "none") b -= barra.offsetHeight;
    if (!p.hidden) { if (LADO.matches) r -= p.offsetWidth + 28; else b = H - p.offsetHeight; } else { const c = $("#passo"); if (c && !c.hidden) { if (DEITADO.matches) r -= c.offsetWidth + 20; else b -= c.offsetHeight + (LADO.matches ? 8 : 4); } }
    return { x: (l + r) / 2, y: (t + b) / 2, w: r - l, h: Math.max(140, b - t), W, H };
  };
  const cabe = (larg, alt, a, min, max) => Math.max(min, Math.min(max, Math.max(larg / a.w, alt / a.h) * a.H / .5735));   // .5735 = 2·tan(fov/2)
  const desloca = a => ({ desX: (a.x - a.W / 2) / a.W, desY: (a.y - a.H / 2) / a.H });
  /* mira("cena", id, k) | mira("parada", id) | mira("estrada") | mira("perto", id) | mira("bancada") */
  P.mira = (tipo, ...x) => { ultima = [tipo, ...x]; if (P.ok) aponta(false); };
  function aponta(ja) {
    if (!ultima) return; const [tipo, id, k] = ultima, a = area(), o = desloca(a); P.fundo = a.y + a.h / 2; P.modo = tipo; Estrada.foco = null; Vida.vendo = tipo === "bancada"; Camera.limite = null;
    if (tipo === "cena") { Estrada.foco = [Estrada.por[id], k]; Camera.limiteD = [6, 34]; Camera.minM = .06; Camera.vai({ ...Estrada.vista.cena(id, k), ...o, dist: cabe(6, 4.9, a, 10.2, 27) }, ja); }
    if (tipo === "parada") { Camera.limiteD = [22, 110]; Camera.minM = .16; Camera.vai({ ...Estrada.vista.doca(id), ...o, dist: cabe(25, 17, a, 36, 96) }, ja); }
    if (tipo === "carga") { const d = Estrada.por[id]; Camera.limiteD = [22, 110]; Camera.vai({ x: d.pos.x, y: d.pos.y + 4.6, z: d.pos.z + 2, guina: -.22, mergulho: .24, ...o, dist: cabe(22, 16, a, 34, 92), tempo: .95 }, ja); }
    if (tipo === "bancada") { Camera.limiteD = [16, 60]; Camera.minM = .1; const n = Vida.bancada.cols ? Vida.bancada.cols.length : 3; Camera.vai({ x: 0, y: 4.2, z: 79, guina: .16, mergulho: .22, ...o, dist: cabe(Math.max(9, n * 3.4 + 2), 13.6, a, 21, 60), tempo: .8 }, ja); }
    if (tipo === "estrada") { Camera.limite = [84, 60]; Camera.limiteD = [40, 230]; Camera.minM = .3; const larga = a.w / a.h > 1.15 && !DEITADO.matches; Camera.vai(larga ? { ...Estrada.vista.geral(), ...o, y: 8, dist: cabe(158, 88, a, 128, 225) } : { ...Estrada.vista.doca(id || "cf", { mergulho: .62, guina: .06 }), ...o, dist: DEITADO.matches ? cabe(50, 38, a, 62, 150) : cabe(50, 52, a, 70, 150) }, ja); if (larga) { Camera.limite = [60, 46]; } }
  }
  P.refaz = () => P.ok && aponta(false);

  /* ---- rótulos em HTML presos a pontos do mundo ---- */
  P.rotulos = l => { rots.forEach(r => r.el.remove()); rots = l; l.forEach(r => camada.append(r.el)); };
  const _o = {};
  /* nome de cada coluna da bancada, com a largura presa ao espaço que a coluna ocupa na tela */
  P.nomes = B => B.cols.map(c => { const el = document.createElement("div"), a = {}, b = {}, w = new T3.Vector3(); let m0 = 0; el.className = "brot nome"; el.textContent = c.nome; return { el, v: new T3.Vector3(c.x, B.pos.y + .05, B.pos.z + 2.2), anc: "0%", f: r => { Motor.projeta(w.copy(r.v).setX(c.x - B.passo / 2), a); Motor.projeta(w.setX(c.x + B.passo / 2), b); const m = Math.round(Math.hypot(b.x - a.x, b.y - a.y)) - 4; if (Math.abs(m - m0) > 2) { m0 = m; el.style.maxWidth = Math.max(52, Math.min(170, m)) + "px"; } } }; });
  function andaRot() {
    if (!rots.length) return; for (const r of rots) { if (r.f) r.f(r); Motor.projeta(r.v, _o); const some = _o.z > 1 || _o.x < -90 || _o.x > Motor.w + 90 || _o.y < (P.modo === "estrada" ? 56 : -40) || _o.y > (P.modo === "estrada" ? P.fundo - 46 : Motor.h + 40); if (some !== r.some) { r.el.style.visibility = some ? "hidden" : ""; r.some = some; } if (!some) r.el.style.transform = `translate3d(${_o.x.toFixed(1)}px,${_o.y.toFixed(1)}px,0) translate(-50%,${r.anc || "-50%"})`; }
  }

  /* ---- gestos ---- */
  function gestos(c) {
    const dedos = new Map(); let andou = 0, ini = 0, dp = 0;
    const solta = e => {
      if (!dedos.has(e.pointerId)) return; dedos.delete(e.pointerId); dp = 0; if (e.type === "pointercancel" || dedos.size || andou > 9 || performance.now() - ini > 420) return;
      let alvo = null, d0 = 1e9; const v = P._v || (P._v = new T3.Vector3());
      if (P.modo === "estrada") Estrada.docas.forEach(d => { Motor.projeta(v.set(d.pos.x, d.pos.y + 2, d.pos.z), _o); const q = Math.hypot(_o.x - e.clientX, (_o.y - e.clientY) * 1.3); if (q < d0) { d0 = q; alvo = [d.id]; } });
      else if (P.modo === "parada" || P.modo === "cena") { const d = Estrada.por[ultima[1]]; d.pecas.forEach((p, k) => { p.s.getWorldPosition(v); v.y += 1; Motor.projeta(v, _o); const q = Math.hypot(_o.x - e.clientX, _o.y - e.clientY); if (q < d0) { d0 = q; alvo = [d.id, k]; } }); }
      if (alvo && d0 < (P.modo === "estrada" ? Math.max(70, Motor.w * .07) : P.modo === "cena" ? 110 : 60) && P.aoTocar) P.aoTocar(...alvo);
    };
    c.addEventListener("pointerdown", e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 1) { andou = 0; ini = performance.now(); } else andou = 99; try { c.setPointerCapture(e.pointerId); } catch (x) { /* dedo já saiu */ } });
    c.addEventListener("pointermove", e => {
      const a = dedos.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; a[0] = e.clientX; a[1] = e.clientY; andou += Math.abs(dx) + Math.abs(dy);
      if (dedos.size === 2) { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (dp) Camera.aproxima(dp / Math.max(1, d)); dp = d; return; }
      if (andou < 6) return; if (P.modo === "estrada") Camera.arrasta(dx, dy); else Camera.gira(-dx * .006, dy * .004);
    });
    ["pointerup", "pointercancel"].forEach(t => c.addEventListener(t, solta)); c.addEventListener("wheel", e => { e.preventDefault(); Camera.aproxima(Math.exp(Math.sign(e.deltaY) * Math.min(60, Math.abs(e.deltaY)) * .0022)); }, { passive: false });
  }

  P.tema = () => { const t = Estado.s.cfg.tema, escuro = t === "escuro" || t !== "claro" && (document.documentElement.dataset.theme ? document.documentElement.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches); document.documentElement.dataset.tema = escuro ? "escuro" : "claro"; if (P.ok && Motor.horaAtual !== (escuro ? "noite" : "dia")) Motor.hora(escuro ? "noite" : "dia"); return escuro; };

  P.monta = async avanca => {
    camada = $("#rotulos"); const escuro = P.tema();
    try {
      await Promise.race([Promise.all([document.fonts.load("800 40px 'Barlow Semi Condensed'"), document.fonts.load("500 16px Lexend")]), new Promise(r => setTimeout(r, 2500))]);
      Motor.inicia($("#mundo"), { hora: escuro ? "noite" : "dia", qualidade: Estado.s.cfg.qual });
      await Estrada.monta(DOCAS, async k => { avanca(k); await new Promise(r => setTimeout(r)); });
      Motor.passos.unshift((dt, t) => Camera.passo(dt, t)); Motor.passos.push(andaRot); gestos($("#mundo")); P.ok = true;
    } catch (e) { console.warn("Sem 3D neste aparelho:", e && e.message); document.body.classList.add("sem3d"); return false; }
    P.pinta(true); let r; const ro = new ResizeObserver(() => { clearTimeout(r); r = setTimeout(P.refaz, 60); }); ro.observe($("#painel")); addEventListener("resize", () => { clearTimeout(r); r = setTimeout(P.refaz, 80); }); return true;
  };
  P.pinta = ja => { if (!P.ok) return; DOCAS.forEach(d => Estrada.pinta(d.id, Estado.feitas(d.id), d.cenas.length, Estado.dominio(d.id))); if (ja) Estrada.jaPinta(); };
  P.abre = async () => { if (!P.ok) return; aponta(true); const c = Camera.m; if (!Motor.calmo) { c.dist.x = c.dist.alvo + 90; c.mergulho.x = c.mergulho.alvo + .22; c.guina.x = c.guina.alvo - .55; c.Y.x = c.Y.alvo + 14; } Motor.liga(); };
  P.pausa = v => { if (P.ok) Motor.pausa(v); };
  P.festa = (id, k, n) => { if (!P.ok) return; const d = Estrada.por[id], p = d.pecas[k], v = new T3.Vector3(); if (p) { p.s.getWorldPosition(v); v.y += 1.6; } else v.set(d.pos.x, d.pos.y + 6, d.pos.z + 4); Vida.festa(v, n, d.cor); };
  P.capi = (id, k, h) => { if (!P.ok) return; Vida.capi(Estrada.por[id], k); if (h !== undefined) Vida.humor(h); }; P.humor = h => { if (P.ok) Vida.humor(h); }; P.semGente = () => { if (P.ok) { Vida.semCapi(); Vida.semCarga(); } };
  P.escurece = v => { if (P.ok) Motor.escuro = v; };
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
