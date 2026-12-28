/* Bancadas do laboratório: controles, conta e blocos. */
window.BANCADAS = ({ n, n0, P, faixa, escolha, COR }) => {
  const b = (v, cor, t) => ({ v: Math.max(0, v), cor, t: t === undefined ? n0(v) : t });
  const col = (nome, ...blocos) => ({ nome, blocos });
  const anos = v => n0(v) + " anos", dias = v => n0(v) + " dias", pc = v => P(v);
  const seq = q => Array.from({ length: q }, (_, i) => i + 1);
  return [
    { id: "estoque", t: "PEPS ou média?", r: "estoque", f: "O preço mudou. Quanto saiu e quanto ficou?", caso: "estoque",
      campos: [faixa("q1", "Estoque inicial (unidades)", 10, 50, 10, 20, n0), faixa("p1", "Custo de cada uma no início", 2, 20, 1, 5, n0), faixa("q2", "Compra (unidades)", 10, 50, 10, 20, n0), faixa("p2", "Custo de cada uma na compra", 2, 20, 1, 9, n0), faixa("v", "Venda (unidades)", 5, 100, 5, 25, n0)],
      calc: ({ q1, p1, q2, p2, v }) => {
        const q = Math.min(v, q1 + q2), disp = q1 * p1 + q2 * p2, peps = Math.min(q, q1) * p1 + Math.max(0, q - q1) * p2, med = q * disp / (q1 + q2), dif = med - peps;
        const tendencia = p2 > p1 ? "Preço subindo: o PEPS baixa o custo antigo, mais barato. O lucro fica maior." : p2 < p1 ? "Preço caindo: o PEPS baixa o custo antigo, mais caro. O lucro fica menor." : "Preço parado: os dois métodos dão o mesmo valor.";
        return { cols: [col("PEPS", b(disp - peps, COR.A, "estoque final"), b(peps, COR.D, "CMV")), col("Média", b(disp - med, COR.A, "estoque final"), b(med, COR.D, "CMV"))],
          linhas: [["CMV no PEPS", n(peps), 1], ["CMV na média", n(med)], ["Estoque final no PEPS", n(disp - peps)], ["Estoque final na média", n(disp - med)], ["Lucro do PEPS menos o da média", n(dif)]],
          nota: (v > q1 + q2 ? "Só há " + n0(q1 + q2) + " unidades, então vende tudo. " : "") + (q === q1 + q2 ? "Vendendo tudo, os dois métodos dão o mesmo CMV." : tendencia) };
      } },
    { id: "vrl", t: "Custo ou realizável?", r: "estoque", f: "O estoque fica pelo menor", caso: "vrl",
      campos: [faixa("c", "Custo no estoque", 200, 800, 10, 460, n0), faixa("p", "Preço de venda estimado", 300, 900, 10, 500, n0), faixa("t", "Custo para terminar", 0, 100, 10, 30, n0), faixa("d", "Custo para vender", 0, 150, 10, 50, n0)],
      calc: ({ c, p, t, d }) => {
        const vrl = p - t - d, fica = Math.min(c, vrl), perda = c - fica;
        return { cols: [col("Preço de venda", b(vrl, COR.A, "realizável"), b(t, COR.S, "terminar"), b(d, COR.D, "vender")), col("Custo", b(c, COR.C)), col("No balanço", b(fica, COR.A), b(perda, COR.D, "perda"))], teto: 900,
          linhas: [["Valor realizável líquido", n0(vrl)], ["Custo", n0(c)], ["Estoque fica por", n0(fica), 1], ["Perda no resultado", n0(perda)]],
          nota: perda > 0 ? "O realizável ficou abaixo do custo. A diferença vira perda no resultado." : "O custo é o menor. Nada muda: ganho não se registra antes da venda." };
      } },
    { id: "pecld", t: "Complementa ou reverte?", r: "caixa", f: "Perda esperada com clientes", caso: "pecld",
      campos: [faixa("c", "Clientes a receber", 5000, 30000, 1000, 20000, n0), faixa("p", "Perda esperada", 1, 10, 1, 3, pc), faixa("s", "Saldo que sobrou da estimativa", 0, 1500, 50, 200, n0)],
      calc: ({ c, p, s }) => {
        const nec = c * p / 100, aj = nec - s;
        return { cols: [col("Já tinha", b(s, COR.C)), col("Precisa ter", b(nec, COR.S)), col(aj >= 0 ? "Complemento" : "Reversão", b(Math.abs(aj), aj >= 0 ? COR.D : COR.R))],
          linhas: [["Saldo necessário", n0(nec)], ["Saldo que já havia", n0(s)], [aj > 0 ? "Despesa do ajuste" : aj < 0 ? "Receita da reversão" : "Ajuste", n0(Math.abs(aj)), 1], ["Clientes líquidos", n0(c - nec)]],
          nota: aj > 0 ? "Falta saldo. Só a diferença vira despesa, não a estimativa inteira." : aj < 0 ? "Sobrou saldo. A sobra é revertida como receita." : "O saldo já é o necessário. Não há lançamento." };
      } },
    { id: "avp", t: "Venda a prazo por dentro", r: "caixa", f: "Separe a venda do juro", caso: "desconto",
      campos: [faixa("f", "Preço a prazo", 1000, 10000, 100, 6600, n0), faixa("i", "Juro ao ano", 1, 20, 1, 10, pc), faixa("a", "Anos para receber", 1, 5, 1, 2, v => v === 1 ? "1 ano" : anos(v))],
      calc: ({ f, i, a }) => {
        const vp = f / (1 + i / 100) ** a;
        return { cols: [col("Hoje", b(vp, COR.A, "valor presente")), ...seq(a).map(k => col("Ano " + k, b(vp, COR.A), b(vp * ((1 + i / 100) ** k - 1), COR.R, "juros somados")))],
          linhas: [["Receita de vendas hoje", n(vp), 1], ["Receita financeira no 1º ano", n(vp * i / 100)], ["Receita financeira total", n(f - vp)], ["Cliente paga no fim", n0(f)]],
          nota: "O azul é a venda. O verde é o juro, que vira receita financeira com o tempo. Mais prazo ou mais juro, menor a venda." };
      } },
    { id: "depreciacao", t: "Três jeitos de depreciar", r: "imob", f: "Valor contábil ano a ano", caso: "maquina",
      campos: [faixa("c", "Custo da máquina", 1000, 10000, 500, 5000, n0), faixa("r", "Valor residual", 0, 900, 100, 500, n0), faixa("v", "Vida útil", 3, 6, 1, 5, anos), escolha("m", "Método", [["Linha reta", 0], ["Saldo decrescente", 1], ["Soma dos dígitos", 2]], 0)],
      calc: ({ c, r, v, m }) => {
        let vc = c; const d = [], fim = [];
        for (const k of seq(v)) {
          const q = m === 0 ? (c - r) / v : m === 1 ? Math.min(vc * 2 / v, vc - r) : (c - r) * (v - k + 1) / (v * (v + 1) / 2);
          d.push(q); vc -= q; fim.push(vc);
        }
        const notas = ["Linha reta: a mesma parcela todo ano.", "Saldo decrescente: taxa em dobro sobre o valor contábil, sem passar do residual. Começa forte." + (vc > r + .01 ? " Aqui ainda sobra valor acima do residual." : ""), "Soma dos dígitos: o 1º ano leva a maior fração e ela cai até o fim."];
        return { cols: seq(v).map(k => col("Ano " + k, b(fim[k - 1], COR.A), b(d[k - 1], COR.D))), teto: c,
          linhas: [["Depreciação no ano 1", n(d[0]), 1], ["Depreciação no último ano", n(d[v - 1])], ["Depreciação acumulada", n(c - vc)], ["Valor contábil no fim", n(vc)]],
          nota: notas[m] };
      } },
    { id: "impairment", t: "O teto do ativo", r: "intang", f: "Quanto o ativo ainda recupera", caso: "impairment",
      campos: [faixa("c", "Valor contábil", 200, 900, 10, 500, n0), faixa("u", "Valor em uso", 100, 900, 10, 460, n0), faixa("s", "Valor justo menos despesa de venda", 100, 900, 10, 420, n0)],
      calc: ({ c, u, s }) => {
        const rec = Math.max(u, s), perda = Math.max(0, c - rec);
        return { cols: [col("Contábil", b(c, COR.C)), col("Em uso", b(u, COR.A)), col("Venda líquida", b(s, COR.S)), col("Depois", b(c - perda, COR.A), b(perda, COR.D, "perda"))], teto: 900,
          linhas: [["Recuperável (o maior)", n0(rec)], ["Perda por desvalorização", n0(perda), 1], ["Ativo fica por", n0(c - perda)]],
          nota: perda > 0 ? "O contábil passa do maior entre usar e vender. A diferença é perda no resultado." : "O ativo recupera o que está no papel. Não há perda, e também não há aumento." };
      } },
    { id: "mep", t: "O espelho da coligada", r: "invest", f: "Lucro enche, dividendo esvazia", caso: "mep",
      campos: [faixa("p", "Sua participação", 20, 50, 5, 30, pc), faixa("pl", "PL da investida no início", 2000, 10000, 500, 5000, n0), faixa("l", "Lucro ou prejuízo da investida", -1000, 3000, 100, 1000, n0), faixa("d", "Dividendo da investida", 0, 1000, 100, 200, n0)],
      calc: ({ p, pl, l, d }) => {
        const i0 = pl * p / 100, eq = l * p / 100, dv = d * p / 100, fim = i0 + eq - dv;
        return { cols: [col("Início", b(i0, COR.A)), eq >= 0 ? col("Com o lucro", b(i0, COR.A), b(eq, COR.R)) : col("Com o prejuízo", b(i0 + eq, COR.A), b(-eq, COR.D)), col("Após dividendo", b(fim, COR.A), b(dv, COR.C, "virou caixa"))],
          linhas: [["Investimento no início", n0(i0)], [eq >= 0 ? "Receita de equivalência" : "Despesa de equivalência", n0(Math.abs(eq))], ["Dividendo a receber", n0(dv)], ["Investimento no fim", n0(fim), 1]],
          nota: eq < 0 ? "Prejuízo da investida reduz o investimento e vira despesa." : "O lucro aumenta o investimento. O dividendo reduz o investimento e não é receita." };
      } },
    { id: "agio", t: "As fatias do preço", r: "invest", f: "Papel, mais-valia e ágio", caso: "agio",
      campos: [faixa("p", "Fatia comprada", 50, 100, 5, 80, pc), faixa("pl", "PL contábil da comprada", 5000, 12000, 500, 10000, n0), faixa("m", "Valor justo acima do PL", 0, 4000, 250, 1250, n0), faixa("pr", "Preço pago", 2000, 18000, 500, 12000, n0)],
      calc: ({ p, pl, m, pr }) => {
        const papel = pl * p / 100, mais = m * p / 100, vj = papel + mais, ag = pr - vj, justo = col("Valor justo", b(papel, COR.C, "PL contábil"), b(mais, COR.A, "mais-valia"));
        return { cols: ag >= 0 ? [justo, col("Preço pago", b(papel, COR.C, "PL contábil"), b(mais, COR.A, "mais-valia"), b(ag, COR.L, "ágio"))] : [justo, col("Preço pago", b(pr, COR.S)), col("Ganho", b(-ag, COR.R))],
          linhas: [["Fatia do PL contábil", n0(papel)], ["Fatia da mais-valia", n0(mais)], [ag >= 0 ? "Ágio (goodwill)" : "Ganho por compra vantajosa", n0(Math.abs(ag)), 1], ["Investimento no individual", n0(Math.max(pr, vj))]],
          nota: ag > 0 ? "Pagou acima do valor justo da fatia. A sobra é ágio, pela expectativa de lucro." : ag < 0 ? "Pagou abaixo do valor justo. Revise as contas e, se confirmar, é ganho no resultado." : "Pagou exatamente o valor justo. Não há ágio nem ganho." };
      } },
    { id: "divida", t: "Dívida que nasce menor", r: "emprest", f: "Custo de transação e taxa efetiva", caso: "divida",
      campos: [faixa("v", "Valor do contrato", 5000, 20000, 1000, 10000, n0), faixa("c", "Custo de transação", 0, 1000, 100, 400, n0), faixa("i", "Juro do contrato ao ano", 5, 20, 1, 10, pc), faixa("a", "Anos (paga tudo no fim)", 1, 5, 1, 3, v => v === 1 ? "1 ano" : anos(v))],
      calc: ({ v, c, i, a }) => {
        const liq = v - c, total = v * (1 + i / 100) ** a, e = (total / liq) ** (1 / a) - 1;
        return { cols: [col("Dia 1", b(liq, COR.P)), ...seq(a).map(k => col("Ano " + k, b(liq, COR.P), b(liq * ((1 + e) ** k - 1), COR.D, "encargos somados")))],
          linhas: [["Dívida no dia 1", n0(liq)], ["Taxa efetiva ao ano", P(e * 100)], ["Despesa no 1º ano", n(liq * e), 1], ["Total pago no fim", n(total)]],
          nota: c > 0 ? "Entrou menos dinheiro e o total a pagar é o mesmo. Por isso a taxa efetiva passa da taxa do contrato." : "Sem custo de transação, a taxa efetiva é igual à do contrato." };
      } },
    { id: "arrendamento", t: "Aluguel que vira ativo", r: "emprest", f: "Depreciação mais juros", caso: "arrendar",
      campos: [faixa("p", "Parcela por ano (no fim)", 100, 1000, 50, 400, n0), faixa("a", "Prazo do contrato", 2, 5, 1, 3, anos), faixa("i", "Taxa ao ano", 5, 20, 1, 10, pc)],
      calc: ({ p, a, i }) => {
        const t = i / 100, vp = p * (1 - (1 + t) ** -a) / t, dep = vp / a, j = []; let s = vp;
        for (const k of seq(a)) { j.push(s * t); s = s * (1 + t) - p; }
        return { cols: [col("Aluguel", b(p, COR.C)), ...seq(a).map(k => col("Ano " + k, b(dep, COR.D, "depreciação"), b(j[k - 1], COR.S, "juros")))],
          linhas: [["Passivo e direito de uso", n(vp), 1], ["Despesa no 1º ano", n(dep + j[0])], ["Despesa no último ano", n(dep + j[a - 1])], ["Despesa somada no contrato", n(dep * a + j.reduce((x, y) => x + y, 0))]],
          nota: "No começo a despesa passa do aluguel; no fim fica abaixo. A soma dos anos é igual à soma das parcelas." };
      } },
    { id: "dividendo", t: "Para onde vai o lucro", r: "lucros", f: "Reserva legal e dividendo", caso: "lucros",
      campos: [faixa("l", "Lucro líquido", 200, 3000, 100, 2000, n0), faixa("c", "Capital social", 1000, 10000, 500, 1500, n0), faixa("e", "Reserva legal que já existe (% do capital)", 0, 20, 1, 16, pc), escolha("d", "Dividendo no estatuto", [["Omisso", 0], ["25%", 25], ["30%", 30], ["40%", 40]], 0)],
      calc: ({ l, c, e, d }) => {
        const teto = c * .2, ex = c * e / 100, rl = Math.max(0, Math.min(l * .05, teto - ex)), base = l - rl, dv = base * (d || 50) / 100;
        return { cols: [col("Lucro líquido", b(l, COR.R)), col("Destino", b(rl, COR.L, "reserva legal"), b(dv, COR.P, "dividendo"), b(base - dv, COR.C, "sobra"))], teto: 3000,
          linhas: [["Reserva legal que cabe no teto", n(Math.max(0, teto - ex))], ["Reserva legal do ano", n(rl)], ["Base do dividendo", n(base)], ["Dividendo obrigatório", n(dv), 1], ["Sobra para outros destinos", n(base - dv)]],
          nota: (rl < l * .05 - .001 ? "O teto de 20% do capital cortou a reserva legal. " : "A reserva legal levou 5% do lucro. ") + (d ? "Aqui o estatuto aplica o percentual sobre o lucro ajustado." : "Estatuto omisso: metade do lucro ajustado.") };
      } },
    { id: "diferido", t: "Imposto que fica para depois", r: "provis", f: "Ativo ou passivo fiscal diferido", caso: "diferido",
      campos: [escolha("t", "Diferença temporária", [["Dedutível no futuro", 0], ["Tributável no futuro", 1]], 0), faixa("d", "Valor da diferença", 100, 5000, 100, 1000, n0), faixa("a", "Alíquota", 15, 34, 1, 34, pc)],
      calc: ({ t, d, a }) => {
        const v = d * a / 100, nome = t ? "Passivo fiscal diferido" : "Ativo fiscal diferido";
        return { cols: [col("Diferença", b(d, COR.S)), col(t ? "Passivo diferido" : "Ativo diferido", b(v, t ? COR.P : COR.A))], teto: 5000,
          linhas: [["Diferença × alíquota", n0(d) + " × " + P(a)], [nome, n(v), 1], ["No futuro o imposto será", t ? "maior" : "menor"], ["Grupo no balanço", "não circulante"]],
          nota: t ? "O fisco só tributa depois. A empresa vai pagar mais lá na frente, então deve: passivo." : "O fisco só aceita a despesa depois. A empresa vai abater lá na frente: ativo, se houver lucro provável." };
      } },
    { id: "imposto", t: "ICMS que vai e volta", r: "tributos", f: "Crédito na compra, débito na venda", caso: "vender",
      campos: [faixa("c", "Compra (nota com ICMS)", 500, 5000, 100, 1000, n0), faixa("m", "Acréscimo no preço de venda", 0, 100, 5, 50, pc), escolha("a", "Alíquota do ICMS", [["7%", 7], ["12%", 12], ["18%", 18], ["20%", 20]], 2)],
      calc: ({ c, m, a }) => {
        const cred = c * a / 100, custo = c - cred, v = c * (1 + m / 100), deb = v * a / 100, liq = v - deb, lb = liq - custo;
        return { cols: [col("Compra", b(custo, COR.A, "estoque"), b(cred, COR.S, "a recuperar")), col("Venda", b(custo, COR.D, "CMV"), b(lb, COR.R, "lucro bruto"), b(deb, COR.P, "ICMS da venda")), col("Acerto do ICMS", b(cred, COR.S, "crédito"), b(deb - cred, COR.P, "a recolher"))],
          linhas: [["Custo do estoque", n(custo)], ["Receita líquida", n(liq)], ["Lucro bruto", n(lb), 1], ["ICMS a recolher", n(deb - cred)], ["Margem bruta", P(lb / liq * 100)]],
          nota: m > 0 ? "A loja abate o ICMS da compra e recolhe só a diferença. Vende toda a mercadoria comprada." : "Venda pelo preço da compra: não há lucro nem ICMS a recolher." };
      } },
    { id: "dva", t: "A riqueza e suas fatias", r: "dva", f: "Vendas de 2.000: quem fica com o quê", caso: "dva",
      campos: [faixa("i", "Insumos de terceiros", 400, 900, 50, 700, n0), faixa("d", "Depreciação", 0, 200, 20, 100, n0), faixa("p", "Pessoal", 100, 500, 20, 400, n0), faixa("t", "Tributos", 100, 300, 20, 240, n0), faixa("j", "Juros", 0, 100, 10, 60, n0)],
      calc: ({ i, d, p, t, j }) => {
        const bruto = 2000 - i, va = bruto - d, dono = va - p - t - j;
        return { cols: [col("Receita", b(va, COR.R, "valor criado"), b(d, COR.C, "depreciação"), b(i, COR.D, "insumos")), col("Distribuição", b(p, COR.A, "pessoal"), b(t, COR.P, "governo"), b(j, COR.S, "juros"), b(dono, COR.L, "sócios"))], teto: 2000,
          linhas: [["Receitas", n0(2000)], ["Valor adicionado bruto", n0(bruto)], ["Valor a distribuir", n0(va), 1], ["Capital próprio", n0(dono)]],
          nota: "Insumos e depreciação mudam o tamanho do bolo. Pessoal, tributos e juros só mudam as fatias: o que sobra é dos sócios." };
      } },
    { id: "ciclo", t: "Dinheiro preso no ciclo", r: "analise", f: "Estocar, receber e pagar", caso: "prazos",
      campos: [faixa("e", "Prazo de estocagem (PMRE)", 10, 120, 5, 60, dias), faixa("r", "Prazo de recebimento (PMRV)", 0, 90, 5, 30, dias), faixa("p", "Prazo de pagamento (PMPC)", 0, 150, 5, 40, dias), faixa("v", "Venda por dia", 100, 2000, 100, 500, n0)],
      calc: ({ e, r, p, v }) => {
        const op = e + r, cf = op - p;
        return { cols: [col("Operacional", b(e, COR.S, "estocagem"), b(r, COR.A, "recebimento")), col("Fornecedor", b(p, COR.P, "pagamento")), col(cf >= 0 ? "Financeiro" : "Folga", b(Math.abs(cf), cf >= 0 ? COR.D : COR.R, dias(Math.abs(cf))))],
          linhas: [["Ciclo operacional", dias(op)], ["Ciclo financeiro", dias(cf), 1], [cf >= 0 ? "Dinheiro preso (aprox.)" : "Folga de caixa (aprox.)", n0(Math.abs(cf) * v)]],
          nota: cf > 0 ? "O fornecedor não espera o bastante. A empresa banca esses dias com dinheiro próprio ou de banco. A conta em reais usa a venda diária, por aproximação." : cf < 0 ? "A empresa recebe antes de pagar. O fornecedor financia a operação." : "Recebe e paga no mesmo dia. Nada fica preso." };
      } },
    { id: "dupont", t: "As três alavancas do retorno", r: "analise", f: "Margem × giro × alavancagem", caso: "dupont",
      campos: [faixa("m", "Margem líquida", 1, 30, 1, 10, pc), faixa("g", "Giro do ativo", .2, 3, .1, 1.2, v => n(v)), faixa("a", "Alavancagem (ativo ÷ PL)", 1, 4, .1, 2, v => n(v))],
      calc: ({ m, g, a }) => {
        const roa = m * g, roe = roa * a;
        return { cols: [col("Margem", b(m, COR.D, P(m))), col("ROA", b(roa, COR.A, P(roa))), col("ROE", b(roa, COR.A, "do ativo"), b(roe - roa, COR.P, "da dívida"))],
          linhas: [["Margem líquida", P(m)], ["Giro do ativo", n(g)], ["Retorno do ativo (ROA)", P(roa)], ["Alavancagem", n(a)], ["Retorno do PL (ROE)", P(roe), 1]],
          nota: a > 1.001 ? "A parte vermelha vem de usar dinheiro dos outros. ROE alto pode ser só dívida, com mais risco." : "Sem dívida, o retorno do dono é igual ao retorno do ativo." };
      } },
    { id: "alavanca", t: "A dívida ajuda ou atrapalha?", r: "analise", f: "Retorno do ativo contra o juro", caso: "alavancagem",
      campos: [faixa("d", "Parte do ativo paga com dívida", 0, 80, 5, 50, pc), faixa("o", "Retorno do ativo antes dos juros", 2, 30, 1, 20, pc), faixa("j", "Juro da dívida", 0, 30, 1, 12, pc)],
      calc: ({ d, o, j }) => {
        const lo = 10 * o, ju = 10 * d * j / 100, pl = 1000 - 10 * d, ll = lo - ju, roe = ll / pl * 100, gaf = roe / o;
        return { cols: [col("ROA", b(o, COR.A, P(o))), col("Juro", b(j, COR.D, P(j))), col("ROE", b(Math.abs(roe), roe < 0 ? COR.D : COR.L, P(roe)))],
          linhas: [["Lucro antes dos juros (ativo de 1.000)", n(lo)], ["Juros", n(ju)], ["Retorno do PL (ROE)", P(roe), 1], ["Alavancagem financeira (GAF)", n(gaf)]],
          nota: d === 0 ? "Sem dívida, o ROE é igual ao ROA e o GAF é 1. Os tributos ficaram de fora." : o > j ? "O ativo rende mais que o juro. A dívida aumenta o retorno do dono." : o < j ? "O juro custa mais que o ativo rende. A dívida reduz o retorno do dono." : "Juro igual ao retorno: a dívida não muda o ROE." };
      } },
    { id: "cmpc", t: "Quanto custa o dinheiro", r: "vpl", f: "Dívida com escudo do IR e capital próprio", caso: "vpl",
      campos: [faixa("w", "Peso da dívida", 0, 100, 5, 40, pc), faixa("kd", "Custo da dívida", 4, 25, 1, 10, pc), faixa("ke", "Custo do capital próprio", 8, 30, 1, 15, pc), escolha("t", "Imposto sobre o lucro", [["34%", 34], ["25%", 25], ["Sem escudo", 0]], 0)],
      calc: ({ w, kd, ke, t }) => {
        const liq = kd * (1 - t / 100), pd = w / 100 * liq, pp = (1 - w / 100) * ke, c = pd + pp;
        return { cols: [col("Dívida", b(liq, COR.P, P(liq)), b(kd - liq, COR.C, "escudo do IR")), col("Capital próprio", b(ke, COR.L, P(ke))), col("CMPC", b(pd, COR.P, "dívida"), b(pp, COR.L, "PL"))], teto: 30,
          linhas: [["Custo da dívida após o IR", P(liq)], ["Parte da dívida", P(pd)], ["Parte do capital próprio", P(pp)], ["CMPC", n(c) + "%", 1]],
          nota: t ? "O juro abate imposto, então a dívida custa menos que a taxa do contrato. O capital próprio não tem esse escudo." : "Sem escudo, a dívida entra pelo custo cheio." };
      } }
  ];
};
