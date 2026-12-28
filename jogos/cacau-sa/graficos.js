/* Quadros das aulas (lançamento, balanço, razonete, conta, comparação…) e a curva de VPL. Tudo em HTML e SVG, com a cor de cada grupo de contas. */
window.Graf = (() => {
  const fmt = (v, c = 0) => (v < -1e-9 ? "−" : "") + Math.abs(v).toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c });
  const G = { A: "Ativo", P: "Passivo", L: "Patrimônio líquido", R: "Receita", D: "Despesa" };
  /* "D A Bancos 1.000" → lado, grupo, conta, valor */
  const linha = s => { const m = s.match(/^([DC]) ([APLRD]) (.+?)(?: ([\d.,]+(?:%| mil| milhões)?))?$/); return m ? { d: m[1], g: m[2], c: m[3], v: m[4] || "" } : { d: "", g: "", c: s, v: "" }; };
  const T = {
    lanc: ([t, l, nota]) => `<div class="q lancq">${t ? `<h4>${rico(t)}</h4>` : ""}<ul>${l.map(linha).map(x => `<li class="${x.d}"><i>${x.d === "D" ? "D" : "C"}</i><b class="g${x.g}">${rico(x.c)}</b><span>${esc(x.v)}</span></li>`).join("")}</ul>${nota ? `<p>${rico(nota)}</p>` : ""}</div>`,
    bal: ([a, b]) => `<div class="q balq">${[a, b].map((c, i) => `<div><small>${i ? "De onde veio" : "O que a empresa tem"}</small>${c.map(([n, v, g]) => `<p class="f${g || "A"}"><b>${rico(n)}</b><span>${rico(v)}</span></p>`).join("")}</div>`).join("")}</div>`,
    eq: l => `<div class="q eqq">${l.map(x => { const m = String(x).match(/^([APLRD]):(.+)$/); return m ? `<b class="f${m[1]}">${rico(m[2])}</b>` : /^[=+−×÷-]$/.test(x) ? `<i>${esc(x)}</i>` : `<b>${rico(x)}</b>`; }).join("")}</div>`,
    conta: ([l]) => `<div class="q"><table class="conta mini"><tbody>${l.map(([a, b, f]) => `<tr class="${f ? "forte" : ""}"><th scope="row">${rico(a)}</th><td>${rico(b)}</td></tr>`).join("")}</tbody></table></div>`,
    duo: l => `<div class="q duoq">${l.map(([t, i]) => `<div><h4>${rico(t)}</h4><ul>${i.map(x => `<li>${rico(x)}</li>`).join("")}</ul></div>`).join("")}</div>`,
    cadeia: l => `<div class="cadeia">${l.map(x => `<span>${rico(x)}</span>`).join("<i></i>")}</div>`,
    raz: ([n, g, d, c, s]) => razonete({ n, g, d, c, s }),
    linha: ([l]) => `<ol class="q linhaq">${l.map(([d, t]) => `<li><b>${rico(d)}</b><span>${rico(t)}</span></li>`).join("")}</ol>`,
    barras: ([l]) => { const mx = Math.max(...l.map(x => Math.abs(x[1]))); return `<ul class="q barq">${l.map(([n, v, g]) => `<li><span>${rico(n)}</span><i><u class="b${g || "A"}" style="width:${Math.abs(v) / mx * 100}%"></u></i><b>${fmt(v, v % 1 ? 1 : 0)}</b></li>`).join("")}</ul>`; },
    tab: ([c, l]) => `<div class="q tabq" tabindex="0" role="region" aria-label="Quadro"><table><thead><tr>${c.map(x => `<th scope="col">${rico(x)}</th>`).join("")}</tr></thead><tbody>${l.map(r => `<tr>${r.map((x, i) => i ? `<td>${rico(x)}</td>` : `<th scope="row">${rico(x)}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`
  };
  /* conta em T; g pinta o cabeçalho */
  function razonete({ n, g, d, c, s }) { const [l, v] = String(s).split(" "); return `<div class="q razq"><h4 class="f${g}">${esc(n)}</h4><div><ul><li class="cab">Débito</li>${d.map(x => `<li>${rico(x)}</li>`).join("")}</ul><ul><li class="cab">Crédito</li>${c.map(x => `<li>${rico(x)}</li>`).join("")}</ul></div><p>Saldo ${l === "D" ? "devedor" : "credor"} <b>${esc(v || "")}</b></p></div>`; }
  const spec = g => !g ? "" : (Array.isArray(g[0]) ? g : [g]).map(([t, ...a]) => T[t] ? T[t](a) : "").join("");

  /* curva do VPL em função da taxa. series = [{ nome, f, cor }], i = taxa atual em %. O ponteiro mostra o valor em cada taxa. */
  function curva(el, { series, i, max = 40, marcas = [], fmtv = v => fmt(v, 0) }) {
    const W = 400, H = 214, x0 = 46, x1 = 388, y0 = 14, y1 = 178, X = t => x0 + (x1 - x0) * t / max, N = 80, pts = series.map(s => Array.from({ length: N + 1 }, (_, k) => [k * max / N, s.f(k * max / N / 100)]));
    const todos = pts.flat().map(p => p[1]); let hi = Math.max(...todos, 1), lo = Math.min(...todos, -1); const passo = (() => { const b = (hi - lo) / 4, e = 10 ** Math.floor(Math.log10(b)); return [1, 2, 2.5, 5, 10].map(k => k * e).find(k => k >= b); })(); hi = Math.ceil(hi / passo) * passo; lo = Math.floor(lo / passo) * passo; const Y = v => y1 - (y1 - y0) * (v - lo) / (hi - lo);
    const gr = []; for (let v = lo; v <= hi + 1e-6; v += passo) gr.push(v);
    const vivos = series.map(s => ({ ...s, v: s.f(i / 100) }));
    el.innerHTML = `<figure class="graf"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="VPL conforme a taxa. Com ${pct(i)}: ${vivos.map(s => `${s.nome} ${fmtv(s.v)}`).join("; ")}">
      ${gr.map(v => `<line class="${Math.abs(v) < 1e-6 ? "zero" : "gr"}" x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}"/><text class="gx" x="${x0 - 6}" y="${Y(v) + 4}" text-anchor="end">${fmtv(v)}</text>`).join("")}
      ${Array.from({ length: 5 }, (_, k) => k * max / 4).map(t => `<text class="gx" x="${X(t)}" y="${y1 + 18}" text-anchor="middle">${fmt(t)}%</text>`).join("")}<text class="gx" x="${(x0 + x1) / 2}" y="${H - 1}" text-anchor="middle">taxa por ano</text>
      ${pts.map((p, k) => `<path class="gl" style="stroke:${series[k].cor}" d="M${p.map(([a, b]) => X(a).toFixed(1) + " " + Y(b).toFixed(1)).join("L")}"/>`).join("")}
      ${marcas.filter(m => m.t !== null && m.t >= 0 && m.t <= max).map(m => `<g><circle cx="${X(m.t)}" cy="${Y(m.v || 0)}" r="5" class="marca-t"/><text class="gn" x="${Math.min(x1 - 34, X(m.t) + 8)}" y="${Y(m.v || 0) - 9}">${esc(m.nome)}</text></g>`).join("")}
      <line class="mira" x1="${X(i)}" x2="${X(i)}" y1="${y0}" y2="${y1}"/>${vivos.map(s => `<circle cx="${X(i)}" cy="${Y(s.v)}" r="5.5" class="pt" style="fill:${s.cor}"/>`).join("")}<rect class="alvo" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/></svg>${series.length > 1 ? `<div class="leg">${series.map(s => `<span><i style="background:${s.cor}"></i>${esc(s.nome)}</span>`).join("")}</div>` : ""}<div class="dicag" hidden></div></figure>`;
    const svg = el.querySelector("svg"), dica = el.querySelector(".dicag"), mira = el.querySelector(".mira"), pt = [...el.querySelectorAll(".pt")];
    const poe = (t, vis) => { mira.setAttribute("x1", X(t)); mira.setAttribute("x2", X(t)); series.forEach((s, k) => { pt[k].setAttribute("cx", X(t)); pt[k].setAttribute("cy", Y(s.f(t / 100))); }); dica.hidden = !vis; if (vis) { dica.replaceChildren(...series.map(s => { const p = document.createElement("p"), b = document.createElement("b"); b.textContent = fmtv(s.f(t / 100)); p.append(b, " " + (series.length > 1 ? s.nome : "de VPL")); return p; }), Object.assign(document.createElement("small"), { textContent: "a " + pct(Math.round(t * 10) / 10) })); const k = X(t) / W * 100; dica.style.left = Math.max(12, Math.min(82, k)) + "%"; } };
    svg.onpointermove = e => { const r = svg.getBoundingClientRect(), t = ((e.clientX - r.left) / r.width * W - x0) / (x1 - x0) * max; if (t < 0 || t > max) return poe(i, false); poe(Math.round(t * 2) / 2, true); }; svg.onpointerleave = () => poe(i, false);
  }
  return { spec, fmt, linha, razonete, curva, NOMEG: G };
})();
