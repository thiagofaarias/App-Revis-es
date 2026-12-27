/* Base comum: atalhos de DOM, imagens, banco de itens e escolha do que treinar. */
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const IMG = n => (window.ASSETS && window.ASSETS[n]) || "assets/" + n + ".webp";
const sorteia = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const CALMO = matchMedia("(prefers-reduced-motion: reduce)");
const plural = (n, um, muitos) => n + " " + (n === 1 ? um : muitos);

D.por = {}; D.regimes.forEach(r => D.por[r.id] = r); D.por.centro = D.centro; D.por.fora = D.fora;
D.nome = id => D.por[id] ? D.por[id].nome : "";
D.curto = id => D.por[id] ? D.por[id].curto || D.por[id].nome : "";
/* Ordem de exploração pensada para o contraste: parecidos um atrás do outro. */
D.ordem = ["hotel", "bar", "agencia", "imov", "saude", "prog", "fin", "comb", "transp", "coop", "saf", "dipl", "centro"];
/* Com quem cada regime costuma ser confundido. */
D.vizinhos = {
  hotel: ["imov", "agencia", "bar"], bar: ["hotel", "fora", "agencia"], agencia: ["hotel", "transp", "fin"], imov: ["hotel", "fin", "fora"],
  saude: ["fora", "fin", "prog"], prog: ["saf", "fin", "hotel"], fin: ["saude", "imov", "fora"], comb: ["transp", "fora", "coop"],
  transp: ["fora", "agencia", "comb"], coop: ["fora", "dipl", "fin"], saf: ["prog", "hotel", "coop"], dipl: ["coop", "fora", "hotel"], centro: ["fin", "saude", "prog"], fora: ["transp", "saude", "bar", "coop"]
};

/* ---- banco único de itens; a chave k é o que vai para a revisão espaçada ---- */
const Banco = (() => {
  const m = {};
  const põe = o => { m[o.k] = o; };
  const dimDe = t => /credit|crédito/i.test(t) ? "cred" : /base|redutor|gorjeta|comissão|deduz|desconta|valor cheio|quantidade/i.test(t) ? "base" : /redução|alíquota|zero|%|cheia|4 \+ 1/i.test(t) ? "aliq" : "pega";
  D.questoes.forEach(q => põe({ ...q, k: "q:" + q.id, tipo: q.o ? "mc" : "ce" }));
  D.triagem.forEach(q => põe({ ...q, k: "k:" + q.id, tipo: "tri", d: "pega", n: 1 }));
  D.creditos.forEach(q => põe({ ...q, k: "x:" + q.id, tipo: "cred", d: "cred", n: 1 }));
  const deDuelo = (du, i, pre) => {
    const [t, a, e] = du.q[i], ra = du.a[1], rb = du.b[1];
    return { k: pre + du.id + "." + i, tipo: "duelo", du, t, a, e, d: dimDe(t), n: 1, r: a === "b" ? rb : ra, rs: a === "x" ? [...new Set([ra, rb])] : [a === "b" ? rb : ra] };
  };
  D.duelos.forEach(du => du.q.forEach((_, i) => põe(deDuelo(du, i, "d:"))));

  /* camada funda, letra da lei, sim ou não, casos e linha do tempo; "so" = aparece no modo próprio e na revisão, não nas provas */
  D.fundoItens.forEach(q => põe({ ...q, k: "f:" + q.id }));
  D.lacunas.forEach(q => põe({ ...q, k: "l:" + q.id, tipo: "lac" }));
  D.portas.forEach(q => põe({ ...q, k: "p:" + q.id, tipo: "porta", n: 1 }));
  D.casos.forEach(c => c.p.forEach((p, i) => põe({ k: "h:" + p.id, tipo: "mc", so: true, r: c.r, d: p.d, n: 2, q: c.cena + " " + p.q, o: p.o, a: p.a, e: p.e, art: "Caso: " + c.t })));
  const fmtT = (s, v) => s.un ? String(v).replace(".", ",") + s.un : (Number.isInteger(v) ? v : v.toLocaleString("pt-BR", { minimumFractionDigits: s.id === "banco" ? 2 : 1 })) + "%";
  D.tempo.fmt = fmtT;
  D.tempo.series.forEach(s => D.tempo.anos.forEach((ano, i) => {
    const certo = fmtT(s, s.v[i]), o = [certo, ...sorteia([...new Set(s.v.map(v => fmtT(s, v)))].filter(x => x !== certo)).slice(0, 3)]; if (o.length < 4) { for (const x of [s.v[i] + .5, s.v[i] + 1, s.v[i] + 2]) if (o.length < 4 && !o.includes(fmtT(s, x))) o.push(fmtT(s, x)); }
    põe({ k: `t:${s.id}.${ano}`, tipo: "mc", so: true, r: s.r, d: "aliq", n: 2, q: `${s.titulo}. Qual é o valor em ${ano}?`, o, a: 0, e: s.diz, art: s.art[0].toUpperCase() + s.art.slice(1) });
  }));

  /* duelo montado na hora, a partir das fichas, para qualquer par */
  const quarenta = ["hotel", "bar", "agencia"], cache = {};
  function duelo(a, b) {
    const pronto = D.duelos.find(d => (d.a[1] === a && d.b[1] === b) || (d.a[1] === b && d.b[1] === a));
    if (pronto) return pronto;
    const id = [a, b].sort().join("+"); if (cache[id]) return cache[id];
    const [p, q] = id.split("+").map(x => D.por[x]), l = [];
    if (quarenta.includes(p.id) && quarenta.includes(q.id)) l.push(["Redução de 40% na alíquota", "x", "Clube dos 40."]);
    else { l.push([p.dna.aliq[0], "a", p.dna.aliq[1] + " (" + p.dna.aliq[2] + ")."]); l.push([q.dna.aliq[0], "b", q.dna.aliq[1] + " (" + q.dna.aliq[2] + ")."]); }
    l.push([p.dna.base[0], "a", p.dna.base[1] + " (" + p.dna.base[2] + ")."], [q.dna.base[0], "b", q.dna.base[1] + " (" + q.dna.base[2] + ")."]);
    if (p.dna.cred[0] === q.dna.cred[0]) l.push([D.sinal[p.dna.cred[0]].c, "x", p.nome + ": " + p.dna.cred[2] + ". " + q.nome + ": " + q.dna.cred[2] + "."]);
    else { l.push(["Crédito: " + D.sinal[p.dna.cred[0]].c.toLowerCase(), "a", p.dna.cred[1] + " (" + p.dna.cred[2] + ")."]); l.push(["Crédito: " + D.sinal[q.dna.cred[0]].c.toLowerCase(), "b", q.dna.cred[1] + " (" + q.dna.cred[2] + ")."]); }
    l.push([p.dna.pega[0], "a", p.dna.pega[1] + "."], [q.dna.pega[0], "b", q.dna.pega[1] + "."]);
    return cache[id] = { id, a: [p.nome, p.id], b: [q.nome, q.id], gancho: p.mnem + " " + q.mnem, q: l };
  }
  function pega(k) {
    if (m[k]) return m[k];
    if (k.startsWith("z:")) { const [id, i] = k.slice(2).split("."), [a, b] = id.split("+"); if (D.por[a] && D.por[b] && D.por[a].dna && D.por[b].dna) { const du = duelo(a, b); if (du.q[i]) return deDuelo(du, +i, "z:"); } }
    return null;
  }
  const doDuelo = du => du.q.map((_, i) => deDuelo(du, i, /^d\d+$/.test(du.id) ? "d:" : "z:"));
  return { todos: () => Object.values(m).filter(x => !x.so), grupo: pre => Object.values(m).filter(x => x.k.startsWith(pre)), pega, duelo, doDuelo };
})();

/* Escolhe n itens: vencidos primeiro, depois novos, depois os mais fracos; ordena do fácil ao difícil. */
function escolhe(lista, n, { mistura = false } = {}) {
  const h = Estado.hoje(), S = Estado.s;
  const nota = it => { const b = S.box[it.k]; return (b ? (b[1] <= h ? 0 - (5 - b[0]) * .3 : 4 + b[0]) : 1 + it.n * .5) + Math.random() * 1.4 + (it.r === "fora" ? 0 : Estado.dim(it.r, it.d)); };
  const l = lista.map(it => [nota(it), it]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const r = [], por = {}, teto = mistura ? Math.max(2, Math.ceil(n / 5)) : 99;
  for (const it of l) { if (r.length >= n) break; if ((por[it.r] || 0) >= teto) continue; por[it.r] = (por[it.r] || 0) + 1; r.push(it); }
  for (const it of l) { if (r.length >= n) break; if (!r.includes(it)) r.push(it); }
  return sorteia(r).sort((a, b) => a.n - b.n);
}

/* Imagem de uma ilha: maquete branca por baixo, pintura por cima até onde o domínio alcança. */
function ilhaImg(id, raio) {
  const d = Estado.dominio(id), v = raio ?? (Estado.explorada(id) ? 30 + d * 75 : (Estado.s.vis[id] || []).length ? 16 : 0);
  return `<span class="isl" style="--r:${Math.round(v)}%"><img class="maq" src="${IMG("i-" + id + "-m")}" alt="" draggable="false">${v ? `<img class="cor${v >= 98 ? " toda" : ""}" src="${IMG("i-" + id)}" alt="" draggable="false">` : ""}</span>`;
}
const ilhaCor = id => id === "fora" ? `<span class="isl foraimg"><img src="${IMG("ic-barco")}" alt="" draggable="false"></span>` : `<span class="isl"><img src="${IMG("i-" + id)}" alt="" draggable="false"></span>`;
const capi = (p, c = "") => `<img class="capi ${c}" data-capi="${p}" src="${IMG("capi-" + p)}" alt="" draggable="false">`;
const sinal = s => `<i class="sinal s-${s}" role="img" aria-label="${D.sinal[s].c}">${{ no: "✕", yes: "✓", cond: "½", ree: "R$" }[s]}</i>`;

const PATENTES = [[0, "Aprendiz"], [250, "Fiscal de cais"], [800, "Auditor"], [2000, "Auditor sênior"], [4500, "Auditor-chefe"], [9000, "Secretário da Fazenda"]];
const patente = (xp = Estado.s.xp) => { let i = 0; PATENTES.forEach((p, j) => { if (xp >= p[0]) i = j; }); return { nome: PATENTES[i][1], i, prox: PATENTES[i + 1] || null }; };

function avisa(t) { const a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(avisa.t); avisa.t = setTimeout(() => a.classList.remove("on"), 3200); }

/* ---- camada do jogo (tela cheia por cima do mapa) ---- */
const Jogo = {
  aoSair: null,
  abre(html, classe = "") { $("#aviso").classList.remove("on"); const j = $("#jogo"); j.hidden = false; j.className = classe; j.innerHTML = html; j.scrollTop = 0; document.body.classList.add("jogando"); return j; },
  fecha() { const j = $("#jogo"); if (j.hidden) return; Som.cala(); clearInterval(Jogo.rel); j.hidden = true; j.innerHTML = ""; window.Vivo && Vivo.sai(); document.body.classList.remove("jogando"); const f = Jogo.aoSair; Jogo.aoSair = null; if (f) f(); window.rota(); }
};
const topoJogo = (titulo, extra = "") => `<div class="jtopo"><button class="x" data-sair data-t="escape" aria-label="Sair do treino">✕</button><b>${esc(titulo)}</b>${extra}</div>`;
document.addEventListener("click", e => { if (e.target.closest("[data-sair]")) Jogo.fecha(); });

/* Teclado: qualquer botão visível com data-t responde à tecla. */
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.key === "Enter" && e.target.closest("button,a")) return;
  const j = $("#jogo"), raiz = j.hidden ? $("#tela") : j, k = e.key.toLowerCase();
  const b = $$("[data-t]", raiz).filter(x => !x.disabled && x.offsetParent !== null && x.dataset.t.split(" ").includes(k)).pop();
  if (b) { e.preventDefault(); b.click(); }
});
