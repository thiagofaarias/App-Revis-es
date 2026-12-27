/* Capi viva nas telas: troca a imagem parada por ela em 3D, no mesmo lugar e tamanho.
   Um só renderizador pequeno, que muda de lugar conforme a tela. Sem 3D, a imagem fica. */
window.Retrato = (() => {
  if (!window.T3 || !window.Capi3D) return { liga() {} };
  const { T, V } = Vivo, { PI, max, min, random } = Math, SOBRA = [1.62, 1.30], ALT = 1.05;   // o quadro é maior que a imagem, para o braço e o pulo caberem
  let P = null, capi = null, s = null, cam = null, rq = 0, ult = 0, img = null, tam = null, erro = false, indo = null, mx = null, lento = 0;
  /* o que ela faz em cada situação */
  const CENAS = {
    ola: [["segue", "prancheta"], ["faz", "acena", 2.6], ["segue", "prancheta"], ["para", 1.2], ["faz", "fala", 3.4], ["segue", "prancheta"], ["para", 3], ["faz", "anota", 3.6], ["segue", "prancheta"], ["para", 4], ["faz", "aponta", 2, { dir: [.75, .15, .5] }], ["segue", "prancheta"], ["para", 5]],
    feliz: [["pula", .16], ["faz", "comemora", 2.3], ["segue", "prancheta"], ["para", 1.6], ["faz", "palmas", 2.2], ["segue", "prancheta"], ["para", 6], ["faz", "acena", 2], ["segue", "prancheta"], ["para", 5]],
    ops: [["faz", "ops", 2.4], ["segue", "pensa"], ["para", 4], ["faz", "fala", 3, { uma: 1 }], ["segue", "prancheta"], ["para", 3], ["faz", "anota", 3], ["segue", "pensa"], ["para", 5]],
    pensa: [["segue", "pensa"], ["para", 4.5], ["faz", "anota", 3.2], ["segue", "pensa"], ["para", 5], ["faz", "fala", 3, { uma: 1 }]]
  };
  function monta() {
    if (indo) return indo;
    return indo = Vivo.modelo("m-capi").then(M => {
      P = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" }); P.toneMapping = T.NeutralToneMapping; P.shadowMap.enabled = true; P.shadowMap.type = T.PCFSoftShadowMap; P.setClearColor(0, 0); P.domElement.className = "retrato"; P.domElement.setAttribute("aria-hidden", "true");
      P.domElement.addEventListener("webglcontextlost", e => { e.preventDefault(); erro = true; solta(); });
      s = new T.Scene(); s.environment = Vivo.fazEnv(P); s.environmentIntensity = .75; const h = new T.HemisphereLight("#e8f6ff", "#c9a27c", 1.15), k = new T.DirectionalLight("#fff3df", 2.9), r = new T.DirectionalLight("#8fe3ff", 1.7); k.position.set(-1.6, 2.6, 2.4); r.position.set(2.2, 1.6, -2.2); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.bias = -.0006; k.shadow.normalBias = .012; k.shadow.radius = 3; const c = k.shadow.camera; c.left = c.bottom = -1; c.right = c.top = 1; c.near = .5; c.far = 8; k.target.position.set(0, .5, 0); s.add(h, k, k.target, r);
      capi = Capi3D.cria(M, { esc: 1, extra: ["prancheta"], camadas: Lente.nivel > 2 ? 12 : 8, mat: Vivo.tinta() }); capi.poe(0, 0, 0, .12); s.add(capi.g); const H = ALT * SOBRA[1], d = 5; cam = new T.PerspectiveCamera(2 * Math.atan(H / 2 / d) * 180 / PI, 1, .5, 20); cam.position.set(0, .72, d); cam.lookAt(0, -.045 + H / 2, 0);
      P.domElement.addEventListener("click", () => { if (!capi) return; Som.toca("fala"); capi.fila = null; capi.faz(["acena", "comemora", "palmas", "aponta"][Math.floor(random() * 4)], 2); if (random() < .5) capi.pula(.14); setTimeout(() => img && capi.roteiro(CENAS.ola.slice(2)), 2200); });
      addEventListener("pointermove", e => { mx = [e.clientX, e.clientY, performance.now()]; }, { passive: true }); addEventListener("pointerdown", e => { mx = [e.clientX, e.clientY, performance.now()]; }, { passive: true });
    }).catch(e => { erro = true; console.warn(e); });
  }
  function mede() {
    if (!img || !img.isConnected) return; const w = img.offsetWidth, h = img.offsetHeight; if (!w || !h) return; const W = Math.round(w * SOBRA[0]), H = Math.round(h * SOBRA[1]), e = P.domElement; e.style.left = img.offsetLeft - (W - w) / 2 + "px"; e.style.top = img.offsetTop - (H - h) + "px"; e.style.width = W + "px"; e.style.height = H + "px";
    P.setPixelRatio(min(devicePixelRatio || 1, 2)); P.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); tam = [w, h];
  }
  function volta(t) {
    rq = 0; if (!img) return; if (!img.isConnected) return solta(); rq = requestAnimationFrame(volta); if (document.hidden) { ult = t; return; } const real = (t - ult) / 1000, dt = min(.05, max(0, real)); ult = t; if (img.offsetWidth !== tam[0] || img.offsetHeight !== tam[1]) mede();
    if (real > .05) { if (++lento > 90 && !window.FIXA3D) { erro = true; return solta(); } } else lento = max(0, lento - 1);
    if (mx && t - mx[2] < 4000) { const b = P.domElement.getBoundingClientRect(), esc = ALT * SOBRA[1] / b.height; capi.olha(V((mx[0] - b.left - b.width / 2) * esc, -.045 + (b.bottom - mx[1]) * esc, 1.6)); } else capi.olha(V(0, .85, 5));
    capi.quadro(dt || .001); P.render(s, cam);
  }
  function solta() { cancelAnimationFrame(rq); rq = 0; if (P) P.domElement.remove(); if (img) img.classList.remove("viva"); img = null; }
  /* chamada sempre que uma imagem da Capi entra na página */
  async function liga(el) {
    if (erro || CALMO.matches || Lente.nivel < 2 || !Vivo.apto()) return; await monta(); if (erro || !el.isConnected || el === img) return; if (!el.complete) await new Promise(f => { el.onload = el.onerror = f; }); if (!el.isConnected) return;
    solta(); img = el; const pose = el.dataset.capi || "ola", pai = el.parentNode; if (getComputedStyle(pai).position === "static") pai.style.position = "relative"; pai.insertBefore(P.domElement, el.nextSibling); tam = [0, 0]; mede(); capi.poe(0, 0, 0, pose === "pensa" ? .3 : .14); capi.ges = []; capi.humor = { ola: "feliz", feliz: "feliz" }[pose] || "calmo"; capi.roteiro(CENAS[pose]); for (let i = 0; i < 12; i++) capi.quadro(.03); el.classList.add("viva"); ult = performance.now(); lento = 0; rq = requestAnimationFrame(volta);
  }
  new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; const e = n.matches("img.capi") ? n : n.querySelector("img.capi"); if (e) liga(e); } }).observe(document.body, { childList: true, subtree: true });
  return { liga, get atual() { return img && { P, s, cam, capi, CENAS }; }, monta };
})();
