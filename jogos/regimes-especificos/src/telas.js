/* Telas fixas: mapa, treinos, quadro comparativo e progresso. */
(() => {
  const tela = $("#tela");
  const POS = {                                         // [x%, linha] por largura de tela
    largo: { w: 25.5, alt: .2, ids: { fin: [1, 0], saude: [25, .12], prog: [49, 0], comb: [73.5, .1], imov: [-2, 1.02], hotel: [17.6, 1.12], centro: [37.2, 1.0], coop: [56.8, 1.1], dipl: [76, 1.0], bar: [2, 2.1], agencia: [25.5, 2.18], transp: [49.5, 2.06], saf: [73, 2.12] } },
    medio: { w: 38, alt: .31, ids: { fin: [-1, 0], saude: [31, .12], prog: [63, 0], comb: [12, 1.05], centro: [48, 1.1], imov: [-1, 2.1], hotel: [31, 2.2], coop: [63, 2.1], bar: [12, 3.15], agencia: [48, 3.2], transp: [-1, 4.2], saf: [31, 4.3], dipl: [63, 4.2] } },
    fino: { w: 57, alt: .47, ids: { hotel: [-5, 0], bar: [47, .35], agencia: [-5, 1.0], imov: [47, 1.35], saude: [-5, 2.0], prog: [47, 2.35], fin: [-5, 3.0], comb: [47, 3.35], transp: [-5, 4.0], coop: [47, 4.35], saf: [-5, 5.0], dipl: [47, 5.35], centro: [18, 6.2] } }
  };
  function mapa() {
    const px = window.proximo();
    tela.className = "tmapa";
    tela.innerHTML = `<div class="mar" id="mar"><div class="arq" id="arq">${D.ordem.map(id => { const r = D.por[id], e = Estado.explorada(id), dom = Math.round(Estado.dominio(id) * 100); return `<a class="ilha${id === px.alvo ? " alvo" : ""}" id="m-${id}" href="#ilha-${id}" style="--c:${r.cor}" aria-label="${esc(r.nome)}, ${e ? "domínio " + dom + "%" : "ainda não explorada"}">${ilhaImg(id)}<span class="rot"><b>${esc(D.curto(id))}</b>${e ? `<i class="med"><i style="width:${dom}%"></i></i><i class="med az"><i style="width:${Math.min(100, (Estado.s.fundo[id] || 0) / D.fundo[id].length * 100)}%"></i></i>` : ""}</span></a>`; }).join("")}<img class="barco" id="barco" src="${IMG("ic-barco")}" alt="" hidden></div></div>
      <aside class="guia">${capi("ola")}<div><p>${esc(px.diz)}</p><button class="bt" id="px" data-t="enter">${esc(px.botao)}</button></div></aside>`;
    $("#px").onclick = px.vai;
    const mar = $("#mar"); vivo3 = window.Vivo && Vivo.apto() ? (mar.classList.add("ao-vivo"), Vivo.mapa(mar, px.alvo, id => { location.hash = "ilha-" + id; })) : null;
    if (vivo3) $("#arq").onclick = e => { const a = e.target.closest(".ilha"); if (a) { e.preventDefault(); vivo3.abre(a.id.slice(2)); } }; else arruma(px.alvo);
  }
  let vivo3 = null;
  function arruma(alvo) {
    const a = $("#arq"); if (!a || vivo3) return; const W = a.clientWidth, L = W >= 900 ? POS.largo : W >= 560 ? POS.medio : POS.fino, passo = W * L.alt; let H = 0;
    for (const id in L.ids) { const [x, l] = L.ids[id], el = $("#m-" + id); el.style.width = L.w + "%"; el.style.left = x + "%"; el.style.top = l * passo + "px"; el.style.zIndex = Math.round(l * 10) + 1; H = Math.max(H, l * passo + W * L.w / 100 * .78); }
    a.style.height = H + 34 + "px";
    const al = alvo || (arruma.alvo), b = $("#barco"); arruma.alvo = al;
    if (al && L.ids[al]) { const [x, l] = L.ids[al]; b.hidden = false; b.style.width = L.w * .27 + "%"; b.style.left = Math.max(1, x + L.w * .06) + "%"; b.style.top = l * passo + W * L.w / 100 * .5 + "px"; b.style.zIndex = Math.round(l * 10) + 2; }
  }
  new ResizeObserver(() => arruma()).observe(tela);

  function treinos() {
    tela.className = "tlista"; const v = Estado.vencidos().map(Banco.pega).filter(Boolean).length;
    const px = proximo(), S = Estado.s, soma = o => Object.values(o).reduce((a, b) => a + b, 0), fd = D.ordem.reduce((a, id) => a + Math.min(D.fundo[id].length, S.fundo[id] || 0), 0);
    const G = [
      ["Aprofundar", "Entender o detalhe da lei", [
        ["mergulho", "Mergulho", fd ? `${fd} de ${D.fundoItens.length} níveis visitados` : "Desça na camada funda de cada ilha", escolheMergulho],
        ["lab", "Laboratório", "Mexa nos números e veja a conta montar em blocos", laboratorio],
        ["tempo", "Linha do tempo", "De 2027 a 2033, ano por ano", linhaTempo],
        ["casos", "Casos", `Uma história, várias decisões. ${Object.keys(S.caso).length} de ${D.casos.length} resolvidos`, casos],
        ["lacunas", "Letra da lei", "Complete o artigo com a palavra que a banca troca", () => treinoTipo("lac", "Letra da lei", 8)]]],
      ["Diferenciar", "Separar um regime do outro", [
        ["duelo", "Duelo de sósias", "A regra é de um, do outro ou dos dois?", escolheDuelo],
        ["entra", "Sim ou não", "Arraste: contribui, sai da base, incide?", baralhos],
        ["triagem", "Triagem no porto", "Em que ilha a situação desembarca?", () => treinoTipo("tri", "Triagem no porto", 10)],
        ["cancela", "Cancela do crédito", "Quem comprou credita?", () => treinoTipo("cred", "Cancela do crédito", 10)],
        ["auditoria", "Auditoria fiscal", "Ache a linha errada do documento", () => auditoria(6)]]],
      ["Testar", "Medir e fixar", [
        ["revisao", "Revisão do dia", v ? plural(v, "cartão vence hoje", "cartões vencem hoje") : "Nada vencido. Abre um treino misto", revisao],
        ["reconstruir", "Reconstruir de memória", "Monte a ilha sem consultar", escolheRec],
        ["relampago", "Relâmpago", "Sessenta segundos, uma atrás da outra", relampago],
        ["prova", "Prova", "C/E com desconto, A a E ou misturada", prova]]]
    ];
    tela.innerHTML = `<h2>Treinos</h2><section class="agora">${capi("ola")}<div><h3>Recomendado agora</h3><p>${esc(px.diz)}</p><button class="bt" id="px" data-t="enter">${esc(px.botao)}</button></div></section>${G.map(([t, d, l], g) => `<section class="grupo"><h3>${t} <small>${d}</small></h3><div class="modos">${l.map(([ic, n, x], i) => `<button data-g="${g}" data-i="${i}"><img src="${IMG("ic-" + ic)}" alt=""><span><b>${n}</b>${esc(x)}</span></button>`).join("")}</div></section>`).join("")}`;
    $("#px").onclick = px.vai; $$(".modos").forEach(m => m.onclick = e => { const b = e.target.closest("button"); if (b) { Som.toca("toque"); G[+b.dataset.g][2][+b.dataset.i][3](); } });
  }

  /* ---- quadro ---- */
  let visao = "regua", tapa = false;
  const tok = (id, t, x = "") => `<button class="tok" data-ir="${id}" style="--c:${D.por[id].cor}">${ilhaCor(id)}<span>${esc(t)}${x ? `<small>${esc(x)}</small>` : ""}</span></button>`;
  function regua() {
    const f = [
      [100, "Cheia, sem redução", [["prog", "Apostas e loterias"], ["dipl", "Embaixadas", "pagam e pedem reembolso"]]],
      [70, "Redução de 30%", [["saude", "Plano de pet"]]],
      [60, "Redução de 40%", [["hotel", "Hotel e parques", "inclui aluguel de até 90 dias"], ["bar", "Bares e restaurantes"], ["agencia", "Agência de turismo", "a mesma do hotel"], ["transp", "Transporte entre cidades", "e aéreo regional"]]],
      [50, "Redução de 50%", [["imov", "Venda de imóvel"]]],
      [40, "Redução de 60%", [["saude", "Plano de saúde de gente"]]],
      [30, "Redução de 70%", [["imov", "Aluguel de imóvel"]]],
      [0, "Nada a pagar", [["transp", "Trem e barca urbanos", "redução de 100%"], ["coop", "Cooperativa com associado", "alíquota zero"]]]
    ];
    return `<p class="intro">A barra é o que sobra do imposto depois da redução. Os três do fim não usam redução.</p><div class="regua">${f.map(([p, n, l]) => `<div class="faixa"><div class="cano"><i style="width:${p}%"></i><b>${esc(n)}</b></div><div class="toks">${l.map(x => tok(...x)).join("")}</div></div>`).join("")}
      <div class="faixa fora"><div class="cano"><b>Número próprio, sem redução</b></div><div class="toks">${tok("comb", "Combustíveis", "R$ por litro, igual no país")}${tok("fin", "Serviços financeiros", "de 10,85% em 2027 a 12,50% em 2033")}${tok("saf", "SAF", "6% = 4 + 1 + 1")}</div></div></div>`;
  }
  function cancelas() {
    const g = [["no", [["hotel", "Hotel e parques", "salvo companhia aérea por obrigação legal"], ["bar", "Bares e restaurantes"], ["prog", "Apostas e loterias"], ["saude", "Planos de saúde", "salvo o dos empregados por convenção coletiva; pet nunca"], ["saf", "SAF", "salvo direitos desportivos de atleta"]]],
      ["yes", [["agencia", "Agência de turismo", "sobre a intermediação"], ["imov", "Bens imóveis", "regra geral; cuidado com a transição da incorporação"], ["coop", "Cooperativas", "associado transfere os créditos"]]],
      ["cond", [["comb", "Combustíveis", "revenda não, uso próprio sim"], ["transp", "Transporte", "entre cidades sim; urbano e avião regional não"], ["fin", "Serviços financeiros", "tarifa e seguro sim; previdência complementar não"]]],
      ["ree", [["dipl", "Embaixadas", "reembolso com reciprocidade"]]]];
    return `<p class="intro">Quem compra pode creditar? É o que mais separa regimes com a mesma alíquota.</p><div class="cancelas">${g.map(([s, l]) => `<section class="c-${s}"><h3>${sinal(s)} ${D.sinal[s].c}</h3><div class="toks">${l.map(x => tok(...x)).join("")}</div></section>`).join("")}</div>`;
  }
  function bases() {
    const g = [["Quantidade", "Não é dinheiro, é litro", [["comb", "Combustíveis", "litro, kg ou m³"]]],
      ["Valor menos alguma coisa", "A base leva desconto", [["fin", "Serviços financeiros", "menos captação e perdas"], ["saude", "Planos de saúde", "menos consultas e reembolsos"], ["prog", "Apostas", "menos prêmios e destinações legais"], ["imov", "Bens imóveis", "menos redutor de ajuste e redutor social"], ["agencia", "Agência de turismo", "menos o repasse, mais a comissão de terceiros"], ["bar", "Bares e restaurantes", "menos gorjeta de até 15%"]]],
      ["Valor da operação", "Sem desconto especial", [["hotel", "Hotel e parques", "diária ou ingresso"], ["transp", "Transporte", "passagem"]]],
      ["Tudo que entrou no caixa", "Regime de caixa, mensal", [["saf", "SAF", "inclui sócio-torcedor e transferência de atleta"]]],
      ["Outra lógica", "Não se compara pela base", [["coop", "Cooperativas", "zero na operação com o associado"], ["dipl", "Embaixadas", "devolve o que foi pago"]]]];
    return `<p class="intro">O que vai na balança de cada ilha.</p><div class="cancelas">${g.map(([t, d, l]) => `<section><h3>${t}</h3><p class="dica">${d}</p><div class="toks">${l.map(x => tok(...x)).join("")}</div></section>`).join("")}</div>`;
  }
  function tabela() {
    return `<p class="intro">Tudo em uma folha. Ligue "Esconder respostas" e toque em cada quadro para conferir.</p><div class="rolagem"><table class="mestre"><thead><tr><th>Regime</th><th>Alíquota</th><th>Base</th><th>Crédito de quem compra</th><th>Crédito de quem vende</th><th>Peculiaridade</th></tr></thead><tbody>${D.regimes.map(r => `<tr><th style="--c:${r.cor}">${esc(r.nome)}<small>${esc(r.arts)}</small></th><td><span>${esc(r.dna.aliq[0])}</span></td><td><span>${esc(r.dna.base[0])}</span></td><td><span>${sinal(r.dna.cred[0])} ${esc(r.dna.cred[1])}</span></td><td><span>${esc(r.dna.forn[0])}</span></td><td><span>${esc(r.dna.pega[0])}</span></td></tr>`).join("")}</tbody></table></div>`;
  }
  function comuns() {
    return `<p class="intro">Regras que atravessam mais de uma ilha.</p><div class="comuns">${D.centro.pistas.map(p => `<section><h3>${esc(p[2])}</h3><p>${esc(p[3])}</p><p class="arts">${esc(p[4])}</p></section>`).join("")}<section><h3>Macetes de cada ilha</h3><ul>${D.regimes.map(r => `<li><b>${esc(r.nome)}</b> ${esc(r.mnem)}</li>`).join("")}</ul></section></div>`;
  }
  function quadro() {
    tela.className = "tlista larga"; const V = { regua: ["Alíquotas", regua], cancelas: ["Crédito", cancelas], bases: ["Base", bases], tabela: ["Tabela", tabela], comuns: ["Comuns", comuns] };
    tela.innerHTML = `<h2>Quadro comparativo</h2><div class="ctrl"><div class="seg" id="vis">${Object.keys(V).map(k => `<button data-v="${k}" aria-pressed="${k === visao}">${V[k][0]}</button>`).join("")}</div>${visao === "comuns" ? "" : `<label class="so"><input type="checkbox" id="tapa" ${tapa ? "checked" : ""}> Esconder respostas</label>`}</div><div class="quadro v-${visao}${tapa ? " tapado" : ""}" id="qd">${V[visao][1]()}</div>`;
    $("#vis").onclick = e => { const b = e.target.closest("button"); if (b) { visao = b.dataset.v; quadro(); $(`#vis [data-v=${visao}]`).focus(); } };
    const t = $("#tapa"); if (t) t.onchange = () => { tapa = t.checked; $("#qd").classList.toggle("tapado", tapa); $$(".aberto").forEach(x => x.classList.remove("aberto")); };
    $("#qd").onclick = e => { const c = e.target.closest(".mestre td, .tok"); if (!c) return; if (tapa && !c.classList.contains("aberto")) { c.classList.add("aberto"); return; } if (c.dataset.ir) location.hash = "ilha-" + c.dataset.ir; };
  }

  /* ---- progresso ---- */
  function progresso() {
    const S = Estado.s, dm = ["aliq", "base", "cred", "pega"], pt = patente(); tela.className = "tlista larga";
    const par = Object.entries(S.conf).filter(x => x[1] >= 1).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => [x[0].split("+"), x[1]]).filter(([p]) => p.every(q => D.por[q] && D.por[q].dna));
    const nv = v => v >= .8 ? 4 : v >= .55 ? 3 : v >= .3 ? 2 : v > 0 ? 1 : 0;
    const total = Object.values(S.dias).reduce((a, b) => a + b, 0), feitas = D.ordem.filter(Estado.explorada).length, sq = Estado.sequencia();
    tela.innerHTML = `<h2>Progresso</h2>
      <div class="resumo"><div><b>${esc(pt.nome)}</b><span>${pt.prox ? `faltam ${pt.prox[0] - S.xp} pontos para ${esc(pt.prox[1])}` : "patente máxima"}</span></div><div><b>${feitas} de 13</b><span>ilhas exploradas</span></div><div><b>${D.ordem.reduce((a, id) => a + Math.min(D.fundo[id].length, S.fundo[id] || 0), 0)} de ${D.fundoItens.length}</b><span>níveis de mergulho</span></div><div><b>${Object.entries(S.ach).reduce((a, [id, l]) => a + l.length, 0)} de ${Object.values(D.achados).reduce((a, o) => a + Object.keys(o).length, 0)}</b><span>achados nas ilhas</span></div><div><b>${plural(sq, "dia", "dias")}</b><span>de sequência (um dia de folga não zera)</span></div><div><b>${total}</b><span>respostas no total</span></div></div>
      <div class="dupla"><div class="col"><section class="painel"><h3>Onde você está firme e onde escorrega</h3><table class="calor"><thead><tr><th></th>${["Alíquota", "Base", "Crédito", "Pecul."].map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${D.regimes.map(r => `<tr><th><a href="#ilha-${r.id}">${esc(D.curto(r.id))}</a></th>${dm.map(d => { const v = Estado.dim(r.id, d), n = S.m[r.id + "." + d]; return `<td class="n${n ? Math.max(1, nv(v)) : 0}">${n ? Math.round(v * 100) : ""}</td>`; }).join("")}</tr>`).join("")}</tbody></table><p class="dica">Quadro vazio é o que ainda não foi testado. O número sobe com acertos repetidos.</p></section>
      ${S.prova.length ? `<section class="painel"><h3>Últimas provas</h3><ul class="provas">${S.prova.slice(-6).reverse().map(p => { const l = Math.max(0, Math.round(p.liq / p.n * 100)); return `<li><span>${p.d.slice(8)}/${p.d.slice(5, 7)} · ${{ ce: "C/E", mc: "A a E", mix: "Mista" }[p.tipo]} · ${p.n} questões</span><i><i style="width:${l}%"></i></i><b>${l}%</b></li>`; }).join("")}</ul></section>` : ""}</div>
      <div class="col"><section class="painel"><h3>Pares que você mais confunde</h3>${par.length ? `<ul class="conf">${par.map(([p, n]) => `<li><span class="mini">${ilhaCor(p[0])}${ilhaCor(p[1])}</span><span><b>${esc(D.curto(p[0]))} × ${esc(D.curto(p[1]))}</b><small>${plural(Math.round(n), "troca", "trocas")}</small></span><button class="bt pq" data-a="${p[0]}" data-b="${p[1]}">Duelar</button></li>`).join("")}</ul>` : "<p>Nada por enquanto. As trocas que você fizer nos treinos aparecem aqui, com um duelo pronto para desfazer.</p>"}</section>
      <section class="painel"><h3>Ajustes</h3><label class="lig"><input type="checkbox" id="csom" ${S.cfg.som ? "checked" : ""}> Sons</label><label class="lig"><input type="checkbox" id="cvoz" ${S.cfg.voz ? "checked" : ""}> Ler as perguntas em voz alta</label><label class="lig"><input type="checkbox" id="c3d" ${S.cfg.vivo !== false ? "checked" : ""}> Cenas em 3D ao vivo</label><p class="dica">Desligue se o aparelho esquentar ou travar. As ilhas viram imagem.</p>
        <p class="dica">${{ conta: "Progresso salvo na sua conta do Claude e neste aparelho.", falhou: "Não deu para salvar na conta agora. Está salvo neste aparelho.", local: "Progresso salvo só neste aparelho." }[Estado.nuvem]}</p>
        <details><summary>Levar o progresso para outro aparelho</summary><p>Copie o código daqui e cole lá. Nada se perde: os dois progressos são somados.</p><textarea id="cod" rows="3" aria-label="Código do progresso" spellcheck="false"></textarea><div class="acoes"><button class="bt pq" id="exp">Gerar e copiar</button><button class="bt pq cl" id="imp">Usar o código colado</button></div></details>
        <details><summary>Apagar tudo</summary><p>Apaga pontos, domínio e revisões. Não dá para desfazer.</p><button class="bt pq per" id="zer">Apagar meu progresso</button></details>
        <p class="dica">Conteúdo conferido em ${D.versao} no texto oficial da LC 214/2025, com as LCs 227/2026 e 242/2026.</p></section></div></div>`;
    $$("[data-a]").forEach(b => b.onclick = () => jogaDuelo(Banco.duelo(b.dataset.a, b.dataset.b)));
    $("#csom").onchange = e => { S.cfg.som = e.target.checked; Estado.grava(); Som.toca("certo"); }; $("#c3d").onchange = e => { S.cfg.vivo = e.target.checked; Estado.grava("ajuste"); }; $("#cvoz").onchange = e => { S.cfg.voz = e.target.checked; Estado.grava(); Som.fala("Leitura ligada."); };
    $("#exp").onclick = async () => { const c = $("#cod"); c.value = Estado.exporta(); c.select(); try { await navigator.clipboard.writeText(c.value); avisa("Código copiado."); } catch (e) { avisa("Código gerado. Copie o texto selecionado."); } };
    $("#imp").onclick = () => { if (Estado.importa($("#cod").value)) { avisa("Progresso somado."); progresso(); } else avisa("Esse código não parece completo. Copie de novo no outro aparelho."); };
    let c = false; $("#zer").onclick = e => { if (!c) { c = true; e.target.textContent = "Toque de novo para apagar"; return; } Estado.zera(); avisa("Progresso apagado."); progresso(); };
  }

  function placar() {
    const S = Estado.s, sq = Estado.sequencia(), pt = patente();
    $("#placar").innerHTML = `<span title="${S.xp} pontos">${esc(pt.nome)}</span>${sq ? `<span>${plural(sq, "dia", "dias")}</span>` : ""}<button id="bsom" aria-pressed="${S.cfg.som}" aria-label="Sons">${S.cfg.som ? '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="m16 9 6 6m0-6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'}</button>`;
    $("#bsom").onclick = () => { S.cfg.som = !S.cfg.som; Estado.grava(); Som.toca("toque"); };
  }

  let aba = "";
  window.rota = () => {
    window.Vivo && $("#jogo").hidden && Vivo.sai();
    const h = location.hash.slice(1) || "mapa", m = h.match(/^ilha-(\w+)$/);
    if (m && D.por[m[1]] && D.por[m[1]].pistas) { history.replaceState(null, "", "#mapa"); if (aba !== "mapa") { aba = "mapa"; mapa(); marca(); } return explorar(m[1]); }
    aba = { mapa, treinos, quadro, progresso }[h] ? h : "mapa"; ({ mapa, treinos, quadro, progresso })[aba](); marca();
  };
  function marca() { $$("[data-aba]").forEach(a => a.dataset.aba === aba ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")); document.body.dataset.tela = aba; placar(); }
  let ult = "";
  addEventListener("hashchange", () => { const j = $("#jogo"); if (!j.hidden) { j.hidden = true; j.innerHTML = ""; clearInterval(Jogo.rel); document.body.classList.remove("jogando"); } rota(); if (location.hash !== ult) { scrollTo(0, 0); ult = location.hash; } });
  Estado.ouve(tipo => { placar(); if (tipo !== "nuvem" && tipo !== "ajuste" && $("#jogo").hidden && aba === "mapa") mapa(); });
  Estado.carrega(); rota();
})();
