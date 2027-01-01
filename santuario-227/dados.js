/* Junta as doze casas, dá uma chave a cada pergunta e liga cada regra ao trecho da lei. */
window.D = (() => {
  const casas = [], por = {}, q = {}; const D = { casas, por, q };
  window.CASA = (id, c) => { c.id = id; casas.push(c); por[id] = c; c.regras = c.regras.map((r, i) => ({ i, t: r[0], x: r[1], p: r[2], m: r[3], d: r[4].split(" ") }));
    c.ce = c.ce.map((a, i) => q["c:" + id + "." + i] = { k: "c:" + id + "." + i, tipo: "ce", casa: id, r: a[0] - 1, n: 1, e: a[2], ok: a[1] === "C", pq: a[3] }); c.op = c.op.map((a, i) => q["q:" + id + "." + i] = { k: "q:" + id + "." + i, tipo: "op", casa: id, r: a[0] - 1, n: a[1], e: a[2], o: a[3], ok: a[4], p: a[5] }); };
  /* "214:323-G§1" vira ["214:", "323-G", "§1"]; sem prefixo é a LC 227 */
  D.parte = d => { const [, l, a, r] = d.match(/^(\d+:)?(\d+(?:-[A-Z])?)(.*)$/); return [l || "", a, r]; }; const LEIS = { "": "LC 227/2026", "214:": "LC 214/2025", "70235:": "Decreto 70.235/1972" }; D.lei = l => LEIS[l];
  /* rótulos: "5-A" vira "5º-A"; "§9IV" vira "§ 9º, IV" */
  const ord = n => n + (+n < 10 ? "º" : ""), RO = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI"], e = l => l.length > 1 ? l.slice(0, -1).join(", ") + " e " + l[l.length - 1] : l[0], faixa = (l, f) => l.length > 2 && l.every((n, i) => !i || n === l[i - 1] + 1) ? f(l[0]) + " a " + f(l[l.length - 1]) : e(l.map(f));
  D.art = a => a.replace(/^\d+/, n => ord(n)); const corta = r => { const m = r.match(/^(?:§(\d+)|(pú))?([IVX]+)?([a-h])?$/); if (!m) throw Error("dispositivo mal escrito: " + r); return { p: m[1] ? +m[1] : m[2] ? "pú" : 0, i: m[3] || "", a: m[4] || "" }; };
  const par = p => p === "pú" ? "parágrafo único" : p ? "§ " + ord(p) : ""; D.trecho = r => { const c = corta(r); return [par(c.p), c.i, c.a].filter(Boolean).join(", ") || "caput"; };
  /* um artigo e os trechos dele: caput com parágrafo único, ou com dois parágrafos ou mais, é o artigo inteiro */
  const artigo = ({ a, t }) => { const c = t.map(corta), cap = c.some(x => !x.p && !x.i), nome = "art. " + D.art(a), res = c.filter(x => x.p || x.i); if (!res.length || (cap && (res.length > 1 || res[0].p === "pú"))) return nome; const s = cap ? ["caput"] : [], ps = [...new Set(res.map(x => x.p))].sort((x, y) => x - y), lim = []; for (const p of ps) { const m = res.filter(x => x.p === p), is = [...new Set(m.map(x => x.i))].filter(Boolean); if (p && p !== "pú" && !is.length) lim.push(p); else s.push([par(p), is.length && !(p && m.some(x => !x.i)) && (m.some(x => x.a) ? m.map(x => x.i + (x.a ? ", " + x.a : "")).join(", ") : faixa(is.map(x => RO.indexOf(x)).sort((x, y) => x - y), k => RO[k]))].filter(Boolean).join(", ")); } if (lim.length) s.push(lim.length > 1 ? "§§ " + faixa(lim, ord) : par(lim[0])); return nome + ", " + e(s); };
  /* referência legível: ["66§9IV", "66§10"] vira "art. 66, § 9º, IV e § 10". As outras leis vão com o nome na frente; com n, a LC 227 também leva o dela. */
  D.refs = (l, n) => { const g = []; for (const d of l) { const [lei, a, r] = D.parte(d); let x = g.find(z => z.lei === lei); if (!x) g.push(x = { lei, a: [] }); let y = x.a.find(z => z.a === a); if (!y) x.a.push(y = { a, t: [] }); y.t.push(r); }
    return g.map(x => { const as = x.a.slice().sort((p, q) => parseInt(p.a) - parseInt(q.a) || p.a.localeCompare(q.a)), nums = as.map(y => +y.a), t = as.length > 3 && nums.every((k, i) => k && (!i || k === nums[i - 1] + 1)) ? `arts. ${nums[0]} a ${nums[nums.length - 1]}` : (q => q.length > 1 && q.every(z => !z.includes(",")) ? "arts. " + e(q.map(z => z.slice(5))) : q.join("; "))(as.map(artigo)); return x.lei ? LEIS[x.lei] + ", " + t : n ? t + ", LC 227/2026" : t; }).join("; "); };
  /* um dispositivo cobre a si mesmo e o que está logo abaixo: 55 cobre caput e incisos, 62§6 cobre o parágrafo e os incisos dele, 76II cobre as alíneas */
  D.cobre = (t, id) => { if (id === t) return true; if (!id.startsWith(t)) return false; const r = id.slice(t.length); return /^\d+(-[A-Z])?$|§\d+$|pú$/.test(t) ? /^[IVX]+[a-h]?$/.test(r) : /^[a-h]$/.test(r); };
  /* marcas do texto: ==marca-texto==, **negrito**, _letra da lei_ */
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  D.fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/==(.+?)==/g, "<mark>$1</mark>").replace(/(^|[\s(])_(.+?)_(?=[\s.,;:)]|$)/g, "$1<i>$2</i>"); D.esc = esc;
  D.da = (casa, regra) => Object.values(q).filter(x => x.casa === casa && (regra == null || x.r === regra)); D.mistura = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[l[i], l[j]] = [l[j], l[i]]; } return l; };
  /* cor viva (sobre a noite) e cor de esmalte (sobre o mármore) de cada casa */
  D.cor = { aries: ["#ff5322", "#a10f1a"], touro: ["#ffa812", "#8a3f08"], gemeos: ["#a75cff", "#4a1a90"], cancer: ["#58cfff", "#0c4f80"], leao: ["#ffc814", "#b23805"], virgem: ["#6dff8c", "#15703a"], libra: ["#27e6bd", "#0c6a5d"], escorpiao: ["#ff2a58", "#86063c"], sagitario: ["#4488ff", "#1038a0"], capricornio: ["#9db7ff", "#2f4170"], aquario: ["#22ccff", "#0867a8"], peixes: ["#ff66c8", "#9c1a73"], salao: ["#ffe7a3", "#7a5200"] };
  return D;
})();
