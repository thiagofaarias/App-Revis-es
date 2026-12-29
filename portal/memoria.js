/* Memória do portal: junta num lugar só o que os nove jogos sabem de cada pergunta.
   Os jogos mandam as respostas enquanto estão abertos aqui dentro (ponte.js, em cada jogo) e recebem de volta o que foi respondido no portal.
   Fica no aparelho (localStorage) e na conta de quem estuda: data/users/<id>/rev-<jogo> e rev-geral. */
window.Memoria = (() => {
  const R = Revisao, CHAVE = "portal-de-estudos-memoria", IDS = JOGOS.map(j => j.id), GERAL = "geral";
  /* box: pergunta → [caixa, volta, vezes, estabilidade, dificuldade, última, erros, 1 se o jogo ainda não soube]. cen: ideias ou paradas já vistas. dias: respostas por dia. */
  const novo = () => ({ box: {}, cen: {}, dias: {}, ult: null, t: 0 }), M = {}, G = { log: {}, cfg: { teto: 50 }, seg: 25, t: 0 }; IDS.forEach(j => { M[j] = novo(); });
  let indice = {}, onde = {}, ouvintes = [], nuvem = "aparelho", colecao = null, aviso = null; const espera = {}, ocupado = {};
  const avisa = q => { clearTimeout(aviso); aviso = setTimeout(() => ouvintes.forEach(f => f(q)), 30); };
  const obj = x => x && typeof x === "object" && !Array.isArray(x), CHAVE_P = /^[a-z]{1,2}:[\w.+-]{1,60}$/, DIA = /^\d{4}-\d\d-\d\d$/;

  /* ---- juntar duas cópias: vale sempre o mais novo; devolvem true se mudou algo ---- */
  function fundeDias(a, b) { let m = false; if (obj(b)) for (const d in b) if (DIA.test(d) && b[d] > (a[d] || 0)) { a[d] = b[d] | 0; m = true; } return m; }
  function fundeCen(a, b) { let m = false; if (obj(b)) for (const k in b) { if (!/^\w{1,20}$/.test(k) || !Array.isArray(b[k])) continue; const s = new Set(a[k] || []), n = s.size; b[k].slice(0, 80).forEach(x => { if (Number.isInteger(x) || typeof x === "string" && x.length < 24) s.add(x); }); if (s.size > n) { a[k] = [...s]; m = true; } } return m; }
  function fundeJogo(a, b) {
    let m = false; if (!obj(b)) return m; if (obj(b.box)) for (const k in b.box) if (CHAVE_P.test(k) && R.maisNova(a.box[k], b.box[k])) { a.box[k] = b.box[k].slice(0, 8); m = true; }
    m = fundeCen(a.cen, b.cen) || m; m = fundeDias(a.dias, b.dias) || m; if ((b.t || 0) > a.t) { a.t = b.t; if (Array.isArray(b.ult)) a.ult = b.ult.slice(0, 2); m = true; } return m;
  }
  function fundeGeral(a, b) { let m = false; if (!obj(b)) return m; if (obj(b.log)) for (const d in b.log) { const x = b.log[d]; if (!DIA.test(d) || !Array.isArray(x)) continue; const y = a.log[d] = a.log[d] || [0, 0, 0, 0, 0]; for (let i = 0; i < 5; i++) if ((x[i] | 0) > y[i]) { y[i] = x[i] | 0; m = true; } } if ((b.t || 0) > a.t) { a.t = b.t; if (obj(b.cfg) && b.cfg.teto >= 0) a.cfg = { teto: b.cfg.teto | 0 }; if (b.seg > 3 && b.seg < 300) a.seg = b.seg; m = true; } return m; }
  const funde = (id, a, b) => id === GERAL ? fundeGeral(a, b) : fundeJogo(a, b), parte = id => id === GERAL ? G : M[id], copia = x => JSON.parse(JSON.stringify(x));

  /* ---- guardar ---- */
  function guarda(id) { try { localStorage.setItem(CHAVE + "-" + id, JSON.stringify(parte(id))); } catch (e) { /* sem armazenamento local */ } }
  function grava(id, q) { guarda(id); if (colecao) { clearTimeout(espera[id]); espera[id] = setTimeout(() => envia(id), 1500); } avisa(q || id); }
  async function envia(id) {
    if (!colecao) return; clearTimeout(espera[id]); if (ocupado[id]) { espera[id] = setTimeout(() => envia(id), 900); return; } ocupado[id] = true; delete espera[id];
    try { await colecao.doc("rev-" + id).set({ j: JSON.stringify(parte(id)), t: Date.now() }); nuvem = "conta"; } catch (e) { nuvem = "falhou"; } ocupado[id] = false; avisa("nuvem");
  }
  async function conecta() {
    if (!window.claude || !claude.use) return;
    try {
      const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]); if (!db || !user || !user.id) return; const id = await user.id(); if (!id) return;
      const c = db.collection("data/users/" + id);
      c.onSnapshot(s => {
        const veio = {}; let mudou = false; s.docs.forEach(d => { const p = d.id.replace(/^rev-/, ""); if (p === d.id || !(p === GERAL || M[p])) return; try { veio[p] = JSON.parse(d.data().j); } catch (e) { return; } if (funde(p, parte(p), copia(veio[p]))) { guarda(p); mudou = true; } });
        if (mudou) avisa("chegou"); if (s.metadata && s.metadata.fromCache) return;            // resposta incerta: ainda não grava por cima
        colecao = c; if (nuvem === "aparelho") { nuvem = "conta"; avisa("nuvem"); }
        for (const p of [...IDS, GERAL]) { const la = veio[p] || (p === GERAL ? { log: {}, cfg: {}, seg: 0, t: 0 } : novo()); if (!espera[p] && !ocupado[p] && funde(p, la, copia(parte(p)))) espera[p] = setTimeout(() => envia(p), 800); }
      }, () => { nuvem = "falhou"; colecao = null; avisa("nuvem"); });
    } catch (e) { /* segue só no aparelho */ }
  }

  /* ---- índice das perguntas: que parada é a de cada uma ---- */
  function indexa(l) {
    for (const [j, st, nome, ks] of l) { const c = []; ks.split(" ").forEach(k => { const m = k.match(/^(.*?[:.])(\d+)-(\d+)$/); if (m) for (let i = +m[2]; i <= +m[3]; i++) c.push(m[1] + i); else c.push(k); }); (indice[j] = indice[j] || {})[st] = { nome, chaves: c }; const o = onde[j] = onde[j] || new Map(); c.forEach(k => o.set(k, st)); }
  }
  /* z: é o duelo montado na hora entre duas paradas quaisquer */
  const parada = (j, k) => { const o = onde[j]; if (!o) return null; if (o.has(k)) return o.get(k); const m = k.match(/^z:(\w+)\+(\w+)\.\d+$/); return m && indice[j][m[1]] && indice[j][m[2]] ? m[1] : null; };

  /* ---- respostas ---- */
  /* o dia guarda [respostas, revisões, acertos nas revisões, ideias novas, perguntas novas] */
  const doDia = d => G.log[d] = G.log[d] || [0, 0, 0, 0, 0];
  function anota(antes, depois, certo) { const d = R.data(depois.t), l = doDia(d); l[0]++; if (!antes) l[4]++; else if (R.data(antes.t) < d) { l[1]++; if (certo) l[2]++; } G.t = Date.now(); }
  function responde(j, k, nota, seg) {
    const a = R.le(M[j].box[k]), b = R.passo(M[j].box[k], nota, k), h = R.data(); b[7] = 1; M[j].box[k] = b; anota(a, R.le(b), nota > 1); if (seg > 2 && seg < 180) G.seg = Math.round((G.seg * .94 + seg * .06) * 10) / 10; M[j].t = Date.now(); grava(j); grava(GERAL); return b;
  }
  /* o que o jogo aberto manda. aoVivo: respostas dadas agora contam no dia; o histórico antigo só é guardado */
  function deJogo(j, p) {
    if (!M[j] || !obj(p)) return null; const m = M[j], dele = obj(p.box) ? p.box : {}; let mudou = false, geral = false; const volta = {};
    for (const k in dele) {
      if (!CHAVE_P.test(k)) continue; const b = Array.isArray(dele[k]) ? dele[k].slice(0, 7) : null, n = R.le(b); if (!n) continue; const meu = m.box[k];
      if (R.maisNova(meu, b)) { const a = R.le(meu); if (b.length > 6 && Date.now() - n.t < 864e5 && (!a || n.t > a.t && n.n > a.n)) { anota(a, n, n.c > 0 && (!a || n.l === a.l)); geral = true; } m.box[k] = b; mudou = true; }
      else if (R.maisNova(b, meu.slice(0, 7))) volta[k] = meu.slice(0, 7); else if (meu[7]) { m.box[k] = meu.slice(0, 7); mudou = true; }
    }
    const vistas = () => Object.values(m.cen).reduce((s, l) => s + l.length, 0), eram = vistas(), conhecia = m.t > 0; if (fundeCen(m.cen, p.cen)) { mudou = true; if (conhecia) { doDia(R.data())[3] += vistas() - eram; G.t = Date.now(); geral = true; } } if (fundeDias(m.dias, p.dias)) mudou = true; if (Array.isArray(p.ult) && p.ult.length === 2 && String(p.ult) !== String(m.ult)) { m.ult = p.ult; mudou = true; }
    if (mudou) { m.t = Date.now(); grava(j, "jogo"); } if (geral) grava(GERAL); return Object.keys(volta).length ? volta : null;
  }
  const paraJogo = j => { const r = {}; let n = 0; for (const k in M[j].box) if (M[j].box[k][7] && n++ < 500) r[k] = M[j].box[k].slice(0, 7); return { de: "portal-de-estudos", rev: r }; };

  /* ---- perguntas à memória ---- */
  function lista(f = {}) { const r = []; for (const j of IDS) { if (f.j && f.j !== j) continue; for (const k in M[j].box) { const st = parada(j, k); if (!st) continue; const v = R.le(M[j].box[k]); if (v) r.push({ j, k, st, ...v }); } } return r; }
  const devidas = (f, h = R.data()) => lista(f).filter(x => x.vem <= h);
  const erradas = f => lista(f).filter(x => !x.c || x.l > 0 && x.S < 7);                            // o erro sai da lista quando a lembrança passa de uma semana
  const hoje = () => G.log[R.data()] || [0, 0, 0, 0, 0], falta = () => { const d = devidas().length; return G.cfg.teto ? Math.min(d, Math.max(0, G.cfg.teto - hoje()[1])) : d; };
  function agenda(n) { const h = R.data(), r = Array.from({ length: n }, (_, i) => ({ dia: R.soma(h, i), n: 0 })); for (const x of lista()) { const d = Math.max(0, R.entre(h, x.vem)); if (d < n) r[d].n++; } return r; }
  function sequencia() { const tem = d => (G.log[d] || [0])[0] > 0 || IDS.some(j => M[j].dias[d] > 0), h = R.data(); let n = 0, i = tem(h) ? 0 : 1; while (n < 999 && tem(R.soma(h, -i))) { n++; i++; } return n; }
  function acerto(n = 30) { const h = R.data(); let a = 0, b = 0; for (const d in G.log) if (R.entre(d, h) < n) { a += G.log[d][1]; b += G.log[d][2]; } return a ? [b, a] : null; }

  function carrega(l) {
    indexa(l); for (const id of [...IDS, GERAL]) try { const o = JSON.parse(localStorage.getItem(CHAVE + "-" + id) || "null"); if (o) funde(id, parte(id), o); } catch (e) { /* começa vazio */ }
    addEventListener("pagehide", () => { for (const id in espera) if (espera[id]) envia(id); }); conecta(); avisa("começo");
  }
  return { carrega, responde, deJogo, paraJogo, lista, devidas, erradas, hoje, falta, agenda, sequencia, acerto, parada, grava, M, G, get indice() { return indice; }, get nuvem() { return nuvem; }, ouve: f => ouvintes.push(f) };
})();
