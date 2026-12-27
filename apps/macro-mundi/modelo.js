/* A economia-modelo: um país pequeno (IS-LM-BP + OA-DA) que responde às políticas. Valores em bilhões; juros e inflação em %.
   Ponto de partida: Y = 1.000, i = 5%, câmbio R$ 5,00, comércio externo zerado, produto igual ao potencial. */
window.Modelo = (() => {
  const c = .75, t = .2, C0 = 50, I0 = 210, b = 10, G0 = 190, X0 = 120, m = .12, ex = .8, em = .7, kY = .25, h = 10, M0 = 200, IE = 5, YP = 1000, DIV = 600, PIE = 3, UN = 8, E0 = 5, OA = .25;
  const novo = () => ({ G: 0, T: 0, M: 0, E: 0, barra: 0, X: 0, ie: 0, conf: 0, custo: 0, regime: "fechada", mob: "perf", prazo: "curto", caso: "normal" });
  const acha = (f, a, z) => { const fa = f(a) > 0; for (let i = 0; i < 60; i++) { const q = (a + z) / 2; if (f(q) > 0 === fa) a = q; else z = q; } return (a + z) / 2; };
  /* faixa de cada controle; com capital preso e câmbio fixo o ajuste recai todo na renda, por isso os choques ficam menores */
  const faixa = p => { const x = p.regime === "fixo" && p.mob === "nula"; return { G: [-40, 40, 5], T: [-40, 40, 5], M: [-30, 30, 5], E: x ? [-8, 8, 2] : [-20, 20, 5], barra: [0, x ? 10 : 30, 5], X: x ? [-10, 10, 5] : [-30, 30, 5], ie: [-2, 2, .5], conf: [-40, 40, 5], custo: [-10, 20, 5] }; };

  function resolve(p) {
    const aberta = p.regime !== "fechada", fixo = p.regime === "fixo", caso = aberta ? "normal" : p.caso, i0 = caso === "armadilha" ? .5 : 5, bI = caso === "isvertical" ? 0 : b, base = I0 - b * 5 + bI * i0, yp = caso === "armadilha" ? 1080 : YP, ie = IE + p.ie, En = 1 + p.E / 100, k0 = (caso === "classico" ? kY * 1000 : M0) + p.M, f = { nula: 0, imp: 15, perf: Infinity }[p.mob], G = G0 + p.G, oa0 = 1 + p.custo * .005;
    const Cons = Y => C0 + c * (Y - t * Y - p.T), Inv = i => base - bI * i + p.conf, Exp = e => X0 * e ** ex + p.X, Imp = (Y, e) => Math.max(0, m * Y * e ** -em - p.barra), NX = (Y, e) => aberta ? Exp(e) - Imp(Y, e) : 0, DA = (Y, i, e) => Cons(Y) + Inv(i) + G + NX(Y, e);
    const isY = (i, e) => acha(Y => DA(Y, i, e) - Y, 0, 4000), isI = (Y, e) => bI ? (Cons(Y) + base + p.conf + G + NX(Y, e) - Y) / bI : NaN, lmI = (Y, M) => caso === "armadilha" ? i0 : (kY * Y - M) / h;
    /* demanda agregada: renda, juro, câmbio real e moeda real para um dado nível de preços */
    const demanda = P => {
      const Mr = k0 / P, islm = e => { if (caso === "armadilha") return [isY(i0, e), i0]; if (caso === "classico") return [Mr / kY, isI(Mr / kY, e)]; const y = acha(Y => DA(Y, lmI(Y, Mr), e) - Y, 0, 4000); return [y, lmI(y, Mr)]; }; let Y, i, e = 1;
      if (!aberta) { [Y, i] = islm(1); return { Y, i, e, M: Mr, Mr }; }
      if (!fixo) { if (f === Infinity) { i = ie; Y = (Mr + h * i) / kY; e = acha(q => DA(Y, i, q) - Y, .2, 4); } else { e = acha(q => { const [y, j] = islm(q); return NX(y, q) + f * (j - ie); }, .2, 4); [Y, i] = islm(e); } return { Y, i, e, M: Mr, Mr }; }
      e = En / P; if (f === Infinity) { i = ie; Y = isY(i, e); } else { Y = f ? acha(y => NX(y, e) + f * (isI(y, e) - ie), 200, 2500) : acha(y => NX(y, e), 200, 2500); i = isI(Y, e); } return { Y, i, e, M: kY * Y - h * i, Mr };
    };
    const longo = p.prazo === "longo" && caso === "normal", P = longo ? acha(q => demanda(q).Y - yp, .3, 3) : acha(q => { const y = demanda(q).Y; return oa0 + OA * (y - yp) / yp - q; }, .5, 2), { Y, i, e, M, Mr } = demanda(P);
    const X = aberta ? Exp(e) : 0, Mi = aberta ? Imp(Y, e) : 0, CO = Cons(Y), IN = Inv(i), Tr = t * Y + p.T, prim = Tr - G, jur = DIV * i / 100, nom = prim - jur, hiato = (Y - yp) / yp * 100, Enom = fixo ? En : e * P;
    return { Y, i, e, E: E0 * Enom, P, M, Mr, C: CO, I: IN, G, X, Mi, nx: X - Mi, T: Tr, prim, jur, nom, div: (DIV - nom) / Y * 100, inf: PIE + (P - 1) * 100 + (aberta ? .1 * (Enom - 1) * 100 : 0), u: Math.max(1, UN - hiato * .5), hiato, yp, Se: Mi - X, res: fixo ? (M - Mr) * P : 0, aberta, f, ie, caso,
      /* curvas para os gráficos: i em função de Y, e Y em função de P */
      is: Y => bI ? isI(Y, e) : null, isv: bI ? null : Y, lm: Y => lmI(Y, M), lmPol: Y => lmI(Y, Mr), lmv: caso === "classico" ? Y : null, bp: Y => !aberta || !f ? null : f === Infinity ? ie : ie - NX(Y, e) / f, bpv: aberta && !f ? Y : null, da: q => demanda(q).Y, oa: y => (longo ? P : oa0) + OA * (y - yp) / yp };
  }

  /* o caminho do efeito, passo a passo, na ordem em que uma questão cobraria */
  function cadeia(p, r, r0) {
    const fim = r; if (p.prazo === "longo") r = resolve({ ...p, prazo: "curto" });
    const perf = p.mob === "perf", nula = p.mob === "nula", fx = p.regime === "fixo", fl = p.regime === "flutuante", fe = p.regime === "fechada", l = [], alav = [["G", p.G], ["T", p.T], ["M", p.M * 1.2], ["E", fx ? p.E * 3 : 0], ["barra", fe ? 0 : p.barra], ["X", fe ? 0 : p.X], ["ie", fe ? 0 : p.ie * 12], ["conf", p.conf], ["custo", p.custo * 3]].filter(a => a[1]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    if (!alav.length) return { l: [], n: 0 }; const [q, v] = alav[0], up = v > 0, s = (x, a = up) => x + (a ? " ↑" : " ↓"), dir = a => a ? "direita" : "esquerda", vai = (x, a, b, eps) => x + (a - b > eps ? " ↑" : a - b < -eps ? " ↓" : /ões/.test(x) ? " iguais" : " igual"), renda = () => vai("Renda", r.Y, r0.Y, 1.5), nx = () => vai("Exportações líquidas", r.nx, r0.nx, .6), dolar = () => vai("Dólar", r.E, r0.E, .02), caso = fe ? p.caso : "normal", tende = a => a ? "Juro tende a subir" : "Juro tende a cair", entra = a => a ? "Entra dólar" : "Sai dólar", bc = a => a ? "BC compra dólar e emite reais" : "BC vende reservas e recolhe reais";
    if (["G", "T", "conf", "X", "barra"].includes(q)) {
      const mais = q === "T" ? !up : up; l.push({ G: s("Gasto do governo"), T: s("Tributos"), conf: s("Confiança e investimento"), X: s("Exportações, puxadas de fora"), barra: "Barreira: importações ↓" }[q]); if (q === "T") l.push(s("Renda disponível e consumo", mais)); l.push(`IS vai para a ${dir(mais)}`);
      if (caso === "armadilha") l.push("Juro parado no piso", s("Renda, com efeito cheio", mais)); else if (caso === "classico") l.push(s("Juro", mais), s("Investimento privado, na mesma medida", !mais), "Renda igual"); else if (caso === "isvertical") l.push(s("Renda", mais), s("Juro", mais), "Investimento não reage ao juro");
      else if (fe) l.push(s("Renda", mais), s("Procura por moeda", mais), s("Juro", mais), q === "conf" ? "Juro devolve parte do efeito" : s("Investimento privado", !mais)); else if (fx && perf) l.push(tende(mais), entra(mais), bc(mais), `LM vai para a ${dir(mais)}`, s("Renda, com efeito cheio", mais));
      else if (fl && perf || fl && ["X", "barra"].includes(q)) l.push(...(perf ? [tende(mais)] : []), entra(mais), mais ? "Real se valoriza" : "Real se desvaloriza", s("Exportações líquidas voltam ao que eram:", !mais).replace(/ [↑↓]$/, "").replace(/:$/, ""), "IS volta ao lugar", "Renda igual");
      else if (fx && nula && ["X", "barra"].includes(q)) l.push(entra(mais), bc(mais), `LM vai para a ${dir(mais)}`, s("Renda, até a importação alcançar", mais)); else if (fx && nula) l.push(mais ? "Renda e importação tentam subir" : "Renda e importação tentam cair", mais ? "Falta dólar" : "Sobra dólar", bc(!mais), "Renda presa ao comércio externo");
      else l.push(renda(), vai("Juro", r.i, r0.i, .05), fx ? (r.res > 0 ? "BC compra dólar: moeda ↑" : "BC vende dólar: moeda ↓") : dolar(), nx());
      if (fl && perf && !["X", "barra"].includes(q)) l[l.indexOf("Exportações líquidas voltam ao que eram")] = s("Exportações líquidas", !mais);
    } else if (q === "M") {
      l.push(up ? "BC compra títulos: moeda ↑" : "BC vende títulos: moeda ↓"); if (caso === "armadilha") l.push("O público guarda tudo", "Juro parado no piso", "Renda igual"); else if (caso === "isvertical") l.push(s("Juro", !up), "Investimento não reage", "Renda igual");
      else if (fe) l.push(`LM vai para a ${dir(up)}`, s("Juro", !up), s("Investimento", up), s("Renda", up)); else if (fx) l.push(tende(!up), entra(!up), bc(!up), "LM volta ao lugar", "Renda igual");
      else l.push(tende(!up), nula ? s("Renda e importação") : entra(!up), s("Dólar"), ...(nula ? [] : [s("Exportações líquidas")]), `IS vai para a ${dir(up)}`, renda());
    } else if (q === "E") l.push(up ? "Governo desvaloriza o real" : "Governo valoriza o real", s("Exportações"), s("Importações", !up), `IS vai para a ${dir(up)}`, bc(up), s("Renda e preços"));
    else if (q === "ie") l.push(s("Juro lá fora"), ...(nula ? ["Capital preso não se move", "Nada muda aqui"] : [entra(!up), ...(fx ? [bc(!up), s("Juro aqui"), s("Investimento e renda", !up)] : [s("Dólar"), s("Exportações líquidas"), s("Renda, no modelo")])]));
    else if (q === "custo") l.push(up ? "Insumo caro: custo ↑" : "Insumo barato: custo ↓", `OA vai para a ${dir(!up)}`, s("Preços"), fx ? s("Câmbio real e exportações líquidas", !up) : s("Moeda real (M/P)", !up), s("Renda", !up), ...(p.prazo === "longo" ? [] : [up ? "Estagflação" : "Mais renda com menos inflação"]));
    if (p.prazo === "longo" && caso === "normal" && q !== "custo") l.push(Math.abs(fim.P - r0.P) < .004 ? "Preços iguais" : fim.P > r0.P ? "Preços ↑" : "Preços ↓", "Renda no potencial"); if (p.prazo === "longo" && q === "custo") l.push("Com o tempo, renda no potencial"); return { l, n: alav.length, q };
  }
  return { novo, resolve, cadeia, faixa, base: q => resolve({ ...novo(), ...q }), E0, YP };
})();
