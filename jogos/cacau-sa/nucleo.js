/* Base comum: atalhos de tela, formatação, banco de perguntas e escolha do que treinar. */
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* texto do conteúdo: **destaque**, __exceção__, [A:conta do ativo] (P passivo, L PL, R receita, D despesa), quebra de linha = parágrafo */
const rico = t => esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/__(.+?)__/g, "<em>$1</em>").replace(/\[([APLRD]):(.+?)\]/g, '<b class="g$1">$2</b>').replace(/R\$ (?=\d)/g, "R$$\u00a0");
const paras = t => String(t).split("\n").map(p => `<p>${rico(p)}</p>`).join("");
const liso = t => String(t).replace(/\*\*|__/g, "").replace(/\[[APLRD]:(.+?)\]/g, "$1");
const sorteia = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const um = l => l[Math.floor(Math.random() * l.length)], plural = (n, a, b) => n + " " + (n === 1 ? a : b);
const reais = (v, c = 2) => "R$\u00a0" + v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c });
const pct = v => v.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%";
const CALMO = matchMedia("(prefers-reduced-motion: reduce)");

const DP = {}; SETORES.forEach((d, i) => { d.i = i; DP[d.id] = d; });
/* cor de texto legível sobre a cor do setor, e versão escura dela para textos em fundo claro */
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const contra = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05), mescla = (h, alvo, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k) + parseInt(alvo.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
function tons(c) { let esc2 = c, cla = c; for (let k = 0; contra(lum(esc2), lum("#fdfefb")) < 5.9 && k < 1; k += .06) esc2 = mescla(c, "#06262d", k); for (let k = 0; contra(lum(cla), lum("#0b2f37")) < 5 && k < 1; k += .06) cla = mescla(c, "#ffffff", k); return `--c:${c};--ce:${esc2};--cl:${cla};--cs:${contra(lum(c), 1) >= 3.6 ? "#ffffff" : "#0a2229"}`; }
SETORES.forEach(d => { d.tons = tons(d.cor); });

/* ---- banco de itens; k é a chave da revisão espaçada ---- */
const Banco = (() => {
  const m = {}, poe = o => { m[o.k] = o; }, conta = {};
  SETORES.forEach(d => d.cenas.forEach((c, k) => {
    poe({ k: `i:${d.id}.${k}`, tipo: "ideia", r: d.id, cen: k, t: c.t, n: 1 });
    poe({ k: `c:${d.id}.${k}`, tipo: "mc", r: d.id, cen: k, n: 1, t: c.q[0], o: c.q.slice(1, 4), e: c.q[4], b: c.b, curta: true });
  }));
  QUESTOES.forEach(q => { const i = conta[q[0]] = (conta[q[0]] ?? -1) + 1; poe({ k: `q:${q[0]}.${i}`, tipo: Array.isArray(q[3]) ? "mc" : "ce", r: q[0], n: q[1], t: q[2], o: q[3], e: q[4], b: q[5], ...(q[6] === undefined ? {} : { cen: q[6] }) }); });
  OFICIAL.forEach((q, i) => poe({ k: "f:" + i, tipo: "mc", r: q.r, cen: q.cen, n: q.n, t: q.t, tab: q.tab, t2: q.t2, fonte: q.fonte, alt: q.alt, o: [q.alt[q.gab], ...q.alt.filter((_, j) => j !== q.gab)], e: q.e, outras: q.outras, nota: q.nota, b: q.b }));
  NUMEROS.forEach((n, i) => poe({ k: "n:" + i, tipo: "num", r: n[0], n: 1, t: n[1], c: n[2], o: n[3], g: n[4], b: n[5] }));
  RECONSTRUIR.forEach((x, i) => poe({ k: "r:" + i, tipo: "rec", r: x[0], n: 2, t: x[1], x: x[2], b: x[3] }));
  /* cada conta do plano vira uma pergunta de grupo; cada situação dos CPCs, uma pergunta de norma */
  const GC = Object.keys(GRUPOS_CONTA), PERTO = { AC: ["RLP", "PC", "IMO", "ADM"], RLP: ["AC", "INV", "PNC", "PL"], INV: ["IMO", "AC", "PL", "INT"], IMO: ["INV", "INT", "AC", "ADM"], INT: ["IMO", "INV", "ADM", "RLP"], PC: ["PNC", "AC", "PL", "ADM"], PNC: ["PC", "PL", "RLP", "FIN"], PL: ["PC", "PNC", "OUT", "RLP"], REC: ["OUT", "FIN", "DED", "PC"], DED: ["VEN", "CUS", "FIN", "ADM"], CUS: ["VEN", "ADM", "DED", "AC"], VEN: ["ADM", "DED", "CUS", "FIN"], ADM: ["VEN", "CUS", "OUT", "FIN"], OUT: ["FIN", "REC", "PL", "ADM"], FIN: ["OUT", "ADM", "DED", "VEN"], IRL: ["ADM", "FIN", "DED", "OUT"] };
  const retif = c => { const g = c[2], n = ["AC", "RLP", "INV", "IMO", "INT"].includes(g) ? "D" : ["PC", "PNC", "PL"].includes(g) ? "C" : null; return n !== null && n !== c[3]; };
  CONTAS.forEach(c => { const [r, k] = c[7].split("."), g = c[2], rt = retif(c); c.r = r; c.cen = +k; c.ret = rt; poe({ k: "a:" + c[0], tipo: "mc", r, cen: +k, n: 1, conta: c[0], t: `**${c[1]}** fica em que grupo?`, o: [g, ...PERTO[g]].map(x => GRUPOS_CONTA[x].t), e: `${rt ? "É conta **retificadora**: diminui o grupo. " : ""}${c[4]} ${c[6]}`, b: `Saldo ${c[3] === "D" ? "devedor" : "credor"}. ${c[5]}` }); });
  const nomeC = n => { const c = CPCS.find(x => x.n === n); return `CPC ${c.n}: ${c.t}`; };
  CPCS.forEach(c => { const [r, k] = c.i.split("."); c.s.forEach((s, i) => { const fora = CPCS.map(x => x.n).filter(x => x !== c.n && !c.p.includes(x)), pulo = (c.n.charCodeAt(1) * 7 + i * 11) % fora.length; poe({ k: `p:${c.n}.${i}`, tipo: "mc", r, cen: +k, n: 2, t: s, o: [c.n, ...c.p, fora[pulo], fora[(pulo + 9) % fora.length]].map(nomeC), e: `${c.f} É o CPC ${c.n}. ${c.r[0]}`, b: c.m }); }); });
  return { m, todos: () => Object.values(m), pega: k => m[k] || null, doca: id => Object.values(m).filter(x => x.r === id) };
})();
/* n itens: vencidos primeiro, depois inéditos, depois os de caixa baixa; no fim, do fácil ao difícil */
function escolhe(l, n, { mistura = false } = {}) {
  const h = Estado.hoje(), S = Estado.s, nota = it => { const b = S.box[it.k]; return (b ? (b[1] <= h ? -(5 - b[0]) * .3 : 4 + b[0]) : 1 + it.n * .4) + Math.random() * 1.4; };
  const o = l.map(it => [nota(it), it]).sort((a, b) => a[0] - b[0]).map(x => x[1]), r = [], por = {}, teto = mistura ? Math.max(1, Math.ceil(n / 8)) : 99;
  for (const it of o) { if (r.length >= n) break; if ((por[it.r] || 0) >= teto) continue; por[it.r] = (por[it.r] || 0) + 1; r.push(it); } for (const it of o) { if (r.length >= n) break; if (!r.includes(it)) r.push(it); }
  return sorteia(r).sort((a, b) => a.n - b.n);
}
const abertas = () => SETORES.filter(d => Estado.feitas(d.id).length).map(d => d.id);

const baseHTML = b => b ? `<p class="base"><span>Fórmula ou regra</span><b>${rico(b)}</b></p>` : "";

const POSTOS = [[0, "Estagiário"], [300, "Assistente contábil"], [900, "Analista contábil"], [2200, "Contador"], [4500, "Controlador"], [8000, "Auditor Fiscal"]];
const posto = (xp = Estado.s.xp) => { let i = 0; POSTOS.forEach((p, j) => { if (xp >= p[0]) i = j; }); return { nome: POSTOS[i][1], i, prox: POSTOS[i + 1] || null }; };

function avisa(t) { const a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(avisa.t); avisa.t = setTimeout(() => a.classList.remove("on"), 3400); }
const IC = {
  consulta: '<path d="M12 6.500C10 5 7 4.500 4 5v13.500c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500V20"/>', balanca: '<path d="M12 4v16M7 20h10M4 7h16M7 7l-3 7a3 3 0 006 0zM17 7l-3 7a3 3 0 006 0z"/>', esteira: '<path d="M3 15h18M5 15a2 2 0 100 4h14a2 2 0 100-4M7 10h4v5H7zM14 7h5v8h-5z"/>', raiox: '<path d="M4 20V6M8 20v-9M12 20v-6M16 20v-4M20 20v-3M3 20h18"/>', cifra: '<path d="M4 19L20 5M7 5.500a2 2 0 100 4 2 2 0 000-4zM17 14.500a2 2 0 100 4 2 2 0 000-4z"/>', busca: '<circle cx="11" cy="11" r="6"/><path d="M15.500 15.500L20 20"/>',
  mapa: '<circle cx="12" cy="12" r="8.5"/><path d="M3.500 12h17M12 3.500c3 2.500 4 5.500 4 8.500s-1 6-4 8.500c-3-2.500-4-5.500-4-8.500s1-6 4-8.500z"/>', simular: '<path d="M6 4v8M6 16v4M12 4v3M12 11v9M18 4v10M18 18v2M3.500 14h5M9.500 9h5M15.500 16h5"/>', bandeira: '<path d="M6 21V4h11l-2.500 4L17 12H6"/>', treino: '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>', lei: '<path d="M5 4h10l4 4v12H5zM9 11h6M9 15h6"/>', quadro: '<path d="M4 5h16v14H4zM4 10h16M10 10v9"/>', prog: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', volta: '<path d="M14 5l-7 7 7 7"/>', vai: '<path d="M10 5l7 7-7 7"/>', som: '<path d="M4 9.500v5h4l5 4v-13l-5 4zM16.5 9a4 4 0 010 6"/>', mais: '<path d="M12 5v14M5 12h14"/>', ok: '<path d="M5 12.500l4.5 4.500L19 7.5"/>', olho: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>', drone: '<path d="M8 11h8v3H8zM8 12L4.5 8.500M16 12l3.5-3.500M12 14v2.500M9.5 16.500h5V20h-5z"/><path d="M2 8h5M17 8h5"/>', lab: '<path d="M9 3h6M10 3v6l-5 9.500A1.7 1.7 0 006.5 21h11a1.7 1.7 0 001.5-2.500L14 9V3M7.5 15h9"/>', ajuste: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.600l2.1 2.100M16.3 16.300l2.1 2.100M5.6 18.400l2.1-2.100M16.3 7.700l2.1-2.1"/>', fogo: '<path d="M12 3c.5 4 5 5.5 5 10.500A5 5 0 0112 19a5 5 0 01-5-5.500c0-2 1-3.5 2-4.5.4 1.3 1.1 2 2 2.300C10.5 8.5 10.5 5.5 12 3z"/>'
};
const ic = (n, c = "") => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* Teclado: qualquer botão visível com data-t responde à tecla. */
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === "Enter" && e.target.closest("button,a,summary")) return;
  const k = e.key.toLowerCase(), b = $$("[data-t]").filter(x => !x.disabled && x.offsetParent !== null && !x.closest("[inert], .painel.sai") && x.dataset.t.split(" ").includes(k)).pop(); if (b) { e.preventDefault(); b.click(); }
});
