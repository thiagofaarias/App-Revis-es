/* As 12 ilhas + a ilha central. Fonte: LC 214/2025, arts. 172 a 307, com as redações
   das LCs 227/2026 e 242/2026. "dna" é a ficha de comparação; "pistas" são os objetos 3D da ilha. */
window.D = window.D || {};
D.versao = "26/12/2026";
D.sinal = {
  no: { t: "Cancela fechada", c: "Comprador não credita" },
  yes: { t: "Cancela aberta", c: "Comprador credita" },
  cond: { t: "Meia cancela", c: "Depende do caso" },
  ree: { t: "Balcão de reembolso", c: "Paga e pede de volta" }
};
D.dims = { aliq: "Alíquota", base: "Base de cálculo", cred: "Crédito", pega: "Peculiaridade" };
D.regimes = [
{ id: "comb", nome: "Combustíveis", ilha: "Ilha do Posto", cor: "#e8590c", arts: "arts. 172 a 180",
  lema: "Paga uma vez só, por litro, igual no Brasil inteiro.",
  mnem: "MONO-LITRO: monofásico e por litro (ou kg, ou m³).",
  dna: {
    aliq: ["R$ por litro", "Específica por unidade de medida, uniforme no país e diferente por produto", "art. 174"],
    base: ["Quantidade", "Quantidade de combustível na unidade de medida própria", "art. 173"],
    cred: ["cond", "Quem compra para revender não credita; quem compra para usar credita", "art. 180"],
    forn: ["Exportador mantém o crédito das compras", "art. 180, § 2º"],
    pega: ["Biocombustível paga de 40% a 90% do fóssil", "art. 175, § 1º"] },
  pistas: [
    ["incid", "pega", "O selo 1×", "Incide uma única vez, não importa para que o combustível vai ser usado. É a única ilha monofásica.", "art. 172"],
    ["aliq", "aliq", "Totem R$/L", "A alíquota é um valor em reais por unidade de medida. Não é percentual. Vale igual no país inteiro.", "art. 174, I"],
    ["base", "base", "Jarra medidora na balança", "A base é a quantidade. Se a gasolina subir de preço, o imposto por litro continua o mesmo.", "art. 173"],
    ["cred", "cred", "Meia cancela", "Comprou para revender? Não credita. Comprou para abastecer a frota ou a caldeira? Credita.", "art. 180"],
    ["pega", "pega", "Canavial 40–90%", "Biocombustível e hidrogênio de baixa emissão pagam no mínimo 40% e no máximo 90% da alíquota do fóssil.", "art. 175, § 1º"] ] },

{ id: "fin", nome: "Serviços financeiros", ilha: "Ilha do Banco", cor: "#1c6fd6", arts: "arts. 181 a 233",
  lema: "A lei já crava o percentual de cada ano, e o banco paga sobre o que sobra.",
  mnem: "Escada do porquinho: 10,85 / 11 / 11,15 / 11,30 / 11,50 e o PULO para 12,50.",
  dna: {
    aliq: ["10,85% a 12,50%", "Soma de IBS e CBS fixada na lei, ano a ano, uniforme no país", "arts. 189 e 233"],
    base: ["Receita com deduções", "Receita da operação menos captação, perdas e outras deduções da lei; despesa administrativa não entra", "arts. 185 a 192"],
    cred: ["cond", "Depende do serviço: tarifa, seguro e parte dos juros sim; previdência complementar não", "arts. 194, 198, 223 e 226"],
    forn: ["Credita nas próprias aquisições", "art. 302"],
    pega: ["Tarifa de conta corrente fica fora do regime", "art. 184"] },
  pistas: [
    ["aliq", "aliq", "Totem 10,85% até 12,50%", "Aqui não existe redução sobre a alíquota de referência. A lei fixa a soma do IBS e da CBS, com desconto enquanto o serviço também pagar ISS.", "art. 233"],
    ["escada", "aliq", "Escada de moedas", "2027 e 2028: 10,85. 2029: 11,00. 2030: 11,15. 2031: 11,30. 2032: 11,50. 2033 em diante: 12,50.", "art. 233"],
    ["base", "base", "Fatia verde na balança", "A base é a receita com deduções, como a despesa de captação. O que sobra é a margem do banco.", "arts. 185 a 192"],
    ["cred", "cred", "Meia cancela", "Empresa do regime regular credita tarifa, seguro e o juro que passar da Selic. Previdência complementar não dá crédito.", "arts. 194, 198, 223 e 226"],
    ["pega", "pega", "Caixa TARIFA na jangada", "Tarifa de abrir ou manter conta, cheque e saque está fora da ilha: segue a regra geral.", "art. 184"] ] },

{ id: "saude", nome: "Planos de saúde", ilha: "Ilha do Hospital", cor: "#0b8d6b", arts: "arts. 234 a 243",
  lema: "Gente tem 60 de redução, pet tem 30, e o crédito só passa pela porta dos empregados.",
  mnem: "Gente 60, pet 30, funeral anda junto da gente.",
  dna: {
    aliq: ["Redução de 60%", "Alíquota de referência com redução de 60%, uniforme no país", "art. 237"],
    base: ["Mensalidade menos o que o plano gastou", "Prêmios, contraprestações e rendimento das reservas, menos indenizações pagas, cancelamentos, intermediação e taxa de administração", "art. 235"],
    cred: ["no", "Vedado, salvo a empresa que paga plano aos empregados por acordo ou convenção coletiva", "art. 238"],
    forn: ["Credita nas próprias aquisições", "art. 302"],
    pega: ["Plano de pet tem redução de só 30%", "art. 243"] },
  pistas: [
    ["aliq", "aliq", "Totem −60%", "Plano de assistência à saúde paga a alíquota de referência com redução de 60%.", "art. 237"],
    ["base", "base", "Maleta na balança", "Entra a mensalidade recebida e sai o que o plano pagou de consultas, exames e reembolsos.", "art. 235"],
    ["cred", "cred", "Cancela fechada", "Quem compra o plano, em regra, não credita.", "art. 238"],
    ["porta", "cred", "Portinha verde", "Exceção: empresa do regime regular que dá plano aos empregados por acordo ou convenção coletiva credita, sem a parte descontada deles.", "arts. 238, parágrafo único, e 57, § 3º"],
    ["fun", "pega", "Carro com a coroa", "Plano de assistência funerária segue as mesmas regras do plano de saúde.", "art. 236"],
    ["pega", "pega", "Casinha −30%", "Plano de saúde de animal doméstico tem redução de 30%, com crédito vedado para quem compra.", "art. 243"] ] },

{ id: "prog", nome: "Concursos de prognósticos", curto: "Prognósticos", ilha: "Ilha da Roleta", cor: "#8a2fb0", arts: "arts. 244 a 250",
  lema: "Aposta não ganha desconto nenhum: alíquota cheia e crédito zero.",
  mnem: "Aposta é vício: sem desconto e sem crédito.",
  dna: {
    aliq: ["Cheia, sem redução", "Soma das alíquotas de referência, uniforme no país", "art. 246"],
    base: ["Arrecadação menos prêmios", "Arrecadação menos prêmios pagos e destinações obrigatórias por lei", "art. 245"],
    cred: ["no", "Vedado ao apostador", "art. 247"],
    forn: ["Credita nas próprias aquisições", "art. 302"],
    pega: ["Fantasy sport também entra", "art. 244, parágrafo único"] },
  pistas: [
    ["aliq", "aliq", "Totem CHEIA", "É a soma das alíquotas de referência, sem redução nenhuma. Quase todas as outras ilhas mudam alguma coisa.", "art. 246"],
    ["base", "base", "Fichas na balança, taça do lado de fora", "Do total arrecadado saem os prêmios pagos e as destinações obrigatórias por lei. O que fica é a base.", "art. 245"],
    ["cred", "cred", "Cancela fechada", "Apostador não credita, nem se for empresa.", "art. 247"],
    ["pega", "pega", "Telão do craque", "Loteria, bet, turfe, sweepstake e também o fantasy sport entram no regime.", "art. 244"] ] },

{ id: "imov", nome: "Bens imóveis", ilha: "Ilha da Imobiliária", cor: "#a0561c", arts: "arts. 251 a 270",
  lema: "Venda reduz 50, aluguel reduz 70, e a base ainda leva tesourada.",
  mnem: "VENDA tem 5 letras: 50. ALUGUEL tem 7 letras: 70.",
  dna: {
    aliq: ["Redução de 50%; aluguel 70%", "50% na venda e nas demais operações; 70% em locação, cessão onerosa e arrendamento", "art. 261"],
    base: ["Valor menos redutores", "Redutor de ajuste (só na venda) e redutor social: R$ 100 mil, R$ 30 mil ou R$ 600 por mês", "arts. 257 a 260"],
    cred: ["yes", "Sem vedação no capítulo: comprador do regime regular segue a regra geral", "arts. 47 e 304"],
    forn: ["Credita nas próprias aquisições", "art. 302"],
    pega: ["Aluguel de até 90 dias vira hotelaria", "art. 253"] },
  pistas: [
    ["aliq", "aliq", "Placa VENDA −50%", "Venda e demais operações com imóvel: redução de 50%. Conte as letras de VENDA: cinco.", "art. 261"],
    ["aluga", "aliq", "Placa ALUGUEL −70%", "Locação, cessão onerosa e arrendamento: redução de 70%. Conte as letras de ALUGUEL: sete.", "art. 261, parágrafo único"],
    ["base", "base", "Casinha na balança", "Na venda, o redutor de ajuste (em regra, o que custou o imóvel) abate a base. Ele não serve para o aluguel.", "arts. 257 e 258"],
    ["redutor", "base", "Tesoura", "Redutor social: R$ 100 mil na casa nova, R$ 30 mil no lote e R$ 600 por mês no aluguel residencial. Os valores são corrigidos pelo IPCA.", "arts. 259 e 260"],
    ["cred", "cred", "Cancela aberta", "O capítulo não proíbe o crédito de quem compra ou aluga. Cuidado com a transição: imóvel de incorporação no regime especial não dá crédito (art. 485).", "arts. 47 e 304"],
    ["pega", "pega", "Seta ATÉ 90 DIAS", "Aluguel residencial de até 90 dias ininterruptos, feito por locador do regime regular, sai daqui e segue as regras de hotelaria.", "art. 253"] ] },

{ id: "coop", nome: "Cooperativas", ilha: "Ilha do Celeiro", cor: "#2b8a3e", arts: "arts. 271 e 272",
  lema: "Quem assina o livro entra na roda, e dentro da roda é zero.",
  mnem: "Roda fechada: dentro é zero, e a mochila de créditos passa para a cooperativa.",
  dna: {
    aliq: ["Zero", "Alíquota zero entre a cooperativa optante e o associado; na volta, ele precisa ser do regime regular", "art. 271"],
    base: ["Operação com o associado", "O zero vale para o que circula entre associado e cooperativa", "art. 271, I e II"],
    cred: ["yes", "O associado do regime regular transfere seus créditos à cooperativa", "art. 272"],
    forn: ["Associado passa a mochila de créditos", "art. 272"],
    pega: ["Só vale para quem optar", "art. 271, § 3º"] },
  pistas: [
    ["pega", "pega", "Livro da OPÇÃO", "O regime é opcional. A cooperativa escolhe no ano anterior ou no início das operações.", "art. 271, § 3º"],
    ["aliq", "aliq", "Totem 0%", "Feita a opção, é alíquota zero nas operações entre associado e cooperativa.", "art. 271"],
    ["roda", "base", "Roda de associados", "Vale nos dois sentidos: o associado fornece à cooperativa e ela fornece ao associado do regime regular.", "art. 271, I e II"],
    ["mochila", "cred", "Mochila de créditos", "O associado do regime regular pode transferir à cooperativa os créditos do que usou para produzir.", "art. 272"],
    ["base", "base", "Saca de milho", "Associado fora do regime regular: só a cooperativa agropecuária vende com zero, só bem material, e tem de anular os créditos.", "art. 271, § 1º, II"] ] },

{ id: "bar", nome: "Bares e restaurantes", ilha: "Ilha do Boteco", cor: "#d9382f", arts: "arts. 273 a 276",
  lema: "Prato e suco feitos na casa: 40 de redução. Álcool fica do lado de fora.",
  mnem: "Boteco 40: comida e suco feitos aqui. Álcool e lata pronta, não.",
  dna: {
    aliq: ["Redução de 40%", "Redução de 40% sobre a alíquota", "art. 275"],
    base: ["Conta sem a gorjeta", "Valor da operação sem gorjeta de até 15% e sem a parte retida pelo aplicativo de entrega", "art. 274"],
    cred: ["no", "Vedado a quem compra a refeição", "art. 276"],
    forn: ["Segue a regra geral", "art. 307"],
    pega: ["Bebida alcoólica fica fora, mesmo preparada ali", "art. 273, § 2º, III"] },
  pistas: [
    ["aliq", "aliq", "Totem −40%", "Bares, restaurantes e lanchonetes entram no clube dos 40.", "art. 275"],
    ["base", "base", "Prato e suco na balança", "Entra a comida e a bebida sem álcool preparada no local. Refrigerante em lata revendido não entra.", "art. 273"],
    ["gorjeta", "base", "Pote dos 15%", "Gorjeta sai da base se for toda repassada ao empregado e não passar de 15% da conta.", "art. 274"],
    ["cred", "cred", "Cancela fechada", "A empresa que paga o almoço de negócios não credita.", "art. 276"],
    ["pega", "pega", "Garrafa barrada", "Bebida alcoólica fica fora do regime, ainda que o drink seja preparado no balcão.", "art. 273, § 2º, III"] ] },

{ id: "hotel", nome: "Hotelaria e parques", ilha: "Ilha do Hotel", cor: "#c77700", arts: "arts. 277 a 283",
  lema: "Hotel e parque: 40 de redução. O hotel credita, o hóspede não.",
  mnem: "O carrinho entra cheio de crédito, o hóspede sai de mãos vazias.",
  dna: {
    aliq: ["Redução de 40%", "Redução de 40% para hotelaria, parque de diversão e parque temático", "art. 281"],
    base: ["Valor da diária ou do ingresso", "Valor da operação", "art. 280"],
    cred: ["no", "Vedado ao hóspede e ao visitante", "art. 283"],
    forn: ["Credita nas próprias aquisições", "art. 282"],
    pega: ["Aluguel residencial de até 90 dias cai aqui", "art. 253"] },
  pistas: [
    ["aliq", "aliq", "Totem −40%", "Hotelaria, parque de diversão e parque temático: redução de 40%.", "art. 281"],
    ["parque", "pega", "Roda-gigante", "Parque de diversão entra mesmo se for itinerante. O temático é o que tem inspiração histórica, cultural, lúdica ou ambiental.", "art. 279"],
    ["base", "base", "Cama na balança", "A base é o valor da operação: a diária ou o ingresso. A comida do hotel segue as regras do boteco.", "art. 280"],
    ["forn", "cred", "Carrinho verde", "O hotel credita nas compras dele: colchão, energia, roupa de cama.", "art. 282"],
    ["cred", "cred", "Cancela fechada", "A empresa que hospeda um funcionário não credita. Exceção nova: companhia aérea que hospeda por obrigação legal.", "art. 283"],
    ["pega", "pega", "Calendário ATÉ 90 DIAS", "O aluguel residencial de até 90 dias seguidos, com locador do regime regular, vem da ilha dos imóveis para cá.", "art. 253"] ] },

{ id: "transp", nome: "Transporte coletivo", ilha: "Ilha do Terminal", cor: "#0b7285", arts: "arts. 284 a 287",
  lema: "Entre cidades: 40 com crédito. Trilho e barca da cidade: 100 sem crédito para ninguém.",
  mnem: "Viajou, 40 e credita. Ficou na cidade sobre trilho ou água, 100 e não credita.",
  dna: {
    aliq: ["Redução de 40% ou de 100%", "40% entre cidades e no aéreo regional; 100% em trem e barca urbanos", "arts. 285 a 287"],
    base: ["Valor da passagem", "Valor da operação", "arts. 12 e 307"],
    cred: ["cond", "Entre cidades credita; trem e barca urbanos e passagem de avião regional não", "arts. 284, 285 e 287"],
    forn: ["Entre cidades credita; trem e barca urbanos não", "arts. 285 e 286"],
    pega: ["Ônibus urbano não é daqui: é isento", "art. 157"] },
  pistas: [
    ["onibus", "aliq", "Ônibus −40%", "Rodoviário, trem e barco entre municípios ou entre estados: redução de 40%. Ônibus semiurbano ou metropolitano não entra: é isento (art. 157).", "art. 286"],
    ["trem", "aliq", "Trem urbano −100%", "Ferroviário e hidroviário urbano, semiurbano e metropolitano: redução de 100%.", "art. 285"],
    ["cred", "cred", "Meia cancela", "No ônibus interestadual, a empresa que compra a passagem credita. No trem urbano, ninguém credita: nem quem vende, nem quem compra.", "arts. 284 a 286"],
    ["aereo", "pega", "Avião regional", "Redução de 40%. Desde a LC 242, a partir de 2027, vale para a empresa que voa principalmente para Nordeste, Amazônia Legal e cidades regionais. O passageiro não credita.", "art. 287"],
    ["pega", "pega", "Barca urbana", "Anda junto com o trem urbano: 100% e sem crédito. O ônibus urbano não é desta ilha: é isento.", "arts. 157 e 285"] ] },

{ id: "agencia", nome: "Agências de turismo", ilha: "Ilha da Mala", cor: "#d6336c", arts: "arts. 288 a 291",
  lema: "Paga só sobre o que fica com ela, com a alíquota do hotel. E o cliente credita.",
  mnem: "Agência copia o hotel na alíquota e desobedece no crédito.",
  dna: {
    aliq: ["A mesma do hotel (redução de 40%)", "Mesma alíquota aplicável à hotelaria", "art. 289, II"],
    base: ["Valor menos o repasse", "Valor da operação menos o que foi repassado aos fornecedores intermediados", "art. 289, I"],
    cred: ["yes", "Permitido sobre o serviço de intermediação", "art. 290"],
    forn: ["Credita, menos no que já deduziu da base", "art. 291"],
    pega: ["Comissão paga pelo hotel ou pela companhia aérea entra na base", "art. 289, § 2º"] },
  pistas: [
    ["aliq", "aliq", "Totem −40%, igual ao hotel", "A lei não dá um número: diz que a alíquota é a mesma da hotelaria e dos parques.", "art. 289, II"],
    ["repasse", "base", "Malas do REPASSE", "O que a agência só repassa ao hotel e à companhia aérea sai da base.", "art. 289, I"],
    ["base", "base", "Mala na balança", "Fica a parte da agência. Comissão ou incentivo pago por terceiros também entra na base.", "art. 289, § 2º"],
    ["cred", "cred", "Cancela aberta", "Aqui o cliente do regime regular credita sobre a intermediação. É o contrário do hotel.", "art. 290"],
    ["pega", "pega", "Mala gigante", "A própria agência credita nas compras dela, menos sobre o valor que já tirou da base.", "art. 291"] ] },

{ id: "saf", nome: "Sociedade Anônima do Futebol", curto: "SAF", ilha: "Ilha do Estádio", cor: "#364fc7", arts: "arts. 292 a 296",
  lema: "Um boleto por mês, sobre tudo que entrou no caixa: 4 + 1 + 1.",
  mnem: "Camisa 6 = 4 + 1 + 1. Crédito só no passe do jogador.",
  dna: {
    aliq: ["6% = 4 + 1 + 1", "4% de tributos federais, 1% de CBS e 1% de IBS, com transição de 2027 a 2032", "arts. 293 e 294"],
    base: ["Tudo que recebeu no mês", "Totalidade das receitas recebidas, pelo regime de caixa", "art. 293"],
    cred: ["no", "Vedado, salvo na compra de direitos desportivos de atleta", "art. 293, § 6º"],
    forn: ["Só na compra de direitos desportivos", "art. 293, § 5º"],
    pega: ["Boleto único mensal (TEF) que junta IRPJ, CSLL e previdência", "art. 293"] },
  pistas: [
    ["aliq", "aliq", "Totem 6%", "Pagamento unificado: 4% de tributos federais, 1% de CBS e 1% de IBS. Antes da LC 227 eram 1,5% e 3%.", "art. 293, § 4º"],
    ["camisa", "pega", "Camisa 6", "O nome é TEF, Regime de Tributação Específica do Futebol. Junta IRPJ, CSLL, contribuições previdenciárias, CBS e IBS.", "art. 293"],
    ["base", "base", "Caixa registradora", "Entra tudo que foi recebido no mês: prêmio, sócio-torcedor, imagem e transferência de atleta. Regime de caixa.", "art. 293, §§ 1º e 3º"],
    ["cred", "cred", "Cancela fechada", "Patrocinador da SAF não credita.", "art. 293, § 6º"],
    ["pega", "cred", "Atleta no pedestal", "Única exceção, dos dois lados: a compra de direitos desportivos de atleta dá crédito.", "art. 293, §§ 5º e 6º"] ] },

{ id: "dipl", nome: "Missões diplomáticas", ilha: "Ilha da Embaixada", cor: "#7d6b2a", arts: "arts. 297 a 299",
  lema: "Embaixada não é isenta: paga e pede de volta, se o país dela fizer o mesmo.",
  mnem: "Paga, guarda o recibo e olha no espelho.",
  dna: {
    aliq: ["Paga normal e pode ter reembolso", "Não há redução nem isenção automática", "art. 298"],
    base: ["Recibo do que já foi pago", "Valores de IBS e CBS pagos nas compras da missão", "art. 298"],
    cred: ["ree", "Não é crédito: é reembolso do que foi pago", "art. 298"],
    forn: ["Segue a regra geral", "art. 307"],
    pega: ["Exige reciprocidade e aprovação do Itamaraty", "art. 298"] },
  pistas: [
    ["aliq", "aliq", "Totem DEVOLVE", "Não é isenção nem alíquota zero. O imposto é pago e poderá ser reembolsado.", "art. 298"],
    ["base", "base", "Recibos na balança", "O que se devolve é o IBS e a CBS pagos nas compras da missão diplomática ou repartição consular permanente.", "art. 298"],
    ["cred", "cred", "Balcão R$", "Embaixada não tem crédito. Tem pedido de reembolso, com aprovação do Ministério das Relações Exteriores.", "art. 298"],
    ["pega", "pega", "Espelho da reciprocidade", "O Itamaraty olha como aquele país trata a embaixada brasileira. Tratou bem, devolve.", "art. 298"] ] }
];
D.centro = { id: "centro", nome: "Regras comuns", ilha: "Ilha Central", cor: "#4a5a66", arts: "CF, art. 156-A, § 6º, e arts. 300 a 307",
  lema: "O que vale para mais de uma ilha.",
  mnem: "BSP: Banco, Saúde e Prognósticos apuram por mês e guardam base negativa por 5 anos.",
  pistas: [
    ["cf", "pega", "O livro aberto", "A Constituição autoriza os regimes específicos e deixa a lei afastar o crédito de quem compra. O inciso II faz isso com banco, imóvel, saúde e prognósticos. O IV, com hotel, bar, agência, SAF e avião regional.", "CF, art. 156-A, § 6º, II e IV"],
    ["mensal", "base", "Calendário do MÊS", "Banco, plano de saúde e apostas têm período de apuração mensal.", "art. 300"],
    ["cinco", "base", "Geladeira dos 5 ANOS", "Nesses três, a base negativa fica guardada por até 5 anos, sem correção, para abater das bases positivas seguintes.", "art. 301"] ] };
D.fora = { id: "fora", nome: "Fora dos regimes específicos", ilha: "Fora do arquipélago", cor: "#5b6b75" };

/* ---------- Duelos de sósias: a = esquerda, b = direita, x = os dois ---------- */
D.duelos = [
{ id: "d1", a: ["Bar e restaurante", "bar"], b: ["Hotel e parque", "hotel"], gancho: "Os dois têm 40 e cancela fechada. O que muda está na base e na bebida.", q: [
  ["Redução de 40%", "x", "Clube dos 40: arts. 275 e 281."],
  ["Bebida alcoólica fica fora do regime", "a", "Art. 273, § 2º, III. Vale também para o restaurante do hotel."],
  ["Gorjeta de até 15% sai da base", "a", "Art. 274."],
  ["Recebe o aluguel de temporada de até 90 dias", "b", "Art. 253: segue as regras de hotelaria."],
  ["Quem compra não pode creditar", "x", "Arts. 276 e 283."],
  ["Abrange estabelecimento itinerante com brinquedos", "b", "Art. 279, I: parque de diversão permanente ou itinerante."],
  ["Refeição para empresa sob contrato está excluída", "a", "Art. 273, § 2º, I."],
  ["A lei libera a companhia aérea a creditar quando a compra é obrigação legal", "b", "Art. 283, parágrafo único, da LC 242, a partir de 2027."] ] },
{ id: "d2", a: ["Hotel", "hotel"], b: ["Agência de turismo", "agencia"], gancho: "Mesma alíquota, cancelas opostas.", q: [
  ["Alíquota com redução de 40%", "x", "Arts. 281 e 289, II: a agência usa a do hotel."],
  ["O cliente do regime regular pode creditar", "b", "Art. 290. No hotel é vedado (art. 283)."],
  ["A base desconta valores repassados a fornecedores", "b", "Art. 289, I."],
  ["É vedado o crédito a quem compra", "a", "Art. 283."],
  ["A base é o valor cheio da diária", "a", "Art. 280."],
  ["O próprio prestador credita nas compras dele", "x", "Arts. 282 e 291. A agência só não credita o que deduziu."],
  ["Comissão recebida de terceiros entra na base", "b", "Art. 289, § 2º."],
  ["Inclui unidade mobiliada para hospedagem temporária", "a", "Art. 278."] ] },
{ id: "d3", a: ["Ônibus, trem e barco entre cidades", "transp"], b: ["Trem e barca urbanos", "transp"], gancho: "Viajou é 40 com crédito. Ficou na cidade é 100 sem crédito.", q: [
  ["Redução de 100%", "b", "Art. 285."],
  ["Redução de 40%", "a", "Art. 286."],
  ["Só vale para transporte público, com autorização, permissão ou concessão", "x", "Art. 284, § 4º."],
  ["A empresa que compra a passagem credita", "a", "Art. 284, § 2º."],
  ["Nem o fornecedor pode creditar nas compras", "b", "Art. 285, II."],
  ["Serviço metropolitano sobre trilhos", "b", "Art. 284: ferroviário urbano, semiurbano e metropolitano."],
  ["Inclui o transporte interestadual", "a", "Arts. 284 e 286."],
  ["Inclui modal ferroviário e hidroviário", "x", "O que muda é o trajeto, não o veículo."] ] },
{ id: "d4", a: ["Plano de saúde de gente", "saude"], b: ["Plano de saúde de pet", "saude"], gancho: "Gente 60, pet 30. E a portinha dos empregados é só para gente.", q: [
  ["Redução de 60%", "a", "Art. 237."],
  ["Redução de 30%", "b", "Art. 243."],
  ["Em regra, quem compra não credita", "x", "Arts. 238 e 243."],
  ["Empresa que oferece aos empregados, por convenção coletiva, pode creditar", "a", "Art. 238, parágrafo único."],
  ["Vedação de crédito sem exceção", "b", "Art. 243."],
  ["O plano funerário segue as mesmas regras", "a", "Art. 236."],
  ["É regime específico, não diferenciado", "x", "Os dois estão no Título dos regimes específicos."] ] },
{ id: "d5", a: ["Venda de imóvel", "imov"], b: ["Aluguel de imóvel", "imov"], gancho: "Conte as letras: VENDA 5, ALUGUEL 7.", q: [
  ["Redução de 50%", "a", "Art. 261."],
  ["Redução de 70%", "b", "Art. 261, parágrafo único."],
  ["Usa o redutor de ajuste", "a", "Art. 257: só reduz a base da alienação."],
  ["Redutor social de R$ 600 por mês", "b", "Art. 260."],
  ["Redutor social de R$ 100 mil", "a", "Art. 259: imóvel residencial novo."],
  ["Fato gerador no pagamento", "b", "Art. 254. Na venda, é no ato da alienação."],
  ["Pode ter redutor social quando é residencial", "x", "Arts. 259 e 260."],
  ["Lote residencial: redutor de R$ 30 mil", "a", "Art. 259."] ] },
{ id: "d6", a: ["Aluguel residencial longo", "imov"], b: ["Aluguel de até 90 dias", "hotel"], gancho: "O calendário decide a ilha.", q: [
  ["Redução de 70%", "a", "Art. 261, parágrafo único."],
  ["Redução de 40%", "b", "Arts. 253 e 281."],
  ["Segue as regras de hotelaria", "b", "Art. 253."],
  ["Redutor social de R$ 600 por mês", "a", "Art. 260."],
  ["Hóspede não credita", "b", "Vale a cancela do hotel: art. 283."],
  ["Contrato de 30 meses", "a", "Passou de 90 dias, é locação comum."],
  ["Só entra se o locador for contribuinte do regime regular", "x", "Arts. 251 e 253."] ] },
{ id: "d7", a: ["Combustíveis", "comb"], b: ["Serviços financeiros", "fin"], gancho: "Os dois são uniformes no país e nenhum usa redução. Um mede litro, o outro mede margem.", q: [
  ["Alíquota uniforme em todo o território", "x", "Arts. 174 e 189, § 1º."],
  ["A base é uma quantidade", "a", "Art. 173."],
  ["Percentual definido na lei para cada ano", "b", "Art. 233."],
  ["Incide uma única vez", "a", "Art. 172."],
  ["Despesa administrativa não pode ser deduzida", "b", "Arts. 187 e 192."],
  ["Crédito vedado na compra para revenda", "a", "Art. 180."],
  ["Apuração mensal e base negativa por até 5 anos", "b", "Arts. 300 e 301."],
  ["Alíquota em reais por unidade de medida", "a", "Art. 174, I."] ] },
{ id: "d8", a: ["Planos de saúde", "saude"], b: ["Apostas e loterias", "prog"], gancho: "Mesma cancela e mesma apuração. A diferença é o desconto.", q: [
  ["Redução de 60%", "a", "Art. 237."],
  ["Alíquota cheia", "b", "Art. 246."],
  ["Apuração mensal", "x", "Art. 300."],
  ["A base desconta prêmios pagos ao ganhador", "b", "Art. 245."],
  ["A base desconta consultas, exames e reembolsos", "a", "Art. 235."],
  ["Existe exceção que libera o crédito de quem compra", "a", "Art. 238, parágrafo único: plano dos empregados previsto em acordo ou convenção coletiva."],
  ["Base negativa abate as seguintes por até 5 anos", "x", "Art. 301."],
  ["Alíquota nacionalmente uniforme", "x", "Arts. 237 e 246."] ] },
{ id: "d9", a: ["Cooperativa", "coop"], b: ["Missão diplomática", "dipl"], gancho: "Zero não é reembolso.", q: [
  ["Alíquota zero na operação", "a", "Art. 271."],
  ["O imposto é pago e depois pode voltar", "b", "Art. 298."],
  ["Depende de opção do interessado", "a", "Art. 271, § 3º."],
  ["Depende de reciprocidade entre países", "b", "Art. 298."],
  ["Permite transferir créditos", "a", "Art. 272."],
  ["Passa pela aprovação do Itamaraty", "b", "Art. 298."],
  ["É regime específico da LC 214", "x", "Arts. 271 e 297."] ] },
{ id: "d10", a: ["Cooperativa", "coop"], b: ["SAF", "saf"], gancho: "Uma escolhe entrar. A outra já nasce dentro.", q: [
  ["Regime opcional", "a", "Art. 271, § 3º."],
  ["Recolhimento mensal unificado", "b", "Art. 293."],
  ["Junta IRPJ, CSLL e contribuição previdenciária", "b", "Art. 293."],
  ["Alíquota zero entre associado e cooperativa", "a", "Art. 271."],
  ["Regime de caixa", "b", "Art. 293, § 1º."],
  ["Soma 4 + 1 + 1", "b", "Art. 293, § 4º."],
  ["Transferência dos créditos do associado", "a", "Art. 272."],
  ["Vale também para o banco cooperativo", "a", "Art. 271, § 1º, I."] ] },
{ id: "d11", a: ["Planos de saúde", "saude"], b: ["SAF", "saf"], gancho: "Duas cancelas fechadas, cada uma com a sua exceção.", q: [
  ["Exceção do crédito: plano dos empregados previsto em convenção coletiva", "a", "Art. 238, parágrafo único."],
  ["Exceção do crédito: direitos desportivos de atleta", "b", "Art. 293, § 6º."],
  ["Em regra, quem compra não credita", "x", "Arts. 238 e 293, § 6º."],
  ["Percentual próprio, sem usar a alíquota de referência", "b", "Art. 293, § 4º."],
  ["Redução sobre a alíquota de referência", "a", "Art. 237."],
  ["Quem presta só credita em uma hipótese", "b", "Art. 293, § 5º."] ] },
{ id: "d12", a: ["Regime específico", "saude"], b: ["Regime diferenciado", "fora"], gancho: "PLANO de saúde é específico. CONSULTA é diferenciado.", q: [
  ["Plano de saúde", "a", "Arts. 234 a 243."],
  ["Consulta médica particular", "b", "Serviço de saúde do Anexo III: redução de 60%, regime diferenciado."],
  ["Ônibus interestadual", "a", "Art. 286."],
  ["Ônibus urbano municipal", "b", "Art. 157: isento, regime diferenciado."],
  ["Mensalidade escolar", "b", "Serviço de educação: redução de 60%."],
  ["Restaurante", "a", "Arts. 273 a 276."],
  ["Medicamento", "b", "Regime diferenciado."],
  ["Loteria", "a", "Arts. 244 a 250."],
  ["Produtor rural não contribuinte", "b", "Regime diferenciado, com crédito presumido para quem compra."] ] },
{ id: "d13", a: ["Ônibus interestadual", "transp"], b: ["Avião regional", "transp"], gancho: "Os dois têm 40. O crédito do passageiro separa, a partir de 2027.", q: [
  ["Redução de 40%", "x", "Arts. 286 e 287."],
  ["A empresa que compra a passagem credita", "a", "Art. 284, § 2º."],
  ["Crédito do comprador vedado pela LC 242", "b", "Art. 287, § 2º, a partir de 2027."],
  ["Olha para onde a empresa voa predominantemente", "b", "Art. 284, § 1º, VIII, na redação da LC 242."],
  ["Exige transporte público, com autorização, permissão ou concessão", "a", "Art. 284, § 4º: rodoviário, ferroviário e hidroviário."],
  ["Também alcança o transporte de carga", "b", "Art. 287: passageiros ou carga."] ] }
];
