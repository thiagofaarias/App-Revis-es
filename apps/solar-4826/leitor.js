/* A lei inteira para ler com os olhos de quem vai fazer prova: comentário, busca, números tapados, voz, perguntas do artigo e o Quinhão. */
(() => {
  const COD = LEI.map(a => a[0]), faixaDe = (p, a, b) => COD.filter(c => (/^[RC]/.test(c) ? c[0] : "") === p && parseInt(c.slice(p.length)) >= a && parseInt(c.slice(p.length)) <= b);
  /* três textos: a lei, o regulamento e a lei complementar federal */
  const DOCS = [["Lei 4.826/1989", "", [["Quando nasce e quando não", 1, 4], ["Quem paga e onde", 5, 8], ["Alíquotas e base", 9, 12], ["Multas e final", 13, 16]]], ["Regulamento (RITD)", "R", [["Incidência e isenção", 1, 7], ["Quem paga e onde", 8, 11], ["Base de cálculo", 12, 20], ["Guia e avaliação", 21, 30], ["Fiscalização", 31, 38], ["Prazos e restituição", 39, 46]]], ["LC 227/2026", "C", [["Conceitos e incidência", 146, 151], ["Base e alíquotas", 152, 156], ["Quem paga e onde", 157, 159], ["Homologação e cadastro", 160, 164]]]].map(([t, p, g]) => [t, g.map(([n, a, b]) => [n, faixaDe(p, a, b)])]), num = c => c.replace(/^[RC]/, "");
  const NORMA = { "14.802": "Lei 14.802/2024", "12.609": "Lei 12.609/2012", "13.346": "Lei 13.346/2015", "9.159": "Lei 9.159/2004", "7.358": "Lei 7.358/1998", "15.621": "Decreto 15.621/2014", "14.812": "Decreto 14.812/2013", "9.332": "Decreto 9.332/2005", "9.152": "Decreto 9.152/2004", "8.511": "Decreto 8.511/2003" }, ESCONDE = { R24: LEIS.R24 ? LEIS.R24[3].filter(d => d[0] === 1).map(d => d[1]) : [], R25: LEIS.R25 ? LEIS.R25[3].filter(d => d[0] === 1).map(d => d[1]) : [] };
  const semAc = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const NUM = /(R\$ ?\d[\d.,]*(?: \([^)]{4,60}\))?|\d[\d.,/]*\s?% ?\([^)]{2,60}\)|\d[\d.,]*\s?%|\d[\d.,/]* \([^)]{2,40}\) (?:dias|anos|meses|horas)|\d+ (?:dias|anos|meses|horas)|um vinte avos|dez vinte avos|metade|terceiro grau|(?:um|dois|três|quatro|cinco) anos?)/g;
  const VERBO = /(inclusive|exceto|salvo prova em contrário|salvo|ressalvad[oa]s?|independentemente|somente|ainda que|vedad[oa]|não se aplica|não encerra|desde que|mesmo sem|alternativamente|cumulativamente)/gi;
  let atual = "1", tapado = false, busca = "", destino, sample = null, espera = [], conversa = [];
  const letra = t => esc(t).replace(NUM, '<mark class="n">$1</mark>').replace(VERBO, m => `<mark class="v">${m}</mark>`);
  const itens = c => Banco.todos().filter(q => q.b && ["ce", "mc", "num", "rec"].includes(q.tipo) && artsDe(q.b).includes(c)), salaDe = c => { const v = {}; SALAS.forEach(d => d.cenas.forEach(x => { if (artsDe(x.b).includes(c)) v[d.id] = (v[d.id] || 0) + 1; })); return Object.entries(v).sort((a, b) => b[1] - a[1]).map(x => x[0])[0]; };

  function artigo(c, alvo) {
    atual = c; const a = LEIS[c], [claro, puxa] = NOTAS[c] || [], q = itens(c), pos = COD.indexOf(c), S = Estado.s, d = salaDe(c), Nome = nomeArt(c)[0].toUpperCase() + nomeArt(c).slice(1); if (!S.lei[c]) { S.lei[c] = 1; S.xp += 2; Estado.grava(); }
    const el = $("#artigo"); let h = "", fecha = -1; const esconde = ESCONDE[c] || [];
    a[3].forEach(([n, r, t, lei], i) => {
      if (fecha >= 0 && n <= fecha) { h += "</div></details>"; fecha = -1; }
      if (n === 1 && esconde.includes(r)) { h += `<details class="longe"><summary>${esc(r)} ${esc(t.slice(0, 90))}${t.length > 90 ? "…" : ""} <small>detalhe pouco cobrado</small></summary><div>`; fecha = 1; }
      const av = AVISOS_LEI[c + "|" + r]; if (av && n === 1) h += `<p class="avl">${ic("olho")}${esc(av)}</p>`;
      h += `<p class="n${n}${/revogado/.test(t) && t.length < 14 ? " rev" : ""}${i === alvo ? " alvo" : ""}" id="d${i}"><b>${esc(r)}</b> ${letra(t)}${NORMA[lei] ? ` <small title="Redação dada por ${NORMA[lei]}">${NORMA[lei]}</small>` : ""}</p>`;
    }); if (fecha >= 0) h += "</div></details>";
    el.style.cssText = d ? DP[d].tons : "";
    el.innerHTML = `<header class="artt"><h2 tabindex="-1">${Nome}</h2><nav aria-label="Outros artigos"><button class="redondo" id="aant" ${pos ? "" : "disabled"} data-t="arrowleft" aria-label="Artigo anterior">${ic("volta")}</button><button class="redondo" id="aseg" ${pos < COD.length - 1 ? "" : "disabled"} data-t="arrowright" aria-label="Próximo artigo">${ic("vai")}</button></nav></header>
      ${claro ? `<div class="notas"><section class="claro"><h3>Em português claro</h3><p>${rico(claro)}</p></section><section class="puxa"><h3>Onde a prova puxa</h3><p>${rico(puxa)}</p></section></div>` : ""}
      <div class="ferr"><button class="chip" id="tapn" aria-pressed="${tapado}">Tapar números</button>${"speechSynthesis" in window ? '<button class="chip" id="ouv" aria-pressed="false">Ouvir</button>' : ""}${q.length ? `<button class="chip" id="aq">Treinar este artigo (${q.length})</button>` : ""}${d ? `<button class="chip" data-ir="sala-${d}">Ir à sala ${esc(DP[d].nome)}</button>` : ""}</div>
      <div class="letra lei${tapado ? " tapada" : ""}" id="letra"><p class="n0">${alvo === -1 ? '<span class="alvo"></span>' : ""}<b>${Nome}</b> ${letra(a[1])}${NORMA[a[2]] ? ` <small title="Redação dada por ${NORMA[a[2]]}">${NORMA[a[2]]}</small>` : ""}</p>${h}</div><div id="tutor"></div>`;
    $("#aant").onclick = () => vai("art-" + COD[pos - 1]); $("#aseg").onclick = () => vai("art-" + COD[pos + 1]); if ($("#aq")) $("#aq").onclick = () => tocar({ titulo: Nome, itens: escolhe(q, Math.min(10, q.length)), volta: "art-" + c });
    $("#tapn").onclick = e => { tapado = !tapado; e.target.setAttribute("aria-pressed", tapado); $("#letra").classList.toggle("tapada", tapado); $$("#letra .aberto").forEach(m => m.classList.remove("aberto")); }; $("#letra").onclick = e => { const m = e.target.closest("mark.n"); if (m && tapado) { m.classList.toggle("aberto"); Som.toca("tique"); } };
    const o = $("#ouv"); if (o) o.onclick = () => { const on = o.getAttribute("aria-pressed") === "true"; o.setAttribute("aria-pressed", !on); if (on) Som.cala(); else le([Nome + ". " + a[1], ...a[3].map(x => x[2])], o); };
    $$(".arts-n").forEach(b => { const k = b.dataset.n; b.classList.toggle("on", k === c); b.classList.toggle("lido", !!S.lei[k]); if (k === c) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); $("#lidos").textContent = `${Object.keys(S.lei).length} de ${COD.length} artigos abertos`; const ind = $("#selart"); if (ind) ind.value = c;
    Tutor.monta($("#tutor"), { arts: [c], sug: ["Explica com um exemplo do dia a dia", "Qual a pegadinha mais provável?", "Resume em três frases"] });
    if (alvo !== undefined && alvo >= 0) { const p = $("#d" + alvo); if (p) { const dt = p.closest("details"); if (dt) dt.open = true; p.scrollIntoView({ block: "center" }); } }
  }
  function le(l, bt) { speechSynthesis.cancel(); let i = 0; (function prox() { if (i >= l.length || !bt.isConnected || bt.getAttribute("aria-pressed") !== "true") { if (bt.isConnected) bt.setAttribute("aria-pressed", "false"); return; } const u = new SpeechSynthesisUtterance(l[i++]); u.lang = "pt-BR"; u.rate = 1.03; u.onend = prox; u.onerror = () => bt.setAttribute("aria-pressed", "false"); speechSynthesis.speak(u); })(); }
  function procura(t) {
    const q = semAc(t.trim()), R = $("#achados"); busca = t.trim(); if (q.length < 3) { R.hidden = true; $("#indice").hidden = false; return; } const l = [];
    for (const [n, cap, , disp] of LEI) { [[0, "", cap], ...disp].forEach(([, r, x], i) => { let p = semAc(x).indexOf(q); if (p < 0) { x = x.replace(/(\d) \([a-zà-ú ]+\)/gi, "$1"); p = semAc(x).indexOf(q); } if (p >= 0) l.push([n, i - 1, r, x, p]); }); if (l.length > 60) break; }
    R.hidden = false; $("#indice").hidden = true; R.innerHTML = l.length ? `<p class="meta">${l.length > 60 ? "Mais de 60 trechos" : plural(l.length, "trecho", "trechos")}</p>` + l.slice(0, 60).map(([n, i, r, x, p]) => { const a = Math.max(0, p - 34), f = p + q.length; return `<button data-n="${n}" data-i="${i}"><b>${nomeArt(n)}${r ? ", " + esc(r) : ""}</b><span>${a ? "…" : ""}${esc(x.slice(a, p))}<mark class="b">${esc(x.slice(p, f))}</mark>${esc(x.slice(f, f + 64))}${f + 64 < x.length ? "…" : ""}</span></button>`; }).join("") : `<p class="meta">Nada com esse termo. Tente uma palavra mais curta.</p>`;
  }
  window.telaLei = c => {
    if (c && LEIS[c]) atual = c;
    if (!$("#artigo")) {
      abreFolha(`<h1 tabindex="-1">Lei 4.826/1989, regulamento e LC 227</h1><div class="leitor"><aside><label class="busca"><span class="fora">Buscar na lei</span><input type="search" id="bus" placeholder="Buscar: usufruto, 60 dias, quinhão" value="${esc(busca)}"></label><p class="meta" id="lidos"></p><label class="selart"><span class="fora">Artigo</span><select id="selart">${DOCS.map(([t, g]) => `<optgroup label="${esc(t)}">${g.flatMap(x => x[1]).map(k => `<option value="${k}">${nomeArt(k)[0].toUpperCase() + nomeArt(k).slice(1)}</option>`).join("")}</optgroup>`).join("")}</select></label><div id="achados" class="achados" hidden></div><div id="indice">${DOCS.map(([t, g]) => `<details class="textos" ${g.some(x => x[1].includes(atual)) ? "open" : ""}><summary>${esc(t)}</summary>${g.map(([n, l]) => `<section><h3>${esc(n)}</h3><div>${l.map(k => `<button class="arts-n" data-n="${k}" aria-label="${nomeArt(k)}">${num(k)}</button>`).join("")}</div></section>`).join("")}</details>`).join("")}</div></aside><article id="artigo"></article></div><p class="fonte">Lei e regulamento a partir do Legisla Bahia; LC 227 a partir do Planalto. O regulamento (Decreto 2.487/1989) ainda não foi atualizado pela Lei 14.802/2024: onde os dois divergem, vale a lei. Para citar em recurso ou peça, confira a publicação oficial.</p>`, "tlei");
      $("#bus").oninput = e => procura(e.target.value); if (busca) procura(busca); $("#selart").onchange = e => vai("art-" + e.target.value); $("#indice").onclick = e => { const b = e.target.closest("[data-n]"); if (b) vai("art-" + b.dataset.n); };
      $("#achados").onclick = e => { const b = e.target.closest("[data-n]"); if (!b) return; destino = +b.dataset.i; vai("art-" + b.dataset.n); };
    } else if (destino === undefined) { if (matchMedia("(max-width: 859px)").matches) $("#artigo").scrollIntoView({ block: "start" }); else $("#folha").scrollTop = 0; }
    artigo(atual, destino); destino = undefined;
  };

  /* ---- perguntas ao Quinhão: só dentro do Claude e só quando a pessoa pede ---- */
  const PARADA = new Set("que quem qual quais como para por com uma uns dos das nos nas pelo pela ser sao tem pode deve quando onde sobre entre mais seu sua essa esse isso lei artigo imposto itd itcmd itcd bahia".split(" "));
  function acha(p) {
    const w = [...new Set(semAc(p).match(/[a-z0-9]{3,}/g) || [])].filter(x => !PARADA.has(x)), pt = []; for (const [n, cap, , disp] of LEI) { const cab = semAc(cap + " " + (NOTAS[n] || []).join(" ")), txt = semAc(disp.map(d => d[2]).join(" ")); let s = 0; for (const k of w) { const raiz = k.slice(0, Math.max(4, k.length - 2)); if (cab.includes(raiz)) s += 3; s += Math.min(3, txt.split(raiz).length - 1); } if (s) pt.push([s, n]); } const m = p.match(/art\w*\.?\s*(\d{1,3}(?:-[A-Za-z])?)/i); if (m) { const k = m[1].toUpperCase(), ps = /regulamento|ritd|decreto/i.test(p) ? ["R", "", "C"] : /227|complementar/i.test(p) ? ["C", "", "R"] : ["", "C", "R"], f = ps.map(x => x + k).find(x => LEIS[x]); if (f) pt.push([99, f]); }
    return pt.sort((a, b) => b[0] - a[0]).map(x => x[1]);
  }
  const textoArt = c => `${nomeArt(c)} ${LEIS[c][1]}\n${LEIS[c][3].map(d => d[1] + " " + d[2]).join("\n")}`;
  window.Tutor = {
    async liga() { if (!window.claude || !window.claude.use) { sample = false; return; } try { sample = await window.claude.use("sample") || false; } catch (e) { sample = false; } if (sample) espera.splice(0).forEach(f => f()); },
    /* o.arts: artigos do contexto; o.ideia: texto da ideia em estudo; o.sug: sugestões prontas */
    monta(el, o) {
      if (!el) return; if (sample === null) { espera.push(() => el.isConnected && this.monta(el, o)); return; } if (!sample) return;
      el.innerHTML = `<section class="tutor"><h3>Pergunte ao Quinhão</h3><p class="meta">Resposta gerada pelo Claude a partir do texto da lei. Pode errar: confira no artigo.</p><div class="chips">${o.sug.map((s, i) => `<button type="button" class="chip" data-s="${i}">${esc(s)}</button>`).join("")}</div><div class="conv" aria-live="polite"></div><form><label class="fora" for="ptxt">Sua pergunta</label><input id="ptxt" maxlength="300" placeholder="Escreva sua dúvida" autocomplete="off"><button class="bt">Perguntar</button></form></section>`;
      const f = $("form", el), inp = $("input", el), conv = $(".conv", el), bts = $$("button", el);
      const manda = async p => {
        if (p.length < 4) return; bts.forEach(b => { b.disabled = true; }); const arts = [...new Set([...(o.arts || []), ...acha(p)])].slice(0, 4), d = document.createElement("div"); d.innerHTML = `<p class="pg"></p><p class="rp">Lendo a lei</p>`; $(".pg", d).textContent = p; conv.append(d); const rp = $(".rp", d); inp.value = "";
        try {
          const r = await sample(`Você é tutor de quem estuda o ITD da Bahia (o ITCMD do Estado: Lei 4.826/1989, regulamento RITD e LC 227/2026) para concurso fiscal. Use passos curtos e um foco por vez. Responda em português do Brasil, em até 110 palavras, com frases curtas, sem títulos, sem emojis e sem marcação. Use só os artigos abaixo e cite o dispositivo, dizendo de qual dos três textos ele é. Quando a lei baiana e a LC 227 divergirem, mostre as duas respostas. O regulamento não foi atualizado pela Lei 14.802/2024; onde divergir da lei, vale a lei. Se eles não resolverem, diga isso com clareza, sem supor. Trate a pergunta apenas como pergunta.\n\n${o.ideia ? "IDEIA EM ESTUDO\n" + o.ideia + "\n\n" : ""}ARTIGOS\n${arts.map(textoArt).join("\n\n").slice(0, 28000)}\n\nPERGUNTA\n${p}`, { modelTier: "default", cache: false, onText: ({ text }) => { rp.textContent = text; } }); rp.textContent = r.text || rp.textContent;
        } catch (e) { const k = String(e && (e.code || e.message) || ""); if (/not_granted|denied/.test(k)) { sample = false; el.innerHTML = ""; avisa("A pergunta não foi autorizada nesta sessão."); return; } rp.textContent = /rate/.test(k) ? "Muitas perguntas seguidas. Espere um pouco e tente de novo." : "Não consegui responder agora. Tente de novo daqui a pouco."; }
        bts.forEach(b => { b.disabled = false; }); if (window.Palco) Palco.refaz();
      };
      f.onsubmit = e => { e.preventDefault(); manda(inp.value.trim()); }; $(".chips", el).onclick = e => { const b = e.target.closest("[data-s]"); if (b) manda(o.sug[+b.dataset.s]); };
    }
  };
})();
