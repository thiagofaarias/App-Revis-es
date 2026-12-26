/* Achados (toque nos objetos da ilha), cartões de sim ou não, lacunas da letra da lei, casos com decisões
   e a linha do tempo de 2027 a 2033. Mesma fonte de fundo.js. */
window.D = window.D || {};
/* ---------- achados: objeto da ilha → [título, texto, fundamento] ---------- */
D.achados = {
comb: {
  um: ["Uma vez, até vindo de fora", "A incidência única vale mesmo para operação iniciada no exterior.", "art. 172"],
  caminhao: ["Caminhão-tanque da nafta", "Nafta e outros hidrocarbonetos que não são combustível podem ter suspensão quando vão para central petroquímica autorizada pela ANP, como insumo.", "art. 172, § 2º"],
  litros: ["Nem todo combustível é litro", "Cada produto tem a sua unidade de medida: litro, quilo ou metro cúbico. A quantidade é aferida nela.", "art. 173, § 1º"],
  braco: ["Exportador passa", "Quem exporta combustível tem assegurado o crédito das aquisições.", "art. 180, § 2º"],
  pes: ["Combustível novo na praça", "Combustível que entrar pela lista da ANP usa a alíquota do produto de finalidade mais próxima, ajustada pela energia que ele rende.", "art. 174, § 11"] },
fin: {
  cifrao: ["Principal não é receita", "Emprestar 100 e receber 100 de volta não gera base. Só o que vem além do principal conta como receita.", "art. 192, § 1º"],
  m: ["O último degrau é o maior", "De 2032 para 2033 a soma sobe 1 ponto inteiro. Os outros degraus são de 0,15 ou 0,20.", "art. 233"],
  seta: ["Depois da escada", "A partir de 2034 fica valendo a alíquota de 2033.", "art. 189, II"],
  jangada: ["O que vai na jangada", "Abertura e manutenção de conta, cheque, saque e transferência: tarifa de banco segue a regra geral.", "art. 184"],
  porco: ["Porquinho vazio também conta", "Base negativa fica guardada por cinco anos, sem correção.", "art. 301"],
  braco: ["Moeda estrangeira não credita", "Quem toma crédito ou emite dívida referenciada em moeda estrangeira não credita nessa operação.", "art. 197, II"] },
saude: {
  cruz: ["Uniforme no país", "A alíquota é a mesma em todo o território: referência com redução de 60%.", "art. 237"],
  cao: ["Totó sem exceção", "No plano de pet o crédito é vedado até para o empregador que oferece por convenção coletiva.", "art. 243"],
  carroF: ["O carro da funerária", "Plano de assistência funerária segue os arts. 234 a 242 inteiros, inclusive a redução de 60%.", "art. 236"],
  braco: ["A parte do empregado não passa", "O que foi descontado do salário fica fora do crédito da empresa.", "art. 238, parágrafo único, II"],
  pes: ["Um plano atende o cliente do outro", "Quando uma operadora atende beneficiário de outra assumindo o risco, é corresponsabilidade cedida. Conta como custo e sai da base.", "art. 235, §§ 2º e 3º"] },
prog: {
  roleta: ["Toda modalidade", "Loteria, quota fixa, sweepstake, turfe e as demais apostas.", "art. 244"],
  taca: ["Prêmio é intocável", "A premiação paga não sofre IBS nem CBS e ainda sai da base da empresa.", "art. 245"],
  bolao: ["Turista no guichê", "Aposta presencial de quem mora fora não é exportação. A virtual é.", "art. 250"],
  dado: ["Aposta virtual tem nome", "Na internet, a obrigação acessória precisa identificar o apostador.", "art. 248, parágrafo único"],
  braco: ["A empresa credita", "O crédito é vedado ao apostador. Quem opera a aposta credita nas compras dela.", "arts. 247 e 302"] },
imov: {
  grua: ["Uma obra, um centro de custo", "Cada empreendimento tem apuração separada, vinculada a CNPJ ou CPF específico, e a obra ganha cadastro próprio.", "arts. 269 e 270"],
  lam: ["A tesoura corta uma vez", "O redutor social de R$ 100 mil ou R$ 30 mil é usado uma única vez por imóvel.", "art. 259, § 2º"],
  mala: ["Mala de temporada", "Até 90 dias seguidos, vira hotelaria. A receita entra na soma que define a pessoa física como contribuinte.", "art. 253"],
  carro: ["Condomínio fica fora", "Condomínio, tributos e emolumentos do imóvel não entram na base do aluguel.", "art. 255, § 2º"],
  braco: ["Leilão judicial", "Na arrematação, o contribuinte é quem arremata.", "art. 263, IV"] },
coop: {
  roda: ["Roda com banco dentro", "O zero alcança singular, central, federação, confederação e o banco cooperativo de que participam.", "art. 271, § 1º, I"],
  mochila: ["Crédito presumido também cabe", "O associado do regime regular transfere os créditos das etapas anteriores e os presumidos.", "art. 272"],
  livro: ["Assinar tem prazo", "A opção é feita no ano anterior ou no início das operações.", "art. 271, § 3º"],
  trator: ["Insumo diferido não entra na regra do zero agropecuário", "A regra do associado fora do regime regular não vale para insumo já coberto pelo diferimento.", "art. 271, § 4º"],
  braco: ["Associado de cooperativa optante não credita juros", "Quem toma crédito na cooperativa optante não apropria crédito sobre essa operação.", "art. 197, I"] },
bar: {
  burger: ["Feito na casa", "O regime é do fornecimento de alimentação. Produto comprado pronto e só revendido fica fora.", "art. 273, § 2º, II"],
  sol: ["Lanchonete conta", "A lei cita lanchonete junto com bar e restaurante.", "art. 273"],
  gorjeta: ["O que o patrão pode reter", "Só o que a lei manda reter. Fora isso, a gorjeta precisa ir inteira para o empregado.", "art. 274, parágrafo único, I"],
  garrafa: ["Drink da casa", "Preparar no balcão não salva a bebida alcoólica: ela fica fora do regime.", "art. 273, § 2º, III"],
  braco: ["Refeitório é outra história", "Alimentação para empresa sob contrato não é deste regime, então a vedação de crédito do boteco também não se aplica a ela.", "arts. 273, § 2º, I, e 276"] },
hotel: {
  roda: ["Parque que viaja", "O parque de diversão pode ser permanente ou itinerante.", "art. 279, I"],
  calendario: ["Noventa dias seguidos", "A conta é de dias ininterruptos. No 91º, volta a ser aluguel comum, com 70% de redução.", "arts. 253 e 261"],
  carrinho: ["O hotel compra e credita", "Apropriação e utilização de créditos permitidas nas aquisições do hotel e do parque.", "art. 282"],
  mala: ["Voo cancelado", "A companhia aérea credita a hospedagem que a lei a obriga a dar a passageiro ou tripulante.", "art. 283, parágrafo único"],
  braco: ["Viagem a trabalho não abre", "Empresa que hospeda empregado não credita, com nota e tudo.", "art. 283"] },
transp: {
  onibus: ["Ônibus que cruza a cidade não é daqui", "Rodoviário urbano, semiurbano e metropolitano é isento e está nos regimes diferenciados. Aqui, só entre cidades.", "arts. 157 e 284"],
  trem: ["Preço do poder público", "No urbano sobre trilho ou água, itinerário e preço são fixados pelo poder público.", "art. 284, § 1º, VII"],
  aviao: ["Lista com estabilidade", "A empresa aérea que entra na lista não pode ser excluída antes de dois anos.", "art. 284, § 3º"],
  barca: ["Sem crédito nos dois lados", "Na barca urbana, nem a operadora credita nas compras, nem o passageiro.", "art. 285, II e III"],
  braco: ["Carga aérea regional", "A vedação ao crédito fala em passageiros. O frete não está nela.", "art. 287, § 2º"] },
agencia: {
  globo: ["Um pacote, três tratamentos", "Hotel dentro do pacote: vedado. Passagem aérea comum: regra geral. Intermediação da agência: credita.", "arts. 283 e 290"],
  aviao: ["Incentivo da companhia aérea", "Dinheiro que vem de terceiros pela atuação da agência entra na base.", "art. 289, § 2º"],
  repasse: ["Repasse com papel", "Só se deduz com base no documento que subsidia o agenciamento.", "art. 289, I"],
  maleta: ["Alíquota emprestada", "A lei não escreve 40% para a agência. Ela manda usar a alíquota da hotelaria.", "art. 289, II"],
  braco: ["Contrário do vizinho", "Mesma alíquota do hotel, cancela oposta.", "arts. 283 e 290"] },
saf: {
  bola: ["Feminino e masculino", "A definição de SAF cita os dois, em competição profissional.", "art. 292, parágrafo único"],
  camisa: ["Antes era 8,5", "Na redação original eram 1,5% de CBS e 3% de IBS. A LC 227 trouxe os dois para 1%.", "art. 293, § 4º"],
  atleta: ["O passe credita dos dois lados", "Direito desportivo de atleta é a única porta de crédito, para a SAF que compra e para quem compra dela.", "art. 293, §§ 5º e 6º"],
  braco: ["Patrocinador não passa", "Patrocínio não gera crédito.", "art. 293, § 6º"] },
dipl: {
  espelho: ["O reflexo decide", "O Itamaraty verifica como o país trata as representações e os funcionários brasileiros.", "art. 298"],
  carimbo: ["Quem carimba", "A aprovação é do Ministério das Relações Exteriores.", "art. 298"],
  carro: ["Funcionário acreditado também", "O reembolso alcança a missão, a repartição consular e os funcionários acreditados.", "art. 298"],
  braco: ["Balcão não é cancela", "Reembolso devolve o que foi pago. Crédito abate o que se deve.", "art. 298"] },
centro: {
  livro: ["Regra que falta", "Se o regime não disser, vale a norma geral.", "art. 307"],
  calendario: ["Só três são mensais por esta regra", "Serviços financeiros, planos de saúde e prognósticos. A SAF também é mensal, mas por regra própria.", "arts. 293 e 300"],
  porta: ["Prazo de cinco anos", "Conta do último dia útil do período de apuração.", "art. 301, parágrafo único"] }
};
D.achado = (id, no) => { const a = D.achados[id] || {}, k = String(no).replace(/\d+$/, ""), c = { cab: "roda", bolas: "bolao" }[k] || k; return a[c] ? [c, ...a[c]] : null; };

/* ---------- cartões de sim ou não: t, resposta, porquê ---------- */
D.baralhos = [
{ id: "ctb", nome: "Vira contribuinte?", sim: "É contribuinte", nao: "Não é", d: "pega", l: [
  ["Pessoa física com 4 imóveis alugados e R$ 260 mil de aluguel no ano anterior", 1, "imov", "Mais de 3 imóveis e mais de R$ 240 mil: cumpriu as duas (art. 251, § 1º, I)."],
  ["Pessoa física que recebe R$ 260 mil por ano com o aluguel de 1 imóvel, sem variação", 0, "imov", "Passa dos R$ 240 mil, mas faltam os mais de 3 imóveis (art. 251, § 1º, I). E não chega aos 20% acima do limite, que a tornariam contribuinte no próprio ano (§ 2º, II)."],
  ["Pessoa física que, no ano passado, vendeu 5 lotes comprados dois anos antes", 1, "imov", "Mais de 3 imóveis com menos de cinco anos de patrimônio (art. 251, § 1º, II, e § 3º)."],
  ["Pessoa física que vendeu 4 casas que tinha há dez anos", 0, "imov", "Só contam imóveis com menos de cinco anos no patrimônio (art. 251, § 3º)."],
  ["Pessoa física que, no ano passado, vendeu 2 casas que ela mesma construiu há três anos", 1, "imov", "Mais de um imóvel vendido no ano anterior, construído por ela nos cinco anos antes da venda (art. 251, § 1º, III)."],
  ["Posto que revende gasolina ao consumidor, no regime dos combustíveis", 0, "comb", "O contribuinte é o produtor, a refinaria, o formulador ou o importador (art. 176)."],
  ["Distribuidora que importa diesel", 1, "comb", "Na operação como importadora, é contribuinte (art. 176, § 1º)."],
  ["Cooperativa de produtores de etanol autorizada pelo órgão competente", 1, "comb", "Equiparada a produtor nacional de biocombustíveis (art. 176, § 2º)."],
  ["O FGTS", 0, "fin", "A lei diz com todas as letras que não é contribuinte (art. 212, § 1º)."],
  ["Banco que atua como agente financeiro do FGTS", 1, "fin", "O fundo não é, mas as operações do agente financeiro pagam pela escada própria (art. 212, § 3º, II)."],
  ["Quem arremata imóvel em leilão judicial, na arrematação", 1, "imov", "O adquirente é o contribuinte na adjudicação, remição e arrematação (art. 263, IV)."],
  ["Sócio participante de SCP imobiliária, pelo recolhimento", 0, "imov", "Quem recolhe é o sócio ostensivo (art. 264)."],
  ["Bet domiciliada no exterior, se a importação vier a ser permitida", 1, "prog", "O fornecedor estrangeiro é o contribuinte (art. 249, § 1º)."],
  ["Fundo garantidor de política pública previsto em lei", 0, "fin", "Esses fundos não são contribuintes, e as operações deles não sofrem incidência (art. 213)."]] },
{ id: "ded", nome: "Sai da base?", sim: "Sai da base", nao: "Fica na base", d: "base", l: [
  ["Despesa do banco com captação de recursos", 1, "fin", "Primeira dedução do art. 192."],
  ["Folha de pagamento do banco", 0, "fin", "Despesa administrativa: dedução vedada (art. 187)."],
  ["Comissão do banco a assessor de investimento que não é empregado", 1, "fin", "Art. 192, VI."],
  ["Reembolso de consulta pago pelo plano ao beneficiário", 1, "saude", "É custo assistencial (art. 235, § 1º, II)."],
  ["Rendimento dos ativos que garantem a reserva do plano, já liquidado", 0, "saude", "É receita do regime (art. 235, I, b)."],
  ["Destinação obrigatória por lei a fundo público, na loteria", 1, "prog", "Art. 245, II."],
  ["Gasto da bet com propaganda", 0, "prog", "As deduções são só prêmio pago e destinação obrigatória (art. 245)."],
  ["Condomínio cobrado junto com o aluguel", 1, "imov", "Não se computa no valor da locação (art. 255, § 2º, II)."],
  ["Juros da venda parcelada de imóvel", 0, "imov", "Juros e variação monetária integram o valor da operação (art. 255, § 1º, I)."],
  ["ITBI pago na compra do imóvel que agora está sendo vendido", 1, "imov", "Integra o redutor de ajuste, que abate a base (art. 258, § 6º, I)."],
  ["Gorjeta de 18% repassada inteira aos garçons", 0, "bar", "Passou do limite de 15% (art. 274, parágrafo único, I, b)."],
  ["Taxa que o aplicativo de entrega reteve do restaurante", 1, "bar", "Valor não repassado ao restaurante (art. 274, parágrafo único, II)."],
  ["Diária que a agência repassou ao hotel, com documento", 1, "agencia", "Valor repassado ao fornecedor intermediado (art. 289, I)."],
  ["Comissão que o hotel paga à agência", 0, "agencia", "Valores pagos por terceiros integram a base (art. 289, § 2º)."],
  ["Mensalidade de sócio-torcedor recebida pela SAF", 0, "saf", "Está na lista das receitas do TEF (art. 293, § 3º, I)."],
  ["Pontos de fidelidade: valor pago no resgate", 1, "fin", "Deduz-se do valor dos pontos emitidos (art. 219-A, I)."]] },
{ id: "inc", nome: "Incide ou não?", sim: "Incide", nao: "Não incide", d: "pega", l: [
  ["Permuta de dois terrenos, sem torna", 0, "imov", "Só a torna é tributada (art. 252, § 2º, I)."],
  ["Torna em dinheiro numa permuta entre contribuintes", 1, "imov", "Art. 252, § 2º, I."],
  ["Constituição de hipoteca", 0, "imov", "Direito real de garantia (art. 252, § 2º, II)."],
  ["Servidão onerosa concedida por contribuinte", 1, "imov", "Segue as regras da locação (art. 252, § 1º, I)."],
  ["Banco consolida a propriedade do imóvel dado em garantia", 0, "fin", "A consolidação não sofre incidência (art. 200, I)."],
  ["Banco vende o imóvel retomado de pessoa que não era contribuinte", 0, "fin", "A venda segue a condição de quem deu a garantia (art. 200, II, a)."],
  ["Indenização de seguro recebida pelo segurado", 0, "fin", "Não incide e não dá crédito (art. 223, § 2º)."],
  ["Prêmio de seguro pago à seguradora", 1, "fin", "É a receita do serviço (art. 223, I)."],
  ["Prêmio de loteria recebido pelo ganhador", 0, "prog", "Art. 245, parágrafo único."],
  ["Serviço financeiro prestado a residente no exterior", 0, "fin", "Exportação, com imunidade (art. 232)."],
  ["Compra de passe de atleta de clube estrangeiro", 1, "saf", "Importação paga pelas mesmas alíquotas (art. 295)."],
  ["Serviço de administração de fundo garantidor de habitação previsto em lei", 0, "fin", "Art. 213, § 1º."],
  ["Compra feita por embaixada de caráter permanente", 1, "dipl", "Incide e depois pode haver reembolso (art. 298)."],
  ["Aluguel de sala comercial por contribuinte do regime regular", 1, "imov", "Incide com redução de 70%, sem o redutor de R$ 600 (arts. 260 e 261)."]] } ];
D.portas = [];
D.baralhos.forEach(b => b.l.forEach(([t, a, r, e], i) => D.portas.push({ id: b.id + (i + 1), b, t, a: !!a, r, e, d: b.d })));

/* ---------- letra da lei com lacuna: [id, ilha, dimensão, texto, opções (a 1ª é a certa), comentário, art.] ---------- */
D.lacunas = [
["l01", "comb", "pega", "O IBS e a CBS incidirão ___ sobre as operações, ainda que iniciadas no exterior, com os seguintes combustíveis, qualquer que seja a sua finalidade.", ["uma única vez", "em cada etapa", "no destino final", "na importação"], "A marca do regime monofásico.", "Art. 172"],
["l02", "comb", "base", "A base de cálculo do IBS e da CBS será ___ de combustível objeto da operação.", ["a quantidade", "o valor", "o preço médio ponderado", "o volume estimado"], "Preço não entra na conta.", "Art. 173"],
["l03", "comb", "aliq", "As alíquotas relativas aos biocombustíveis não poderão ser inferiores a ___ das alíquotas incidentes sobre os respectivos combustíveis fósseis comparados.", ["40% e não poderão exceder a 90%", "30% e não poderão exceder a 60%", "50% e não poderão exceder a 70%", "60% e não poderão exceder a 100%"], "A cerca de 40 a 90.", "Art. 175, § 1º"],
["l04", "comb", "cred", "É vedada a apropriação de créditos em relação às aquisições de combustíveis sujeitos à incidência única, quando destinadas ___.", ["à distribuição, à comercialização ou à revenda", "ao consumo próprio ou à revenda", "ao uso na frota ou à industrialização", "à exportação ou à revenda"], "Uso próprio e exportação ficam livres.", "Art. 180"],
["l05", "fin", "base", "As deduções da base de cálculo restringem-se a operações autorizadas por órgão governamental, vedada a dedução de ___.", ["qualquer despesa administrativa", "despesa de captação", "perdas no recebimento de créditos", "despesas com correspondentes"], "As outras três são justamente deduções permitidas no art. 192.", "Art. 187"],
["l06", "fin", "cred", "Os tomadores de operações de crédito poderão apropriar créditos sobre as despesas financeiras efetivamente pagas, pelo regime de ___.", ["caixa", "competência", "caixa ou de competência, por opção", "lucro real"], "Pagou, creditou.", "Art. 194"],
["l07", "fin", "aliq", "As operações de resseguro e retrocessão ficam sujeitas à incidência à ___, inclusive quando os prêmios forem cedidos ao exterior.", ["alíquota zero", "alíquota reduzida em 60%", "alíquota do seguro", "isenção"], "Alíquota zero, que não é isenção.", "Art. 223, § 4º"],
["l08", "fin", "cred", "O fundo de investimento e os seus ___ não poderão aproveitar créditos do IBS e da CBS devidos pelos fornecedores de quaisquer bens ou serviços ao fundo.", ["cotistas", "administradores", "distribuidores", "custodiantes"], "A ressalva é o fundo que for contribuinte do regime regular.", "Art. 209"],
["l09", "saude", "aliq", "As alíquotas no regime de planos de assistência à saúde são nacionalmente uniformes e correspondem às alíquotas de ___, reduzidas em 60%.", ["referência de cada esfera federativa", "referência da União", "cada ente do domicílio do beneficiário", "padrão fixadas por lei ordinária"], "Uniforme porque parte da referência, não da alíquota de cada ente.", "Art. 237"],
["l10", "saude", "cred", "O crédito do empregador não alcança a parcela dos prêmios e contraprestações cujo ônus financeiro tenha sido repassado aos ___.", ["empregados", "sócios", "hospitais", "corretores"], "Quem pagou foi o empregado, então a empresa não credita.", "Art. 238, parágrafo único, II"],
["l11", "saude", "aliq", "Os planos de assistência à saúde de animais domésticos terão alíquotas reduzidas em 30%, ___ o crédito ao adquirente.", ["vedado", "permitido", "presumido", "diferido"], "Sem a exceção do plano dos empregados.", "Art. 243"],
["l12", "prog", "base", "A base de cálculo é a receita própria da entidade, correspondente ao produto da arrecadação, com a dedução de premiações pagas e ___.", ["destinações obrigatórias por lei", "despesas de publicidade", "tributos sobre a renda", "comissões de revendedores"], "São só essas duas deduções.", "Art. 245"],
["l13", "imov", "pega", "A receita total com essas operações exceda R$ 240.000,00 ___ tenham por objeto mais de 3 bens imóveis distintos.", ["e", "ou", "salvo se", "ainda que não"], "Um conectivo decide a questão: as condições são cumulativas.", "Art. 251, § 1º, I"],
["l14", "imov", "base", "O redutor de ajuste será utilizado exclusivamente para reduzir a base de cálculo das operações de ___ do bem imóvel.", ["alienação", "locação", "alienação e de locação", "arrendamento"], "Aluguel só tem o redutor social.", "Art. 257, § 1º"],
["l15", "imov", "base", "O valor de referência poderá ser utilizado como meio de prova nos casos de ___ do valor da operação.", ["arbitramento", "impugnação", "atualização", "parcelamento"], "É meio de prova, não base de cálculo automática.", "Art. 256, § 1º"],
["l16", "imov", "pega", "A locação de imóvel residencial com período não superior a 90 dias ___ será tributada pelas regras aplicáveis à hotelaria.", ["ininterruptos", "úteis", "por ano-calendário", "alternados"], "Dias seguidos.", "Art. 253"],
["l17", "coop", "aliq", "Alíquota zero na operação em que a cooperativa fornece bem ou serviço a associado ___.", ["sujeito ao regime regular do IBS e da CBS", "pessoa física", "optante pelo Simples Nacional", "domiciliado no mesmo estado"], "Condição só da volta, da cooperativa para o associado.", "Art. 271, II"],
["l18", "bar", "base", "A gorjeta fica excluída desde que seu valor não exceda a ___ do valor total do fornecimento de alimento e bebidas.", ["15%", "10%", "12%", "20%"], "Quinze, e com repasse integral.", "Art. 274, parágrafo único, I, b"],
["l19", "bar", "pega", "Não está sujeito ao regime específico o fornecimento de bebidas alcoólicas, ___ preparadas no estabelecimento.", ["ainda que", "exceto se", "somente se", "salvo quando"], "O conectivo muda o gabarito.", "Art. 273, § 2º, III"],
["l20", "hotel", "cred", "Fica ___ a apropriação de créditos de IBS e de CBS pelo adquirente dos serviços de hotelaria, parques de diversão e parques temáticos.", ["vedada", "permitida", "diferida", "condicionada a documento idôneo"], "O hotel credita (art. 282), o hóspede não.", "Art. 283"],
["l21", "transp", "pega", "O regime do transporte rodoviário, ferroviário e hidroviário aplica-se apenas ao transporte público coletivo, sob regime de ___.", ["autorização, permissão ou concessão pública", "concessão pública, exclusivamente", "autorização ou fretamento", "delegação a estatal"], "Os três títulos servem.", "Art. 284, § 4º"],
["l22", "transp", "aliq", "A redução de alíquotas aplica-se à ___ da malha aérea doméstica da empresa que atenda ao critério do transporte aéreo regional.", ["totalidade", "metade", "parcela regional", "parcela predominante"], "O critério é parcela predominante. O alcance é a totalidade.", "Art. 287, § 1º, da LC 242"],
["l23", "agencia", "aliq", "Na intermediação por agência de turismo, a alíquota é a mesma aplicável aos serviços de ___.", ["hotelaria, parques de diversão e parques temáticos", "transporte aéreo regional", "bares e restaurantes", "intermediação de seguros"], "O percentual é igual ao de bares, mas a lei remete à hotelaria.", "Art. 289, II"],
["l24", "saf", "base", "A base de cálculo do pagamento mensal e unificado será a ___ das receitas recebidas no mês.", ["totalidade", "média", "parcela tributável", "margem"], "Sem deduções.", "Art. 293, § 3º"],
["l25", "saf", "cred", "A SAF somente poderá apropriar e utilizar créditos nas operações em que seja adquirente de ___.", ["direitos desportivos de atletas", "bens do ativo imobilizado", "serviços de publicidade", "direitos de imagem"], "Direito de imagem é a troca preferida da banca.", "Art. 293, § 5º"],
["l26", "dipl", "pega", "O reembolso será feito mediante aprovação pelo ___, após verificação do regime aplicado às representações diplomáticas brasileiras.", ["Ministério das Relações Exteriores", "Ministério da Fazenda", "Comitê Gestor do IBS", "Congresso Nacional"], "O Itamaraty olha o espelho.", "Art. 298"],
["l27", "centro", "base", "A dedução da base negativa poderá ser feita no prazo de até ___ contados do último dia útil do período de apuração.", ["5 anos", "2 anos", "3 anos", "10 anos"], "BSP: cinco anos.", "Art. 301, parágrafo único"],
["l28", "centro", "cred", "A apuração do IBS e da CBS nos regimes específicos de que trata o caput não implica ___, parcial ou integral, dos créditos relativos às aquisições.", ["estorno", "transferência", "atualização", "ressarcimento"], "Deduzir na base não derruba o crédito das compras.", "Art. 302, parágrafo único"]
].map(([id, r, d, q, o, e, art]) => ({ id, r, d, q, o, a: 0, e, art, n: 2 }));

/* ---------- linha do tempo ---------- */
D.tempo = {
  anos: [2027, 2028, 2029, 2030, 2031, 2032, 2033],
  series: [
    { id: "banco", r: "fin", nome: "Banco", titulo: "Serviços financeiros: soma de IBS e CBS", v: [10.85, 10.85, 11, 11.15, 11.3, 11.5, 12.5], art: "art. 233", diz: "Quatro degraus pequenos e um pulo de 1 ponto no fim. De 2034 em diante, continua a de 2033.", grave: "O zoom do gráfico exagera a diferença entre os degraus para dar para ver." , min: 9.6 },
    { id: "iss", r: "fin", nome: "Desconto do ISS", titulo: "Pontos a menos no serviço financeiro que paga ISS", v: [2, 2, 1.8, 1.6, 1.4, 1.2, 0], un: " p.p.", art: "art. 233, § 10", diz: "O desconto encolhe junto com o ISS e acaba em 2033, quando o ISS deixa de existir." },
    { id: "fgts", r: "fin", nome: "FGTS", titulo: "Agentes financeiros do FGTS: soma de IBS e CBS", v: [1, 1, 1.2, 1.4, 1.6, 1.8, 3], art: "art. 212, § 3º", diz: "Mesmo desenho do banco: sobe 0,2 por ano e dá um salto em 2033. O agente operador paga zero o tempo todo." },
    { id: "saf", r: "saf", nome: "SAF, IBS", titulo: "IBS dentro do boleto do futebol", v: [.1, .1, .3, .6, .9, 1.2, 1], art: "arts. 293 e 294", diz: "Sobe 0,3 por ano a partir de 2029. Em 2033 vale o percentual integral, que a LC 227 baixou para 1%. A lei manteve 1,2% em 2032, acima do percentual final." },
    { id: "saft", r: "saf", nome: "SAF, total", titulo: "Boleto inteiro do futebol: federais + CBS + IBS", v: [5, 5, 5.3, 5.6, 5.9, 6.2, 6], art: "arts. 293 e 294", diz: "4% federais fixos. A CBS é 0,9% em 2027 e 2028 e 1% depois. O resto da subida vem do IBS." },
    { id: "comb", r: "comb", nome: "Teto do combustível", titulo: "Teto do IBS sobre a carga antiga de ICMS e ISS", v: [0, 0, 10, 20, 30, 40, 100], art: "art. 174, § 4º", diz: "O IBS do litro começa em 2029. O teto sobe 10 pontos por ano e só em 2033 alcança a carga inteira." },
    { id: "obra", r: "imov", nome: "Obra", titulo: "Quanto da compra com ICMS ou ISS abate a base do IBS do imóvel", v: [100, 100, 90, 80, 70, 60, 0], art: "art. 488", diz: "Compra de 2027 ou 2028 abate inteira. Depois cai 10 pontos por ano, junto com o ICMS e o ISS. Vale para vendas a partir de 2029." }
  ],
  marcos: {
    2027: ["Começa a CBS nos regimes", "Redutor de ajuste passa a existir para cada imóvel (art. 257)", "Regra nova do avião regional da LC 242"],
    2028: ["Último ano da opção de 3,65% no aluguel residencial de contrato antigo (art. 487)"],
    2029: ["O IBS começa a subir de verdade, e o ICMS e o ISS começam a encolher", "Fecha a porta de entrada das opções de incorporação e loteamento (arts. 485 e 486)"],
    2030: ["Banco em 11,15%"], 2031: ["Banco em 11,30%"], 2032: ["Último ano de ICMS e ISS"],
    2033: ["Regimes no percentual definitivo", "Fim do desconto do ISS"] }
};
