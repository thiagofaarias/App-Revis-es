/* Laboratório: mexa nos números e veja a conta de cada regime virar uma pilha de blocos.
   Alíquota de referência de 28% e R$ 1,50 por litro são hipóteses de estudo; as regras de cálculo são as da lei. */
(() => {
  const REF = .28, din = v => (v < 0 ? "−" : "") + "R$ " + Math.abs(Math.round(v * 100) / 100).toLocaleString("pt-BR", Math.abs(v) < 1000 && v % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 });
  const mil = v => !v ? "R$ 0" : v >= 1000 ? "R$ " + (v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + (v >= 2000 ? " milhões" : " milhão") : "R$ " + v + " mil", mi = v => !v ? "R$ 0" : "R$ " + String(v).replace(".", ",") + (v >= 2 ? " milhões" : " milhão"), pc = v => (Math.round(v * 1e4) / 100).toLocaleString("pt-BR") + "%", seco = v => v + "%";
  const CINZA = "#b8c6ca", OURO = "#ffc93c", CORAL = "#ff5a3c", AZUL = "#4dabf7", ROXO = "#b197fc", VERDE = "#51cf66", LARANJA = "#ff922b";
  const serie = id => D.tempo.series.find(s => s.id === id), doAno = (id, ano) => serie(id).v[D.tempo.anos.indexOf(ano)];
  const anos = D.tempo.anos.map(a => [a, String(a)]);

  /* três colunas: o que entrou, o que sobra depois das deduções, o imposto. l = [id, texto, valor, cor, sai da base?] */
  function pilhas(nome, total, l, imp, max, cor) {
    const e = 3.7 / Math.max(total, max * .4, 1), h = v => v > 0 ? Math.max(.1, v * e) : 0;
    return [
      { x: -2.9, nome, itens: [{ id: "tot", h: h(total), cor: CINZA, txt: "", val: din(total) }] },
      { x: -.3, nome: "Base", itens: l.map(([id, txt, v, c, fora]) => ({ id, h: h(v), cor: c || cor, txt, val: din(v), fora, forte: !fora })) },
      { x: 2.9, nome: "Imposto", itens: [{ id: "imp", h: h(imp), cor: CORAL, txt: "", val: din(imp), brilha: true, forte: true }] }
    ];
  }
  const LABS = [
    { id: "venda", r: "imov", t: "Venda de imóvel", s: "Redutor de ajuste, redutor social e 50%", art: "arts. 255 a 261",
      antes: { d: "base", q: "Dois apartamentos novos, vendidos pelo mesmo preço. O A tem redutor de ajuste maior que o B. Quem paga mais imposto?", o: ["O A", "O B", "Os dois pagam igual"], a: 1, e: "O redutor de ajuste sai da base. Quanto maior ele for, menor o imposto." },
      campos: [{ id: "tipo", l: "O que está à venda", v: "novo", ops: [["novo", "Residencial novo"], ["lote", "Lote residencial"], ["outro", "Comercial"]] }, { id: "v", l: "Preço", min: 100, max: 1500, passo: 10, v: 600, f: mil }, { id: "a", l: "Redutor de ajuste", min: 0, max: 900, passo: 10, v: 250, f: mil }],
      conta(c, cor) {
        const v = c.v * 1e3, a = Math.min(v, c.a * 1e3), teto = { novo: 1e5, lote: 3e4, outro: 0 }[c.tipo], s = Math.min(v - a, teto), b = v - a - s, i = b * REF * .5;
        return { b, i, s, teto, cols: pilhas("Preço", v, [["base", "fica", b, cor], ["soc", "redutor social", s, OURO, 1], ["aj", "redutor de ajuste", a, AZUL, 1]], i, 15e5, cor),
          l: [["Base", din(b), `Preço menos ajuste (${din(a)}) menos social (${din(s)}).`], ["Alíquota", pc(REF * .5), "28% com redução de 50% (art. 261)."], ["Imposto", din(i), c.tipo === "outro" ? "Comercial não tem redutor social (art. 259)." : s < teto ? "O redutor social só foi até o que restava da base." : "Os dois redutores couberam inteiros."]] };
      },
      m: [["Venda um lote residencial por pelo menos R$ 200 mil sem pagar imposto.", (c, x) => c.tipo === "lote" && c.v >= 200 && x.b === 0, "Suba o redutor de ajuste até sobrar no máximo R$ 30 mil. O social zera o resto."], ["Mantenha a mesma venda e troque o tipo até o imposto voltar.", (c, x) => c.tipo === "outro" && x.b > 0, "Imóvel comercial não tem redutor social."], ["Num residencial novo, faça o imposto passar de R$ 100 mil.", (c, x) => c.tipo === "novo" && x.i > 1e5, "A alíquota é 14%. A base precisa passar de R$ 715 mil."]] },
    { id: "aluguel", r: "imov", t: "Aluguel ou hotel?", s: "O prazo do contrato troca o regime", art: "arts. 253, 255, 260, 261 e 281",
      antes: { d: "pega", q: "Mesmo apartamento, mesmo valor recebido no mês. Qual contrato paga mais imposto?", o: ["O de 30 meses", "O de 30 dias", "Pagam igual"], a: 1, e: "Até 90 dias seguidos, valem as regras de hotelaria: redução de 40% em vez de 70%, e sem o redutor de R$ 600." },
      campos: [{ id: "tipo", l: "Imóvel", v: "casa", ops: [["casa", "Residencial"], ["loja", "Loja"]] }, { id: "dias", l: "Contrato", v: "longo", ops: [["curto", "30 dias"], ["longo", "30 meses"]] }, { id: "v", l: "Valor no mês", min: 300, max: 9000, passo: 100, v: 2500, f: din }, { id: "k", l: "Condomínio e IPTU cobrados junto", min: 0, max: 2000, passo: 50, v: 500, f: din, se: c => !(c.tipo === "casa" && c.dias === "curto") }],
      conta(c, cor) {
        const hot = c.tipo === "casa" && c.dias === "curto", k = hot ? 0 : c.k, s = !hot && c.tipo === "casa" ? Math.min(600, c.v) : 0, b = c.v - s, al = REF * (hot ? .6 : .3), i = b * al;
        return { b, i, al, s, hot, cols: pilhas("Recebido", c.v + k, [["base", hot ? "diárias" : "aluguel", b, hot ? "#e8590c" : cor], ["soc", "redutor social", s, OURO, 1], ["cond", "condomínio e IPTU", k, AZUL, 1]], i, 11000, cor),
          l: [["Regime", hot ? "Hotelaria" : "Bens imóveis", hot ? "Residencial por até 90 dias seguidos (art. 253)." : c.tipo === "loja" ? "Loja é locação comum mesmo em contrato curto: o art. 253 só fala em residencial." : "Passou de 90 dias: locação comum."], ["Base", din(b), hot ? "Sem o redutor de R$ 600." : s ? "Menos R$ 600 do redutor social (art. 260). Condomínio e tributos não entram (art. 255, § 2º)." : "Sem redutor social, que é só do residencial. Condomínio e tributos não entram."], ["Alíquota", pc(al), hot ? "28% com redução de 40%." : "28% com redução de 70%."], ["Imposto no mês", din(i), ""]] };
      },
      m: [["Faça um aluguel residencial longo pagar zero.", (c, x) => c.tipo === "casa" && !x.hot && x.b === 0, "O redutor social é de R$ 600 por mês."], ["Faça a alíquota dobrar sem mexer no valor.", (c, x) => x.hot, "Mexa no prazo do contrato."], ["Mostre um contrato curto que continua com redução de 70%.", (c, x) => c.dias === "curto" && !x.hot, "O art. 253 é só para imóvel residencial."]] },
    { id: "banco", r: "fin", t: "Um banco por ano", s: "O que deduz, o que não deduz e a escada", art: "arts. 187, 192 e 233",
      antes: { d: "base", q: "O banco dobra o gasto com pessoal e aluguel das agências. O que acontece com a base?", o: ["Cai", "Não muda", "Sobe"], a: 1, e: "Despesa administrativa não é dedutível (art. 187)." },
      campos: [{ id: "ano", l: "Ano", v: 2027, ops: anos }, { id: "r", l: "Receita de juros", min: 5, max: 50, passo: 1, v: 20, f: mi }, { id: "cap", l: "Captação", min: 0, max: 40, passo: 1, v: 9, f: mi }, { id: "p", l: "Perdas com crédito", min: 0, max: 15, passo: 1, v: 2, f: mi }, { id: "adm", l: "Despesa administrativa", min: 0, max: 15, passo: 1, v: 4, f: mi }, { id: "iss", l: "O serviço paga ISS?", v: "nao", ops: [["nao", "Não"], ["sim", "Sim"]] }],
      conta(c, cor) {
        const b = c.r - c.cap - c.p, al = doAno("banco", +c.ano) - (c.iss === "sim" ? doAno("iss", +c.ano) : 0), i = Math.max(0, b) * al / 100, d1 = Math.min(c.r, c.cap), d2 = Math.min(c.r - d1, c.p), sobra = Math.max(0, b);
        const cols = pilhas("Receita", c.r * 1e6, [["base", "fica na base", sobra * 1e6, cor], ["perda", "perdas", d2 * 1e6, LARANJA, 1], ["cap", "captação", d1 * 1e6, AZUL, 1]], i * 1e6, 5e7, cor);
        return { b, i, al, cols, l: [["Base", din(b * 1e6), b < 0 ? "Negativa. Abate as próximas bases por até 5 anos, sem correção (art. 301)." : `A despesa administrativa de ${mi(c.adm)} ficou de fora da conta (art. 187).`], ["Alíquota", al.toLocaleString("pt-BR", { minimumFractionDigits: 2 }) + "%", c.iss === "sim" ? +c.ano === 2033 ? "Em 2033 o ISS já acabou, e o desconto também." : "Já com o desconto de quem paga ISS (art. 233, § 10)." : "Soma de IBS e CBS do ano (art. 233)."], ["Imposto", din(i * 1e6), ""]] };
      },
      m: [["Dê à despesa administrativa o maior valor e veja a base ficar parada.", c => c.adm >= 15, "Leve o controle até o fim."], ["Ache o ano em que a soma é 11,15%.", (c, x) => Math.abs(x.al - 11.15) < .001, "11,00 em 2029. A partir daí sobe 0,15 por ano até 2031."], ["Zere o imposto e deixe base negativa guardada.", (c, x) => x.b < 0, "Captação mais perdas precisam passar da receita."]] },
    { id: "juro", r: "fin", t: "Crédito de quem pega empréstimo", s: "Só o juro que passa da Selic", art: "arts. 194, 195 e 197",
      antes: { d: "cred", q: "Uma empresa pagou parcela de R$ 20 mil: R$ 15 mil de principal e R$ 5 mil de juros. O crédito é calculado sobre quanto?", o: ["R$ 20 mil", "R$ 5 mil", "Menos de R$ 5 mil"], a: 2, e: "Sai o principal e sai também a Selic sobre o principal. Sobra só a parte do juro acima da Selic." },
      campos: [{ id: "tipo", l: "De onde veio o dinheiro", v: "banco", ops: [["banco", "Banco"], ["pub", "Oferta pública"], ["usd", "Em dólar"], ["coop", "Cooperativa optante"]] }, { id: "p", l: "Principal na parcela", min: 0, max: 40, passo: 1, v: 15, f: mil }, { id: "j", l: "Juros na parcela", min: 1, max: 20, passo: .5, v: 5, f: v => mil(v).replace(".", ",") }, { id: "s", l: "Selic sobre o principal", min: 0, max: 12, passo: .5, v: 2, f: v => mil(v).replace(".", ",") }],
      conta(c, cor) {
        const s = Math.min(c.j, c.s), ex = c.j - s, vale = c.tipo === "banco", b = vale ? ex : 0, i = b * 1e3 * .1085;
        const cols = pilhas("Parcela", (c.p + c.j) * 1e3, [["base", vale ? "juro acima da Selic" : "sem crédito", ex * 1e3, vale ? cor : "#adb5bd"], ["selic", "Selic", s * 1e3, OURO, 1], ["princ", "principal", c.p * 1e3, AZUL, 1]], i, 6e4, cor); cols[1].nome = "Vale crédito"; cols[2].nome = "Crédito"; cols[2].itens[0].cor = VERDE;
        return { b, i, cols, l: [["Base do crédito", din(b * 1e3), vale ? "Parcela menos principal menos Selic (art. 194)." : { pub: "Título em oferta pública: o devedor não credita, e o credor é que exclui da base o juro acima da Selic (art. 195, § 1º).", usd: "Referenciado em moeda estrangeira: sem crédito (art. 197, II).", coop: "Associado de cooperativa optante: sem crédito, porque a operação já tem alíquota zero (art. 197, I)." }[c.tipo]], ["Alíquota", vale ? "10,85%" : "não se aplica", "A mesma devida na operação de crédito. Aqui, a soma de 2027."], ["Crédito da empresa", din(i), "Pelo regime de caixa: só depois de pagar a parcela."]] };
      },
      m: [["Mantenha o juro e faça o crédito do banco cair a zero.", (c, x) => c.tipo === "banco" && x.b === 0, "Empate o juro com a Selic."], ["Dobre o principal e veja que o crédito não muda.", c => c.tipo === "banco" && c.p >= 30, "Suba o principal para R$ 30 mil ou mais."], ["Ache uma origem em que o crédito some mesmo com juro alto.", (c, x) => c.tipo !== "banco" && c.j > c.s, "São três: oferta pública, moeda estrangeira e cooperativa optante."]] },
    { id: "litro", r: "comb", t: "O posto e o litro", s: "Preço sobe, imposto fica", art: "arts. 172 a 174 e 180",
      antes: { d: "base", q: "O preço do litro dobra e a quantidade vendida é a mesma. O imposto do regime", o: ["dobra", "não muda", "cai pela metade"], a: 1, e: "A base é a quantidade, e a alíquota é um valor em reais por unidade (arts. 173 e 174)." },
      campos: [{ id: "q", l: "Litros", min: 1, max: 40, passo: 1, v: 10, f: v => v + " mil litros" }, { id: "p", l: "Preço do litro", min: 4, max: 9, passo: .1, v: 6, f: v => "R$ " + v.toFixed(2).replace(".", ",") }, { id: "u", l: "Quem compra vai", v: "rev", ops: [["rev", "Revender"], ["uso", "Usar na frota"]] }],
      conta(c, cor) {
        const v = c.q * 1e3 * c.p, i = c.q * 1e3 * 1.5, e = 3.7 / Math.max(v, 12e4);
        return { i, v, cols: [{ x: -2.9, nome: "Nota", itens: [{ id: "tot", h: v * e, cor: CINZA, txt: "não é a base", val: din(v) }] }, { x: -.3, nome: "Base", itens: [{ id: "base", h: c.q / 40 * 3.7, cor, txt: "litros", val: c.q + " mil", forte: true }] }, { x: 2.9, nome: "Imposto", itens: [{ id: "imp", h: Math.max(.1, i * e), cor: CORAL, txt: "", val: din(i), brilha: true, forte: true }] }],
          l: [["Base", c.q + " mil litros", "Quantidade, na unidade de medida do produto (art. 173)."], ["Alíquota", "R$ 1,50 por litro", "Valor inventado para o treino. A regra é ser em reais por unidade e igual no país (art. 174)."], ["Imposto", din(i), `Dá ${pc(i / v)} do preço, e essa fatia muda sozinha quando o preço muda.`], ["Crédito de quem compra", c.u === "uso" ? "Credita" : "Não credita", c.u === "uso" ? "Uso próprio, no regime regular (art. 180, § 1º)." : "Compra para distribuir, comercializar ou revender (art. 180)."]] };
      },
      m: [["Leve o preço a R$ 9,00 e confira o imposto parado.", c => c.p >= 9, "Só o controle do preço."], ["Agora faça o imposto dobrar em relação a 10 mil litros.", (c, x) => x.i >= 3e4, "Só a quantidade manda na base."], ["Libere o crédito de quem compra.", c => c.u === "uso", "Quem revende não credita."]] },
    { id: "plano", r: "saude", t: "Conta do plano de saúde", s: "Margem, gente e pet", art: "arts. 235 a 243",
      antes: { d: "aliq", q: "A operadora de plano de pet e a de gente têm a mesma margem. Quem paga mais?", o: ["A de gente", "A de pet", "Pagam igual"], a: 1, e: "Gente tem redução de 60%. Pet tem redução de 30%, então sobra mais imposto." },
      campos: [{ id: "tipo", l: "Plano de", v: "gente", ops: [["gente", "Gente"], ["pet", "Pet"]] }, { id: "m", l: "Mensalidades", min: 1, max: 20, passo: 1, v: 10, f: mi }, { id: "s", l: "Gasto com consultas e internações", min: 40, max: 110, passo: 5, v: 75, f: v => v + "% das mensalidades" }, { id: "k", l: "Corretagem", min: 0, max: 10, passo: 1, v: 5, f: v => v + "% das mensalidades" }, { id: "e", l: "Quanto a empresa banca do plano dos empregados", min: 0, max: 100, passo: 10, v: 80, f: seco, se: c => c.tipo === "gente" }],
      conta(c, cor) {
        const v = c.m * 1e6, g = v * c.s / 100, k = v * c.k / 100, b = v - g - k, al = REF * (c.tipo === "gente" ? .4 : .7), i = Math.max(0, b) * al, cr = c.tipo === "gente" ? i * .1 * c.e / 100 : 0, g1 = Math.min(v, g), k1 = Math.min(v - g1, k);
        return { b, i, cr, cols: pilhas("Mensalidades", v, [["base", "fica na base", Math.max(0, b), cor], ["cor", "corretagem", k1, OURO, 1], ["ev", "eventos cobertos", g1, AZUL, 1]], i, 2e7, cor),
          l: [["Base", din(b), b < 0 ? "Negativa: guarda por até 5 anos (art. 301)." : "Mensalidades menos eventos e intermediação (art. 235)."], ["Alíquota", pc(al), c.tipo === "gente" ? "28% com redução de 60% (art. 237)." : "28% com redução de 30% (art. 243)."], ["Imposto da operadora", din(i), ""], ["Crédito da empresa cliente", c.tipo === "gente" ? din(cr) : "Não tem", c.tipo === "gente" ? "Empresa com 10% dos prêmios e plano previsto em convenção: 10% do imposto pago, só na parte que ela bancou (art. 238, parágrafo único)." : "No pet, sem exceção (art. 243)."]] };
      },
      m: [["Deixe a base negativa.", (c, x) => x.b < 0, "Suba o gasto com eventos."], ["Mostre o maior crédito possível para a empresa, com base positiva.", (c, x) => c.tipo === "gente" && c.e === 100 && x.b > 0, "A parte descontada do empregado não gera crédito."], ["Faça o crédito sumir sem mexer nas porcentagens.", c => c.tipo === "pet", "Troque o paciente."]] },
    { id: "aposta", r: "prog", t: "Caixa da loteria", s: "Prêmio, destinação e o que não sai", art: "arts. 245 a 247 e 301",
      antes: { d: "base", q: "A casa de apostas gasta mais com publicidade. A base do IBS e da CBS", o: ["cai", "não muda", "vira crédito do apostador"], a: 1, e: "Só saem da base os prêmios pagos e as destinações obrigatórias por lei (art. 245)." },
      campos: [{ id: "a", l: "Arrecadação", min: 5, max: 100, passo: 5, v: 40, f: mi }, { id: "p", l: "Prêmios", min: 0, max: 110, passo: 5, v: 65, f: v => v + "% da arrecadação" }, { id: "d", l: "Destinação obrigatória por lei", min: 0, max: 30, passo: 1, v: 12, f: v => v + "% da arrecadação" }, { id: "k", l: "Publicidade", min: 0, max: 20, passo: 1, v: 3, f: mi }],
      conta(c, cor) {
        const v = c.a * 1e6, p = v * c.p / 100, d = v * c.d / 100, b = v - p - d, i = Math.max(0, b) * REF, p1 = Math.min(v, p), d1 = Math.min(v - p1, d);
        return { b, i, cols: pilhas("Arrecadação", v, [["base", "fica na base", Math.max(0, b), cor], ["dest", "destinação legal", d1, OURO, 1], ["pre", "prêmios", p1, AZUL, 1]], i, 1e8, cor),
          l: [["Base", din(b), b < 0 ? "Negativa: abate as próximas por até 5 anos, sem correção (art. 301)." : `Os ${mi(c.k)} de publicidade não abatem nada.`], ["Alíquota", "28%", "Cheia, sem redução (art. 246)."], ["Imposto", din(i), "O apostador não credita (art. 247), e o prêmio dele não é tributado (art. 245, parágrafo único)."]] };
      },
      m: [["Leve a publicidade ao máximo e veja o imposto parado.", c => c.k >= 20, "Só o último controle."], ["Deixe a base negativa com prêmio menor que a arrecadação.", (c, x) => x.b < 0 && c.p < 100, "Some prêmio e destinação."], ["Faça o imposto passar de R$ 15 milhões.", (c, x) => x.i > 15e6, "Arrecadação alta, prêmio baixo."]] },
    { id: "saf", r: "saf", t: "Boleto da SAF", s: "4 + 1 + 1, ano a ano e na exportação", art: "arts. 293 a 296",
      antes: { d: "aliq", q: "A SAF vende um atacante para jogar na Espanha. Quanto paga sobre esse valor?", o: ["Nada", "4%", "6%"], a: 1, e: "Na exportação saem a CBS e o IBS. Os 4% de tributos federais ficam (art. 296)." },
      campos: [{ id: "ano", l: "Ano", v: 2033, ops: anos }, { id: "b", l: "Bilheteria e sócio-torcedor", min: 0, max: 20, passo: 1, v: 4, f: mi }, { id: "p", l: "Patrocínio e TV", min: 0, max: 20, passo: 1, v: 6, f: mi }, { id: "x", l: "Atleta vendido ao exterior", min: 0, max: 30, passo: 1, v: 0, f: mi }],
      conta(c, cor) {
        const n = c.b + c.p, v = (n + c.x) * 1e6, saf = doAno("saf", +c.ano), cbs = +c.ano < 2029 ? .9 : 1, F = v * .04, C = n * 1e4 * cbs, I = n * 1e4 * saf, i = F + C + I, e = 3.7 / Math.max(v, 28e6), z = i ? 3.4 / Math.max(i, 9e5) : 0, h = q => q > 0 ? Math.max(.12, q) : 0;
        return { i, v, n, cols: [{ x: -2.9, nome: "Receitas", itens: [{ id: "bil", h: h(c.b * 1e6 * e), cor: AZUL, txt: "bilheteria", val: mi(c.b) }, { id: "pat", h: h(c.p * 1e6 * e), cor: ROXO, txt: "patrocínio e TV", val: mi(c.p) }, { id: "ext", h: h(c.x * 1e6 * e), cor: CINZA, txt: "exterior", val: mi(c.x) }] }, { x: 1.6, nome: "Boleto, ampliado", itens: [{ id: "fed", h: h(F * z), cor, txt: "federais, 4%", val: din(F), forte: true }, { id: "cbs", h: h(C * z), cor: OURO, txt: "CBS, " + String(cbs).replace(".", ",") + "%", val: din(C) }, { id: "ibs", h: h(I * z), cor: CORAL, txt: "IBS, " + String(saf).replace(".", ",") + "%", val: din(I) }] }],
          l: [["Base", din(v), "Tudo que entrou no caixa no mês, sem dedução (art. 293)."], ["Percentual no país", (4 + cbs + saf).toLocaleString("pt-BR", { minimumFractionDigits: 1 }) + "%", +c.ano < 2033 ? "Ano de transição (art. 294)." : "4% federais, 1% de CBS e 1% de IBS (art. 293, § 4º)."], ["Recolhimento", din(i), c.x ? "Sobre a venda ao exterior, só os 4%." : "Num boleto só."]] };
      },
      m: [["Ache o ano em que o boleto fica mais caro que em 2033.", c => +c.ano === 2032, "Em 2032 o IBS é 1,2%."], ["Venda um atleta ao exterior por R$ 20 milhões ou mais.", c => c.x >= 20, "Veja que só o bloco dos 4% cresce."], ["Deixe a SAF pagando só os 4%.", (c, x) => x.n === 0 && c.x > 0, "Zere as receitas do país."]] },
    { id: "agencia", r: "agencia", t: "Margem da agência", s: "Repasse sai, comissão entra", art: "arts. 289 e 290",
      antes: { d: "base", q: "A agência repassa ao hotel tudo que recebeu do cliente, mas ganha comissão do hotel. Ela paga imposto?", o: ["Não, porque repassou tudo", "Sim, sobre a comissão", "Sim, sobre o pacote inteiro"], a: 1, e: "Valor pago por terceiro pela intermediação entra na base (art. 289, § 2º)." },
      campos: [{ id: "v", l: "Pacote vendido", min: 1000, max: 20000, passo: 500, v: 8000, f: din }, { id: "r", l: "Repassado a hotel e companhia aérea", min: 0, max: 100, passo: 5, v: 85, f: v => v + "% do pacote" }, { id: "k", l: "Comissão paga pelo hotel", min: 0, max: 3000, passo: 100, v: 400, f: din }],
      conta(c, cor) {
        const r = c.v * c.r / 100, b = c.v - r + c.k, al = REF * .6, i = b * al, cols = pilhas("Pacote", c.v, [["base", "margem", c.v - r, cor], ["com", "comissão do hotel", c.k, VERDE], ["rep", "repasse", r, AZUL, 1]], i, 2e4, cor);
        return { b, i, r, cols, l: [["Base", din(b), `${din(c.v)} menos ${din(r)} mais ${din(c.k)} (art. 289).`], ["Alíquota", pc(al), "A da hotelaria: 28% com redução de 40% (art. 289, II)."], ["Imposto", din(i), ""], ["Cliente do regime regular", "Credita sobre a intermediação", "Ao contrário do hotel (arts. 283 e 290)."]] };
      },
      m: [["Repasse 100% e ainda assim pague imposto.", (c, x) => c.r === 100 && x.i > 0, "A comissão do hotel fica na base."], ["Agora zere o imposto.", (c, x) => x.b === 0, "Sem margem e sem comissão."], ["Faça a base ficar maior que o preço do pacote.", (c, x) => x.b > c.v, "Pouco repasse e comissão alta."]] },
    { id: "bar", r: "bar", t: "Comanda do bar", s: "Gorjeta, drink e aplicativo", art: "arts. 273 a 276",
      antes: { d: "base", q: "Gorjeta de 10% que o dono não repassou aos garçons. Ela entra na base?", o: ["Não, cabe nos 15%", "Entra", "Só entra metade"], a: 1, e: "São duas condições juntas: até 15% e repasse integral. Faltou uma, entra." },
      campos: [{ id: "c", l: "Comida e bebida sem álcool", min: 50, max: 1000, passo: 10, v: 400, f: din }, { id: "a", l: "Bebida alcoólica", min: 0, max: 600, passo: 10, v: 100, f: din }, { id: "g", l: "Gorjeta sobre a comida", min: 0, max: 20, passo: 1, v: 10, f: seco }, { id: "r", l: "Gorjeta repassada inteira aos empregados?", v: "sim", ops: [["sim", "Sim"], ["nao", "Não"]] }, { id: "k", l: "Retido pelo aplicativo de entrega", min: 0, max: 30, passo: 1, v: 0, f: v => v + "% da comida" }],
      conta(c, cor) {
        const g = c.c * c.g / 100, fica = g > 0 && (c.g > 15 || c.r === "nao"), k = c.c * c.k / 100, b = c.c - k + (fica ? g : 0), i1 = b * REF * .6, i2 = c.a * REF, i = i1 + i2, e = 3.7 / Math.max(c.c + g + c.a, 640), h = v => v > 0 ? Math.max(.1, v * e) : 0;
        return { b, i, i1, i2, fica, cols: [{ x: -2.9, nome: "Comanda", itens: [{ id: "tot", h: h(c.c + g + c.a), cor: CINZA, txt: "", val: din(c.c + g + c.a) }] }, { x: -.3, nome: "Regime do bar", itens: [{ id: "base", h: h(c.c - k), cor, txt: "comida", val: din(c.c - k), forte: true }, { id: "gor", h: h(g), cor: OURO, txt: "gorjeta", val: din(g), fora: !fica, forte: fica }, { id: "app", h: h(k), cor: AZUL, txt: "aplicativo", val: din(k), fora: true }] }, { x: 2.9, nome: "Regra geral", itens: [{ id: "alc", h: h(c.a), cor: ROXO, txt: "álcool", val: din(c.a) }] }],
          l: [["Base do regime", din(b), fica ? c.g > 15 ? "Gorjeta passou de 15%: entra (art. 274)." : "Gorjeta sem repasse integral: entra (art. 274)." : "Gorjeta até 15% e repassada: fora da base (art. 274)."], ["Imposto da comida", din(i1), "16,8%: 28% com redução de 40% (art. 275)."], ["Imposto do álcool", din(i2), "28%, nas normas gerais (arts. 273, § 2º, III, e 304)."], ["Cliente", "Não credita a refeição", "Vedado ao adquirente (art. 276)."]] };
      },
      m: [["Estoure o limite da gorjeta mesmo repassando tudo.", (c, x) => x.fica && c.r === "sim", "O limite é 15% do fornecimento."], ["Volte a gorjeta para 10% e faça ela entrar na base por outro motivo.", (c, x) => c.g <= 15 && x.fica, "Sem repasse integral, ela entra."], ["Faça o álcool pagar mais que a comida, mesmo valendo menos.", (c, x) => x.i2 > x.i1 && c.a < c.c, "28% contra 16,8%."]] }
  ];
  D.labs = LABS;

  /* sem 3D: as mesmas colunas em barras */
  function barras(cont) {
    cont.innerHTML = `<div class="barras"></div>`; const b = $(".barras", cont);
    return { mostra(cols) { b.innerHTML = cols.map(c => `<div class="torre"><div>${[...c.itens].reverse().filter(i => i.h > .02).map(i => `<p class="${i.fora ? "fora" : ""}" style="height:${(i.h / 4.4 * 100).toFixed(1)}%;--b:${i.cor}"><b>${esc(i.val)}</b> ${esc(i.txt)}</p>`).join("")}</div><strong>${esc(c.nome || "")}</strong></div>`).join(""); }, festa() { } };
  }
  window.mesaOuBarras = (cont, op) => (window.Vivo && Vivo.mesa(cont, op)) || barras(cont);

  window.laboratorio = () => {
    const S = Estado.s;
    Jogo.abre(topoJogo("Laboratório") + `<div class="final largo"><h2>Que conta você quer desmontar?</h2><p>Mexa nos controles e a pilha de blocos responde. Cada bancada tem um palpite e três missões.</p><div class="pares ilhasgrid">${LABS.map((l, i) => { const f = Math.max(0, (S.lab[l.id] || 0) - 1); return `<button data-i="${i}">${ilhaCor(l.r)}<b>${esc(l.t)}</b><small>${esc(l.s)}</small><span class="tres-m" aria-label="${f} de 3 missões">${[0, 1, 2].map(k => `<i class="${k < f ? "on" : ""}"></i>`).join("")}</span></button>`; }).join("")}</div></div>`, "tfim");
    $(".pares").onclick = e => { const b = e.target.closest("button"); if (b) abreLab(LABS[+b.dataset.i].id); };
  };

  window.abreLab = id => {
    const L = LABS.find(l => l.id === id), S = Estado.s, cor = D.por[L.r].cor;
    const j = Jogo.abre(topoJogo("Laboratório: " + L.t) + `<div class="palco" id="palco"></div><section class="cartao" id="cartao"></section>`, "tilha tlab"); j.style.setProperty("--c", cor);
    const v = mesaOuBarras($("#palco"), { falhou: () => abreLab(id) }), cart = $("#cartao"), c = {}; L.campos.forEach(k => c[k.id] = k.v);
    const pinta = () => { const x = L.conta(c, cor); v.mostra(x.cols); return x; }; pinta();
    const feitas = () => Math.max(0, (S.lab[id] || 0) - 1);
    if (S.lab[id]) bancada(); else palpite();
    function palpite() {
      const a = L.antes;
      cart.innerHTML = `<p class="dim">Palpite antes de mexer</p><h2>${esc(L.t)}</h2><p class="txt">${esc(a.q)}</p><div class="pecas">${a.o.map((o, i) => `<button data-i="${i}" data-t="${i + 1}"><span>${esc(o)}</span></button>`).join("")}</div><div id="fb"></div>`;
      $(".pecas", cart).onclick = e => {
        const b = e.target.closest("button"); if (!b || b.disabled) return; const ok = +b.dataset.i === a.a; $$(".pecas button", cart).forEach((x, i) => { x.disabled = true; if (i === a.a) x.classList.add("ok"); }); if (!ok) b.classList.add("ng");
        Som.toca(ok ? "certo" : "errado"); Estado.marca(L.r, a.d, ok, .25); S.xp += ok ? 8 : 3; S.lab[id] = 1; Estado.grava();
        $("#fb").innerHTML = `<div class="fb ${ok ? "ok" : "ng"}"><h3>${ok ? "Bom palpite" : "Não é bem assim"}</h3><p>${esc(a.e)}</p></div><div class="acoes"><button class="bt" id="vai" data-t="enter">Ver isso na bancada</button></div>`; $("#vai").onclick = bancada; $("#vai").focus({ preventScroll: true }); $("#fb").scrollIntoView({ block: "nearest" });
      };
    }
    function bancada() {
      let atual = feitas(), espera = false;
      cart.innerHTML = `<div class="missao" id="missao" aria-live="polite"></div><div class="controles">${L.campos.map(k => k.ops ? `<fieldset data-c="${k.id}"><legend>${esc(k.l)}</legend><div class="seg${k.ops.length > 4 ? " anos" : ""}">${k.ops.map(([o, t]) => `<button data-o="${o}">${esc(t)}</button>`).join("")}</div></fieldset>` : `<label data-c="${k.id}"><span>${esc(k.l)}<output></output></span><input type="range" min="${k.min}" max="${k.max}" step="${k.passo}" value="${c[k.id]}"></label>`).join("")}</div><dl class="ficha contas" id="contas"></dl><p class="dica">${esc(L.art[0].toUpperCase() + L.art.slice(1))}. Alíquota de referência de 28% é hipótese de estudo.</p>`; cart.scrollTop = 0; j.scrollTop = 0;
      const mostra = () => {
        const x = pinta();
        L.campos.forEach(k => { const el = $(`[data-c="${k.id}"]`, cart); el.hidden = !!(k.se && !k.se(c)); if (k.ops) $$("button", el).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.o) === String(c[k.id]))); else { $("output", el).textContent = k.f(c[k.id]); $("input", el).style.setProperty("--p", (c[k.id] - k.min) / (k.max - k.min) * 100 + "%"); } });
        $("#contas").innerHTML = x.l.map(([t, val, pq]) => `<div><dt>${esc(t)}</dt><dd><b>${esc(val)}</b>${esc(pq)}</dd></div>`).join("");
        if (atual < 3 && !espera && L.m[atual][1](c, x)) feita();
      };
      const missao = () => {
        const m = $("#missao"); if (atual >= 3) { m.className = "missao fim"; m.innerHTML = `<b>Três missões feitas.</b> Agora mexa à vontade. <button class="lk" id="ou">Outra bancada</button>`; $("#ou").onclick = laboratorio; return; }
        m.className = "missao"; m.innerHTML = `<small>Missão ${atual + 1} de 3</small><b>${esc(L.m[atual][0])}</b><button class="lk" id="dd">Dica</button>`; $("#dd").onclick = e => { e.target.outerHTML = `<p>${esc(L.m[atual][2])}</p>`; };
      };
      function feita() {
        espera = true; Som.toca("vitoria"); v.festa(); atual++; S.lab[id] = Math.max(S.lab[id] || 0, atual + 1); S.xp += 10; Estado.grava(); const m = $("#missao"); m.classList.add("ok"); m.insertAdjacentHTML("beforeend", `<span class="feita">Feita</span>`); setTimeout(() => { espera = false; if ($("#missao") === m) { missao(); mostra(); } }, CALMO.matches ? 500 : 1700);
      }
      $(".controles", cart).oninput = e => { const q = e.target.closest("[data-c]"); if (q && e.target.type === "range") { c[q.dataset.c] = +e.target.value; mostra(); } };
      $(".controles", cart).onclick = e => { const b = e.target.closest("[data-o]"); if (b) { c[b.closest("[data-c]").dataset.c] = b.dataset.o; Som.toca("toque"); mostra(); } };
      missao(); mostra();
    }
  };
})();
