/* Uma questão no formato da prova: 5 alternativas, a expressão que decide e o porquê de cada letra. */
window.Questao = (() => {
  const LET = "ABCDE"; let ID = null;
  const chave = q => "q:" + (q.id || q.m + "." + q.k);
  function todas() { if (ID) return ID; const c = {}; ID = new Map(); QUESTOES.forEach(q => { if (!q.id) q.k = c[q.m] = (c[q.m] ?? -1) + 1; ID.set(chave(q), q); }); return ID; }
  const ordem = q => { const o = q.a.map((_, i) => i); if (q.r !== undefined) return o; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }, certa = q => q.r ?? 0;
  /* as tabelas do enunciado [[nome|colunas|linhas]] viram a base da esteira */
  function baseDe(q) {
    if (q.base) return typeof q.base === "string" ? BASES[q.base] : q.base; const B = {}; for (const m of q.e.matchAll(/\[\[([\s\S]*?)\]\]/g)) { const [n, c, ...l] = m[1].split("|"), L = l.map(x => x.split(",").map(y => { const v = y.trim(); return v === "NULL" ? null : /^-?\d+(\.\d+)?$/.test(v) ? +v : v; })); B[n.trim()] = { cols: c.split(",").map((x, i) => { const v = L.map(r => r[i]).filter(y => y !== null); return x.trim() + ":" + (v.length && v.every(y => typeof y === "number") ? (v.every(Number.isInteger) ? "INT" : "NUMERIC(10,2)") : v.length && v.every(y => /^\d{4}-\d\d-\d\d$/.test(y)) ? "DATE" : "VARCHAR(40)"); }).join(" "), rows: L }; }
    return Object.keys(B).length ? B : undefined;
  }
  const alt = s => (s = s.replace(/\n {7,}/g, "\n    ")).includes("\n") || /^```/.test(s) ? Texto.bloco(/^```/.test(s) ? s : "```sql\n" + s + "\n```") : `<span>${Texto(s)}</span>`;
  const topo = q => `<div class="qtopo"><span class="nivel n${q.n}">${["", "Fácil", "Média", "Difícil"][q.n]}</span><span>${AULAS.find(a => a.id === q.m).n}</span>${q.fonte ? `<b>${q.fonte}</b>` : ""}</div>`;
  /* o: { ord, marcada, aberto (mostra o gabarito), prova (sem gabarito), ao(certo), nota(ok) } */
  function abre(el, q, o = {}) {
    const ord = o.ord || ordem(q), c = certa(q); let m = o.marcada ?? null, aberto = !!o.aberto, risca = new Set();
    function pinta() {
      el.innerHTML = `${o.prova ? "" : topo(q)}<div class="enun">${Texto.bloco(q.e)}</div><ol class="alts${aberto ? " aberta" : ""}">${ord.map((i, j) => { const k = aberto ? (i === c ? "certa" : i === m ? "errada" : "") : i === m ? "marcada" : ""; return `<li class="${k}${risca.has(i) ? " risc" : ""}"><button type="button" class="opc" data-i="${i}" aria-pressed="${i === m}"${aberto ? " disabled" : ""}><b>${LET[j]}</b><div>${alt(q.a[i])}</div></button>${aberto ? "" : `<button type="button" class="risca" data-x="${i}" aria-label="Riscar a alternativa ${LET[j]}" aria-pressed="${risca.has(i)}"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>`}${aberto && q.p && q.p[i] ? `<p class="pq">${Texto(q.p[i])}</p>` : ""}</li>`; }).join("")}</ol>
        ${!aberto && !o.prova ? `<div class="acoes"><button type="button" class="cheio" data-resp${m === null ? " disabled" : ""}>Responder</button></div>` : ""}${aberto ? `<div class="fecho ${m === c ? "bom" : "ruim"}"><h3>${m === null ? `Em branco. É a ${LET[ord.indexOf(c)]}.` : m === c ? `Certo, letra ${LET[ord.indexOf(c)]}.` : `É a ${LET[ord.indexOf(c)]}, e não a ${LET[ord.indexOf(m)]}.`}</h3>${q.pista ? `<p class="pista"><b>O que decide</b> <mark>${Texto(q.pista)}</mark></p>` : ""}${Texto.bloco(q.x)}<div class="acoes">${q.sql ? '<button type="button" class="leve" data-est>Ver na esteira</button>' : ""}<a class="leve bt" href="#bancada-${q.m}">Abrir a bancada do assunto</a></div><div class="aqui-esteira"></div>${o.nota ? (m === c ? `<div class="nota3"><span>Como foi?</span><button type="button" data-n="true">Sabia</button><button type="button" data-n="quase">Fiquei em dúvida</button><button type="button" data-n="chute">Chutei</button></div>` : `<div class="acoes"><button type="button" class="cheio" data-n="false">Continuar</button></div>`) : ""}</div>` : ""}`;
    }
    el.onclick = e => { if (e.target.closest(".esteira")) return; const b = e.target.closest("button"); if (!b) return; const d = b.dataset; if (d.x) { risca.has(+d.x) ? risca.delete(+d.x) : risca.add(+d.x); pinta(); } else if (d.i && !aberto) { m = +d.i; risca.delete(m); pinta(); el.querySelector(`.opc[data-i="${m}"]`).focus({ preventScroll: true }); o.marca && o.marca(m); } else if ("resp" in d) { aberto = true; pinta(); el.querySelector(".fecho").scrollIntoView({ block: "nearest", behavior: Quadro.calmo() ? "auto" : "smooth" }); o.ao && o.ao(m === c); } else if ("est" in d) { b.remove(); Esteira.cria(el.querySelector(".aqui-esteira"), { sql: q.sql, base: baseDe(q), antes: q.antes }); } else if (d.n) o.nota({ true: true, false: false, quase: "quase", chute: "chute" }[d.n]); };
    pinta(); return { ord };
  }
  return { abre, baseDe, todas, chave, ordem, certa, LET };
})();
