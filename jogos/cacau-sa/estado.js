/* Progresso: ideias aprendidas, caixas de revisão espaçada (Leitner), ritmo dos dias e preferências.
   Fica no aparelho (localStorage) e, dentro do Claude, também na conta de quem joga. */
window.Estado = (() => {
  const CHAVE = "cacau-sa-v1", PRAZO = [0, 1, 3, 7, 16, 35];   // dias até a ideia voltar, por caixa
  const novo = () => ({ v: 1, xp: 0, cen: {}, box: {}, m: {}, dias: {}, prova: [], rec: {}, lei: {}, fim: {}, cfg: { som: true, voz: false, tema: "auto", qual: "auto" }, ult: null, t: 0 });
  let S = novo(), ouvintes = [], remoto = null, pend = null, ocupado = false, nuvem = "local";
  const hoje = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const dia = (n, b = new Date()) => hoje(new Date(b.getFullYear(), b.getMonth(), b.getDate() + n));
  const valido = o => o && typeof o === "object" && o.v === 1 && o.cen && o.box;
  const maior = (a = {}, b = {}, f) => { const r = { ...a }; for (const k in b) if (!(k in r) || f(b[k], r[k])) r[k] = b[k]; return r; };
  function junta(a, b) {                                          // une dois aparelhos sem perder nada
    const n = b.t > a.t ? b : a, r = novo(), num = (x, y) => x > y; r.xp = Math.max(a.xp, b.xp);
    for (const k of new Set([...Object.keys(a.cen), ...Object.keys(b.cen)])) r.cen[k] = [...new Set([...(a.cen[k] || []), ...(b.cen[k] || [])])].sort((x, y) => x - y);
    r.box = maior(a.box, b.box, (x, y) => (x[2] || 0) > (y[2] || 0)); r.m = maior(a.m, b.m, (x, y) => x[1] > y[1]); ["dias", "rec"].forEach(k => { r[k] = maior(a[k], b[k], num); }); ["lei", "fim"].forEach(k => { r[k] = { ...a[k], ...b[k] }; });
    const ps = {}; [...(a.prova || []), ...(b.prova || [])].forEach(p => { ps[p.t] = p; }); r.prova = Object.values(ps).sort((x, y) => x.t - y.t).slice(-40); r.cfg = { ...n.cfg }; r.ult = n.ult; r.t = n.t; return r;
  }
  function grava() {
    S.t = Date.now(); try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) { /* sem armazenamento local */ }
    ouvintes.forEach(f => f()); if (remoto) { clearTimeout(pend); pend = setTimeout(envia, 1800); }
  }
  async function envia() {
    if (!remoto) return; if (ocupado) { pend = setTimeout(envia, 1200); return; } ocupado = true; pend = null;
    try { await remoto.set({ j: JSON.stringify(S), t: S.t }); nuvem = "conta"; } catch (e) { nuvem = "falhou"; } ocupado = false; ouvintes.forEach(f => f("nuvem"));
  }
  async function conecta() {
    if (!window.claude || !window.claude.use) return;
    try {
      const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]); if (!db || !user) return;
      const id = await user.id(); if (!id) return; const doc = db.doc("data/users/" + id + "/progresso"), snap = await doc.get();
      if (snap.metadata && snap.metadata.fromCache && !snap.exists) return;      // resposta incerta: não arrisca sobrescrever
      if (snap.exists) { const o = JSON.parse(snap.data().j || "null"); if (valido(o)) S = junta(S, { ...novo(), ...o }); }
      remoto = doc; nuvem = "conta"; if (S.t) grava(); ouvintes.forEach(f => f("chegou"));
    } catch (e) { /* segue só no aparelho */ }
  }
  function carrega() {
    try { const o = JSON.parse(localStorage.getItem(CHAVE) || "null"); if (valido(o)) S = { ...novo(), ...o, cfg: { ...novo().cfg, ...o.cfg } }; } catch (e) { /* começa do zero */ }
    addEventListener("pagehide", () => { if (remoto && pend) envia(); }); conecta();
  }

  /* ---- aprendizado ---- */
  const feitas = id => S.cen[id] || [], total = id => SETORES.find(d => d.id === id).cenas.length;
  function aprende(id, k) { if (!feitas(id).includes(k)) { S.cen[id] = [...feitas(id), k].sort((a, b) => a - b); S.xp += 15; } S.ult = [id, k]; }
  function caixa(k, ok) { const b = S.box[k] || [0, "", 0], c = ok === "quase" ? Math.max(1, b[0]) : ok ? Math.min(5, b[0] + 1) : 0; S.box[k] = [c, dia(ok ? PRAZO[c] : 0), b[2] + 1]; }
  /* acerto do setor: média móvel que se firma aos poucos; ok = true, false ou "quase" */
  function pontua(r, ok) {
    const x = S.m[r] || [0, 0], v = ok === "quase" ? .5 : ok ? 1 : 0; S.m[r] = [+(x[0] + (x[1] < 6 ? 1 / (x[1] + 1.6) : .16) * (v - x[0])).toFixed(3), x[1] + 1];
    S.xp += ok === "quase" ? 6 : ok ? 10 : 3; const h = hoje(); S.dias[h] = (S.dias[h] || 0) + 1;
  }
  function responde(it, ok) { caixa(it.k, ok); pontua(it.r, ok); grava(); }
  /* domínio de 0 a 1: metade vem das ideias aprendidas, metade do acerto nas perguntas */
  const dominio = id => { const a = feitas(id).length / total(id), m = S.m[id] || [0, 0]; return Math.min(1, .5 * a + .5 * m[0] * Math.min(1, m[1] / (total(id) + 6))); };
  const vencidos = () => { const h = hoje(); return Object.keys(S.box).filter(k => !/^e\d:/.test(k) && S.box[k][1] <= h); };
  function sequencia() { let n = 0, folga = 1, i = S.dias[hoje()] ? 0 : 1; for (; i < 400; i++) { if (S.dias[dia(-i)]) n++; else if (folga-- <= 0) break; } return n; }   // um dia de folga não zera
  const exporta = () => "CACAU1." + btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  function importa(t) { try { const o = JSON.parse(decodeURIComponent(escape(atob(t.trim().replace(/^CACAU1\./, ""))))); if (!valido(o)) return false; S = junta(S, { ...novo(), ...o }); grava(); return true; } catch (e) { return false; } }
  function zera() { const c = S.cfg; S = novo(); S.cfg = c; grava(); }
  return { get s() { return S; }, get nuvem() { return nuvem; }, carrega, grava, aprende, caixa, pontua, responde, feitas, total, dominio, vencidos, sequencia, exporta, importa, zera, hoje, dia, junta, novo, ouve: f => ouvintes.push(f) };
})();
