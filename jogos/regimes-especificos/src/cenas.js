/* Cenas ao vivo: a ilha de perto, o arquipélago inteiro, o mergulho na camada funda e a mesa do laboratório. */
(() => {
  const { T, V, lim, mix, suave, modelo, arma, tinta, mar, praia, ambiente, orbita, entra, acerta, naTela, cabe, geral } = Vivo, PI = Math.PI;
  const ANG0 = { no: 0, yes: 68, cond: 30, ree: 30 }, hora = () => Estado.s.cfg.hora || "dia";
  const visivel = () => Vivo.apto(), SEGUE = { transp: { aereo: "aviao", pega: "barca" } }, FOCO = { saude: { fun: "carroF" }, transp: { onibus: "onibus", trem: "trem" } };

  /* pedacinhos de papel (ou bolhas) que voam e caem */
  function confete(s, n = 110, bolha = false) {
    const g = bolha ? new T.SphereGeometry(.09, 10, 8) : new T.BoxGeometry(.13, .02, .09), m = bolha ? new T.MeshStandardMaterial({ color: "#eaffff", roughness: .1, transparent: true, opacity: .55 }) : new T.MeshLambertMaterial({ color: "#fff" });
    const im = new T.InstancedMesh(g, m, n), o = new T.Object3D(), P = Array.from({ length: n }, () => ({ v: 0 })); let k = 0; im.frustumCulled = false; im.castShadow = false;
    for (let i = 0; i < n; i++) { o.scale.setScalar(0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, new T.Color("#fff")); } s.add(im);
    const c = new T.Color();
    return { solta(p, cores, q = 26, f = 1) { if (CALMO.matches) return; for (let i = 0; i < q; i++) { const a = Math.random() * PI * 2, r = Math.random(); Object.assign(P[k], { v: 1, x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * r * 2.6 * f, vy: (2.4 + Math.random() * 3) * f, vz: Math.sin(a) * r * 2.6 * f, e: .7 + Math.random() * .8, g: Math.random() * 6 }); im.setColorAt(k, c.set(cores[i % cores.length])); k = (k + 1) % n; } im.instanceColor.needsUpdate = true; },
      quadro(dt) { let viu = false; for (let i = 0; i < n; i++) { const p = P[i]; if (p.v <= 0) continue; viu = true; p.v -= dt * (bolha ? .45 : .6); if (bolha) { p.x += p.vx * dt * .3; p.z += p.vz * dt * .3; p.y += p.vy * dt * .7; } else { p.vy -= 7 * dt; p.vx *= .985; p.vz *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .5 && p.v < .9) { p.y = .5; } } o.position.set(p.x, p.y, p.z); o.rotation.set(p.g + p.v * 7, p.g, p.v * 5); o.scale.setScalar(Math.max(0, Math.min(1, p.v * 3)) * p.e); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } if (viu) im.instanceMatrix.needsUpdate = true; } };
  }
  const guarda = r => { for (const k in r.nos) { const v = r.nos[k]; v.p0 = v.base.position.clone(); v.q0 = v.base.quaternion.clone(); v.y0 = new T.Euler().setFromQuaternion(v.q0, "YXZ").y; } return r; };
  const botoesHora = `<button class="b3" data-hora aria-label="Mudar a hora do dia">${'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.6"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'}</button>`;
  const viraHora = A => { const h = { dia: "tarde", tarde: "noite", noite: "dia" }[hora()]; Estado.s.cfg.hora = h; Estado.grava("ajuste"); Som.toca("toque"); return h; };

  /* ---------- grama de verdade: tufos instanciados onde o modelo diz que o chão é verde e está livre ---------- */
  function capim(H, raiz, mat, nivel) {
    const c = H.chao; if (!c || nivel < 2) return null; let r = 0, g = 0, b = 0, q = 0;
    raiz.nos.chao.children.forEach(m => { const G = m.geometry; if (!G) return; const p = G.attributes.position, n = G.attributes.normal, k = G.attributes.cor; for (let i = 0; i < p.count; i += 2) if (p.getY(i) > .47 && p.getY(i) < .53 && n.getY(i) > .95) { const x = k.getX(i), y = k.getY(i), z = k.getZ(i); if (y > x * 1.12 && y > z * 1.4 && Math.hypot(p.getX(i), p.getZ(i)) > 1.5) { r += x; g += y; b += z; q++; } } }); if (!q) return null; r /= q; g /= q; b /= q;
    const pos = [], nor = [], cor = [], mt = [], idx = [], L = nivel > 2 ? 6 : 4; for (let l = 0; l < L; l++) { const a = l * 2.4, d = .012 + l * .005, h = .055 + (l * 7 % 5) * .010, w = .0085, x = Math.cos(a) * d, z = Math.sin(a) * d, tx = Math.cos(a + 1.57), tz = Math.sin(a + 1.57), lx = Math.cos(a) * h * .45, lz = Math.sin(a) * h * .45, o = pos.length / 3; for (const [u, e] of [[0, 1], [0, -1], [.55, .8], [.55, -.8], [1, 0]]) { pos.push(x + tx * w * e + lx * u * u, h * u - .004, z + tz * w * e + lz * u * u); nor.push(lx * .8, 1, lz * .8); const k = .74 + .34 * u; cor.push(Math.min(1, r * k * (.94 + .12 * u)), Math.min(1, g * k), Math.min(1, b * k * .95), .72 + .28 * Math.min(1, u * 1.6)); mt.push(.9, 0, 0, u * u * .22); } idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4, o + 2, o + 1, o, o + 2, o + 3, o + 1, o + 4, o + 3, o + 2); }
    const G = new T.BufferGeometry(), A = T.BufferAttribute; G.setAttribute("position", new A(new Float32Array(pos), 3)); G.setAttribute("normal", new A(new Float32Array(nor), 3)); G.setAttribute("cor", new A(new Uint8Array(cor.map(x => x * 255)), 4, true)); G.setAttribute("mt", new A(new Uint8Array(mt.map(x => x * 255)), 4, true)); G.setIndex(idx);
    const N = c.n, pts = [], por = nivel > 2 ? 7 : 3; let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (c.verde[j * N + i] === 255) for (let k = 0; k < por; k++) pts.push([(i - (N - 1) / 2 + rnd() - .5) * c.p, (j - (N - 1) / 2 + rnd() - .5) * c.p]);
    const im = new T.InstancedMesh(G, mat, pts.length), o = new T.Object3D(); pts.forEach(([x, z], i) => { o.position.set(x, .5, z); o.rotation.y = rnd() * 6.28; const e = .55 + rnd() * .75; o.scale.set(e, e * (.75 + rnd() * .6), e); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.receiveShadow = true; im.castShadow = false; im.frustumCulled = false; im.raycast = () => {}; return im;
  }
  Vivo.capim = capim;
  /* borboletas: vagueiam em volta das flores e somem à noite */
  function borboletas(s, n, cores) {
    const w = [0, 0, .022, .055, .062, .082, .098, .062, .102, .022, .062, -.004, .078, -.032, .060, -.066, .026, -.060], g = new T.BufferGeometry(), ps = [], ix = []; for (let i = 0; i < w.length; i += 2) ps.push(w[i], 0, -w[i + 1]); for (let i = 1; i < w.length / 2 - 1; i++) ix.push(0, i, i + 1); g.setAttribute("position", new T.BufferAttribute(new Float32Array(ps), 3)); g.setIndex(ix); g.computeVertexNormals(); const L = [];
    for (let i = 0; i < n; i++) { const m = new T.MeshLambertMaterial({ color: cores[i % cores.length], side: T.DoubleSide, emissive: cores[i % cores.length], emissiveIntensity: .25 }), b = new T.Group(), a = new T.Mesh(g, m), c = new T.Mesh(g, m), eixo = new T.Group(); c.scale.x = -1; eixo.add(a, c); b.add(eixo); b.a = a; b.c = c; b.f = i * 2.3; s.add(b); L.push(b); }
    return t => { const dia = geral.uNoite.value < .8; L.forEach(b => { b.visible = dia; const u = t * .22 + b.f, x = Math.sin(u) * 2.4 + Math.sin(u * 2.7 + b.f) * .7, z = 2.2 + Math.cos(u * .8 + b.f) * 1.1 + Math.sin(u * 3.1) * .3, y = .95 + Math.sin(u * 5) * .16 + Math.sin(u * 1.7) * .22; b.rotation.y = Math.atan2(x - b.position.x, z - b.position.z); b.position.set(x, y, z); const k = Math.abs(Math.sin(t * 9 + b.f)) * 1.25 - .15; b.a.rotation.z = k; b.c.rotation.z = -k; }); };
  }

  /* ================= a ilha de perto ================= */
  function ilha(cont, id, op = {}) {
    if (!visivel()) return null;
    cont.innerHTML = `<div class="cena viva"><img class="espera" src="${IMG("i-" + id + (op.pronta ? "" : "-m"))}" alt=""><div class="pontos"></div><div class="balao" hidden></div><div class="b3s"><button class="b3" data-centra aria-label="Voltar à vista inicial"><svg viewBox="0 0 24 24"><path d="M12 4a8 8 0 1 1-7.4 5M4 3.5V9h5.5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${botoesHora}</div><p class="gira">Arraste para girar. Toque nos objetos e nas pessoas.</p></div>`;
    const cena = $(".cena", cont), pts = $(".pontos", cena), r = D.por[id], cor = r.cor, est = r.dna ? r.dna.cred[0] : "no";
    const cam = new T.PerspectiveCamera(26, 1, 1, 400), A = ambiente(9.5), K = orbita(cam, { az: .35, el: .6, d: 30, al: V(0, .7, 0), balanco: .13, dmin: 11, dmax: 48 });
    const mat = tinta(), vid = tinta(mat.u, true), U = mat.u, toques = {}, conf = confete(A.s); U.uBrilho.value.set("#ffd43b"); U.uTudo.value = op.pronta ? 1e3 : -5;
    let M = null, raiz = null, carro = null, moeda = null, l = [], fila = [], np = 0, onda = -1, fimOnda = null, passa = null, C = null, D0 = 30, T0 = 0, aberta = !!op.pronta, vida = null, transito = null, voa = null, relva = null, quem = null, qt = 0; const matDe = {}, bal = $(".balao", cena), cab = V(0, 0, 0);
    A.hora(hora()); A.s.add(mar(A.U));
    const vista = () => { D0 = cabe(cam, 6.7, 4.9) * 1.02; K.dmax = D0 * 1.5; K.dmin = D0 * .34; }, inicio = ja => { vista(); K.vai({ az: .35, el: .6, d: D0, al: V(0, .7, 0) }, ja); };
    const Pt = (n, parado) => { if (!M || !M.pistas[n]) return null; const no = !parado && raiz && SEGUE[id] && raiz.nos[SEGUE[id][n]]; if (no) { const p = V(0, 0, 0).setFromMatrixPosition(no.matrixWorld); return n === "aereo" ? p : p.add(V(0, .7, 0)); } return V(...M.pistas[n]); };
    const api = {
      vivo: true, cont, cena, pos: n => PISTAS[id][n] ? n : undefined,
      zoom(n, z = 1.75) {
        const p = typeof n === "string" ? Pt(n) : null; api.foco = typeof n === "string" ? n : null; if (!M) { fila.push(() => api.zoom(n, z)); return; }
        vista(); if (!p) { cont.classList.remove("perto"); passa = null; inicio(); return; }
        cont.classList.add("perto"); K.vai({ al: V(p.x * .82, Math.max(.9, p.y * .8), p.z * .82), d: D0 / (z * 1.12), az: .2 + lim(-p.x * .05, -.2, .25), el: .46 }); Som.toca("zoom");
        passa = n === "cred" && est ? { s: 0 } : null;
      },
      pinta(n, rapido) {
        if (!M) { fila.push(() => api.pinta(n, rapido)); return; } const p = Pt(n, true); if (!p || np >= 8) return; if (U.uP.value.some(q => q.w > 0 && q.x === p.x && q.y === p.y && q.z === p.z)) return;
        const q = U.uP.value[np++]; q.set(p.x, p.y, p.z, rapido ? 2.3 : .02); if (rapido) return; q.sobe = 0; Som.toca("pinta"); conf.solta(p, [cor, "#ffd43b", "#ffffff"], 30);
      },
      tudo(fim) { if (!M) { fila.push(() => api.tudo(fim)); return; } if (aberta) { fim && fim(); return; } onda = CALMO.matches ? 1 : 0; fimOnda = fim; },
      pontos(lista, aoTocar) { l = lista; pts.innerHTML = lista.map((x, i) => `<button class="ponto ${x.classe || ""}" data-i="${i}" aria-label="${esc(x.rotulo)}"><span>${x.txt ?? i + 1}</span></button>`).join(""); pts.onclick = e => { const b = e.target.closest(".ponto"); if (b) aoTocar(+b.dataset.i); }; poe(); },
      festa() { conf.solta(V(0, 3, 0), [cor, "#ffd43b", "#ffffff", "#e5383b", "#2fb344"], 100, 1.7); }, toca, get pronto() { return !!M; }
    };
    /* balão de fala preso à cabeça de quem foi tocado */
    const diz = a => { const q = a.q, r0 = D.por[id]; quem = a; qt = 6.2; const f = q.capi ? (r0.dna ? r0.dna.cred[1] : r0.lema) : q.f, b = q.capi ? (r0.dna ? r0.dna.cred[2] : "") : q.b; bal.innerHTML = `<b>${esc(q.n)}</b><small>${esc(q.p)}</small><p>${esc(f)}</p>${b ? `<cite>${esc(b)}</cite>` : ""}`; bal.hidden = false; bal.classList.remove("on"); void bal.offsetWidth; bal.classList.add("on"); vida.fala(a); Som.toca("fala"); };
    const poeBalao = dt => { if (!quem) return; qt -= dt; if (qt <= 0) { quem = null; bal.hidden = true; return; } quem.onde("cabeca", cab); cab.y += .30 * quem.esc; const o = naTela(cab, cam, C.w, C.h), w = bal.offsetWidth / 2 + 8, h = bal.offsetHeight, x = lim(o.x, w, C.w - w), y = Math.max(h + 66, o.y - 10); bal.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; bal.style.setProperty("--p", lim(o.x - x, -w + 26, w - 26).toFixed(0) + "px"); };
    const poe = () => { if (!M || !C) return; const b = pts.children; for (let i = 0; i < b.length; i++) { const p = Pt(typeof l[i].p === "string" ? l[i].p : null) || V(0, 1, 0); if (!api.foco) p.y += l[i].p === "aliq" ? 1.05 : .5; const o = naTela(p, cam, C.w, C.h); b[i].style.transform = `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px)`; b[i].hidden = o.atras; } };
    function toca(n, mudo) { n = n.replace(/_(c|r\d+)$/, ""); if (/^(ator|capi)/.test(n) || !raiz) return; const v = raiz.nos[n]; toques[n] = performance.now(); if (transito) transito.pressa(n); if (mudo) return; Som.toca({ caminhao: "buzina", carro: "buzina", carro0: "buzina", carro1: "buzina", onibus: "buzina", trem: "buzina", barca: "buzina", trator: "buzina", moto: "buzina", ambul: "buzina", carroF: "buzina", carrob: "buzina", carrop: "buzina", carro2: "buzina", porco: "moeda", gorjeta: "moeda", roleta: "tique", cao: "toque" }[n] || (/^m\d/.test(n) ? "moeda" : "pulo")); if (!v && !/^(pes|roda|bola|atleta)/.test(n)) return; if (n === "braco" && !passa) passa = { s: 0, uma: true }; op.aoAchar && op.aoAchar(n); }
    C = entra(cena, {
      s: A.s, cam, K, lente: { ao: .42, dof: .3, foco: 30, faixa: 8 }, aoMudar() { vista(); if (!api.foco) K.d = D0; else K.d = Math.min(K.d, D0); }, mexer: () => K.liga(cena, { toque(e) { const h = raiz && acerta(e, cena, cam, vida ? [raiz, ...vida.atores.map(a => a.g)] : [raiz]); if (h) { const a = h.object.ator; if (a && a.q && !a.q.ach) return diz(a); if (a && !a.jogador) { vida.fala(a); } let n = h.object.no; if (/^cab/.test(n)) n = "roda"; if (n !== "chao") toca(n); else if (h.point.y < .1) Som.toca("bolha"); } }, mexeu: () => cena.classList.add("girou") }),
      perdeu() { op.falhou && op.falhou(); },
      quadro(t, dt) {
        if (raiz && api.foco && SEGUE[id] && SEGUE[id][api.foco]) { const p = Pt(api.foco); K.al.copy(p).multiplyScalar(.92); }
        K.quadro(t, dt);
        if (raiz) {
          const ag = performance.now(), q = n => toques[n] ? (ag - toques[n]) / 1000 : 1e9, mv = CALMO.matches ? 0 : t; T0 = mv;
          const an = CALMO.matches ? 0 : dt; MOVE.M[id](raiz.nos, mv, q); if (transito) transito.quadro(an, api.foco && FOCO[id] ? FOCO[id][api.foco] : null, vida && vida.pedestre(transito.z || .75)); if (vida) vida.quadro(an); if (voa) voa(mv); poeBalao(dt);
          for (const n in toques) { const s = q(n); if (s < 1.4 && raiz.nos[n] && !(transito && transito.de(n)) && !/^(roda|roleta|dado|m\d|braco|bola$|um|litros|espelho|porta)/.test(n)) MOVE.pulo(raiz.nos[n], s); }
          if (passa) { passa.s += dt; const x = MOVE.cancela(carro, raiz.nos.braco, est, CALMO.matches ? 2.6 : passa.s, moeda, an); if (vida) vida.cancela(x, est); if (passa.uma && passa.s > 5.6) passa = null; }
          else if (raiz.nos.braco) { if (vida) vida.cancela(null); carro.b.visible = moeda.visible = false; raiz.nos.braco.rotation.z = mix(raiz.nos.braco.rotation.z, 0, Math.min(1, dt * 4)); }
          for (const p of U.uP.value) if (p.sobe !== undefined) { p.sobe = Math.min(1, p.sobe + dt / .85); p.w = CALMO.matches ? 2.3 : 2.3 * (1 - (1 - p.sobe) ** 3); if (p.sobe >= 1) delete p.sobe; }
          U.uFaixa.value = onda >= 0 ? .9 : U.uP.value.some(p => p.sobe !== undefined) ? .8 : Math.max(0, U.uFaixa.value - dt * 2);
          if (onda >= 0) { onda = Math.min(1, onda + dt / 1.5); U.uTudo.value = -1 + 9 * suave(onda); if (onda >= 1) { onda = -1; aberta = true; U.uTudo.value = 1e3; const f = fimOnda; fimOnda = null; f && f(); } }
          conf.quadro(dt); poe(); const lz = C.lente, k = Math.min(1, dt * 3); lz.foco = cam.position.distanceTo(K.al.clone().setY(.8)); lz.dof = mix(lz.dof, api.foco ? .85 : .30, k); lz.faixa = mix(lz.faixa, api.foco ? 3.2 : 7.5, k);
        }
      }
    });
    cena.addEventListener("click", e => { if (e.target.closest("[data-centra]")) { Som.toca("toque"); api.foco ? api.zoom(api.foco) : inicio(); } if (e.target.closest("[data-hora]")) A.hora(viraHora()); });
    inicio(true);
    Promise.all([modelo("m-" + id), modelo("m-fauna")]).then(([m, f]) => {
      if (!cena.isConnected) return; M = m; raiz = guarda(arma(m, mat, vid)); A.s.add(raiz, praia(m.contorno, A.U)); if (raiz.nos.braco) raiz.nos.braco.ang0 = ANG0[est];
      /* o que anda leva a própria tinta: a cor dele depende de onde mora, não de onde passa */
      const mats = n => { if (matDe[n]) return matDe[n]; const v = raiz.nos[n], p = v.base.position, u = { ...U, uAnc: { value: new T.Vector4(p.x, 0, p.z, 1) } }, a = tinta(u), b = tinta(u, true); v.traverse(o => { if (o.isMesh) o.material = o.material === vid ? b : a; }); const px = { set clippingPlanes(x) { a.clippingPlanes = b.clippingPlanes = x; }, get clippingPlanes() { return a.clippingPlanes; }, set clipShadows(x) { a.clipShadows = b.clipShadows = x; } }; return matDe[n] = px; };
      transito = MOVE.transito(id, raiz.nos, m, mats); if (transito) { transito.prepara(); const tr = transito.vs.find(v => v.tr); transito.z = tr ? tr.tr.meioZ : id === "comb" ? .56 : -.15; }
      (m.rotas && m.rotas.luz || []).slice(0, Vivo.LUZES).forEach(([x, z], i) => U.uLuz.value[i].set(x, 1.95, z)); relva = capim(m, raiz, mat, Lente.nivel); if (relva) A.s.add(relva); voa = borboletas(A.s, Lente.nivel > 1 ? 4 : 2, [cor, "#ffd43b", "#ffffff", "#74c0fc"]);
      const mc = tinta(), cr = arma(f, mc, tinta({}, true), n => /^comprador/.test(n)); carro = new MOVE.Veiculo(cr.nos, "comprador", 1.3); carro.b.rotation.set(0, 0, 0); carro.b.visible = false; A.s.add(cr);
      moeda = new T.Mesh(new T.CylinderGeometry(.24, .24, .07, 28), new T.MeshStandardMaterial({ color: "#ffc93c", metalness: .5, roughness: .3 })); moeda.visible = false; moeda.castShadow = true; A.s.add(moeda);
      Vida.povoa(id, { s: A.s, raiz, H: m, mat, U, cam, matDe, conf, toca: n => toca(n, true) }).then(v => { if (Vivo.atual === C) vida = v; }).catch(e => console.warn("elenco", e));
      cena.classList.add("pronta"); fila.splice(0).forEach(x => x()); if (!api.foco) { K.vai({ az: 1.25, el: .95, d: D0 * 1.35 }, true); inicio(); }
    }).catch(e => { if (Vivo.atual !== C) return; console.warn(e); Vivo.desliga(); op.falhou && op.falhou(); });
    return api;
  }

  /* ================= o arquipélago ================= */
  const MAPA = {                                         // coluna, linha
    largo: { cols: 5, dx: 13.6, dz: 13.2, ids: { fin: [.55, 0], saude: [1.6, .06], prog: [2.62, 0], comb: [3.66, .06], imov: [0, 1], hotel: [1.02, 1.06], centro: [2.05, 1], coop: [3.08, 1.06], dipl: [4.1, 1], bar: [.55, 2], agencia: [1.6, 2.06], transp: [2.62, 2], saf: [3.66, 2.06] } },
    fino: { cols: 2, dx: 12.6, dz: 13.4, ids: { hotel: [0, 0], bar: [1, .35], agencia: [0, 1], imov: [1, 1.35], saude: [0, 2], prog: [1, 2.35], fin: [0, 3], comb: [1, 3.35], transp: [0, 4], coop: [1, 4.35], saf: [0, 5], dipl: [1, 5.35], centro: [.45, 6.4] } }
  };
  let ultimoBarco = null;
  function mapa(cont, alvo, aoAbrir) {
    if (!visivel()) return null;
    const A = ambiente(44), cam = new T.PerspectiveCamera(24, 1, 5, 700), K = orbita(cam, { az: 0, el: .74, d: 100, dmin: 38, dmax: 150 }), conf = confete(A.s, 60), I = {}; let C, L = null, modo = "", barco = null, capi = null, rastro = [], asas = [], nuv = [], bal = null, foco = null, voo = null;
    cont.insertAdjacentHTML("beforeend", `<div class="b3s">${botoesHora}</div>`); A.hora(hora()); A.s.add(mar(A.U)); A.sol.shadow.camera.far = 220; A.U.uLonge.value = 260; const rot = {}; D.ordem.forEach(id => rot[id] = $("#m-" + id, cont));
    /* o que se mexe em miniatura */
    const anda = (g, n, rota, v, t) => { const x = g.nos[n]; if (!x || !g.H.rotas[rota]) return; const tr = g.tr || (g.tr = MOVE.trilha(g.H.rotas[rota])), s = (g.s0 ?? (g.s0 = tr.perto(x.base.position.x, x.base.position.z))) + t * v, [a, b] = tr.em(s - .2), [c, d] = tr.em(s + .2); x.base.position.x = (a + c) / 2; x.base.position.z = (b + d) / 2; x.base.rotation.y = Math.atan2(b - d, c - a); };
    const MINI = {
      hotel: (n, t, g) => { const th = t * .3; n.roda.rotation.z = th; for (let i = 0; i < 10; i++) { const a = i * PI / 5; n["cab" + i].position.set(1.45 * (Math.cos(a + th) - Math.cos(a)), 1.45 * (Math.sin(a + th) - Math.sin(a)), 0); } anda(g, "carro", "carro", .8, t); },
      bar: (n, t, g) => { const b = Math.sin(t * 2.2) * .035; n.burger.scale.set(1 - b, 1 + b, 1 - b); anda(g, "moto", "moto", .85, t); }, agencia: (n, t) => MOVE.M.agencia({ ...n, maleta: OCO, repasse: OCO }, t), imov: (n, t, g) => { n.grua.rotation.y = Math.sin(t * .3) * .95; anda(g, "carro0", "carro0", .9, t); },
      saude: (n, t, g) => { const b = 1 + Math.max(0, Math.sin(t * 5.7)) ** 6 * .12; n.cruz.scale.set(b, b, b); anda(g, "ambul", "ambul", 1, t); }, prog: (n, t) => { n.roleta.rotation.z = -t * .5; }, comb: (n, t) => { n.um.rotation.y = Math.sin(t * .8) * .5; }, coop: (n, t, g) => { n.catav.rotation.z = -t * 1.9; anda(g, "trator", "trator", .45, t); },
      fin: (n, t) => { n.cifrao.rotation.y = t * 1.2; }, transp: (n, t) => { MOVE.aviao(n, t); MOVE.boia(n.barca, t, .05, 1.2); n.barca.position.x = Math.sin(t * .16) * 1.15; }, saf: (n, t) => { n.camisa.rotation.y = Math.sin(t * 1.1) * .35; }, dipl: (n, t, g) => { n.espelho.rotation.y = Math.sin(t * .9) * .4; anda(g, "carro", "carro", .7, t); }, centro: (n, t) => { n.chafariz.scale.y = .9 + .12 * Math.sin(t * 2.1); }
    }, OCO = { position: {}, rotation: {}, scale: {} };
    const pos = id => { const [c, l] = L.ids[id]; return V((c - (L.cols - 1) / 2 + (L.cols === 5 ? .0 : 0)) * L.dx - (L.cols === 5 ? L.dx * .05 : 0), 0, l * L.dz); };
    function arruma() {
      const novo = C.w / C.h < 1.05 ? "fino" : "largo", ini = !L; if (novo !== modo) { modo = novo; L = MAPA[modo]; for (const id in I) { I[id].position.copy(pos(id)); I[id].u.uC.value.copy(I[id].position); } if (barco && alvo) barco.position.copy(parada(alvo)); }
      const larg = L.cols === 5 ? 5.05 * L.dx / 2 : L.dx * .98; K.d = lim(cabe(cam, larg, 5), 60, 230); K.dmin = K.d * .45; K.dmax = K.d * 1.15; K.fim = Math.max(...Object.values(L.ids).map(x => x[1])) * L.dz;
      if (ini) { const p = alvo && L.ids[alvo] ? pos(alvo) : V(0, 0, L.dz); K.vai({ al: V(0, 0, modo === "fino" ? lim(p.z + L.dz * 1.25, L.dz * 1.25, K.fim) : L.dz * 1.58) }, true); }
      A.hora(hora(), V(0, 0, K.fim / 2), modo === "fino" ? 5 : 5); const s = A.sol.shadow.camera; s.left = -44; s.right = 44; s.top = s.bottom = 0; s.top = 48; s.bottom = -48; s.updateProjectionMatrix(); sombra = 3;
    }
    const parada = id => pos(id).add(modo === "fino" ? V(-3.2, 0, 6.6) : V(-5.9, 0, 3.9)); let sombra = 3;
    C = entra(cont, {
      s: A.s, cam, K, sombraPropria: true, lente: { ao: .55, dof: .22, foco: 100, faixa: 46, vinheta: .26 }, aoMudar: () => { C && arruma(); }, mexer: () => K.liga(cont, { toque(e) { if (capi && acerta(e, cont, cam, [capi.g])) { capi.faz("acena", 2); Som.toca("fala"); return; } const h = acerta(e, cont, cam, Object.values(I)); if (h) abre(h.object.ilha); }, pan(dx, dy) { const f = K.d * Math.tan(cam.fov * PI / 360) * 2 / C.h; K.al.x = lim(K.al.x - dx * f, -L.dx * 2.2, L.dx * 2.2); K.al.z = lim(K.al.z - dy * f / Math.sin(K.el), -2, K.fim + 4); foco = null; } }),
      perdeu: () => window.rota(), fim() { Vivo.R && (Vivo.R.shadowMap.autoUpdate = true); },
      quadro(t, dt) {
        if (!L && C) arruma(); if (!L) return; const R = Vivo.R; R.shadowMap.autoUpdate = false; if (sombra > 0) { sombra--; R.shadowMap.needsUpdate = true; }
        K.quadro(t, dt, voo ? 3 : 5); const mv = CALMO.matches ? 0 : t; C.lente.foco = cam.position.distanceTo(K.al); C.lente.faixa = voo ? 9 : C.lente.foco * .42;
        for (const id in I) { const g = I[id]; g.sobe = Math.min(1, g.sobe + dt * 1.3); g.position.y = -3 * (1 - (1 - (1 - g.sobe) ** 3)) + (id === alvo ? Math.abs(Math.sin(mv * 2)) * .22 : 0); if (g.sobe < 1) sombra = 2; if (mv && MINI[id]) MINI[id](g.nos, mv, g); const o = naTela(g.pt.copy(g.position).setY(0).add(g.dz), cam, C.w, C.h), e = rot[id]; if (e) { e.style.transform = `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) translate(-50%,0)`; e.style.opacity = suave(g.sobe); } }
        if (barco && alvo && L.ids[alvo]) {
          const p = parada(alvo), dx = p.x - barco.position.x, dz = p.z - barco.position.z, d = Math.hypot(dx, dz), N = barco.nav, cheio = d > .2 && mv, ru = cheio && d > 1.2 ? Math.atan2(-dz, dx) : .15 + Math.sin(mv * .3) * .08, ga = N.r, er = volta(ru - barco.rotation.y); if (d > 26) barco.position.copy(p).add(V(-7, 0, 5));
          N.r += (lim(er * 1.5, -1.3, 1.3) - N.r) * (1 - Math.exp(-dt * 2.6)); barco.rotation.y += N.r * dt; N.v += (cheio ? Math.min(7.5, 1 + d * 1.1) * Math.max(.25, Math.cos(Math.min(1.5, Math.abs(er)))) - N.v : -N.v) * (1 - Math.exp(-dt * 1.6));
          const px = Math.cos(barco.rotation.y) * N.v * dt, pz = -Math.sin(barco.rotation.y) * N.v * dt, perto = cheio ? lim(1.4 - d, 0, 1) : 0; barco.position.x += mix(px, dx * Math.min(1, dt * 2.5), perto); barco.position.z += mix(pz, dz * Math.min(1, dt * 2.5), perto); if (!mv) barco.position.copy(p);
          Ator.mola(N.rol, -N.r * .22 - (N.r - ga) / Math.max(dt, .004) * .02, dt, .7, .22); Ator.mola(N.arf, N.v * .016, dt, .6, .3); barco.position.y = -.05 + Math.sin(mv * 1.6) * .09 + N.v * .012; barco.rotation.x = N.rol.x + Math.cos(mv * 1.1) * .045; barco.rotation.z = N.arf.x + Math.sin(mv * 1.3) * .04; barco.nos.leme.rotation.y = -N.r * .5; barco.nos.vela.rotation.y = Math.sin(mv * .5) * .06 + N.r * .22;
          if (capi) { capi.incl = null; capi.olha(cheio && d > 2 ? null : cam.position); if (!cheio !== capi.calma) { capi.calma = !cheio; if (cheio) capi.roteiro([["segue", "leme"]]); else capi.roteiro([["faz", "acena", 2.4], ["segue", "prancheta"], ["para", 5], ["faz", "anota", 3], ["segue", "leme"], ["para", 4]]); } capi.quadro(dt); }
          if (N.v > 1.4) { N.g += dt; if (N.g > .16) { N.g = 0; const q = rastro[N.i = (N.i + 1) % rastro.length]; q.t = 0; q.position.set(barco.position.x - Math.cos(barco.rotation.y) * 1.6, .03, barco.position.z + Math.sin(barco.rotation.y) * 1.6); } } rastro.forEach(q => { q.t += dt; q.visible = q.t < 2; if (q.visible) { q.scale.setScalar(.5 + q.t * 1.0); q.material.opacity = .5 * (1 - q.t / 2) ** 1.5; } }); ultimoBarco = [barco.position.x, barco.position.z, barco.rotation.y, modo];
        }
        nuv.forEach((n, i) => { n.position.x += dt * (.7 + i * .12); if (n.position.x > 48) n.position.x = -48; });
        asas.forEach((g, i) => { const a = mv * .16 + i * .22, rx = 24 + (i % 3) * 1.6; g.position.set(Math.cos(a) * rx, 9 + Math.sin(mv * .8 + i) * .5, K.al.z * .5 + L.dz * .8 + Math.sin(a) * 17); g.rotation.y = -a - PI / 2 - PI; const b = Math.sin(mv * 7 + i) * .5 * (Math.sin(mv * .5 + i) > -.3 ? 1 : .15); g.nos.asa0.rotation.x = b; g.nos.asa1.rotation.x = -b; });
        if (bal) { const u = (mv % 26) / 26, s = bal.lado; if (u < .02) bal.lado = Math.floor(mv / 26) % 2 ? 1 : -1; const k = lim(u * 3.2, 0, 1), y = Math.sin(k * PI); bal.visible = k > 0 && k < 1 && mv > 0; bal.position.set(s * (modo === "fino" ? 1 : L.dx * 2.35), -2.4 + y * 2.5, L.dz * (modo === "fino" ? 3.35 : .1) + k * 7); bal.rotation.set(0, -PI / 2 + s * .3, (k < .5 ? 1 : -1) * (1 - y) * -.5); bal.nos.caudaB.rotation.z = Math.sin(mv * 3) * .3; }
        conf.quadro(dt); if (voo) { voo.t += dt; if (voo.t > (CALMO.matches ? 0 : .62)) { const v = voo; voo = null; Vivo.sai(); v.f(); } }
      }
    });
    const volta = a => { a %= PI * 2; return a > PI ? a - PI * 2 : a < -PI ? a + PI * 2 : a; };
    function abre(id) { if (voo) return; Som.toca("zoom"); const p = pos(id); K.dmin = 10; K.vai({ al: V(p.x, .7, p.z), d: 34, az: .35, el: .6 }); cont.classList.add("voando"); voo = { t: 0, f: () => aoAbrir(id) }; }
    $(".b3s", cont).onclick = () => { viraHora(); A.hora(hora(), V(0, 0, K.fim / 2), 5); sombra = 3; };
    arruma();
    modelo("l-" + D.ordem[0]).then(async () => {
      const nomes = [...D.ordem].sort((a, b) => (b === alvo) - (a === alvo));
      for (const id of nomes) { const m = await modelo("l-" + id); if (!cont.isConnected || Vivo.atual !== C) return; const e = Estado.explorada(id), d = Estado.dominio(id), v = (Estado.s.vis[id] || []).length, x = tinta(); x.u.uTudo.value = e ? 2.2 + d * 5.2 : v ? 1.5 : -5; if (e && d > .82) x.u.uTudo.value = 1e3; const g = arma(m, x, tinta(x.u, true)); g.traverse(o => { if (o.isMesh) o.ilha = id; }); g.add(praia(m.contorno, A.U)); g.u = x.u; g.H = m; g.sobe = CALMO.matches ? 1 : 0; g.pt = V(0, 0, 0); g.dz = V(0, 0, 5.1); g.position.copy(pos(id)); x.u.uC.value.copy(g.position); I[id] = g; A.s.add(g); }
      const [b, f] = await Promise.all([modelo("m-barco"), modelo("m-fauna")]); if (Vivo.atual !== C) return;
      if (alvo) { barco = arma(b, tinta(), tinta({}, true)); barco.scale.setScalar(.95); barco.nav = { v: 0, r: 0, g: 0, i: 0, rol: { x: 0, v: 0 }, arf: { x: 0, v: 0 } }; for (let i = 0; i < 13; i++) { const q = new T.Mesh(new T.RingGeometry(.45, .62, 22).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: "#fff", transparent: true, opacity: 0, depthWrite: false })); q.t = 9; q.visible = false; rastro.push(q); A.s.add(q); } modelo("m-capi").then(M => { if (Vivo.atual !== C) return; capi = Capi3D.cria(M, { esc: 2.05, extra: ["prancheta"], camadas: Lente.nivel > 2 ? 8 : 5, mat: tinta() }); capi.poe(-1.12, .14, .05, PI / 2 - .5); capi.g.traverse(o => { o.castShadow = false; }); barco.add(capi.g); }); const u = ultimoBarco && ultimoBarco[3] === modo ? ultimoBarco : null; barco.position.copy(u ? V(u[0], 0, u[1]) : parada(alvo).add(V(-6, 0, 5))); barco.rotation.y = u ? u[2] : 0; barco.rotation.order = "YXZ"; A.s.add(barco); }
      const mt = tinta(), so = n => { const g = arma(f, mt, mt, n); g.children.forEach(c => { c.position.set(0, 0, 0); }); return g; };
      for (let i = 0; i < 5; i++) { const g = so(["gaivota", "asa0", "asa1"]); reposAsa(g); g.scale.setScalar(.85); asas.push(g); A.s.add(g); }
      const mn = new T.MeshLambertMaterial({ color: "#fff", emissive: "#dff3ff", emissiveIntensity: .35 }); for (let i = 0; i < 4; i++) { const g = arma(f, mn, mn, ["nuvem"]); g.children[0].position.set(0, 0, 0); g.scale.setScalar(1.5 + i % 2 * .5); g.position.set(-44 + i * 24, 5, i % 2 ? K.fim + 11 : -11.5); g.traverse(o => { o.castShadow = false; }); nuv.push(g); A.s.add(g); }
      bal = arma(f, mt, mt, ["baleia", "caudaB"]); bal.children[0].position.set(0, 0, 0); bal.lado = 1; bal.scale.setScalar(.9); bal.visible = false; A.s.add(bal); cont.classList.add("pronta");
    }).catch(e => { if (Vivo.atual !== C) return; console.warn(e); Vivo.desliga(); window.rota(); });
    return { abre, vai(id) { alvo = id; } };
  }
  const reposAsa = g => { g.nos.asa0.base.position.set(0, .06, .1); g.nos.asa1.base.position.set(0, .06, -.1); };

  /* ================= o mergulho ================= */
  const PASSO = 3.6, raioN = k => 4.5 - .27 * k;
  function mergulho(cont, id, niveis, op = {}) {
    if (!visivel()) return null;
    cont.innerHTML = `<div class="cena viva funda"><img class="espera" src="${IMG("i-" + id)}" alt=""><div class="pontos"></div></div>`; const cena = $(".cena", cont), pts = $(".pontos", cena);
    const cam = new T.PerspectiveCamera(34, 1, .3, 400), A = ambiente(9), K = orbita(cam, { az: .35, el: .42, d: 26, al: V(0, .7, 0), balanco: .1, min: -.35, max: 1.1, dmin: 6, dmax: 40 }), bol = confete(A.s, 120, true), mat = tinta(), vid = tinta(mat.u, true), cor = D.por[id].cor;
    let C, cp = null, baus = [], peixes = [], tart = null, nivel = -1, raiz = null, sob = false, ag = 0, pronto = false, l = [], aoT = null; mat.u.uC.value.set(0, 0, 0); A.hora("dia"); A.s.add(mar(A.U)); A.U.uLonge.value = 200;
    const luz = new T.PointLight(0xbff4ff, 0, 16, 1.4); A.s.add(luz); const ang = k => .5 + k * .85, lugar = k => { const a = ang(k), r = raioN(k + 1) * .8; return V(Math.sin(a) * r, -PASSO * (k + 1), Math.cos(a) * r * .92); };
    const RAIOS = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uT: geral.uT }, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying vec2 u; uniform float uT; void main(){ float f = pow(u.y,1.6)*smoothstep(0.,.5,u.x)*smoothstep(1.,.5,u.x); gl_FragColor = vec4(.6,1.,.95, f*.16*(.7+.3*sin(uT*.7+u.x*9.))); }" }), raios = new T.Group();
    for (let i = 0; i < 7; i++) { const p = new T.Mesh(new T.PlaneGeometry(2 + i % 3, 26), RAIOS); const a = i * .9; p.position.set(Math.sin(a) * 7.5, -13, Math.cos(a) * 7.5); p.rotation.set(0, a, .22); raios.add(p); } A.s.add(raios);
    const FUNDO = [new T.Color("#35c1cf"), new T.Color("#123a6b")], cf = new T.Color();
    const poe = () => { if (!C) return; [...pts.children].forEach((b, i) => { const o = naTela(lugar(l[i]).add(V(0, 1.15, 0)), cam, C.w, C.h); b.style.transform = `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px)`; }); };
    const api = {
      desce(k, ja) { const sup = nivel < 0; nivel = k; const p = lugar(k); K.vai({ az: ang(k) + .12, el: .2, d: cabe(cam, 3.3, 2.35), al: V(p.x * .92, p.y + .95, p.z * .92) }, ja); if (!ja) { Som.toca(sup ? "mergulho" : "bolha"); } if (baus[k]) baus[k].abrir = -1; l = [k]; pts.innerHTML = `<button class="ponto vez" aria-label="Abrir o baú"><span>?</span></button>`; pts.firstChild.onclick = () => aoT && aoT(k); pts.hidden = true; },
      espera(f) { pts.hidden = false; aoT = f; }, sobe() { nivel = -1; pts.innerHTML = ""; K.vai({ az: .35, el: .42, d: cabe(cam, 6.7, 5), al: V(0, .7, 0) }); Som.toca("bolha"); },
      abre(k, ja) { const b = baus[k]; pts.hidden = true; if (!b) { api.pend = api.pend || []; api.pend.push(k); return; } b.aberto = true; if (cp && !ja) cp.faz("comemora", 1.8); if (!ja) { b.abrir = 0; bol.solta(b.position.clone().add(V(0, .7, 0)), ["#ffffff"], 40, .9); Som.toca("bau"); } else b.abrir = 1; }
    };
    C = entra(cena, {
      s: A.s, cam, K, lente: { ao: .5, dof: .35, foco: 8, faixa: 7, sub: 0 }, aoMudar() { if (nivel >= 0) K.d = cabe(cam, 3.3, 2.35); }, mexer: () => K.liga(cena, { toque(e) { const h = acerta(e, cena, cam, baus.concat(peixes, tart ? [tart] : [])); if (!h) return; let o = h.object; while (o && o.k === undefined && !o.nada) o = o.parent; if (!o) return; if (o.k === nivel && aoT && !pts.hidden) aoT(o.k); else { Som.toca("bolha"); bol.solta(h.point, ["#fff"], 12, .6); if (o.nada) o.susto = 1; } } }), perdeu() { op.falhou && op.falhou(); },
      quadro(t, dt) {
        const mv = CALMO.matches ? 0 : t; K.quadro(t, dt, 2.1); const y = cam.position.y, fu = y < 0; if (fu !== sob) { sob = fu; ag = 1; if (fu) bol.solta(cam.position.clone().add(cam.getWorldDirection(V(0, 0, 0)).multiplyScalar(4)).add(V(0, -1.5, 0)), ["#fff"], 90, 1.6); }
        geral.uFundo.value = fu ? 1 : 0; raios.visible = fu; A.cupula.visible = !fu; C.lente.sub = fu ? 1 : 0; C.lente.foco = cam.position.distanceTo(K.al); C.lente.faixa = fu ? 6 : 12;
        if (fu) { const k = lim(-y / 26, 0, 1); cf.copy(FUNDO[0]).lerp(FUNDO[1], Math.pow(k, .8)); A.s.background.copy(cf); if (!A.s.fog) A.s.fog = new T.Fog(cf, 9, 46); A.s.fog.color.copy(cf); A.s.fog.near = 11; A.s.fog.far = 46 - 12 * k; A.ceu.color.set("#bdf3f2").lerp(cf, k * .5); A.ceu.groundColor.set("#2f7f8c"); A.ceu.intensity = .95 + k * .5; A.s.environmentIntensity = .40; A.sol.intensity = 2.5 * (1 - k * .6); A.U.uFundoC.value.copy(cf); luz.intensity = 13 + 47 * k; luz.position.copy(cam.position).lerp(K.al, .35).add(V(0, 1.4, 0)); A.sol.target.position.set(0, y, 0); A.sol.position.set(-9, y + 16, 9); }
        else if (ag || A.s.fog) { A.s.fog = null; A.s.environmentIntensity = 1; A.hora("dia"); luz.intensity = 0; ag = 0; }
        if (!pronto) return;
        if (raiz.visible = y > -7) MOVE.M[id](raiz.nos, mv, () => 1e9);
        const p = nivel >= 0 ? lugar(nivel) : V(3.6, -.2, 5.6), az = nivel >= 0 ? ang(nivel) : .3, lado = V(Math.cos(az), 0, -Math.sin(az)), al = p.clone().addScaledVector(lado, -1.75).add(V(Math.sin(az) * 1.1, nivel >= 0 ? .55 + Math.sin(mv * 1.3) * .14 : 0, Math.cos(az) * 1.1)); cp.antes.copy(cp.p); cp.p.lerp(al, 1 - Math.exp(-dt * 1.9)); const dist = cp.p.distanceTo(al), nada = Math.min(1, dist * .5), dx = al.x - cp.p.x, dz = al.z - cp.p.z, dy = al.y - cp.p.y, h = Math.hypot(dx, dz), quer = nada > .35 && h > .3 ? Math.atan2(dx, dz) : az + .42;
        let gd = (quer - cp.dir) % (PI * 2); if (gd > PI) gd -= PI * 2; if (gd < -PI) gd += PI * 2; cp.dir += gd * (1 - Math.exp(-dt * 3.2)); cp.nadaV = .8 + nada * 1.6; cp.incl = cp.incl || { x: 0, z: 0 }; const mira = nada * (1.05 - lim(Math.atan2(dy, h + .3), -1.3, 1.3) * .62); cp.incl.x += (mira + Math.sin(mv) * .05 - cp.incl.x) * (1 - Math.exp(-dt * 3)); cp.incl.z += (lim(gd, -.7, .7) * -.55 * nada + Math.sin(mv * .9) * .06 - cp.incl.z) * (1 - Math.exp(-dt * 3)); cp.quadro(dt || .0001);
        if (nada > .4) { if (cp.modo !== 1) { cp.modo = 1; cp.faz("nada", 0, { vel: () => .8 + nada }); cp.olha(null); } } else if (cp.modo !== 2) { cp.modo = 2; cp.olha(nivel >= 0 ? lugar(nivel).add(V(0, .7, 0)) : cam.position); if (nivel >= 0) cp.faz("aponta", 2.2, { lado: "E", dir: [.55, -.1, .7] }); setTimeout(() => { if (cp.modo === 2 && Vivo.atual === C) cp.faz("nada", 0); }, 2200); }
        if (fu && Math.random() < dt * 1.6) bol.solta(cp.onde("queixo").add(V(.05, .12, .1)), ["#fff"], 3, .5);
        baus.forEach(b => { if (b.abrir >= 0 && b.abrir < 1) b.abrir = Math.min(1, b.abrir + dt / .7); const a = b.aberto ? suave(Math.max(0, b.abrir)) : 0; b.nos.tampa.rotation.x = -a * 1.75; b.rotation.z = !b.aberto && b.k === nivel && !pts.hidden ? Math.sin(mv * 16) * .03 * (Math.sin(mv * 2) > .3 ? 1 : 0) : 0; });
        peixes.forEach(f => { f.susto = Math.max(0, (f.susto || 0) - dt * .7); const a = f.a + mv * f.v * (1 + f.susto) + f.susto * .8, r = f.r + Math.sin(mv * .5 + f.a * 3) * .5; f.position.set(Math.cos(a) * r, f.y + Math.sin(mv * .9 + f.a * 5) * .35, Math.sin(a) * r); f.rotation.y = -a - (f.v > 0 ? PI / 2 : -PI / 2); f.rb.rotation.y = Math.sin(mv * 9 + f.a * 7) * .5; });
        if (tart) { const a = -mv * .09; tart.position.set(Math.cos(a) * 8, -9 + Math.sin(mv * .3) * 2.5, Math.sin(a) * 8); tart.rotation.y = -a + PI / 2; tart.nos.nad0.rotation.x = Math.sin(mv * 1.8) * .5; tart.nos.nad1.rotation.x = -Math.sin(mv * 1.8) * .5; }
        bol.quadro(dt); poe();
      }
    });
    K.d = cabe(cam, 6.7, 5); K.vai({ d: K.d }, true);
    Promise.all(["m-" + id, "m-recife", "m-capi", "m-fauna"].map(modelo)).then(([m, rec, mc, f]) => {
      if (Vivo.atual !== C) return; raiz = guarda(arma(m, mat, vid)); const pr = praia(m.contorno, A.U); A.s.add(raiz, pr); const rc = arma(rec, mat, vid); rc.traverse(o => { if (o.isMesh) o.castShadow = false; }); A.s.add(rc);
      cp = Capi3D.cria(mc, { esc: 1.85, extra: ["mascara", "visor", "nadadeiras", "cilindro"], sem: ["bone", "costura", "visto"], camadas: Lente.nivel > 2 ? 10 : 6, mat: tinta() }); cp.antes = V(0, 0, 0); cp.flutua = 1; cp.poe(3.6, 0, 6, .7); cp.faz("nada", 0); A.s.add(cp.g); const so = n => { const g = arma(f, mat, vid, n); g.children[0].position.set(0, 0, 0); return g; };
      for (let k = 0; k < niveis; k++) { const b = so(["bau", "tampa"]); b.position.copy(lugar(k)); b.rotation.y = ang(k) + .1; b.k = k; b.abrir = -1; A.s.add(b); baus.push(b); }
      for (let i = 0; i < 34; i++) { const q = i % 3, g = so(["peixe" + q, "rabopeixe" + q]), car = Math.floor(i / 6); g.nada = 1; g.rb = g.nos["rabopeixe" + q]; g.a = car * 1.7 + (i % 6) * .16 + Math.random() * .1; g.v = (car % 2 ? 1 : -1) * (.12 + car * .012); g.r = 5.6 + car * .5 + (i % 2) * .5; g.y = -1.6 - car * 4 - (i % 3) * .6; g.scale.setScalar(.75 + (i % 4) * .13); g.traverse(o => o.castShadow = false); peixes.push(g); A.s.add(g); }
      tart = so(["tartaruga", "nad0", "nad1"]); tart.nada = 1; A.s.add(tart); pronto = true; cena.classList.add("pronta"); (api.pend || []).splice(0).forEach(k => api.abre(k, true)); op.pronto && op.pronto();
    }).catch(e => { if (Vivo.atual !== C) return; console.warn(e); Vivo.desliga(); op.falhou && op.falhou(); });
    C.fim = () => { geral.uFundo.value = 0; };
    return api;
  }

  /* ================= laboratório: a conta vira uma pilha ================= */
  function mesa(cont, op = {}) {
    if (!visivel()) return null;
    cont.innerHTML = `<div class="cena viva pronta"><div class="pontos rotulos"></div></div>`; const cena = $(".cena", cont), pts = $(".pontos", cena);
    const cam = new T.PerspectiveCamera(26, 1, 1, 300), A = ambiente(9), K = orbita(cam, { az: .2, el: .3, d: 22, al: V(0, 1.95, 0), balanco: .09, min: .08, max: .9, dmin: 12, dmax: 36 }), conf = confete(A.s, 80); A.hora(hora()); A.s.add(mar(A.U));
    const mt = (c, e = 0) => new T.MeshStandardMaterial({ color: c, roughness: .55, emissive: c, emissiveIntensity: e }), areia = new T.Mesh(new T.CylinderGeometry(6.6, 6.9, .5, 60), mt("#f8dfa6")), verde = new T.Mesh(new T.CylinderGeometry(6, 6.15, .3, 60), mt("#86c85c")); areia.scale.z = verde.scale.z = .62; verde.position.y = .33; areia.receiveShadow = verde.receiveShadow = true; A.s.add(areia, verde);
    const d = new Array(120).fill(0).map((_, i) => { const a = i / 120 * PI * 2; return 1 / Math.hypot(Math.cos(a) / 6.95, Math.sin(a) / 4.35); }), pr = praia(d, A.U); A.s.add(pr);
    const nomes = {}, bl = {}, larg = op.larg || 1.55, geo = arredonda(larg, 1, Math.min(1.25, larg), .1); let C;
    function arredonda(w, h, p, r) { const s = new T.Shape(), a = w / 2 - r, b = p / 2 - r; s.absarc(a, b, r, 0, PI / 2); s.absarc(-a, b, r, PI / 2, PI); s.absarc(-a, -b, r, PI, PI * 1.5); s.absarc(a, -b, r, PI * 1.5, PI * 2); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 5 }); g.rotateX(-PI / 2); return g; }
    const api = {
      /* cols: [{ x, itens: [{ id, h, cor, txt, val, fora }] }]; h em unidades de altura já prontas */
      mostra(cols) {
        const vistos = new Set();
        cols.forEach((c, ci) => { let y = .48; c.itens.forEach(it => { vistos.add(it.id); let b = bl[it.id]; if (!b) { const m = new T.Mesh(geo, mt(it.cor)); m.castShadow = m.receiveShadow = true; b = bl[it.id] = { m, h: .001, y, x: c.x, a: { h: .001 }, vx: 0 }; m.position.set(c.x, y, 0); A.s.add(m); const e = document.createElement("div"); e.className = "rot3"; pts.append(e); b.e = e; } b.al = { x: c.x + (it.fora ? 1.0 : 0), y: it.fora ? y + .18 : y, z: it.fora ? .55 : 0, h: Math.max(.001, it.h), giro: it.fora ? -.14 : 0 }; b.m.material.color.set(it.cor); b.m.material.emissive.set(it.cor); b.m.material.emissiveIntensity = it.brilha ? .35 : 0; b.e.innerHTML = it.h > .02 ? `<b>${esc(it.val)}</b><span>${esc(it.txt)}</span>` : ""; b.c = ci; b.e.className = "rot3" + (it.fora ? " fora" : "") + (it.forte ? " forte" : ""); y += Math.max(0, it.h) + (it.h > .02 ? .05 : 0); }); });
        cols.forEach((c, ci) => { const n = nomes[ci] || (nomes[ci] = document.createElement("div")); if (!n.isConnected) { n.className = "rot3 pe"; pts.append(n); } n.textContent = c.nome || ""; n.x = c.x; });
        for (const k in bl) if (!vistos.has(k)) { bl[k].al = { ...bl[k].al, h: .001 }; bl[k].e.innerHTML = ""; }
      },
      festa() { conf.solta(V(0, 3.4, .5), ["#ffd43b", "#2fb344", "#fff", "#e5383b"], 80, 1.5); }
    };
    /* cada coluna empurra os próprios rótulos para cima quando ficam perto demais */
    const poeRot = () => { const col = {}; for (const i in nomes) { const n = nomes[i], o = naTela(V(n.x, .2, 1.25), cam, C.w, C.h); n.style.transform = `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) translate(-50%,0)`; } for (const i in bl) { const b = bl[i]; if (!b.e.firstChild) { b.e.hidden = true; continue; } b.e.hidden = false; const m = b.m.position, o = naTela(V(m.x, m.y + b.h / 2, m.z + Math.min(1.25, larg) / 2), cam, C.w, C.h); (col[b.c] = col[b.c] || []).push([o, b, b.al.y]); }
      for (const c in col) { let ant = 1e9; col[c].sort((x, y) => x[2] - y[2]).forEach(([o, b]) => { const h = b.alt || (b.alt = b.e.offsetHeight || 36); o.y = Math.min(o.y, ant - h - 2); ant = o.y; b.e.style.transform = `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) translate(-50%,-50%)`; }); } };
    C = entra(cena, { s: A.s, cam, aoMudar() { for (const i in bl) bl[i].alt = 0; K.d = cabe(cam, op.meia || 4.5, 2.85); K.dmax = K.d * 1.3; K.dmin = K.d * .6; }, mexer: () => K.liga(cena, { toque(e) { const h = op.aoTocar && acerta(e, cena, cam, Object.values(bl).map(b => b.m)); if (h) for (const k in bl) if (bl[k].m === h.object) op.aoTocar(k); } }), perdeu() { op.falhou && op.falhou(); },
      quadro(t, dt) { K.quadro(t, dt); const k = CALMO.matches ? 1 : 1 - Math.exp(-dt * 7); for (const i in bl) { const b = bl[i], a = b.al, m = b.m; b.h = mix(b.h, a.h, k); m.position.set(mix(m.position.x, a.x, k), mix(m.position.y, a.y, k), mix(m.position.z, a.z, k)); m.rotation.y = mix(m.rotation.y, a.giro, k); m.scale.set(1, b.h, 1); m.visible = b.h > .012; } poeRot(); conf.quadro(dt); } });
    K.vai({ d: K.d }, true); return api;
  }
  Object.assign(Vivo, { ilha, mapa, mergulho, mesa });
})();
