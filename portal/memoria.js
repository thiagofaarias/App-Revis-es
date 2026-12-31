/* Memória do portal: junta num lugar só o que os nove jogos sabem de cada pergunta.
   Os jogos mandam as respostas enquanto estão abertos aqui dentro (ponte.js, em cada jogo) e recebem de volta o que foi respondido no portal.
   Fica no aparelho (localStorage) e na conta de quem estuda: data/users/<id>/rev-<jogo> e rev-geral.
   As questões que a pessoa cola ficam em data/users/<id>/lists/questoes, uma por documento, e contam como um décimo jogo, "tec". */
window.Memoria = (() => {
  const R = Revisao, CHAVE = "portal-de-estudos-memoria", IDS = [...JOGOS.map(j => j.id), "tec"], GERAL = "geral";
  /* box: pergunta → [caixa, volta, vezes, estabilidade, dificuldade, última, erros, 1 se o jogo ainda não soube]. cen: ideias ou paradas já vistas. dias: respostas por dia. */
  const novo = () => ({ box: {}, cen: {}, dias: {}, ult: null, t: 0 }), M = {}, CFG = () => ({ teto: 50, banca: "abcde", prova: null, t: 0 }), G = { log: {}, cfg: CFG(), sim: [], feitos: {}, seg: 25, t: 0 }; IDS.forEach(j => { M[j] = novo(); });
  let indice = {}, onde = {}, grau = {}, questoes = new Map(), ouvintes = [], nuvem = "aparelho", colecao = null, aviso = null; const espera = {}, ocupado = {};
  const avisa = q => { clearTimeout(aviso); aviso = setTimeout(() => ouvintes.forEach(f => f(q)), 30); };
  const obj = x => x && typeof x === "object" && !Array.isArray(x), CHAVE_P = /^[a-z]{1,2}:[\w.+-]{1,60}$/, DIA = /^\d{4}-\d\d-\d\d$/;

  /* ---- juntar duas cópias: vale sempre o mais novo; devolvem true se mudou algo ---- */
  function fundeDias(a, b) { let m = false; if (obj(b)) for (const d in b) if (DIA.test(d) && b[d] > (a[d] || 0)) { a[d] = b[d] | 0; m = true; } return m; }
  function fundeCen(a, b) { let m = false; if (obj(b)) for (const k in b) { if (!/^\w{1,20}$/.test(k) || !Array.isArray(b[k])) continue; const s = new Set(a[k] || []), n = s.size; b[k].slice(0, 80).forEach(x => { if (Number.isInteger(x) || typeof x === "string" && x.length < 24) s.add(x); }); if (s.size > n) { a[k] = [...s]; m = true; } } return m; }
  function fundeJogo(a, b) {
    let m = false; if (!obj(b)) return m; if (obj(b.box)) for (const k in b.box) if (CHAVE_P.test(k) && R.maisNova(a.box[k], b.box[k])) { a.box[k] = b.box[k].slice(0, 8); m = true; }
    m = fundeCen(a.cen, b.cen) || m; m = fundeDias(a.dias, b.dias) || m; if ((b.t || 0) > a.t) { a.t = b.t; if (Array.isArray(b.ult)) a.ult = b.ult.slice(0, 2); m = true; } return m;
  }
  function fundeGeral(a, b) { let m = false; if (!obj(b)) return m; a.cfg = obj(a.cfg) ? a.cfg : CFG(); a.sim = Array.isArray(a.sim) ? a.sim : []; a.feitos = obj(a.feitos) ? a.feitos : {}; a.log = obj(a.log) ? a.log : {}; if (obj(b.log)) for (const d in b.log) { const x = b.log[d]; if (!DIA.test(d) || !Array.isArray(x)) continue; const y = a.log[d] = a.log[d] || [0, 0, 0, 0, 0]; for (let i = 0; i < 5; i++) if ((x[i] | 0) > y[i]) { y[i] = x[i] | 0; m = true; } } if ((b.t || 0) > a.t) { a.t = b.t; if (b.seg > 3 && b.seg < 300) a.seg = b.seg; m = true; }
    const c = b.cfg, tc = obj(c) ? c.t || (c.teto >= 0 && c.teto !== 50 ? 1 : 0) : 0; if (tc > (a.cfg.t || 0)) { a.cfg = { ...CFG(), teto: c.teto >= 0 ? c.teto | 0 : 50, banca: c.banca === "ce" ? "ce" : "abcde", prova: provaBoa(c.prova), t: tc }; m = true; }
    if (Array.isArray(b.sim)) { const tem = new Set(a.sim.map(x => x.id)); for (const x of b.sim) if (obj(x) && x.id > 0 && !tem.has(x.id)) { a.sim.push(x); m = true; } a.sim.sort((x, y) => x.id - y.id); if (a.sim.length > 60) a.sim.splice(0, a.sim.length - 60); }
    if (obj(b.feitos)) for (const k in b.feitos) if (DIA.test(b.feitos[k]) && !(a.feitos[k] <= b.feitos[k])) { a.feitos[k] = b.feitos[k]; m = true; } return m; }
  const provaBoa = p => obj(p) && DIA.test(p.data) ? { nome: String(p.nome || "").slice(0, 60), data: p.data, dias: Array.isArray(p.dias) && p.dias.length ? p.dias.filter(d => d >= 0 && d < 7) : [1, 2, 3, 4, 5, 6], fora: Array.isArray(p.fora) ? p.fora.map(String).slice(0, 9) : [], reta: Math.min(60, Math.max(0, p.reta | 0)) } : null;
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
      ligaQuestoes(db.collection("data/users/" + id + "/lists/questoes")); const c = db.collection("data/users/" + id);
      c.onSnapshot(s => {
        const veio = {}; let mudou = false; s.docs.forEach(d => { const p = d.id.replace(/^rev-/, ""); if (p === d.id || !(p === GERAL || M[p])) return; try { veio[p] = JSON.parse(d.data().j); } catch (e) { return; } if (funde(p, parte(p), copia(veio[p]))) { guarda(p); mudou = true; } });
        if (mudou) avisa("chegou"); if (s.metadata && s.metadata.fromCache) return;            // resposta incerta: ainda não grava por cima
        colecao = c; if (nuvem === "aparelho") { nuvem = "conta"; avisa("nuvem"); }
        for (const p of [...IDS, GERAL]) { const la = veio[p] || (p === GERAL ? { log: {}, cfg: CFG(), sim: [], feitos: {}, seg: 0, t: 0 } : novo()); if (!espera[p] && !ocupado[p] && funde(p, la, copia(parte(p)))) espera[p] = setTimeout(() => envia(p), 800); }
      }, () => { nuvem = "falhou"; colecao = null; avisa("nuvem"); });
    } catch (e) { /* segue só no aparelho */ }
  }

  /* ---- questões coladas: cada uma é um documento; a apagada fica como lápide ({ id, x: 1 }) para sumir também dos outros aparelhos ---- */
  let colQ = null; const boaQ = q => obj(q) && /^[a-z0-9]{4,30}$/.test(q.id || "") && q.t > 0 && (q.x || typeof q.q === "string" && Array.isArray(q.o) && q.o.length > 1 && q.a >= 0 && q.a < q.o.length);
  const vivas = () => [...questoes.values()].filter(q => !q.x), pasta = m => String(m || "Outras").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 20) || "outras";
  function guardaQ() { try { localStorage.setItem(CHAVE + "-questoes", JSON.stringify([...questoes.values()])); } catch (e) { /* sem espaço local; segue na conta */ } }
  function indexaQ() { const ix = indice.tec = {}, o = onde.tec = new Map(), g = grau.tec = new Map(); vivas().sort((a, b) => a.t0 - b.t0).forEach(q => { const st = pasta(q.m), k = "t:" + q.id; (ix[st] = ix[st] || { nome: q.m || "Outras", chaves: [] }).chaves.push(k); o.set(k, st); g.set(k, [2, q.o.length === 5 ? 4 : q.o.length === 4 ? 3 : q.o.length === 2 ? 5 : 0, null]); }); }
  async function enviaQ(q) { if (colQ) try { await colQ.doc(q.id).set({ j: JSON.stringify(q), t: q.t }); } catch (e) { nuvem = "falhou"; avisa("nuvem"); } }
  function ligaQuestoes(c) {
    c.onSnapshot(s => {
      const la = new Map(); let mudou = false; s.docs.forEach(d => { const v = d.data(), eu = questoes.get(d.id); la.set(d.id, v.t || 0); if (eu && eu.t >= v.t) return; let q; try { q = JSON.parse(v.j); } catch (e) { return; } if (!boaQ(q) || q.id !== d.id) return; questoes.set(q.id, q); mudou = true; });
      if (mudou) { guardaQ(); indexaQ(); avisa("questoes"); } if (s.metadata && s.metadata.fromCache) return; const nova = !colQ; colQ = c; if (nova) for (const q of questoes.values()) if (!(la.get(q.id) >= q.t)) enviaQ(q);
    }, () => { colQ = null; });
  }
  function salvaQ(q) { q = { ...q, id: q.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t0: q.t0 || Date.now(), t: Date.now() }; if (!boaQ(q)) return null; questoes.set(q.id, q); guardaQ(); indexaQ(); enviaQ(q); avisa("questoes"); return q; }
  function apagaQ(id) { if (!questoes.has(id)) return; const q = { id, x: 1, t: Date.now() }; questoes.set(id, q); guardaQ(); indexaQ(); enviaQ(q); avisa("questoes"); }
  /* a questão errada fora do portal entra como erro que volta amanhã, porque a resposta acabou de ser lida */
  function estreia(id, nota) { const k = "t:" + id, h = R.data(), b = R.passo(null, nota, k); if (nota === 1) b[1] = R.soma(h, 1); M.tec.box[k] = b; M.tec.t = Date.now(); grava("tec"); return b; }

  /* ---- índice das perguntas: que parada é a de cada uma ---- */
  function indexa(l) {
    for (const [j, st, nome, ks, gs, is] of l) { const c = []; ks.split(" ").forEach(k => { const m = k.match(/^(.*?[:.])(\d+)-(\d+)$/); if (m) for (let i = +m[2]; i <= +m[3]; i++) c.push(m[1] + i); else c.push(k); }); (indice[j] = indice[j] || {})[st] = { nome, chaves: c }; const o = onde[j] = onde[j] || new Map(), g = grau[j] = grau[j] || new Map(); c.forEach((k, i) => { o.set(k, st); const v = parseInt(gs[i], 36); g.set(k, [v ? (v - 1) % 3 + 1 : 0, v ? (v - 1) / 3 | 0 : 0, is[i] === "-" ? null : parseInt(is[i], 36)]); }); }
  }
  /* nível (0 a ideia para lembrar, 1 fácil, 2 média, 3 difícil), formato (gera.js) e ideia de cada pergunta */
  const SEM = [1, 0, null], ficha = (j, k) => { const f = grau[j] && grau[j].get(k) || SEM; return { n: f[0], f: f[1], i: f[2] }; };
  const deProva = f => G.cfg.banca === "ce" ? f === 2 || f === 5 : f === 1 || f === 4;
  /* z: é o duelo montado na hora entre duas paradas quaisquer */
  const parada = (j, k) => { const o = onde[j]; if (!o) return null; if (o.has(k)) return o.get(k); const m = k.match(/^z:(\w+)\+(\w+)\.\d+$/); return m && indice[j][m[1]] && indice[j][m[2]] ? m[1] : null; };

  /* ---- respostas ---- */
  /* o dia guarda [respostas, revisões, acertos nas revisões, ideias novas, perguntas novas] */
  const doDia = d => G.log[d] = G.log[d] || [0, 0, 0, 0, 0];
  function anota(antes, depois, certo) { const d = R.data(depois.t), l = doDia(d); l[0]++; if (!antes) l[4]++; else if (R.data(antes.t) < d) { l[1]++; if (certo) l[2]++; } G.t = Date.now(); }
  /* a questão mais difícil de uma ideia firme não começa do zero: herda metade do prazo da ideia */
  function calcula(j, k, nota, por) { const b = R.passo(M[j].box[k], nota, k), p = por && nota > 2 && !M[j].box[k] && R.le(M[j].box[por]); if (p && p.S / 2 > b[3]) { b[3] = Math.round(p.S * (nota > 3 ? 1 : .5) * 1e4) / 1e4; const d = R.prazo(b[3], k, b[2]); b[1] = R.soma(R.data(), d); b[0] = d < 3 ? 1 : d < 7 ? 2 : d < 16 ? 3 : d < 35 ? 4 : 5; } return b; }
  /* por: a pergunta que estava na hora e foi trocada por esta, mais difícil, da mesma ideia. Ela também anda: certa, conta como sabida; errada, como lembrada em parte */
  /* v: é questão oficial que só existe no portal. O jogo não a conhece, então não fica sabendo dela */
  const noJogo = (j, k) => j !== "tec" && !k.startsWith("v:");
  function responde(j, k, nota, seg, por) {
    const a = R.le(M[j].box[k]), b = calcula(j, k, nota, por); if (noJogo(j, k)) b[7] = 1; M[j].box[k] = b; const p = por && R.le(M[j].box[por]);
    if (p) { const c = R.passo(M[j].box[por], nota > 2 ? nota : 2, por); if (noJogo(j, por)) c[7] = 1; M[j].box[por] = c; anota(p, R.le(c), nota > 1); doDia(R.data())[4]++; } else anota(a, R.le(b), nota > 1); if (seg > 2 && seg < 180) G.seg = Math.round((G.seg * .94 + seg * .06) * 10) / 10; M[j].t = Date.now(); grava(j); grava(GERAL); return b;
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

  /* ---- escada: quando a ideia firma, a revisão cobra uma questão mais difícil dela ---- */
  const FIRME = 7;
  function sobe(x, usadas) {
    if (!x.c || x.S < FIRME || x.j === "tec") return null; const f = ficha(x.j, x.k); if (f.i === null) return null; const n = Math.max(1, f.n), b = M[x.j].box;
    const l = (indice[x.j][x.st] || { chaves: [] }).chaves.filter(k => { if (b[k] || usadas.has(x.j + k)) return false; const g = ficha(x.j, k); return g.i === f.i && g.n && (g.n > n || g.n === n && deProva(g.f) && !deProva(f.f)); });
    return l.length ? l.map(k => { const g = ficha(x.j, k); return [g.n * 10 - (deProva(g.f) ? 6 : 0) - (g.f > 3 ? 2 : 0) + Math.random(), k]; }).sort((p, q) => p[0] - q[0])[0][1] : null;
  }
  const escada = l => { const u = new Set(l.map(x => x.j + x.k)); return l.map(x => { const k = sobe(x, u); if (!k) return x; u.add(x.j + k); return { ...x, k, por: x.k }; }); };

  /* ---- perguntas à memória ---- */
  /* na reta final, o que cairia abaixo de 95% no dia da prova volta antes, espalhado pelos dias que faltam */
  const inicioReta = () => { const p = G.cfg.prova; return p && p.reta ? R.soma(p.data, -p.reta) : null; };
  function vem(v, k, h, p, ini) { if (!p || p.data <= h || v.vem <= h || !p.reta) return v.vem; const d = R.data(v.t); if (d >= ini || R.chance(R.entre(d, p.data), v.S) >= .95) return v.vem; const n = Math.max(1, p.reta - 2); let z = 0; for (const c of k) z = z * 31 + c.charCodeAt(0) >>> 0; const alvo = R.soma(ini, z % n); return alvo < v.vem ? (alvo < h ? h : alvo) : v.vem; }
  function lista(f = {}) { const r = [], h = R.data(), p = G.cfg.prova, ini = inicioReta(); for (const j of IDS) { if (f.j && f.j !== j) continue; for (const k in M[j].box) { const st = parada(j, k); if (!st) continue; const v = R.le(M[j].box[k]); if (v) r.push({ j, k, st, ...v, vem: vem(v, k, h, p, ini) }); } } return r; }
  const devidas = (f, h = R.data()) => lista(f).filter(x => x.vem <= h);
  const erradas = f => lista(f).filter(x => !x.c || x.l > 0 && x.S < 7);                            // o erro sai da lista quando a lembrança passa de uma semana
  const hoje = () => G.log[R.data()] || [0, 0, 0, 0, 0], falta = () => { const d = devidas().length; return G.cfg.teto ? Math.min(d, Math.max(0, G.cfg.teto - hoje()[1])) : d; };
  function agenda(n) { const h = R.data(), r = Array.from({ length: n }, (_, i) => ({ dia: R.soma(h, i), n: 0 })); for (const x of lista()) { const d = Math.max(0, R.entre(h, x.vem)); if (d < n) r[d].n++; } return r; }
  function sequencia() { const tem = d => (G.log[d] || [0])[0] > 0 || IDS.some(j => M[j].dias[d] > 0), h = R.data(); let n = 0, i = tem(h) ? 0 : 1; while (n < 999 && tem(R.soma(h, -i))) { n++; i++; } return n; }
  function acerto(n = 30) { const h = R.data(); let a = 0, b = 0; for (const d in G.log) if (R.entre(d, h) < n) { a += G.log[d][1]; b += G.log[d][2]; } return a ? [b, a] : null; }

  function configura(c) { G.cfg = { ...G.cfg, ...c, t: Date.now() }; if (c.prova !== undefined) G.cfg.prova = provaBoa(c.prova); grava(GERAL); }
  function guardaSim(x) { G.sim.push(x); if (G.sim.length > 60) G.sim.shift(); G.t = Date.now(); grava(GERAL); }
  /* assunto terminado: guarda o dia, para medir o ritmo */
  function termina(l) { let m = false; for (const [k, d] of l) if (!G.feitos[k]) { G.feitos[k] = d; m = true; } if (m) { G.t = Date.now(); grava(GERAL); } return m; }

  function carrega(l) {
    indexa(l); try { const q = JSON.parse(localStorage.getItem(CHAVE + "-questoes") || "[]"); if (Array.isArray(q)) q.forEach(x => { if (boaQ(x)) questoes.set(x.id, x); }); } catch (e) { /* começa vazio */ } indexaQ(); for (const id of [...IDS, GERAL]) try { const o = JSON.parse(localStorage.getItem(CHAVE + "-" + id) || "null"); if (o) funde(id, parte(id), o); } catch (e) { /* começa vazio */ }
    addEventListener("pagehide", () => { for (const id in espera) if (espera[id]) envia(id); }); conecta(); avisa("começo");
  }
  return { carrega, responde, calcula, escada, ficha, deProva, configura, guardaSim, termina, inicioReta, salvaQ, apagaQ, estreia, questoes: vivas, questao: id => { const q = questoes.get(id); return q && !q.x ? q : null; }, deJogo, paraJogo, lista, devidas, erradas, hoje, falta, agenda, sequencia, acerto, parada, grava, M, G, get indice() { return indice; }, get nuvem() { return nuvem; }, ouve: f => ouvintes.push(f) };
})();
