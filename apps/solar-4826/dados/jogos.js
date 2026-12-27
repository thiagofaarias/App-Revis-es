/* Material dos jogos rápidos: duelos (conceitos que se confundem), números e reconstrução da letra da lei. */
/* Duelo: [lado A, lado B, a diferença em uma frase, [[frase, 0 = A | 1 = B], ...]] */
window.DUELOS = [
["Não incidência", "Isenção", "Na não incidência o fato fica fora do imposto. Na isenção ele entraria, mas a lei dispensa.", [["Doação para templo de qualquer culto", 0], ["Quinhão de até R$ 100 mil na herança", 1], ["Lote de reforma agrária para trabalhador rural", 0], ["Casa única da família, de até R$ 170 mil", 1], ["Doação de imóvel entre empresas públicas estaduais", 1], ["Transmissão para autarquia", 0], ["Casa doada depois de calamidade pública", 1]]],
["Tabela da herança", "Tabela da doação", "Herança: isento até 100 mil, depois 4, 6 e 8. Doação: 3, 3,5 e 4, sem degrau zero.", [["8% acima de R$ 300 mil", 0], ["3% até R$ 200 mil", 1], ["Primeira faixa isenta", 0], ["3,5% de 200 a 300 mil", 1], ["6% de 200 a 300 mil", 0], ["4% acima de R$ 300 mil", 1], ["4% de 100 a 200 mil", 0]]],
["Responsável solidário", "Responsável subsidiário", "Solidário responde junto. Subsidiário só depois dos outros.", [["Doador", 0], ["Tabelião", 1], ["Inventariante", 0], ["Escrivão do inventário", 1], ["Servidor cuja participação é essencial ao ato", 1], ["Aquele de quem o Estado cobra sem respeitar fila", 0]]],
["Contribuinte", "Responsável", "Contribuinte é quem recebe. Responsável é quem deixou passar sem pagar.", [["Donatário", 0], ["Doador", 1], ["Legatário", 0], ["Inventariante", 1], ["Nu-proprietário, no usufruto gratuito", 0], ["Oficial público", 1], ["Titular do direito de habitação", 0]]],
["Imóvel", "Bem móvel, título ou crédito", "Imóvel paga onde está. O resto segue o domicílio do falecido ou do doador.", [["Paga no Estado da situação do bem", 0], ["Segue o domicílio do doador", 1], ["Gado em fazenda de outro Estado", 1], ["Usufruto de um apartamento", 0], ["Dinheiro no banco", 1], ["Fazenda que cruza a divisa paga aos dois Estados", 0]]],
["ITD", "ITBI", "ITD é do Estado e nasce de graça ou da morte. ITBI é do Município e nasce de negócio pago com imóvel.", [["Doação de apartamento", 0], ["Compra e venda de casa", 1], ["Herança de lote", 0], ["Compra da parte do irmão no imóvel herdado", 1], ["Doação de dinheiro", 0], ["Imposto municipal", 1]]],
["Regra atual da Bahia", "Regra que caiu", "A Lei 14.802/2024 trocou espólio por quinhão, inventário por domicílio e a alíquota única da doação por três faixas.", [["Faixa pelo valor do quinhão", 0], ["Faixa pelo valor do espólio", 1], ["Doação a 3,5% em qualquer valor", 1], ["Móveis onde o falecido era domiciliado", 0], ["Móveis onde corre o inventário", 1], ["Isenção da casa do servidor estadual", 1], ["Isenção do quinhão de até R$ 100 mil", 0]]],
["RITD da Bahia", "LC 227/2026", "O regulamento é de 1989 e cobra mais atos. A lei complementar é de 2026 e tira alguns da lista.", [["Cobra na extinção do fideicomisso", 0], ["Extinção do fideicomisso não paga", 1], ["Base do usufruto reduzida à metade", 0], ["Manda calcular faixa por faixa", 1], ["Cinquenta vezes o aluguel médio", 0], ["Trata de trust no exterior", 1], ["Homologação do cálculo privativa do fisco", 1]]],
["Súmula 112", "Súmula 113", "112 cuida da alíquota, na abertura da sucessão. 113 cuida do valor, na data da avaliação.", [["Alíquota", 0], ["Valor dos bens", 1], ["Abertura da sucessão", 0], ["Data da avaliação", 1], ["A tabela da lei do dia da morte", 0], ["O imóvel subiu de preço até a avaliação", 1]]],
["Multa de 60%", "Multa de 100%", "Não pagou, 60. Não pagou e enganou, 100. As duas são sobre o imposto.", [["Esqueceu de recolher", 0], ["Usou documento falso", 1], ["Falta de pagamento sem fraude", 0], ["Imposto de 10 mil vira multa de 10 mil", 1], ["Imposto de 10 mil vira multa de 6 mil", 0]]],
["Renúncia que paga", "Renúncia que não paga", "Apontou uma pessoa, é doação. Deixou voltar ao monte, sem ter aceitado antes, não é.", [["Em favor da irmã mais nova", 0], ["Pura e simples, em benefício do monte", 1], ["Em favor de um amigo que não é herdeiro", 0], ["Sem ressalva e sem ato de aceitação", 1], ["Desistência do legado indicando quem fica", 0]]],
["Soma no ano", "Não soma", "Só soma quando doador, donatário e exercício são os mesmos.", [["Pai doa em março e em outubro ao mesmo filho", 0], ["Pai doa em março, mãe doa em abril", 1], ["Avó doa em dezembro e em janeiro", 1], ["Tio doa duas vezes em maio à mesma sobrinha", 0], ["Pai doa a dois filhos no mesmo dia", 1], ["Doação em junho e herança em julho", 1]]],
["Usufruto", "Direito de habitação", "Usufruto deixa morar e alugar, e tem dois contribuintes. Habitação só deixa morar, e tem um.", [["Pode alugar o imóvel", 0], ["Só o titular é contribuinte", 1], ["Nu-proprietário também é contribuinte", 0], ["Permite apenas morar", 1], ["Pode ser temporário, a 1/20 por ano", 0]]],
["Paga antes do ato", "Tem 30 dias", "Escritura pública e doação verbal: antes. Contrato particular, sentença e decisão: 30 dias.", [["Escritura pública de doação", 0], ["Contrato particular de doação", 1], ["Doação falada, antes da entrega", 0], ["Sentença que julga os cálculos", 1], ["Decisão administrativa definitiva", 1]]]
];
/* Número: [pergunta, certa, [três erradas], lembrete, base] */
window.NUMEROS = [
["Prazo para requerer o inventário", "60 dias", ["30 dias", "90 dias", "180 dias"], "Sessenta velas", "art. 13, I"],
["Multa por inventário fora do prazo", "5% do imposto", ["5% da herança", "10% do imposto", "20% do imposto"], "A multa morde a mordida", "art. 13, I"],
["Multa por falta de pagamento, sem fraude", "60%", ["50%", "75%", "100%"], "Bigorna de 60", "art. 13, II"],
["Multa por falta de pagamento, com fraude", "100%", ["60%", "150%", "120%"], "Máscara, dobro na conta", "art. 13, III"],
["Redução da multa em até 30 dias da intimação", "70%", ["35%", "50%", "90%"], "Sobram 30% para pagar", "art. 13-A, I"],
["Redução da multa antes da dívida ativa", "35%", ["25%", "50%", "70%"], "A metade de 70", "art. 13-A, II"],
["Redução da multa antes do ajuizamento", "25%", ["35%", "10%", "20%"], "Último degrau do desconto", "art. 13-A, III"],
["Isenção da casa única: valor até", "R$ 170 mil", ["R$ 100 mil", "R$ 200 mil", "R$ 150 mil"], "Placa 170 na porta do ninho", "art. 4º, II"],
["Isenção na herança: quinhão até", "R$ 100 mil", ["R$ 170 mil", "R$ 50 mil", "R$ 200 mil"], "Pote com tampa em 100", "art. 4º, V"],
["Herança: quinhão acima de 100 até 200 mil", "4%", ["3%", "6%", "8%"], "Quatro, seis, oito", "art. 9º, II, “a”"],
["Herança: quinhão acima de 200 até 300 mil", "6%", ["4%", "3,5%", "8%"], "Quatro, seis, oito", "art. 9º, II, “b”"],
["Herança: quinhão acima de 300 mil", "8%", ["6%", "10%", "4%"], "Encosta no teto do Senado", "art. 9º, II, “c”"],
["Doação de até 200 mil", "3%", ["2%", "3,5%", "4%"], "Sem degrau zero", "art. 9º, I, “a”"],
["Doação acima de 200 até 300 mil", "3,5%", ["3%", "4%", "6%"], "Meio ponto por degrau", "art. 9º, I, “b”"],
["Doação acima de 300 mil", "4%", ["3,5%", "6%", "8%"], "Topo da escadinha", "art. 9º, I, “c”"],
["Teto do ITCMD fixado pelo Senado", "8%", ["6%", "10%", "4%"], "O 8 no gesso do teto", "LC 227/26, art. 156, II"],
["Base do usufruto vitalício", "metade do imóvel", ["um terço do imóvel", "o imóvel inteiro", "1/20 do imóvel"], "Meia casa", "RITD, art. 12, V"],
["Usufruto temporário: por ano", "1/20 do valor", ["1/10 do valor", "1/12 do valor", "1/30 do valor"], "Vinte fatias, uma por ano", "RITD, art. 12, § 2º"],
["Usufruto temporário: limite", "10/20", ["20/20", "5/20", "15/20"], "Trava na metade", "RITD, art. 12, § 2º"],
["Avaliação pelo aluguel médio da região", "50 vezes", ["100 vezes", "12 vezes", "120 vezes"], "Cinquenta chaves no quadro", "RITD, art. 29, V"],
["Prazo do ITD no instrumento particular", "30 dias", ["60 dias", "15 dias", "10 dias"], "E sempre antes do registro", "RITD, art. 40, “a”"],
["Mercado ativo na LC 227: negociação nos últimos", "90 dias", ["30 dias", "60 dias", "180 dias"], "Fechamento do dia anterior à avaliação", "LC 227/26, art. 154, I"],
["Pessoas vinculadas na LC 227: parente até o", "3º grau", ["2º grau", "4º grau", "6º grau"], "Tio e sobrinho entram", "LC 227/26, art. 147, II"],
["Artigos do ITCMD na LC 227", "146 a 164", ["100 a 118", "155 a 170", "130 a 145"], "Dezenove artigos", "LC 227/26, art. 146"],
["A tabela por quinhão vale para mortes a partir de", "27/3/2025", ["1º/1/2025", "13/1/2026", "20/12/2023"], "Data da SEFAZ-BA", "art. 9º, II"]
];
/* Reconstrução: [título, texto com {lacunas}, base] */
window.RECONSTRUIR = [
["O que é doação", "Para efeito desta Lei considera-se {doação} qualquer ato ou fato, não {oneroso}, que importe ou resolva em transmissão de quaisquer bens ou {direitos}.", "art. 2º"],
["Presente com tarefa", "A estipulação de condições de {fazer} não {desvirtua} a {gratuidade} da doação.", "art. 2º, § 1º"],
["Um para cada um", "Nas transmissões causa mortis e doações ocorrem tantos fatos geradores {distintos} quantos forem os {herdeiros} ou {donatários}.", "art. 2º, § 2º"],
["Ciência na ida e na volta", "Realizada para as instituições sem fins lucrativos com finalidade de relevância {pública} e social, inclusive as organizações assistenciais e beneficentes de entidades religiosas e institutos {científicos} e tecnológicos, e por elas {realizadas} na consecução dos seus objetivos sociais.", "art. 3º, VII"],
["Casa de 170 mil", "As transmissões hereditárias de prédio de {residência} que constitua o {único} bem do espólio, cujo valor do imóvel seja igual ou {inferior} a R$ 170.000,00, desde que à sucessão concorram apenas o {cônjuge} ou filhos do “de cujus”.", "art. 4º, II"],
["Pote de cem mil", "As transmissões {causa mortis} de bens ou direitos cujo valor do {quinhão} seja de até R$ {100.000,00}.", "art. 4º, V"],
["De mãos dadas", "Nas transmissões e doações que se efetuarem {sem} o pagamento do imposto devido, são {solidariamente} responsáveis o {doador} e o {inventariante}, conforme o caso.", "art. 6º"],
["O fim da fila", "São {subsidiariamente} responsáveis pelo pagamento do imposto o {oficial} público, o serventuário e {auxiliar} de justiça, ou qualquer servidor público cuja interferência seja {essencial} para sua validade e eficácia.", "art. 7º"],
["Panela do ano", "Serão consideradas todas as transmissões realizadas a esse título dentro do mesmo {exercício}, devendo o imposto ser {recalculado} a cada nova doação, adicionando-se à base de cálculo os valores dos bens anteriormente transmitidos e {deduzindo-se} os valores dos {impostos} já recolhidos.", "art. 9º, parágrafo único"],
["Avaliação", "Apurado mediante avaliação de iniciativa da Secretaria da Fazenda, com base nos valores de {mercado} correspondente ao bem, ressalvado ao contribuinte o direito de requerer avaliação {contraditória} administrativa ou {judicial}.", "art. 10"],
["Sessenta dias", "5% sobre o valor do {imposto} devido quando o inventário ou arrolamento não for requerido no prazo de {60} dias, a contar da data da {abertura} da sucessão, {independentemente} do recolhimento do tributo no prazo regulamentar.", "art. 13, I"],
["Desconto e defesa", "O pagamento efetuado nos termos deste artigo implica {renúncia} à defesa ou recurso previsto na legislação e {desistência} aos já interpostos.", "art. 13-A, § 2º"],
["Renúncia dirigida", "{Renúncia} ou desistência de herança ou legado em {favor} de {determinada} pessoa.", "RITD, art. 2º, I, “d”"],
["Usufruto", "A {instituição} de usufruto e sua {extinção}, por consolidação na pessoa do {nu-proprietário}.", "RITD, art. 2º, III"],
["Sem esperar inventário", "A ocorrência do fato gerador na transmissão causa mortis {independe} da instauração de {inventário} ou arrolamento, judicial ou {extrajudicial}.", "LC 227/26, art. 148, § 3º"],
["Faixa por faixa", "Deverá ser considerado o enquadramento do valor da base de cálculo na faixa {inicial} e, naquilo que a {exceder}, na faixa {subsequente}, e assim sucessivamente.", "LC 227/26, art. 156, § 2º"],
["Quem homologa", "A {homologação} do cálculo do ITCMD compete {privativamente} à administração {tributária} dos Estados e do Distrito Federal, por meio de seus servidores {efetivos}.", "LC 227/26, art. 160"]
];
