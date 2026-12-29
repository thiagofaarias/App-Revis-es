/* Ritmo: mantém o mundo 3D fluido e nítido em qualquer aparelho.
   1. reconhece tablet e celular de verdade (o iPad se apresenta como computador);
   2. mede o custo real de um quadro, e não o intervalo entre quadros, que o navegador segura em 30 por conta própria;
   3. ajusta a resolução uma vez, na abertura, em vez de ficar trocando durante o uso;
   4. guarda a sombra do que está parado e redesenha só a do que se mexe. */
window.Ritmo = (() => {
  const ua = navigator.userAgent, ipad = /iPad/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  const R = { toque: ipad || /iPhone|iPod|Android|Mobi/i.test(ua), ipad, nota: 0, agora: () => performance.now() };

  /* força da placa de vídeo: a mesma conta pesada, cronometrada até o fim. Devolve bilhões de operações por milissegundo */
  R.mede = gl => {
    if (R.nota) return R.nota;
    try {
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram(), n = 512;
      gl.attachShader(p, sh(gl.VERTEX_SHADER, "#version 300 es\nout vec2 v; void main(){ v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.; gl_Position=vec4(v*2.-1.,0.,1.); }"));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, "#version 300 es\nprecision highp float; in vec2 v; uniform float k; out vec4 c; void main(){ vec4 a=vec4(v,k,1.), b=vec4(.7,.3,v.yx); for(int i=0;i<96;i++){ a=a*b+vec4(.13,.21,.07,k); b=b*.97+a.yzwx*.03; a=a*.9+b*.1; } c=fract(a+b); }"));
      gl.linkProgram(p); const fb = gl.createFramebuffer(), rb = gl.createRenderbuffer(), va = gl.createVertexArray(), px = new Uint8Array(4);
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, n, n); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb);
      gl.useProgram(p); gl.bindVertexArray(va); gl.viewport(0, 0, n, n); const k = gl.getUniformLocation(p, "k"), fim = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let melhor = 1e9, vezes = 2; const t0 = R.agora();
      for (let i = 0; i < 9 && R.agora() - t0 < 70; i++) { const a = R.agora(); for (let q = 0; q < vezes; q++) { gl.uniform1f(k, .01 * (q + i)); gl.drawArrays(gl.TRIANGLES, 0, 3); } fim(); const d = Math.max(.5, R.agora() - a); if (i) melhor = Math.min(melhor, d / vezes); if (d < 9) vezes *= 2; }
      R.nota = n * n * 96 * 40 / 1e9 / melhor;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null); gl.bindRenderbuffer(gl.RENDERBUFFER, null); gl.useProgram(null); gl.deleteFramebuffer(fb); gl.deleteRenderbuffer(rb); gl.deleteVertexArray(va); gl.deleteProgram(p);
    } catch (e) { R.nota = .3; }
    return R.nota;
  };

  /* pontos por pixel: nítido sempre, com teto de pontos para tela muito grande */
  R.dpr = (w, h, o = {}) => {
    const d = devicePixelRatio || 1, forte = R.nota > 1.5, quer = R.toque ? Math.min(d, o.max || (Math.min(w, h) < 520 ? forte ? 3 : 2.5 : 2)) : Math.min(Math.max(d, o.min || (R.nota > 1.6 ? 1.35 : 1)), o.max || 2), v = Math.max(.75, Math.min(quer, Math.sqrt((o.pontos || (R.toque ? forte ? 5.7e6 : 3.6e6 : R.nota > 3 ? 5.5e6 : 3.8e6)) / (w * h))));
    return Math.abs(v - d) < d * .07 ? d : v;                              // ponto por ponto, sem reamostrar, sempre que couber
  };

  /* o maestro: decide quando desenhar e, se o aparelho não acompanha, o que ceder.
     o = { gl, quadro(): desenha um quadro inteiro, escala(v): muda a resolução, alivia(): corta um efeito caro e devolve true, parado(): nada acontecendo } */
  R.cria = o => {
    const M = { escala: 1, trinta: false, tela: 16.7, custo: 0, fixo: false, livre: true, trocas: 0 }, px = new Uint8Array(4), gl = o.gl, MIN = o.min || .74;
    let ult = 0, conta = 0, cada = 1, esp = [], real = 0, n = 0, ultQ = 0, folga = 90, toque = R.agora(), confere = 0;
    const espera = () => { const f = gl.getParameter(gl.FRAMEBUFFER_BINDING); if (f) gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (f) gl.bindFramebuffer(gl.FRAMEBUFFER, f); };
    const cronometra = () => { espera(); const a = R.agora(); o.quadro(); espera(); return M.custo = R.agora() - a; };
    const poe = v => { v = Math.max(.5, Math.min(1, v)); if (Math.abs(v - M.escala) < .03) return; M.escala = v; o.escala(v); };
    /* na abertura, atrás da tela de carregamento */
    M.calibra = () => {
      const v = () => { let l = []; for (let i = 0; i < 5; i++) { l.push(cronometra()); if (l[i] > 160 && i) break; } l.sort((a, b) => a - b); return l[Math.min(1, l.length - 1)]; };
      let c = v(); if (M.fixo) { M.trinta = c > 21; return c; }
      while (c > 13.5 && o.alivia && o.alivia()) c = v();
      if (c > 13.5) { const k = Math.sqrt(12.5 / c); if (k >= MIN) { poe(k); const d = v(); if (d > 15.5) { poe(Math.min(1, Math.sqrt(26 / c))); M.trinta = true; } } else { M.trinta = true; if (c > 27) poe(Math.max(MIN * .9, Math.sqrt(26 / c))); } }
      confere = R.agora() + 9000; return c;
    };
    /* durante o uso só reage a lentidão seguida, e confere se a culpa é mesmo do desenho antes de mexer */
    function julga(alvo) {
      const c = cronometra(); folga = 600;
      if (c < alvo * .82) return;                                          // o quadro é barato: quem segura o ritmo é o sistema
      if (M.trinta || M.trocas > 2) return; M.trocas++;
      if (o.alivia && o.alivia()) { folga = 120; return; }
      const k = M.escala * Math.sqrt(alvo * .8 / c), antes = M.escala; if (k >= MIN) { poe(k); if (cronometra() > c * .92) { poe(antes); M.trinta = true; } } else M.trinta = true;
    }
    M.toca = () => { toque = R.agora(); };
    ["pointerdown", "pointermove", "wheel", "keydown"].forEach(t => addEventListener(t, M.toca, { passive: true }));
    /* chamado a cada aviso da tela; devolve true quando é hora de desenhar */
    M.passo = agora => {
      const d = agora - ult; ult = agora; if (d > 2 && d < 120) { esp.push(d); if (esp.length > 40) { esp.sort((a, b) => a - b); M.tela = esp[10]; esp = []; } }
      const calmo = R.toque && agora - toque > 11000 && (!o.parado || o.parado()), quer = M.trinta || calmo ? 33.4 : 16.7; cada = Math.max(1, Math.floor(quer / M.tela + .2));
      if (++conta < cada && agora - ultQ < (cada - .35) * M.tela) return false; conta = 0;     // aviso pulado também conta, senão o aparelho lento perderia mais um
      const q = agora - ultQ, alvo = cada * M.tela; ultQ = agora; if (M.fixo || q > 400) { n = real = 0; return true; } if (folga > 0) { folga--; return true; }
      real += q; if (++n >= 75) { const m = real / n; n = real = 0; if (m > alvo * 1.28) julga(alvo); else if (M.trinta && !calmo && confere && agora > confere && M.tela < 20) { confere = confere < 0 ? 0 : agora + 25000; if (cronometra() < 11.5) M.trinta = false; folga = 60; } }
      return true;
    };
    M.descansa = () => { folga = 60; n = real = 0; };
    return M;
  };

  /* sombra em duas camadas para three.js: s = R.sombra(renderer, luz); s.suja = true refaz tudo; no mais, só o que anda */
  R.sombra = (r, luz) => {
    const sm = r.shadowMap, gl = r.getContext(), tudo = sm.render, S = { suja: true, refeitas: 0 }, PARADO = 1 << 30, ANDA = 1 << 29, nada = () => {}, FORA = PARADO | ANDA; let guarda = null, ultima = 0, npar = 0, limpo = false, lista = [];
    const colhe = o => { if (!o.visible) return; if (o.castShadow && o.isMesh) lista.push(o); const f = o.children; for (let i = 0; i < f.length; i++) colhe(f[i]); };
    const DIF = [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14], longe = (a, b, e) => { for (let i = 0; i < 12; i++) if (Math.abs(a[DIF[i]] - b[i]) > e) return true; return false; }, anota = (a, b) => { for (let i = 0; i < 12; i++) b[i] = a[DIF[i]]; };
    const copia = (de, para) => {
      const p = r.properties, a = p.get(de).__webglFramebuffer, b = p.get(para).__webglFramebuffer, st = r.state; st.setScissorTest(false); st.bindFramebuffer(gl.READ_FRAMEBUFFER, a); st.bindFramebuffer(gl.DRAW_FRAMEBUFFER, b);
      gl.blitFramebuffer(0, 0, de.width, de.height, 0, 0, de.width, de.height, S.cor ? gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT : gl.DEPTH_BUFFER_BIT, gl.NEAREST); st.bindFramebuffer(gl.READ_FRAMEBUFFER, null); r.setRenderTarget(null);
    };
    const troca = [], passa = (luzes, cena, mask, apaga) => {
      const c = r.clear; if (!apaga) r.clear = nada; sm.needsUpdate = true; for (const m of lista) if (m.layers.mask & mask) { const g = m.geometry, l = g.userData.leve; if (l) { troca.push(m, g); m.geometry = l; } }   // para a sombra basta a malha leve
      try { tudo.call(sm, luzes, cena, { layers: { mask } }); } finally { r.clear = c; for (let i = 0; i < troca.length; i += 2) troca[i].geometry = troca[i + 1]; troca.length = 0; }
    };
    /* frota espalhada pelo mundo: só entra na sombra se algum veículo estiver no trecho iluminado */
    const alcanca = (m, fr) => { if (!m.isInstancedMesh || m.frustumCulled || m.count > 80) return true; const A = m.instanceMatrix.array, g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const R0 = g.boundingSphere.radius + g.boundingSphere.center.length(), P = fr.planes; for (let j = 0; j < m.count; j++) { const b = j * 16, raio = R0 * Math.sqrt(A[b] * A[b] + A[b + 1] * A[b + 1] + A[b + 2] * A[b + 2]); let k = 0; while (k < 6 && P[k].normal.x * A[b + 12] + P[k].normal.y * A[b + 13] + P[k].normal.z * A[b + 14] + P[k].constant > -raio) k++; if (k > 5) return true; } return false; };
    /* a cópia da sombra troca o destino do desenho: no fim ele volta para onde estava, a tela ou a imagem do acabamento */
    sm.render = (luzes, cena, cam) => { const alvo = r.getRenderTarget(); try { sombreia(luzes, cena, cam); } finally { if (r.getRenderTarget() !== alvo) r.setRenderTarget(alvo); } };
    const sombreia = (luzes, cena, cam) => {
      if (!sm.enabled || !sm.needsUpdate || !luzes.length) return; if (luzes.length !== 1 || luzes[0] !== luz || S.simples) return tudo.call(sm, luzes, cena, cam);
      const sh = luz.shadow, t = R.agora(); lista = []; colhe(cena); let refaz = S.suja || !guarda || !sh.map || guarda.width !== sh.map.width, par = 0, anda = 0; const fr = sh.getFrustum();
      for (const m of lista) {
        let e = m._sb; const M = m.matrixWorld.elements, v = m.isInstancedMesh ? m.instanceMatrix.version + m.count * 1e5 : 0;
        if (!e) { e = m._sb = { b: new Float32Array(12), u: new Float32Array(12), v, vb: v, t: -1e9, k: 0, anda: m.isSkinnedMesh || !!m.userData.anda }; anota(M, e.u); anota(M, e.b); if (!refaz && !e.anda && (!m.frustumCulled || fr.intersectsObject(m))) refaz = true; }
        else {
          if (v !== e.v || longe(M, e.u, 1e-5)) { e.t = t; e.v = v; anota(M, e.u); }
          if (!e.anda && (e.v !== e.vb || longe(M, e.b, .004)) && !refaz && (!m.frustumCulled || fr.intersectsObject(m))) { e.k++; refaz = true; }
        }
        if (e.anda) anda++; else par++;
      }
      if (!refaz && par !== npar && t - ultima > 120) refaz = true;                        // apareceu ou sumiu alguma coisa parada
      if (!refaz && anda && t - ultima > 4000) { for (const m of lista) { const e = m._sb; if (e.anda && e.k < 4 && !m.isSkinnedMesh && t - e.t > 1500) { refaz = true; break; } } if (!refaz) ultima = t - 1500; }
      if (refaz) {
        par = 0; for (const m of lista) { const e = m._sb; e.anda = m.isSkinnedMesh || !!m.userData.anda || e.k > 3 || t - e.t < 900; e.vb = e.v; anota(m.matrixWorld.elements, e.b); m.layers.mask = m.layers.mask & ~FORA | (e.anda ? ANDA : PARADO); if (!e.anda) par++; }
        npar = par; ultima = t; S.refeitas++; passa(luzes, cena, PARADO, true); const mp = sh.map; if (!guarda || guarda.width !== mp.width || guarda.height !== mp.height) { if (guarda) guarda.dispose(); guarda = mp.clone(); if (mp.depthTexture) { const d = mp.depthTexture, n = new d.constructor(mp.width, mp.height, d.type); n.compareFunction = d.compareFunction; n.minFilter = d.minFilter; n.magFilter = d.magFilter; n.format = d.format; guarda.depthTexture = n; } r.initRenderTarget(guarda); } copia(mp, guarda); passa(luzes, cena, ANDA, false); limpo = false; S.suja = false;
      } else { for (const m of lista) { if (!(m.layers.mask & FORA) && !m._sb.anda) m.layers.mask |= PARADO; if (m._sb.anda) { if (alcanca(m, fr)) m.layers.mask |= ANDA; else m.layers.mask &= ~ANDA; } } if (!anda && limpo) { sm.needsUpdate = false; return; } copia(guarda, sh.map); passa(luzes, cena, ANDA, false); limpo = !anda; }
    };
    S.solta = () => { if (guarda) { guarda.dispose(); guarda = null; } S.suja = true; };
    return S;
  };
  /* antes de mostrar: compila tudo e manda cada malha para a placa, num quadradinho invisível, para nada travar na primeira visita */
  R.aquece = async (r, cena, cam, alvo = null) => {
    const vis = [], fru = []; cena.updateMatrixWorld(true); cena.traverse(o => { if (!o.visible) { o.visible = true; vis.push(o); } if (o.frustumCulled && (o.isMesh || o.isPoints)) { o.frustumCulled = false; fru.push(o); } });
    try { r.setRenderTarget(alvo); await Promise.race([r.compileAsync(cena, cam), new Promise(f => setTimeout(f, 6000))]); } catch (e) { /* compila no primeiro quadro */ }
    const fs = cena.children.filter(f => f.visible && !f.isLight), lotes = [[]]; let n = 0; for (const f of fs) { lotes[lotes.length - 1].push(f); f.traverse(() => n++); if (n > 60) { lotes.push([]); n = 0; } } if (alvo) { alvo.scissorTest = true; alvo.scissor.set(0, 0, 2, 2); } else { r.setScissorTest(true); r.setScissor(0, 0, 2, 2); }
    for (const l of lotes) { for (const f of fs) f.visible = l.includes(f); r.shadowMap.needsUpdate = true; r.setRenderTarget(alvo); r.render(cena, cam); await new Promise(f => setTimeout(f)); }
    if (alvo) { alvo.scissorTest = false; alvo.scissor.set(0, 0, alvo.width, alvo.height); } else r.setScissorTest(false); r.setRenderTarget(null); fs.forEach(f => { f.visible = true; }); vis.forEach(o => { o.visible = false; }); fru.forEach(o => { o.frustumCulled = true; }); r.shadowMap.needsUpdate = true;
  };
  /* detalhe na medida: a malha cheia vira a leve quando a diferença não chega a um ponto na tela; o que não chega a um ponto nem é desenhado */
  R.detalhes = (cena, V3) => {
    const l = [], frota = [], D = { tol: 1, lista: l }, c = new V3(); let i0 = 0;
    D.colhe = () => {
      l.length = frota.length = 0; cena.traverse(m => {
        if (!m.isMesh || m.isSkinnedMesh) return; if (m.frustumCulled === false) { const v = m.isInstancedMesh && m.geometry.userData.leve; if (v && m.instanceMatrix.count <= 80) { const e = { m, alta: m.geometry, leve: v, erro: m.geometry.userData.erro || 0, r: v.boundingSphere ? v.boundingSphere.radius + v.boundingSphere.center.length() : 1 }; l.push(e); frota.push(e); } return; } const g = m.geometry, u = g.userData || {}; if (!g.attributes.position) return; if (!g.boundingSphere) g.computeBoundingSphere(); if (m.isInstancedMesh && !u.leve) return;
        if (m.isInstancedMesh && !m.boundingSphere) m.computeBoundingSphere(); const b = m.isInstancedMesh ? m.boundingSphere : g.boundingSphere; if (!(b.radius >= 0)) return; l.push({ m, alta: u.leve ? g : null, leve: u.leve || null, erro: u.erro || 0, c: b.center, r: b.radius, malhas: m.isInstancedMesh });
      });
    };
    D.passo = (cam, alt, tudo) => {
      const k = alt / (2 * Math.tan(cam.fov * Math.PI / 360)), p = cam.position, n = tudo ? l.length : Math.ceil(l.length / 5);
      /* frota: vale o veículo mais próximo, e o que está fora da vista não é desenhado */
      const V = cam.matrixWorldInverse.elements, Q = cam.projectionMatrix.elements;
      for (const e of frota) {
        const m = e.m, A = m.instanceMatrix.array; let x = 0, ve = !!tudo; for (let j = 0; j < m.count; j++) {
          const b = j * 16, X = A[b + 12], Y = A[b + 13], Z = A[b + 14], z = Math.sqrt(A[b] * A[b] + A[b + 1] * A[b + 1] + A[b + 2] * A[b + 2]); if (z < .01) continue; const r = e.r * z, w = -(V[2] * X + V[6] * Y + V[10] * Z + V[14]); if (w < -r) continue;
          const px = V[0] * X + V[4] * Y + V[8] * Z + V[12], py = V[1] * X + V[5] * Y + V[9] * Z + V[13], q = Math.max(w, .1); if (Math.abs(px * Q[0] - Q[8] * w) > q + r * (Q[0] + 1) * 1.1 || Math.abs(py * Q[5] - Q[9] * w) > q + r * (Q[5] + 1) * 1.1) continue;
          ve = true; x = Math.max(x, z / Math.max(.2, w - r));
        }
        if (ve) m.layers.mask |= 1; else { m.layers.mask &= ~1; continue; } x *= k * e.erro; if (m.geometry === e.alta || m.geometry === e.leve) { if (x < D.tol) m.geometry = e.leve; else if (x > D.tol * 1.12) m.geometry = e.alta; }
      }
      for (let q = 0; q < n; q++) {
        if (i0 >= l.length) i0 = 0; const e = l[i0++], m = e.m, M = m.matrixWorld.elements, esc = Math.sqrt(Math.max(M[0] * M[0] + M[1] * M[1] + M[2] * M[2], M[4] * M[4] + M[5] * M[5] + M[6] * M[6]));
        if (e.alta && m.frustumCulled === false) continue;
        c.copy(e.c).applyMatrix4(m.matrixWorld); const u = k * esc / Math.max(.2, c.distanceTo(p) - e.r * esc);
        if (e.leve && (m.geometry === e.alta || m.geometry === e.leve)) { const x = e.erro * u; if (x < D.tol) m.geometry = e.leve; else if (x > D.tol * 1.12) m.geometry = e.alta; }
        if (!e.malhas) { if (e.r * u < .6) m.layers.mask &= ~1; else m.layers.mask |= 1; }
      }
    };
    return D;
  };
  /* mata, telhados e postes: um campo enorme vira vários talhões, para a câmera pular os que ela não vê e simplificar os distantes */
  R.talhoes = (M, T, lado = 80) => {
    const o = new T.Matrix4(), g = {}, pai = M.parent; for (let i = 0; i < M.count; i++) { M.getMatrixAt(i, o); const e = o.elements, k = Math.round(e[12] / lado) + "," + Math.round(e[14] / lado); (g[k] = g[k] || []).push(i); }
    const ks = Object.keys(g); if (ks.length < 2) { M.frustumCulled = true; M.computeBoundingSphere(); return [M]; } const cor = M.instanceColor && new T.Color();
    const l = ks.map(k => { const m = new T.InstancedMesh(M.geometry, M.material, g[k].length); g[k].forEach((i, j) => { M.getMatrixAt(i, o); m.setMatrixAt(j, o); if (cor) { M.getColorAt(i, cor); m.setColorAt(j, cor); } }); m.castShadow = M.castShadow; m.receiveShadow = M.receiveShadow; m.renderOrder = M.renderOrder; m.customDepthMaterial = M.customDepthMaterial; m.computeBoundingSphere(); m.boundingSphere.radius *= 1.1; pai.add(m); return m; });
    pai.remove(M); M.dispose(); return l;
  };
  return R;
})();
