/* Contas na mão: casos com números novos a cada vez. A câmera viaja até o setor de cada pergunta. */
window.Contas = (() => {
  const n = v => (v < -1e-9 ? "−" : "") + Math.abs(v).toLocaleString("pt-BR", { maximumFractionDigits: 2 }), P = v => n(v) + "%", sg = v => (v > 0 ? "+" : "") + n(v), ri = (a, b, p = 1) => a + Math.floor(Math.random() * ((b - a) / p + 1)) * p, r2 = v => Math.round(v * 100) / 100;
  /* alternativas numéricas sem repetição: a primeira é a certa */
  const op = (f, certa, ...e) => { const l = [f(r2(certa))]; e.forEach(x => { const t = f(r2(x)); if (l.length < 5 && !l.includes(t) && isFinite(x)) l.push(t); }); let k = 1.25; while (l.length < 4) { const t = f(r2((certa || 10) * k)); if (!l.includes(t)) l.push(t); k += .35; } return l; };
  const T = CASOS({ n, P, sg, ri, um, op, r2 }), nomes = Object.keys(T); let recentes = [];
  const gera = k0 => { const k = T[k0] ? k0 : um(nomes.filter(x => !recentes.includes(x))); recentes = [...recentes, k].slice(-16); return { k, ...T[k]() }; };

  function lista() {
    const R = Estado.s.rec; abreFolha(`<div class="cabv"><button class="redondo" data-ir="treinar" data-t="escape" aria-label="Voltar">${ic("volta")}</button><h1 tabindex="-1">Contas na mão</h1></div><p class="lema">Pegue papel. Cada caso tem de duas a quatro perguntas em cadeia, com números novos toda vez.</p><div class="acoes"><button class="bt" data-ir="contas-sorteio" data-t="enter">Sortear um caso</button></div><ul class="lista">${nomes.map(k => { const c = T[k](), v = R["k" + k]; return `<li><button data-ir="contas-${k}" style="${DP[c.p[0][0]].tons}"><i class="bola"></i><b>${esc(c.t)}</b><span>${v ? plural(v, "fechado", "fechados") : "novo"}</span></button></li>`; }).join("")}</ul>`);
  }
  function abre(k0) {
    const c = gera(k0); let i = 0, certas = 0; Palco.rotulos([]); Palco.semGente(); Palco.mira("setor", c.p[0][0]); Som.toca("voa"); const sai = () => vai("contas");
    const topo = () => `<button class="redondo" id="sai" data-t="escape" aria-label="Sair do caso">${ic("x")}</button><div class="onde"><b>${esc(c.t)}</b><div class="passos" aria-hidden="true">${c.p.map((p, j) => `<i class="${j < i ? "ok" : j === i ? "eu" : ""}"></i>`).join("")}</div></div><span class="cont">${Math.min(i + 1, c.p.length)}/${c.p.length}</span>`;
    Painel.mostra({ classe: "longa", tons: DP[c.p[0][0]].tons, topo: topo(), corpo: `<h2>${esc(c.t)}</h2><div class="texto">${paras(c.h)}</div>`, pe: `<button class="bt" id="px" data-t="enter">Fazer a conta</button>` }, () => { $("#sai").onclick = sai; $("#px").onclick = passo; });
    function passo() {
      const p = c.p[i]; if (!p) return fim(); const d = DP[p[0]]; if (i && c.p[i - 1][0] !== d.id) Som.toca("voa"); Palco.mira("setor", d.id);
      pergunta({ classe: "longa", tons: d.tons, topo: topo(), t: p[1], ops: p[2], antes: `<div class="caso aberto">${paras(c.h)}</div>`, ligar: () => { $("#sai").onclick = sai; } }, ok => {
        if (ok) certas++; Estado.pontua(d.id, ok); Estado.grava(); if (ok) Palco.festa(d.id, -1, 26); i++; const s = c.p[i];
        return { html: `<p><b>${ok ? "Certo." : `É ${esc(p[2][0])}.`}</b> ${rico(p[3])}</p>${baseHTML(p[4])}`, bt: !s ? "Fechar a conta" : s[0] === d.id ? "Próxima pergunta" : `Seguir para ${esc(DP[s[0]].curto)}`, segue: passo };
      });
    }
    function fim() {
      const R = Estado.s.rec; R.contas = (R.contas || 0) + 1; R["k" + c.k] = (R["k" + c.k] || 0) + 1; Estado.grava(); const tudo = certas === c.p.length; Som.toca(tudo ? "vitoria" : "certo"); Palco.festa(c.p[c.p.length - 1][0], -1, tudo ? 120 : 40);
      Painel.mostra({ classe: "longa", topo: topo(), corpo: `<h2>${tudo ? "Conta fechada" : `${certas} de ${c.p.length} respostas certas`}</h2><ol class="recibo">${c.p.map(p => `<li style="${DP[p[0]].tons}"><span>${rico(p[1])}</span><b>${esc(p[2][0])}</b><small>${rico(p[4])}</small></li>`).join("")}</ol>`, pe: `<button class="bt" id="px" data-t="enter">Outro caso</button><button class="bt cl" id="rp">Este com outros números</button>` }, () => { $("#sai").onclick = sai; $("#px").onclick = () => abre(); $("#rp").onclick = () => abre(c.k); });
    }
  }
  return { abre, lista, gera, nomes };
})();
