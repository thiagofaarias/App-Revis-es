/* Motor de sessões: uma pergunta por tela, retorno na hora, erro volta no fim da mesma sessão. */
(() => {
  /* No duelo a ilha fica em branco até a resposta: colorida, o totem entregaria o gabarito. */
  const ilhaDuo = id => id === "fora" ? ilhaCor(id) : `<span class="isl duo"><img class="maq" src="${IMG("i-" + id + "-m")}" alt=""><img class="pint" src="${IMG("i-" + id)}" alt=""></span>`;
  const LET = "ABCDE";
  const nomeCurto = id => id === "fora" ? "Fora dos regimes" : D.curto(id);

  /* Desenha cada tipo de item. Devolve { html, certo(resp) → bool, certa: texto da resposta certa }. */
  function desenha(it) {
    const niv = `<span class="niv">${["", "Fácil", "Média", "Difícil"][it.n]}</span>`;
    if (it.tipo === "ce") return { html: `<div class="folha"><p class="tag">Certo ou errado ${niv}</p><p class="enun">${esc(it.q)}</p></div><div class="resp duas"><button class="r-c" data-r="1" data-t="c 1">Certo</button><button class="r-e" data-r="0" data-t="e 2">Errado</button></div>`, certo: r => (r === "1") === it.a, certa: it.a ? "Certo" : "Errado" };
    if (it.tipo === "mc") {
      const ord = it.ord || (it.ord = it.o.every(o => /^(R\$ )?[\d.,]+%?$/.test(o)) ? it.o.map((_, i) => i) : sorteia(it.o.map((_, i) => i)));   // números ficam em ordem
      return { html: `<div class="folha"><p class="tag">Múltipla escolha ${niv}</p><p class="enun">${esc(it.q)}</p></div><div class="resp lista">${ord.map((o, i) => `<button data-r="${o}" data-t="${LET[i].toLowerCase()} ${i + 1}"><i>${LET[i]}</i><span>${esc(it.o[o])}</span></button>`).join("")}</div>`, certo: r => +r === it.a, certa: LET[ord.indexOf(it.a)] + ". " + it.o[it.a], letra: r => LET[ord.indexOf(+r)] };
    }
    if (it.tipo === "tri") {
      if (!it.ops) it.ops = sorteia([it.r, ...D.vizinhos[it.r].slice(0, 3)]);
      return { html: `<div class="esteira"><img src="${IMG("ic-triagem")}" alt=""><p class="caixa">${esc(it.t)}</p></div><p class="perg">Em que ilha esta situação desembarca?</p><div class="resp ilhas">${it.ops.map((x, i) => `<button data-r="${x}" data-t="${i + 1}">${ilhaCor(x)}<span>${esc(nomeCurto(x))}</span></button>`).join("")}</div>`, certo: r => r === it.r, certa: nomeCurto(it.r) };
    }
    if (it.tipo === "cred") return { html: `<div class="portao"><div class="gate" id="gate" style="background-image:url('${IMG("gate")}')"></div><p class="caixa">${esc(it.t)}</p></div><p class="perg">A cancela do crédito abre?</p><div class="resp duas"><button class="r-c" data-r="1" data-t="c 1 arrowright">Credita</button><button class="r-e" data-r="0" data-t="e 2 arrowleft">Não credita</button></div>`, certo: r => (r === "1") === it.a, certa: it.a ? "Credita" : "Não credita" };
    if (it.tipo === "lac") { const v = desenha({ ...it, tipo: "mc", ord: it.ord || (it.ord = sorteia([0, 1, 2, 3])) }), [a, b] = it.q.split("___"); v.html = v.html.replace(/<p class="enun">[\s\S]*?<\/p>/, () => `<p class="enun lei">${esc(a)}<span class="lacuna" id="lac"></span>${esc(b)}</p>`).replace("Múltipla escolha", "Letra da lei"); return v; }
    if (it.tipo === "porta") return { html: `<div class="folha"><p class="tag">${esc(it.b.nome)} <span class="niv">${esc(D.nome(it.r))}</span></p><p class="enun">${esc(it.t)}</p></div><div class="resp duas"><button class="r-c" data-r="1" data-t="c 1 arrowright">${it.b.sim}</button><button class="r-e" data-r="0" data-t="e 2 arrowleft">${it.b.nao}</button></div>`, certo: r => (r === "1") === it.a, certa: it.a ? it.b.sim : it.b.nao };
    const du = it.du;
    return { html: `<div class="duelo"><div class="lado" data-l="a">${ilhaDuo(du.a[1])}<b>${esc(du.a[0])}</b></div><div class="lado" data-l="b">${ilhaDuo(du.b[1])}<b>${esc(du.b[0])}</b></div></div><p class="placa">${esc(it.t)}</p><div class="resp tres"><button data-r="a" data-t="arrowleft 1">${esc(du.a[0])}</button><button data-r="x" data-t="arrowdown arrowup 2">Os dois</button><button data-r="b" data-t="arrowright 3">${esc(du.b[0])}</button></div>`, certo: r => r === it.a, certa: it.a === "x" ? "Os dois" : du[it.a][0] };
  }

  window.desenhaItem = desenha;
  window.enche = it => { const l = $("#lac"); if (l) { l.textContent = it.o[it.a]; l.classList.add("on"); } };

  function animaGate(abre) {
    const g = $("#gate"); if (!g) return; g.dataset.fim = 1; if (Retrato.abre && Retrato.abre(abre)) return;
    const q = abre ? [0, 1, 2, 3, 4, 5, 6, 7] : [8, 9, 10, 9, 10, 8]; let i = 0;
    const p = n => g.style.backgroundPosition = `${n * 10}% 0`;
    if (CALMO.matches) return p(abre ? 7 : 8);
    const t = setInterval(() => { p(q[i++]); if (i >= q.length) clearInterval(t); }, 65);
  }

  /* cfg: { titulo, itens, denovo, repete=true, fimTxt } */
  window.tocar = cfg => {
    const fila = cfg.itens.map(it => ({ it })), total = fila.length, erros = []; let i = 0, acertos = 0, seq = 0;
    if (!total) { Jogo.fecha(); return avisa("Nada para treinar aqui agora."); }
    const j = Jogo.abre(topoJogo(cfg.titulo, `<div class="barra" role="progressbar" aria-label="Andamento"><i></i></div><span class="conta" id="conta"></span>`) + `<div class="arena" id="arena"></div><div class="retorno" id="ret" aria-live="polite" hidden></div>`, "tsessao");
    function mostra() {
      $(".barra i", j).style.width = Math.min(100, i / fila.length * 100) + "%"; $("#conta").textContent = `${i + 1}/${fila.length}`;
      $("#ret").hidden = true; j.classList.remove("respondido");
      const { it, rep } = fila[i], v = desenha(it), a = $("#arena");
      a.innerHTML = (rep ? `<p class="volta">De novo, porque você errou esta agora há pouco</p>` : "") + v.html; a.scrollTop = 0; j.scrollTop = 0;
      a.className = "arena t-" + it.tipo;
      if (it.tipo === "duelo" && i === 0 && it.du.gancho) a.insertAdjacentHTML("afterbegin", `<p class="gancho">${esc(it.du.gancho)}</p>`);
      if (it.q || it.t) Som.fala(it.q || it.t);
      $(".resp", a).onclick = e => { const b = e.target.closest("button"); if (b && !b.disabled) responde(it, rep, v, b); };
    }
    function responde(it, rep, v, b) {
      const ok = v.certo(b.dataset.r); Som.cala();
      $$(".resp button").forEach(x => { x.disabled = true; if (v.certo(x.dataset.r)) x.classList.add("ok"); }); if (!ok) b.classList.add("ng");
      if (it.tipo === "cred") animaGate(it.a); if (it.tipo === "lac") enche(it);
      if (it.tipo === "duelo") $$(".lado").forEach(l => l.classList.toggle("vence", it.a === "x" || it.a === l.dataset.l));
      Som.toca(ok ? "certo" : "errado"); Estado.responde(it, ok);
      if (ok) { seq++; if (!rep) acertos++; } else { seq = 0; if (!rep) erros.push(it); if (cfg.repete !== false && (rep || 0) < 2) fila.push({ it, rep: (rep || 0) + 1 }); }
      if (it.tipo === "tri") { if (!ok) Estado.confunde(it.r, b.dataset.r); }
      if (it.tipo === "duelo" && it.du.a[1] !== it.du.b[1]) ok ? Estado.desconfunde(it.du.a[1], it.du.b[1]) : Estado.confunde(it.du.a[1], it.du.b[1]);
      const r = D.por[it.r], ult = i + 1 >= fila.length;
      $("#ret").className = "retorno " + (ok ? "ok" : "ng"); $("#ret").hidden = false; j.classList.add("respondido");
      $("#ret").innerHTML = `${capi(ok ? "feliz" : "ops")}<div class="rtxt"><h3>${ok ? (seq > 0 && seq % 5 === 0 ? seq + " seguidas" : "Acertou") : "Resposta: " + esc(v.certa)}</h3><p>${esc(it.e)}</p>${it.art ? `<p class="arts">${esc(it.art)}</p>` : ""}${!ok && r && r.mnem ? `<p class="mnem"><b>Macete</b> ${esc(r.mnem)}</p>` : ""}</div><button class="bt" id="seg" data-t="enter arrowright">${ult ? "Ver resultado" : "Continuar"}</button>`;
      $("#seg").onclick = () => { i++; i < fila.length ? mostra() : fim(); }; $("#seg").focus({ preventScroll: true });
      if (matchMedia("(max-width:899px)").matches) requestAnimationFrame(() => $("#ret") && $("#ret").scrollIntoView({ block: "end", behavior: CALMO.matches ? "auto" : "smooth" }));
    }
    function fim() {
      const p = acertos / total; Som.toca("vitoria"); if (cfg.aoFim) cfg.aoFim(p);
      const prox = window.proximo();
      Jogo.abre(topoJogo(cfg.titulo) + `<div class="final">${capi(p >= .6 ? "feliz" : "pensa", "grande")}<h2>${acertos} de ${total}</h2><p>${p === 1 ? "Tudo certo de primeira." : p >= .7 ? "Bom resultado. O que errou volta amanhã na revisão." : "Normal nesta fase. O que errou volta na revisão até fixar."}</p>
        <div class="acoes"><button class="bt" id="px" data-t="enter">${esc(prox.botao)}</button>${cfg.denovo ? `<button class="bt cl" id="dn">Repetir</button>` : ""}<button class="bt cl" data-sair>Voltar ao mapa</button></div>
        ${erros.length ? `<h3>Para reler</h3><ul class="reler">${erros.map(e => `<li><b>${esc(D.nome(e.r))}</b> ${esc(e.e)}</li>`).join("")}</ul>` : ""}</div>`, "tfim");
      $("#px").onclick = prox.vai; const d = $("#dn"); if (d) d.onclick = cfg.denovo;
    }
    mostra();
  };

  /* ---- relâmpago: 60 segundos, sem pausa ---- */
  window.relampago = () => {
    const base = Banco.todos().filter(q => (q.tipo === "cred" || q.tipo === "tri" || q.tipo === "duelo" || q.tipo === "porta" || (q.tipo === "ce" && q.n === 1 && q.q.length < 150)));
    const fila = sorteia(escolhe(base, 40, { mistura: true })), erros = []; let i = 0, pts = 0, resta = 60, trava = false;
    const j = Jogo.abre(topoJogo("Relâmpago", `<div class="barra tempo"><i style="width:100%"></i></div><span class="conta" id="conta">60 s</span>`) + `<div class="arena" id="arena"></div>`, "tsessao rel");
    const t0 = Date.now();
    clearInterval(Jogo.rel);
    Jogo.rel = setInterval(() => { resta = 60 - (Date.now() - t0) / 1000; if (!$("#conta")) return clearInterval(Jogo.rel); if (resta <= 0) { clearInterval(Jogo.rel); return acaba(); } $("#conta").textContent = Math.ceil(resta) + " s"; $(".barra i", j).style.width = resta / 60 * 100 + "%"; }, 200);
    function vai() {
      if (i >= fila.length) { clearInterval(Jogo.rel); return acaba(); } trava = false; const it = fila[i], v = desenha(it), a = $("#arena"); a.className = "arena t-" + it.tipo; a.innerHTML = v.html;
      $(".resp", a).onclick = e => {
        const b = e.target.closest("button"); if (!b || trava) return; trava = true; const ok = v.certo(b.dataset.r);
        $$(".resp button").forEach(x => v.certo(x.dataset.r) && x.classList.add("ok")); if (!ok) { b.classList.add("ng"); erros.push([it, v.certa]); } else pts++;
        if (it.tipo === "cred") animaGate(it.a);
        Som.toca(ok ? "certo" : "errado"); Estado.responde(it, ok); i++; setTimeout(() => $("#arena") && resta > 0 && vai(), ok ? 380 : 1100);
      };
    }
    function acaba() {
      const S = Estado.s, rec = pts > (S.recorde || 0); if (rec) { S.recorde = pts; Estado.grava(); } Som.toca("vitoria");
      Jogo.abre(topoJogo("Relâmpago") + `<div class="final">${capi(rec ? "feliz" : "pensa", "grande")}<h2>${plural(pts, "acerto", "acertos")} em 60 segundos</h2><p>${rec ? "Novo recorde." : "Seu recorde é " + S.recorde + "."}</p><div class="acoes"><button class="bt" id="dn" data-t="enter">Mais uma rodada</button><button class="bt cl" data-sair>Voltar ao mapa</button></div>${erros.length ? `<h3>O que escapou</h3><ul class="reler">${erros.map(([e, c]) => `<li><b>${esc(e.t || e.q)}</b> ${esc(c)}. ${esc(e.e)}</li>`).join("")}</ul>` : ""}</div>`, "tfim");
      $("#dn").onclick = relampago;
    }
    vai();
  };

  /* ---- prova ---- */
  window.prova = () => {
    let tipo = "ce", n = 10;
    const j = Jogo.abre(topoJogo("Prova") + `<div class="final montar"><img class="icg" src="${IMG("ic-prova")}" alt=""><h2>Monte a sua prova</h2><p>Sem correção no meio. O gabarito comentado vem no fim.</p>
      <fieldset><legend>Estilo</legend><div class="seg" id="est"><button data-v="ce" aria-pressed="true">Certo ou errado</button><button data-v="mc" aria-pressed="false">A a E</button><button data-v="mix" aria-pressed="false">Misturada</button></div></fieldset>
      <fieldset><legend>Questões</legend><div class="seg" id="qt"><button data-v="10" aria-pressed="true">10</button><button data-v="20" aria-pressed="false">20</button><button data-v="30" aria-pressed="false">30</button></div></fieldset>
      <p class="dica" id="regra"></p><div class="acoes"><button class="bt" id="ini" data-t="enter">Começar a prova</button></div></div>`, "tfim");
    const regra = () => $("#regra").textContent = tipo === "ce" ? "Estilo Cebraspe: cada erro anula um acerto, e você pode deixar em branco." : tipo === "mc" ? "Estilo FCC: cinco alternativas, erro não desconta." : "Metade de cada estilo. Só o certo ou errado desconta.";
    const seg = (s, f) => $(s).onclick = e => { const b = e.target.closest("button"); if (!b) return; $$(s + " button").forEach(x => x.setAttribute("aria-pressed", x === b)); f(b.dataset.v); regra(); };
    seg("#est", v => tipo = v); seg("#qt", v => n = +v); regra();
    $("#ini").onclick = () => faz(tipo, n);
  };
  function sorteiaProva(l, n) {                       // mistura de dificuldade próxima da prova real
    const alvo = { 1: Math.round(n * .3), 3: Math.round(n * .22) }; alvo[2] = n - alvo[1] - alvo[3];
    let r = []; for (const k of [1, 2, 3]) r.push(...escolhe(l.filter(q => q.n === k), alvo[k], { mistura: true }));
    if (r.length < n) r.push(...sorteia(l.filter(q => !r.includes(q))).slice(0, n - r.length));
    return sorteia(r);
  }
  function faz(tipo, n) {
    const T = Banco.todos(), ce = T.filter(q => q.tipo === "ce"), mc = T.filter(q => q.tipo === "mc");
    const l = tipo === "ce" ? sorteiaProva(ce, n) : tipo === "mc" ? sorteiaProva(mc, Math.min(n, mc.length)) : sorteia([...sorteiaProva(ce, n / 2), ...sorteiaProva(mc, n / 2)]);
    const resp = l.map(() => null), t0 = Date.now(); let i = 0;
    const j = Jogo.abre(topoJogo("Prova", `<span class="conta" id="conta"></span>`) + `<div class="arena" id="arena"></div><div class="navprova"><button class="bt cl" id="ant" data-t="arrowleft">Anterior</button><div class="bolhas" id="bol"></div><button class="bt" id="prx" data-t="arrowright enter">Próxima</button></div>`, "tsessao tprova");
    const conf = () => {
      $("#bol").innerHTML = l.map((_, k) => `<button data-k="${k}" class="${k === i ? "on" : ""} ${resp[k] !== null ? "f" : ""}" aria-label="Questão ${k + 1}${resp[k] !== null ? ", respondida" : ""}">${k + 1}</button>`).join("");
      $("#prx").textContent = i === l.length - 1 ? "Entregar" : "Próxima"; $("#ant").disabled = i === 0;
      $$(".resp button").forEach(b => b.setAttribute("aria-pressed", b.dataset.r === resp[i])); $("#conta").textContent = `${i + 1}/${l.length}`;
    };
    function mostra() { const v = desenha(l[i]); $("#arena").innerHTML = v.html.replace(/<span class="niv">.*?<\/span>/, ""); j.scrollTop = 0; $(".resp").onclick = e => { const b = e.target.closest("button"); if (!b) return; resp[i] = resp[i] === b.dataset.r ? null : b.dataset.r; Som.toca("toque"); conf(); }; conf(); }
    $("#bol").onclick = e => { const b = e.target.closest("button"); if (b) { i = +b.dataset.k; mostra(); } };
    $("#ant").onclick = () => { if (i) { i--; mostra(); } };
    let certeza = false;
    $("#prx").onclick = () => {
      if (i < l.length - 1) { i++; return mostra(); }
      const br = resp.filter(x => x === null).length;
      if (br && !certeza) { certeza = true; return avisa(plural(br, "questão em branco", "questões em branco") + ". Toque em Entregar de novo para confirmar."); }
      entrega();
    };
    function entrega() {
      let c = 0, e = 0, liq = 0, br = 0;
      const li = l.map((it, k) => {
        const v = desenha(it), r = resp[k], ok = r !== null && v.certo(r);
        if (r === null) br++; else { ok ? c++ : e++; liq += ok ? 1 : it.tipo === "ce" ? -1 : 0; Estado.responde(it, ok); }
        const sua = r === null ? "em branco" : it.tipo === "ce" ? (r === "1" ? "Certo" : "Errado") : v.letra(r);
        return `<li class="${r === null ? "br" : ok ? "ok" : "ng"}"><p class="tag">${k + 1}. ${esc(D.nome(it.r))} <span>${r === null ? "Em branco" : ok ? "Acertou" : "Errou"}</span></p><p>${esc(it.q)}</p><p><b>Gabarito: ${esc(v.certa)}</b>${ok ? "" : " · Sua resposta: " + sua}</p><p>${esc(it.e)} <cite>${esc(it.art || "")}</cite></p></li>`;
      });
      const min = Math.max(1, Math.round((Date.now() - t0) / 60000)), pct = Math.max(0, Math.round(liq / l.length * 100));
      Estado.s.prova.push({ t: Date.now(), d: Estado.hoje(), tipo, n: l.length, c, e, liq }); Estado.s.prova = Estado.s.prova.slice(-40); Estado.grava(); Som.toca("vitoria");
      Jogo.abre(topoJogo("Resultado da prova") + `<div class="final">${capi(pct >= 60 ? "feliz" : "pensa", "grande")}<h2>${pct}% de nota líquida</h2><p>${plural(c, "acerto", "acertos")}, ${plural(e, "erro", "erros")} e ${br} em branco, em ${min} min.</p><div class="acoes"><button class="bt" id="dn">Outra prova</button><button class="bt cl" data-sair>Voltar ao mapa</button></div><h3>Gabarito comentado</h3><label class="so"><input type="checkbox" id="so"> Mostrar só erros e brancos</label><ol class="gab" id="gab">${li.join("")}</ol></div>`, "tfim");
      $("#dn").onclick = prova; $("#so").onchange = ev => $("#gab").classList.toggle("soerros", ev.target.checked);
    }
    mostra();
  }
})();
