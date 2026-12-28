/* Setor e aula: uma ideia por vez. Lê, fecha o texto, responde. Acertou, o objeto ganha cor. */
(() => {
  const vai = h => { if (location.hash === "#" + h) rota(); else location.hash = h; }; window.vai = vai;
  const topoDoca = (d, extra = "") => `<button class="redondo" data-ir="mapa" data-t="escape" aria-label="Voltar ao mapa">${ic("volta")}</button><div class="onde"><b>${esc(d.nome)}</b><span>Setor ${d.i + 1} de ${SETORES.length}</span></div>${extra}`;
  document.addEventListener("click", e => { const b = e.target.closest("[data-ir]"); if (b) { Som.toca("toque"); vai(b.dataset.ir); } });
  window.anel = (v, t = "") => { const c = 2 * Math.PI * 15.5; return `<span class="anel"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.5"/><circle class="v" cx="18" cy="18" r="15.5" stroke-dasharray="${(c * v).toFixed(1)} ${c.toFixed(1)}"/></svg><i>${t}</i></span>`; };
  window.proximaIdeia = id => { const f = Estado.feitas(id), n = Estado.total(id); for (let k = 0; k < n; k++) if (!f.includes(k)) return k; return -1; };

  /* ---- o que praticar em cada setor: bancadas, casos e simuladores ---- */
  const PRATICA = { base: ["balanco", "Balanço vivo"], contas: ["esteira", "Esteira das contas"], fatos: ["balanco", "Balanço vivo"], ativo: ["esteira", "Esteira das contas"], passivo: ["esteira", "Esteira das contas"], receita: ["dre", "Raio-X da DRE"], despesa: ["dre", "Raio-X da DRE"], dre: ["dre", "Raio-X da DRE"], bp: ["balanco", "Balanço vivo"], dfc: ["balanco", "Balanço vivo"], analise: ["dre", "Raio-X da DRE"], vpl: ["mesa", "Mesa de investimentos"] };
  const pratica = id => [...(PRATICA[id] ? [PRATICA[id]] : []), ...Lab.L.filter(l => l.r === id).map(l => ["lab-" + l.id, l.t])];

  /* ---- tela do setor ---- */
  window.telaSetor = id => {
    const d = DP[id], f = Estado.feitas(id), n = d.cenas.length, prox = proximaIdeia(id), dom = Math.round(Estado.dominio(id) * 100), perg = Banco.doca(id).filter(q => q.k.startsWith("q:")).length;
    Palco.semGente(); Palco.mira("setor", id); if (Palco.ok) Palco.rotulos(d.cenas.map((c, k) => { const p = Mundo.por[id].pecas[k], v = new T3.Vector3(); p.s.getWorldPosition(v); v.y += 2.2; const e = document.createElement("button"); e.className = "nrot" + (f.includes(k) ? " ok" : ""); e.style.cssText = d.tons; e.tabIndex = -1; e.setAttribute("aria-hidden", "true"); e.textContent = k + 1; e.onclick = () => vai(`aula-${id}-${k + 1}`); return { v, el: e, anc: "-100%" }; }));
    Painel.mostra({
      tons: d.tons, classe: "setor", topo: topoDoca(d, anel(dom / 100, dom)),
      corpo: `<h2>${esc(d.nome)}</h2><p class="lema">${rico(d.frase)}</p><p class="meta">${esc(d.arts)} · ${f.length} de ${plural(n, "ideia", "ideias")}</p>
        <ol class="ideias">${d.cenas.map((c, k) => `<li><button data-k="${k + 1}" class="${f.includes(k) ? "ok" : k === prox ? "vez" : ""}"><i>${f.includes(k) ? ic("ok") : k + 1}</i><span>${esc(c.t)}</span></button></li>`).join("")}</ol>${pratica(id).length ? `<div class="pratica"><h3>Mexer com as mãos</h3><div class="chips">${pratica(id).map(([h, t]) => `<button class="chip" data-ir="${h}">${esc(t)}</button>`).join("")}</div></div>` : ""}`,
      pe: prox >= 0 ? `<button class="bt" id="ir" data-t="enter">${f.length ? `Continuar: ideia ${prox + 1}` : "Começar"}</button><button class="bt cl" id="pq">Perguntas</button>` : `<button class="bt" id="ps" data-t="enter">Passeio de memória</button><button class="bt cl" id="pq">Perguntas</button>`
    }, p => {
      p.onclick = e => { const b = e.target.closest("[data-k]"); if (b) { Som.toca("toque"); vai(`aula-${id}-${b.dataset.k}`); } };
      if ($("#ir")) $("#ir").onclick = () => { Som.toca("voa"); vai(`aula-${id}-${prox + 1}`); }; if ($("#ps")) $("#ps").onclick = () => vai("passeio-" + id);
      $("#pq").onclick = () => tocar({ titulo: d.nome, itens: escolhe(Banco.doca(id).filter(q => ["mc", "ce", "num", "rec"].includes(q.tipo) && (!q.curta || f.includes(q.cen))), Math.min(8, perg)), volta: "setor-" + id });
    });
  };

  /* ---- aula ---- */
  const passos = (d, k) => `<div class="passos" aria-hidden="true">${d.cenas.map((_, i) => `<i class="${i === k ? "eu" : Estado.feitas(d.id).includes(i) ? "ok" : ""}"></i>`).join("")}</div>`;
  const topoAula = (d, k) => `<button class="redondo" data-ir="setor-${d.id}" data-t="escape" aria-label="Voltar ao setor">${ic("volta")}</button><div class="onde"><b>${esc(d.nome)}</b>${passos(d, k)}</div><span class="cont">${k + 1}/${d.cenas.length}</span>`;
  const conta = {};                                             // quantas ideias novas nesta visita, para intercalar lembranças
  window.telaAula = (id, k) => {
    const d = DP[id], c = d.cenas[k]; if (!c) return vai("setor-" + id); Palco.rotulos([]); Palco.mira("cena", id, k); Palco.capi(id, k, "aponta"); ler(false);
    function ler(volta) {
      Palco.humor("aponta"); Painel.mostra({
        tons: d.tons, classe: "aula", topo: topoAula(d, k),
        corpo: `<h2>${esc(c.t)}</h2><div class="texto">${paras(c.x)}</div>${Graf.spec(c.g)}<p class="macete"><b>Para lembrar</b>${rico(c.m)}</p>${`<details class="fundo"><summary>${ic("mais")}Ir mais fundo</summary>${c.d && c.d.length ? `<ul>${c.d.map(x => `<li>${rico(x)}</li>`).join("")}</ul>` : ""}<p class="alerta"><b>Na prova</b>${rico(c.c)}</p>${baseHTML(c.b)}<div class="tutor-aqui"></div></details>`}`,
        pe: `<button class="bt" id="tst" data-t="enter">${volta ? "Tentar de novo" : "Entendi, me testa"}</button>${"speechSynthesis" in window ? `<button class="bt cl so" id="ouvir" aria-label="Ouvir a explicação">${ic("som")}</button>` : ""}`
      }, p => { $("#tst").onclick = () => { Som.cala(); testa(); }; if ($("#ouvir")) $("#ouvir").onclick = () => Som.fala(c.t + ". " + c.x + " Para lembrar: " + c.m, true); $(".fundo", p) && ($(".fundo", p).ontoggle = e => { if (e.target !== $(".fundo", p)) return; if (e.target.open) Tutor.monta($(".tutor-aqui", p), { setores: [id], ideia: c.t + ". " + liso(c.x) + " Fórmula ou regra: " + liso(c.b || ""), sug: ["Explica com um exemplo do dia a dia", "Compara com o que a banca confunde", "Mostra o lançamento, conta por conta"] }); Palco.refaz(); if (!Estado.s.fim["f" + id + k] && $(".fundo", p).open) { Estado.s.fim["f" + id + k] = 1; Estado.s.xp += 3; Estado.grava(); } }); });
      if (!volta && Estado.s.cfg.voz) Som.fala(c.t + ". " + c.x);
    }
    function testa() {
      Som.toca("toque"); Palco.humor("pensa"); const it = Banco.pega(`c:${id}.${k}`), ops = sorteia(it.o);
      Painel.mostra({ tons: d.tons, classe: "aula teste", topo: topoAula(d, k), corpo: `<h2 class="perg">${rico(it.t)}</h2><div class="ops">${ops.map((o, i) => `<button class="op" data-t="${i + 1} ${"abc"[i]}"><i>${"ABC"[i]}</i><span>${rico(o)}</span></button>`).join("")}</div>`, pe: `<button class="bt nu" id="rel">Reler antes</button>` }, p => {
        $("#rel").onclick = () => ler(true);
        $$(".op", p).forEach((b, i) => { b.onclick = () => {
          const ok = ops[i] === it.o[0], nova = !Estado.feitas(id).includes(k); $$(".op", p).forEach((x, j) => { x.disabled = true; x.classList.add(ops[j] === it.o[0] ? "certa" : j === i ? "errada" : "apaga"); });
          if (ok) { Estado.aprende(id, k); Estado.caixa(`i:${id}.${k}`, true); if (nova) { conta[id] = (conta[id] || 0) + 1; mostraPeca(id, k); } } Estado.responde(it, ok); Som.toca(ok ? (nova ? "cristal" : "certo") : "errado"); Palco.humor(ok ? "feliz" : "triste"); if (ok) Palco.festa(id, k, nova ? 60 : 30);
          const fim = ok && Estado.feitas(id).length === d.cenas.length && !Estado.s.fim[id], lembra = ok && nova && !fim && conta[id] % 3 === 0 && Estado.feitas(id).length > 2, seg = proximaIdeia(id);
          const r = document.createElement("div"); r.className = "ret " + (ok ? "bom" : "ruim"); r.innerHTML = `<p><b>${ok ? um(["Isso.", "Certo.", "Na mosca.", "Boa."]) : "Ainda não."}</b> ${rico(it.e)}</p>${c.c ? `<p class="alerta"><b>Na prova</b>${rico(c.c)}</p>` : ""}`; $(".pcorpo", p).append(r); r.scrollIntoView({ block: "nearest", behavior: CALMO.matches ? "auto" : "smooth" });
          let pe = $(".ppe", p); pe.innerHTML = ok ? `<button class="bt" id="seg" data-t="enter">${fim ? "Concluir o setor" : lembra ? "Uma lembrança rápida" : seg < 0 ? "Voltar ao setor" : "Próxima ideia"}</button>` : `<button class="bt" id="den" data-t="enter">Reler e tentar de novo</button><button class="bt nu" id="pul">Seguir</button>`; setTimeout(() => { const f = $("button", pe); f && f.focus({ preventScroll: true }); }, 30); Palco.refaz();
          const segue = () => { const s = k + 1 < d.cenas.length && !Estado.feitas(id).includes(k + 1) ? k + 1 : proximaIdeia(id); if (s < 0) vai("setor-" + id); else { Som.toca("voa"); vai(`aula-${id}-${s + 1}`); } };
          if (ok) $("#seg").onclick = () => fim ? conclui() : lembra ? lembranca(segue) : segue(); else { $("#den").onclick = () => ler(true); $("#pul").onclick = () => { const s = k + 1 < d.cenas.length ? k + 1 : -1; vai(s < 0 ? "setor-" + id : `aula-${id}-${s + 1}`); }; }
        }; });
      });
    }
    /* volta a um objeto de antes e pergunta que gancho mora nele */
    function lembranca(segue) {
      const l = Estado.feitas(id).filter(j => j !== k && j !== k - 1), j = l.length ? um(l) : 0, it = Banco.pega(`i:${id}.${j}`), ops = sorteia([j, ...sorteia(Estado.feitas(id).filter(x => x !== j)).slice(0, 2)]);
      Som.toca("voa"); Palco.mira("cena", id, j); Palco.capi(id, j, "pensa");
      Painel.mostra({ tons: d.tons, classe: "aula teste", topo: topoAula(d, j), corpo: `<h2 class="perg">Voltamos a este objeto. O que ele guarda?</h2><div class="ops">${ops.map((o, i) => `<button class="op" data-t="${i + 1} ${"abc"[i]}"><i>${"ABC"[i]}</i><span>${rico(d.cenas[o].m)}</span></button>`).join("")}</div>`, pe: "" }, p => {
        $$(".op", p).forEach((b, i) => { b.onclick = () => { const ok = ops[i] === j; $$(".op", p).forEach((x, z) => { x.disabled = true; x.classList.add(ops[z] === j ? "certa" : z === i ? "errada" : "apaga"); }); Estado.responde(it, ok); Som.toca(ok ? "certo" : "errado"); Palco.humor(ok ? "feliz" : "triste"); if (ok) Palco.festa(id, j, 30);
          const r = document.createElement("div"); r.className = "ret " + (ok ? "bom" : "ruim"); r.innerHTML = `<p><b>${esc(d.cenas[j].t)}.</b> ${rico(d.cenas[j].m)}</p><button class="bt" id="seg" data-t="enter">Próxima ideia</button>`; $(".pcorpo", p).append(r); $("#seg").onclick = segue; $("#seg").focus({ preventScroll: true }); r.scrollIntoView({ block: "nearest" }); Palco.refaz(); }; });
      });
    }
    function conclui() {
      Estado.s.fim[id] = 1; Estado.s.xp += 60; Estado.grava(); Palco.pinta(); Palco.mira("setor", id); Som.toca("vitoria"); Palco.festa(id, -1, 120); const p2 = SETORES[d.i + 1];
      Painel.mostra({ tons: d.tons, classe: "setor", topo: topoDoca(d, anel(Estado.dominio(id), Math.round(Estado.dominio(id) * 100))), corpo: `<h2>Setor concluído</h2><p class="lema">As ${d.cenas.length} ideias de <b>${esc(d.nome)}</b> ganharam cor, e a praça se enfeitou.</p><p class="lema">Para não esquecer, faça agora o passeio: a câmera para em cada objeto e você diz o que ele guarda. Leva uns 3 minutos.</p>`, pe: `<button class="bt" id="ps" data-t="enter">Fazer o passeio</button>${p2 ? `<button class="bt cl" data-ir="setor-${p2.id}">Próximo setor</button>` : ""}` }, () => { $("#ps").onclick = () => vai("passeio-" + id); });
    }
  };
  const mostraPeca = (id, k) => { if (Palco.ok) { Mundo.mostra(id, k); const d = DP[id]; setTimeout(() => Mundo.pinta(id, Estado.feitas(id), d.cenas.length), 900); } };

  /* ---- passeio de memória ---- */
  window.telaPasseio = id => {
    const d = DP[id], f = Estado.feitas(id); if (f.length < 2) { avisa("Aprenda pelo menos duas ideias deste setor primeiro."); return vai("setor-" + id); }
    tocar({ titulo: "Passeio: " + d.nome, itens: f.map(k => Banco.pega(`i:${id}.${k}`)), volta: "setor-" + id, passeio: id });
  };
})();
