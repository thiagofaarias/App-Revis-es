/* Cronograma: divide os assuntos que faltam pelos dias de estudo até a prova e guarda o fim só para revisão.
   Mede tudo em ideias, porque os assuntos têm tamanhos diferentes. A configuração fica em Memoria.G.cfg.prova. */
window.Plano = (() => {
  const R = Revisao, ME = Memoria, U = Revisoes.u, { esc, plural } = U; let editando = false, mexeu = false;
  const DIAS = [["seg", 1], ["ter", 2], ["qua", 3], ["qui", 4], ["sex", 5], ["sáb", 6], ["dom", 0]], semana = d => new Date(d + "T12:00:00").getDay(), segunda = d => R.soma(d, -((semana(d) + 6) % 7));
  const extenso = d => new Date(d + "T12:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" }), dm = d => d.slice(8) + "/" + d.slice(5, 7);

  /* quanto de cada assunto já foi visto, em ideias */
  function visto(a) { const c = ME.M[a.j].cen[a.id] || [], n = a.ideias.length; if (U.REF.includes(a.j)) return c.includes("fim") ? n : Math.min(n - 1, Math.round(c.length / (n + 1) * n)); return Math.min(n, new Set(c).size); }
  const pronto = a => visto(a) >= a.ideias.length, ultimoDia = j => Object.keys(ME.M[j].dias).sort().pop() || "";
  /* anota o dia em que cada assunto ficou pronto; para os antigos vale o último dia de estudo do jogo */
  function confere() { const l = U.assuntos().filter(a => pronto(a) && !ME.G.feitos[a.j + "/" + a.id]).map(a => [a.j + "/" + a.id, ultimoDia(a.j) || R.data()]); if (l.length) ME.termina(l); }

  /* a fila: uma trilha por matéria, todas andando juntas na proporção do que falta. Em cada trilha, o jogo estudado por último vem primeiro, e nele o assunto começado */
  function fila(A) {
    const trilhas = MATERIAS.map(m => { const js = JOGOS.filter(j => j.materia === m.id).map(j => j.id).sort((x, y) => ultimoDia(y).localeCompare(ultimoDia(x))), l = js.flatMap(j => { const d = A.filter(a => a.j === j && !pronto(a)), ini = d.filter(a => visto(a) > 0); return [...ini, ...d.filter(a => !visto(a))]; }); return { l, i: 0, foi: 0, tot: l.reduce((s, a) => s + a.ideias.length - visto(a), 0), dia: ultimoDia(js[0]) }; }).filter(t => t.l.length).sort((x, y) => y.dia.localeCompare(x.dia)), r = [];
    for (;;) { const t = trilhas.filter(t => t.i < t.l.length).sort((x, y) => x.foi / x.tot - y.foi / y.tot)[0]; if (!t) return r; const a = t.l[t.i++]; t.foi += a.ideias.length - visto(a); r.push(a); }
  }
  function conta() {
    const todos = U.assuntos(); if (!todos.length) return null; const p = ME.G.cfg.prova, h = R.data(), A = todos.filter(a => !p || !p.fora.includes(a.j)), feitos = A.filter(pronto).length, fl = fila(A), falta = fl.reduce((s, a) => s + a.ideias.length - visto(a), 0);
    /* ritmo dos últimos 21 dias, ou desde o primeiro dia de estudo */
    const prim = Object.values(ME.M).flatMap(m => Object.keys(m.dias)).sort()[0], jan = prim ? Math.min(21, R.entre(prim, h) + 1) : 0, rec = A.filter(a => { const d = ME.G.feitos[a.j + "/" + a.id]; return pronto(a) && d && R.entre(d, h) < jan; }).length, ritmo = jan ? rec / jan * 7 : 0;
    const base = { p, h, A, feitos, falta, fila: fl, ritmo, jan }; if (!p) return base; const dias = R.entre(h, p.data), ini = ME.inicioReta() || p.data, hojeFez = ME.hoje()[3];
    const uteis = []; for (let d = h; d < ini && uteis.length < 1500; d = R.soma(d, 1)) if (p.dias.includes(semana(d))) uteis.push(d); const porDia = uteis.length ? (falta + (uteis[0] === h ? hojeFez : 0)) / uteis.length : 0;
    const sem = new Map(); let acc = 0, i = 0; uteis.forEach((d, q) => { acc += porDia - (q || d !== h ? 0 : hojeFez); const s = segunda(d); if (!sem.has(s)) sem.set(s, []); while (i < fl.length && (q === uteis.length - 1 || acc >= (fl[i].ideias.length - visto(fl[i])) * .5)) { acc -= fl[i].ideias.length - visto(fl[i]); sem.get(s).push({ a: fl[i++], d }); } });
    return { ...base, dias, ini, uteis, porDia, semanas: [...sem], reta: dias > 0 && h >= ini, passou: dias < 0, hoje: uteis[0] === h ? { ideias: Math.ceil(porDia), feitas: hojeFez } : null };
  }
  /* o próximo assunto do plano; false na reta final, que é só de revisão */
  const vez = () => { if (!ME.G.cfg.prova) return null; const c = conta(); if (!c || c.passou || !c.dias) return null; return c.reta ? false : c.fila[0] || null; };

  /* quantas revisões por dia o ritmo pede perto do fim: cada pergunta nova volta em cerca de 2, 14, 64 e 230 dias, e um décimo escapa */
  function carga(c) { const vistas = U.assuntos().reduce((s, a) => s + visto(a), 0), porIdeia = vistas > 20 ? Math.min(3, Math.max(1, ME.lista({}).filter(x => x.j !== "tec").length / vistas)) : 2, T = Math.max(1, R.entre(c.h, c.ini)), voltas = [2, 14, 64, 230].filter(x => x < T).length; return Math.round(c.falta / T * porIdeia * voltas * 1.15); }

  /* ---------- a aba ---------- */
  function formulario(c) {
    const p = ME.G.cfg.prova || { nome: "", data: "", dias: [1, 2, 3, 4, 5, 6], fora: [], reta: -1 }, amanha = R.soma(R.data(), 1);
    return `<form class="plform" id="plform"><div class="pares"><label>Data da prova<input type="date" name="data" required min="${amanha}" value="${esc(p.data)}"></label><label>Nome da prova <small>se quiser</small><input type="text" name="nome" maxlength="60" autocomplete="off" value="${esc(p.nome)}"></label></div><p class="nota">Sem edital ainda? Use o dia em que você quer ter terminado tudo.</p>
      <fieldset><legend>Dias em que você estuda</legend><div class="marcas">${DIAS.map(([n, v]) => `<label><input type="checkbox" name="dia" value="${v}"${p.dias.includes(v) ? " checked" : ""}><span>${n}</span></label>`).join("")}</div></fieldset>
      <fieldset><legend>O que entra no plano</legend><div class="marcas">${JOGOS.map(j => `<label style="${U.tom(j.id)}"><input type="checkbox" name="jogo" value="${j.id}"${p.fora.includes(j.id) ? "" : " checked"}><span>${esc(j.nome)}</span></label>`).join("")}</div></fieldset>
      <div class="pares"><label>Só revisão no final<select name="reta">${[[-1, "um quinto do tempo, até 30 dias"], [7, "últimos 7 dias"], [14, "últimos 14 dias"], [21, "últimos 21 dias"], [30, "últimos 30 dias"]].map(([v, n]) => `<option value="${v}"${v === p.reta ? " selected" : ""}>${n}</option>`).join("")}</select></label><label>Formato da prova<select name="banca">${[["abcde", "cinco alternativas"], ["ce", "certo ou errado"]].map(([v, n]) => `<option value="${v}"${v === ME.G.cfg.banca ? " selected" : ""}>${n}</option>`).join("")}</select></label></div>
      <p class="falha" role="alert"></p><div class="acoes"><button type="submit" class="entrar">${ME.G.cfg.prova ? "Salvar" : "Montar cronograma"}</button>${ME.G.cfg.prova ? `<button type="button" class="vago" data-pl="cancela">Cancelar</button><button type="button" class="vago" data-pl="apaga">Apagar cronograma</button>` : ""}</div></form>`;
  }
  const item = ({ a, feito }) => { const x = U.abreEm(a), v = visto(a), n = a.ideias.length; return `<li style="${U.tom(a.j)}"${feito ? ' class="feito"' : ""}><a href="#${x.h}"><img src="${U.foto(a.j)}" alt="" loading="lazy"><span><b>${esc(a.nome)}</b><small>${esc(U.jogo(a.j).nome)}, ${feito ? "visto" : v ? `faltam ${n - v} de ${n} ideias` : plural(n, "ideia", "ideias")}</small></span>${feito ? U.OK : ""}</a></li>`; };
  function tela(el) {
    const c = conta(); if (!c) { el.innerHTML = U.cab("Carregando os assuntos"); return; } const p = c.p; mexeu = false;
    if (!p || editando) { el.innerHTML = U.cab(p ? "Mudar o cronograma" : "Monte seu cronograma", `O portal divide ${p ? "o que falta" : `os ${c.fila.length} assuntos que faltam`} pelos dias que você estuda e deixa o fim só para revisar.`) + formulario(c); return; }
    const nome = p.nome ? esc(p.nome) : "a prova"; if (c.passou || !c.dias) { el.innerHTML = U.cab(c.dias ? `${p.nome ? nome : "A prova"} já passou` : "A prova é hoje", c.dias ? "Marque a próxima data para o portal refazer o plano. O seu progresso continua guardado." : "Você já fez o que dava para fazer. Boa prova.") + `<div class="acoes"><button type="button" class="entrar" data-pl="edita">Marcar outra data</button></div>`; return; }
    const pedeSem = c.uteis.length ? c.fila.length / c.uteis.length * p.dias.length : 0, um = n => n.toLocaleString("pt-BR", { maximumFractionDigits: n < 10 ? 1 : 0 }), cg = carga(c), teto = ME.G.cfg.teto;
    const fimEm = c.ritmo > 0 ? Math.ceil(c.fila.length / c.ritmo * 7) : null, fim = fimEm ? R.soma(c.h, fimEm) : null, aperta = fim && fim >= c.ini;
    const juizo = !c.fila.length ? "Todos os assuntos do plano já foram vistos. Agora é revisar, treinar e fazer simulado." : c.reta ? `Você está na reta final e ainda faltam ${plural(c.fila.length, "assunto", "assuntos")}. Veja só os que mais caem e dê preferência às revisões.` : !fim ? "Comece hoje. Em alguns dias o portal compara o seu ritmo com o que o plano pede." : aperta ? `No ritmo de agora, você termina os assuntos em ${extenso(fim)}, ${fim > p.data ? "depois da prova" : "já dentro da reta final"}. Para caber, veja ${um(pedeSem)} por semana, estude mais dias ou tire um jogo do plano.` : `No ritmo de agora, você termina os assuntos em ${extenso(fim)}, antes da reta final.`;
    const h = c.h, essa = segunda(h), feitosSem = c.A.filter(a => pronto(a) && ME.G.feitos[a.j + "/" + a.id] >= essa).map(a => ({ a, feito: true })), sems = c.semanas.filter(([s, l]) => s === essa ? l.length || feitosSem.length : l.length);
    el.innerHTML = `${U.cab(`${c.dias === 1 ? "Falta 1 dia" : `Faltam ${c.dias} dias`} para ${nome}`, `${extenso(p.data).replace(/^./, x => x.toUpperCase())}. ${p.reta && !c.reta ? `Assuntos novos até ${extenso(R.soma(c.ini, -1))}, depois só revisão e simulado.` : c.reta ? "Só revisão e simulado até lá." : ""}`)}
      <dl class="nums"><div><dt>Assuntos vistos</dt><dd>${c.feitos} de ${c.A.length}</dd></div>${c.fila.length && !c.reta ? `<div><dt>O plano pede, por semana</dt><dd>${um(pedeSem)}</dd></div>` : ""}${c.jan ? `<div><dt>Seu ritmo, por semana</dt><dd>${um(c.ritmo)}</dd></div>` : ""}</dl>
      <p class="juizo${aperta ? " alerta" : ""}">${juizo}</p>${cg > 5 && !c.reta && c.fila.length ? `<p class="nota">Nesse passo, as revisões devem chegar a umas ${cg} por dia, cerca de ${U.minutos(cg)}.${teto && cg > teto ? ` O seu limite de hoje é ${teto}. Aumente em <a href="#revisoes">Hoje</a> quando elas começarem a sobrar.` : ""}</p>` : ""}
      <div class="semanas">${sems.map(([s, l], i) => { const eh = s === essa, tudo = eh ? [...feitosSem, ...l] : l, tit = eh ? "Esta semana" : `${dm(s)} a ${dm(R.soma(s, 6))}`; return eh || !i ? `<section><h3 class="menor">${tit}</h3><ul class="plano2">${tudo.map(item).join("")}</ul></section>` : `<details><summary><b>${tit}</b><span>${plural(l.length, "assunto", "assuntos")}</span></summary><ul class="plano2">${l.map(item).join("")}</ul></details>`; }).join("")}
        ${p.reta ? `<p class="fimpl"><b>${dm(c.ini)} a ${dm(R.soma(p.data, -1))}</b> Reta final: só revisão e simulado. O que estaria abaixo de 95% no dia da prova volta antes, espalhado nesses dias.</p>` : ""}</div>
      <div class="acoes"><button type="button" class="vago" data-pl="edita">Mudar data e dias</button></div>`;
  }
  function clique(e) {
    const b = e.target.closest("[data-pl]"); if (!b) return false; const q = b.dataset.pl; if (q === "edita") editando = true; else if (q === "cancela") editando = false;
    else if (q === "apaga") { if (!b.dataset.certeza) { b.dataset.certeza = 1; b.textContent = "Apagar mesmo?"; return true; } ME.configura({ prova: null }); editando = false; } Revisoes.pinta(); U.$("#revisao").scrollTop = 0; const f = U.$("#plform input"); f && f.focus({ preventScroll: true }); return true;
  }
  function envia(e) {
    if (e.target.id !== "plform") return; e.preventDefault(); const f = new FormData(e.target), data = f.get("data"), dias = f.getAll("dia").map(Number), jogos = f.getAll("jogo"), fala = t => { U.$(".falha", e.target).textContent = t; };
    if (!/^\d{4}-\d\d-\d\d$/.test(data) || data <= R.data()) return fala("Escolha uma data a partir de amanhã."); if (R.entre(R.data(), data) > 1460) return fala("Escolha uma data nos próximos quatro anos."); if (!dias.length) return fala("Marque pelo menos um dia de estudo."); if (!jogos.length) return fala("Marque pelo menos um jogo.");
    const n = R.entre(R.data(), data), pede = +f.get("reta"), reta = pede < 0 ? Math.min(30, Math.round(n / 5)) : Math.min(pede, n - 1); ME.configura({ banca: f.get("banca") === "ce" ? "ce" : "abcde", prova: { nome: String(f.get("nome")).trim(), data, dias, fora: JOGOS.map(j => j.id).filter(j => !jogos.includes(j)), reta } }); editando = mexeu = false; Revisoes.pinta(); U.$("#revisao").scrollTop = 0; U.$("#revisao").focus({ preventScroll: true });
  }
  addEventListener("submit", envia); addEventListener("input", e => { if (e.target.closest && e.target.closest("#plform")) mexeu = true; });
  Revisoes.nova("cronograma", { tela, clique, ocupada: () => mexeu || !!document.activeElement && !!document.activeElement.closest("#plform") });
  let t = null; ME.ouve(() => { clearTimeout(t); t = setTimeout(confere, 400); });
  return { conta, vez, visto, pronto, confere };
})();
