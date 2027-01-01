/* Junta as doze casas, dá uma chave a cada pergunta e liga cada regra ao trecho da lei. */
window.D = (() => {
  const casas = [], por = {}, q = {}; const D = { casas, por, q };
  window.CASA = (id, c) => { c.id = id; casas.push(c); por[id] = c; c.regras = c.regras.map((r, i) => ({ i, t: r[0], x: r[1], p: r[2], m: r[3], d: r[4].split(" ") }));
    c.ce = c.ce.map((a, i) => q["c:" + id + "." + i] = { k: "c:" + id + "." + i, tipo: "ce", casa: id, r: a[0] - 1, n: 1, e: a[2], ok: a[1] === "C", pq: a[3] }); c.op = c.op.map((a, i) => q["q:" + id + "." + i] = { k: "q:" + id + "." + i, tipo: "op", casa: id, r: a[0] - 1, n: a[1], e: a[2], o: a[3], ok: a[4], p: a[5] }); };
  /* referência legível: "66§9IV" vira "art. 66, § 9º, IV" */
  D.ref = d => { let lc = ""; if (d.startsWith("214:")) { lc = " da LC 214/2025"; d = d.slice(4); } const m = d.match(/^(\d+(?:-G)?)(?:(§\d+|pú))?([IVX]+)?([a-h])?$/); if (!m) return "art. " + d; let s = "art. " + m[1]; if (m[2]) s += m[2] === "pú" ? ", parágrafo único" : ", § " + m[2].slice(1) + (+m[2].slice(1) < 10 ? "º" : ""); if (m[3]) s += ", " + m[3]; if (m[4]) s += ", " + m[4]; return s + lc; };
  D.refs = l => { const r = l.map(D.ref); return r.length > 1 ? r.slice(0, -1).join("; ") + " e " + r[r.length - 1] : r[0]; };
  /* marcas do texto: ==marca-texto==, **negrito**, _letra da lei_ */
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  D.fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/==(.+?)==/g, "<mark>$1</mark>").replace(/(^|[\s(])_(.+?)_(?=[\s.,;:)]|$)/g, "$1<i>$2</i>"); D.esc = esc;
  D.da = (casa, regra) => Object.values(q).filter(x => x.casa === casa && (regra == null || x.r === regra)); D.mistura = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[l[i], l[j]] = [l[j], l[i]]; } return l; };
  /* cor viva (sobre a noite) e cor de esmalte (sobre o mármore) de cada casa */
  D.cor = { aries: ["#ff5322", "#a10f1a"], touro: ["#ffa812", "#8a3f08"], gemeos: ["#a75cff", "#4a1a90"], cancer: ["#58cfff", "#0c4f80"], leao: ["#ffc814", "#b23805"], virgem: ["#6dff8c", "#15703a"], libra: ["#27e6bd", "#0c6a5d"], escorpiao: ["#ff2a58", "#86063c"], sagitario: ["#4488ff", "#1038a0"], capricornio: ["#9db7ff", "#2f4170"], aquario: ["#22ccff", "#0867a8"], peixes: ["#ff66c8", "#9c1a73"], salao: ["#ffe7a3", "#7a5200"] };
  return D;
})();
