/* Catálogo do portal. Para incluir um jogo novo: acrescente uma linha em JOGOS e ponha img/p-<id>.webp (640×640), img/o-<id>.webp (168×168) e video/<id>.mp4 (640×640, sem emenda).
   prefixo: como o jogo chama a parada no endereço (#doca-st). ideia: true se ele também abre numa ideia exata (#aula-st-2).
   Os números de paradas e ideias vêm de assuntos.json. */
/* Cores do mundo em cada matéria: céu de cima para o horizonte, luz, água e o tom dos anéis. */
window.PALETA = {
  contabilidade: { alto: "#1c0d12", meio: "#7a2c17", baixo: "#f29a4c", luz: "#ffb35a", fundo: "#1d0f12", tom: "#ff9a3d" },
  economia: { alto: "#03122e", meio: "#0b4c86", baixo: "#79d0ee", luz: "#a6ecff", fundo: "#04182f", tom: "#35c8ff" },
  reforma: { alto: "#1b0514", meio: "#7d1236", baixo: "#ff8a7a", luz: "#ffb0a0", fundo: "#1d0716", tom: "#ff4d6d" },
  bahia: { alto: "#021f2b", meio: "#0a7f86", baixo: "#ffdcae", luz: "#ffdca0", fundo: "#03222b", tom: "#ffc83d" }
};
window.MATERIAS = [
  { id: "contabilidade", nome: "Contabilidade", fala: "A matéria inteira dentro de uma fábrica de chocolate." },
  { id: "economia", nome: "Economia", fala: "Os dois jogos usam o mesmo mapa-múndi: um olha o mercado de perto, o outro olha o país de longe." },
  { id: "reforma", nome: "Reforma Tributária", fala: "Comece pela emenda no Expresso 132. Depois vá para os regimes da LC 214 e feche com o Comitê Gestor da LC 227." },
  { id: "bahia", nome: "Legislação da Bahia", fala: "Os três impostos estaduais, um cenário para cada lei." }
];
window.JOGOS = [
  { id: "cacau", materia: "contabilidade", nome: "Cacau S.A.", tema: "Contabilidade geral e análise", url: "https://claude.ai/artifact/9q8dRNg2sKwZjGU2Kwi18T", prefixo: "setor", ideia: true, unidade: "setores",
    texto: "Cada setor da fábrica é um pedaço do balanço. Tem balanço vivo com débito e crédito, raio-x da DRE, mesa de VPL e TIR, esteira das contas, 34 CPCs e a prova de 2019." },
  { id: "micro", materia: "economia", nome: "Micro Múndi", tema: "Microeconomia", url: "https://claude.ai/artifact/2SeUSAXPgS5jFysitVkJ34", prefixo: "parada", ideia: true, unidade: "paradas",
    texto: "Demanda, oferta, elasticidades, custos, estruturas de mercado e tributos, com um mercado vivo para mexer em renda e preços." },
  { id: "macro", materia: "economia", nome: "Macro Múndi", tema: "Macroeconomia", url: "https://claude.ai/artifact/8jU689tSberjn15mRjWPNs", prefixo: "parada", ideia: true, unidade: "paradas",
    texto: "PIB, moeda, IS-LM, inflação, balanço de pagamentos e câmbio, com uma sala de comando para governar um país simulado." },
  { id: "expresso", materia: "reforma", nome: "Expresso 132", tema: "Emenda Constitucional 132/2023", url: "https://claude.ai/artifact/CzahXAqqjQ6RJVKBr99eyW", prefixo: "estacao", unidade: "estações",
    texto: "Uma ferrovia com a reforma na Constituição: IBS, CBS, Imposto Seletivo, transição até 2033 e fundos, com o texto da emenda comentado." },
  { id: "arquipelago", materia: "reforma", nome: "Arquipélago dos Regimes", tema: "Regimes específicos, LC 214/2025", url: "https://claude.ai/artifact/9HpZ8tTwKWXwXjsdmiX3Gc", prefixo: "ilha", unidade: "ilhas",
    texto: "Uma ilha por regime: alíquota, base, crédito e peculiaridade de cada um, com simuladores e auditoria de notas." },
  { id: "esplanada", materia: "reforma", nome: "Esplanada do Comitê", tema: "Comitê Gestor do IBS, LC 227/2026", url: "https://claude.ai/artifact/AxNfxRMGQH9gqFNh7wt79U", prefixo: "quadra", unidade: "quadras",
    texto: "Uma cidade com 23 personagens: composição, função, competências, quóruns e prazos de cada órgão, com Plenário de 54 cadeiras e a lei comentada." },
  { id: "porto", materia: "bahia", nome: "Porto 7.014", tema: "ICMS, Lei 7.014/1996", url: "https://claude.ai/artifact/28rLqyNksqmN3JPmAwSftJ", prefixo: "doca", ideia: true, unidade: "docas",
    texto: "Do fato gerador às multas, com casos de cálculo, a lei comentada e quadros de alíquotas, DIFAL, antecipação e ST." },
  { id: "solar", materia: "bahia", nome: "Solar 4.826", tema: "ITD, Lei 4.826/1989", url: "https://claude.ai/artifact/SfAe6bkgbnx22fKQfgcB9D", prefixo: "sala", ideia: true, unidade: "salas",
    texto: "Herança e doação num casarão à beira-mar, com casos de partilha e a LC 227/2026 já comentada." },
  { id: "estrada", materia: "bahia", nome: "Estrada 6.348", tema: "IPVA, Lei 6.348/1991", url: "https://claude.ai/artifact/8pAgjL4m3VYqrRsZJF4xPT", prefixo: "parada", ideia: true, unidade: "paradas",
    texto: "Alíquotas, isenções, locadoras, prazos e repartição, com decisões do STF e do STJ." }
];
