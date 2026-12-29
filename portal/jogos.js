/* Catálogo do portal. Para incluir um jogo novo: ponha a capa em img/ e acrescente uma linha em JOGOS.
   prefixo: como o jogo chama a parada no endereço (#doca-st). ideia: true se ele também abre numa ideia exata (#aula-st-2).
   Os números de paradas e ideias vêm de assuntos.json. */
window.MATERIAS = [
  { id: "contabilidade", nome: "Contabilidade", fala: "A matéria inteira dentro de uma fábrica de chocolate." },
  { id: "economia", nome: "Economia", fala: "Os dois jogos usam o mesmo mapa-múndi: um olha o mercado de perto, o outro olha o país de longe." },
  { id: "reforma", nome: "Reforma Tributária", fala: "Comece pela emenda no Expresso 132. Depois vá para os regimes da LC 214 e feche com o Comitê Gestor da LC 227." },
  { id: "bahia", nome: "Legislação da Bahia", fala: "Os três impostos estaduais, um cenário para cada lei." }
];
window.JOGOS = [
  { id: "cacau", materia: "contabilidade", nome: "Cacau S.A.", tema: "Contabilidade geral e análise", capas: ["cacau-1.webp", "cacau-2.webp", "cacau-3.webp", "cacau-4.webp"], url: "https://claude.ai/artifact/9q8dRNg2sKwZjGU2Kwi18T", prefixo: "setor", ideia: true, unidade: "setores",
    texto: "Cada setor da fábrica é um pedaço do balanço. Tem balanço vivo com débito e crédito, raio-x da DRE, mesa de VPL e TIR, esteira das contas, 34 CPCs e a prova de 2019." },
  { id: "micro", materia: "economia", nome: "Micro Múndi", tema: "Microeconomia", capas: ["micro.webp"], url: "https://claude.ai/artifact/2SeUSAXPgS5jFysitVkJ34", prefixo: "parada", ideia: true, unidade: "paradas",
    texto: "Demanda, oferta, elasticidades, custos, estruturas de mercado e tributos, com um mercado vivo para mexer em renda e preços." },
  { id: "macro", materia: "economia", nome: "Macro Múndi", tema: "Macroeconomia", capas: ["macro.webp"], url: "https://claude.ai/artifact/8jU689tSberjn15mRjWPNs", prefixo: "parada", ideia: true, unidade: "paradas",
    texto: "PIB, moeda, IS-LM, inflação, balanço de pagamentos e câmbio, com uma sala de comando para governar um país simulado." },
  { id: "expresso", materia: "reforma", nome: "Expresso 132", tema: "Emenda Constitucional 132/2023", capas: ["expresso.webp"], url: "https://claude.ai/artifact/CzahXAqqjQ6RJVKBr99eyW", prefixo: "estacao", unidade: "estações",
    texto: "Uma ferrovia com a reforma na Constituição: IBS, CBS, Imposto Seletivo, transição até 2033 e fundos, com o texto da emenda comentado." },
  { id: "arquipelago", materia: "reforma", nome: "Arquipélago dos Regimes", tema: "Regimes específicos, LC 214/2025", capas: ["arquipelago.webp"], recorte: true, url: "https://claude.ai/artifact/9HpZ8tTwKWXwXjsdmiX3Gc", prefixo: "ilha", unidade: "ilhas",
    texto: "Uma ilha por regime: alíquota, base, crédito e peculiaridade de cada um, com simuladores e auditoria de notas." },
  { id: "esplanada", materia: "reforma", nome: "Esplanada do Comitê", tema: "Comitê Gestor do IBS, LC 227/2026", capas: ["esplanada.webp"], url: "https://claude.ai/artifact/AxNfxRMGQH9gqFNh7wt79U", prefixo: "quadra", unidade: "quadras",
    texto: "Uma cidade com 23 personagens: composição, função, competências, quóruns e prazos de cada órgão, com Plenário de 54 cadeiras e a lei comentada." },
  { id: "porto", materia: "bahia", nome: "Porto 7.014", tema: "ICMS, Lei 7.014/1996", capas: ["porto.webp"], url: "https://claude.ai/artifact/28rLqyNksqmN3JPmAwSftJ", prefixo: "doca", ideia: true, unidade: "docas",
    texto: "Do fato gerador às multas, com casos de cálculo, a lei comentada e quadros de alíquotas, DIFAL, antecipação e ST." },
  { id: "solar", materia: "bahia", nome: "Solar 4.826", tema: "ITD, Lei 4.826/1989", capas: ["solar.webp"], url: "https://claude.ai/artifact/SfAe6bkgbnx22fKQfgcB9D", prefixo: "sala", ideia: true, unidade: "salas",
    texto: "Herança e doação num casarão à beira-mar, com casos de partilha e a LC 227/2026 já comentada." },
  { id: "estrada", materia: "bahia", nome: "Estrada 6.348", tema: "IPVA, Lei 6.348/1991", capas: ["estrada.webp"], url: "https://claude.ai/artifact/8pAgjL4m3VYqrRsZJF4xPT", prefixo: "parada", ideia: true, unidade: "paradas",
    texto: "Alíquotas, isenções, locadoras, prazos e repartição, com decisões do STF e do STJ." }
];
