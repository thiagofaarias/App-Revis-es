/* Capi viva nas telas: troca a imagem parada por ela em 3D, no mesmo lugar e tamanho.
   Um só renderizador pequeno, que muda de lugar conforme a tela. Sem 3D, a imagem fica. */
window.Retrato = (() => {
  if (!window.T3 || !window.Capi3D) return { liga() {} };
  const { T, V } = Vivo, { PI, max, min, random } = Math, SOBRA = [1.62, 1.30], ALT = 1.05;   // o quadro é maior que a imagem, para o braço e o pulo caberem
  let P = null, capi = null, s = null, cam = null, rq = 0, ult = 0, img = null, tam = null, cena = null, rosto = null, rua = null, erro = false, indo = null, mx = null, lento = 0;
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
      capi = Capi3D.cria(M, { esc: 1, extra: ["prancheta"], camadas: Lente.nivel > 2 ? 12 : 8, mat: Vivo.tinta() }); capi.poe(0, 0, 0, .12); s.add(capi.g); const H = ALT * SOBRA[1], d = 5; cam = new T.PerspectiveCamera(2 * Math.atan(H / 2 / d) * 180 / PI, 1, .5, 20); cam.position.set(0, .72, d); cam.lookAt(0, -.045 + H / 2, 0); rosto = { s, cam, sobra: SOBRA, passo };
      P.domElement.addEventListener("click", () => { if (!capi) return; Som.toca("fala"); if (cena !== rosto) return capi.faz("acena", 1.6); capi.fila = null; capi.faz(["acena", "comemora", "palmas", "aponta"][Math.floor(random() * 4)], 2); if (random() < .5) capi.pula(.14); setTimeout(() => img && capi.roteiro(CENAS.ola.slice(2)), 2200); });
      addEventListener("pointermove", e => { mx = [e.clientX, e.clientY, performance.now()]; }, { passive: true }); addEventListener("pointerdown", e => { mx = [e.clientX, e.clientY, performance.now()]; }, { passive: true });
    }).catch(e => { erro = true; console.warn(e); });
  }
  function mede() {
    if (!img || !img.isConnected) return; const w = img.offsetWidth, h = img.offsetHeight; if (!w || !h) return; const S = cena.sobra, W = Math.round(w * S[0]), H = Math.round(h * S[1]), e = P.domElement; e.style.left = img.offsetLeft - (W - w) / 2 + "px"; e.style.top = img.offsetTop - (H - h) + "px"; e.style.width = W + "px"; e.style.height = H + "px";
    P.setPixelRatio(min(devicePixelRatio || 1, 2)); P.setSize(W, H, false); cena.cam.aspect = W / H; cena.cam.updateProjectionMatrix(); tam = [w, h];
  }
  function volta(t) {
    rq = 0; if (!img) return; if (!img.isConnected) return solta(); rq = requestAnimationFrame(volta); if (document.hidden) { ult = t; return; } const real = (t - ult) / 1000, dt = min(.05, max(0, real)); ult = t; if (img.offsetWidth !== tam[0] || img.offsetHeight !== tam[1]) mede();
    if (real > .05) { if (++lento > 90 && !window.FIXA3D) { erro = true; return solta(); } } else lento = max(0, lento - 1);
    cena.passo(dt || .001, t); P.render(cena.s, cena.cam);
  }
  function passo(dt, t) {
    if (mx && t - mx[2] < 4000) { const b = P.domElement.getBoundingClientRect(), esc = ALT * SOBRA[1] / b.height; capi.olha(V((mx[0] - b.left - b.width / 2) * esc, -.045 + (b.bottom - mx[1]) * esc, 1.6)); } else capi.olha(V(0, .85, 5));
    capi.quadro(dt);
  }
  function solta() { cancelAnimationFrame(rq); rq = 0; if (P) P.domElement.remove(); if (img) img.classList.remove("viva"); img = null; }
  /* A cancela do crédito ao vivo: o carro espera a resposta e passa ou volta de ré; a Capi fiscaliza. */
  function fazRua() {
    return rua = rua || Promise.all([Vivo.modelo("m-portao"), Vivo.modelo("m-fauna")]).then(([M, F]) => {
      const s2 = new T.Scene(), t = Vivo.tinta(), r = Vivo.arma(M, t, Vivo.tinta({}, true)), g = new T.Group(), cr = Vivo.arma(F, Vivo.tinta(), Vivo.tinta({}, true), n => /^comprador/.test(n)), carro = new MOVE.Veiculo(cr.nos, "comprador", 1.3), arm = { ang0: 0, rotation: { z: 0 } }, N = r.nos, c2 = new T.PerspectiveCamera(27.6, 1.1, 1, 60), olho = V(0, 1, 6), frente = V(0, 0, 0);
      s2.environment = s.environment; s2.environmentIntensity = .72; s.children.filter(o => o.isLight).forEach(o => { const l = o.clone(); if (o.castShadow) { l.position.set(-4, 7, 5); const c = l.shadow.camera; c.left = c.bottom = -3.6; c.right = c.top = 3.6; c.near = 1; c.far = 20; l.shadow.bias = -.0005; l.shadow.normalBias = .03; } s2.add(l); });
      const relva = Vivo.capim(M, r, t, Lente.nivel); if (relva) s2.add(relva); s2.add(r, g); g.add(cr); g.position.set(-2.15, 0, -2.75); c2.position.set(1.9, 4.5, 11.6); c2.lookAt(0, 1.58, 0);
      const X = { s: s2, cam: c2, carro, arm, sobra: [1.16, 1.34], est: null, k: 0, u: 0, v: 0,
        zera() { X.est = null; X.k = X.u = X.v = 0; carro.ci = undefined; arm.rotation.z = 0; s2.add(capi.g); tam3(1.26); capi.poe(.66, .52, .42, -.05); capi.ges = []; capi.fila = null; capi.humor = "calmo"; capi.faz("prancheta", 0); X.mostra(0); },
        mostra(q) { for (let i = 0; i < 3; i++) for (const p of "bls") N[p + i].visible = i === q; },
        abre(passa) { X.est = passa ? "yes" : "no"; X.u = Math.max(X.u, 1.55); X.v = 0; X.q = passa ? 1 : 2; capi.faz(passa ? "aponta" : "pare", passa ? 1.6 : 2.6, passa ? { dir: [.35, .5, .6] } : {}); },
        passo(dt) {
          X.k += dt; const a = X.u; X.u = X.est ? Math.min(5.7, X.u + dt) : Math.min(1.5, X.u + dt); if (!Vivo.atual) Vivo.geral.uT.value += dt;
          MOVE.cancela(carro, arm, X.est || "yes", X.u, null, dt); carro.b.position.y = .53 - Math.max(0, Math.min(.12, (carro.zz - 4.45) * .5));
          /* a placa gira meia volta e mostra o veredito */
          let giro = Math.sin(X.k * 1.6) * .22; if (X.est) { X.v = Math.min(1, X.v + dt / .55); giro = X.v < 1 ? (1 - (1 - X.v) ** 2) * 2 * PI : 0; if (X.v > .22) X.mostra(X.q); } for (let i = 0; i < 3; i++) { N["s" + i].rotation.y = giro; N["b" + i].rotation.z = arm.rotation.z; const p = 1 + Math.max(0, Math.sin(X.k * 5)) * .25; N["l" + i].scale.setScalar(X.est ? 1.25 : p); }
          if (X.est && a < 3.2 && X.u >= 3.2) { if (X.est === "yes") { capi.faz("comemora", 1.9); capi.pula(.12); } else capi.faz("aponta", 1.5, { lado: "D", dir: [-.4, .1, .9] }); } if (X.est && a < 5.2 && X.u >= 5.2) capi.faz("prancheta", 0);
          if (!X.est && X.k > 2.2 && a >= 1.5) { X.k = -4; capi.faz("anota", 2.6); setTimeout(() => cena === X && !X.est && capi.faz("prancheta", 0), 2700); }
          frente.copy(carro.b.position).add(g.position).setY(1.45); frente.z = Math.max(frente.z, .2) + 1.5; frente.x += .25; capi.olha(X.est || Math.sin(X.k * .7) > .2 ? frente : olho); capi.quadro(dt);
        } }; return X;
    });
  }
  async function ligaRua(el) {
    if (!podeSer()) return; await monta(); if (erro) return; const X = await fazRua().catch(e => { console.warn(e); return null; }); if (!X || !el.isConnected || el.dataset.fim) return;
    solta(); img = el; cena = X; el.parentNode.style.position = "relative"; el.parentNode.insertBefore(P.domElement, el.nextSibling); tam = [0, 0]; X.zera(); mede(); X.passo(.001); el.classList.add("viva"); inicia();
  }
  const tam3 = e => { capi.g.scale.setScalar(e); capi.esc = e; };
  const podeSer = () => !(erro || CALMO.matches || Lente.nivel < 2 || !Vivo.apto()), inicia = () => { ult = performance.now(); lento = 0; rq = requestAnimationFrame(volta); };
  /* chamada sempre que uma imagem da Capi entra na página */
  async function liga(el) {
    if (!podeSer()) return; await monta(); if (erro || !el.isConnected || el === img) return; if (!el.complete) await new Promise(f => { el.onload = el.onerror = f; }); if (!el.isConnected || (img && img.isConnected && cena !== rosto)) return;
    solta(); img = el; cena = rosto; s.add(capi.g); tam3(1); const pose = el.dataset.capi || "ola", pai = el.parentNode; if (getComputedStyle(pai).position === "static") pai.style.position = "relative"; pai.insertBefore(P.domElement, el.nextSibling); tam = [0, 0]; mede(); capi.poe(0, 0, 0, pose === "pensa" ? .3 : .14); capi.ges = []; capi.humor = { ola: "feliz", feliz: "feliz" }[pose] || "calmo"; capi.roteiro(CENAS[pose]); for (let i = 0; i < 12; i++) capi.quadro(.03); el.classList.add("viva"); inicia();
  }
  new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; const g = n.matches(".gate") ? n : n.querySelector(".gate"), e = n.matches("img.capi") ? n : n.querySelector("img.capi"); if (g) ligaRua(g); else if (e) liga(e); } }).observe(document.body, { childList: true, subtree: true });
  return { liga, get atual() { return img && { P, s, cam, capi, CENAS, cena }; }, monta, fazRua,
    /* resposta da pergunta de crédito; devolve falso quando quem está na tela é a imagem */
    abre(passa) { if (!img || !cena || !cena.abre || !img.isConnected) return false; cena.abre(passa); return true; } };
})();
