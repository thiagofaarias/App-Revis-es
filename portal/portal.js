/* Portal de Estudos. O catálogo e as cores ficam em jogos.js, a cena 3D em cena.js e o índice da busca em assuntos.json.
   Endereços: #contabilidade, #economia, #reforma e #bahia levam à matéria; #ver-porto para no portal do Porto; #jogar-porto-doca-st abre o jogo Porto na doca st; #revisoes abre as revisões (revisoes.js), e #revisoes-cronograma, -simulado, -erros, -fixacao e -questoes, cada aba. */
{
const $ = s => document.querySelector(s), esc = t => String(t ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const plano = t => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const mat = id => MATERIAS.find(m => m.id === id), jogo = id => JOGOS.find(j => j.id === id), tom = m => `--tom:${PALETA[m].tom}`;
const rota = (j, p, n) => j.ideia && n ? `aula-${p}-${n}` : `${j.prefixo}-${p}`, conta = j => { const p = ASSUNTOS.filter(a => a.j === j.id); return p.length ? `${p.length} ${j.unidade}, ${p.reduce((s, a) => s + a.ideias.length, 0)} ideias` : ""; };
const SETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>';
let ASSUNTOS = [], fichas = [], vez = 0, vivo = false, falhou = false;

/* ---------- último jogo aberto neste aparelho ---------- */
const GUARDA = "portal-de-estudos-ultimo";
const ultimo = v => { try { if (v) localStorage.setItem(GUARDA, JSON.stringify(v)); return JSON.parse(localStorage.getItem(GUARDA) || "null"); } catch (e) { return null; } };

/* ---------- o portal da vez ---------- */
let atual = Math.max(0, JOGOS.findIndex(j => j.id === (ultimo() || {}).j));
$("#materias").innerHTML = `<a class="rev" href="#revisoes">Revisões</a>` + MATERIAS.map(m => `<a href="#${m.id}">${esc(m.nome)}</a>`).join("");
/* deixa a matéria da vez à vista, ao lado da aba Revisões, que fica presa no começo */
function centra() { const n = $("#materias"), a = n.querySelector("[aria-current]"), r = $("#materias .rev").offsetWidth + 6; if (a) n.scrollTo({ left: a.offsetLeft - n.offsetLeft - r - Math.max(0, n.clientWidth - r - a.offsetWidth) / 2, behavior: "smooth" }); }
function mostraJogo(i) {
  atual = i; const j = JOGOS[i], p = PALETA[j.materia], u = ultimo(), b = document.body.style;
  b.setProperty("--tom", p.tom); b.setProperty("--alto", p.alto); b.setProperty("--meio", p.meio); b.setProperty("--baixo", p.baixo); b.setProperty("--agua", p.fundo); if (!vivo) $(".plano img").src = `img/p-${j.id}.webp`;
  document.querySelectorAll("#materias a:not(.rev)").forEach((a, k) => { const eu = MATERIAS[k].id === j.materia; if (eu === a.hasAttribute("aria-current")) return; a.toggleAttribute("aria-current", eu); if (eu) centra(); });
  $("#ficha").innerHTML = `<p class="tema">${esc(j.tema)}</p><h2>${esc(j.nome)}</h2><p class="texto">${esc(j.texto)}</p><p class="conta">${conta(j)}</p><a class="rever" href="#revisoes" hidden></a><div class="acoes"><a class="entrar" href="#jogar-${j.id}">${u && u.j === j.id ? "Continuar" : "Entrar"}${SETA}</a><button type="button" class="vago" data-j="${j.id}"${falhou ? " hidden" : ""}>Assuntos</button><a class="fora" href="${esc(j.url)}">Página do jogo</a></div>`;
  const l = JOGOS.filter(x => x.materia === j.materia); $("#irmaos").innerHTML = l.length > 1 ? l.map(x => `<button type="button" data-i="${JOGOS.indexOf(x)}"${x === j ? ' aria-current="true"' : ""}><img src="img/o-${x.id}.webp" alt="" width="72" height="72"><span>${esc(x.nome)}</span></button>`).join("") : "";
  $("#antes").disabled = i === 0; $("#depois").disabled = i === JOGOS.length - 1; contaRevisoes();
}
/* quantas perguntas de cada jogo estão na hora de rever */
function contaRevisoes() {
  const n = Revisoes.quantas(JOGOS[atual].id), a = $("#ficha .rever"); if (a) { a.hidden = !n; a.textContent = n === 1 ? "1 pergunta para rever" : `${n} perguntas para rever`; }
  document.querySelectorAll("#irmaos button").forEach(b => { const q = Revisoes.quantas(JOGOS[+b.dataset.i].id); let s = b.querySelector("i"); if (!q) return s && s.remove(); if (!s) { s = document.createElement("i"); b.append(s); } s.textContent = q > 99 ? "99+" : q; s.title = `${q} para rever`; });
}
function vaiPortal(i, ja) { i = Math.max(0, Math.min(JOGOS.length - 1, i)); if (vivo) Cena.vai(i, ja); if (!vivo || ja) mostraJogo(i); }
const alvo = () => vivo ? Cena.indice() : atual, daMateria = m => JOGOS.findIndex(j => j.materia === m);
$("#materias").onclick = e => { const a = e.target.closest("a:not(.rev)"); if (a) { e.preventDefault(); vaiPortal(daMateria(a.hash.slice(1))); } };
$("#irmaos").onclick = e => { const b = e.target.closest("button"); if (b) vaiPortal(+b.dataset.i); };
$("#antes").onclick = () => vaiPortal(alvo() - 1); $("#depois").onclick = () => vaiPortal(alvo() + 1);
$("#ficha").onclick = e => { const b = e.target.closest("[data-j]"); if (b) abreIndice(b.dataset.j); };
addEventListener("keydown", e => {
  if (!$("#palco").hidden || Revisoes.aberta) return; if (!$("#indice").hidden) { if (e.key === "Escape") fechaIndice(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === "ArrowLeft") vaiPortal(alvo() - 1); else if (e.key === "ArrowRight") vaiPortal(alvo() + 1); else if (e.key === "Enter" && e.target === document.body) location.hash = "jogar-" + JOGOS[atual].id; else if (e.key === "/") { e.preventDefault(); abreIndice(); }
});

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
const MAX = 24; let soDe = null, dono = null;
const linha = f => `<li style="${tom(f.j.materia)}"><a href="#${f.h}"><img src="img/o-${f.j.id}.webp" alt=""><span><b>${esc(f.tit)}</b><small>${esc(f.j.nome)}${f.sub ? ", " + esc(f.sub) : ""}</small></span></a></li>`;
const paradas = j => `<ul class="paradas">${ASSUNTOS.filter(a => a.j === j.id).map(a => `<li><a href="#jogar-${j.id}-${rota(j, a.id)}">${esc(a.nome)}</a></li>`).join("")}</ul>`;
function mostra() {
  const q = $("#q").value.trim(), a = $("#achados"); $("#limpa").hidden = !q; if ($("#indice").hidden) return;
  if (!ASSUNTOS.length) { a.innerHTML = falhou ? `<h2>A busca não carregou</h2><p class="nota">Recarregue a página para tentar de novo.</p>` : `<h2>Carregando os assuntos</h2>`; return; }
  if (q.length > 1) { const r = procura(q); a.innerHTML = r.length ? `<h2>${r.length === 1 ? "1 resultado" : r.length + " resultados"}</h2>${r.length > MAX ? `<p class="nota">Estes são os ${MAX} mais próximos. Acrescente uma palavra para afinar.</p>` : ""}<ul>${r.slice(0, MAX).map(linha).join("")}</ul>` : `<h2>Nada com “${esc(q)}”</h2><p class="nota">Tente uma palavra só, como “crédito” ou “alíquota”.</p>`; return; }
  if (soDe) { const j = jogo(soDe); a.innerHTML = `<h2 style="${tom(j.materia)};color:var(--tom)">${esc(j.nome)}</h2><p class="nota">${conta(j)}. Escolha um assunto e o jogo abre nele.</p><ul>${ASSUNTOS.filter(x => x.j === j.id).map(x => linha({ j, h: `jogar-${j.id}-${rota(j, x.id)}`, tit: x.nome, sub: x.frase })).join("").replaceAll(`<small>${esc(j.nome)}, `, "<small>")}</ul>`; return; }
  a.innerHTML = MATERIAS.map(m => `<section class="mat" style="${tom(m.id)}"><h2>${esc(m.nome)}</h2><p>${esc(m.fala)}</p><div class="grupos">${JOGOS.filter(j => j.materia === m.id).map(j => `<article class="jogo"><a class="cab" href="#jogar-${j.id}"><img src="img/o-${j.id}.webp" alt="" loading="lazy"><div><h3>${esc(j.nome)}</h3><span>${esc(j.tema)}</span></div></a>${paradas(j)}</article>`).join("")}</div></section>`).join("");
}
function abreIndice(j = null) { soDe = j; dono = document.activeElement; $("#q").value = ""; $("#indice").hidden = false; $("#indice").scrollTop = 0; $("#frente").inert = true; mostra(); if (vivo) Cena.pausa(true); if (j) $("#fechar").focus(); else $("#q").focus(); }
function fechaIndice() { if ($("#indice").hidden) return; $("#indice").hidden = true; $("#frente").inert = false; if (vivo && $("#palco").hidden) Cena.pausa(false); dono && dono.isConnected && dono.focus({ preventScroll: true }); }
$("#procurar").onclick = () => abreIndice(); $("#fechar").onclick = fechaIndice;
$("#busca").onsubmit = e => { e.preventDefault(); const l = $("#achados li a"); if (l) l.focus(); };
$("#q").oninput = mostra;
$("#limpa").onclick = () => { $("#q").value = ""; mostra(); $("#q").focus(); };
$(".ex").onclick = e => { const b = e.target.closest("button"); if (b) { $("#q").value = b.textContent; mostra(); } };

/* ---------- jogo aberto dentro do portal ---------- */
let aberto = null;
function solta() { vez++; if (aberto && aberto.quadro) try { aberto.quadro.remove(); } catch (e) { /* já saiu */ } aberto = null; $(".tela").replaceChildren(); }
function fecha(i = atual) { document.body.classList.remove("voando"); if ($("#palco").hidden) return false; solta(); $("#palco").hidden = true; $("#frente").inert = false; document.title = "Portal de Estudos"; mostraJogo(i); if (vivo) Cena.sai(i); return true; }
async function abre(j, parada) {
  const link = j.url + (parada ? "#" + parada : ""), irmaos = JOGOS.filter(x => x.materia === j.materia), i = JOGOS.indexOf(j), trocando = !$("#palco").hidden; solta(); const eu = vez; aberto = { quadro: null }; fechaIndice(); Revisoes.fecha(); mostraJogo(i);
  if (vivo && !trocando) { document.body.classList.add("voando"); $("#frente").inert = true; await new Promise(ok => { Cena.entra(i, ok, () => { if (eu === vez) Cena.guarda(); }); setTimeout(ok, 2600); }); if (eu !== vez) return; }
  ultimo({ j: j.id }); const p = $("#palco"); p.hidden = false; document.title = j.nome;
  $(".barra").innerHTML = `<a class="volta" href="#ver-${j.id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg>Portais</a><div class="lista scroll">${irmaos.length > 1 ? irmaos.map(x => `<a href="#jogar-${x.id}"${x === j ? ' aria-current="page"' : ""}>${esc(x.nome)}</a>`).join("") : ""}</div><a class="fora" href="${esc(link)}">Página do jogo</a>`;
  const caixa = document.createElement("div"); caixa.title = j.nome;
  caixa.innerHTML = `<div class="espera"><img src="img/p-${j.id}.webp" alt=""><h2>${esc(j.nome)}</h2><p>Abrindo o jogo.</p><a class="entrar" href="${esc(link)}">Abrir na página do jogo</a></div>`;
  $(".tela").replaceChildren(caixa); $(".volta").focus({ preventScroll: true });
  const semQuadro = () => { const t = caixa.querySelector(".espera p"); if (t) t.textContent = "Aqui o jogo não abre dentro do portal. Use o botão para abrir na página dele."; };
  try { const embed = window.claude && claude.use ? await claude.use("embed") : null; if (eu !== vez) return; if (!embed || !embed.render) return semQuadro();
    /* o jogo recebe o que foi respondido no portal e devolve o que for respondido nele (ponte.js, dentro do jogo) */
    const chama = rev => ({ server: "Artifacts", tool: "render_artifact", input: { slug: link, input: rev } }), quadro = await embed.render(caixa, chama(Memoria.paraJogo(j.id))); if (eu !== vez) return quadro && quadro.remove && quadro.remove();
    aberto.quadro = quadro; quadro.onMessage && quadro.onMessage(m => { if (eu !== vez) return; const p = recado(m), volta = p && Memoria.deJogo(j.id, p); if (volta && quadro.update) quadro.update(chama({ de: "portal-de-estudos", rev: volta })); }); const ouve = s => { if (s === "blocked" || s === "fallback") semQuadro(); }; ouve(quadro.status); quadro.onStatus && quadro.onStatus(e => ouve(e.status));
  } catch (e) { if (eu === vez) semQuadro(); }
}
/* o recado do jogo pode vir embrulhado; só serve o que tiver a marca dele */
function recado(m) { for (let x of [m, m && m.data, m && m.detail, m && m.message]) { if (typeof x === "string") try { x = JSON.parse(x); } catch (e) { continue; } if (x && x.de === "jogo-de-estudo") return x; } return null; }
function vaiPara() {
  const h = decodeURIComponent(location.hash.slice(1)), r = h.match(/^revisoes(?:-(erros|fixacao|cronograma|simulado|questoes))?$/); if (r) { fecha(); fechaIndice(); return Revisoes.abre(r[1]); }
  Revisoes.fecha(); const m = h.match(/^jogar-([a-z]+)(?:-([a-z]+-\w+(?:-\d+)?))?$/), j = m && jogo(m[1]);
  if (j) return abre(j, m[2]);
  const v = h.match(/^ver-([a-z]+)$/), i = v && jogo(v[1]) ? JOGOS.indexOf(jogo(v[1])) : mat(h) ? daMateria(h) : -1;
  if (!fecha(i >= 0 ? i : atual) && i >= 0) vaiPortal(i);
}
addEventListener("hashchange", vaiPara);

/* ---------- início ---------- */
mostraJogo(atual);
Revisoes.inicia({ assuntos: () => ASSUNTOS, atual: () => JOGOS[atual].id, rota, aoMudar: () => { contaRevisoes(); centra(); }, pausa: v => { if (vivo && (v || $("#palco").hidden)) Cena.pausa(v); } });
fetch("assuntos.json").then(r => r.json()).then(l => { ASSUNTOS = l; indexa(); Revisoes.assuntos(); const c = $(".conta"); if (c) c.textContent = conta(JOGOS[atual]); mostra(); }).catch(() => { falhou = true; const b = $("#ficha .vago"); if (b) b.hidden = true; mostra(); });
const script = s => new Promise((ok, no) => { const e = document.createElement("script"); e.src = s; e.onload = ok; e.onerror = no; document.head.append(e); });
Promise.all([script("tres.js"), script("ritmo.js")]).then(() => script("cena.js")).then(async () => {
  Cena.aoMudar = i => { if (vivo && i !== atual) mostraJogo(i); }; Cena.aoTocar = (i, eu) => { if (eu) location.hash = "jogar-" + JOGOS[i].id; else vaiPortal(i); }; Cena.aoCair = () => { vivo = false; document.body.classList.remove("vivo", "voando"); mostraJogo(atual); };
  await Cena.inicia($("#tela"), JOGOS, PALETA, atual); vivo = true; Cena.vai(atual, true); if (!$("#palco").hidden) Cena.guarda(); else if (!$("#indice").hidden || Revisoes.aberta) Cena.pausa(true); requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("vivo")));
}).catch(e => { vivo = false; console.warn("Sem 3D neste aparelho", e); });
const hot = window.claude && claude.hot, liga = d => { if (d && Number.isInteger(d.i) && JOGOS[d.i]) vaiPortal(d.i, true); if (d && d.busca) { abreIndice(d.so); $("#q").value = d.q || ""; mostra(); } vaiPara(); };
if (hot && hot.snapshot) hot.snapshot(() => ({ i: atual, q: $("#q").value, busca: !$("#indice").hidden, so: soDe }));
hot && hot.ready ? hot.ready(liga) : liga(hot && hot.data);
}
