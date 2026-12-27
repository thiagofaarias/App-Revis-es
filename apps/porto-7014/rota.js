/* Rota da carga: casos montados na hora. Um drone leva a carga de doca em doca e, em cada parada, você decide uma coisa. */
window.Rota = (() => {
  const A = .205, r2 = v => Math.round(v * 100) / 100, R = v => reais(v, v % 1 ? 2 : 0), mil = (a, b, p = 500) => a + Math.floor(Math.random() * ((b - a) / p + 1)) * p;
  const BA = ["Feira de Santana", "Vitória da Conquista", "Ilhéus", "Itabuna", "Juazeiro", "Barreiras", "Camaçari", "Porto Seguro", "Jequié", "Alagoinhas"];
  const BENS = ["notebooks", "móveis", "ferramentas", "brinquedos", "ventiladores", "bicicletas", "tênis", "mochilas"];
  /* origem do que entra na Bahia: Sul e Sudeste, menos ES, mandam 7%; o resto manda 12% */
  const DE = [["São Paulo", 7], ["Minas Gerais", 7], ["Santa Catarina", 7], ["Rio de Janeiro", 7], ["Paraná", 7], ["Espírito Santo", 12], ["Pernambuco", 12], ["Goiás", 12], ["Sergipe", 12], ["Ceará", 12]];
  const PARA = ["Recife", "São Paulo", "Belo Horizonte", "Fortaleza", "Curitiba", "Aracaju", "Goiânia"];
  const TAX = [["cervejas", 27, "25% da bebida alcoólica mais 2 do Fundo de Pobreza", "arts. 16, II, “b”, e 16-A"], ["perfumes", 27, "25% do perfume mais 2 do Fundo de Pobreza", "arts. 16, II, “h”, e 16-A"], ["feijão", 7, "feijão está na lista dos 7%", "art. 16, I, “a”"], ["farinha de mandioca", 7, "farinha de mandioca está na lista dos 7%", "art. 16, I, “a”"], ["uma motocicleta nova", 12, "moto nova paga 12% aqui dentro", "art. 16, III"], ["cigarros", 30, "28% do cigarro mais 2 do Fundo de Pobreza", "arts. 16, VII, e 16-A"], ["refrigerantes", 22.5, "20,5% da regra geral mais 2 do Fundo de Pobreza", "arts. 15, I, e 16-A"], ["bijuterias", 20.5, "a lei tira a bijuteria da lista dos 25%, e ela volta à regra geral", "arts. 15, I, e 16, II, “g”"], ["móveis", 20.5, "móvel não está em lista nenhuma: regra geral", "art. 15, I"], ["material de limpeza", 20.5, "não está em lista nenhuma: regra geral", "art. 15, I"]];
  /* alternativas numéricas sem repetição */
  const op = (certa, ...erradas) => { if (typeof certa === "number") certa = r2(certa); const f = typeof certa === "number" ? R : x => x, l = [f(certa)]; for (const e of erradas) { const t = typeof e === "number" ? f(r2(e)) : e; if (!l.includes(t) && l.length < 4) l.push(t); } let k = 1.1; while (typeof certa === "number" && l.length < 3) { const t = R(r2(certa * k)); if (!l.includes(t)) l.push(t); k += .13; } return l; };
  const ps = v => op(pct(v), ...sorteia([7, 12, 20.5, 25, 27, 4, 22.5].filter(x => x !== v)).slice(0, 3).map(pct));

  const T = {
    interna() {
      const [bem, a, pq, base] = um(TAX), v = a === 12 ? mil(9000, 20000, 1000) : mil(1000, 8000), f = um([100, 150, 200, 300]), d = um([100, 200, 400]), cond = Math.random() < .5, bc = cond ? v + f : v + f - d, c = um(BA);
      return { t: "Venda dentro da Bahia", h: `Uma loja de ${c} vende ${bem} por ${R(v)} a um consumidor de Salvador. A loja faz a entrega e cobra ${R(f)} de frete. Na nota há um desconto de ${R(d)} ${cond ? "**se o cliente pagar até o dia 10**" : "**dado na hora, sem condição**"}. Os valores já incluem o ICMS, e a tributação é a normal, sem substituição.`, p: [
        ["fg", "Quando nasce o ICMS dessa venda?", ["Na saída da mercadoria da loja", "No dia em que o cliente paga", "Na entrega em Salvador"], "A regra é a saída do estabelecimento. Pagamento e entrega não mudam o momento.", "art. 4º, I"],
        ["base", "Qual é a base de cálculo?", op(bc, cond ? v + f - d : v + f, v, v - d), cond ? `Frete feito pelo vendedor entra. Desconto com condição não reduz: ${R(v)} + ${R(f)}.` : `Frete feito pelo vendedor entra. Desconto sem condição sai: ${R(v)} + ${R(f)} − ${R(d)}.`, "art. 17, § 1º, II"],
        ["aliq", `Qual é a alíquota de ${bem}, já com o adicional, se houver?`, ps(a), pq[0].toUpperCase() + pq.slice(1) + ".", base],
        ["apur", "Quanto de ICMS a loja debita?", op(r2(bc * a / 100), r2(bc * (a === 20.5 ? 27 : 20.5) / 100), r2(v * a / 100), r2(bc * a / (100 - a))), `${R(bc)} × ${pct(a)}. O imposto já está dentro do preço, então basta multiplicar.`, "arts. 17, § 1º, I, e 24"]] };
    },
    saiba() {
      const bem = um(BENS), v = mil(4000, 20000, 1000), ipi = v * .1, d = um(PARA);
      return { t: "Saindo da Bahia", h: `Uma indústria de ${um(BA)} vende ${bem} de fabricação nacional a uma loja de ${d}, que vai revender. Valor da operação: ${R(v)}. IPI destacado à parte: ${R(ipi)}.`, p: [
        ["local", "Para qual estado vai o ICMS dessa saída?", ["Bahia, onde estava a mercadoria", "O estado de destino", "Metade para cada um"], "O local da operação é o estabelecimento onde a mercadoria se encontra no fato gerador.", "art. 13, I, “a”"],
        ["base", "O IPI entra na base do ICMS?", ["Não: dois contribuintes, para revenda, com os dois impostos", "Sim, sempre", "Sim, porque é interestadual"], "As três travas fecham juntas: contribuintes, destino a comércio ou indústria e fato gerador dos dois impostos.", "art. 17, § 2º"],
        ["aliq", "Qual alíquota a indústria usa?", op("12%", "7%", "20,5%", "4%"), "Mercadoria nacional que sai da Bahia paga 12%, seja qual for o destino.", "art. 15, II"],
        ["apur", "Qual é o ICMS destacado?", op(v * .12, v * .07, (v + ipi) * .12, v * A), `${R(v)} × 12%.`, "arts. 15, II, e 24"]] };
    },
    importado() {
      const ci = um([25, 40, 45, 60, 80]), a = ci > 40 ? 4 : 12, v = mil(3000, 15000, 1000);
      return { t: "Tem peça de fora", h: `Uma fábrica de Camaçari monta equipamentos com peças importadas. O conteúdo de importação do produto final é de **${ci}%**. Ela vende por ${R(v)} a uma loja de ${um(PARA)}. O produto não está na lista de exceções da Camex nem segue processo produtivo básico.`, p: [
        ["aliq", "Qual é a alíquota interestadual?", op(pct(a), pct(a === 4 ? 12 : 4), "7%", "20,5%"), a === 4 ? `${ci}% passa de 40%, então vale a alíquota de 4%.` : `Os 4% exigem conteúdo **superior** a 40%. Com ${ci}%, fica a regra de 12%.`, "art. 15, III, “b”"],
        ["apur", "Quanto de ICMS?", op(v * a / 100, v * (a === 4 ? .12 : .04), v * .07, v * A), `${R(v)} × ${a}%.`, "art. 24"]] };
    },
    parcial() {
      const [uf, i] = um(DE), v = mil(2000, 12000), bem = um(BENS), sn = Math.random() < .4, q = um(BA);
      return { t: "Compra de fora para revender", h: `Uma loja de ${q}, ${sn ? "optante pelo **Simples Nacional**" : "no **regime normal**"}, compra ${bem} nacionais de ${uf} para **revender**. A nota é de ${R(v)}. A mercadoria não está na substituição tributária.`, p: [
        ["antec", "O que a loja paga na entrada?", ["Antecipação parcial", "Diferença de alíquotas (DIFAL)", "ICMS por substituição, com MVA", "Nada, só na venda"], `Interestadual e para revenda: antecipação parcial, em qualquer regime${sn ? ", inclusive no Simples" : ""}.`, "art. 12-A"],
        ["aliq", `Quanto veio destacado na nota de ${uf}?`, op(pct(i), pct(i === 7 ? 12 : 7), "4%", "20,5%"), i === 7 ? "Sul e Sudeste, menos o Espírito Santo, mandam 7% para a Bahia." : "Norte, Nordeste, Centro-Oeste e Espírito Santo mandam 12%.", "Res. Senado 22/89"],
        ["antec", "Qual é o valor da antecipação parcial, antes de qualquer desconto?", op(v * (A - i / 100), v * (A - (i === 7 ? .12 : .07)), v * A, v * i / 100), `${R(v)} × 20,5% = ${R(r2(v * A))}. Menos ${R(r2(v * i / 100))} da nota.`, "arts. 12-A e 23, III"],
        sn ? ["antec", "Quando a loja revender, a mercadoria já está com a tributação encerrada?", ["Não, a parcial não encerra a fase", "Sim, como na substituição", "Só se a venda for no mesmo mês"], "A parcial nunca encerra a fase de tributação.", "art. 12-A, § 1º"] : ["cred", "E esse valor pago, o que acontece com ele?", ["Vira crédito da loja", "É custo definitivo", "Volta em dinheiro no fim do ano"], "No regime normal, a parcial é escriturada como crédito. Ela não encerra a fase.", "art. 26, § 6º"]] };
    },
    difalc() {
      const [uf, i] = um(DE), v = mil(2000, 12000, 1000), k = i / 100, b2 = (v - v * k) / (1 - A), dif = r2(b2 * A - v * k), bem = um(["prateleiras", "um ar-condicionado", "computadores", "uma balança", "uma câmara fria"]);
      return { t: "Compra para usar na empresa", h: `Um mercado de ${um(BA)}, inscrito como contribuinte, compra de ${uf} ${bem} para **usar no próprio negócio**. A nota é de ${R(v)}, com ${i}% de ICMS destacado.`, p: [
        ["difal", "Quem recolhe a diferença de alíquotas?", ["O mercado, que é contribuinte", `O vendedor de ${uf}`, "A transportadora"], "Destinatário contribuinte recolhe ele mesmo.", "art. 2º, § 4º, I"],
        ["fg", "Em que momento ela nasce?", ["Na entrada ou utilização do bem", "Na saída do vendedor", "No pagamento da compra"], "Para o contribuinte, o fato gerador é a entrada ou a utilização.", "art. 4º, XV"],
        ["difal", "Quanto é o DIFAL? A base é dupla.", op(dif, r2(v * (A - k)), r2(v * A), r2(b2 * A)), `Tira o ICMS de fora: ${R(r2(v - v * k))}. Divide por 0,795: ${R(r2(b2))}. Aplica 20,5% e abate ${R(r2(v * k))}.`, "art. 17, XI e § 6º"]] };
    },
    difaln() {
      const [uf, i] = um(DE), v = mil(500, 5000), k = i / 100, bem = um(["uma geladeira", "um sofá", "uma guitarra", "uma televisão", "uma bicicleta"]);
      return { t: "Compra pela internet", h: `Uma pessoa que mora em ${um(BA)} compra ${bem} nacional de uma loja de ${uf} e recebe em casa. O valor da operação é ${R(v)}.`, p: [
        ["difal", "Quem deve recolher o DIFAL para a Bahia?", [`A loja de ${uf}`, "O comprador", "Ninguém, porque o comprador é pessoa física"], "Destinatário não contribuinte: quem recolhe é o remetente.", "art. 2º, § 4º, II"],
        ["fg", "Quando nasce esse DIFAL?", ["Na saída da loja", "Na chegada à casa do comprador", "Na emissão do boleto"], "Para não contribuinte, o fato gerador é a saída interestadual.", "art. 4º, XVI"],
        ["difal", "Quanto vai para a Bahia? A base é única.", op(v * (A - k), r2(((v - v * k) / .795) * A - v * k), v * A, v * k), `${R(v)} × (20,5% − ${i}%).`, "arts. 15, § 7º, e 17, XI-A"]] };
    },
    importa() {
      const B = um([4000, 6000, 8000, 10000, 20000]), s = B * .795, va = Math.round(s * .64), ii = Math.round(s * .1), ipi = Math.round(s * .08), o = s - va - ii - ipi, q = um(["um fotógrafo", "uma dentista", "um músico", "um professor"]), b = um(["uma câmera", "um aparelho de raio X", "um violino", "um telescópio"]);
      return { t: "Chegou de navio", h: `${q[0].toUpperCase() + q.slice(1)} de Salvador, sem inscrição estadual, importa ${b} para uso próprio. Valor aduaneiro ${R(va)}, Imposto de Importação ${R(ii)}, IPI ${R(ipi)}, demais contribuições e despesas aduaneiras ${R(o)}.`, p: [
        ["contrib", "Quem importou é contribuinte do ICMS?", ["Sim, mesmo sem habitualidade", "Não, por ser pessoa física", "Não, porque o bem não será revendido"], "Importar basta. Não se exige habitualidade nem intuito comercial.", "art. 5º, § 1º, I"],
        ["fg", "Quando nasce o ICMS?", ["No desembaraço aduaneiro", "Na chegada do navio", "Na entrada em casa"], "Desembaraço. É também a Súmula Vinculante 48.", "art. 4º, IX"],
        ["base", "Qual é a base de cálculo, com o ICMS por dentro?", op(B, s, va, r2(s * 1.205)), `Soma tudo: ${R(s)}. Depois divide por 0,795.`, "art. 17, VI e § 1º, I"],
        ["aliq", "Com alíquota de 20,5%, quanto de ICMS?", op(B * A, r2(s * A), r2(va * A), r2(B * .12)), `${R(B)} × 20,5%.`, "arts. 15, I, e 24"]] };
    },
    st() {
      const v = um([1000, 2000, 3000, 5000, 8000, 10000]), m = um([30, 40, 50, 60]), f = um([0, 0, 200, 500]), b = r2((v + f) * (1 + m / 100)), val = r2(b * A - v * A);
      return { t: "Substituição tributária", h: `Uma indústria baiana vende por ${R(v)} mercadoria sujeita à substituição a um varejista de ${um(BA)}. ${f ? `Há ${R(f)} de frete, contratado com terceiro e cobrado do comprador, fora da base da operação própria. ` : "Não há frete, seguro nem IPI. "}A MVA é de ${m}%. Alíquota interna de 20,5%.`, p: [
        ["st", "Quem calcula e retém o imposto das próximas vendas?", ["A indústria", "O varejista", "O consumidor"], "Quem vende mercadoria do Anexo I a outro contribuinte retém por substituição.", "art. 8º, II"],
        ["st", "Qual é a base da substituição?", op(b, v + f, r2(v * (1 + m / 100) + f), r2(v * A * (1 + m / 100)), r2(b * 1.1)), `${f ? `(${R(v)} + ${R(f)})` : R(v)} × 1,${m}.`, "art. 23, II"],
        ["st", "Quanto é retido de ICMS-ST?", op(val, r2(b * A), r2(v * A), r2((b - v - f) * .12)), `${R(b)} × 20,5% = ${R(r2(b * A))}. Menos ${R(r2(v * A))} da operação própria.`, "art. 23, § 5º"],
        ["st", "E na venda ao consumidor?", ["Não há mais ICMS: a fase encerrou", "O varejista paga a diferença do mês", "O varejista paga 20,5% de novo"], "Na substituição, as fases seguintes ficam encerradas.", "art. 9º"]] };
    },
    exporta() {
      const x = um([["o navio afundou com a carga antes do embarque para o exterior", "a perda da mercadoria faz a exportação não se efetivar", true], ["a trading vendeu tudo no mercado interno", "a exportação não se efetivou", true], ["o negócio foi desfeito e a mercadoria voltou à indústria", "o retorno por desfazimento do negócio é a exceção", false]]);
      return { t: "Rumo ao exterior", h: `Uma indústria de ${um(BA)} envia ${um(["cacau", "celulose", "frutas", "algodão"])} a uma trading, com **fim específico de exportação**.`, p: [
        ["naoinc", "Essa remessa paga ICMS?", ["Não, é equiparada à exportação", "Sim, porque é venda interna", "Sim, com crédito para a trading"], "Remessa com fim específico de exportação se equipara à exportação.", "art. 3º, II, “a”"],
        ["naoinc", "E o frete da indústria até a trading?", ["É tributado", "Também não incide", "Fica suspenso até o embarque"], "A alínea “b” deixa o transporte dessa remessa fora do benefício.", "art. 3º, II, “b”"],
        ["resp", `Depois, ${x[0]}. O ICMS fica devido?`, x[2] ? ["Sim, porque a exportação não aconteceu", "Não, a remessa já foi liberada", "Só a multa"] : ["Não, é a exceção da lei", "Sim, porque não houve exportação", "Sim, com multa de 100%"], x[1][0].toUpperCase() + x[1].slice(1) + ".", "art. 3º, II, “c”"]] };
    },
    transfere() {
      const d = um(["Recife", "Aracaju", "São Paulo", "Fortaleza"]);
      return { t: "Mesma dona, duas lojas", h: `Uma rede transfere ${um(BENS)} da loja de Salvador para a loja **dela mesma** em ${d}. Não fez nenhuma opção especial na transferência.`, p: [
        ["fg", "Nasce ICMS nessa saída?", ["Não, é mesma titularidade", "Sim, 12%", "Sim, sobre o custo"], "Entre estabelecimentos do mesmo titular não ocorre fato gerador.", "art. 4º, § 9º"],
        ["cred", "E o crédito das compras anteriores?", ["Fica mantido", "Deve ser estornado", "Fica suspenso até a venda"], "A lei mantém o crédito. O destino recebe até a alíquota interestadual, e a origem fica com a sobra.", "art. 4º, § 9º"]] };
    },
    onibus() {
      const c = um([["de Salvador para Ilhéus", "Sim, é intermunicipal"], ["de Itabuna para Aracaju", "Sim, é interestadual"], ["do centro de Salvador até o bairro de Itapuã", "Não, é municipal e paga ISS"]]), inc = c[1].startsWith("Sim"), ie = /Aracaju/.test(c[0]);
      return { t: "Passageiros a bordo", h: `Uma empresa de ônibus leva passageiros ${c[0]}. Os passageiros não são contribuintes.`, p: [
        ["incid", "O ICMS incide sobre essa passagem?", [c[1], ...["Sim, é intermunicipal", "Sim, é interestadual", "Não, é municipal e paga ISS", "Não, porque leva pessoas"].filter(x => x !== c[1] && !(inc && /^Sim/.test(x))).slice(0, 2)], "Transporte entre municípios ou estados é ICMS, para pessoas ou cargas. Dentro do município é ISS.", "art. 2º, VI"],
        ...(inc ? [["local", "Qual é o local da prestação?", ["Onde o transporte começa", "Onde ele termina", "Onde fica a sede da empresa"], "Transporte: vale o início.", "art. 13, II, “a”"]] : []), ...(ie ? [["difal", "Como fica o imposto desse trecho interestadual?", ["Todo da Bahia, pela alíquota interna", "Dividido entre Bahia e Sergipe", "Todo de Sergipe"], "O passageiro é tratado como consumidor localizado na Bahia.", "art. 13, § 6º"]] : [])] };
    },
    semnota() {
      const v = mil(2000, 10000, 1000);
      return { t: "Parado no posto fiscal", h: `Um caminhão é parado perto de ${um(BA)} com ${um(BENS)} **sem nota fiscal**. O ICMS devido sobre a carga é de ${R(v)}.`, p: [
        ["local", "Qual é o local da operação?", ["Onde a carga foi encontrada", "Onde mora o dono da carga", "A sede da transportadora"], "Mercadoria irregular: o local é onde ela estiver.", "art. 13, I, “b”"],
        ["resp", "De quem o fisco pode cobrar?", ["Do transportador, como solidário, e também do contribuinte", "Só do dono da carga", "Só do motorista"], "Quem transporta sem nota responde junto, e o fisco escolhe.", "art. 6º, III, “d”, e § 3º"],
        ["obrig", "A nota aparece no dia seguinte. Resolve?", ["Não, trânsito irregular não se corrige depois", "Sim, se for eletrônica", "Sim, se o imposto for pago junto"], "A apresentação posterior do documento não conserta.", "art. 40, § 6º"],
        ["multas", "Qual é a multa?", op(v, v * .6, v * .5, v * .01), "Operação sem documento fiscal: 100% do imposto.", "art. 42, IV, “a”"]] };
    },
    auto() {
      const imp = um([1000, 2000, 5000, 10000, 20000]), [sit, m, red, pq, b] = um([["não reteve o ICMS que devia reter por substituição", 60, true, "ST que não foi retida: 60%.", "art. 42, II, “e”"], ["reteve o ICMS por substituição e não recolheu", 100, true, "ST retida e não recolhida: 100%.", "art. 42, V, “a”"], ["aplicou alíquota errada em notas escrituradas e pagou a menos", 60, true, "Erro sem dolo, com nota escriturada: 60%.", "art. 42, II"], ["vendeu sem emitir documento fiscal", 100, false, "Venda sem documento: 100%.", "art. 42, IV"]]), [q, rd, bq] = um([["à vista, antes de vencer o prazo de defesa", 90, "art. 45, § 1º"], ["parcelado, antes de vencer o prazo de defesa", 70, "art. 45, I"], ["antes da inscrição em dívida ativa, já fora do prazo de defesa", 35, "art. 45, II"], ["depois da inscrição, mas antes da execução fiscal", 25, "art. 45, III"]]), mt = imp * m / 100;
      return { t: "Auto de infração", h: `Uma empresa de ${um(BA)} ${sit}. O imposto cobrado no auto é de ${R(imp)}. Ela resolve pagar **${q}**.`, p: [
        ["multas", "Qual é a multa do auto?", op(mt, imp * (m === 60 ? 1 : .6), imp * .5, imp * .01), pq, b],
        ["multas", "Qual é a redução que ela consegue?", red ? op(rd + "%", ...[90, 70, 35, 25].filter(x => x !== rd).map(x => x + "%")) : ["Nenhuma: essa multa não tem redução", rd + "%", "50%", (rd === 35 ? 25 : 35) + "%"], red ? "A escada é 90, 70, 35 e 25. Quanto mais tarde, menor o desconto." : "O art. 45 alcança os incisos II, III, VII e V, “a”. Falta de documento é o inciso IV.", red ? bq : "art. 45"],
        ["multas", "Quanto ela paga de multa?", red ? op(r2(mt * (1 - rd / 100)), r2(mt * rd / 100), mt, r2(mt * (rd === 90 ? .3 : .1))) : op(mt, r2(mt * .1), r2(mt * .65), r2(mt * .3)), red ? `${R(mt)} menos ${rd}%.` : `Fica o valor cheio: ${R(mt)}.`, red ? bq : "arts. 42, IV, e 45"]] };
    },
    ativo() {
      const t = um([2400, 4800, 9600, 24000, 48000]), a = um([40, 50, 60, 70]), e = um([10, 20, 30]), k = (a + e) / 100;
      return { t: "Máquina nova na fábrica", h: `Uma indústria compra uma máquina para o ativo permanente, com ${R(t)} de ICMS na nota. No mês, ${a}% das saídas foram tributadas, ${e}% foram para o **exterior** e o resto foi isento.`, p: [
        ["cred", "Em quantas partes o crédito é tomado?", op("48 meses", "60 meses", "12 meses", "De uma vez"), "Um quarenta e oito avos por mês, a partir do mês da entrada.", "art. 29, § 6º, I"],
        ["cred", "A exportação conta como saída tributada?", ["Sim, é equiparada", "Não, porque não paga ICMS", "Conta pela metade"], "Para essa conta, saída para o exterior equivale a tributada.", "art. 29, § 6º, III"],
        ["cred", "Quanto de crédito nesse mês?", op(r2(t / 48 * k), r2(t / 48 * a / 100), r2(t / 48), r2(t / 60 * k)), `${R(t)} ÷ 48 = ${R(r2(t / 48))}. Vezes ${a + e}%.`, "art. 29, § 6º"]] };
    },
    prato() {
      const c = um([80, 120, 150, 200]), b = um([20, 30, 40]), s = um([10, 15, 20]);
      return { t: "Mesa para dois", h: `Um restaurante de ${um(BA)} cobra ${R(c)} pela comida, ${R(b)} pelas bebidas e ${R(s)} por um serviço prestado por ele junto com a refeição.`, p: [
        ["incid", "Sobre o que incide o ICMS?", ["Sobre tudo, serviço incluído", "Só sobre as bebidas", "Sobre a comida e a bebida; o serviço paga ISS"], "No fornecimento de alimentação, a lei inclui os serviços prestados.", "art. 2º, I"],
        ["base", "Qual é a base de cálculo?", op(c + b + s, c + b, c, b), `${R(c)} + ${R(b)} + ${R(s)}.`, "art. 17, II"]] };
    },
    oficina() {
      const pe = mil(300, 1500, 100), mo = mil(200, 900, 100);
      return { t: "Carro na oficina", h: `Uma oficina conserta um carro: ${R(pe)} de peças e ${R(mo)} de mão de obra. O conserto está na lista do ISS, e a lei complementar **ressalva** o ICMS sobre as peças.`, p: [
        ["incid", "Quem tributa o quê?", ["ICMS nas peças, ISS na mão de obra", "ISS em tudo", "ICMS em tudo"], "Serviço na lista com ressalva expressa: cada imposto fica com a sua parte.", "art. 2º, II, “b”"],
        ["base", "Qual é a base do ICMS?", op(pe, pe + mo, mo, r2(pe * .795)), "Só o valor das peças fornecidas.", "art. 17, III, “b”"]] };
    },
    livraria() {
      const x = um([["o frete dos livros até outra cidade", "Não incide: o transporte dos livros também está fora", "O inciso I inclui o serviço de transporte dos mesmos.", ["Incide, porque frete é serviço", "Incide só se for outro estado"]], ["as canecas vendidas no balcão", "Incide: caneca é mercadoria comum", "O benefício é de livros, jornais, periódicos e do papel destinado à impressão. Caneca não entra.", ["Não incide, porque é livraria", "Incide pela metade"]]]);
      return { t: "Caixa de livros", h: `Uma livraria de ${um(BA)} vende livros para clientes de toda a Bahia.`, p: [["naoinc", "A venda dos livros paga ICMS?", ["Não incide", "Paga 7%", "Paga 20,5%"], "Livros, jornais, periódicos e o papel de impressão estão fora.", "art. 3º, I"], ["naoinc", `E ${x[0]}?`, [x[1], ...x[3]], x[2], "art. 3º, I"]] };
    },
    mes() {
      const d = mil(8000, 20000, 1000), c = mil(3000, 15000, 1000), s = um([0, 1000, 2000, 3000]), x = d - c - s;
      return { t: "Fechando o mês", h: `No fim do mês, uma loja soma ${R(d)} de débitos e ${R(c)} de créditos. ${s ? `Veio do mês anterior um saldo credor de ${R(s)}.` : "Não veio saldo do mês anterior."}`, p: [
        ["apur", "O que acontece?", x > 0 ? op(`Paga ${R(x)}`, `Paga ${R(d - c === x ? d : d - c)}`, `Paga ${R(d)}`, `Leva ${R(x)} para o mês seguinte`) : x < 0 ? op(`Leva ${R(-x)} para o mês seguinte`, `Recebe ${R(-x)} em dinheiro`, `Paga ${R(d)}`, "Perde o crédito que sobrou") : ["Não paga nem transporta nada", `Paga ${R(d)}`, `Leva ${R(c)} para o mês seguinte`], x > 0 ? `${R(d)} − ${R(c)}${s ? ` − ${R(s)}` : ""}.` : x < 0 ? "Crédito maior que débito vira saldo credor e passa para o período seguinte." : "Débitos e créditos empataram: nada a pagar e nada a transportar.", "arts. 25 e 26"]] };
    }
  };
  const nomes = Object.keys(T); let recentes = [];
  const gera = n => { const k = n || um(nomes.filter(x => !recentes.includes(x))); recentes = [...recentes, k].slice(-7); return { k, ...T[k]() }; };

  let ativa = null;
  function abre(n) {
    const c = ativa = gera(n); let i = 0, certas = 0; Palco.rotulos([]); if (Palco.ok) { Vida.semCapi(); Vida.carga(Porto.por[c.p[0][0]], !Vida.temCarga); Vida.temCarga = true; } Palco.mira("carga", c.p[0][0]); Som.toca("voa");
    const topo = () => `<button class="redondo" id="sai" data-t="escape" aria-label="Sair da rota">${ic("x")}</button><div class="onde"><b>${esc(c.t)}</b><div class="paradas" aria-hidden="true">${c.p.map((p, j) => `<i class="${j < i ? "ok" : j === i ? "eu" : ""}" style="${DP[p[0]].tons}"></i>`).join("")}</div></div><span class="cont">${Math.min(i + 1, c.p.length)}/${c.p.length}</span>`;
    const sai = () => { ativa = null; if (Palco.ok) { Vida.semCarga(); Vida.temCarga = false; } vai("treinar"); };
    Painel.mostra({ classe: "rota", topo: topo(), corpo: `<p class="meta">Carga ${(Estado.s.rec.rota || 0) + 1}</p><h2>${esc(c.t)}</h2><div class="texto">${paras(c.h)}</div>`, pe: `<button class="bt" id="px" data-t="enter">Levar à primeira doca</button>` }, () => { $("#sai").onclick = sai; $("#px").onclick = passo; });
    function passo() {
      const p = c.p[i]; if (!p) return fim(); const d = DP[p[0]], ops = sorteia(p[2]); if (Palco.ok) Vida.carga(Porto.por[d.id]); Palco.mira("carga", d.id); if (i) Som.toca("voa");
      Painel.mostra({ classe: "teste rota", tons: d.tons, topo: topo(), corpo: `<p class="meta">Doca ${esc(d.nome)}</p><details class="caso"><summary>Rever a carga</summary>${paras(c.h)}</details><h2 class="perg">${rico(p[1])}</h2><div class="ops">${ops.map((o, j) => `<button class="op" data-t="${j + 1} ${"abcd"[j]}"><i>${"ABCD"[j]}</i><span>${esc(o)}</span></button>`).join("")}</div>` }, q => {
        $("#sai").onclick = sai; $("details", q).ontoggle = Palco.refaz; $$(".op", q).forEach((b, j) => { b.onclick = () => { const ok = ops[j] === p[2][0]; $$(".op", q).forEach((x, z) => { x.disabled = true; x.classList.add(ops[z] === p[2][0] ? "certa" : z === j ? "errada" : "apaga"); }); if (ok) certas++; Estado.pontua(d.id, ok); Estado.grava(); Som.toca(ok ? "certo" : "errado"); if (ok) Palco.festa(d.id, -1, 26); i++;
          const r = document.createElement("div"); r.className = "ret " + (ok ? "bom" : "ruim"); r.innerHTML = `<p><b>${ok ? "Certo." : "Não é isso."}</b> ${rico(p[3])}</p><p class="base">${bases(p[4])}</p>`; $(".pcorpo", q).append(r); const pe = document.createElement("footer"); pe.className = "ppe"; pe.innerHTML = `<button class="bt" id="px" data-t="enter">${i < c.p.length ? `Seguir para ${esc(DP[c.p[i][0]].nome)}` : "Liberar a carga"}</button>`; q.append(pe); $("#px").onclick = passo; setTimeout(() => { $("#px") && $("#px").focus({ preventScroll: true }); r.scrollIntoView({ block: "nearest", behavior: CALMO.matches ? "auto" : "smooth" }); }, 40); Palco.refaz(); }; });
      });
    }
    function fim() {
      Estado.s.rec.rota = (Estado.s.rec.rota || 0) + 1; Estado.grava(); const tudo = certas === c.p.length; Som.toca(tudo ? "vitoria" : "certo"); Palco.festa(c.p[c.p.length - 1][0], -1, tudo ? 120 : 40);
      Painel.mostra({ classe: "rota", topo: topo(), corpo: `<h2>${tudo ? "Carga liberada" : `${certas} de ${c.p.length} paradas certas`}</h2><ol class="recibo">${c.p.map(p => `<li style="${DP[p[0]].tons}"><span>${esc(liso(p[1]))}</span><b>${esc(p[2][0])}</b></li>`).join("")}</ol>`, pe: `<button class="bt" id="px" data-t="enter">Próxima carga</button><button class="bt cl" id="fx">Parar por aqui</button>` }, () => { $("#sai").onclick = $("#fx").onclick = sai; $("#px").onclick = () => abre(); });
    }
  }
  return { abre, gera, nomes, larga() { if (ativa && Palco.ok) { Vida.semCarga(); Vida.temCarga = false; } ativa = null; } };
})();
