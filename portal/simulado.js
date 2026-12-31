/* Simulado: uma prova só com as matérias misturadas, relógio e correção no fim. Os erros vão para a aba Erros.
   A prova em andamento fica neste aparelho (localStorage); as notas ficam em Memoria.G.sim. */
window.Simulado = (() => {
  const R = Revisao, ME = Memoria, U = Revisoes.u, { $, $$, esc, plural, rico, paras } = U, CHAVE = "portal-de-estudos-simulado", LETRAS = "ABCDE";
  const GRUPOS = [...MATERIAS.map(m => ({ id: m.id, nome: m.nome, js: JOGOS.filter(j => j.materia === m.id).map(j => j.id) })), { id: "tec", nome: "Minhas questões", js: ["tec"] }], grupo = j => GRUPOS.find(g => g.js.includes(j));
  const MISTURA = { 1: .3, 2: .5, 3: .2 };                                                    // de cada dez questões, três fáceis, cinco médias e duas difíceis
  let X = null, cfg = null, relogio = null, tique = 0, aviso = "";

  /* ---------- quais questões servem ---------- */
  const formato = (f, ce) => ce ? f === 2 || f === 5 : f === 1 || f === 4;
  /* nos jogos com ideias, vale a questão da ideia já vista; a que não tem ideia certa espera o assunto inteiro */
  const estudado = (j, st, i) => { if (j === "tec") return true; const c = ME.M[j].cen[st] || []; return U.REF.includes(j) ? c.includes("fim") : i !== null ? c.includes(i) : c.length > 0 && !ME.indice[j][st].chaves.some(k => k.startsWith("i:") && !c.includes(+k.split(".").pop())); };
  /* de: 1 só o que já foi estudado, 0 a matéria inteira, 2 só questão de prova oficial (as coladas pela pessoa também são) */
  const oficial = (j, f) => j === "tec" || f.f > 3, serve = (j, st, f, de) => de === 1 ? estudado(j, st, f.i) : de === 2 ? oficial(j, f) : true;
  function acervo(g, ce, de) { const r = []; for (const j of g.js) for (const st in ME.indice[j] || {}) { for (const k of ME.indice[j][st].chaves) { const f = ME.ficha(j, k); if (formato(f.f, ce) && serve(j, st, f, de)) r.push({ j, k, st, n: f.n, of: oficial(j, f) }); } } return r; }
  /* sorteia dentro da matéria: respeita a mistura de níveis, espalha pelos assuntos e deixa as já respondidas por último */
  function escolhe(l, n) {
    const usa = new Map(), r = [], conta = {}, peso = x => { const b = R.le(ME.M[x.j].box[x.k]); return b ? 2 + 20 / (1 + R.entre(R.data(b.t), R.data())) : 0; }, fila = U.sorteia(l).map(x => ({ ...x, p: peso(x) - (x.of ? 1.5 : 0) })); let ofi = 0;   // as oficiais ainda não vistas passam na frente, até metade da prova
    /* cota exata por nível, com a sobra indo para as médias */
    const cota = { 1: Math.round(n * MISTURA[1]), 3: Math.round(n * MISTURA[3]) }; cota[2] = n - cota[1] - cota[3];
    while (r.length < n && fila.length) { let mel = null, mp = 1e9; fila.forEach((x, i) => { const c = x.j + x.st, p = x.p + (usa.get(c) || 0) * 3 + ((conta[x.n] || 0) >= cota[x.n] ? 50 : 0) + (x.of && ofi >= n / 2 ? 20 : 0); if (p < mp) { mp = p; mel = i; } }); const x = fila.splice(mel, 1)[0]; usa.set(x.j + x.st, (usa.get(x.j + x.st) || 0) + 1); conta[x.n] = (conta[x.n] || 0) + 1; ofi += x.of ? 1 : 0; r.push(x); }
    return r;
  }

  /* ---------- montar ---------- */
  function padrao() { const ce = ME.G.cfg.banca === "ce", tem = GRUPOS.reduce((s, g) => s + acervo(g, ce, 1).length, 0), visto = tem >= 30 ? 1 : 0; cfg = { ce, visto, seg: ce ? 90 : 180, n: {} }; reparte(visto ? Math.min(40, Math.round(tem * .12) * 5) : 40); }      // não gasta de uma vez tudo o que já foi estudado
  function reparte(total) { const g = GRUPOS.map(g => [g.id, acervo(g, cfg.ce, cfg.visto).length]).filter(x => x[1]); cfg.n = {}; let falta = total; g.sort((a, b) => a[1] - b[1]).forEach(([id, tem], i) => { const v = Math.min(tem, Math.round(falta / (g.length - i))); cfg.n[id] = v; falta -= v; }); }
  const total = () => Object.values(cfg.n).reduce((a, b) => a + b, 0), hora = s => { s = Math.max(0, Math.round(s)); const h = s / 3600 | 0, m = (s % 3600) / 60 | 0; return h ? `${h}h${String(m).padStart(2, "0")}` : `${m} min`; }, relo = s => { s = Math.max(0, Math.round(s)); const h = s / 3600 | 0; return (h ? h + ":" + String((s % 3600) / 60 | 0).padStart(2, "0") : (s / 60 | 0)) + ":" + String(s % 60).padStart(2, "0"); };
  const opcoes = (id, l, v) => `<select data-sim="${id}">${l.map(([x, n]) => `<option value="${x}"${String(x) === String(v) ? " selected" : ""}>${n}</option>`).join("")}</select>`;
  function tela(el) {
    if (!cfg || cfg.banca !== ME.G.cfg.banca) { padrao(); cfg.banca = ME.G.cfg.banca; } const g = le(), n = total(), hist = ME.G.sim.slice(-8).reverse();
    const linhas = GRUPOS.map(q => { const tem = acervo(q, cfg.ce, cfg.visto).length; if (q.id === "tec" && !tem) return ""; const v = Math.min(tem, cfg.n[q.id] || 0); cfg.n[q.id] = v; return `<li><div><b>${q.nome}</b><small>${tem ? `${plural(tem, "questão", "questões")} neste formato` : ["nenhuma neste formato", "nada estudado neste formato ainda", "nenhuma oficial neste formato"][cfg.visto]}</small></div><div class="passo"><button type="button" data-mais="-5" data-g="${q.id}" aria-label="Menos cinco de ${q.nome}"${v ? "" : " disabled"}>−</button><output>${v}</output><button type="button" data-mais="5" data-g="${q.id}" aria-label="Mais cinco de ${q.nome}"${v < tem ? "" : " disabled"}>+</button></div></li>`; }).join("");
    el.innerHTML = `${U.cab("Simulado", "As matérias misturadas, com relógio e correção só no fim. De cada dez questões, três fáceis, cinco médias e duas difíceis, enquanto houver de cada.")}
      ${g ? `<div class="retoma"><p><b>Você tem um simulado aberto.</b> ${g.itens.filter(x => x.r !== null).length} de ${g.itens.length} respondidas${g.lim ? `, restam ${hora(g.lim - g.foi)}` : ""}.</p><div class="acoes"><button type="button" class="entrar" data-s="volta">Continuar${U.SETA}</button><button type="button" class="vago" data-s="larga">Descartar</button></div></div>` : ""}
      <div class="simduas"><section><h3 class="menor">Quantas de cada matéria</h3><ul class="simg">${linhas}</ul></section><section><h3 class="menor">Como vai ser</h3><div class="simc">
        <label>De onde vêm ${opcoes("visto", [[1, "só do que já estudei"], [0, "de toda a matéria"], [2, "só questões oficiais de prova"]], cfg.visto)}</label><label>Formato ${opcoes("ce", [[0, "cinco alternativas"], [1, "certo ou errado"]], cfg.ce ? 1 : 0)}</label><label>Tempo ${opcoes("seg", [[0, "sem limite"], [90, "1 min 30 por questão"], [120, "2 min por questão"], [180, "3 min por questão"], [240, "4 min por questão"]], cfg.seg)}</label></div>
        ${cfg.ce ? `<p class="nota">Cada errada anula uma certa. Deixar em branco não tira ponto.</p>` : ""}<p class="falha" role="alert">${esc(aviso)}</p><button type="button" class="entrar" data-s="comeca"${n ? "" : " disabled"}>${n ? `Começar: ${plural(n, "questão", "questões")}${cfg.seg ? `, ${hora(n * cfg.seg)}` : ""}` : "Escolha as questões"}</button></section></div>
      ${hist.length ? `<h3 class="menor">Seus simulados</h3><ul class="simh">${hist.map(x => { const p = Math.max(0, Math.round(x.p * 100)); return `<li><span>${new Date(x.id).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}</span><div><i style="width:${p}%"></i></div><b>${p}%</b><small>${x.c} de ${x.n} certas${x.ce ? `, ${x.e} erradas` : ""}, em ${hora(x.t)}</small></li>`; }).join("")}</ul>` : ""}`; aviso = "";
  }
  function clique(e) {
    const m = e.target.closest("[data-mais]"); if (m) { const g = m.dataset.g, tem = acervo(GRUPOS.find(x => x.id === g), cfg.ce, cfg.visto).length, v = cfg.n[g] || 0, d = +m.dataset.mais; cfg.n[g] = Math.max(0, Math.min(tem, d > 0 ? v + 5 - v % 5 : v - (v % 5 || 5))); Revisoes.pinta(); const b = $(`[data-g="${g}"][data-mais="${d}"]`); (b && !b.disabled ? b : $(`[data-g="${g}"]:not(:disabled)`) || document.body).focus({ preventScroll: true }); return true; }
    const b = e.target.closest("[data-s]"); if (!b) return false; const q = b.dataset.s; if (q === "comeca") comeca(b); else if (q === "volta") { X = le(); X && abre(); } else if (q === "larga") { if (!b.dataset.certeza) { b.dataset.certeza = 1; b.textContent = "Descartar mesmo?"; return true; } apaga(); Revisoes.pinta(); } return true;
  }
  addEventListener("change", e => { const s = e.target.closest && e.target.closest("[data-sim]"); if (!s) return; const k = s.dataset.sim, v = +s.value; if (k === "seg") cfg.seg = v; else { cfg[k] = k === "ce" ? !!v : v; if (k === "ce") cfg.seg = cfg.seg && (v ? 90 : 180); reparte(Math.max(20, total())); } Revisoes.pinta(); const n = $(`[data-sim="${k}"]`); n && n.focus({ preventScroll: true }); });

  /* ---------- guardar o que está aberto ---------- */
  function le() { try { const o = JSON.parse(localStorage.getItem(CHAVE) || "null"); return o && Array.isArray(o.itens) && o.itens.length && o.id ? o : null; } catch (e) { return null; } }
  function guarda() { if (!X) return; const { banco, ...o } = X; try { localStorage.setItem(CHAVE, JSON.stringify({ ...o, itens: X.itens.map(({ q, ...x }) => x) })); } catch (e) { /* sem espaço: segue só enquanto a página estiver aberta */ } }
  const apaga = () => { try { localStorage.removeItem(CHAVE); } catch (e) { /* nada guardado */ } };

  /* ---------- a prova ---------- */
  function comeca(b) {
    const itens = GRUPOS.flatMap(g => cfg.n[g.id] ? escolhe(acervo(g, cfg.ce, cfg.visto), cfg.n[g.id]).sort((a, b) => a.j.localeCompare(b.j)) : []); if (!itens.length) return;
    X = { id: Date.now(), ce: cfg.ce, lim: cfg.seg * itens.length, foi: 0, at: 0, itens: itens.map(({ j, k, st, n }) => ({ j, k, st, n, r: null, d: 0, t: 0, o: null })) }; b.disabled = true; abre();
  }
  async function abre() {
    const eu = X, cx = Revisoes.toma({ sai: para, tecla }); cx.innerHTML = `<p class="nota">Preparando a prova.</p>`;
    const js = [...new Set(X.itens.map(x => x.j))], b = {}; await Promise.all(js.map(j => U.banco(j).then(x => { b[j] = x; }).catch(() => { }))); if (X !== eu) return;
    if (js.some(j => !b[j])) { aviso = "As questões não carregaram. Verifique a internet e tente de novo."; X = null; return Revisoes.larga(); }
    X.itens = X.itens.map(x => ({ ...x, q: U.pergunta(x.j, b[x.j], x.k) })).filter(x => x.q && x.q.y === "op"); X.itens.forEach(x => { if (!x.o || x.o.length !== x.q.o.length) x.o = x.q.f ? x.q.o.map((_, i) => i) : U.sorteia(x.q.o.map((_, i) => i)); }); X.at = Math.min(X.at, X.itens.length - 1);
    if (!X.itens.length) { X = null; apaga(); return Revisoes.larga(); } guarda(); anda(); mostra();
  }
  /* o relógio para quando a página some da tela ou a pessoa sai; ao voltar, continua de onde estava */
  function anda() { clearInterval(relogio); tique = Date.now(); relogio = setInterval(bate, 500); }
  function bate() { if (!X || X.nota) return; const h = Date.now(), d = document.hidden ? 0 : Math.min(5, (h - tique) / 1000); tique = h; X.foi += d; X.itens[X.at].t += d; const r = $("#sessao .relo"); if (r) { const v = X.lim ? X.lim - X.foi : X.foi; r.textContent = relo(v); r.classList.toggle("fim", X.lim > 0 && v < 300); } if (X.lim && X.foi >= X.lim) entrega(true); else if (Math.random() < .1) guarda(); }
  function para() { clearInterval(relogio); relogio = null; if (X && !X.nota) guarda(); X = null; }
  addEventListener("pagehide", () => { if (X && !X.nota) guarda(); });

  const enun = q => { const txt = q.q.split("___"), pre = `${q.h ? `<p class="hist">${rico(q.h)}</p>` : ""}`, tab = q.tb ? `<div class="rtab"><table><tbody>${q.tb.map(([a, b, f]) => `<tr${f ? ' class="f"' : ""}><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join("")}</tbody></table></div>` : ""; return `${pre}<h2 class="perg${q.q.length > 170 ? " longa" : ""}">${rico(txt[0])}${txt.length > 1 ? `<u class="vao">?</u>${rico(txt[1])}` : ""}</h2>${tab}${q.s ? `<p class="perg2">${rico(q.s)}</p>` : ""}`; };
  function mostra() {
    const x = X.itens[X.at], cx = $("#sessao"), ult = X.at === X.itens.length - 1, q = x.q, lado = q.o.length === 2;
    cx.innerHTML = `<div class="stopo simt"><button type="button" class="sai" aria-label="Pausar e sair">${U.XIS}</button><button type="button" class="mapa" aria-expanded="false"><b>${X.at + 1}</b> de ${X.itens.length}</button><span class="relo" role="timer" aria-label="${X.lim ? "Tempo restante" : "Tempo"}">${relo(X.lim ? X.lim - X.foi : X.foi)}</span></div><div class="quadro" hidden></div>
      <article style="${U.tom(x.j)}"><p class="de"><b>${esc(grupo(x.j).nome)}</b></p>${enun(q)}<div class="ops${lado ? " lado" : ""}" role="radiogroup" aria-label="Alternativas">${x.o.map((o, i) => `<button type="button" role="radio" data-o="${o}" aria-checked="${x.r === o}">${lado ? "" : `<i>${LETRAS[i]}</i>`}<span>${rico(q.o[o])}</span></button>`).join("")}</div></article>
      <div class="notas simn"><div><button type="button" data-v="antes"${X.at ? "" : " disabled"}>Anterior</button><button type="button" data-v="duvida" aria-pressed="${!!x.d}">Em dúvida</button><button type="button" class="forte" data-v="${ult ? "fim" : "depois"}">${ult ? "Entregar" : "Próxima"}</button></div></div>`;
    $("#revisao").scrollTop = 0; $(".sai", cx).onclick = () => Revisoes.larga(); $(".mapa", cx).onclick = quadro;
    $$(".ops button", cx).forEach(b => { b.onclick = () => { const o = +b.dataset.o; x.r = x.r === o ? null : o; $$(".ops button", cx).forEach(z => z.setAttribute("aria-checked", +z.dataset.o === x.r)); guarda(); }; });
    $(".notas", cx).onclick = e => { const b = e.target.closest("button"); if (!b) return; const v = b.dataset.v; if (v === "antes") vai(X.at - 1); else if (v === "depois") vai(X.at + 1); else if (v === "duvida") { x.d = x.d ? 0 : 1; b.setAttribute("aria-pressed", !!x.d); guarda(); } else quadro(true); };
  }
  function vai(i) { if (!X || i < 0 || i >= X.itens.length) return; X.at = i; guarda(); mostra(); }
  /* o quadro com todas as questões, que também serve para entregar */
  function quadro(entregar) {
    const z = $("#sessao .quadro"), abre = entregar === true || z.hidden, br = X.itens.filter(x => x.r === null).length, du = X.itens.filter(x => x.d).length; z.hidden = !abre; $("#sessao .mapa").setAttribute("aria-expanded", abre); if (!abre) return;
    z.innerHTML = `<ol>${X.itens.map((x, i) => `<li><button type="button" data-i="${i}" class="${x.r === null ? "" : "ok"}${x.d ? " duv" : ""}"${i === X.at ? ' aria-current="true"' : ""} aria-label="Questão ${i + 1}, ${x.r === null ? "em branco" : "respondida"}${x.d ? ", em dúvida" : ""}">${i + 1}</button></li>`).join("")}</ol><p>${br ? `${br === 1 ? "1 em branco" : `${br} em branco`}` : "Todas respondidas"}${du ? `, ${du} em dúvida` : ""}.</p><div class="acoes"><button type="button" class="entrar" data-e>Entregar e corrigir</button><button type="button" class="vago" data-c>Voltar à questão</button></div>`;
    z.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.i) vai(+b.dataset.i); else if ("e" in b.dataset) entrega(); else { z.hidden = true; $("#sessao .mapa").setAttribute("aria-expanded", false); } }; $("#revisao").scrollTop = 0; $("[data-e]", z).focus({ preventScroll: true });
  }
  function tecla(e) {
    if (!X || X.nota) { if (e.key === "Escape") Revisoes.larga(); return; } const k = e.key.toLowerCase(), o = $$("#sessao .ops button"); if (k === "escape") return Revisoes.larga(); if (e.target.closest && e.target.closest("summary")) return;
    if (k === "arrowright") return vai(X.at + 1); if (k === "arrowleft") return vai(X.at - 1); const ce = o.length === 2 ? { c: 0, e: 1 }[k] : undefined, i = ce !== undefined ? ce : "12345".includes(k) ? +k - 1 : "abcde".indexOf(k); if (k.length === 1 && o[i]) { e.preventDefault(); o[i].click(); }
  }

  /* ---------- correção ---------- */
  function entrega(acabou) {
    if (!X || X.nota) return; clearInterval(relogio); const l = X.itens, certa = x => x.r === x.q.a, c = l.filter(certa).length, br = l.filter(x => x.r === null).length, er = l.length - c - br, p = X.ce ? (c - er) / l.length : c / l.length; X.nota = { p, c, er, br };
    apaga(); ME.guardaSim({ id: X.id, n: l.length, c, e: er, t: Math.round(X.foi), p: Math.round(p * 1e4) / 1e4, ce: X.ce ? 1 : 0, m: Object.fromEntries(GRUPOS.map(g => [g.id, [l.filter(x => g.js.includes(x.j) && certa(x)).length, l.filter(x => g.js.includes(x.j)).length]]).filter(x => x[1][1])) });
    /* certa sem dúvida conta como sabida; certa em dúvida, como chute; errada ou em branco, como erro */
    l.forEach(x => ME.responde(x.j, x.k, certa(x) ? (x.d ? 0 : 3) : 1, x.t));
    const cx = $("#sessao"), taxa = m => { const t = m.length, k = m.filter(certa).length; return t ? [k, t, Math.round(k / t * 100)] : null; }, linha = (n, m) => { const t = taxa(m); return t ? `<li><span>${n}</span><div><i style="width:${t[2]}%"></i></div><b>${t[2]}%</b><small>${t[0]} de ${t[1]}</small></li>` : ""; }, ruins = l.map((x, i) => [x, i]).filter(([x]) => !certa(x)), duv = l.filter(x => certa(x) && x.d).length, chut = l.filter(x => x.r !== null && x.d), med = X.foi / l.length;
    cx.innerHTML = `<div class="stopo"><button type="button" class="sai" aria-label="Fechar">${U.XIS}</button><b>Resultado do simulado</b></div><div class="rfim">${U.cab(X.ce ? `${(c - er).toLocaleString("pt-BR")} pontos de ${l.length}` : `${c} de ${l.length} certas`, `${acabou ? "O tempo acabou. " : ""}${X.ce ? `${c} certas, ${er} erradas${br ? ` e ${br} em branco` : ""}. ` : br ? `${br === 1 ? "1 ficou" : `${br} ficaram`} em branco. ` : ""}Nota de ${Math.max(0, Math.round(p * 100))}%, em ${hora(X.foi)}, ${relo(med)} por questão.`)}
      <div class="simduas"><section><h3 class="menor">Por matéria</h3><ul class="simh">${GRUPOS.map(g => linha(g.nome, l.filter(x => g.js.includes(x.j)))).join("")}</ul></section><section><h3 class="menor">Por dificuldade</h3><ul class="simh">${[1, 2, 3].map(n => linha(["", "Fáceis", "Médias", "Difíceis"][n], l.filter(x => x.n === n))).join("")}</ul>${chut.length ? `<p class="nota">Das ${chut.length} em dúvida, você acertou ${duv}. Elas voltam amanhã para conferir.</p>` : ""}</section></div>
      <div class="acoes">${ruins.length ? `<button type="button" class="entrar" data-refaz>Refazer ${ruins.length === 1 ? "o erro" : `os ${ruins.length} erros`} agora</button>` : ""}<button type="button" class="vago" data-fecha>Fechar</button></div>
      ${ruins.length ? `<h3 class="menor">O que escapou</h3><p class="rsub">${ruins.length === 1 ? "Já está" : "Já estão"} na aba Erros e na revisão de hoje.</p><div class="lerros simr">${ruins.map(([x, i]) => { const q = x.q, L = v => q.o.length === 2 ? "" : LETRAS[x.o.indexOf(v)] + ", "; return `<details style="${U.tom(x.j)}"><summary><span>${i + 1}. ${rico(q.q.replace("___", "…").split("\n")[0])}</span><small>${esc(grupo(x.j).nome)}, ${esc(U.nome(x.j, x.st))}</small></summary><div class="resposta">${q.s ? `<p>${rico(q.s)}</p>` : ""}<p><b>${x.r === null ? "Você deixou em branco." : `Você marcou:</b> ${L(x.r)}${rico(q.o[x.r])}<b>`}</b></p><p><b>Resposta:</b> ${L(q.a)}${rico(q.o[q.a])}</p>${q.e ? paras(q.e) : ""}${x.r !== null && q.ret && q.ret[x.r] && q.ret[x.r] !== q.e ? `<p>${rico(q.ret[x.r])}</p>` : ""}${q.b ? `<p class="base">${rico(q.b)}</p>` : ""}${U.linkTec(q)}<a href="#${U.vaiAo(x.j, x.st, q.i)}">${x.j === "tec" ? "Ver em Minhas questões" : `Reler em ${esc(U.jogo(x.j).nome)}`}</a></div></details>`; }).join("")}</div>` : ""}</div>`;
    $("#revisao").scrollTop = 0; $(".sai", cx).onclick = $("[data-fecha]", cx).onclick = () => { X = null; Revisoes.larga(); }; const rf = $("[data-refaz]", cx); if (rf) rf.onclick = () => { const it = ruins.map(([x]) => ({ j: x.j, k: x.k, st: x.st })); X = null; Revisoes.larga(); Revisoes.comeca(it, "Erros do simulado"); }; (rf || $("[data-fecha]", cx)).focus({ preventScroll: true });
  }
  Revisoes.nova("simulado", { tela, clique });
  return { get aberto() { return X; }, acervo, escolhe, GRUPOS };
})();
