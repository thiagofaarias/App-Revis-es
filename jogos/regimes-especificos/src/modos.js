/* Linha do tempo, casos com decisões e os cartões de sim ou não. */
(() => {
  /* ---------- linha do tempo 2027 a 2033 ---------- */
  window.linhaTempo = () => {
    const T = D.tempo, j = Jogo.abre(topoJogo("Linha do tempo") + `<div class="palco" id="palco"></div><section class="cartao" id="cartao"></section>`, "tilha ttempo"), cart = $("#cartao"); let si = 0, a = 0, rel = null;
    const v = mesaOuBarras($("#palco"), { larg: 1.02, meia: 5.5, falhou: linhaTempo, aoTocar: k => { para(); vai(+k.slice(1)); } });
    const para = () => { clearInterval(rel); rel = Jogo.rel = null; const b = $("#toca"); if (b) b.textContent = "Passar os anos"; };
    function pinta() {
      const s = T.series[si], mn = s.min || 0, mx = Math.max(...s.v), cor = D.por[s.r].cor; j.style.setProperty("--c", cor);
      v.mostra(T.anos.map((ano, i) => ({ x: (i - 3) * 1.42, nome: String(ano), itens: [{ id: "a" + i, h: s.v[i] ? .18 + (s.v[i] - mn) / (mx - mn) * 3.2 : .03, cor: i === a ? "#ffc93c" : cor, txt: "", val: T.fmt(s, s.v[i]), brilha: i === a, forte: i === a }] })));
    }
    function vai(i) { a = i; Som.toca("tique"); pinta(); texto(); }
    function texto() {
      const s = T.series[si], ano = T.anos[a], ant = a ? s.v[a] - s.v[a - 1] : 0, dif = Math.round(Math.abs(ant) * 100) / 100;
      $("#ano").innerHTML = `<h2>${ano}: ${esc(T.fmt(s, s.v[a]))}</h2><p>${!a ? "Primeiro ano." : !dif ? "Igual ao ano anterior." : `${ant > 0 ? "Subiu" : "Caiu"} ${String(dif).replace(".", ",")} ${dif === 1 ? "ponto" : "ponto" + (dif > 1 ? "s" : "")} em relação a ${ano - 1}.`}</p><ul class="marcos">${(T.marcos[ano] || []).map(m => `<li>${esc(m)}</li>`).join("")}</ul>`;
      $$("#anos button").forEach((b, i) => b.setAttribute("aria-pressed", i === a));
    }
    function tudo() {
      const s = T.series[si];
      cart.innerHTML = `<div class="chips" id="ser" role="group" aria-label="O que mostrar">${T.series.map((x, i) => `<button data-i="${i}" aria-pressed="${i === si}">${esc(x.nome)}</button>`).join("")}</div><p class="lema">${esc(s.titulo)}</p><div class="seg anos" id="anos">${T.anos.map((x, i) => `<button data-i="${i}">${x}</button>`).join("")}</div><div id="ano" aria-live="polite"></div><p class="mnem">${esc(s.diz)}</p><p class="arts">${esc(s.art[0].toUpperCase() + s.art.slice(1))}${s.min ? ". O gráfico começa em 9,6% para a diferença aparecer." : ""}</p>
        <div class="acoes"><button class="bt" id="toca" data-t="enter">Passar os anos</button><button class="bt cl" id="des">Desafio</button></div>`;
      $("#ser").onclick = e => { const b = e.target.closest("button"); if (b) { para(); si = +b.dataset.i; Som.toca("toque"); pinta(); tudo(); $("#ser [aria-pressed=true]").focus({ preventScroll: true }); } };
      $("#anos").onclick = e => { const b = e.target.closest("button"); if (b) { para(); vai(+b.dataset.i); } };
      $("#toca").onclick = () => { if (rel) return para(); $("#toca").textContent = "Parar"; vai(0); rel = Jogo.rel = setInterval(() => { if (!$("#toca")) return clearInterval(rel); a < 6 ? vai(a + 1) : para(); }, 1300); };
      $("#des").onclick = () => { para(); desafioTempo(); }; texto();
    }
    pinta(); tudo();
  };
  window.desafioTempo = () => tocar({ titulo: "Desafio dos anos", itens: escolhe(Banco.grupo("t:"), 8, { mistura: false }), denovo: desafioTempo });

  /* ---------- casos ---------- */
  window.casos = () => {
    const S = Estado.s;
    Jogo.abre(topoJogo("Casos") + `<div class="final largo"><h2>Escolha um caso</h2><p>Uma história, três ou quatro decisões. A câmera mostra na ilha onde está a regra.</p><div class="pares ilhasgrid">${D.casos.map((c, i) => `<button data-i="${i}">${ilhaCor(c.r)}<b>${esc(c.t)}</b><small>${S.caso[c.id] === undefined ? esc(D.nome(c.r)) : S.caso[c.id] === c.p.length ? "Resolvido sem erro" : `${S.caso[c.id]} de ${c.p.length} decisões certas`}</small></button>`).join("")}</div></div>`, "tfim");
    $(".pares").onclick = e => { const b = e.target.closest("button"); if (b) jogaCaso(D.casos[+b.dataset.i].id); };
  };
  window.jogaCaso = (id, de = 0) => {
    const C = D.casos.find(c => c.id === id), r = D.por[C.r], S = Estado.s, j = Jogo.abre(topoJogo("Caso: " + C.t) + `<div class="palco" id="palco"></div><section class="cartao" id="cartao" aria-live="polite"></section>`, "tilha tcaso"); j.style.setProperty("--c", r.cor);
    let i = de, certas = 0; const pal = palcoIlha(C.r, $("#palco"), { pronta: true, falhou: () => jogaCaso(id, i) }), cart = $("#cartao"); pal.tudo(); const topo = () => { cart.scrollTop = 0; j.scrollTop = 0; };
    function abre() { cart.innerHTML = `<p class="dim">${esc(r.nome)}</p><h2>${esc(C.t)}</h2><p class="txt">${esc(C.cena)}</p><div class="acoes"><button class="bt" id="vai" data-t="enter">Primeira decisão</button></div>`; Som.fala(C.cena); $("#vai").onclick = passo; }
    function passo() {
      const p = C.p[i], xy = pal.pos(p.foco); Som.cala(); pal.zoom(xy, 1.5);
      cart.innerHTML = `<p class="dim">Decisão ${i + 1} de ${C.p.length}</p><details class="cena-t"><summary>Reler a história</summary><p>${esc(C.cena)}</p></details><h2>${esc(p.q)}</h2><div class="pecas">${p.o.map((o, k) => `<button data-k="${k}" data-t="${k + 1}"><span>${esc(o)}</span></button>`).join("")}</div><div id="fb"></div><p class="passos">${C.p.map((_, k) => `<i class="${k <= i ? "on" : ""}"></i>`).join("")}</p>`; topo(); Som.fala(p.q);
      $(".pecas", cart).onclick = e => {
        const b = e.target.closest("button"); if (!b || b.disabled) return; const ok = +b.dataset.k === p.a; if (ok) certas++; $$(".pecas button", cart).forEach((x, k) => { x.disabled = true; if (k === p.a) x.classList.add("ok"); }); if (!ok) b.classList.add("ng");
        Som.toca(ok ? "certo" : "errado"); Estado.responde(Banco.pega("h:" + p.id), ok);
        $("#fb").innerHTML = `<div class="fb ${ok ? "ok" : "ng"}"><h3>${ok ? "Isso" : "Resposta: " + esc(p.o[p.a])}</h3><p>${esc(p.e)}</p></div><div class="acoes"><button class="bt" id="vai" data-t="enter arrowright">${i + 1 < C.p.length ? "Próxima decisão" : "Fechar o caso"}</button></div>`;
        const q = $("#vai"); q.onclick = () => { i++; i < C.p.length ? passo() : fim(); }; q.focus({ preventScroll: true }); $("#fb").scrollIntoView({ block: "nearest", behavior: CALMO.matches ? "auto" : "smooth" });
      };
    }
    function fim() {
      pal.zoom(null); pal.festa && pal.festa(); Som.toca("vitoria"); S.caso[id] = Math.max(S.caso[id] || 0, certas); Estado.grava(); const prox = D.casos.find(c => S.caso[c.id] === undefined);
      cart.innerHTML = `<h2>${certas} de ${C.p.length} decisões</h2><p class="lema">${esc(C.fim)}</p><dl class="ficha">${C.p.map(p => `<div><dt>${esc(p.q)}</dt><dd><b>${esc(p.o[p.a])}</b>${esc(p.e)}</dd></div>`).join("")}</dl><div class="acoes">${prox ? `<button class="bt" id="vai" data-t="enter">Próximo caso</button>` : ""}<button class="bt cl" id="li">Todos os casos</button></div>`; topo();
      if (prox) $("#vai").onclick = () => jogaCaso(prox.id); $("#li").onclick = casos;
    }
    de ? passo() : abre();
  };

  /* ---------- sim ou não: arraste o cartão ---------- */
  window.baralhos = () => {
    Jogo.abre(topoJogo("Sim ou não") + `<div class="final largo"><h2>Escolha a pergunta</h2><p>Arraste o cartão para o lado da resposta. No teclado, use as setas.</p><div class="pares tresc">${D.baralhos.map(b => { const f = b.l.filter((_, i) => (Estado.s.box["p:" + b.id + (i + 1)] || [0])[0] > 0).length; return `<button data-i="${b.id}"><img class="ib" src="${IMG("ic-entra")}" alt=""><b>${esc(b.nome)}</b><small>${f ? `${f} de ${b.l.length} cartões certos` : plural(b.l.length, "situação", "situações")}</small></button>`; }).join("")}</div></div>`, "tfim");
    $(".pares").onclick = e => { const b = e.target.closest("button"); if (b) jogaBaralho(b.dataset.i); };
  };
  window.jogaBaralho = id => {
    const B = D.baralhos.find(b => b.id === id), l = sorteia(escolhe(Banco.grupo("p:" + id), 10)), erros = []; let i = 0, certas = 0, seq = 0, trava = false;
    const j = Jogo.abre(topoJogo(B.nome, `<div class="barra"><i></i></div><span class="conta" id="conta"></span>`) + `<div class="arena t-monte"><p class="perg">${esc(B.nome)}</p><div class="monte" id="monte"></div><div class="lados"><button class="nao" data-r="0" data-t="arrowleft 2">${B.nao}</button><button class="sim" data-r="1" data-t="arrowright 1">${B.sim}</button></div><p class="rastro" id="rastro" aria-live="polite"></p></div>`, "tsessao tcartas");
    const monte = $("#monte");
    function mostra() {
      $(".barra i", j).style.width = i / l.length * 100 + "%"; $("#conta").textContent = `${i + 1}/${l.length}`; trava = false; $$(".lados button").forEach(b => b.disabled = false);
      const it = l[i]; monte.innerHTML = [2, 1].filter(k => i + k < l.length).map(k => `<div class="naipe tras t${k}"></div>`).join("") + `<div class="naipe frente" id="fr"><div class="cara"><span class="lado sim">${B.sim}</span><span class="lado nao">${B.nao}</span><small>${esc(D.nome(it.r))}</small><p>${esc(it.t)}</p></div><div class="verso"></div></div>`;
      const f = $("#fr"); let x0 = null, dx = 0; Som.fala(it.t);
      const poe = () => { f.style.transform = `translateX(${dx}px) rotate(${dx * .05}deg)`; f.style.setProperty("--s", Math.max(0, Math.min(1, dx / 90))); f.style.setProperty("--n", Math.max(0, Math.min(1, -dx / 90))); };
      f.onpointerdown = e => { if (trava) return; x0 = e.clientX; f.setPointerCapture(e.pointerId); f.classList.add("mao"); };
      f.onpointermove = e => { if (x0 === null) return; dx = e.clientX - x0; poe(); };
      f.onpointerup = f.onpointercancel = e => { if (x0 === null) return; x0 = null; f.classList.remove("mao"); if (e.type === "pointerup" && Math.abs(dx) > 90) return julga(dx > 0); dx = 0; poe(); };
    }
    function julga(sim) {
      if (trava) return; trava = true; const it = l[i], ok = sim === it.a, f = $("#fr"); $$(".lados button").forEach(b => b.disabled = true); Estado.responde(it, ok); Som.toca(ok ? "certo" : "errado"); if (ok) { certas++; seq++; } else { seq = 0; erros.push(it); }
      if (ok) {
        f.classList.add(sim ? "voa-s" : "voa-n"); f.style.transform = ""; $("#rastro").innerHTML = `<b>${seq > 2 ? seq + " seguidas." : "Certo."}</b> ${esc(it.e)}`; setTimeout(prox, CALMO.matches ? 700 : 620);
      } else {
        f.style.transform = ""; $("#rastro").textContent = ""; $(".verso", f).innerHTML = `<b>${it.a ? B.sim : B.nao}</b><p>${esc(it.e)}</p><button class="bt" id="seg" data-t="enter arrowright arrowleft">Entendi</button>`; f.classList.add("vira"); f.onpointerdown = null; $("#seg").onclick = prox; setTimeout(() => $("#seg") && $("#seg").focus({ preventScroll: true }), 60);
      }
    }
    function prox() { if (!monte.isConnected) return; i++; i < l.length ? mostra() : fim(); }
    $(".lados").onclick = e => { const b = e.target.closest("button"); if (b && !b.disabled) julga(b.dataset.r === "1"); };
    function fim() {
      Som.toca("vitoria"); const px = proximo();
      Jogo.abre(topoJogo(B.nome) + `<div class="final">${capi(certas / l.length >= .6 ? "feliz" : "pensa", "grande")}<h2>${certas} de ${l.length}</h2><p>${erros.length ? "O que escapou volta na revisão." : "Baralho limpo."}</p><div class="acoes"><button class="bt" id="px" data-t="enter">${esc(px.botao)}</button><button class="bt cl" id="dn">De novo</button><button class="bt cl" id="ou">Outro baralho</button></div>${erros.length ? `<h3>Para reler</h3><ul class="reler">${erros.map(e => `<li><b>${esc(e.t)}</b> ${e.a ? B.sim : B.nao}. ${esc(e.e)}</li>`).join("")}</ul>` : ""}</div>`, "tfim");
      $("#px").onclick = px.vai; $("#dn").onclick = () => jogaBaralho(id); $("#ou").onclick = baralhos;
    }
    mostra();
  };
})();
