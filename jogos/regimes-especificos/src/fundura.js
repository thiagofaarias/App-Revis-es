/* Mergulho: a camada funda de cada ilha. Um subtema por nível, uma pergunta por baú. */
(() => {
  const metros = k => (k + 1) * 12;

  /* sem 3D: um corte do mar que escurece conforme desce */
  function raso(cont, id) {
    cont.innerHTML = `<div class="corte"><span class="isl"><img src="${IMG("i-" + id)}" alt=""></span><button class="arca" aria-label="Abrir o baú"><img src="${IMG("ic-mergulho")}" alt=""></button></div>`;
    const c = $(".corte", cont), b = $(".arca", cont); b.hidden = true;
    return {
      desce(k) { c.style.setProperty("--k", k + 1); c.classList.add("fundo"); b.hidden = false; b.classList.remove("aberta"); Som.toca("mergulho"); },
      espera(f) { b.onclick = f; },
      abre(k, ja) { if (!ja) { b.classList.add("aberta"); b.onclick = null; Som.toca("bau"); } },
      sobe() { c.style.setProperty("--k", 0); c.classList.remove("fundo"); b.hidden = true; }
    };
  }

  window.mergulhar = (id, de) => {
    const r = D.por[id], F = D.fundo[id], S = Estado.s, n = F.length;
    const j = Jogo.abre(topoJogo("Mergulho: " + D.curto(id), `<span class="conta" id="conta"></span>`) + `<div class="palco" id="palco"></div><section class="cartao" id="cartao" aria-live="polite"></section>`, "tilha tfunda");
    j.style.setProperty("--c", r.cor);
    const cont = $("#palco"), cart = $("#cartao"); let k = -1, certas = 0, dadas = 0;
    const feitos = () => Math.min(n, S.fundo[id] || 0);
    const v = (window.Vivo && Vivo.mergulho(cont, id, n, { falhou: () => mergulhar(id, k < 0 ? undefined : k) })) || raso(cont, id);
    for (let i = 0; i < feitos(); i++) v.abre(i, true);
    cont.insertAdjacentHTML("beforeend", `<ol class="prof" id="prof" aria-label="Profundidade"></ol>`);
    $("#prof").onclick = e => { const b = e.target.closest("button"); if (b) nivel(+b.dataset.k); };
    const topo = () => { cart.scrollTop = 0; j.scrollTop = 0; };

    function regua() {
      $("#conta").textContent = k < 0 ? "" : metros(k) + " m";
      $("#prof").innerHTML = F.map((f, i) => `<li><button data-k="${i}" class="${i === k ? "on " : ""}${i < feitos() ? "ja" : ""}" ${i > feitos() ? "disabled" : ""} aria-label="Nível ${i + 1}, ${metros(i)} metros${i < feitos() ? ", já visitado" : ""}"><i></i><span>${metros(i)} m</span></button></li>`).join("");
    }
    function inicio() {
      regua(); const f = feitos(), cheio = f >= n;
      cart.innerHTML = `<p class="dim">Camada funda</p><h2>${esc(r.nome)}</h2><p class="arts">LC 214/2025, ${esc(r.arts)}</p><p class="lema">Em cima da água fica o que cai sempre. Embaixo, o que separa quem acerta a questão difícil.</p>
        <p>${plural(n, "nível", "níveis")}, um assunto em cada. Em todo nível tem um baú com uma pergunta.</p>${f ? `<p class="dica">Você já desceu ${cheio ? "até o fundo" : f + " de " + n}.</p>` : ""}
        <div class="acoes"><button class="bt" id="vai" data-t="enter">${!f ? "Mergulhar" : cheio ? "Descer de novo" : "Continuar no nível " + (f + 1)}</button></div>`;
      $("#vai").onclick = () => nivel(cheio ? 0 : f);
    }
    function nivel(i) {
      k = i; const f = F[i], txt = f.t + ". " + f.x; regua(); v.desce(i); v.espera(() => pergunta(i));
      cart.innerHTML = `<p class="dim">Nível ${i + 1} de ${n}</p><h2>${esc(f.t)}</h2><p class="txt">${esc(f.x)}</p>${f.tab ? `<table class="mini-t">${f.tab.map(l => `<tr><th>${esc(l[0])}</th><td>${esc(l[1])}</td></tr>`).join("")}</table>` : ""}<p class="arts">${esc(f.art[0].toUpperCase() + f.art.slice(1))}</p>
        <div class="acoes"><button class="bt" id="vai" data-t="enter">Abrir o baú</button>${S.cfg.voz ? `<button class="bt cl" id="ouve">Ouvir</button>` : ""}</div>`;
      topo(); const o = $("#ouve"); if (o) { o.onclick = () => Som.fala(txt); Som.fala(txt); }
      $("#vai").onclick = () => pergunta(i);
    }
    function pergunta(i) {
      if (i !== k || $(".resp", cart)) return;
      Som.cala(); const it = { ...Banco.pega("f:" + F[i].q.id) }, d = desenhaItem(it);
      cart.innerHTML = `<p class="dim">Baú do nível ${i + 1}</p>${d.html}<div id="fb"></div>`; topo(); Som.fala(it.q);
      $(".resp", cart).onclick = e => {
        const b = e.target.closest("button"); if (!b || b.disabled) return;
        const ok = d.certo(b.dataset.r); dadas++; if (ok) certas++;
        $$(".resp button", cart).forEach(x => { x.disabled = true; if (d.certo(x.dataset.r)) x.classList.add("ok"); });
        if (!ok) b.classList.add("ng"); if (it.tipo === "lac") enche(it);
        Som.toca(ok ? "certo" : "errado"); setTimeout(() => v.abre(i), CALMO.matches ? 0 : 260);
        if (feitos() <= i) { S.fundo[id] = i + 1; S.xp += 4; }
        Estado.responde(it, ok); regua();
        $("#fb").innerHTML = `<div class="fb ${ok ? "ok" : "ng"}"><h3>${ok ? "Acertou" : "Resposta: " + esc(d.certa)}</h3><p>${esc(it.e)}</p>${ok ? "" : `<p class="dica">Esta volta na sua revisão.</p>`}</div><div class="acoes"><button class="bt" id="vai" data-t="enter arrowdown">${i + 1 < n ? "Descer para " + metros(i + 1) + " metros" : "Voltar à superfície"}</button></div>`;
        const q = $("#vai"); q.onclick = () => i + 1 < n ? nivel(i + 1) : fim();
        q.focus({ preventScroll: true }); $("#fb").scrollIntoView({ block: "nearest", behavior: CALMO.matches ? "auto" : "smooth" });
      };
    }
    function fim() {
      k = -1; regua(); v.sobe(); Som.toca("vitoria"); const px = proximo();
      cart.innerHTML = `<h2>Você foi até o fundo</h2><p class="lema">${certas} de ${dadas} nesta descida.</p><ul class="trouxe">${F.map((f, i) => `<li><button data-k="${i}">${esc(f.t)}<cite>${esc(f.art)}</cite></button></li>`).join("")}</ul>
        <div class="acoes"><button class="bt" id="vai" data-t="enter">Treinar esta ilha</button><button class="bt cl" id="px">${esc(px.botao)}</button></div>`;
      topo(); $(".trouxe").onclick = e => { const b = e.target.closest("button"); if (b) nivel(+b.dataset.k); };
      $("#px").onclick = px.vai;
      $("#vai").onclick = () => tocar({ titulo: r.nome, itens: escolhe(Banco.todos().filter(q => (q.rs || [q.r]).includes(id) && q.n > 1), 8), denovo: () => mergulhar(id) });
    }
    if (de === undefined) inicio(); else nivel(Math.min(de, n - 1));
  };

  window.escolheMergulho = () => {
    const S = Estado.s;
    Jogo.abre(topoJogo("Mergulho") + `<div class="final largo"><h2>Em que ilha você desce?</h2><p>Cada ilha tem uma camada funda, com o que a lei detalha e a prova difícil cobra.</p><div class="pares ilhasgrid">${D.ordem.map(id => {
      const n = D.fundo[id].length, f = Math.min(n, S.fundo[id] || 0);
      return `<button data-i="${id}">${ilhaImg(id)}<b>${esc(D.nome(id))}</b><i class="med az"><i style="width:${f / n * 100}%"></i></i><small>${f >= n ? "Até o fundo" : f ? `${f} de ${n} níveis` : plural(n, "nível", "níveis")}</small></button>`;
    }).join("")}</div></div>`, "tfim");
    $(".pares").onclick = e => { const b = e.target.closest("button"); if (b) mergulhar(b.dataset.i); };
  };
})();
