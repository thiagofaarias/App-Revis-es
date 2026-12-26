/* Gerador de documentos fiscais para auditar. Cada cenário devolve as linhas certas e os erros plausíveis.
   ko: [texto errado, por que está errado, ilha de onde veio a confusão (opcional)]. */
(() => {
  const N = (a, b, p = 1) => Math.round((a + Math.random() * (b - a)) / p) * p;
  const um = l => l[Math.floor(Math.random() * l.length)];
  const R = v => "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pc = v => v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + "%";
  const L = (d, k, ok, porque, ko = []) => ({ d, k, ok, porque, ko });
  const NAO = "Vedado", SIM = "Permitido";

  const C = {
    bar() { const c = N(200, 900, 10), p = um([10, 12, 15]), g = c * p / 100;
      return { r: "bar", doc: "Conta de restaurante", de: "Cantina do Porto", para: "Construtora Horizonte (regime regular)", itens: [["Refeições e sucos feitos na casa", c], [`Gorjeta de ${p}%, toda repassada aos garçons`, g]], linhas: [
        L("pega", "Regime", "Bares e restaurantes", "Alimentação preparada em restaurante: art. 273.", [["Hotelaria e parques", "É restaurante, não hospedagem (art. 273).", "hotel"]]),
        L("base", "Base de cálculo", R(c), "Gorjeta de até 15% repassada ao empregado sai da base (art. 274).", [[R(c + g), `A gorjeta de ${p}% não passou de 15% e foi toda repassada: sai da base (art. 274).`]]),
        L("aliq", "Alíquota", "Redução de 40%", "Boteco 40 (art. 275).", [["Redução de 60%", "60 é plano de saúde. Boteco é 40 (art. 275).", "saude"], ["Alíquota cheia", "Cheia é aposta. Boteco tem redução de 40% (art. 275).", "prog"]]),
        L("cred", "Crédito do comprador", NAO, "Quem compra a refeição não credita (art. 276).", [[SIM, "Cancela fechada no boteco, mesmo em almoço de negócios (art. 276).", "agencia"]])] }; },
    cerveja() { const c = N(150, 600, 10), b = N(60, 240, 10);
      return { r: "bar", doc: "Conta de bar", de: "Bar da Orla", para: "Marina (consumidora final)", itens: [["Porções e suco natural", c], ["Caipirinhas preparadas no balcão", b]], linhas: [
        L("base", "Base no regime de bares", R(c), "Bebida alcoólica fica fora do regime (art. 273, § 2º).", [[R(c + b), "A caipirinha é bebida alcoólica: fica fora do regime, mesmo feita ali (art. 273, § 2º, III)."]]),
        L("aliq", "Alíquota das porções", "Redução de 40%", "Boteco 40 (art. 275).", [["Redução de 70%", "70 é aluguel. Comida de bar é 40 (art. 275).", "imov"], ["Redução de 30%", "30 é plano de pet. Comida de bar é 40 (art. 275).", "saude"]]),
        L("pega", "Tratamento da caipirinha", "Fora do regime específico", "Álcool fica do lado de fora (art. 273, § 2º, III).", [["Redução de 40%, porque foi preparada no local", "O preparo no local vale para bebida sem álcool (art. 273)."]]),
        L("cred", "Crédito do comprador", NAO, "Cancela fechada (art. 276).")] }; },
    hotel() { const n = N(2, 8), d = N(180, 520, 10), t = n * d;
      return { r: "hotel", doc: "Fatura de hospedagem", de: "Hotel Maré Alta", para: "Indústria Serrana (regime regular)", itens: [[`${n} diárias para um vendedor em viagem`, t]], linhas: [
        L("pega", "Regime", "Hotelaria e parques", "Hospedagem: art. 278.", [["Bens imóveis", "Hospedagem em hotel não é locação de imóvel (arts. 253 e 278).", "imov"]]),
        L("base", "Base de cálculo", R(t), "O valor da operação (art. 280)."),
        L("aliq", "Alíquota", "Redução de 40%", "Clube dos 40 (art. 281).", [["Redução de 70%", "70 é aluguel. Hotel é 40 (art. 281).", "imov"], ["Redução de 60%", "60 é plano de saúde. Hotel é 40 (art. 281).", "saude"]]),
        L("cred", "Crédito do comprador", NAO, "Hóspede sai de mãos vazias (art. 283).", [[SIM, "No hotel é vedado. Quem abre a cancela é a agência de turismo (arts. 283 e 290).", "agencia"]])] }; },
    temporada() { const n = N(12, 85), d = N(120, 400, 10), t = n * d;
      return { r: "hotel", doc: "Contrato de temporada", de: "Locadora do regime regular", para: "Família em férias", itens: [[`Apartamento residencial por ${n} dias seguidos`, t]], linhas: [
        L("pega", "Regime", "Regras de hotelaria", "Até 90 dias seguidos, vira hotelaria (art. 253).", [["Locação de bens imóveis", `${n} dias não passam de 90: segue as regras de hotelaria (art. 253).`, "imov"]]),
        L("base", "Base de cálculo", R(t), "Valor da operação. O redutor de R$ 600 é da locação residencial comum (arts. 260 e 280).", [[R(t - 600), "O redutor social de R$ 600 é do aluguel comum, e este segue a hotelaria (arts. 253 e 260).", "imov"]]),
        L("aliq", "Alíquota", "Redução de 40%", "A do hotel (arts. 253 e 281).", [["Redução de 70%", `70 é do aluguel comum. Com ${n} dias, vale a do hotel: 40 (arts. 253 e 281).`, "imov"]])] }; },
    aluguel() { const v = N(1800, 6000, 100);
      return { r: "imov", doc: "Recibo de aluguel residencial", nota: "Valores originais da lei, sem IPCA.", de: "Locadora do regime regular", para: "Inquilino pessoa física", itens: [["Aluguel do mês, contrato de 30 meses", v]], linhas: [
        L("pega", "Regime", "Bens imóveis", "Passou de 90 dias: locação comum.", [["Regras de hotelaria", "Hotelaria só até 90 dias. Aqui são 30 meses (art. 253).", "hotel"]]),
        L("base", "Base de cálculo", R(v - 600), "Redutor social de R$ 600 por mês (art. 260).", [[R(v), "Faltou o redutor social de R$ 600 por mês do aluguel residencial (art. 260)."], [R(v - 100), "O redutor do aluguel residencial é de R$ 600 por mês (art. 260)."]]),
        L("aliq", "Alíquota", "Redução de 70%", "ALUGUEL tem 7 letras (art. 261).", [["Redução de 50%", "50 é da venda. Aluguel é 70 (art. 261, parágrafo único)."], ["Redução de 40%", "40 é do hotel. Aluguel comum é 70 (art. 261).", "hotel"]])] }; },
    loja() { const v = N(4000, 15000, 500);
      return { r: "imov", doc: "Recibo de aluguel comercial", de: "Imobiliária Pontal", para: "Farmácia do Cais (regime regular)", itens: [["Aluguel mensal de uma loja, contrato de 5 anos", v]], linhas: [
        L("base", "Base de cálculo", R(v), "O redutor de R$ 600 é só do aluguel residencial (art. 260).", [[R(v - 600), "Loja não é residência: não tem o redutor social de R$ 600 (art. 260)."]]),
        L("aliq", "Alíquota", "Redução de 70%", "Locação de qualquer imóvel: 70 (art. 261).", [["Redução de 50%", "50 é da venda. Locação é 70, comercial também (art. 261)."]]),
        L("cred", "Crédito do comprador", SIM, "O capítulo não proíbe: vale a regra geral do regime regular.", [[NAO, "O capítulo dos imóveis não proíbe o crédito do locatário do regime regular.", "hotel"]])] }; },
    casa() { const v = N(500, 900, 10) * 1000, a = N(200, 350, 10) * 1000;
      return { r: "imov", doc: "Escritura de venda", nota: "Valores originais da lei, sem IPCA.", de: "Construtora do regime regular", para: "Comprador pessoa física", itens: [["Apartamento residencial novo", v], ["Redutor de ajuste do imóvel (informado)", a]], linhas: [
        L("base", "Base de cálculo", R(v - a - 1e5), "Valor menos redutor de ajuste menos R$ 100 mil (arts. 257 e 259).", [[R(v - a), "Faltou o redutor social de R$ 100 mil da casa nova (art. 259)."], [R(v - a - 3e4), "R$ 30 mil é do lote. Residencial novo tem R$ 100 mil (art. 259)."], [R(v - 1e5), "Faltou abater o redutor de ajuste (art. 257)."]]),
        L("aliq", "Alíquota", "Redução de 50%", "VENDA tem 5 letras (art. 261).", [["Redução de 70%", "70 é do aluguel. Venda é 50 (art. 261)."], ["Redução de 60%", "60 é do plano de saúde. Venda de imóvel é 50 (art. 261).", "saude"]]),
        L("pega", "Regime", "Bens imóveis", "Arts. 251 a 270.")] }; },
    lote() { const v = N(150, 300, 10) * 1000, a = N(50, 100, 10) * 1000;
      return { r: "imov", doc: "Contrato de venda de lote", nota: "Valores originais da lei, sem IPCA.", de: "Loteadora do regime regular", para: "Comprador pessoa física", itens: [["Lote residencial", v], ["Redutor de ajuste do lote (informado)", a]], linhas: [
        L("base", "Base de cálculo", R(v - a - 3e4), "Lote residencial: redutor social de R$ 30 mil (art. 259).", [[R(v - a - 1e5 > 0 ? v - a - 1e5 : v - a), v - a - 1e5 > 0 ? "R$ 100 mil é da casa nova. Lote tem R$ 30 mil (art. 259)." : "Faltou o redutor social de R$ 30 mil do lote (art. 259)."]]),
        L("aliq", "Alíquota", "Redução de 50%", "Venda é 50 (art. 261).", [["Redução de 70%", "70 é do aluguel. Venda é 50 (art. 261)."]]),
        L("pega", "Regime", "Bens imóveis", "Arts. 251 a 270.")] }; },
    plano() { const m = N(20, 60) * 1e5, i = Math.round(m * um([.6, .7, .75, .8]));
      return { r: "saude", doc: "Apuração mensal da operadora", de: "Plano Vida Boa", para: "Empresas com convenção coletiva", itens: [["Mensalidades recebidas", m], ["Consultas, exames e internações pagas", i]], linhas: [
        L("base", "Base de cálculo", R(m - i), "Mensalidades menos indenizações pagas (art. 235).", [[R(m), "Faltou deduzir o que o plano gastou com os eventos cobertos (art. 235)."]]),
        L("aliq", "Alíquota", "Redução de 60%", "Gente 60 (art. 237).", [["Redução de 30%", "30 é do plano de pet. Gente é 60 (arts. 237 e 243)."], ["Redução de 40%", "40 é do clube do hotel e do boteco. Plano é 60 (art. 237).", "hotel"]]),
        L("cred", "Crédito da empresa que dá o plano aos empregados por convenção", SIM, "É a portinha verde (art. 238, parágrafo único).", [[NAO + ", sem exceção", "Existe exceção: plano dos empregados previsto em acordo ou convenção coletiva (art. 238, parágrafo único).", "prog"]])] }; },
    pet() { const v = N(60, 300, 10);
      return { r: "saude", doc: "Mensalidade de plano pet", de: "Plano Amigo Fiel", para: "Empresa de vigilância (regime regular)", itens: [["Plano de saúde do cão de guarda", v]], linhas: [
        L("pega", "Regime", "Planos de saúde", "Plano de animal doméstico está no mesmo capítulo (art. 243).", [["Fora dos regimes específicos", "Plano de pet está no capítulo dos planos de saúde (art. 243).", "fora"]]),
        L("aliq", "Alíquota", "Redução de 30%", "Pet 30 (art. 243).", [["Redução de 60%", "60 é do plano de gente. Pet é 30 (art. 243)."]]),
        L("cred", "Crédito do comprador", NAO, "Sem exceção para pet (art. 243).", [[SIM, "A exceção dos empregados é do plano de gente. Pet não credita (art. 243)."]])] }; },
    aposta() { const a = N(10, 90) * 1e5, p = Math.round(a * um([.6, .65, .7])), d = Math.round(a * .1);
      return { r: "prog", doc: "Apuração mensal de apostas", de: "Loteria Estrela", para: "Apostadores", itens: [["Arrecadação", a], ["Prêmios pagos", p], ["Destinações obrigatórias por lei", d]], linhas: [
        L("base", "Base de cálculo", R(a - p - d), "Arrecadação menos prêmios e destinações legais (art. 245).", [[R(a - p), "Faltou tirar as destinações obrigatórias por lei (art. 245)."], [R(a), "Os prêmios e as destinações legais saem da base (art. 245)."]]),
        L("aliq", "Alíquota", "Cheia, sem redução", "Aposta não ganha desconto (art. 246).", [["Redução de 40%", "40 é parque de diversão. Aposta paga a cheia (art. 246).", "hotel"], ["Redução de 60%", "60 é plano de saúde. Aposta paga a cheia (art. 246).", "saude"]]),
        L("cred", "Crédito do apostador", NAO, "Cancela fechada (art. 247).", [[SIM, "Apostador nunca credita (art. 247)."]])] }; },
    gasolina() { const q = N(5, 30) * 1000, p = N(5, 6.5, .1);
      return { r: "comb", doc: "Nota de combustível", de: "Refinaria Costa Azul", para: "Posto Trevo (compra para revender)", itens: [[`${q.toLocaleString("pt-BR")} litros de gasolina`, +(q * p).toFixed(2)]], linhas: [
        L("base", "Base de cálculo", q.toLocaleString("pt-BR") + " litros", "A base é a quantidade (art. 173).", [[R(+(q * p).toFixed(2)), "No posto a balança mede litro, não preço (art. 173)."]]),
        L("aliq", "Alíquota", "R$ por litro, igual no país", "Específica por unidade de medida e uniforme (art. 174).", [["R$ por litro, definida por cada estado", "A alíquota é uniforme em todo o país (art. 174)."], ["Percentual sobre o preço da bomba", "É valor em reais por litro, não percentual (art. 174)."]]),
        L("cred", "Crédito do comprador", NAO, "Comprou para revender: não credita (art. 180).", [[SIM, "Quem compra para revender não credita (art. 180)."]]),
        L("pega", "Incidência", "Uma única vez", "Monofásica (art. 172).", [["Em cada venda até o consumidor", "É monofásica: incide uma vez só (art. 172)."]])] }; },
    frota() { const q = N(2, 12) * 1000, p = N(5.5, 6.5, .1);
      return { r: "comb", doc: "Nota de combustível", de: "Distribuidora Sol", para: "Transportadora Rota Norte (frota própria)", itens: [[`${q.toLocaleString("pt-BR")} litros de diesel`, +(q * p).toFixed(2)]], linhas: [
        L("base", "Base de cálculo", q.toLocaleString("pt-BR") + " litros", "Quantidade na unidade de medida (art. 173).", [[R(+(q * p).toFixed(2)), "A base é a quantidade, não o valor da nota (art. 173)."]]),
        L("cred", "Crédito do comprador", SIM, "Comprou para usar: credita (art. 180, § 1º).", [[NAO, "A vedação é para quem revende. Frota própria credita (art. 180, § 1º)."]]),
        L("aliq", "Alíquota", "R$ por litro, igual no país", "Art. 174.", [["Redução de 40%", "Combustível não tem redução percentual: é R$ por litro (art. 174).", "transp"]])] }; },
    banco() { const e = [[2027, 10.85], [2028, 10.85], [2029, 11], [2030, 11.15], [2031, 11.3], [2032, 11.5], [2033, 12.5]], i = N(0, 6), [ano, al] = e[i], rec = N(20, 90) * 1e5, cap = Math.round(rec * um([.5, .6, .7])), adm = Math.round(rec * .1);
      const outra = um(e.filter(x => x[1] !== al))[1];
      return { r: "fin", doc: `Apuração de um banco em ${ano}`, de: "Banco Enseada", para: "Fisco", itens: [["Receita de juros", rec], ["Despesa de captação", cap], ["Despesa administrativa", adm]], linhas: [
        L("base", "Base de cálculo", R(rec - cap), "Captação deduz, despesa administrativa não (arts. 187 e 192).", [[R(rec - cap - adm), "Despesa administrativa não pode ser deduzida (art. 192)."], [R(rec), "A despesa de captação é dedutível (art. 192)."]]),
        L("aliq", "Soma de IBS e CBS", pc(al), `Escada do porquinho: ${ano} é ${pc(al)} (art. 233).`, [[pc(outra), `Em ${ano} a soma é ${pc(al)} (art. 233).`], ["Redução de 60%", "Banco não usa redução: a lei fixa o percentual (art. 233).", "saude"]]),
        L("pega", "Período de apuração", "Mensal", "Banco, Saúde e Prognósticos: BSP (art. 300).", [["Anual", "O período de apuração é mensal (art. 300)."]])] }; },
    tarifa() { const v = N(20, 80);
      return { r: "fin", doc: "Extrato de tarifa bancária", de: "Banco Enseada", para: "Correntista", itens: [["Tarifa mensal de manutenção da conta corrente", v]], linhas: [
        L("pega", "Regime", "Normas gerais, fora do regime específico", "A tarifa está na jangada (art. 184).", [["Serviços financeiros", "Tarifa de conta corrente fica fora do regime dos bancos (art. 184)."]]),
        L("aliq", "Alíquota", "A do regime geral", "Sem a escada dos bancos (art. 184).", [["Soma de 10,85%", "A escada é dos serviços do regime. Tarifa de conta fica fora (art. 184)."]]),
        L("base", "Base de cálculo", R(v), "Valor da operação, na regra geral.")] }; },
    agencia() { const t = N(40, 120) * 100, rp = Math.round(t * um([.8, .85, .9]) / 10) * 10, k = N(2, 8) * 100;
      return { r: "agencia", doc: "Fatura de agência de turismo", de: "Agência Vento Sul", para: "Clínica Aurora (regime regular)", itens: [["Pacote vendido ao cliente", t], ["Repassado a hotel e companhia aérea", rp], ["Comissão recebida do hotel", k]], linhas: [
        L("base", "Base de cálculo", R(t - rp + k), "Fica o que não repassa, mais a comissão de terceiros (art. 289).", [[R(t - rp), "Faltou somar a comissão paga pelo hotel, que entra na base (art. 289, § 2º)."], [R(t + k), "O valor repassado aos fornecedores sai da base (art. 289, I).", "hotel"]]),
        L("aliq", "Alíquota", "A mesma do hotel (redução de 40%)", "Copia o hotel na alíquota (art. 289, II).", [["Alíquota cheia", "A agência usa a alíquota da hotelaria (art. 289, II).", "prog"]]),
        L("cred", "Crédito do cliente", SIM, "E desobedece no crédito: aqui pode (art. 290).", [[NAO, "Vedado é no hotel. Na intermediação da agência o cliente credita (art. 290).", "hotel"]])] }; },
    onibus() { const n = N(3, 20), v = N(60, 220, 10);
      return { r: "transp", doc: "Bilhetes de passagem", de: "Viação Litoral (concessionária)", para: "Escritório Contábil Farol (regime regular)", itens: [[`${n} passagens de ônibus interestadual`, n * v]], linhas: [
        L("aliq", "Alíquota", "Redução de 40%", "Entre cidades ou estados: 40 (art. 286).", [["Redução de 100%", "100 é do trem e da barca urbanos. Entre estados é 40 (arts. 285 e 286)."]]),
        L("cred", "Crédito do comprador", SIM, "Viajou, 40 e credita (art. 284, § 2º).", [[NAO, "Vedado é no trem e na barca urbanos. Entre estados credita (art. 284, § 2º).", "hotel"]]),
        L("pega", "Regime", "Transporte coletivo", "Rodoviário interestadual público (art. 284).", [["Regime diferenciado, com isenção", "Isento é o ônibus urbano, que é regime diferenciado (art. 157). Interestadual é daqui (art. 284).", "fora"]]),
        L("base", "Base de cálculo", R(n * v), "Valor da operação.")] }; },
    trem() { const v = N(200, 900, 50);
      return { r: "transp", doc: "Bilhetes de trem metropolitano", de: "Trens da Baía (concessionária)", para: "Gráfica Coral (regime regular)", itens: [["Bilhetes para funcionários", v]], linhas: [
        L("aliq", "Alíquota", "Redução de 100%", "Ficou na cidade sobre trilho: 100 (art. 285).", [["Redução de 40%", "40 é do transporte entre cidades. Metropolitano sobre trilho é 100 (art. 285)."]]),
        L("cred", "Crédito do comprador", NAO, "Ninguém credita (art. 285).", [[SIM, "No trem urbano o crédito é vedado dos dois lados (art. 285)."]]),
        L("pega", "Crédito da concessionária nas compras", NAO, "O fornecedor também não credita (art. 285).", [[SIM, "Quem credita é o ônibus interestadual. No trem urbano o fornecedor também é vedado (art. 285)."]])] }; },
    coop() { const v = N(10, 80) * 1000;
      return { r: "coop", doc: "Entrega de produção", de: "Associado do regime regular", para: "Cooperativa optante do regime", itens: [["Sacas de milho entregues à cooperativa", v]], linhas: [
        L("aliq", "Alíquota", "Zero", "Dentro da roda é zero (art. 271).", [["Redução de 60%", "Dentro da roda da cooperativa optante é zero (art. 271).", "saude"]]),
        L("cred", "Créditos do associado", "Podem ser transferidos à cooperativa", "É a mochila de créditos (art. 272).", [["Têm de ser anulados", "O associado do regime regular transfere os créditos (art. 272)."]]),
        L("pega", "Entrada no regime", "Por opção da cooperativa", "Assina o livro primeiro (art. 271, § 3º).", [["Automática para toda cooperativa", "O regime é opcional (art. 271).", "saf"]])] }; },
    saf() { const b = N(20, 90) * 1e4, p = N(20, 90) * 1e4, s = N(5, 30) * 1e4;
      return { r: "saf", doc: "Apuração mensal de uma SAF em 2033", de: "Estrela do Mar SAF", para: "Fisco", itens: [["Bilheteria recebida", b], ["Patrocínio recebido", p], ["Sócio-torcedor recebido", s]], linhas: [
        L("base", "Base de cálculo", R(b + p + s), "Totalidade das receitas recebidas no mês (art. 293).", [[R(b + p), "Sócio-torcedor também entra na base (art. 293, § 3º)."]]),
        L("aliq", "Pagamento unificado", "6% (4 + 1 + 1)", "Camisa 6 (art. 293, § 4º).", [["8,5% (4 + 1,5 + 3)", "Essa era a redação antiga. Depois da LC 227 são 4 + 1 + 1 (art. 293, § 4º)."], ["Redução de 60%", "SAF não usa redução: tem percentual próprio (art. 293).", "saude"]]),
        L("cred", "Crédito do patrocinador", NAO, "Só direitos desportivos de atleta dão crédito (art. 293, § 6º).", [[SIM, "O patrocinador não credita. A exceção é só o passe de atleta (art. 293, § 6º)."]])] }; },
    embaixada() { const v = N(3, 30) * 1000;
      return { r: "dipl", doc: "Compra de uma embaixada", de: "Loja de móveis", para: "Missão diplomática permanente", itens: [["Mobiliário de escritório", v]], linhas: [
        L("aliq", "Tributação na compra", "Normal, com possível reembolso", "Paga e pede de volta (art. 298).", [["Alíquota zero na compra", "Zero é da cooperativa. A embaixada paga e pede reembolso (art. 298).", "coop"], ["Isenção automática", "Não há isenção automática: há reembolso (art. 298)."]]),
        L("cred", "Recuperação do imposto", "Reembolso", "Não é crédito (art. 298).", [["Crédito no regime regular", "Embaixada não apropria crédito: pede reembolso (art. 298)."]]),
        L("pega", "Condição", "Reciprocidade e aprovação do Itamaraty", "É o espelho (art. 298).", [["Opção no ano anterior", "Opção é da cooperativa. Aqui é reciprocidade (arts. 271 e 298).", "coop"]])] }; }
  };
  D.auditorias = Object.keys(C);
  /* Monta um documento: na maioria das vezes com um erro, às vezes sem nenhum. */
  D.auditar = (id, forcaCerto) => {
    const c = C[id](), alvos = c.linhas.filter(l => l.ko.length), limpo = forcaCerto ?? Math.random() < .22;
    const linhas = c.linhas.map(l => ({ ...l, mostra: l.ok }));
    let erro = -1;
    if (!limpo) { const a = um(alvos), i = c.linhas.indexOf(a), k = um(a.ko); erro = i; Object.assign(linhas[i], { mostra: k[0], motivo: k[1], veio: k[2] }); }
    return { ...c, id, linhas, erro };
  };
})();
