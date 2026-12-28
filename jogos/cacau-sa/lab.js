/* Laboratório: mexa nos valores e veja a conta virar blocos na bancada. */
window.Lab = (() => {
  const n = (v, c = 2) => (v < -1e-9 ? "−" : "") + Math.abs(v).toLocaleString("pt-BR", { maximumFractionDigits: c }), n0 = v => n(v, 0), P = v => n(v, 1) + "%", faixa = (k, t, min, max, passo, ini, f = n) => ({ k, t, tipo: "faixa", min, max, passo, ini, f }), escolha = (k, t, ops, ini = 0) => ({ k, t, tipo: "opcoes", ops, ini });
  const COR = { A: "#1c6fe0", P: "#e0303a", L: "#7d4bd8", R: "#17a557", D: "#ef6c1a", S: "#ffb400", C: "#94a9b3" }, L = BANCADAS({ n, n0, P, faixa, escolha, COR });
  /* colunas de blocos sobre a mesa; alt = altura da coluna mais alta */
  const cena = (cols, teto, alt = 7) => {
    const N = cols.length, passo = N > 4 ? 2.5 : 3.2, lb = passo - .55, soma = c => c.blocos.reduce((s, b) => s + Math.max(0, b.v), 0), mx = Math.max(teto || 0, ...cols.map(soma), 1e-9), larg = N * passo + 1.2, blocos = [];
    cols.forEach((c, i) => { const x = (i - (N - 1) / 2) * passo; let y = 0; if (c.nome) blocos.push({ id: "n" + i, x, z: 1.75, w: lb + .2, h: .62, d: .4, cor: "#23414d", t: c.nome }); c.blocos.forEach((b, j) => { const h = Math.max(0, b.v) / mx * alt; if (b.v > 1e-9) blocos.push({ id: `c${i}-${j}`, x, y, z: -.2, w: lb, h: Math.max(.04, h - .05), d: 2, cor: b.cor, t: b.t }); y += h; }); });
    return { piso: [larg, 4.8], blocos, larg, alt: alt + .4 };
  };
  let val = {}, feitas = new Set();
  function lista() {
    Palco.semGente(); Palco.rotulos([]); if (Palco.ok) Banca.cena(cena([{ nome: "PEPS", blocos: [{ v: 5, cor: COR.A }, { v: 1.4, cor: COR.D }] }, { nome: "Média", blocos: [{ v: 4, cor: COR.A }, { v: 1, cor: COR.R }, { v: 1, cor: COR.S }] }, { nome: "ROE", blocos: [{ v: 3, cor: COR.L }, { v: 1, cor: COR.S }] }])); Palco.mira("banca", { larg: 11, alt: 7.4 });
    const g = {}; L.forEach(l => { const s = SETORES.find(x => x.id === l.r), k = s.grupo; (g[k] = g[k] || []).push(l); });
    Painel.mostra({ classe: "setor", topo: `<button class="redondo" data-ir="simular" data-t="escape" aria-label="Voltar">${ic("volta")}</button><div class="onde"><b>Laboratório</b><span>${L.length} bancadas</span></div>`, corpo: `<h2>Veja a conta em blocos</h2><p class="lema">Mude os valores e a conta se refaz na sua frente.</p><ul class="menu">${L.map(l => `<li><a href="#lab-${l.id}" style="${DP[l.r].tons}"><b>${esc(l.t)}</b><span>${esc(l.f)}</span></a></li>`).join("")}</ul>` });
  }
  const camposHTML = (campos, v) => campos.map(c => c.tipo === "faixa" ? `<label class="faixa"><span>${esc(c.t)}<output id="o-${c.k}">${esc(c.f(v[c.k]))}</output></span><input type="range" data-c="${c.k}" min="${c.min}" max="${c.max}" step="${c.passo}" value="${v[c.k]}" style="--v:${(v[c.k] - c.min) / (c.max - c.min) * 100}%"></label>` : `<fieldset><legend>${esc(c.t)}</legend><div class="chips">${c.ops.map(([t, x]) => `<button class="chip" data-c="${c.k}" data-v="${x}" aria-pressed="${v[c.k] === x}">${esc(t)}</button>`).join("")}</div></fieldset>`).join("");
  /* liga os controles: muda(chave, terminou) é chamada a cada movimento */
  function liga(el, campos, v, muda) {
    el.oninput = e => { const c = e.target.dataset.c; if (!c || e.target.type !== "range") return; v[c] = +e.target.value; e.target.style.setProperty("--v", (v[c] - e.target.min) / (e.target.max - e.target.min) * 100 + "%"); const o = $("#o-" + c); if (o) o.textContent = campos.find(x => x.k === c).f(v[c]); muda(c); };
    el.addEventListener("click", e => { const b = e.target.closest(".chip[data-c]"); if (!b) return; v[b.dataset.c] = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; $$(`.chip[data-c="${b.dataset.c}"]`, el).forEach(x => x.setAttribute("aria-pressed", x === b)); Som.toca("bloco"); muda(b.dataset.c); });
  }
  const pilhas = cols => { const mx = Math.max(...cols.map(z => z.blocos.reduce((s, b) => s + b.v, 0))) || 1; return `<div class="pilhas" aria-hidden="true">${cols.map(c => `<div><div class="pilha">${[...c.blocos].reverse().map(b => `<i style="height:${Math.max(0, b.v) / mx * 150}px;background:${b.cor}"></i>`).join("")}</div><small>${esc(c.nome)}</small></div>`).join("")}</div>`; };
  function abre(id) {
    const l = L.find(x => x.id === id); if (!l) return lista(); const d = DP[l.r]; val[id] = val[id] || Object.fromEntries(l.campos.map(c => [c.k, c.tipo === "faixa" ? c.ini : c.ops[c.ini][1]])); const v = val[id], seg = L[(L.indexOf(l) + 1) % L.length]; let forma = ""; Palco.semGente(); Palco.rotulos([]);
    Painel.mostra({ tons: d.tons, classe: "lab", topo: `<button class="redondo" data-ir="lab" data-t="escape" aria-label="Voltar ao laboratório">${ic("volta")}</button><div class="onde"><b>${esc(l.t)}</b><span>${esc(l.f)}</span></div>`, corpo: `<div class="campos">${camposHTML(l.campos, v)}</div><div id="res" aria-live="polite"></div>`, pe: `<button class="bt" id="caso">Fazer a conta</button><button class="bt cl" data-ir="lab-${seg.id}">Próxima bancada</button>` }, p => { $("#caso").onclick = () => vai("contas-" + l.caso); liga(p, l.campos, v, pinta); pinta(); });
    function pinta() {
      const r = l.calc(v), e = $("#res"); if (!e) return;
      e.innerHTML = `${Palco.ok ? "" : pilhas(r.cols)}<table class="conta"><tbody>${r.linhas.map(([a, b, f]) => `<tr class="${f ? "forte" : ""}"><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join("")}</tbody></table><p class="lema">${rico(r.nota)}</p>`;
      if (Palco.ok) { const c = cena(r.cols, r.teto); Banca.cena(c); if (forma !== r.cols.length) { forma = r.cols.length; Palco.mira("banca", { larg: c.larg, alt: c.alt }); } }
    }
  }
  return { lista, abre, L, COR, cena, camposHTML, liga, pilhas, n, n0, P };
})();
