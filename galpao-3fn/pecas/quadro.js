/* Desenho das tabelas e o movimento das linhas. Cada linha tem um id que atravessa os passos: é assim que ela desliza, cai ou se junta às outras. */
window.Quadro = (() => {
  const { mostra, esc } = SQL, calmo = () => matchMedia("(prefers-reduced-motion: reduce)").matches, VD = { V: "verdadeiro", F: "falso", "?": "desconhecido" };
  const cel = (v, k) => v === null || v === undefined ? `<td class="nul${k}">NULL</td>` : `<td class="${typeof v === "number" ? "n" : ""}${k}">${esc(mostra(v))}</td>`;
  /* q: { cols, rows: [{id, v, c, g, vd, m}], nova: [índices], ch: [índices], sel: ["PK"...], tipos, regras } */
  function html(q, o = {}) {
    const nova = new Set(q.nova || []), ch = new Set(q.ch || []), vd = q.rows.some(l => l.vd), k = i => (nova.has(i) ? " nova" : "") + (ch.has(i) ? " ch" : "");
    return `<table class="dados"${o.nome ? ` aria-label="${esc(o.nome)}"` : ""}>${o.nome ? `<caption>${esc(o.nome)}</caption>` : ""}<thead><tr>${vd ? `<th class="vd"><span class="so">Resultado do teste</span></th>` : ""}${q.cols.map((c, i) => `<th class="${k(i)}">${esc(c)}${q.sel && q.sel[i] ? `<i class="selo">${q.sel[i]}</i>` : ""}${o.tipos && q.tipos ? `<small>${esc(q.tipos[i])}</small>` : ""}</th>`).join("")}</tr></thead>
      <tbody>${q.rows.map(l => `<tr data-id="${esc(l.id)}" class="${l.c || ""}${l.g !== undefined ? " g g" + l.g % 7 : ""}${l.vd ? " v" + (l.vd === "V" ? "v" : l.vd === "F" ? "f" : "n") : ""}"${l.m ? ` title="${esc(l.m)}"` : ""}>${vd ? `<td class="vd"><b aria-label="${VD[l.vd]}">${l.vd === "V" ? "V" : l.vd === "F" ? "F" : "?"}</b></td>` : ""}${l.v.map((v, i) => cel(v, k(i))).join("")}</tr>${o.motivo === l.id && l.m ? `<tr class="motivo"><td colspan="${q.cols.length + 1}"><code>${esc(l.m)}</code> é ${VD[l.vd] || ""}</td></tr>` : ""}`).join("") || `<tr class="vazia"><td colspan="${q.cols.length + (vd ? 1 : 0)}">${o.vazia || "nenhuma linha"}</td></tr>`}</tbody>${q.regras && q.regras.some(Boolean) ? `<tfoot><tr>${q.regras.map(r => `<td>${esc(r)}</td>`).join("")}</tr></tfoot>` : ""}</table>`;
  }
  /* troca o conteúdo e anima: quem fica desliza do lugar antigo, quem nasce aparece, quem sai escorrega para fora */
  function anima(el, novo, ligacao = {}) {
    const linhas = () => [...el.querySelectorAll("tbody tr[data-id]")]; if (calmo() || !el.animate) { el.innerHTML = novo; return; }
    const base = el.getBoundingClientRect(), old = new Map(linhas().map(t => [t.dataset.id, { r: t.getBoundingClientRect(), t }])), tab = el.querySelector("table"), larg = tab ? tab.className : ""; el.innerHTML = novo; const nasc = linhas(), ids = new Set(nasc.map(t => t.dataset.id)), origem = new Set(); let n = 0;
    nasc.forEach(t => { const d = [t.dataset.id, ...(ligacao[t.dataset.id] || [])].map(k => old.get(k)).filter(Boolean); d.forEach(x => origem.add(x.t.dataset.id)); const b = t.getBoundingClientRect(); if (d.length) { const a = d[0].r, dx = a.left - b.left, dy = a.top - b.top; if (Math.abs(dx) + Math.abs(dy) > 1) t.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,.7,.2,1)" }); } else t.animate([{ opacity: 0, transform: "translateX(-26px)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: Math.min(n++ * 45, 500), easing: "ease-out", fill: "backwards" }); });
    const saem = [...old.entries()].filter(([k]) => !ids.has(k) && !origem.has(k)).slice(0, 14); if (!saem.length) return; const f = document.createElement("div"); f.className = "fantasma"; f.setAttribute("aria-hidden", "true"); el.appendChild(f); const agora = el.getBoundingClientRect();
    saem.forEach(([, x], i) => { const t = document.createElement("table"); t.className = larg; t.style.cssText = `position:absolute;left:${x.r.left - base.left + el.scrollLeft}px;top:${x.r.top - base.top}px;width:${x.r.width}px`; const tb = document.createElement("tbody"); tb.appendChild(x.t); t.appendChild(tb); f.appendChild(t); t.animate([{ transform: "none", opacity: .9 }, { transform: "translate(70px,10px) rotate(2deg)", opacity: 0 }], { duration: 420, delay: i * 30, easing: "ease-in", fill: "both" }); }); setTimeout(() => f.remove(), 950);
  }
  const ligacoes = q => Object.fromEntries(q.rows.filter(l => l.de).map(l => [l.id, l.de]));

  /* as duas tabelas do JOIN com os fios entre os pares */
  function fios(el, j) {
    const a = el.querySelector(".lado.a"), b = el.querySelector(".lado.b"), sv = el.querySelector("svg"); if (!a || !b || !sv) return; const R = el.querySelector(".duas").getBoundingClientRect(), pos = (L, id) => { const t = [...L.querySelectorAll("tr[data-id]")].find(t => t.dataset.id === id), r = t && t.getBoundingClientRect(); return r ? { e: r.left - R.left, d: r.right - R.left, y: r.top - R.top + r.height / 2 } : null; };
    sv.setAttribute("width", R.width); sv.setAttribute("height", R.height); const ord = [...new Set(j.liga.map(l => l[0]))]; sv.innerHTML = j.liga.map(([x, y], i) => { const p = pos(a, x), q = pos(b, y); if (!p || !q) return ""; const m = (q.e - p.d) / 2; return `<path class="f${ord.indexOf(x) % 7}" pathLength="1" style="animation-delay:${Math.min(i * 60, 900)}ms" d="M${p.d} ${p.y}C${p.d + m} ${p.y} ${q.e - m} ${q.y} ${q.e} ${q.y}"/>`; }).join("");
  }
  function junta(el, j) {
    const ord = [...new Set(j.liga.map(l => l[0]))], ga = id => { const i = ord.indexOf(id); return i < 0 ? undefined : i; }, gb = id => { const l = j.liga.filter(x => x[1] === id); return l.length === 1 ? ga(l[0][0]) : undefined; }, corta = (q, g) => { const c = [...new Set([...(q.ch || []), 0, 1, 2])].filter(i => i < q.cols.length).sort((x, y) => x - y).slice(0, 4); return { cols: c.map(i => q.cols[i]), ch: c.map((i, k) => (q.ch || []).includes(i) ? k : -1).filter(k => k >= 0), rows: q.rows.map(l => ({ ...l, v: c.map(i => l.v[i]), g: j.tipo === "CROSS" ? undefined : g(l.id) })) }; };
    el.innerHTML = `<div class="duas"><div class="lado a">${html(corta(j.a, ga))}</div><div class="lado b">${html(corta(j.b, gb))}</div><svg aria-hidden="true"></svg></div>`; fios(el, j);
  }
  return { html, anima, ligacoes, junta, fios, calmo, VD };
})();
