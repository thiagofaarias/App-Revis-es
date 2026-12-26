/* Dentro da ilha: explorar as pistas (zoom + pintura) e reconstruir de memória. */
(() => {
  const FASES = ["aliq", "base", "cred", "pega"];

  /* Palco: imagem da ilha com zoom até um ponto e pintura ao redor dos pontos já descobertos. */
  function palco(id, cont, op = {}) {
    const vivo = window.Vivo && Vivo.ilha(cont, id, op); if (vivo) return vivo;
    cont.innerHTML = `<div class="cena"><img class="maq" src="${IMG("i-" + id + "-m")}" alt="" draggable="false"><img class="cor" src="${IMG("i-" + id)}" alt="Ilha de ${esc(D.nome(id))}" draggable="false"><div class="pontos"></div></div>`;
    const cena = $(".cena", cont), cor = $(".cor", cont), pts = $(".pontos", cont), pintados = [];
    let raioFinal = 0;
    const mascara = (ultimo = 1) => {
      const W = cena.offsetWidth || 600;
      const g = pintados.map((p, i) => { const r = W * .19 * (i === pintados.length - 1 ? ultimo : 1); return `radial-gradient(circle at ${p[0] * 100}% ${p[1] * 100}%,#000 ${r * .62}px,transparent ${r}px)`; });
      if (raioFinal) g.push(`radial-gradient(circle at 50% 50%,#000 ${raioFinal * .85}px,transparent ${raioFinal}px)`);
      const v = g.length ? g.join(",") : "linear-gradient(transparent,transparent)";
      cor.style.webkitMaskImage = v; cor.style.maskImage = v;
    };
    mascara();
    const anima = (f, ms, fim) => { if (CALMO.matches) { f(1); fim && fim(); return; } const t0 = performance.now(); (function q(t) { const x = Math.min(1, (t - t0) / ms), y = 1 - (1 - x) ** 3; f(y); x < 1 ? requestAnimationFrame(q) : fim && fim(); })(t0); };
    const api = {
      pos: n => PISTAS[id][n],
      zoom(p, z = 1.75) {
        if (!p) { cena.style.transform = ""; cont.classList.remove("perto"); return; }
        const W = cena.offsetWidth, H = cena.offsetHeight, lim = (v, m) => Math.max(-m, Math.min(m, v));
        cena.style.transform = `translate(${lim((.5 - p[0]) * W * z, W * .42)}px,${lim((.5 - p[1]) * H * z, H * .42)}px) scale(${z})`; cont.classList.add("perto"); Som.toca("zoom");
      },
      pinta(p, rapido) { if (pintados.some(q => q === p)) return; pintados.push(p); if (rapido) return mascara(); Som.toca("pinta"); anima(x => mascara(x), 620); },
      tudo(fim) { const W = cena.offsetWidth; anima(x => { raioFinal = 1 + W * .85 * x; mascara(); }, 1100, () => { cor.style.webkitMaskImage = cor.style.maskImage = "none"; fim && fim(); }); },
      pontos(l, aoTocar) {
        pts.innerHTML = l.map((x, i) => `<button class="ponto ${x.classe || ""}" style="left:${x.p[0] * 100}%;top:${x.p[1] * 100}%" data-i="${i}" aria-label="${esc(x.rotulo)}"><span>${x.txt ?? i + 1}</span></button>`).join("");
        pts.onclick = e => { const b = e.target.closest(".ponto"); if (b) aoTocar(+b.dataset.i); };
      },
      cont, cena
    };
    addEventListener("resize", function f() { if (!cont.isConnected) return removeEventListener("resize", f); if (cor.style.maskImage !== "none") mascara(); });
    return api;
  }

  window.palcoIlha = palco;

  /* ---- achados: tocar nos objetos da ilha rende uma curiosidade da lei ---- */
  function achados(id, cont) {
    const A = D.achados[id], ks = Object.keys(A), S = Estado.s; if (!(window.Vivo && Vivo.apto())) return null;
    cont.insertAdjacentHTML("beforeend", `<button class="ach-n" id="achn"></button><div class="ach" id="ach" role="status" hidden></div>`);
    const b = $("#achn"), c = $("#ach"), tem = () => S.ach[id] || []; let t = 0;
    const conta = () => b.textContent = `Achados ${tem().length}/${ks.length}`; conta();
    const abre = h => { c.innerHTML = h + `<button class="fx" aria-label="Fechar">✕</button>`; c.hidden = false; c.classList.remove("on"); void c.offsetWidth; c.classList.add("on"); };
    c.onclick = e => { if (e.target.closest(".fx")) c.hidden = true; };
    b.onclick = () => abre(`<b>Achados da ilha</b><p>Toque nos objetos. ${ks.length} deles guardam um detalhe da lei.</p><ul>${ks.map(k => tem().includes(k) ? `<li>${esc(A[k][0])}</li>` : `<li class="falta">Ainda escondido</li>`).join("")}</ul>`);
    return no => {
      const x = D.achado(id, no); if (!x) return; const novo = !tem().includes(x[0]);
      if (novo) { S.ach[id] = [...tem(), x[0]]; S.xp += 3; Estado.grava(); conta(); b.classList.remove("pisca"); void b.offsetWidth; b.classList.add("pisca"); }
      abre(`<b>${esc(x[1])}</b><p>${esc(x[2])}</p><cite>${esc(x[3])}</cite>`); clearTimeout(t); t = setTimeout(() => { if (c.isConnected) c.hidden = true; }, 11000);
    };
  }

  window.fichaHTML = r => !r.dna ? "" : `<dl class="ficha">
    <div><dt>Alíquota</dt><dd><b>${esc(r.dna.aliq[0])}</b>${esc(r.dna.aliq[1])} <cite>${esc(r.dna.aliq[2])}</cite></dd></div>
    <div><dt>Base de cálculo</dt><dd><b>${esc(r.dna.base[0])}</b>${esc(r.dna.base[1])} <cite>${esc(r.dna.base[2])}</cite></dd></div>
    <div><dt>Crédito de quem compra</dt><dd><b>${sinal(r.dna.cred[0])} ${D.sinal[r.dna.cred[0]].t}</b>${esc(r.dna.cred[1])} <cite>${esc(r.dna.cred[2])}</cite></dd></div>
    <div><dt>Crédito de quem vende</dt><dd>${esc(r.dna.forn[0])} <cite>${esc(r.dna.forn[1])}</cite></dd></div>
    <div><dt>Peculiaridade</dt><dd>${esc(r.dna.pega[0])} <cite>${esc(r.dna.pega[1])}</cite></dd></div></dl>`;

  /* ---- explorar ---- */
  window.explorar = id => {
    const r = D.por[id], P = r.pistas, ja = Estado.explorada(id), S = Estado.s;
    const j = Jogo.abre(topoJogo(r.ilha) + `<div class="palco" id="palco"></div><section class="cartao" id="cartao" aria-live="polite"></section>`, "tilha");
    j.style.setProperty("--c", r.cor);
    let acha = null; const pal = palco(id, $("#palco"), { pronta: ja, falhou: () => explorar(id), aoAchar: n => acha && acha(n) }); acha = achados(id, $("#palco")); const cart = $("#cartao"), vistas = new Set((S.vis[id] || []).filter(x => x !== "fim"));
    let atual = -1;
    P.forEach(p => { if (vistas.has(p[0])) pal.pinta(pal.pos(p[0]), true); });
    if (ja) pal.tudo();
    const pontos = () => { const prox = P.findIndex(p => !vistas.has(p[0])); pal.pontos(P.map((p, i) => ({ p: pal.pos(p[0]), rotulo: "Pista " + (i + 1) + (vistas.has(p[0]) ? ": " + p[2] : ""), classe: (i === atual ? "on " : "") + (vistas.has(p[0]) ? "visto" : i === prox ? "vez" : "") })), abre); };
    function inicio() {
      atual = -1; pal.zoom(null); pontos();
      if (ja) {
        const d = Math.round(Estado.dominio(id) * 100);
        const n = D.fundo[id].length, f = Math.min(n, S.fundo[id] || 0), labs = D.labs.filter(l => l.r === id), cs = D.casos.filter(c => c.r === id);
        cart.innerHTML = `<h2>${esc(r.nome)}</h2><p class="arts">LC 214/2025, ${esc(r.arts)}</p>
          <button class="desce" id="mer" data-t="enter"><img src="${IMG("ic-mergulho")}" alt=""><span><b>${!f ? "Mergulhar" : f >= n ? "Mergulhar de novo" : "Continuar o mergulho"}</b>${f >= n ? "Você já foi até o fundo" : `${f} de ${n} níveis da camada funda`}</span></button>
          <p class="lema">${esc(r.lema)}</p>${fichaHTML(r)}<p class="mnem"><b>Macete</b> ${esc(r.mnem)}</p>
          <div class="acoes">${r.dna ? `<button class="bt" id="rec">Reconstruir de memória</button>` : ""}<button class="bt ${r.dna ? "cl" : ""}" id="tre">Treinar esta ilha</button></div>
          ${labs.length + cs.length ? `<div class="mais">${labs.map(l => `<button data-lab="${l.id}"><small>Laboratório</small>${esc(l.t)}</button>`).join("")}${cs.map(c => `<button data-caso="${c.id}"><small>Caso</small>${esc(c.t)}</button>`).join("")}</div>` : ""}<p class="dica">Domínio: ${d}%. Toque nos números para rever as pistas e nos objetos para achar detalhes.</p>`;
        $("#mer").onclick = () => mergulhar(id); const mm = $(".mais", cart); if (mm) mm.onclick = e => { const b = e.target.closest("button"); if (b) b.dataset.lab ? abreLab(b.dataset.lab) : jogaCaso(b.dataset.caso); };
        const a = $("#rec"); if (a) a.onclick = () => reconstruir(id);
        $("#tre").onclick = () => tocar({ titulo: r.nome, itens: escolhe(Banco.todos().filter(q => (q.rs || [q.r]).includes(id)), 8), denovo: () => explorar(id) });
      } else {
        cart.innerHTML = `<h2>${esc(r.nome)}</h2><p class="arts">LC 214/2025, ${esc(r.arts)}</p><p class="lema">${esc(r.lema)}</p><p>São ${P.length} pistas. Cada uma pinta um pedaço da maquete.</p><div class="acoes"><button class="bt" id="vai" data-t="enter">${vistas.size ? "Continuar a exploração" : "Abrir a primeira pista"}</button></div>`;
        $("#vai").onclick = () => abre(Math.max(0, P.findIndex(p => !vistas.has(p[0]))));
      }
    }
    function abre(i) {
      const p = P[i]; atual = i; const xy = pal.pos(p[0]); pal.zoom(xy);
      if (!ja) pal.pinta(xy);
      if (!vistas.has(p[0])) { vistas.add(p[0]); S.vis[id] = [...(S.vis[id] || []), p[0]]; S.xp += 2; Estado.grava(); }
      pontos();
      const prox = P.findIndex(q => !vistas.has(q[0])), fim = prox < 0;
      cart.innerHTML = `<p class="dim">${D.dims[p[1]]}</p><h2>${esc(p[2])}</h2><p class="txt">${esc(p[3])}</p><p class="arts">${esc(p[4])}</p>
        <div class="acoes"><button class="bt" id="vai" data-t="enter arrowright">${ja ? "Ver a ficha" : !fim ? "Próxima pista" : r.dna ? "Agora de memória" : "Perguntas rápidas"}</button>${Estado.s.cfg.voz ? `<button class="bt cl" id="ouve">Ouvir</button>` : ""}</div>
        <p class="passos" aria-label="Pista ${vistas.size} de ${P.length}">${P.map(q => `<i class="${vistas.has(q[0]) ? "on" : ""}"></i>`).join("")}</p>`;
      const o = $("#ouve"); if (o) { o.onclick = () => Som.fala(p[2] + ". " + p[3]); Som.fala(p[2] + ". " + p[3]); }
      $("#vai").onclick = () => ja ? inicio() : !fim ? abre(prox) : r.dna ? reconstruir(id, true) : fecho(id);
    }
    inicio();
  };

  /* ---- reconstruir: escolher as peças certas entre peças de ilhas parecidas ---- */
  const IGUAIS = ["hotel", "bar", "agencia"];
  function pecas(id, fase) {
    const r = D.por[id];
    if (fase === "cred") return sorteia(Object.keys(D.sinal)).map(s => ({ t: D.sinal[s].c, s, ok: s === r.dna.cred[0], de: null }));
    const cand = [...D.vizinhos[id], ...sorteia(D.regimes.map(x => x.id))].filter((x, i, a) => x !== id && D.por[x].dna && a.indexOf(x) === i);
    const l = [{ t: r.dna[fase][0], ok: true }];
    for (const x of cand) {
      if (l.length > 3) break;
      const t = D.por[x].dna[fase][0];
      if (l.some(y => y.t === t) || (fase === "aliq" && IGUAIS.includes(id) && IGUAIS.includes(x)) || (fase === "aliq" && l.some(y => IGUAIS.includes(y.de) && IGUAIS.includes(x)))) continue;
      l.push({ t, ok: false, de: x });
    }
    return sorteia(l);
  }
  window.reconstruir = (id, primeira) => {
    const r = D.por[id];
    const j = Jogo.abre(topoJogo("Reconstruir: " + D.curto(id)) + `<div class="palco" id="palco"></div><section class="cartao" id="cartao" aria-live="polite"></section>`, "tilha");
    j.style.setProperty("--c", r.cor);
    const pal = palco(id, $("#palco"), { falhou: () => reconstruir(id, primeira) }), cart = $("#cartao"); let f = 0, erros = 0;
    const perg = { aliq: "Que alíquota vai no totem?", base: "O que vai na balança?", cred: "Como fica a cancela de quem compra?", pega: "Qual é a peculiaridade desta ilha?" };
    function passo() {
      if (f >= FASES.length) return pronto();
      const fase = FASES[f], alvo = r.pistas.filter(p => p[1] === fase).map(p => pal.pos(p[0])); if (!alvo.length && pal.pos(fase)) alvo.push(pal.pos(fase)); let errou = false;
      const foco = alvo[0] || [.5, .5];
      pal.pontos([{ p: foco, rotulo: D.dims[fase], txt: "?", classe: "vez" }], () => 0); pal.zoom(foco, 1.35);
      const ops = pecas(id, fase);
      cart.innerHTML = `<p class="dim">${D.dims[fase]}</p><h2>${perg[fase]}</h2><div class="pecas">${ops.map((o, i) => `<button data-i="${i}" data-t="${i + 1}">${o.s ? sinal(o.s) : ""}<span>${esc(o.t)}</span></button>`).join("")}</div><p class="eco" id="eco"></p><p class="passos">${FASES.map((_, i) => `<i class="${i < f ? "on" : ""}"></i>`).join("")}</p>`;
      $(".pecas", cart).onclick = e => {
        const b = e.target.closest("button"); if (!b || b.disabled) return; const o = ops[+b.dataset.i];
        if (o.ok) {
          b.classList.add("ok"); $$(".pecas button", cart).forEach(x => x.disabled = true);
          Estado.marca(id, fase, !errou, .4); Estado.s.xp += errou ? 2 : 8; Estado.grava();
          alvo.forEach(p => pal.pinta(p)); Som.toca("certo"); f++; setTimeout(passo, CALMO.matches ? 500 : 950);
        } else {
          errou = true; erros++; b.classList.add("ng"); b.disabled = true; Som.toca("errado");
          if (o.de) Estado.confunde(id, o.de);
          $("#eco").innerHTML = o.de ? `Essa peça é da <b>${esc(D.por[o.de].ilha)}</b> (${esc(D.nome(o.de).toLowerCase())}). Tente outra.` : "Não é essa. Lembre do macete e tente outra.";
        }
      };
    }
    function pronto() {
      pal.zoom(null); pal.pontos([], () => 0); pal.tudo();
      Estado.s.rec[id] = Math.max(Estado.s.rec[id] || 0, 4 - Math.min(4, erros)); Estado.grava(); Som.toca("vitoria");
      setTimeout(() => { Som.toca("carimbo"); pal.cont.insertAdjacentHTML("beforeend", `<div class="carimbo"><span>${erros ? "Reconstruída" : "Sem nenhum erro"}</span><b>${esc(D.curto(id))}</b></div>`); }, CALMO.matches ? 0 : 750);
      cart.innerHTML = `<h2>${erros ? "Ilha reconstruída" : "Perfeito, de primeira"}</h2>${fichaHTML(r)}<p class="mnem"><b>Macete</b> ${esc(r.mnem)}</p><div class="acoes"><button class="bt" id="vai" data-t="enter">${primeira ? "Fechar com 3 perguntas" : "Voltar ao mapa"}</button></div>`;
      $("#vai").onclick = () => primeira ? fecho(id) : Jogo.fecha();
    }
    passo();
  };
  function fecho(id) {
    if (!Estado.explorada(id)) { Estado.s.vis[id] = [...(Estado.s.vis[id] || []), "fim"]; Estado.grava(); }
    const l = Banco.todos().filter(q => q.r === id && q.tipo !== "duelo");
    const it = [1, 1, 2].map((n, i) => sorteia(l.filter(q => q.n === n))[i % 2]).filter(Boolean);
    const itens = [...new Set([...it, ...sorteia(l)])].slice(0, 3);
    tocar({ titulo: D.nome(id), itens, fimTxt: "Ilha no mapa" });
  }
})();
