/* O motor contábil: um diário de verdade. Todo número das demonstrações nasce de lançamentos com débito e crédito,
   e cada linha sabe dizer de que fatos veio. */
window.Modelo = (() => {
  /* conta: [nome, grupo, natureza, mãe da retificadora] */
  const PLANO = {
    bancos: ["Bancos", "AC", "D"], clientes: ["Clientes", "AC", "D"], pecld: ["Perdas estimadas (PECLD)", "AC", "C", "clientes"], estoques: ["Estoques", "AC", "D"], icmsrec: ["ICMS a recuperar", "AC", "D"], segant: ["Seguros a apropriar", "AC", "D"], adiforn: ["Adiantamento a fornecedores", "AC", "D"],
    ird: ["IR diferido ativo", "RLP", "D"], emprdir: ["Empréstimos a diretores", "RLP", "D"], invest: ["Investimentos", "INV", "D"], terrenos: ["Terrenos", "IMO", "D"], maquinas: ["Máquinas", "IMO", "D"], dep: ["Depreciação acumulada", "IMO", "C", "maquinas"], marcas: ["Marcas", "INT", "D"],
    forn: ["Fornecedores", "PC", "C"], salpag: ["Salários a pagar", "PC", "C"], inss: ["INSS a recolher", "PC", "C"], icmspag: ["ICMS a recolher", "PC", "C"], irpag: ["IR e CSLL a pagar", "PC", "C"], adicli: ["Adiantamento de clientes", "PC", "C"], jurpag: ["Juros a pagar", "PC", "C"], emprcp: ["Empréstimos (curto prazo)", "PC", "C"], divpag: ["Dividendos a pagar", "PC", "C"],
    emprlp: ["Empréstimos (longo prazo)", "PNC", "C"], provis: ["Provisões trabalhistas", "PNC", "C"],
    capital: ["Capital social", "PL", "C"], legal: ["Reserva legal", "PL", "C"], retencao: ["Reserva de retenção", "PL", "C"], lucac: ["Lucros acumulados", "PL", "C"], tesouraria: ["Ações em tesouraria", "PL", "D", "capital"],
    receita: ["Receita de vendas", "REC", "C"], icmsv: ["ICMS sobre vendas", "DED", "D"], cmv: ["CMV", "CUS", "D"], dpecld: ["Despesa com PECLD", "VEN", "D"], dpess: ["Despesa de pessoal", "ADM", "D"], dseg: ["Despesa de seguros", "ADM", "D"], ddep: ["Despesa de depreciação", "ADM", "D"], daluguel: ["Despesa de aluguel", "ADM", "D"], dprov: ["Despesa com provisões", "OUT", "D"], mep: ["Equivalência patrimonial", "OUT", "C"], ganho: ["Ganho na venda de máquina", "OUT", "C"], perda: ["Perda na venda de máquina", "OUT", "D"], djur: ["Despesa de juros", "FIN", "D"], recfin: ["Receita financeira", "FIN", "C"], dir: ["Despesa de IR e CSLL", "IRL", "D"]
  };
  const ATIVO = ["AC", "RLP", "INV", "IMO", "INT"], PASS = ["PC", "PNC"], RES = ["REC", "DED", "CUS", "VEN", "ADM", "OUT", "FIN", "IRL"], NOME = { AC: "Ativo circulante", RLP: "Realizável a longo prazo", INV: "Investimentos", IMO: "Imobilizado", INT: "Intangível", PC: "Passivo circulante", PNC: "Passivo não circulante", PL: "Patrimônio líquido" };
  const lado = c => { const g = PLANO[c][1]; return ATIVO.includes(g) ? "A" : PASS.includes(g) ? "P" : g === "PL" ? "L" : PLANO[c][2] === "C" ? "R" : "D"; };
  const r2 = v => Math.round(v * 100) / 100;

  /* um livro: guarda os fatos e responde saldos, demonstrações e origem de cada número.
     fato: { t, l: [["D"|"C", conta, valor], …], cx: [["O"|"I"|"F", rótulo, valor], …], va: { … } } */
  function livro(fatos = []) {
    const L = { fatos: [] };
    L.lanca = f => { const s = f.l.reduce((a, [d, , v]) => a + (d === "D" ? v : -v), 0); if (Math.abs(s) > .005) throw new Error("não fecha: " + f.t + " " + s); L.fatos.push(f); return L; };
    L.desfaz = () => L.fatos.pop();
    /* saldo no lado natural da conta */
    L.saldo = (c, ate = 1e9) => { const n = PLANO[c][2]; let s = 0; L.fatos.forEach((f, i) => { if (i < ate) f.l.forEach(([d, k, v]) => { if (k === c) s += d === n ? v : -v; }); }); return r2(s); };
    /* valor com o sinal do grupo: retificadora vem negativa */
    L.valor = c => { const g = PLANO[c][1], n = PLANO[c][2], pos = ATIVO.includes(g) ? "D" : "C"; return n === pos ? L.saldo(c) : -L.saldo(c); };
    L.contas = g => Object.keys(PLANO).filter(c => PLANO[c][1] === g && L.fatos.some(f => f.l.some(x => x[1] === c)));
    L.grupo = (...gs) => r2(gs.reduce((s, g) => s + L.contas(g).reduce((a, c) => a + L.valor(c), 0), 0));
    L.razao = c => { const d = [], k = []; L.fatos.forEach((f, i) => f.l.forEach(([s, x, v]) => { if (x === c) (s === "D" ? d : k).push([v, i]); })); return { d, k, saldo: L.saldo(c), nat: PLANO[c][2] }; };
    L.origem = cs => L.fatos.map((f, i) => { const v = f.l.reduce((s, [d, c, x]) => cs.includes(c) ? s + (d === (ATIVO.includes(PLANO[c][1]) ? "D" : "C") ? x : -x) : s, 0); return [i, r2(v)]; }).filter(x => x[1]);
    /* antes do encerramento o resultado vive nas contas de receita e despesa; depois, dentro do PL */
    L.dre = () => { const enc = L.fatos.filter(f => !f.enc), s = livroSem(enc), g = k => s.grupo(k); const rb = g("REC"), ded = g("DED"), rl = r2(rb + ded), cmv = g("CUS"), lb = r2(rl + cmv), ven = g("VEN"), adm = g("ADM"), out = g("OUT"), op = r2(lb + ven + adm + out), fin = g("FIN"), lair = r2(op + fin), ir = g("IRL"), ll = r2(lair + ir), dep = s.valor("ddep"); return { rb, ded, rl, cmv, lb, ven, adm, out, op, fin, lair, ir, ll, dep, ebitda: r2(op - dep), s }; };
    L.bp = () => { const a = L.grupo(...ATIVO), p = L.grupo(...PASS), pl = L.grupo("PL"), res = L.grupo(...RES); return { a, p, pl: r2(pl + res), plc: pl, res, ac: L.grupo("AC"), anc: L.grupo("RLP", "INV", "IMO", "INT"), pc: L.grupo("PC"), pnc: L.grupo("PNC") }; };
    L.dfc = () => { const o = { O: [], I: [], F: [] }; L.fatos.forEach((f, i) => (f.cx || []).forEach(([k, t, v]) => { const j = o[k].find(x => x[0] === t); if (j) { j[1] = r2(j[1] + v); j[2].push(i); } else o[k].push([t, v, [i]]); })); const s = k => r2(o[k].reduce((a, x) => a + x[1], 0)); return { o, O: s("O"), I: s("I"), F: s("F"), total: r2(s("O") + s("I") + s("F")) }; };
    fatos.forEach(L.lanca); return L;
  }
  const livroSem = f => livro(f);

  /* encerramento: zera receitas e despesas contra Lucros acumulados */
  const encerra = L => { const l = []; let s = 0; Object.keys(PLANO).filter(c => RES.includes(PLANO[c][1])).forEach(c => { const v = L.saldo(c); if (!v) return; const n = PLANO[c][2], inv = n === "D" ? "C" : "D"; l.push(v > 0 ? [inv, c, v] : [n, c, -v]); s += (n === "C" ? 1 : -1) * v; }); s = r2(s); if (s) l.push(s > 0 ? ["C", "lucac", s] : ["D", "lucac", -s]); return { t: "Encerramento do resultado", l, enc: 1, lucro: s }; };

  /* ---- investimentos ---- */
  const vp = (v, i, t) => v / (1 + i) ** t, vpl = (f, i) => f.reduce((s, v, t) => s + vp(v, i, t), 0);
  function tir(f) { const g = i => vpl(f, i); let a = -.95, b = 10; if (g(a) * g(b) > 0) return null; for (let k = 0; k < 120; k++) { const m = (a + b) / 2; if (g(a) * g(m) <= 0) b = m; else a = m; } return (a + b) / 2; }
  function payback(f, i = 0) { let s = f[0]; for (let t = 1; t < f.length; t++) { const v = vp(f[t], i, t); if (s + v >= -1e-9) return t - 1 + (v > 0 ? -s / v : 0); s += v; } return null; }
  const il = (f, i) => f.slice(1).reduce((s, v, t) => s + vp(v, i, t + 1), 0) / -f[0];

  return { PLANO, ATIVO, PASS, RES, NOME, lado, livro, encerra, r2, vp, vpl, tir, payback, il };
})();
