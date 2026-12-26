/* Progresso do aluno: domínio por ilha e dimensão, caixas de revisão (Leitner), confusões e sequência.
   Guarda no aparelho (localStorage) e, dentro do Claude, também na conta de quem joga. */
window.Estado = (() => {
  const CHAVE = "arquipelago-regimes-v1";
  const PRAZO = [0, 1, 3, 7, 16, 35];               // dias até voltar, por caixa
  const novo = () => ({ v: 1, xp: 0, m: {}, box: {}, conf: {}, vis: {}, rec: {}, duel: {}, fundo: {}, ach: {}, lab: {}, caso: {}, dias: {}, prova: [], recorde: 0, cfg: { som: true, voz: false }, t: 0 });
  let S = novo(), ouvintes = [], remoto = null, pend = null, ocupado = false, estadoNuvem = "local";

  const hoje = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const dia = (n, base = new Date()) => { const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + n); return hoje(d); };
  const valido = o => o && typeof o === "object" && o.v === 1 && o.m && o.box;

  const maior = (a, b, f) => { const r = { ...a }; for (const k in b) if (!(k in r) || f(b[k], r[k])) r[k] = b[k]; return r; };
  function junta(a, b) {                             // une dois aparelhos sem perder nada
    const n = b.t > a.t ? b : a, r = novo();
    r.xp = Math.max(a.xp, b.xp); r.recorde = Math.max(a.recorde || 0, b.recorde || 0);
    r.m = maior(a.m, b.m, (x, y) => x[1] > y[1]);
    r.box = maior(a.box, b.box, (x, y) => (x[2] || 0) > (y[2] || 0));
    r.conf = maior(a.conf, b.conf, (x, y) => x > y);
    r.rec = maior(a.rec, b.rec, (x, y) => x > y); r.duel = maior(a.duel, b.duel, (x, y) => x > y); r.dias = maior(a.dias, b.dias, (x, y) => x > y);
    for (const g of ["fundo", "lab", "caso"]) r[g] = maior(a[g] || {}, b[g] || {}, (x, y) => x > y);
    for (const g of ["vis", "ach"]) { const p = a[g] || {}, q = b[g] || {}; for (const k of new Set([...Object.keys(p), ...Object.keys(q)])) r[g][k] = [...new Set([...(p[k] || []), ...(q[k] || [])])]; }
    const ps = {}; [...a.prova, ...b.prova].forEach(p => ps[p.t] = p); r.prova = Object.values(ps).sort((x, y) => x.t - y.t).slice(-40);
    r.cfg = { ...n.cfg }; r.t = n.t; return r;
  }

  function grava(tipo) {
    S.t = Date.now();
    try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) { /* sem armazenamento local */ }
    ouvintes.forEach(f => f(tipo));
    if (remoto) { clearTimeout(pend); pend = setTimeout(envia, 1800); }
  }
  async function envia() {
    if (!remoto) return;
    if (ocupado) { pend = setTimeout(envia, 1200); return; }
    ocupado = true;
    try { await remoto.set({ j: JSON.stringify(S), t: S.t }); estadoNuvem = "conta"; } catch (e) { estadoNuvem = "falhou"; }
    ocupado = false; ouvintes.forEach(f => f("nuvem"));
  }
  async function conecta() {
    if (!window.claude || !window.claude.use) return;
    try {
      const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
      if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      const doc = db.doc("data/users/" + id + "/progresso"), snap = await doc.get();
      if (snap.metadata && snap.metadata.fromCache && !snap.exists) return;   // resposta incerta: não arrisca sobrescrever
      if (snap.exists) { const o = JSON.parse(snap.data().j || "null"); if (valido(o)) S = junta(S, { ...novo(), ...o }); }
      remoto = doc; estadoNuvem = "conta";
      if (S.t) grava(); else ouvintes.forEach(f => f());
    } catch (e) { /* segue só no aparelho */ }
  }

  function carrega() {
    try { const o = JSON.parse(localStorage.getItem(CHAVE) || "null"); if (valido(o)) S = { ...novo(), ...o }; } catch (e) { /* começa do zero */ }
    addEventListener("pagehide", () => { if (remoto && pend) envia(); });
    conecta();
  }

  /* ---- domínio ---- */
  function dim(r, d) { const x = S.m[r + "." + d]; return x ? x[0] : 0; }
  function dominio(r) {
    const ds = r === "centro" ? ["pega", "base", "cred"] : ["aliq", "base", "cred", "pega"];
    return ds.reduce((s, d) => s + dim(r, d), 0) / ds.length;
  }
  function marca(r, d, ok, peso = .3) {
    if (!D.nome(r) || r === "fora") return;
    const k = r + "." + d, x = S.m[k] || [0, 0];
    S.m[k] = [+(x[0] + peso * ((ok ? 1 : 0) - x[0])).toFixed(3), x[1] + 1];
  }
  function responde(item, ok) {
    const b = S.box[item.k] || [0, "", 0], cx = ok ? Math.min(5, b[0] + 1) : 0;
    S.box[item.k] = [cx, dia(ok ? PRAZO[cx] : 0), b[2] + 1];
    (item.rs || [item.r]).forEach(r => marca(r, item.d, ok));
    S.xp += ok ? 10 : 3;
    const h = hoje(); S.dias[h] = (S.dias[h] || 0) + 1;
    grava();
  }
  function confunde(a, b) {
    if (!a || !b || a === b) return;
    const k = [a, b].sort().join("+"); S.conf[k] = (S.conf[k] || 0) + 1; grava();
  }
  function desconfunde(a, b) { const k = [a, b].sort().join("+"); if (S.conf[k]) { S.conf[k] = Math.max(0, S.conf[k] - .5); grava(); } }
  const vencidos = () => { const h = hoje(); return Object.keys(S.box).filter(k => S.box[k][1] <= h); };
  function sequencia() {                             // um dia de folga não zera
    let n = 0, folga = 1, i = S.dias[hoje()] ? 0 : 1;
    for (; i < 400; i++) { if (S.dias[dia(-i)]) n++; else if (folga-- <= 0) break; }
    return n;
  }
  const explorada = r => (S.vis[r] || []).includes("fim");
  function exporta() { return "ARQ1." + btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
  function importa(txt) {
    try { const o = JSON.parse(decodeURIComponent(escape(atob(txt.trim().replace(/^ARQ1\./, ""))))); if (!valido(o)) return false; S = junta(S, { ...novo(), ...o }); grava(); return true; } catch (e) { return false; }
  }
  function zera() { const c = S.cfg; S = novo(); S.cfg = c; grava(); }

  const mergulhada = r => (S.fundo[r] || 0) >= (D.fundo[r] || []).length;
  return { mergulhada, get s() { return S; }, get nuvem() { return estadoNuvem; }, carrega, grava, responde, marca, confunde, desconfunde, vencidos, sequencia, dominio, dim, explorada, exporta, importa, zera, hoje, dia, junta, ouve: f => ouvintes.push(f) };
})();
