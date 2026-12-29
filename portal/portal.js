/* Portal de Estudos. O catálogo fica em jogos.js e o índice da busca em assuntos.json.
   Endereços: #contabilidade, #economia, #reforma e #bahia levam à matéria; #jogar-porto-doca-st abre o jogo Porto na doca st. */
{
const $ = s => document.querySelector(s), esc = t => String(t ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const plano = t => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const mat = id => MATERIAS.find(m => m.id === id), jogo = id => JOGOS.find(j => j.id === id), cores = m => `--c:var(--${m});--t:var(--${m}-tx)`;
const rota = (j, p, n) => j.ideia && n ? `aula-${p}-${n}` : `${j.prefixo}-${p}`;
let ASSUNTOS = [], fichas = [];

/* ---------- matérias e jogos ---------- */
const capa = j => `<a class="capa${j.recorte ? " recorte" : ""}${j.capas.length > 1 ? " quadro" : ""}" href="#jogar-${j.id}" tabindex="-1" aria-hidden="true">${j.capas.map(c => `<img src="img/${c}" alt="" loading="lazy">`).join("")}</a>`;
const cartao = j => `<article class="jogo" id="jogo-${j.id}">${capa(j)}<div class="info"><h3>${esc(j.nome)}</h3><p class="tema">${esc(j.tema)}</p><p class="texto">${esc(j.texto)}</p><p class="conta"></p>
  <div class="acoes"><a class="jogar" href="#jogar-${j.id}" aria-label="Jogar ${esc(j.nome)}">Jogar</a><a class="fora" href="${j.url}" aria-label="Abrir ${esc(j.nome)} na página do jogo">Página do jogo</a></div></div>
  <details><summary>Ir direto a um assunto</summary><ul class="paradas"></ul></details></article>`;
$("#materias").innerHTML = MATERIAS.map(m => `<a href="#${m.id}" style="${cores(m.id)}"><i></i>${esc(m.nome)}</a>`).join("");
$("#faixas").innerHTML = MATERIAS.map(m => { const l = JOGOS.filter(j => j.materia === m.id); return `<section class="faixa${l.length === 1 ? " unico" : ""}" id="${m.id}" style="${cores(m.id)}"><h2>${esc(m.nome)}</h2><p>${esc(m.fala)}</p><div class="jogos" style="--n:${l.length}">${l.map(cartao).join("")}</div></section>`; }).join("");

/* ---------- busca ---------- */
const VAZIAS = new Set("a o as os e de do da dos das em no na nos nas um uma para por com que ao aos".split(" "));
const palavras = t => plano(t).split(/[^a-z0-9%]+/).filter(Boolean);
function indexa() {
  fichas = JOGOS.map(j => ({ j, h: `jogar-${j.id}`, tit: j.nome, sub: j.tema, t: plano(j.nome + " " + j.tema), k: "", peso: 6 }));
  for (const a of ASSUNTOS) { const j = jogo(a.j); if (!j) continue;
    fichas.push({ j, h: `jogar-${j.id}-${rota(j, a.id)}`, tit: a.nome, sub: a.frase, t: plano(a.nome), k: plano(a.frase + " " + a.arts), peso: 4 });
    a.ideias.forEach(([t, k], i) => fichas.push({ j, h: `jogar-${j.id}-${rota(j, a.id, i + 1)}`, tit: t, sub: a.nome, t: plano(t), k: plano(k + " " + a.nome), peso: 0 })); }
  for (const f of fichas) f.pt = " " + palavras(f.t).join(" ") + " ", f.pk = " " + palavras(f.k).join(" ") + " ";
}
function procura(q) {
  const ps = palavras(q).filter(p => !VAZIAS.has(p)); if (!ps.length) return [];
  const frase = palavras(q).join(" "), tem = (txt, p) => txt.includes(p.length < 4 ? ` ${p} ` : " " + p);
  const r = []; for (const f of fichas) { if (!ps.every(p => tem(f.pt, p) || tem(f.pk, p))) continue;
    const n = ps.filter(p => tem(f.pt, p)).length / ps.length; r.push([f.peso + n * 40 + (f.pt === ` ${frase} ` ? 60 : f.pt.includes(" " + frase) ? 30 : f.pk.includes(" " + frase) ? 12 : 0), f]); }
  return r.sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
const MAX = 24;
function mostra() {
  const q = $("#q").value.trim(), on = q.length > 1, a = $("#achados"); $("#limpa").hidden = !q; document.body.classList.toggle("buscando", on); a.hidden = !on; $("#faixas").hidden = on; if (!on) return;
  if (!ASSUNTOS.length) { a.innerHTML = `<h2>Carregando os assuntos</h2>`; return; }
  const r = procura(q);
  a.innerHTML = r.length ? `<h2>${r.length === 1 ? "1 resultado" : r.length + " resultados"}</h2>${r.length > MAX ? `<p class="nota">Estes são os ${MAX} mais próximos. Acrescente uma palavra para afinar.</p>` : ""}<ul>${r.slice(0, MAX).map(f => `<li><a href="#${f.h}"><img src="img/${f.j.capas[0]}" alt=""><span><b>${esc(f.tit)}</b><span>${esc(f.j.nome)}${f.sub ? ", " + esc(f.sub) : ""}</span></span></a></li>`).join("")}</ul>`
    : `<h2>Nada com “${esc(q)}”</h2><p class="nota">Tente uma palavra só, como “crédito” ou “alíquota”.</p>`;
}
$("#busca").onsubmit = e => { e.preventDefault(); const l = $("#achados li a"); if (l) l.focus(); };
$("#q").oninput = mostra;
$("#limpa").onclick = () => { $("#q").value = ""; mostra(); $("#q").focus(); };
$(".ex").onclick = e => { const b = e.target.closest("button"); if (b) { $("#q").value = b.textContent; mostra(); } };

/* ---------- jogo aberto dentro do portal ---------- */
const GUARDA = "portal-de-estudos-ultimo"; let aberto = null, vez = 0;
const ultimo = v => { try { if (v) localStorage.setItem(GUARDA, JSON.stringify(v)); return JSON.parse(localStorage.getItem(GUARDA) || "null"); } catch (e) { return null; } };
function continua() { const u = ultimo(), j = u && jogo(u.j), c = $("#continua"); c.hidden = !j; if (j) { c.href = `#jogar-${j.id}`; c.innerHTML = `<img src="img/${j.capas[0]}" alt="">Continuar em ${esc(j.nome)}`; } }
function solta() { vez++; if (aberto && aberto.quadro) try { aberto.quadro.remove(); } catch (e) { /* já saiu */ } aberto = null; $(".tela").replaceChildren(); }
function fecha() { if ($("#palco").hidden) return; solta(); $("#palco").hidden = true; document.documentElement.classList.remove("aberto"); document.title = "Portal de Estudos"; continua(); }
async function abre(j, parada) {
  const link = j.url + (parada ? "#" + parada : ""), irmaos = JOGOS.filter(x => x.materia === j.materia); solta(); const eu = vez;
  ultimo({ j: j.id }); const p = $("#palco"); p.style.cssText = cores(j.materia); p.hidden = false; document.documentElement.classList.add("aberto"); document.title = j.nome;
  $(".barra").innerHTML = `<a class="volta" href="#${j.materia}">${esc(mat(j.materia).nome)}</a><div class="irmaos scroll">${irmaos.length > 1 ? irmaos.map(x => `<a href="#jogar-${x.id}"${x === j ? ' aria-current="page"' : ""}>${esc(x.nome)}</a>`).join("") : ""}</div><a class="fora" href="${esc(link)}">Página do jogo</a>`;
  const caixa = document.createElement("div"); caixa.title = j.nome;
  caixa.innerHTML = `<div class="espera"><img src="img/${j.capas[0]}" alt=""><h2>${esc(j.nome)}</h2><p>Abrindo o jogo.</p><a class="jogar" href="${esc(link)}">Abrir o jogo</a></div>`;
  $(".tela").replaceChildren(caixa); $(".volta").focus({ preventScroll: true }); aberto = { quadro: null };
  const semQuadro = () => { const t = caixa.querySelector(".espera p"); if (t) t.textContent = "Aqui o jogo não abre dentro do portal. Use o botão para abrir na página dele."; };
  try { const embed = window.claude && claude.use ? await claude.use("embed") : null; if (eu !== vez) return; if (!embed || !embed.render) return semQuadro();
    const quadro = await embed.render(caixa, { server: "Artifacts", tool: "render_artifact", input: { slug: link } }); if (eu !== vez) return quadro && quadro.remove && quadro.remove();
    aberto.quadro = quadro; const ouve = s => { if (s === "blocked" || s === "fallback") semQuadro(); }; ouve(quadro.status); quadro.onStatus && quadro.onStatus(e => ouve(e.status));
  } catch (e) { if (eu === vez) semQuadro(); }
}
function vaiPara() {
  const h = decodeURIComponent(location.hash.slice(1)), m = h.match(/^jogar-([a-z]+)(?:-([a-z]+-\w+(?:-\d+)?))?$/), j = m && jogo(m[1]);
  if (j) return abre(j, m[2]);
  const estava = !$("#palco").hidden; fecha();
  if (mat(h) && document.body.classList.contains("buscando")) { $("#q").value = ""; mostra(); }
  if (mat(h)) document.getElementById(h).scrollIntoView({ behavior: estava ? "instant" : "auto" });
}
addEventListener("hashchange", vaiPara);

/* ---------- início ---------- */
continua();
fetch("assuntos.json").then(r => r.json()).then(l => {
  ASSUNTOS = l; indexa();
  for (const j of JOGOS) { const p = l.filter(a => a.j === j.id), c = $(`#jogo-${j.id}`), n = p.reduce((s, a) => s + a.ideias.length, 0);
    c.querySelector(".conta").textContent = `${p.length} ${j.unidade}, ${n} ideias`; c.querySelector(".paradas").innerHTML = p.map(a => `<li><a href="#jogar-${j.id}-${rota(j, a.id)}">${esc(a.nome)}</a></li>`).join(""); }
  mostra();
}).catch(() => { document.querySelectorAll(".jogo details").forEach(d => { d.hidden = true; }); if (document.body.classList.contains("buscando")) $("#achados").innerHTML = "<h2>A busca não carregou</h2><p class=\"nota\">Recarregue a página para tentar de novo.</p>"; });
const hot = window.claude && claude.hot, liga = d => { if (d && d.q) { $("#q").value = d.q; mostra(); } vaiPara(); };
if (hot && hot.snapshot) hot.snapshot(() => ({ q: $("#q").value }));
hot && hot.ready ? hot.ready(liga) : liga(hot && hot.data);
}
