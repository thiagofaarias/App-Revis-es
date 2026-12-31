/* Revisões: o plano do dia, os erros, a fixação e a sessão que mistura perguntas dos nove jogos e as que a pessoa colou.
   Endereços: #revisoes, #revisoes-erros e #revisoes-fixacao. As perguntas vêm de perguntas/<jogo>.json, só dos jogos usados.
   Cronograma (plano.js), simulado (simulado.js) e questões coladas (questoes.js) são abas à parte, incluídas com Revisoes.nova(). */
window.Revisoes = (() => {
  const R = Revisao, ME = Memoria, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), TEC = { id: "tec", nome: "Minhas questões", materia: null }, jogo = id => id === "tec" ? TEC : JOGOS.find(j => j.id === id), tom = j => `--dele:${j === "tec" ? "#d9e6ea" : PALETA[jogo(j).materia].tom}`, foto = j => j === "tec" ? "img/o-tec.svg" : `img/o-${j}.webp`, TODOS = [...JOGOS, TEC];
  const NIVEL = ["ideia", "fácil", "média", "difícil"];
  /* texto dos jogos: **destaque**, __exceção__, [A:conta], linha nova = parágrafo */
  const rico = t => esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/__(.+?)__/g, "<em>$1</em>").replace(/\[[APLRD]:(.+?)\]/g, "<strong>$1</strong>").replace(/R\$ (?=\d)/g, "R$$\u00a0"), paras = t => String(t).split("\n").map(p => `<p>${rico(p)}</p>`).join("");
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`, sorteia = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, OK = ic("M5 12.5l4.5 4.500L19 7.500"), XIS = ic("M6 6l12 12M18 6 6 18"), SETA = ic("M4 12h15M13 5l7 7-7 7"), CALMO = matchMedia("(prefers-reduced-motion: reduce)");
  const SEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"], diaSem = d => SEM[new Date(d + "T12:00:00").getDay()], curta = d => d.slice(8) + "/" + d.slice(5, 7);
  const volta = d => { const n = R.entre(R.data(), d); return n <= 0 ? "hoje" : n === 1 ? "amanhã" : n < 45 ? `em ${n} dias` : `em ${Math.round(n / 30)} meses`; };
  const minutos = n => { const m = Math.max(1, Math.round(n * ME.G.seg / 60)); return m < 60 ? plural(m, "minuto", "minutos") : `${Math.floor(m / 60)} h ${m % 60 ? m % 60 + " min" : ""}`.trim(); };
  const lista = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1];
  let P = null, aba = "hoje", S = null, dono = null, pronto = false;

  /* ---------- bancos ---------- */
  const bancos = {}, leis = {}, pega = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
  const banco = j => j === "tec" ? Promise.resolve({ meta: { paradas: {} }, m: new Map(ME.questoes().map(q => ["t:" + q.id, deTec(q)])) }) : bancos[j] = bancos[j] || pega(`perguntas/${j}.json`).then(l => { const m = new Map(l.map(x => [x.k, x])); return { meta: m.get("_"), m }; }).catch(e => { delete bancos[j]; throw e; });
  function pergunta(j, b, k) { return b.m.get(k) || (k.startsWith("z:") ? duelo(j, b, k) : null); }
  /* a questão colada no formato das outras. A ordem das alternativas só fica fixa quando uma delas fala das outras */
  const numeros = o => o.every(x => /^(R\$ ?)?[\d.,]+ ?%?$/.test(x)), deTec = q => ({ k: "t:" + q.id, y: "op", tec: 1, h: [q.h, q.s].filter(Boolean).join(". "), q: q.q, o: q.o, a: q.a, f: q.o.length < 3 || numeros(q.o) || q.o.some(x => /\b(todas|nenhuma|anteriores|alternativas?)\b/i.test(x)) ? 1 : 0, e: q.e, u: q.u, n: 2 });
  /* duelo montado na hora com as fichas de duas paradas, na mesma ordem em que o jogo monta */
  function duelo(j, b, k) {
    const m = k.match(/^z:(\w+)\+(\w+)\.(\d+)$/), p = m && b.meta.paradas[m[1]], q = m && b.meta.paradas[m[2]]; if (!p || !q || !p.d || !q.d) return null; const l = [], arq = j === "arquipelago", poe = (z, lado, pt) => z && l.push([z[0], lado, `${z[1]} (${z[2]}).`]);
    if (arq) {
      const q40 = ["hotel", "bar", "agencia"], sn = b.meta.sinal, A = p.d, B = q.d; if (q40.includes(m[1]) && q40.includes(m[2])) l.push(["Redução de 40% na alíquota", 1, "Clube dos 40."]); else { poe(A.aliq, 0); poe(B.aliq, 2); } poe(A.base, 0); poe(B.base, 2);
      if (A.cred[0] === B.cred[0]) l.push([sn[A.cred[0]], 1, `${p.n}: ${A.cred[2]}. ${q.n}: ${B.cred[2]}.`]); else { l.push(["Crédito: " + sn[A.cred[0]].toLowerCase(), 0, `${A.cred[1]} (${A.cred[2]}).`]); l.push(["Crédito: " + sn[B.cred[0]].toLowerCase(), 2, `${B.cred[1]} (${B.cred[2]}).`]); } l.push([A.pega[0], 0, A.pega[1] + "."], [B.pega[0], 2, B.pega[1] + "."]);
    } else for (const d of ["quem", "func", "comp", "num"]) { const x = p.d[d], y = q.d[d]; if (x && y && x[0] === y[0]) poe(x, 1); else { poe(x, 0); poe(y, 2); } }
    const x = l[+m[3]], nome = z => arq ? z.n : z.c || z.n; return x ? { k, r: x[1] === 2 ? m[2] : m[1], y: "op", q: x[0], s: "De quem é esta característica?", o: [nome(p), "Os dois", nome(q)], a: x[1], f: 1, e: x[2] } : null;
  }

  /* ---------- o que fazer hoje ---------- */
  /* as que estão mais perto de sumir vêm antes; quem errou por último passa na frente */
  const urgentes = l => { const h = R.data(); return [...l].sort((a, b) => (a.c ? 1 : 0) - (b.c ? 1 : 0) || R.chance(R.entre(R.data(a.t), h), a.S) - R.chance(R.entre(R.data(b.t), h), b.S)); };
  /* intercala: nunca duas seguidas da mesma parada, se der; a lembrança livre (i:) vem antes da múltipla escolha da mesma ideia */
  function intercala(l) {
    const g = new Map(); sorteia(l).sort((a, b) => /^i:/.test(b.k) - /^i:/.test(a.k)).forEach(x => { const c = x.j + "/" + x.st; g.has(c) ? g.get(c).push(x) : g.set(c, [x]); }); const r = []; let ant = "", jogoAnt = "";
    while (r.length < l.length) { const c = [...g].filter(([k, v]) => v.length).map(([k, v]) => [v.length + (k === ant ? -1e4 : 0) + (v[0].j === jogoAnt ? -v.length * .5 : 0) + Math.random(), k]).sort((a, b) => b[0] - a[0])[0][1]; const x = g.get(c).shift(); r.push(x); ant = c; jogoAnt = x.j; } return r;
  }
  const REF = ["expresso", "arquipelago", "esplanada"], ordem = j => P.assuntos().filter(a => a.j === j);
  const vista = (j, st) => { const c = ME.M[j].cen[st] || []; return REF.includes(j) ? c.includes("fim") : c.length; };
  /* perguntas ainda não respondidas do que já foi estudado */
  function ineditas() {
    const r = []; for (const j of JOGOS.map(x => x.id)) for (const st in ME.indice[j] || {}) { const c = ME.M[j].cen[st]; if (!c || !c.length) continue; const ks = ME.indice[j][st].chaves, total = ks.filter(k => k.startsWith("i:")).length, fim = REF.includes(j) ? c.includes("fim") : c.length >= total;
      for (const k of ks) { if (ME.M[j].box[k]) continue; const m = k.match(/^[ic]:.*\.(\d+)$/); if (m && !REF.includes(j) ? c.includes(+m[1]) : fim) r.push({ j, k, st }); } } return r;
  }
  /* questões no nível da prova, das ideias já vistas: primeiro as das ideias mais firmes, com mais médias e difíceis do que fáceis */
  const daProva = () => ineditas().map(x => ({ ...x, f: ME.ficha(x.j, x.k) })).filter(x => x.f.n > 1 || x.f.n && ME.deProva(x.f.f));
  function treino(n = 10) {
    const firme = new Map(), id = x => `${x.j}/${x.st}/${x.f ? x.f.i : ME.ficha(x.j, x.k).i}`; ME.lista().forEach(x => { const c = id(x); firme.set(c, Math.max(firme.get(c) || 0, x.c ? x.S : 0)); });
    const l = sorteia(daProva()).map(x => [(firme.get(id(x)) || 0) >= 7 ? 2 : firme.get(id(x)) ? 1 : 0, x]).sort((a, b) => b[0] - a[0]).map(x => x[1]), r = [], ja = new Set(), falta = { 1: Math.round(n * .2), 2: Math.round(n * .5), 3: Math.round(n * .3) };
    for (const volta of [0, 1, 2]) for (const x of l) { if (r.length >= n || r.includes(x)) continue; if (volta < 2 && ja.has(id(x))) continue; if (!volta && falta[x.f.n] < 1) continue; falta[x.f.n]--; ja.add(id(x)); r.push(x); } return r;
  }
  /* o próximo assunto novo: o do cronograma, se houver; senão, seguindo o jogo em que a pessoa estudou por último */
  function proximo() {
    const A = P.assuntos(); if (!A.length) return null; const dp = window.Plano ? Plano.vez() : null; if (dp === false) return null; if (dp) return abreEm(dp); const fresco = j => { const d = Object.keys(ME.M[j].dias).sort().pop() || ""; return d + "/" + String(ME.M[j].dias[d] || 0).padStart(5, "0"); };
    const ids = JOGOS.map(j => j.id), usados = ids.filter(j => Object.keys(ME.M[j].cen).length).sort((a, b) => fresco(b).localeCompare(fresco(a))), fila = [...usados, P.atual(), ...ids];
    for (const j of fila) { const l = ordem(j), u = ME.M[j].ult, ini = u ? Math.max(0, l.findIndex(a => a.id === u[0])) : 0;
      for (let i = 0; i < l.length; i++) { const a = l[(ini + i) % l.length], c = ME.M[j].cen[a.id] || []; if (REF.includes(j)) { if (!c.includes("fim")) return { j, st: a, tit: a.nome, h: `jogar-${j}-${P.rota(jogo(j), a.id)}` }; continue; } const k = a.ideias.findIndex((_, q) => !c.includes(q)); if (k >= 0) return { j, st: a, tit: a.ideias[k][0], sub: a.nome, h: `jogar-${j}-${P.rota(jogo(j), a.id, k + 1)}` }; } }
    return null;
  }
  /* a primeira ideia que falta num assunto */
  function abreEm(a) { const c = ME.M[a.j].cen[a.id] || [], k = REF.includes(a.j) ? -1 : a.ideias.findIndex((_, q) => !c.includes(q)); return k < 0 ? { j: a.j, st: a, tit: a.nome, h: `jogar-${a.j}-${P.rota(jogo(a.j), a.id)}` } : { j: a.j, st: a, tit: a.ideias[k][0], sub: a.nome, h: `jogar-${a.j}-${P.rota(jogo(a.j), a.id, k + 1)}` }; }
  const doDia = f => { const l = urgentes(ME.devidas(f)), t = ME.G.cfg.teto; return f && f.j || !t ? l : l.slice(0, Math.max(0, t - ME.hoje()[1])); };
  const porJogo = l => TODOS.map(j => [j, l.filter(x => x.j === j.id).length]).filter(x => x[1]);

  /* ---------- as três abas ---------- */
  const cab = (t, sub) => `<h2 class="rtit">${t}</h2>${sub ? `<p class="rsub">${sub}</p>` : ""}`;
  const passo = (n, feito, tit, sub, bot) => `<li class="${feito ? "feito" : ""}"><i>${feito ? OK : n}</i><div><h3>${tit}</h3><p>${sub}</p></div>${bot || ""}</li>`;
  function telaHoje() {
    const todas = ME.devidas(), l = doDia(), h = ME.hoje(), sobra = todas.length - l.length, seq = ME.sequencia(), px = proximo(), novas = daProva(), pl = window.Plano && Plano.conta(), meta = pl && pl.hoje, nunca = !ME.lista().length, pj = porJogo(l), am = ME.agenda(2)[1].n;
    const tit = nunca ? "Nada para rever ainda" : l.length ? `${plural(l.length, "pergunta", "perguntas")} para rever hoje` : h[1] ? "Revisão de hoje feita" : "Revisões em dia";
    const sub = nunca ? "Responda às primeiras perguntas em qualquer jogo. Elas voltam aqui no dia certo." : [l.length ? `Cerca de ${minutos(l.length)}.` : am ? `Amanhã voltam ${plural(am, "pergunta", "perguntas")}.` : "Nada volta amanhã.", seq > 1 ? `${seq} dias seguidos de estudo.` : "", pl && pl.dias > 0 ? `${pl.dias === 1 ? "Falta 1 dia" : `Faltam ${pl.dias} dias`} para a prova.` : ""].filter(Boolean).join(" ");
    const p1 = passo(1, !l.length && !nunca, l.length ? "Faça a revisão" : nunca ? "Revisão" : `Revisão feita${h[1] ? `: ${h[2]} de ${h[1]} certas` : ""}`, l.length ? `De ${lista(pj.slice(0, 4).map(x => esc(x[0].nome)))}${pj.length > 4 ? " e outros" : ""}${pj.length > 1 ? ", misturadas de propósito" : ""}.${sobra > 0 ? ` Outras ${sobra} ficam para os próximos dias.` : ""}` : sobra > 0 ? `Sua meta de hoje foi cumprida. ${plural(sobra, "pergunta ficou", "perguntas ficaram")} para depois.` : nunca ? "Começa quando você responder às primeiras perguntas." : "O que você sabe fica quieto até perto de esquecer.", l.length ? `<button type="button" class="entrar" data-ir="hoje">Começar${SETA}</button>` : sobra > 0 ? `<button type="button" class="vago" data-ir="mais">Rever mais ${Math.min(20, sobra)}</button>` : "");
    const cumpriu = meta ? meta.feitas >= meta.ideias && meta.ideias > 0 : h[3] > 0;
    const p2 = px ? passo(2, cumpriu, cumpriu ? `Assunto novo: ${plural(h[3], "ideia vista", "ideias vistas")} hoje` : meta && meta.ideias ? `Assunto novo: ${meta.feitas ? `${meta.feitas} de ${meta.ideias} ideias` : `meta de ${plural(meta.ideias, "ideia", "ideias")}`}` : "Avance num assunto novo", `${esc(jogo(px.j).nome)}: ${esc(px.tit)}${px.sub ? `, em ${esc(px.sub)}` : ""}.`, `<a class="${l.length || h[3] ? "vago" : "entrar"}" href="#${px.h}">Abrir</a>`) : "";
    const nq = Math.min(10, novas.length), p3 = passo(px ? 3 : 2, h[4] >= 10, h[4] >= 10 ? `${h[4]} perguntas novas hoje` : "Questões no nível da prova", novas.length ? `${novas.length === 1 ? "1 questão" : `${novas.length} questões`}, a maioria média ou difícil, dos assuntos que você já viu.` : "Elas aparecem quando você terminar um assunto.", nq ? `<button type="button" class="vago" data-ir="novas">Treinar ${nq}</button>` : "");
    const ag = ME.agenda(14), max = Math.max(1, ...ag.map(x => x.n));
    return `<div class="rhoje"><div>${cab(tit, sub)}<ol class="passos">${p1}${p2}${p3}</ol></div><div class="rlado">
      <figure class="agenda"><figcaption>Próximos 14 dias</figcaption><div class="cols" role="img" aria-label="${ag.map(x => `${curta(x.dia)}: ${x.n}`).join("; ")}">${ag.map((x, i) => `<div class="${i ? "" : "ja"}"><b>${x.n || ""}</b><i style="height:${x.n ? Math.max(3, x.n / max * 100) : 0}%"></i><span>${i ? diaSem(x.dia) : "hoje"}</span><small>${x.dia.slice(8)}</small></div>`).join("")}</div></figure>
      ${todas.length ? `<h3 class="menor">Só de um jogo</h3><ul class="porjogo">${porJogo(todas).map(([j, n]) => `<li style="${tom(j.id)}"><button type="button" data-so="${j.id}"><img src="${foto(j.id)}" alt=""><span>${esc(j.nome)}</span><b>${n}</b></button></li>`).join("")}</ul>` : ""}
      <label class="teto">Revisões por dia <select id="teto">${[20, 30, 50, 80, 0].map(n => `<option value="${n}"${n === ME.G.cfg.teto ? " selected" : ""}>${n ? "até " + n : "todas"}</option>`).join("")}</select></label></div></div>`;
  }
  const ONDE = (j, st) => (ME.indice[j] && ME.indice[j][st] || {}).nome || "", vaiAo = (j, st, i) => { if (j === "tec") return "revisoes-questoes"; const tem = P.assuntos().some(a => a.j === j && a.id === st); return `jogar-${j}${tem ? "-" + P.rota(jogo(j), st, i === undefined ? undefined : i + 1) : ""}`; };
  const certaDe = x => x.y === "op" ? x.o[x.a] : x.y === "re" ? x.x.replace(/\{(.+?)\}/g, "**$1**") : x.mm || "";
  const ERROU_FORA = `<a class="vago cola" href="#revisoes-questoes">Colar uma questão que errei no TEC</a>`;
  async function telaErros(alvo) {
    const l = ME.erradas().sort((a, b) => a.c - b.c || b.l - a.l || a.S - b.S), eu = telaErros.vez = (telaErros.vez || 0) + 1;
    if (!l.length) { alvo.innerHTML = cab("Nenhum erro pendente", ME.lista().length ? "Quando você errar uma pergunta em qualquer jogo, ela aparece aqui até ficar firme." : "Os erros de todos os jogos vão aparecer aqui.") + ERROU_FORA; return; }
    alvo.innerHTML = cab(`${plural(l.length, "erro para recuperar", "erros para recuperar")}`, "Cada um volta no dia seguinte e depois em prazos maiores. Sai daqui quando a lembrança passar de uma semana.") + `<button type="button" class="entrar" data-ir="erros">Refazer ${l.length > 20 ? "os 20 piores" : l.length === 1 ? "agora" : "todos agora"}${SETA}</button>${ERROU_FORA}<div class="lerros"><p class="nota">Carregando as perguntas.</p></div>`;
    const js = [...new Set(l.map(x => x.j))], b = {}; await Promise.all(js.map(j => banco(j).then(x => { b[j] = x; }).catch(() => { }))); if (eu !== telaErros.vez || aba !== "erros" || S) return;
    $(".lerros", alvo).innerHTML = js.map(j => { const m = l.filter(x => x.j === j); return `<section style="${tom(j)}"><h3><img src="${foto(j)}" alt="">${esc(jogo(j).nome)}<small>${plural(m.length, "erro", "erros")}</small></h3>${m.map(x => { const q = b[j] && pergunta(j, b[j], x.k); return !q ? "" : `<details><summary><span>${rico(q.q.replace("___", "…").split("\n")[0])}</span><small>${esc(ONDE(j, x.st))}. ${x.l > 1 ? `Errou ${x.l} vezes` : "Errou 1 vez"}, volta ${volta(x.vem)}.${x.l >= 4 ? " <b>Releia a ideia antes de tentar de novo.</b>" : ""}</small></summary><div class="resposta"><p><b>Resposta:</b> ${rico(certaDe(q))}</p>${q.e ? paras(q.e) : ""}${q.b ? `<p class="base">${rico(q.b)}</p>` : ""}<a href="#${vaiAo(j, x.st, q.i)}">${j === "tec" ? "Ver em Minhas questões" : "Reler no jogo"}</a></div></details>`; }).join("")}</section>`; }).join("");
  }
  const fase = x => x.S < 7 ? 0 : x.S < 30 ? 1 : 2, FASES = ["Nova na memória", "Firmando", "Fixada"], barra = (n, alta) => { const t = n[0] + n[1] + n[2]; return `<div class="fases ${alta ? "alta" : ""}" role="img" aria-label="${FASES.map((f, i) => `${f}: ${n[i]}`).join(", ")}">${n.map((v, i) => v ? `<i class="f${i}" style="flex:${v}">${alta && v / t > .09 ? v : ""}</i>` : "").join("")}</div>`; };
  /* até que dificuldade a pessoa já foi cobrada: a fixação só vale para a prova quando as médias e as difíceis também firmam */
  function telaNiveis(l) {
    const n = [0, 1, 2, 3].map(v => { const m = l.filter(x => ME.ficha(x.j, x.k).n === v); return [m.length, m.filter(x => x.c).length, m.filter(x => x.c && x.S >= 30).length]; }), max = Math.max(...n.map(x => x[0])), alto = n[2][0] + n[3][0], nome = ["Lembrar a ideia", "Questão fácil", "Questão média", "Questão difícil"];
    return `<section class="niveis"><h3 class="menor">Até onde você já foi cobrado</h3><p>${!alto ? "Até agora você só respondeu perguntas fáceis, então a fixação acima ainda mede o básico." : alto < l.length * .25 ? `Só ${plural(alto, "das suas respostas foi", "das suas respostas foram")} em questão média ou difícil, então a fixação acima ainda mede o básico.` : `${Math.round(alto / l.length * 100)}% das perguntas que você respondeu são médias ou difíceis.`} Quando uma ideia firma, a revisão passa a cobrar uma questão mais difícil dela.</p><ul>${n.map(([t, c], v) => `<li><span>${nome[v]}</span><div><i style="width:${max ? t / max * 100 : 0}%"></i></div><b>${t}</b><small>${t ? `${Math.round(c / t * 100)}% certas na última vez` : "nenhuma ainda"}</small></li>`).join("")}</ul></section>`;
  }
  function telaFixacao() {
    const l = ME.lista(), h = R.data(); if (!l.length) return cab("Sua fixação aparece aqui", "Responda às primeiras perguntas em qualquer jogo e volte.");
    const conta = m => m.reduce((a, x) => (a[fase(x)]++, a), [0, 0, 0]), media = (m, mais = 0) => m.reduce((s, x) => s + (x.c ? R.chance(R.entre(R.data(x.t), h) + mais, x.S) : 0), 0) / m.length,      // o que está errado conta como não lembrado
       pct = v => Math.round(v * 100) + "%", tot = conta(l), ac = ME.acerto();
    const st = {}; l.forEach(x => { const c = x.j + "/" + x.st; (st[c] = st[c] || []).push(x); }); const fracas = Object.values(st).filter(m => m.length > 2).map(m => [m, m.reduce((s, x) => s + Math.min(30, x.S), 0) / m.length, m.filter(x => !x.c || x.l > 0 && x.S < 7).length]).sort((a, b) => b[2] / b[0].length - a[2] / a[0].length || a[1] - b[1]).slice(0, 5);
    const total = j => Object.values(ME.indice[j] || {}).reduce((s, x) => s + x.chaves.length, 0);
    return `${cab(`${plural(tot[2], "pergunta fixada", "perguntas fixadas")} de ${l.length}`, "Fixada é a que você ainda lembraria daqui a um mês sem rever.")}
      <div class="rfix">${barra(tot, true)}<ul class="leg">${FASES.map((f, i) => `<li><i class="f${i}"></i>${f}<span>${["volta em menos de 7 dias", "volta de 7 a 30 dias", "volta depois de 30 dias"][i]}</span></li>`).join("")}</ul></div>
      <dl class="nums"><div><dt>Você lembraria hoje</dt><dd>${pct(media(l))}</dd></div><div><dt>Lembraria daqui a 30 dias, sem rever</dt><dd>${pct(media(l, 30))}</dd></div>${ac ? `<div><dt>Acertos nas revisões, últimos 30 dias</dt><dd>${pct(ac[0] / ac[1])}</dd></div>` : ""}</dl>
      ${telaNiveis(l)}
      <div class="rduas"><section><h3 class="menor">Por jogo</h3><ul class="fjogos">${TODOS.filter(j => l.some(x => x.j === j.id)).map(j => { const m = l.filter(x => x.j === j.id); return `<li style="${tom(j.id)}"><img src="${foto(j.id)}" alt=""><div><b>${esc(j.nome)}</b><small>Respondeu ${m.length} de ${total(j.id)}. Lembraria de ${pct(media(m))} hoje.</small>${barra(conta(m))}</div></li>`; }).join("")}</ul>${JOGOS.some(j => !l.some(x => x.j === j.id)) ? `<p class="faltam">Ainda sem respostas: ${lista(JOGOS.filter(j => !l.some(x => x.j === j.id)).map(j => `<a href="#ver-${j.id}">${esc(j.nome)}</a>`))}.</p>` : ""}</section>
      <section>${fracas.length ? `<h3 class="menor">Onde está mais fraco</h3><ol class="fracas">${fracas.map(([m, s, e]) => { const x = m[0]; return `<li style="${tom(x.j)}"><div><b>${esc(ONDE(x.j, x.st))}</b><small>${esc(jogo(x.j).nome)}. ${e ? plural(e, "erro pendente", "erros pendentes") : `Dura uns ${Math.max(1, Math.round(s))} dias na memória`}.</small></div><button type="button" class="vago" data-st="${esc(x.j + "/" + x.st)}">Rever</button></li>`; }).join("")}</ol>` : ""}
      <details class="como"><summary>Como o prazo é calculado</summary><p>O portal usa o FSRS, algoritmo aberto de repetição espaçada, o mesmo oferecido no Anki. Ele estima quanto tempo cada lembrança dura e marca a volta para o dia em que a sua chance de lembrar cai a 90%.</p><p>Acertando sempre no dia, a mesma pergunta volta em cerca de 2 dias, 12 dias, 50 dias e depois 6 meses, que é o limite. Errou, ela volta na mesma sessão, de novo no dia seguinte, e o prazo recomeça curto.</p><p>Depois que uma ideia passa de uma semana de prazo, a revisão troca a pergunta por outra mais difícil da mesma ideia. Se você acerta, a nova já começa com metade do prazo da ideia. Essa troca é regra do portal, não do FSRS.</p><ul><li><b>Curva do esquecimento:</b> sem rever, a lembrança cai rápido no começo e devagar depois (Ebbinghaus, 1885).</li><li><b>Espaçar vale mais que repetir no mesmo dia</b> (Cepeda e outros, 2006, revisão de 184 artigos).</li><li><b>Responder fixa mais que reler</b> (Roediger e Karpicke, 2006).</li><li><b>Misturar assuntos ajuda a distinguir o que é parecido</b> (Rohrer e Taylor, 2007).</li></ul></details></section></div>`;
  }

  /* ---------- painel ---------- */
  const NOVAS = {}, ABAS = [["hoje", "Hoje"], ["cronograma", "Cronograma"], ["simulado", "Simulado"], ["erros", "Erros"], ["fixacao", "Fixação"], ["questoes", "Minhas questões"]];
  function monta() {
    const s = document.createElement("section"); s.id = "revisao"; s.hidden = true; s.tabIndex = -1; s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true"); s.setAttribute("aria-label", "Revisões");
    s.innerHTML = `<div class="rtopo"><nav class="abas scroll" aria-label="Revisões">${ABAS.filter(([a]) => NOVAS[a] || /^(hoje|erros|fixacao)$/.test(a)).map(([a, n]) => `<a href="#revisoes${a === "hoje" ? "" : "-" + a}" data-a="${a}">${n}<b hidden></b></a>`).join("")}</nav><a class="vago" id="rfecha" href="#" aria-label="Fechar"><span>Fechar</span>${XIS}</a></div><div id="rcorpo"></div><div id="sessao" hidden></div>`;
    $("#palco").before(s);
    s.addEventListener("click", e => {
      if (NOVAS[aba] && NOVAS[aba].clique && !S && NOVAS[aba].clique(e)) return; const b = e.target.closest("[data-ir],[data-so],[data-st]"); if (!b) return; const q = b.dataset.ir;
      if (b.dataset.so) comeca(intercala(doDia({ j: b.dataset.so })), jogo(b.dataset.so).nome);
      else if (b.dataset.st) { const [j, st] = b.dataset.st.split("/"); comeca(intercala(urgentes(ME.lista({ j }).filter(x => x.st === st)).slice(0, 20)), ONDE(j, st)); }
      else if (q === "hoje") comeca(intercala(doDia()), "Revisão de hoje"); else if (q === "mais") comeca(intercala(urgentes(ME.devidas()).slice(0, 20)), "Mais revisão");
      else if (q === "erros") comeca(intercala(ME.erradas().sort((a, b) => a.c - b.c || b.l - a.l || a.S - b.S).slice(0, 20)), "Refazer os erros"); else if (q === "novas") comeca(intercala(treino()), "Nível da prova");
    });
    s.addEventListener("change", e => { if (e.target.id === "teto") { ME.configura({ teto: +e.target.value }); pinta(); } });
    $("#rfecha").onclick = e => { e.preventDefault(); location.hash = "ver-" + P.atual(); };
    addEventListener("keydown", e => { if (s.hidden || e.ctrlKey || e.metaKey || e.altKey) return; if (S) return tecla(e); if (e.key === "Escape") $("#rfecha").click(); });
  }
  function pinta(sozinha) {
    if (sozinha === true && NOVAS[aba] && NOVAS[aba].ocupada && NOVAS[aba].ocupada()) return; if ($("#revisao").hidden || S) return; const c = $("#rcorpo"), er = ME.erradas().length, fo = document.activeElement && document.activeElement.id;
    $$(".abas a").forEach(a => { a.toggleAttribute("aria-current", a.dataset.a === aba); const b = $("b", a), n = a.dataset.a === "erros" ? er : a.dataset.a === "hoje" ? ME.falta() : 0; b.hidden = !n; b.textContent = n; }); if ($(".abas").scrollWidth !== faixa) centra();
    if (!pronto) { c.innerHTML = cab("Carregando suas revisões"); return; } if (NOVAS[aba]) NOVAS[aba].tela(c); else if (aba === "erros") telaErros(c); else c.innerHTML = aba === "hoje" ? telaHoje() : telaFixacao(); if (fo === "teto") $("#teto") && $("#teto").focus();
  }
  /* deixa a aba atual inteira à vista; refaz quando a faixa muda de largura (letra que carregou, número que apareceu) */
  let faixa = 0; function centra() { const nv = $(".abas"), at = nv && $("[aria-current]", nv); if (!at || !nv.clientWidth) return; faixa = nv.scrollWidth; nv.scrollTo({ left: at.offsetLeft - (nv.clientWidth - at.offsetWidth) / 2 }); }
  function abre(a = "hoje") { aba = a; const s = $("#revisao"); if (S) termina(true); if (s.hidden) { dono = document.activeElement; s.hidden = false; $("#frente").inert = true; P.pausa(true); } s.scrollTop = 0; pinta(); s.focus({ preventScroll: true }); centra(); if (document.fonts) document.fonts.ready.then(centra); }
  function fecha() { const s = $("#revisao"); if (!s || s.hidden) return; if (S) termina(true); s.hidden = true; $("#rcorpo").innerHTML = ""; $("#frente").inert = false; P.pausa(false); selo(); dono && dono.isConnected && dono.focus({ preventScroll: true }); }

  /* ---------- sessão ---------- */
  async function comeca(itens, titulo) {
    if (!itens.length) return; const cx = $("#sessao"); $("#rcorpo").hidden = true; $(".rtopo").hidden = true; cx.hidden = false; itens = ME.escada(itens); $("#revisao").scrollTop = 0; S = { titulo, fila: [], i: 0, prim: new Map(), pend: null }; const eu = S; cx.innerHTML = `<div class="stopo"><button type="button" class="sai" aria-label="Sair da revisão">${XIS}</button><b>${esc(titulo)}</b></div><p class="nota">Preparando as perguntas.</p>`; $(".sai", cx).onclick = () => termina(true);
    const js = [...new Set(itens.map(x => x.j))], b = {}; await Promise.all(js.map(j => banco(j).then(x => { b[j] = x; }).catch(() => { }))); if (S !== eu) return;
    itens = itens.map(x => x.por && b[x.j] && !pergunta(x.j, b[x.j], x.k) ? { ...x, k: x.por, por: null } : x); S.fila = itens.map(x => ({ ...x, q: b[x.j] && pergunta(x.j, b[x.j], x.k), mac: b[x.j] && (b[x.j].meta.paradas[x.st] || {}).m, ideia: null })).filter(x => x.q); S.fila.forEach(x => { if (x.q.i !== undefined && x.q.y !== "id") x.ideia = b[x.j].m.get(`i:${x.q.r}.${x.q.i}`); });
    if (!S.fila.length) { $(".nota", cx).textContent = "As perguntas não carregaram. Verifique a internet e tente de novo."; return; } S.total = S.fila.length; mostra();
  }
  function mostra() {
    const x = S.fila[S.i], cx = $("#sessao"); if (!x) return fim(); const q = x.q, L = "ABCDE"; S.t0 = Date.now(); S.feito = false; S.nota = null;
    const pre = `${q.h ? `<p class="hist">${rico(q.h)}</p>` : ""}${q.ps ? `<ol class="etapas">${q.ps.map(([a, b]) => `<li>${esc(a)}<small>${esc(b)}</small></li>`).join("")}</ol>` : ""}`, tab = q.tb ? `<div class="rtab"><table><tbody>${q.tb.map(([a, b, f]) => `<tr${f ? ' class="f"' : ""}><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join("")}</tbody></table></div>` : "", s = q.s ? `<p class="perg2">${rico(q.s)}</p>` : "";
    let corpo = "";
    if (q.y === "op") { x.ops = q.f ? q.o.map((_, i) => i) : sorteia(q.o.map((_, i) => i)); const curto = q.o.length < 4 && q.o.every(o => o.length < 26), txt = q.q.split("___"); corpo = `${pre}<h2 class="perg${q.q.length > 170 ? " longa" : ""}">${rico(txt[0])}${txt.length > 1 ? `<u class="vao">?</u>${rico(txt[1])}` : ""}</h2>${tab}${s}<div class="ops${curto ? " lado" : ""}">${x.ops.map((o, i) => `<button type="button" data-o="${o}">${curto && q.f ? "" : `<i>${L[i] || i + 1}</i>`}<span>${rico(q.o[o])}</span></button>`).join("")}</div>`; }
    else if (q.y === "id") corpo = `<p class="hist">Diga com as suas palavras, em voz alta ou na cabeça. Depois confira.</p><h2 class="perg">${esc(q.q)}</h2><div class="ops lado"><button type="button" class="ver"><span>Conferir</span></button></div>`;
    else { let n = 0; x.certas = [...q.x.matchAll(/\{(.+?)\}/g)].map(m => m[1]); x.fichas = sorteia([...x.certas, ...(q.o || [])]); x.posto = x.certas.map(() => null); corpo = `<h2 class="perg menor2">${esc(q.q)}: complete o texto</h2><p class="lacunas">${esc(q.x).replace(/\{(.+?)\}/g, () => `<button type="button" class="lac" data-l="${n++}" aria-label="Lacuna ${n}"></button>`)}</p><div class="fichas">${x.fichas.map((t, i) => `<button type="button" data-f="${i}">${esc(t)}</button>`).join("")}</div><div class="ops lado"><button type="button" class="ver" disabled><span>Conferir</span></button></div>`; }
    cx.innerHTML = `<div class="stopo"><button type="button" class="sai" aria-label="Sair da revisão">${XIS}</button><div class="prog" role="progressbar" aria-label="Andamento" aria-valuemin="0" aria-valuemax="${S.fila.length}" aria-valuenow="${S.i}"><i style="width:${S.i / S.fila.length * 100}%"></i></div><span>${S.i + 1} de ${S.fila.length}</span></div><article style="${tom(x.j)}"><p class="de"><img src="${foto(x.j)}" alt=""><b>${esc(jogo(x.j).nome)}</b><span>${x.rep ? "De novo, porque você errou há pouco" : x.por ? `Subiu de nível: questão ${NIVEL[ME.ficha(x.j, x.k).n]}` : esc(ONDE(x.j, x.st))}</span></p>${corpo}<div class="ret" aria-live="polite"></div></article><div class="notas" hidden></div>`;
    $("#revisao").scrollTop = 0; $(".sai", cx).onclick = () => termina(true);
    if (q.y === "op") $$(".ops button", cx).forEach(b => { b.onclick = () => escolhe(x, +b.dataset.o); }); else $(".ver", cx).onclick = () => confere(x);
    if (q.y === "re") { const arruma = () => { $$(".lac", cx).forEach((l, i) => { const p = x.posto[i]; l.textContent = p === null ? "" : x.fichas[p]; l.classList.toggle("vez", i === x.posto.indexOf(null)); }); $$(".fichas button", cx).forEach((f, i) => { f.disabled = x.posto.includes(i); }); $(".ver", cx).disabled = x.posto.includes(null); }; arruma(); $(".fichas", cx).onclick = e => { const f = e.target.closest("button"); if (f && x.posto.includes(null)) { x.posto[x.posto.indexOf(null)] = +f.dataset.f; arruma(); } }; $(".lacunas", cx).onclick = e => { const l = e.target.closest(".lac"); if (l && !S.feito) { x.posto[+l.dataset.l] = null; arruma(); } }; }
    if (!CALMO.matches) $("article", cx).animate([{ opacity: 0, transform: "translateX(18px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "ease-out" });
  }
  function escolhe(x, o) {
    if (S.feito) return; const q = x.q, ok = o === q.a, cx = $("#sessao"); $$(".ops button", cx).forEach(b => { const v = +b.dataset.o; b.disabled = true; b.classList.add(v === q.a ? "certa" : v === o ? "errada" : "apaga"); if (v === q.a) b.insertAdjacentHTML("beforeend", OK); else if (v === o) b.insertAdjacentHTML("beforeend", XIS); }); const u = $(".vao", cx); if (u) { u.textContent = q.o[q.a]; u.classList.add("cheio"); }
    const letra = v => "ABCDE"[x.ops.indexOf(v)], extra = !ok && q.ret && q.ret[o] && q.ret[o] !== q.e ? `<p>${rico(q.ret[o])}</p>` : "", outras = q.ot ? `<details><summary>Por que não as outras</summary><ul>${Object.entries(q.ot).map(([l, t]) => `<li><b>${esc(l)}</b> ${rico(t)}</li>`).join("")}</ul></details>` : "";
    retorna(x, ok, `${extra}${q.e ? paras(q.e) : ""}${q.nt ? `<p>${rico(q.nt)}</p>` : ""}${outras}`, ok ? "Acertou" : `Resposta: ${q.f && q.o.length < 4 || !letra(q.a) ? "" : letra(q.a) + ", "}${q.o[q.a]}`);
  }
  function confere(x) {
    if (S.feito) return; const q = x.q, cx = $("#sessao");
    if (q.y === "id") { S.feito = true; $(".ops", cx).remove(); $(".ret", cx).innerHTML = `${q.mm ? `<p class="macete"><b>Para lembrar</b> ${rico(q.mm)}</p>` : ""}${paras(q.x)}${baseDe(x)}`; ligaBase(x); seg(x); S.pend = { x, nota: null }; return notas(x, [[1, "Escapou"], [2, "Em parte"], [3, "Lembrei"]], "Quanto você lembrou?", 2); }
    const ok = x.posto.every((p, i) => x.fichas[p] === x.certas[i]); $$(".lac", cx).forEach((l, i) => { const c = x.fichas[x.posto[i]] === x.certas[i]; l.disabled = true; l.classList.add(c ? "certa" : "errada"); l.textContent = x.certas[i]; }); $(".fichas", cx).remove(); $(".ops", cx).remove(); retorna(x, ok, `<p>${ok ? "Texto completo." : "Em destaque, as palavras certas. É nelas que a banca costuma mexer."}</p>`, ok ? "Acertou" : plural(x.posto.filter((p, i) => x.fichas[p] !== x.certas[i]).length, "palavra trocada", "palavras trocadas"));
  }
  const seg = x => { S.seg = (Date.now() - S.t0) / 1000; };
  const baseDe = x => { const q = x.q, ex = LEIDE.includes(x.j) && q.b; return `${q.b ? `<p class="base">${rico(q.b)}</p>` : ""}<div class="abre">${ex ? `<button type="button" data-lei>Ver na lei</button>` : ""}${x.ideia ? `<button type="button" data-ideia>Reler a ideia</button>` : ""}${linkTec(q)}</div><div class="mais"></div>`; }, LEIDE = ["porto", "solar", "estrada"], linkTec = q => /^https:\/\/www\.tecconcursos\.com\.br\/questoes\/\d+$/.test(q.u || "") ? `<a href="${q.u}" target="_blank" rel="noopener">Abrir no TEC</a>` : "";
  function ligaBase(x) {
    const r = $("#sessao .ret"), mais = $(".mais", r), bl = $("[data-lei]", r), bi = $("[data-ideia]", r); if (bi) bi.onclick = () => { bi.remove(); mais.insertAdjacentHTML("beforeend", `<div class="cita"><h3>${esc(x.ideia.q)}</h3>${paras(x.ideia.x)}${x.ideia.mm ? `<p class="macete"><b>Para lembrar</b> ${rico(x.ideia.mm)}</p>` : ""}</div>`); };
    if (bl) bl.onclick = async () => { bl.disabled = true; bl.textContent = "Abrindo a lei"; try { const m = await (leis[x.j] = leis[x.j] || pega(`perguntas/lei-${x.j}.json`).then(l => new Map(l))), t = m.get(x.q.b); bl.remove(); mais.insertAdjacentHTML("beforeend", t ? `<div class="cita lei">${t.map(a => a.map(([n, rot, tx]) => `<p class="n${n | 0}"><b>${esc(rot)}</b> ${esc(tx)}</p>`).join("")).join("<hr>")}</div>` : `<p class="nota">Este trecho não está na lei comentada do jogo.</p>`); } catch (e) { delete leis[x.j]; bl.disabled = false; bl.textContent = "Tentar de novo"; } };
  }
  function retorna(x, ok, html, tit) {
    S.feito = true; seg(x); const r = $("#sessao .ret"); r.classList.add(ok ? "bom" : "ruim"); r.innerHTML = `<h3>${ok ? OK : XIS}<span>${rico(tit)}</span></h3>${html}${!ok && x.mac ? `<p class="macete"><b>Macete</b> ${rico(x.mac)}</p>` : ""}${baseDe(x)}`; ligaBase(x);
    if (!ok) { S.pend = null; registra(x, 1); notas(x, [[-1, "Continuar"]], x.rep > 1 ? "Chega dela por agora. Releia a ideia e tente mais tarde." : "Volta ainda nesta sessão e de novo amanhã.", 0); } else if (x.rep) { S.pend = { x, nota: 3 }; notas(x, [[3, "Continuar"]], "", 0); } else { S.pend = { x, nota: 3 }; notas(x, [[0, "Chutei"], [3, "Sabia"], [4, "Muito fácil"]], "Como foi?", 1); }
  }
  /* cada botão diz quando a pergunta volta */
  function notas(x, l, tit, foco) {
    const n = $("#sessao .notas"); n.hidden = false; n.innerHTML = `${tit ? `<p>${tit}</p>` : ""}<div>${l.map(([v, t]) => { const v1 = v >= 0 ? ME.calcula(x.j, x.k, v, x.por)[1] : null; return `<button type="button" data-v="${v}" class="${l.length === 1 || v === 3 ? "forte" : ""}">${t}${v1 ? `<small>volta ${v === 1 ? "nesta sessão" : volta(v1)}</small>` : ""}</button>`; }).join("")}</div>`;
    const bs = $$("button", n); bs.forEach(b => { b.onclick = () => { const v = +b.dataset.v; bs.forEach(z => { z.disabled = true; }); S.pend = null; if (v >= 0) registra(x, v); S.i++; mostra(); }; }); bs[foco] && bs[foco].focus({ preventScroll: true });
    /* desce só o bastante para mostrar a explicação, sem passar do começo dela */
    const f = $("#sessao .ret"); requestAnimationFrame(() => { if (!f.isConnected || S === null) return; const r = f.getBoundingClientRect(), d = Math.min(r.bottom + 12 - n.getBoundingClientRect().top, r.top - 84); if (d > 0) $("#revisao").scrollBy({ top: d, behavior: CALMO.matches ? "auto" : "smooth" }); });
  }
  function registra(x, nota) {
    ME.responde(x.j, x.k, nota, S.seg, x.por); const c = x.j + x.k; if (!S.prim.has(c)) S.prim.set(c, { x, ok: nota > 1 });
    if (nota === 1 && (x.rep || 0) < 2) S.fila.splice(Math.min(S.fila.length, S.i + 8), 0, { ...x, por: null, rep: (x.rep || 0) + 1 });      // o erro volta depois de sete perguntas, ou no fim
  }
  /* outra tela (o simulado) ocupa o lugar da sessão */
  function toma(o) { S = { externo: o }; $("#rcorpo").hidden = true; $(".rtopo").hidden = true; const cx = $("#sessao"); cx.hidden = false; cx.innerHTML = ""; $("#revisao").scrollTop = 0; return cx; }
  function termina(sai) { if (S && S.externo) { const o = S.externo; S = null; o.sai && o.sai(); } const p = S && S.pend; if (p && p.nota !== null) { S.pend = null; registra(p.x, p.nota); } S = null; $("#sessao").hidden = true; $("#sessao").innerHTML = ""; $("#rcorpo").hidden = false; $(".rtopo").hidden = false; $("#revisao").scrollTop = 0; if (sai) pinta(); selo(); }
  function fim() {
    const cx = $("#sessao"), l = [...S.prim.values()], c = l.filter(x => x.ok).length, er = l.filter(x => !x.ok), k = c / l.length, am = ME.agenda(2)[1].n, falta = doDia().length, px = proximo(); S.pend = null; S.acabou = true;
    cx.innerHTML = `<div class="stopo"><button type="button" class="sai" aria-label="Fechar">${XIS}</button><b>${esc(S.titulo)}</b></div><div class="rfim">${cab(`${c} de ${l.length} ${l.length === 1 ? "certa" : "certas"}`, `${k >= .9 ? "Está firme. O que você acertou agora demora mais para voltar." : k >= .7 ? "Bom ritmo. O que escapou volta amanhã, o resto espera mais." : "Tinha muita coisa perto de esquecer. O que escapou volta amanhã."} ${am ? `Para amanhã já há ${plural(am, "pergunta", "perguntas")}.` : ""}`)}<div class="acoes">${falta ? `<button type="button" class="entrar" data-ir="hoje">Rever mais ${falta}${SETA}</button>` : px ? `<a class="entrar" href="#${px.h}">Assunto novo: ${esc(px.tit)}</a>` : ""}<button type="button" class="vago fora2">Ver o plano do dia</button></div>${er.length ? `<h3 class="menor">O que escapou</h3><ul class="escapou">${er.map(({ x }) => `<li style="${tom(x.j)}"><p>${rico(x.q.q.replace("___", "…").split("\n")[0])}</p><p><b>${rico(certaDe(x.q))}</b></p><a href="#${vaiAo(x.j, x.st, x.q.i)}">${x.j === "tec" ? "Ver em" : "Reler em"} ${esc(jogo(x.j).nome)}</a></li>`).join("")}</ul>` : ""}</div>`;
    $("#revisao").scrollTop = 0; $(".sai", cx).onclick = $(".fora2", cx).onclick = () => { aba = "hoje"; termina(true); }; const b = $(".acoes .entrar,.acoes .vago", cx); b && b.focus({ preventScroll: true }); selo();
  }
  function tecla(e) {
    if (S.externo) return S.externo.tecla && S.externo.tecla(e); const k = e.key.toLowerCase(), cx = $("#sessao"); if (k === "escape") return $(".sai", cx) && $(".sai", cx).click(); if (S.acabou || e.target.closest && e.target.closest("summary,.abre")) return;
    const n = $$(".notas button", cx).filter(b => !b.disabled), o = $$(".ops button", cx).filter(b => !b.disabled);
    if (n.length) { const i = "1234".indexOf(k); if (i >= 0 && n[i]) { e.preventDefault(); n[i].click(); } else if (k === "enter" && !(e.target.closest && e.target.closest("button,a"))) { e.preventDefault(); (n.find(b => b.classList.contains("forte")) || n[0]).click(); } return; }
    if (!o.length) return; const ce = o.length === 2 && /^certo$/i.test(o[0].textContent.trim()) && { c: 0, e: 1 }[k], i = typeof ce === "number" ? ce : "12345".includes(k) ? +k - 1 : "abcde".indexOf(k); if (o[i] && k.length === 1) { e.preventDefault(); o[i].click(); }
  }

  /* ---------- sinais na tela inicial ---------- */
  function selo() {
    if (!pronto) return; const n = ME.falta(), a = $("#materias .rev"), h = $("#hoje"), t = ME.lista().length, fez = ME.hoje()[1]; if (a) { a.innerHTML = `Revisões${n ? `<b>${n}</b>` : ""}`; a.classList.toggle("tem", n > 0); }
    const pv = ME.G.cfg.prova, dp = pv ? R.entre(R.data(), pv.data) : 0, faltam = dp > 0 ? `, prova em ${plural(dp, "dia", "dias")}` : ""; if (h) { h.hidden = !t; h.classList.toggle("dia", !n); h.innerHTML = n ? `<b>${n}</b><span>${n === 1 ? "revisão" : "revisões"} hoje<small>cerca de ${minutos(n)}${faltam}</small></span>${SETA}` : `<b>${OK}</b><span>${fez ? "Revisão de hoje feita" : "Revisões em dia"}<small>amanhã: ${ME.agenda(2)[1].n}</small></span>${SETA}`; }
    P.aoMudar();
  }
  const quantas = j => pronto ? ME.devidas({ j }).length : 0;
  async function inicia(p) { P = p; monta(); ME.ouve(() => { if (pronto) { selo(); pinta(true); } }); try { ME.carrega(await pega("perguntas/indice.json")); pronto = true; selo(); pinta(); } catch (e) { console.warn("Revisões não carregaram", e); $("#rcorpo").innerHTML = cab("As revisões não carregaram", "Recarregue a página para tentar de novo."); } let d = R.data(); setInterval(() => { if (R.data() !== d) { d = R.data(); selo(); pinta(); } }, 6e4); }
  const u = { $, $$, esc, rico, paras, plural, sorteia, lista, foto, jogo, tom, TODOS, NIVEL, OK, XIS, SETA, CALMO, cab, curta, diaSem, volta, minutos, vista, REF, certaDe, banco, pergunta, nome: ONDE, vaiAo, linkTec, assuntos: () => P.assuntos(), abreEm };
  return { inicia, abre, fecha, quantas, nova: (id, o) => { NOVAS[id] = o; }, u, toma, larga: () => termina(true), pinta: () => pinta(), comeca: (l, t) => comeca(intercala(l), t), assuntos: () => { if (pronto) pinta(); }, get aberta() { const s = $("#revisao"); return !!s && !s.hidden; }, get aba() { return aba; } };
})();
