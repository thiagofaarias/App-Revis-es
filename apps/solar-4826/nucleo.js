/* Base comum: atalhos de tela, formatação, banco de perguntas e escolha do que treinar. */
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* texto do conteúdo: **destaque**, __exceção__, quebra de linha = parágrafo */
const rico = t => esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/__(.+?)__/g, "<em>$1</em>");
const paras = t => String(t).split("\n").map(p => `<p>${rico(p)}</p>`).join("");
const liso = t => String(t).replace(/\*\*|__/g, "");
const sorteia = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const um = l => l[Math.floor(Math.random() * l.length)], plural = (n, a, b) => n + " " + (n === 1 ? a : b);
const reais = (v, c = 2) => "R$\u00a0" + v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c });
const pct = v => v.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%";
const CALMO = matchMedia("(prefers-reduced-motion: reduce)");

const DP = {}; SALAS.forEach((d, i) => { d.i = i; DP[d.id] = d; });
/* cor de texto legível sobre a cor da sala, e versão escura dela para textos em fundo claro */
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const contra = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05), mescla = (h, alvo, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k) + parseInt(alvo.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
function tons(c) { let esc2 = c, cla = c; for (let k = 0; contra(lum(esc2), lum("#fdfefb")) < 5 && k < 1; k += .06) esc2 = mescla(c, "#06262d", k); for (let k = 0; contra(lum(cla), lum("#0b2f37")) < 5 && k < 1; k += .06) cla = mescla(c, "#ffffff", k); return `--c:${c};--ce:${esc2};--cl:${cla};--cs:${contra(lum(c), 1) >= 3.6 ? "#ffffff" : "#0a2229"}`; }
SALAS.forEach(d => { d.tons = tons(d.cor); });

/* ---- da base legal ao texto: "Lei 4.826/89, art. 9º, II; RITD, arts. 2º, III, e 12, V" vira a lista de caminhos dentro dos três textos ----
   Os artigos da Lei 4.826 têm código simples; os do regulamento começam com R e os da LC 227 com C. */
const LEIS = {}; (window.LEI || []).forEach(a => { LEIS[a[0]] = a; });
const TEXTOS = [[/^Lei 4\.826\/89,\s*/, ""], [/^RITD,\s*/, "R"], [/^LC 227\/26,\s*/, "C"]];
function caminhos(b) {
  const r = []; String(b).split(";").forEach(p => {
    p = p.trim(); let pre = ""; for (const [re, k] of TEXTOS) if (re.test(p)) { pre = k; p = p.replace(re, ""); break; } if (!/^arts?\./.test(p)) return;
    const varios = p.startsWith("arts.") || pre === "C"; let atual = null, par = false;
    p.replace(/^arts?\.\s*/, "").replace(/(\d+)º? a (\d+)º?/g, (_, x, y) => Array.from({ length: Math.min(6, y - x + 1) }, (_, q) => +x + q).join(", ")).replace(/ e (\d)/g, ", $1").replace(/ (e|a) /g, ", ").split(",").map(t => t.trim()).filter(Boolean).forEach((t, i) => {
      const m = t.match(/^(\d{1,3})(?:º)?(-[A-Z])?$/); if (m && (!i || varios && !(par && +m[1] < 10 && LEIS[atual[0]] && LEIS[atual[0]][3].some(d => d[1] === `§ ${m[1]}º${m[2] || ""}`)))) { const c = pre + m[1] + (m[2] || ""); par = false; if (LEIS[c]) r.push(atual = [c]); else atual = [c]; return; }
      par = /^§§/.test(t) || par && !!m; if (atual) atual.push(m ? "§ " + t : t.replace(/^§+\s*/, "§ ")); }); });
  return r;
}
const DE_QUAL = { R: " do RITD", C: " da LC 227" }, nomeArt = c => { const p = /^[RC]/.test(c) ? c[0] : "", [n, l] = c.slice(p.length).split("-"); return "art. " + n + (+n < 10 ? "º" : "") + (l ? "-" + l : "") + (DE_QUAL[p] || ""); }, artsDe = b => [...new Set(caminhos(b).map(c => c[0]))];
const norma = x => (x || "").toLowerCase().replace(/[“”"()\s.]/g, "").replace(/ª|º/g, "").replace(/^par[aá]grafoúnico$/, "pú");
/* a sala que melhor cobre um dispositivo: a que tem a ideia com o caminho mais parecido */
const salaDe = (() => {
  let m = null; return b => {
    if (!m) { m = []; SALAS.forEach(d => d.cenas.forEach(c => caminhos(c.b).forEach(q => m.push([d.id, q])))); } let p = null, melhor = 0; const v = {};
    caminhos(b).slice(0, 1).forEach(a => m.forEach(([id, q]) => { if (q[0] !== a[0]) return; let s = 1; for (let i = 1; i < a.length && norma(a[i]) === norma(q[i]); i++) s += 2; v[id] = (v[id] || 0) + .1; if (s + v[id] > melhor) { melhor = s + v[id]; p = id; } })); return p;
  };
})();

/* ---- banco de itens; k é a chave da revisão espaçada ---- */
const Banco = (() => {
  const m = {}, poe = o => { m[o.k] = o; }, conta = {};
  SALAS.forEach(d => d.cenas.forEach((c, k) => {
    poe({ k: `i:${d.id}.${k}`, tipo: "ideia", r: d.id, cen: k, t: c.t, n: 1 });
    poe({ k: `c:${d.id}.${k}`, tipo: "mc", r: d.id, cen: k, n: 1, t: c.q[0], o: c.q.slice(1, 4), e: c.q[4], b: c.b, curta: true });
  }));
  QUESTOES.forEach(q => { const i = conta[q[0]] = (conta[q[0]] ?? -1) + 1; poe({ k: `q:${q[0]}.${i}`, tipo: Array.isArray(q[3]) ? "mc" : "ce", r: q[0], n: q[1], t: q[2], o: q[3], e: q[4], b: q[5] }); });
  const casa = b => { const p = caminhos(b)[0] || [""], c = p[0]; if (c === "9") return p[1] === "parágrafo único" ? "suc" : "aliq"; const s = salaDe(b); if (s) return s; const v = parseInt(c.replace(/\D/g, "")) || 0; return c[0] === "C" ? "lc" : c[0] === "R" ? (v < 3 ? "hip" : v < 4 ? "nao" : v < 8 ? "isen" : v < 11 ? "pess" : v < 12 ? "loc" : v < 21 ? "base" : "pag") : !v ? "aliq" : v < 3 ? "fg" : v < 4 ? "nao" : v < 5 ? "isen" : v < 8 ? "pess" : v < 9 ? "loc" : v < 10 ? "aliq" : v < 13 ? "base" : "mul"; };
  NUMEROS.forEach((n, i) => poe({ k: "n:" + i, tipo: "num", r: casa(n[4]), n: 1, t: n[0], c: n[1], o: n[2], g: n[3], b: n[4] }));
  RECONSTRUIR.forEach((x, i) => poe({ k: "r:" + i, tipo: "rec", r: casa(x[2]), n: 2, t: x[0], x: x[1], b: x[2] }));
  return { m, todos: () => Object.values(m), pega: k => m[k] || null, sala: id => Object.values(m).filter(x => x.r === id) };
})();
/* n itens: vencidos primeiro, depois inéditos, depois os de caixa baixa; no fim, do fácil ao difícil */
function escolhe(l, n, { mistura = false } = {}) {
  const h = Estado.hoje(), S = Estado.s, nota = it => { const b = S.box[it.k]; return (b ? (b[1] <= h ? -(5 - b[0]) * .3 : 4 + b[0]) : 1 + it.n * .4) + Math.random() * 1.4; };
  const o = l.map(it => [nota(it), it]).sort((a, b) => a[0] - b[0]).map(x => x[1]), r = [], por = {}, teto = mistura ? Math.max(1, Math.ceil(n / 8)) : 99;
  for (const it of o) { if (r.length >= n) break; if ((por[it.r] || 0) >= teto) continue; por[it.r] = (por[it.r] || 0) + 1; r.push(it); } for (const it of o) { if (r.length >= n) break; if (!r.includes(it)) r.push(it); }
  return sorteia(r).sort((a, b) => a.n - b.n);
}
const abertas = () => SALAS.filter(d => Estado.feitas(d.id).length).map(d => d.id);

/* pega o dispositivo citado com o que o cerca: pais, irmãos citados e até seis filhos */
function trecho(cam) {
  const [c, ...ps] = cam, a = LEIS[c], t = nomeArt(c), fica = [[0, t[0].toUpperCase() + t.slice(1), a[1]]]; let dentro = a[3], antes = a[3], filhos = [];
  for (const p of ps) {
    const q = norma(p); let l = null, i = -1; for (const z of p[0] === "§" ? [a[3]] : [dentro, antes, a[3]]) { i = z.findIndex(d => norma(d[1]) === q); if (i >= 0) { l = z; break; } } if (!l) continue;
    const n = l[i][0]; let f = i + 1; while (f < l.length && l[f][0] > n) f++; fica.push(l[i]); antes = l; dentro = filhos = l.slice(i + 1, f);
  }
  if (fica.length > 1) fica.push(...filhos.slice(0, 6)); return fica;
}
function baseHTML(b) {
  const l = caminhos(b).slice(0, 3); return `<div class="base"><span>${esc(b)}</span>${l.length ? `<details class="nalei"><summary>Ver na lei</summary><div class="letra">${l.map(c => trecho(c).map(([n, r, t]) => `<p class="n${n}"><b>${esc(r)}</b> ${esc(t)}</p>`).join("")).join("<hr>")}</div></details>` : ""}</div>`;
}

const POSTOS = [[0, "Visita"], [300, "Copeiro"], [900, "Mordomo"], [2200, "Escrivão"], [4500, "Inventariante"], [8000, "Dono do solar"]];
const posto = (xp = Estado.s.xp) => { let i = 0; POSTOS.forEach((p, j) => { if (xp >= p[0]) i = j; }); return { nome: POSTOS[i][1], i, prox: POSTOS[i + 1] || null }; };

function avisa(t) { const a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(avisa.t); avisa.t = setTimeout(() => a.classList.remove("on"), 3400); }
const IC = {
  solar: '<path d="M3 11.500L12 4l9 7.500M5.5 10v10h13V10M10 20v-5.500h4V20"/>', treino: '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>', lei: '<path d="M5 4h10l4 4v12H5zM9 11h6M9 15h6"/>', quadro: '<path d="M4 5h16v14H4zM4 10h16M10 10v9"/>', prog: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', volta: '<path d="M14 5l-7 7 7 7"/>', vai: '<path d="M10 5l7 7-7 7"/>', som: '<path d="M4 9.500v5h4l5 4v-13l-5 4zM16.5 9a4 4 0 010 6"/>', mais: '<path d="M12 5v14M5 12h14"/>', ok: '<path d="M5 12.500l4.5 4.500L19 7.5"/>', olho: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>', drone: '<path d="M8 11h8v3H8zM8 12L4.5 8.500M16 12l3.5-3.500M12 14v2.500M9.5 16.500h5V20h-5z"/><path d="M2 8h5M17 8h5"/>', lab: '<path d="M9 3h6M10 3v6l-5 9.500A1.7 1.7 0 006.5 21h11a1.7 1.7 0 001.5-2.500L14 9V3M7.5 15h9"/>', ajuste: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.600l2.1 2.100M16.3 16.300l2.1 2.100M5.6 18.400l2.1-2.100M16.3 7.700l2.1-2.1"/>', fogo: '<path d="M12 3c.5 4 5 5.5 5 10.500A5 5 0 0112 19a5 5 0 01-5-5.500c0-2 1-3.5 2-4.5.4 1.3 1.1 2 2 2.300C10.5 8.5 10.5 5.5 12 3z"/>'
};
const ic = (n, c = "") => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* Teclado: qualquer botão visível com data-t responde à tecla. */
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === "Enter" && e.target.closest("button,a,summary")) return;
  const k = e.key.toLowerCase(), b = $$("[data-t]").filter(x => !x.disabled && x.offsetParent !== null && !x.closest("[inert]") && x.dataset.t.split(" ").includes(k)).pop(); if (b) { e.preventDefault(); b.click(); }
});
