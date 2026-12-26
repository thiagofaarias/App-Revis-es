/* Auditoria fiscal, escolha de duelos e a decisão do que vem a seguir. */
(() => {
  window.auditoria = (n = 6) => {
    const fila = sorteia(D.auditorias).sort((a, b) => peso(a) - peso(b)).slice(0, n), erros = []; let i = 0, pts = 0;
    function peso(id) { const r = D.auditar(id).r; return Estado.dominio(r) + Math.random() * .7 + (Estado.explorada(r) ? 0 : .5); }
    const j = Jogo.abre(topoJogo("Auditoria fiscal", `<div class="barra"><i></i></div><span class="conta" id="conta"></span>`) + `<div class="arena t-aud" id="arena"></div><div class="retorno" id="ret" aria-live="polite" hidden></div>`, "tsessao");
    function mostra() {
      const x = D.auditar(fila[i]); $(".barra i", j).style.width = i / n * 100 + "%"; $("#conta").textContent = `${i + 1}/${n}`; $("#ret").hidden = true; j.classList.remove("respondido"); j.scrollTop = 0;
      const din = v => "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: 2 });
      $("#arena").innerHTML = `<p class="perg">Toque na linha errada. Se tudo estiver certo, carimbe.</p><article class="nota"><header><b>${esc(x.doc)}</b><p>De ${esc(x.de)}<br>Para ${esc(x.para)}</p></header>
        <table>${x.itens.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${din(b)}</td></tr>`).join("")}</table>
        <div class="linhas">${x.linhas.map((l, k) => `<button data-k="${k}" data-t="${k + 1}"><small>${esc(l.k)}</small><b>${esc(l.mostra)}</b></button>`).join("")}</div>${x.nota ? `<p class="obs">${esc(x.nota)}</p>` : ""}<div class="selo" id="selo" hidden></div></article>
        <div class="resp duas um"><button class="carimbar" data-k="-1" data-t="0 arrowdown"><img src="${IMG("ic-carimbo")}" alt=""> Tudo certo</button></div>`;
      $("#arena").onclick = e => { const b = e.target.closest("[data-k]"); if (b && !b.disabled) julga(x, +b.dataset.k, b); };
    }
    function julga(x, k, b) {
      const ok = k === x.erro; $$("#arena [data-k]").forEach(q => q.disabled = true);
      const l = x.linhas[x.erro], alvo = $(`#arena .linhas [data-k="${x.erro}"]`);
      if (alvo) { alvo.classList.add("erro"); alvo.insertAdjacentHTML("beforeend", `<em>${esc(l.ok)}</em>`); }
      if (!ok && k >= 0) b.classList.add("ng");
      const s = $("#selo"); s.hidden = false; s.className = "selo " + (x.erro < 0 ? "ok" : "ng"); s.textContent = x.erro < 0 ? "Conforme" : "Autuada"; Som.toca("carimbo"); setTimeout(() => Som.toca(ok ? "certo" : "errado"), 240);
      const d = l ? l.d : "pega"; Estado.responde({ k: "a:" + x.id, r: x.r, d }, ok); if (!ok && l && l.veio) Estado.confunde(x.r, l.veio);
      if (ok) pts++; else erros.push([x, l]);
      const outra = !ok && k >= 0 ? x.linhas[k] : null;
      $("#ret").className = "retorno " + (ok ? "ok" : "ng"); $("#ret").hidden = false; j.classList.add("respondido");
      $("#ret").innerHTML = `${capi(ok ? "feliz" : "ops")}<div class="rtxt"><h3>${ok ? (l ? "Achou o erro" : "Isso, estava tudo certo") : l ? "O erro estava em: " + esc(l.k) : "Estava tudo certo"}</h3><p>${esc(l ? l.motivo : outra ? outra.k + ": " + outra.porque : x.linhas.map(q => q.porque)[0])}</p>${!ok ? `<p class="mnem"><b>Macete</b> ${esc(D.por[x.r].mnem)}</p>` : ""}</div><button class="bt" id="seg" data-t="enter arrowright">${i + 1 < n ? "Próximo documento" : "Ver resultado"}</button>`;
      $("#seg").onclick = () => { i++; i < n ? mostra() : fim(); }; $("#seg").focus({ preventScroll: true });
      if (matchMedia("(max-width:899px)").matches) requestAnimationFrame(() => $("#ret") && $("#ret").scrollIntoView({ block: "end", behavior: CALMO.matches ? "auto" : "smooth" }));
    }
    function fim() {
      Som.toca("vitoria");
      Jogo.abre(topoJogo("Auditoria fiscal") + `<div class="final">${capi(pts / n >= .6 ? "feliz" : "pensa", "grande")}<h2>${pts} de ${n} documentos</h2><p>Os valores mudam a cada rodada, então dá para repetir sem decorar a resposta.</p><div class="acoes"><button class="bt" id="dn" data-t="enter">Mais documentos</button><button class="bt cl" data-sair>Voltar ao mapa</button></div>${erros.length ? `<h3>Para reler</h3><ul class="reler">${erros.map(([x, l]) => `<li><b>${esc(x.doc)}</b> ${esc(l ? l.motivo : "Todas as linhas estavam corretas.")}</li>`).join("")}</ul>` : ""}</div>`, "tfim");
      $("#dn").onclick = () => auditoria(n);
    }
    mostra();
  };

  window.jogaDuelo = du => tocar({ titulo: "Duelo de sósias", itens: sorteia(Banco.doDuelo(du)), denovo: () => jogaDuelo(du), aoFim: p => { const S = Estado.s; S.duel[du.id] = Math.max(S.duel[du.id] || 0, Math.round(p * 100)); Estado.grava(); } });
  window.escolheDuelo = () => {
    const S = Estado.s, ops = D.regimes.map(r => `<option value="${r.id}">${esc(r.nome)}</option>`).join("");
    Jogo.abre(topoJogo("Duelo de sósias") + `<div class="final largo"><h2>Escolha o par que mais confunde você</h2><div class="pares">${D.duelos.map((d, i) => `<button data-i="${i}"><span class="mini">${ilhaCor(d.a[1])}${ilhaCor(d.b[1])}</span><b>${esc(d.a[0])} × ${esc(d.b[0])}</b><small>${S.duel[d.id] === undefined ? "Ainda não jogado" : "Melhor resultado: " + S.duel[d.id] + "%"}</small></button>`).join("")}</div>
      <form class="monta" id="monta"><h3>Ou monte outro par</h3><label>Primeira ilha <select id="da">${ops}</select></label><label>Segunda ilha <select id="db">${ops}</select></label><button class="bt">Duelar</button></form></div>`, "tfim");
    $("#db").selectedIndex = 5;
    $(".pares").onclick = e => { const b = e.target.closest("button"); if (b) jogaDuelo(D.duelos[+b.dataset.i]); };
    $("#monta").onsubmit = e => { e.preventDefault(); const a = $("#da").value, b = $("#db").value; a === b ? avisa("Escolha duas ilhas diferentes.") : jogaDuelo(Banco.duelo(a, b)); };
  };
  window.escolheRec = () => {
    const S = Estado.s;
    Jogo.abre(topoJogo("Reconstruir de memória") + `<div class="final largo"><h2>Que ilha você monta sem olhar?</h2><div class="pares ilhasgrid">${D.regimes.map(r => `<button data-i="${r.id}">${ilhaImg(r.id)}<b>${esc(r.nome)}</b><small>${S.rec[r.id] === undefined ? "Ainda não montada" : S.rec[r.id] === 4 ? "Montada sem erro" : "Montada com ajuda"}</small></button>`).join("")}</div></div>`, "tfim");
    $(".pares").onclick = e => { const b = e.target.closest("button"); if (b) reconstruir(b.dataset.i); };
  };
  const venc = () => Estado.vencidos().map(Banco.pega).filter(Boolean);
  window.revisao = () => {
    const v = sorteia(venc()).slice(0, 12);
    if (v.length) return tocar({ titulo: "Revisão do dia", itens: v });
    tocar({ titulo: "Treino misto", itens: escolhe(Banco.todos(), 10, { mistura: true }) });
  };
  window.treinoTipo = (tipo, titulo, n = 8) => tocar({ titulo, itens: escolhe(Banco.todos().filter(q => q.tipo === tipo), n, { mistura: true }), denovo: () => treinoTipo(tipo, titulo, n) });

  /* O botão principal decide sozinho: revisão acumulada → duelo entre ilhas já vistas → ilha nova → ponto fraco. */
  window.proximo = () => {
    const S = Estado.s, v = venc().length, nova = D.ordem.find(id => !Estado.explorada(id)), vistas = D.ordem.filter(Estado.explorada);
    const du = D.duelos.find(d => S.duel[d.id] === undefined && [d.a[1], d.b[1]].every(x => x === "fora" ? vistas.length > 6 : vistas.includes(x)));
    if (v >= 10) return { alvo: null, botao: "Revisar " + Math.min(12, v) + " cartões", diz: "Tem coisa vencendo hoje. Revise antes de abrir ilha nova.", vai: revisao };
    if (du && vistas.length > 1) return { alvo: du.a[1], botao: "Duelo de sósias", diz: `Você já viu ${du.a[0].toLowerCase()} e ${du.b[0].toLowerCase()}. Hora de separar um do outro.`, vai: () => jogaDuelo(du) };
    const fundo = vistas.filter(id => !Estado.mergulhada(id)), descidas = vistas.length - fundo.length;
    const desce = id => ({ alvo: id, botao: (S.fundo[id] ? "Continuar o mergulho" : "Mergulhar"), diz: S.fundo[id] ? `Faltam ${D.fundo[id].length - S.fundo[id]} níveis embaixo da ${D.por[id].ilha}.` : `Você já conhece a ${D.por[id].ilha}. Embaixo dela está o que a prova difícil cobra.`, vai: () => mergulhar(id) });
    if (nova && fundo.length && descidas < Math.floor(vistas.length / 3)) return desce(fundo.find(id => S.fundo[id]) || fundo[0]);
    if (nova) { const c = (S.vis[nova] || []).length, r = D.por[nova]; return { alvo: nova, botao: (c ? "Continuar na " : "Explorar a ") + r.ilha, diz: vistas.length ? `Próxima parada: ${r.nome.toLowerCase()}. Leva uns 4 minutos.` : "Eu sou a Capi. As ilhas estão em branco: cada regra que você aprende pinta um pedaço.", vai: () => explorar(nova) }; }
    if (v) return { alvo: null, botao: "Revisar " + plural(Math.min(12, v), "cartão", "cartões"), diz: "Tem cartão vencendo hoje. Agora é manter vivo.", vai: revisao };
    if (fundo.length) return desce(fundo.find(id => S.fundo[id]) || fundo[0]);
    const fr = [...D.ordem].sort((a, b) => Estado.dominio(a) - Estado.dominio(b))[0];
    return { alvo: fr, botao: "Reforçar " + D.nome(fr).toLowerCase(), diz: "Nada vencido hoje. Este é o seu ponto mais fraco.", vai: () => tocar({ titulo: D.nome(fr), itens: escolhe(Banco.todos().filter(q => (q.rs || [q.r]).includes(fr)), 8) }) };
  };
})();
