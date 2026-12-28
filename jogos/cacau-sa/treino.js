/* Motor dos treinos: lembrança, múltipla escolha, certo ou errado, número e lacunas, sempre no painel e com a câmera no setor do assunto. */
(() => {
  let J = null;
  const barra = () => `<button class="redondo" id="sai" data-t="escape" aria-label="Sair do treino">${ic("x")}</button><div class="onde"><b>${esc(J.titulo)}</b><div class="prog"><i style="width:${Math.round(J.i / J.fila.length * 100)}%"></i></div></div><span class="cont">${Math.min(J.i + 1, J.fila.length)}/${J.fila.length}</span>`;
  const sair = () => { Som.cala(); const v = J ? J.volta : "treinar"; J = null; clearInterval(tocar.rel); vai(v || "treinar"); }; window.emTreino = () => !!J; window.largaTreino = () => { J = null; clearInterval(tocar.rel); };
  const liga = p => { $("#sai", p).onclick = sair; };

  window.tocar = o => {
    if (!o.itens.length) { avisa("Ainda não há perguntas aqui. Aprenda uma ideia primeiro."); return; }
    J = { titulo: o.titulo, fila: [...o.itens], i: 0, certas: 0, resp: [], volta: o.volta || "treinar", passeio: o.passeio, prova: o.prova, denovo: o.denovo, t0: Date.now(), revi: new Set() }; if (location.hash !== "#treino") { tocar.mudo = true; location.hash = "treino"; } fechaFolha(); mostra();
  };
  function camera(it) {
    Palco.rotulos([]); if (J.prova) { Palco.semGente(); Palco.mira("mapa"); return; }
    if (it.cen !== undefined) { Palco.mira("cena", it.r, it.cen); Palco.capi(it.r, it.cen, "pensa"); } else { Palco.mira("setor", it.r); if (Palco.ok) Vida.semCapi(); }
  }
  function mostra() {
    const it = J.fila[J.i]; if (!it) return J.prova ? fimProva() : fim(); camera(it); ({ ideia, mc, ce, num, rec })[it.tipo](it);
  }
  const prox = () => { J.i++; mostra(); };
  const etiq = it => J.prova ? "" : `<p class="meta">${esc(DP[it.r].nome)}${it.n ? " · " + ["", "fácil", "médio", "difícil"][it.n] : ""}</p>`;

  /* registra e mostra o retorno */
  function dada(it, ok, p, html, info) {
    J.resp.push([it, ok, info]); if (J.prova) return prox();
    Estado.responde(it, ok); if (ok) J.certas++; else if (!J.revi.has(it.k) && J.fila.length < 60) { J.revi.add(it.k); J.fila.push(it); }   // erro volta no fim da fila
    Som.toca(ok ? "certo" : "errado"); Palco.humor(ok ? "feliz" : "triste"); if (ok) Palco.festa(it.r, it.cen ?? -1, 26);
    const r = document.createElement("div"); r.className = "ret " + (ok ? "bom" : "ruim"); r.innerHTML = html; $(".pcorpo", p).append(r); let pe = $(".ppe", p); if (!pe) { pe = document.createElement("footer"); pe.className = "ppe"; p.append(pe); }
    pe.innerHTML = `<button class="bt" id="px" data-t="enter">${J.i + 1 < J.fila.length ? "Continuar" : "Ver resultado"}</button>${it.cen === undefined && !J.passeio ? "" : `<button class="bt nu" id="rv">Reler a ideia</button>`}`; $("#px").onclick = prox; if ($("#rv")) $("#rv").onclick = () => { const c = DP[it.r].cenas[it.cen]; const x = document.createElement("div"); x.className = "texto cita"; x.innerHTML = paras(c.x); r.append(x); $("#rv").remove(); x.scrollIntoView({ block: "nearest", behavior: "smooth" }); Palco.refaz(); };
    setTimeout(() => { $("#px") && $("#px").focus({ preventScroll: true }); r.scrollIntoView({ block: "nearest", behavior: CALMO.matches ? "auto" : "smooth" }); }, 40); Palco.refaz();
  }
  const base = it => it.b ? baseHTML(it.b) : "";
  /* pergunta fora do banco: contas geradas e previsões usam o mesmo desenho. o.ops[0] é a certa, ou o.certa */
  window.pergunta = (o, aoResponder) => {
    const certa = o.certa || o.ops[0], ops = o.fixas ? o.ops : sorteia(o.ops), L = "ABCDEFGHI";
    return Painel.mostra({ tons: o.tons || "", classe: "teste " + (o.classe || ""), topo: o.topo, corpo: `${o.antes || ""}<h2 class="perg">${rico(o.t)}</h2><div class="ops ${o.larg || ""}">${ops.map((x, i) => `<button class="op" data-t="${i + 1} ${L[i].toLowerCase()}"><i>${L[i]}</i><span>${rico(x)}</span></button>`).join("")}</div>` }, p => {
      if (o.ligar) o.ligar(p);
      $$(".op", p).forEach((b, i) => { b.onclick = () => {
        const ok = ops[i] === certa; $$(".op", p).forEach((x, j) => { x.disabled = true; x.classList.add(ops[j] === certa ? "certa" : j === i ? "errada" : "apaga"); }); Som.toca(ok ? "certo" : "errado");
        const { html, bt, segue } = aoResponder(ok, ops[i]), r = document.createElement("div"); r.className = "ret " + (ok ? "bom" : "ruim"); r.innerHTML = html; $(".pcorpo", p).append(r);
        const pe = document.createElement("footer"); pe.className = "ppe"; pe.innerHTML = `<button class="bt" id="px" data-t="enter">${bt}</button>`; p.append(pe); $("#px").onclick = segue;
        setTimeout(() => { if ($("#px")) $("#px").focus({ preventScroll: true }); r.scrollIntoView({ block: "nearest", behavior: CALMO.matches ? "auto" : "smooth" }); }, 40); Palco.refaz();
      }; });
    });
  };

  /* lembrança: diga em voz alta, revele, seja honesto */
  function ideia(it) {
    const d = DP[it.r], c = d.cenas[it.cen];
    Painel.mostra({ tons: d.tons, classe: "aula teste", topo: barra(), corpo: `<h2 class="perg">O que este objeto guarda?</h2><p class="lema">Diga em voz alta ou só na cabeça. Depois confira.</p>${Palco.ok ? "" : `<p class="lema"><b>${esc(c.t)}</b></p>`}<p class="dica" id="dc" hidden>${esc(c.t)}</p>`, pe: `<button class="bt" id="ve" data-t="enter">Conferir</button><button class="bt nu" id="di">Uma dica</button>` }, p => {
      liga(p); $("#di").onclick = () => { $("#dc").hidden = false; $("#di").remove(); Som.toca("toque"); };
      $("#ve").onclick = () => {
        Som.toca("toque"); Painel.mostra({ tons: d.tons, classe: "aula", topo: barra(), corpo: `<h2>${esc(c.t)}</h2><p class="macete"><b>Para lembrar</b>${rico(c.m)}</p><div class="texto">${paras(c.x)}</div><p class="como">Quanto disso você lembrou?</p>`, pe: `<button class="bt tr ruim" data-v="0" data-t="1">Escapou</button><button class="bt tr meio" data-v="q" data-t="2">Em parte</button><button class="bt tr bom" data-v="1" data-t="3">Lembrei</button>` }, q => {
          liga(q); $$("[data-v]", q).forEach(b => { b.onclick = () => { const v = b.dataset.v, ok = v === "q" ? "quase" : v === "1"; J.resp.push([it, ok === true, ok]); Estado.responde(it, ok); if (ok === true) { J.certas++; Som.toca("certo"); Palco.humor("feliz"); Palco.festa(it.r, it.cen, 26); } else { Som.toca(ok ? "toque" : "errado"); if (!ok && !J.revi.has(it.k)) { J.revi.add(it.k); J.fila.push(it); } } setTimeout(prox, ok === true && !CALMO.matches ? 520 : 60); $$("[data-v]", q).forEach(x => { x.disabled = true; }); }; });
        });
      };
    });
  }
  const oficialHTML = (it, ok) => `<p><b>${ok ? "Certo." : "Não é essa."}</b> Gabarito: <strong>letra ${"ABCDE"[it.alt.indexOf(it.o[0])]}</strong>.</p>${paras(it.e)}${it.nota ? `<p>${rico(it.nota)}</p>` : ""}${it.outras ? `<h3>Por que não as outras</h3><ul class="outras">${Object.entries(it.outras).map(([l, t]) => `<li><b>${l}</b><span>${rico(t)}</span></li>`).join("")}</ul>` : ""}${base(it)}`;
  window.oficial = () => tocar({ titulo: "Prova real de 2019", itens: Banco.todos().filter(x => x.k.startsWith("f:")) });
  function mc(it) {
    const d = DP[it.r], ops = it.alt || sorteia(it.o), L = "ABCDE";   // questão oficial mantém a ordem da banca
    Painel.mostra({ tons: J.prova ? "" : d.tons, classe: "teste" + (it.curta ? "" : " longa") + (it.alt ? " oficial" : ""), topo: barra(), corpo: `${it.fonte ? `<p class="meta">FCC, SEFAZ-BA 2019. ${esc(it.fonte)}</p>` : etiq(it)}<h2 class="perg">${rico(it.t)}</h2>${it.tab ? `<table class="dq"><tbody>${it.tab.map(([a, b, f]) => `<tr${f ? ' class="f"' : ""}><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join("")}</tbody></table>` : ""}${it.t2 ? `<p class="perg">${rico(it.t2)}</p>` : ""}<div class="ops">${ops.map((o, i) => `<button class="op" data-t="${i + 1} ${L[i].toLowerCase()}"><i>${L[i]}</i><span>${rico(o)}</span></button>`).join("")}</div>` }, p => {
      liga(p); $$(".op", p).forEach((b, i) => { b.onclick = () => { const ok = ops[i] === it.o[0]; if (!J.prova) $$(".op", p).forEach((x, j) => { x.disabled = true; x.classList.add(ops[j] === it.o[0] ? "certa" : j === i ? "errada" : "apaga"); }); dada(it, ok, p, it.alt ? oficialHTML(it, ok) : `<p><b>${ok ? "Certo." : "Não é essa."}</b> ${rico(it.e)}</p>${base(it)}`, ops[i]); }; });
    });
  }
  function ce(it) {
    const d = DP[it.r]; Painel.mostra({ tons: J.prova ? "" : d.tons, classe: "teste longa", topo: barra(), corpo: `${etiq(it)}<h2 class="perg">${rico(it.t)}</h2><div class="ops duo"><button class="op" data-t="1 c arrowleft"><span>Certo</span></button><button class="op" data-t="2 e arrowright"><span>Errado</span></button></div>` }, p => {
      liga(p); $$(".op", p).forEach((b, i) => { b.onclick = () => { const v = i === 0, ok = v === it.o; if (!J.prova) $$(".op", p).forEach((x, j) => { x.disabled = true; x.classList.add((j === 0) === it.o ? "certa" : j === i ? "errada" : "apaga"); }); dada(it, ok, p, `<p><b>${ok ? "Isso." : "Cuidado."}</b> O item está ${it.o ? "certo" : "errado"}. ${rico(it.e)}</p>${base(it)}`, v ? "Certo" : "Errado"); }; });
    });
  }
  function num(it) {
    const d = DP[it.r], ops = sorteia([it.c, ...it.o]); Painel.mostra({ tons: d.tons, classe: "teste", topo: barra(), corpo: `${etiq(it)}<h2 class="perg">${rico(it.t)}</h2><div class="ops nums">${ops.map((o, i) => `<button class="op" data-t="${i + 1}"><span>${esc(o)}</span></button>`).join("")}</div>` }, p => {
      liga(p); $$(".op", p).forEach((b, i) => { b.onclick = () => { const ok = ops[i] === it.c; $$(".op", p).forEach((x, j) => { x.disabled = true; x.classList.add(ops[j] === it.c ? "certa" : j === i ? "errada" : "apaga"); }); dada(it, ok, p, `<p><b>${esc(it.c)}.</b> ${rico(it.g)}.</p>${base(it)}`); }; });
    });
  }
  /* reconstrução: recoloca as palavras que a banca troca */
  function rec(it) {
    const d = DP[it.r], certas = [...it.x.matchAll(/\{(.+?)\}/g)].map(m => m[1]), fora = sorteia(CHAMARIZ.filter(x => !certas.includes(x))).slice(0, 2), banco = sorteia([...certas.map((t, i) => [t, i]), ...fora.map(t => [t, -1])]), posto = Array(certas.length).fill(null); let n = 0;
    Painel.mostra({ tons: d.tons, classe: "teste longa", topo: barra(), corpo: `<p class="meta">${esc(DP[it.r].nome)}</p><h2 class="perg menor">${esc(it.t)}: complete o texto</h2><p class="lacunas">${esc(it.x).replace(/\{(.+?)\}/g, () => `<button class="lac" data-i="${n++}" aria-label="lacuna ${n}"></button>`)}</p><div class="fichas">${banco.map(([t], j) => `<button class="ficha" data-j="${j}">${esc(t)}</button>`).join("")}</div>`, pe: `<button class="bt" id="cf" disabled data-t="enter">Conferir</button>` }, p => {
      liga(p); const pinta = () => { $$(".lac", p).forEach((l, i) => { l.textContent = posto[i] === null ? "" : banco[posto[i]][0]; l.classList.toggle("cheia", posto[i] !== null); }); $$(".ficha", p).forEach((f, j) => { f.disabled = posto.includes(j); }); $("#cf").disabled = posto.includes(null); const v = posto.indexOf(null); $$(".lac", p).forEach((l, i) => l.classList.toggle("vez", i === v)); }; pinta();
      $(".pcorpo", p).onclick = e => { const f = e.target.closest(".ficha"), l = e.target.closest(".lac"); if (f && posto.includes(null)) { posto[posto.indexOf(null)] = +f.dataset.j; Som.toca("tique"); pinta(); } if (l && !l.disabled) { posto[+l.dataset.i] = null; pinta(); } };
      $("#cf").onclick = () => { const ok = posto.every((j, i) => banco[j][0] === certas[i]); $$(".lac", p).forEach((l, i) => { const c = banco[posto[i]][0] === certas[i]; l.disabled = true; l.classList.add(c ? "certa" : "errada"); if (!c) l.textContent = certas[i]; }); $(".fichas", p).remove(); dada(it, ok, p, `<p><b>${ok ? "Texto completo." : "Em destaque, as palavras certas."}</b> É nelas que a banca costuma mexer.</p>${base(it)}`); };
    });
  }

  function fim() {
    const j = J, n = new Set(j.resp.map(r => r[0].k)).size, prim = {}; j.resp.forEach(([it, ok]) => { if (!(it.k in prim)) prim[it.k] = ok; }); const c = Object.values(prim).filter(Boolean).length, fr = [...new Map(j.resp.filter(([it]) => !prim[it.k]).map(([it]) => [it.k, it])).values()]; Som.toca("vitoria"); Palco.festa(j.fila[j.fila.length - 1].r, -1, 100);
    const amanha = Object.values(Estado.s.box).filter(b => b[1] === Estado.dia(1)).length, k = c / n;
    Painel.mostra({ classe: "setor", topo: `<button class="redondo" id="sai" data-t="escape" aria-label="Fechar">${ic("x")}</button><div class="onde"><b>${esc(j.titulo)}</b></div>`, corpo: `<h2>${c} de ${n} na primeira tentativa</h2><p class="lema">${k >= .85 ? "Está firme. A próxima revisão pode esperar mais." : k >= .6 ? "Bom caminho. O que escapou volta mais cedo." : "Assunto ainda novo. Releia as ideias marcadas e volte amanhã."}</p>${fr.length ? `<h3>O que escapou</h3><ul class="escapou">${fr.slice(0, 8).map(it => `<li style="${DP[it.r].tons}"><a href="#${it.cen !== undefined ? `aula-${it.r}-${it.cen + 1}` : `setor-${it.r}`}"><b>${esc(DP[it.r].nome)}</b><span>${it.cen !== undefined ? esc(DP[it.r].cenas[it.cen].t) : esc(liso(it.t).slice(0, 90)) + (it.t.length > 90 ? "…" : "")}</span></a></li>`).join("")}</ul>` : ""}<p class="meta">${amanha ? `${plural(amanha, "item volta", "itens voltam")} amanhã para revisão.` : ""}</p>`, pe: `${fr.length ? `<button class="bt" id="ref" data-t="enter">Refazer o que escapou</button>` : ""}<button class="bt ${fr.length ? "cl" : ""}" id="ok" ${fr.length ? "" : 'data-t="enter"'}>Concluir</button>` }, p => { $("#sai").onclick = $("#ok").onclick = sair; if ($("#ref")) $("#ref").onclick = () => tocar({ titulo: j.titulo, itens: fr, volta: j.volta }); });
  }

  /* ---- prova: sem retorno até o fim ---- */
  window.prova = n => { const q = Banco.todos().filter(x => x.k.startsWith("q:")), alvo = []; const mcs = q.filter(x => x.tipo === "mc"); alvo.push(...escolhe(mcs, n, { mistura: true })); tocar({ titulo: "Prova Cesgranrio", itens: sorteia(alvo), prova: true, volta: "treinar" }); };
  function fimProva() {
    const j = J, n = j.resp.length, c = j.resp.filter(r => r[1]).length, min = Math.max(1, Math.round((Date.now() - j.t0) / 60000)), por = {}; j.resp.forEach(([it, ok]) => { Estado.caixa(it.k, ok); Estado.pontua(it.r, ok); const p = por[it.r] = por[it.r] || [0, 0]; p[1]++; if (ok) p[0]++; }); Estado.s.prova.push({ t: Date.now(), c, n, min }); Estado.grava(); Som.toca(c / n >= .7 ? "vitoria" : "certo"); Palco.festa("mapa");
    Painel.mostra({ classe: "teste longa", topo: `<button class="redondo" id="sai" data-t="escape" aria-label="Fechar">${ic("x")}</button><div class="onde"><b>Prova Cesgranrio</b></div>`, corpo: `<h2>${c} de ${n} certas</h2><p class="lema">${Math.round(c / n * 100)}% em ${plural(min, "minuto", "minutos")}.</p><h3>Por assunto</h3><ul class="barras">${Object.entries(por).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([r, [a, b]]) => `<li style="${DP[r].tons}"><span>${esc(DP[r].nome)}</span><i><b style="width:${a / b * 100}%"></b></i><small>${a}/${b}</small></li>`).join("")}</ul><h3>Gabarito comentado</h3>${j.resp.map(([it, ok, dada], i) => `<details class="gab ${ok ? "bom" : "ruim"}"><summary><i>${ic(ok ? "ok" : "x")}</i><span>${i + 1}. ${esc(liso(it.t))}</span></summary><p><b>Sua resposta:</b> ${rico(dada)}</p>${ok ? "" : `<p><b>Certa:</b> ${rico(it.o[0])}</p>`}<p>${rico(it.e)}</p>${base(it)}</details>`).join("")}`, pe: `<button class="bt" id="ok" data-t="enter">Concluir</button>` }, () => { $("#sai").onclick = $("#ok").onclick = sair; });
  }

  /* ---- relâmpago: 60 segundos de números e certo ou errado ---- */
  window.relampago = () => {
    J = { titulo: "Relâmpago", volta: "treinar" }; if (location.hash !== "#treino") { tocar.mudo = true; location.hash = "treino"; } fechaFolha(); Palco.rotulos([]); Palco.semGente(); Palco.mira("mapa"); const rec0 = Estado.s.rec.rel || 0; let l = sorteia(Banco.todos().filter(x => x.tipo === "num" || x.tipo === "ce")), i = 0, pts = 0, seg = 0, melhor = 0, resta = 60, feito = 0, parado = false; const topo = () => `<button class="redondo" id="sai" data-t="escape" aria-label="Sair">${ic("x")}</button><div class="onde"><b><span id="pt">${pts}</span> pontos</b><div class="prog tempo"><i id="tp" style="width:${resta / 60 * 100}%"></i></div></div><span class="cont" id="rs">${Math.ceil(resta)}s</span>`;
    const q = () => { const it = l[i++ % l.length], ops = it.tipo === "num" ? sorteia([it.c, ...sorteia(it.o).slice(0, 2)]) : ["Certo", "Errado"], certa = it.tipo === "num" ? it.c : it.o ? "Certo" : "Errado"; parado = false;
      Painel.mostra({ ja: true, foco: false, tons: DP[it.r].tons, classe: "teste", topo: topo(), corpo: `<p class="meta">${seg > 1 ? `${seg} seguidas` : esc(DP[it.r].nome)}</p><h2 class="perg">${rico(it.t)}</h2><div class="ops ${it.tipo === "num" ? "nums" : "duo"}">${ops.map((o, j) => `<button class="op" data-t="${j + 1}${it.tipo === "ce" ? " " + "ce"[j] + (j ? " arrowright" : " arrowleft") : ""}"><span>${esc(o)}</span></button>`).join("")}</div>` }, p => { $("#sai").onclick = sair; $$(".op", p).forEach((b, j) => { b.onclick = () => { if (parado) return; parado = true; const ok = ops[j] === certa; feito++; Estado.responde(it, ok); if (ok) { seg++; melhor = Math.max(melhor, seg); pts += 10 + Math.min(20, seg * 2); Palco.festa(it.r, -1, 16); } else seg = 0; Som.toca(ok ? "certo" : "errado"); b.classList.add(ok ? "certa" : "errada"); if (!ok) $$(".op", p).forEach((x, z) => { if (ops[z] === certa) x.classList.add("certa"); }); setTimeout(() => { if (J && resta > 0) q(); }, ok ? 260 : 1100); }; }); }); };
    clearInterval(tocar.rel); let u = performance.now(); tocar.rel = setInterval(() => { const a = performance.now(); if (!document.hidden) resta -= (a - u) / 1000; u = a; if (!J) return clearInterval(tocar.rel); const t = $("#tp"); if (t) { t.style.width = Math.max(0, resta / 60 * 100) + "%"; $("#rs").textContent = Math.max(0, Math.ceil(resta)) + "s"; } if (resta <= 0) { clearInterval(tocar.rel); if (pts > rec0) Estado.s.rec.rel = pts; Estado.grava(); Som.toca("vitoria"); Palco.festa("mapa"); Painel.mostra({ classe: "setor", topo: `<button class="redondo" id="sai" data-t="escape" aria-label="Fechar">${ic("x")}</button><div class="onde"><b>Relâmpago</b></div>`, corpo: `<h2>${pts} pontos</h2><p class="lema">${pts > rec0 ? "Novo recorde." : `Seu recorde é ${rec0}.`} Você respondeu ${feito} e emendou ${melhor} seguidas.</p>`, pe: `<button class="bt" id="ok" data-t="enter">Jogar de novo</button><button class="bt cl" id="fx">Concluir</button>` }, () => { $("#sai").onclick = $("#fx").onclick = sair; $("#ok").onclick = relampago; }); } }, 120); q();
  };

  /* ---- duelos: de que lado fica cada frase ---- */
  window.duelo = i => {
    const du = DUELOS[i], [A, B, dif, q] = du; J = { titulo: `${A} ou ${B}`, volta: "duelos" }; if (location.hash !== "#treino") { tocar.mudo = true; location.hash = "treino"; } fechaFolha(); Palco.rotulos([]); Palco.semGente(); let n = 0, certas = 0; const fila = sorteia(q), pilha = [0, 0], cores = ["#1c6fe0", "#ef6c1a"], blocos = () => { if (Palco.ok) Banca.cena({ piso: [11, 5], blocos: [0, 1].flatMap(s => [{ id: "n" + s, x: s ? 2.7 : -2.7, z: 1.7, w: 4.6, h: .62, d: .5, cor: cores[s], t: [A, B][s] }, ...Array.from({ length: pilha[s] }, (_, k) => ({ id: "b" + s + k, x: (s ? 2.7 : -2.7) + (k % 2 ? 1.05 : -1.05), y: (k >> 1) * .92, z: -.4, w: 1.96, h: .84, d: 1.8, cor: cores[s] }))]) }); }; blocos(); Palco.mira("banca", { larg: 11, alt: 5.4 });
    const passo = () => { const f = fila[n]; if (!f) { Estado.s.rec["d" + i] = Math.max(Estado.s.rec["d" + i] || 0, certas / fila.length); Estado.grava(); Som.toca("vitoria"); Palco.festa("banca", -1, 80); return Painel.mostra({ classe: "setor", topo: `<button class="redondo" id="sai" data-t="escape" aria-label="Fechar">${ic("x")}</button><div class="onde"><b>${esc(J.titulo)}</b></div>`, corpo: `<h2>${certas} de ${fila.length}</h2><p class="macete"><b>A diferença</b>${rico(dif)}</p>`, pe: `<button class="bt" id="ok" data-t="enter">Outro duelo</button><button class="bt cl" id="dn">Repetir</button>` }, () => { $("#sai").onclick = $("#ok").onclick = sair; $("#dn").onclick = () => duelo(i); }); }
      Painel.mostra({ classe: "teste duel", topo: `<button class="redondo" id="sai" data-t="escape" aria-label="Sair">${ic("x")}</button><div class="onde"><b>De que lado fica?</b><div class="prog"><i style="width:${n / fila.length * 100}%"></i></div></div><span class="cont">${n + 1}/${fila.length}</span>`, corpo: `<h2 class="perg">${rico(f[0])}</h2><div class="ops duo"><button class="op ladoa" data-t="arrowleft 1"><span>${esc(A)}</span></button><button class="op ladob" data-t="arrowright 2"><span>${esc(B)}</span></button></div>` }, p => { $("#sai").onclick = sair; $$(".op", p).forEach((b, s) => { b.onclick = () => { const ok = s === f[1]; $$(".op", p).forEach((x, z) => { x.disabled = true; x.classList.add(z === f[1] ? "certa" : z === s ? "errada" : "apaga"); }); Estado.s.xp += ok ? 6 : 2; const h = Estado.hoje(); Estado.s.dias[h] = (Estado.s.dias[h] || 0) + 1; if (ok) certas++; else fila.push(f); if (fila.length > 14) fila.length = 14; pilha[f[1]]++; pilha[f[1]] = Math.min(q.length, pilha[f[1]]); blocos(); Som.toca(ok ? "certo" : "errado"); if (ok) Som.toca("bloco"); n++; if (ok) setTimeout(() => J && passo(), 520); else { const r = document.createElement("div"); r.className = "ret ruim"; r.innerHTML = `<p><b>É ${esc([A, B][f[1]])}.</b> ${rico(dif)}</p><button class="bt" id="px" data-t="enter">Continuar</button>`; $(".pcorpo", p).append(r); $("#px").onclick = passo; $("#px").focus({ preventScroll: true }); Palco.refaz(); } }; }); }); }; passo();
  };
  const fechaFolha = () => { const f = $("#folha"); f.hidden = true; f.innerHTML = ""; document.body.classList.remove("comfolha"); Palco.pausa(false); $("#passo").hidden = true; };
})();
