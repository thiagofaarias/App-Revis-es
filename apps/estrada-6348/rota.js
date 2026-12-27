/* Quanto paga?: casos montados na hora. Um drone leva o veículo de parada em parada e, em cada uma, você decide uma coisa. */
window.Rota = (() => {
  const r2 = v => Math.round(v * 100) / 100, R = v => reais(v, v % 1 ? 2 : 0), mil = (a, b, p = 500) => a + Math.floor(Math.random() * ((b - a) / p + 1)) * p, cap = t => t[0].toUpperCase() + t.slice(1);
  const BA = ["Feira de Santana", "Vitória da Conquista", "Ilhéus", "Itabuna", "Juazeiro", "Barreiras", "Camaçari", "Porto Seguro", "Jequié", "Alagoinhas", "Salvador", "Lauro de Freitas"];
  const UF = ["Sergipe", "Minas Gerais", "Goiás", "Pernambuco", "São Paulo", "Espírito Santo"], GENTE = ["Marta", "Rui", "Lia", "Otávio", "Nara", "Tito", "Sônia", "Davi", "Bianca", "Caio"];
  const MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"], fr = n => n === 12 ? "12/12 (ano inteiro)" : n + "/12";
  /* alternativas sem repetição; número vira reais */
  const op = (certa, ...erradas) => { if (typeof certa === "number") certa = r2(certa); const num = typeof certa === "number", f = num ? R : x => x, l = [f(certa)]; for (const e of erradas) { const t = typeof e === "number" ? R(r2(e)) : e; if (!l.includes(t) && l.length < 4) l.push(t); } let k = 1.2; while (num && l.length < 3) { const t = R(r2(certa * k)); if (!l.includes(t)) l.push(t); k += .3; } return l; };
  const ps = v => op(pct(v), ...sorteia([1, 1.5, 2.5, 3, 4].filter(x => x !== v)).slice(0, 3).map(pct)), doze = n => op(fr(n), fr(12 - n || 12), fr(n > 11 ? 11 : n + 1), fr(n < 2 ? 12 : n - 1));

  /* veículos usados: [descrição, modelo 3D, alíquota, por quê, base, preço mínimo, máximo, passo] */
  const USADOS = [
    ["um automóvel flex", "hatch", 2.5, "Automóvel que não é a diesel paga 2,5%.", "art. 6º, I, b", 30000, 90000, 2000], ["uma caminhonete a diesel, classificada como utilitário", "pickup", 3, "Utilitário a diesel: 3%.", "art. 6º, I, a", 90000, 260000, 10000],
    ["uma motocicleta de 160 cilindradas", "moto", 1, "Moto paga 1%, seja qual for o preço.", "art. 6º, II", 10000, 30000, 1000], ["um ônibus de turismo a diesel", "onibus", 1, "Ônibus paga 1%. O diesel só pesa em automóvel e utilitário.", "art. 6º, II", 200000, 500000, 20000],
    ["um micro-ônibus a diesel", "micro", 1, "Micro-ônibus paga 1%, com qualquer combustível.", "art. 6º, II", 120000, 300000, 10000], ["um caminhão a diesel para 12 toneladas de carga", "caminhao", 1, "Caminhão com 2.000 kg de carga ou mais: 1%.", "art. 6º, II", 180000, 480000, 20000],
    ["uma lancha de passeio com motor de 150 HP", "lancha", 1.5, "Embarcação: 1,5%.", "art. 6º, III", 80000, 400000, 10000], ["um helicóptero de uso particular", "helicoptero", 1.5, "Aeronave: 1,5%. O uso particular afasta a imunidade.", "art. 6º, III", 2000000, 8000000, 500000],
    ["um SUV híbrido", "suv", 2.5, "Híbrido não é 100% elétrico: paga 2,5%.", "art. 6º, I, b", 160000, 280000, 10000], ["um automóvel com kit de GNV", "carro", 2.5, "O gás entra em “outros tipos de combustíveis”: 2,5%.", "art. 6º, I, b", 30000, 80000, 2000], ["um triciclo", "triciclo", 1, "Triciclo está no grupo de 1%.", "art. 6º, II", 20000, 60000, 2000]];

  const T = {
    zero() {
      const die = Math.random() < .4, v = mil(80000, 180000, 10000), o = mil(2000, 8000, 1000), f = um([1000, 1500, 2000]), s = um([500, 1000]), m = 2 + Math.floor(Math.random() * 11), n = 13 - m, a = die ? 3 : 2.5, b = v + o + f + s, q = um(GENTE), dia = um([3, 9, 17, 28]);
      return { v: die ? "pickup" : "carro", t: "Cheirinho de carro novo", h: `${q} compra em ${um(BA)}, no dia ${dia} de **${MES[m - 1]}**, ${die ? "uma caminhonete **a diesel**" : "um automóvel **flex**"} zero quilômetro. A nota traz: veículo, ${R(v)}; opcionais instalados, ${R(o)}; frete, ${R(f)}; seguro, ${R(s)}.`, p: [
        ["fg", "Quando nasce o IPVA deste ano?", ["Na venda ao consumidor final", "Em 1º de janeiro passado", "No registro no DETRAN", "No próximo 1º de janeiro"], "Veículo novo: data da alienação ao consumidor final.", "art. 1º, § 2º"],
        ["base", "Qual é a base de cálculo do ano cheio?", op(b, v, v + o, v + o + f), `Entra tudo: ${R(v)} + ${R(o)} + ${R(f)} + ${R(s)}.`, "art. 7º, I"],
        ["meses", "Quantos doze avos são devidos?", doze(n), `13 − ${m} = ${n}. O mês da compra conta inteiro.`, "art. 7º, § 4º"],
        ["aliq", "Quanto é o IPVA deste ano?", op(b * a / 100 * n / 12, b * a / 100, b * (a === 3 ? 2.5 : 3) / 100 * n / 12, b * a / 100 * (n - 1 || 12) / 12), `${R(b)} × ${pct(a)} = ${R(r2(b * a / 100))} por ano. Vezes ${n}/12.`, die ? "arts. 6º, I, a, e 7º, § 4º" : "arts. 6º, I, b, e 7º, § 4º"],
        ["paga", "Até quando pagar?", ["Até 30 dias da emissão da nota", "Até 30 dias do registro", "No calendário do final da placa", "Até 31 de dezembro"], "No veículo novo, o prazo corre da nota fiscal.", "art. 11, § 3º"]] };
    },
    usado() {
      const [d, x, a, pq, bs, i, z, p] = um(USADOS), v = mil(i, z, p), n = um([3, 4, 6, 8, 11]), pg = r2(v * um([.86, .92, 1.08])), q = um(GENTE);
      return { v: x, t: "Virou o ano", h: `Em 1º de janeiro, ${q}, de ${um(BA)}, tem ${d}, com ${n} anos de fabricação. Na compra, pagou ${R(pg)}. Na tabela da SEFAZ deste ano, o valor é ${R(v)}. Não há imunidade nem isenção.`, p: [
        ["base", "Qual é a base de cálculo?", op(v, pg, (v + pg) / 2, v * .9), "Usado segue a tabela anual, com preços médios. O valor do negócio não conta.", "art. 7º, II"],
        ["aliq", "Qual é a alíquota?", ps(a), pq, bs],
        ["aliq", "Quanto é o IPVA do ano?", op(v * a / 100, ...[1, 1.5, 2.5, 3].filter(y => y !== a).map(y => v * y / 100)), `${R(v)} × ${pct(a)}.`, bs]] };
    },
    tomada() {
      const h = Math.random() < .3, v = h ? mil(180000, 280000, 20000) : um([180000, 240000, 280000, 300000, 320000, 360000, 420000, 500000]), iso = !h && v <= 300000;
      return { v: h ? "suv" : "eletrico", t: "Silêncio na garagem", h: `${um(GENTE)} tem, desde o ano passado, um automóvel **${h ? "híbrido, a gasolina e eletricidade" : "100% elétrico"}**. O valor na tabela é ${R(v)}.`, p: [
        ["isev", "Existe isenção?", iso ? ["Sim: 100% elétrico de até R$ 300 mil", "Não: elétrico sempre paga", "Sim, mas só da metade"] : h ? ["Não: híbrido não é 100% elétrico", "Sim, porque custa menos de R$ 300 mil", "Sim, porque polui menos"] : ["Não: passou de R$ 300 mil", "Sim: todo elétrico é isento", "Sim, até os primeiros R$ 300 mil"], iso ? (v === 300000 ? "“De até” R$ 300 mil: o valor exato está dentro." : "Cumpre as duas exigências: 100% elétrico e valor até o teto.") : h ? "A lei exige motor só elétrico. O híbrido também queima combustível." : "O limite é de até R$ 300 mil. Acima dele, não há isenção nem parcial.", "art. 4º, XIII"],
        ["aliq", "Quanto é o IPVA do ano?", iso ? ["Zero", R(r2(v * .025)), R(r2(v * .01))] : op(v * .025, "Zero", h ? v * .0125 : (v - 300000) * .025, v * .03), iso ? "Isento: não há o que pagar." : `${R(v)} × 2,5%, sobre o valor **inteiro**.`, iso ? "art. 4º, XIII" : h ? "art. 6º, I, b" : "art. 6º, I, c"]] };
    },
    idade() {
      const c = um([["um automóvel", "antigo", 1, 2.5], ["uma caminhonete", "pickup", 1, 2.5], ["um ônibus", "onibus", 0, 1], ["um micro-ônibus", "micro", 0, 1], ["uma lancha de 90 HP", "lancha", -1, 1.5]]), n = um([14, 15, 16, 18, 20, 23, 27]), agua = c[2] < 0, im = c[2] > 0 && n >= 20, is = !agua && n > 15, v = mil(20000, 60000, 5000);
      return { v: c[1], t: "Velhinho de estrada", h: `Em ${um(BA)}, ${um(GENTE)} tem ${c[0]} com exatos **${n} anos** de fabricação. Valor na tabela: ${R(v)}. O uso é particular${c[3] === 2.5 ? ", e o motor é a gasolina" : ""}.`, p: [
        ["cf", "A imunidade da EC 137/2025 alcança?", im ? ["Sim: tem 20 anos ou mais", "Não: exige mais de 20 anos", "Não: falta lei estadual"] : agua ? ["Não: só vale para terrestres", "Sim: todo veículo antigo", "Só se tiver sido registrada antes de 2025"] : !c[2] ? ["Não: ônibus e micro-ônibus ficaram de fora", n >= 20 ? "Sim: tem 20 anos ou mais" : "Sim: basta passar de 15 anos", "Só para empresa de turismo"] : ["Não: falta chegar aos 20 anos", "Sim: tem mais de 10 anos", "Sim, a partir de 15 anos"], "A lista é: terrestres de passageiros, caminhonetes e mistos com 20 anos ou mais. Ônibus, micro-ônibus, reboque e semirreboque não entram.", "CF, art. 155, § 6º, III, e"],
        ["isev", "E a isenção da lei baiana?", is ? ["Sim: terrestre com mais de 15 anos", "Não: só vale para automóvel", "Não: exige mais de 20 anos"] : agua ? ["Não: a isenção é só para terrestres", "Sim: tem mais de 15 anos", "Sim: pela potência do motor"] : [n === 15 ? "Não: 15 exatos não são mais de 15" : "Não: ainda não passou de 15 anos", n === 15 ? "Sim: já tem 15 anos" : "Sim: basta passar de 10 anos", "Sim, se for nacional"], "O inciso XI pede veículo **terrestre** com **mais de** 15 anos, nacional ou estrangeiro.", "art. 4º, XI"],
        ["aliq", "Então, quanto paga por ano?", is || im ? ["Zero", R(r2(v * c[3] / 100)), R(r2(v * c[3] / 200))] : op(v * c[3] / 100, "Zero", v * (c[3] === 1.5 ? 2.5 : 1.5) / 100, v * .03), is || im ? "Basta um dos benefícios para não pagar nada." : `Sem benefício: ${R(v)} × ${pct(c[3])}.`, c[3] === 1 ? "art. 6º, II" : c[3] === 1.5 ? "art. 6º, III" : "art. 6º, I, b"]] };
    },
    sumiu() {
      const m = 2 + Math.floor(Math.random() * 9), i = um([1200, 1800, 2400, 3000, 3600]), mot = um(["foi roubado", "foi furtado", "teve perda total em um acidente"]), q = um(GENTE);
      return { v: um(["hatch", "carro", "suv"]), t: "Cadê o carro?", h: `${q} pagou em cota única, no começo do ano, os ${R(i)} de IPVA do carro usado. No dia 30 de **${MES[m - 1]}**, o carro ${mot}. Até o fim do ano, nada mudou. Desconsidere o desconto da cota única.`, p: [
        ["meses", "Que parte do ano o imposto alcança?", doze(m), `Vale o tempo em que o veículo ficou com ${q}: ${m === 1 ? "um mês" : m + " meses"}.`, "art. 7º, § 5º"],
        ["meses", "Quanto sobra para devolver?", op(i * (12 - m) / 12, i * m / 12, i, i / 2), `${R(i)} − ${R(r2(i * m / 12))}, que é a parte dos ${m} meses.`, "art. 7º, § 5º"],
        ["recon", "Como e quando o dinheiro volta?", ["No ano seguinte, em moeda corrente, a pedido", "No mesmo mês, de ofício", "Como crédito para outro carro", "Só se o carro não for do seguro"], "O regulamento exige requerimento e marca o exercício seguinte à perda.", "RIPVA, art. 2º"]] };
    },
    praca() {
      const m = 3 + Math.floor(Math.random() * 9), n = 13 - m, i = um([1200, 1440, 1800, 2160, 2400]), q = um(GENTE);
      return { v: "taxi", t: "Bandeira recolhida", h: `${q} é taxista por conta própria (profissional autônomo) e tem isenção para o seu táxi. No dia 12 de **${MES[m - 1]}**, deixa a profissão e fica com o carro para uso da família. O IPVA anual desse carro seria ${R(i)}.`, p: [
        ["isep", "Por que havia isenção?", ["Táxi de motorista profissional autônomo", "Todo veículo de aluguel é isento", "Carro usado no trabalho é isento", "Transporte de passageiros é imune"], "O inciso IV olha as duas coisas: o uso como táxi e o dono autônomo.", "art. 4º, IV"],
        ["recon", "Quantos doze avos passam a ser devidos?", doze(n), `Duodécimo **ou fração**: ${MES[m - 1]} já entra. São ${n} ${n === 1 ? "mês" : "meses"} até dezembro.`, "art. 5º, § 1º"],
        ["recon", "Quanto dá?", op(i * n / 12, i, i * (n - 1 || 12) / 12, i * (12 - n || 12) / 12), `${R(i)} × ${n}/12.`, "art. 5º, § 1º"],
        ["paga", "Quando recolher?", ["No momento em que perde o direito", "Só no próximo 1º de janeiro", "Em 30 dias da nota fiscal", "No fim do ano"], "Perda do direito é um dos casos de recolhimento na hora.", "RIPVA, art. 1º, I, b"]] };
    },
    divisa() {
      const fer = Math.random() < .4, uf = um(UF), c = um(BA), v = mil(180000, 360000, 20000), n = um([8, 14, 20]);
      return fer ? { v: "suv", t: "Placa de fora", h: `Uma família de ${uf} passa **${um([12, 18, 25])} dias de férias** na Bahia com o carro registrado no estado de origem.`, p: [["onde", "Essa viagem faz nascer IPVA para a Bahia?", ["Não: o uso é eventual", "Sim: o carro circulou aqui", "Sim, por um doze avos", "Não, porque turista é isento"], "A lei baiana só alcança o uso ou a locação **não eventual**. A isenção de turista é a do estrangeiro.", "art. 2º, II"], ["cf", "Quem fica com o IPVA desse carro?", [`O estado de ${uf}`, "A Bahia", "A União", "Os dois estados, meio a meio"], "Competência do estado do domicílio, onde o carro também está registrado.", "CF, art. 155, III; STF, Tema 708"]] }
        : { v: "caminhao", t: "Placa de fora", h: `Uma empreiteira mantém em ${c}, há **${n} meses**, um caminhão a diesel de 15 toneladas, registrado em ${uf}. O valor na tabela é ${R(v)}. Resolva **pela lei baiana**.`, p: [["onde", "O IPVA é devido à Bahia?", ["Sim: uso não eventual aqui", `Não: o registro é em ${uf}`, "Só depois de trocar a placa", "Não: caminhão de obra é isento"], "Registrado fora, mas trabalhando aqui de forma não eventual: inciso II.", "art. 2º, II"], ["fg", "A partir de quando?", ["Do início do uso não eventual aqui", "De 1º de janeiro do ano seguinte", `Da data do registro em ${uf}`, "Da autuação pelo Fisco"], "Para veículo registrado em outra unidade da Federação, o fato gerador é o uso ou a locação não eventual.", "art. 1º, § 3º"], ["aliq", "Quanto é o imposto de um ano cheio?", op(v * .01, v * .03, v * .025, v * .015), `${R(v)} × 1%. Diesel só pesa em automóvel e utilitário.`, "art. 6º, II"]] };
    },
    heranca() {
      const a = um([600, 900, 1200, 1500]), n = um([2, 3]), q = um(GENTE.slice(0, 5)), z = um(GENTE.slice(5));
      return { v: um(["hatch", "carro", "antigo"]), t: "Pechincha com dívida", h: `Em maio, ${q} compra de ${z} um carro usado. O IPVA deste ano e ${n === 2 ? "o do ano passado" : "os dos dois anos passados"} estão em aberto: ${n} exercícios de ${R(a)} cada, sem contar multa.`, p: [
        ["quem", "Quem é o contribuinte do imposto deste ano?", [`${z}, que tinha o carro em 1º de janeiro`, `${q}, que tem o carro agora`, "Os dois, metade cada um", "Quem estiver no documento em dezembro"], "Contribuinte é o proprietário na data do fato gerador.", "arts. 1º, § 1º, e 8º"],
        ["quem", `Por quanto ${q} responde?`, op(a * n, a, a * (n - 1), 0 + a / 2), "O adquirente responde pelo exercício **e pelos anteriores** não pagos.", "art. 9º, I"],
        ["quem", `${q} pode exigir que cobrem ${z} primeiro?`, ["Não: não há benefício de ordem", "Sim: contribuinte vem antes", `Sim, se indicar bens de ${z}`], "Entre solidários, o Fisco escolhe.", "art. 9º, parágrafo único"],
        ["paga", "Dá para transferir sem quitar?", ["Não: falta a prova do pagamento", "Sim, a dívida fica com o vendedor", "Sim, pagando só o ano atual"], "Alteração no registro exige prova do pagamento, da imunidade ou da isenção.", "art. 12, parágrafo único"]] };
    },
    esqueceu() {
      const i = um([800, 1000, 1500, 2000, 2500, 3000, 4000]), an = Math.random() < .6, mu = i * .6, red = an ? mu * .3 : mu;
      return { v: um(["hatch", "pickup", "moto", "suv"]), t: "Boleto na gaveta", h: `O IPVA de um veículo de ${um(BA)} era ${R(i)} e não foi pago no prazo. O dono resolve quitar **${an ? "antes de a execução fiscal ser ajuizada, com o débito já inscrito em dívida ativa" : "depois de ajuizada a execução fiscal"}**. Não calcule os acréscimos do COTEB.`, p: [
        ["multa", "Qual é a multa cheia?", op(mu, i, i * .7, i * .2), `${R(i)} × 60%.`, "art. 15"],
        ["multa", "Cabe redução?", an ? ["Sim, de 70% da multa", "Não: já está em dívida ativa", "Sim, de 70% do total da dívida", "Sim, de 60% da multa"] : ["Não: a execução já foi ajuizada", "Sim, de 70% da multa", "Sim, de 35% da multa", "Sim, se pagar à vista"], an ? "O marco é o ajuizamento, não a inscrição em dívida ativa." : "A redução só alcança quem paga antes do ajuizamento.", "art. 16"],
        ["multa", "Imposto e multa somam quanto?", op(i + red, an ? i + mu : i + mu * .3, i + mu * .7, i * .3 + red), an ? `Multa de ${R(mu)} com 70% a menos: ${R(r2(red))}. Mais ${R(i)}.` : `${R(i)} + ${R(mu)}.`, "arts. 15 e 16"]] };
    },
    frota() {
      const pr = um([12, 18, 20, 26, 40]), cr = Math.random() < .75, us = Math.random() < .2, n = um([5, 8, 10, 15]), v = mil(80000, 120000, 10000), ok = pr >= 20 && cr && !us, a = ok ? 1 : 2.5, pq = us ? "Os carros são usados, e o benefício é para novos." : pr < 20 ? `Faltam veículos próprios: tem ${pr}, precisa de 20.` : !cr ? "Falta o credenciamento, que vem antes da compra." : "Tem 20 ou mais veículos próprios, é credenciada e comprou novo, com faturamento direto para a Bahia.";
      return { v: "cegonha", t: "Frota na vitrine", h: `Uma locadora de ${um(BA)} tem **${pr} veículos próprios** para locação e ${cr ? "**está credenciada**" : "**ainda não pediu credenciamento**"} na SEFAZ. ${us ? `Compra de um particular ${n} automóveis flex **usados**` : `Compra da montadora, com faturamento direto para a Bahia, ${n} automóveis flex **novos**`}, de ${R(v)} cada.`, p: [
        ["loca", "Os carros têm a alíquota de 1%?", ok ? ["Sim, todas as condições foram cumpridas", "Não: a frota precisa de 50 veículos", "Não: o 1% é só para caminhão"] : [us ? "Não: os carros são usados" : pr < 20 ? "Não: faltam veículos próprios" : "Não: falta credenciamento", "Sim: basta ser locadora", "Sim: a compra foi em lote"], pq, "art. 6º, § 2º"],
        ["aliq", "Qual é o IPVA de um ano cheio da compra toda?", op(n * v * a / 100, n * v * (a === 1 ? 2.5 : 1) / 100, n * v * .015, v * a / 100), `${n} × ${R(v)} = ${R(n * v)}. Vezes ${pct(a)}.`, ok ? "art. 6º, § 2º" : "art. 6º, I, b"],
        ["loca", "Por quanto tempo vale o credenciamento?", ["2 anos, renovável", "1 ano, sem renovação", "5 anos", "Enquanto houver frota"], "Dois anos, e renova se as condições continuarem.", "RIPVA, art. 4º, § 2º"]] };
    },
    caminhaozinho() {
      const k = um([1200, 1500, 1800, 2000, 2500, 3500]), die = Math.random() < .6, v = mil(60000, 140000, 10000), auto = k < 2000, a = auto ? (die ? 3 : 2.5) : 1;
      return { v: "vuc", t: "Frete na cidade", h: `${um(GENTE)} faz entregas em ${um(BA)} com um caminhão usado, ${die ? "**a diesel**" : "**a gasolina**"}, com capacidade de carga de **${k.toLocaleString("pt-BR")} kg**. Valor na tabela: ${R(v)}.`, p: [
        ["aliq", "Como ele é tratado?", auto ? ["Como automóvel: menos de 2.000 kg", "Como caminhão: 1%", "É isento por ser de trabalho"] : ["Como caminhão: 2.000 kg ou mais", "Como automóvel", "É isento por ser de trabalho"], auto ? "Capacidade inferior a 2.000 kg leva às alíquotas de automóvel e utilitário." : k === 2000 ? "A equiparação é para carga **inferior** a 2.000 kg. Com 2.000 exatos, segue caminhão." : "Com 2.000 kg ou mais, vale o 1% do inciso II.", "art. 6º, parágrafo único"],
        ["aliq", "Quanto é o IPVA do ano?", op(v * a / 100, ...[1, 2.5, 3, 1.5].filter(y => y !== a).map(y => v * y / 100)), `${R(v)} × ${pct(a)}.`, auto ? (die ? "art. 6º, I, a" : "art. 6º, I, b") : "art. 6º, II"]] };
    },
    cais() {
      const c = um([["um **jato** usado só nas viagens do próprio dono", "jato", 0, "Uso próprio não é serviço aéreo prestado a terceiros.", 8e6, 2e7, 1e6, "art. 3º, IV"], ["um avião **de táxi-aéreo**, de operador certificado para atender terceiros", "aviao", 1, "Operador certificado que presta serviço aéreo a terceiros é imune.", 3e6, 9e6, 5e5, "art. 3º, IV"], ["um **iate** de passeio", "iate", 0, "Passeio não é transporte com outorga nem pesca.", 1e6, 4e6, 2e5, "art. 3º, V"], ["um barco de **pesca artesanal**, usado por ele na pesca", "barquinho", 1, "Pesca industrial, artesanal, científica ou de subsistência: imune.", 4e4, 9e4, 1e4, "art. 3º, V"], ["um avião **agrícola**, que pulveriza lavouras", "aviao", 1, "Aeronave agrícola é imune.", 1e6, 3e6, 2e5, "art. 3º, IV"]]), v = mil(c[4], c[5], c[6]), lic = um(["Salvador", "Camaçari"]), dom = um(["Ilhéus", "Porto Seguro", "Barreiras"]), ar = c[1] === "jato" || c[1] === "aviao";
      const p = [["imune", "Existe imunidade?", c[2] ? ["Sim", "Não: só há isenção", "Não: paga 1,5%"] : ["Não", "Sim: água e ar são imunes", "Sim: a cobrança é inconstitucional"], c[3], c[7]], ["aliq", "Quanto é o IPVA do ano?", c[2] ? ["Zero", R(v * .015), R(v * .025)] : op(v * .015, "Zero", v * .01, v * .025), c[2] ? "Imune: o imposto nem nasce." : `${R(v)} × 1,5%.`, c[2] ? c[7] : "art. 6º, III"]];
      if (!c[2]) p.push(["reparte", "Pela Constituição, qual Município fica com a metade?", [`${dom}, domicílio do dono`, `${lic}, onde está ${ar ? "matriculado" : "inscrito"}`, "Nenhum: fica tudo com o Estado"], "Para aquáticos e aéreos, a EC 132 adotou o domicílio do proprietário.", "CF, art. 158, III"]);
      return { v: c[1], t: ar ? "Pista livre" : "Beira do cais", h: `Um empresário domiciliado em **${dom}** é dono de ${c[0]}. O veículo está ${ar ? "matriculado" : "inscrito"} com endereço em ${lic} e vale ${R(v)} na tabela.`, p };
    },
    alfandega() {
      const nv = Math.random() < .6, d = mil(200000, 400000, 20000), t = r2(d * um([.4, .5, .6])), m = 3 + Math.floor(Math.random() * 9), n = nv ? 13 - m : 12, b = d + t;
      return { v: "esportivo", t: "Veio de navio", h: `Um colecionador de ${um(BA)} importa **por conta própria** um automóvel a gasolina **${nv ? "novo" : "usado"}**. O desembaraço ocorre em ${MES[m - 1]}. Documento do desembaraço: ${R(d)}. Tributos e demais gravames da importação: ${R(t)}.`, p: [
        ["fg", "Quando ocorre o fato gerador?", ["No desembaraço aduaneiro", "No embarque no exterior", "No registro no DETRAN", nv ? "Em 1º de janeiro seguinte" : "Em 1º de janeiro, por ser usado"], "Importação direta por consumidor final, veículo novo ou usado.", "art. 1º, § 4º"],
        ["base", "Qual é a base do primeiro lançamento?", op(b, d, t, d + t / 2), `${R(d)} + ${R(t)}. Tributos e gravames entram.`, "art. 7º, § 1º"],
        ["aliq", "Qual é a alíquota?", ps(2.5), "A alíquota de 4% dos importados foi revogada em 1994. Gasolina: 2,5%.", "art. 6º, I, b"],
        ...(nv ? [["meses", "Quantos doze avos neste ano?", doze(n), `Veículo novo paga os meses que restam: 13 − ${m} = ${n}.`, "art. 7º, § 4º"]] : [])] };
    },
    banco() {
      const l = Math.random() < .6, pg = Math.random() < .5;
      return l ? { v: "carro", t: "Carro de leasing", h: `Um carro foi arrendado por um banco a ${um(GENTE)} e está registrado em nome do **arrendador**. O contrato foi extinto por **${pg ? "pagamento" : "inadimplemento"}**, e há IPVA em aberto.`, p: [["quem", "Enquanto o contrato vivia, quem respondia?", ["Arrendador e arrendatário, solidariamente", "Só o arrendatário", "Só o arrendador"], "Contrato em vigor: os dois lados respondem.", "art. 9º, IV"], ["quem", "E agora, de quem se cobra?", pg ? ["Do arrendatário", "Do arrendador", "Dos dois, meio a meio"] : ["Do arrendador", "Do arrendatário", "Dos dois, meio a meio"], pg ? "Pagou, o carro é dele. A dívida também." : "Não pagou, o carro volta ao banco. A dívida vai junto.", pg ? "art. 9º, IV, b" : "art. 9º, IV, a"]] }
        : { v: "suv", t: "Carro financiado", h: `${um(GENTE)} financiou um carro por **alienação fiduciária**. O IPVA não foi pago, e o banco ainda não consolidou a propriedade.`, p: [["quem", "Pelo **texto da lei baiana**, o banco responde?", ["Sim, solidariamente, até o fim do contrato", "Não, nunca", "Só se o cliente falir"], "O inciso V lista o credor fiduciário e o devedor fiduciante.", "art. 9º, V"], ["quem", "E segundo a tese do **STF** no Tema 1153?", ["Não, sem a consolidação da propriedade plena", "Sim, em qualquer caso", "Sim, pela metade"], "Para o STF, o credor só pode ser sujeito passivo se consolidar a propriedade plena.", "STF, Tema 1153"]] };
    },
    entidade() {
      const c = um([["Uma **igreja** usa uma van para levar crianças à sua creche assistencial.", "micro", 1, "A imunidade inclui as organizações assistenciais e beneficentes da entidade religiosa.", "art. 3º, III"], ["Uma **autarquia estadual** usa um carro na fiscalização.", "carro", 1, "Autarquias e fundações públicas estão no inciso I.", "art. 3º, I"], ["Um **sindicato de empresários** usa um carro nas suas atividades.", "suv", 0, "A lei protege as entidades sindicais **dos trabalhadores**.", "art. 3º, II"], ["Uma **escola sem fins lucrativos**, com as contas em ordem, comprou uma lancha para o lazer do diretor.", "lancha", 0, "Só se protege o veículo ligado às finalidades da instituição.", "art. 3º, parágrafo único"], ["Uma **escola** distribui parte do resultado aos sócios e usa uma van no transporte de alunos.", "micro", 0, "Quem distribui patrimônio ou renda quebra o primeiro cadeado.", "art. 3º, II, a"]]);
      return { v: c[1], t: "Imune ou não?", h: c[0], p: [["imune", "O veículo está na imunidade?", c[2] ? ["Sim", "Não: só há isenção", "Só depois do ato declaratório"] : ["Não", "Sim: pela natureza da entidade", "Sim, pela metade"], c[3], c[4]], ["recon", "E a partir de quando a imunidade produz efeito, quando existe?", ["De imediato", "Depois do regulamento", "No exercício seguinte", "Com a publicação do ato"], "Imunidade tem eficácia imediata. O reconhecimento conforme o regulamento é o das isenções.", "art. 5º"]] };
    },
    partilha() {
      const i = mil(300000, 900000, 50000), a = mil(20000, 100000, 10000), c = um(BA);
      return { v: "carro", t: "Racha com a Prefeitura", h: `Em um mês, os automóveis licenciados em **${c}** geraram ${R(i)} de IPVA e ${R(a)} de acréscimos por atraso.`, p: [
        ["reparte", `Quanto cabe ao Município de ${c}?`, op((i + a) / 2, i / 2, (i + a) / 4, i / 2 + a), `(${R(i)} + ${R(a)}) ÷ 2. Os acréscimos entram na divisão.`, "art. 19"],
        ["reparte", "A Prefeitura é obrigada a gastar em asfalto?", ["Não: imposto não tem destino amarrado", "Sim: é para isso que existe o IPVA", "Sim, pelo menos a metade"], "IPVA é imposto. A Constituição veda, como regra, vincular receita de impostos.", "CF, art. 167, IV"]] };
    },
    motoboy() {
      const t = Math.random() < .5, v = mil(12000, 22000, 1000), cc = um([125, 150, 160]);
      return { v: "moto", t: "Entrega rápida", h: `Uma motofretista autônoma tem moto de ${cc} cilindradas registrada na categoria **aluguel** e cumpre as leis federal e municipal. A taxa de licenciamento do ano passado foi paga **${t ? "no ano passado, dentro do prazo" : "só agora, neste ano"}**. Valor na tabela: ${R(v)}.`, p: [
        ["isep", "Tem direito à isenção?", t ? ["Sim: cumpre todas as condições", "Não: a isenção é só do mototáxi", "Não: falta ter menos de 50 cilindradas"] : ["Não: a taxa devia ter sido paga naquele ano", "Sim: a taxa já está paga", "Sim: a taxa não tem relação com o imposto"], t ? "Autônoma, categoria aluguel, leis cumpridas e taxa em dia." : "A alínea “b” exige a taxa do ano anterior paga naquele mesmo ano.", "art. 4º, XII, b"],
        ["aliq", "Quanto é o IPVA do ano?", t ? ["Zero", R(v * .01), R(v * .025)] : op(v * .01, "Zero", v * .025, v * .015), t ? "Isenta." : `${R(v)} × 1%.`, t ? "art. 4º, XII" : "art. 6º, II"]] };
    }
  };
  const nomes = Object.keys(T); let recentes = [];
  const gera = n => { const k = n || um(nomes.filter(x => !recentes.includes(x))); recentes = [...recentes, k].slice(-8); return { k, ...T[k]() }; };

  let ativa = null;
  function abre(n) {
    const c = ativa = gera(n); let i = 0, certas = 0; Palco.rotulos([]); if (Palco.ok) { Vida.semCapi(); Vida.carga(Estrada.por[c.p[0][0]], c.v, !Vida.temCarga); Vida.temCarga = true; } Palco.mira("carga", c.p[0][0]); Som.toca("voa");
    const topo = () => `<button class="redondo" id="sai" data-t="escape" aria-label="Sair do caso">${ic("x")}</button><div class="onde"><b>${esc(c.t)}</b><div class="passos" aria-hidden="true">${c.p.map((p, j) => `<i class="${j < i ? "ok" : j === i ? "eu" : ""}"></i>`).join("")}</div></div><span class="cont">${Math.min(i + 1, c.p.length)}/${c.p.length}</span>`;
    const sai = () => { ativa = null; if (Palco.ok) { Vida.semCarga(); Vida.temCarga = false; } vai("treinar"); };
    Painel.mostra({ classe: "rota", topo: topo(), corpo: `<p class="meta">Caso ${(Estado.s.rec.rota || 0) + 1}</p><h2>${esc(c.t)}</h2><div class="texto">${paras(c.h)}</div>`, pe: `<button class="bt" id="px" data-t="enter">Levar à primeira parada</button>` }, () => { $("#sai").onclick = sai; $("#px").onclick = passo; });
    function passo() {
      const p = c.p[i]; if (!p) return fim(); const d = DP[p[0]], ops = sorteia(p[2]); if (Palco.ok) Vida.carga(Estrada.por[d.id], c.v); Palco.mira("carga", d.id); if (i) Som.toca("voa");
      Painel.mostra({ classe: "teste rota", tons: d.tons, topo: topo(), corpo: `<p class="meta">Parada ${esc(d.nome)}</p><details class="caso"><summary>Rever o caso</summary>${paras(c.h)}</details><h2 class="perg">${rico(p[1])}</h2><div class="ops">${ops.map((o, j) => `<button class="op" data-t="${j + 1} ${"abcd"[j]}"><i>${"ABCD"[j]}</i><span>${esc(o)}</span></button>`).join("")}</div>` }, q => {
        $("#sai").onclick = sai; $("details", q).ontoggle = Palco.refaz; $$(".op", q).forEach((b, j) => { b.onclick = () => { const ok = ops[j] === p[2][0]; $$(".op", q).forEach((x, z) => { x.disabled = true; x.classList.add(ops[z] === p[2][0] ? "certa" : z === j ? "errada" : "apaga"); }); if (ok) certas++; Estado.pontua(d.id, ok); Estado.grava(); Som.toca(ok ? "certo" : "errado"); if (ok) Palco.festa(d.id, -1, 26); i++;
          const r = document.createElement("div"); r.className = "ret " + (ok ? "bom" : "ruim"); r.innerHTML = `<p><b>${ok ? "Certo." : "Não é isso."}</b> ${rico(p[3])}</p>${baseHTML(p[4])}`; $(".pcorpo", q).append(r); const pe = document.createElement("footer"); pe.className = "ppe"; const seg = c.p[i]; pe.innerHTML = `<button class="bt" id="px" data-t="enter">${!seg ? "Liberar o veículo" : seg[0] === d.id ? "Próxima pergunta" : `Seguir para ${esc(DP[seg[0]].nome)}`}</button>`; q.append(pe); $("#px").onclick = passo; setTimeout(() => { $("#px") && $("#px").focus({ preventScroll: true }); r.scrollIntoView({ block: "nearest", behavior: CALMO.matches ? "auto" : "smooth" }); }, 40); Palco.refaz(); }; });
      });
    }
    function fim() {
      Estado.s.rec.rota = (Estado.s.rec.rota || 0) + 1; Estado.grava(); const tudo = certas === c.p.length; Som.toca(tudo ? "vitoria" : "certo"); Palco.festa(c.p[c.p.length - 1][0], -1, tudo ? 120 : 40);
      Painel.mostra({ classe: "rota", topo: topo(), corpo: `<h2>${tudo ? "Veículo liberado" : `${certas} de ${c.p.length} respostas certas`}</h2><ol class="recibo">${c.p.map(p => `<li style="${DP[p[0]].tons}"><span>${esc(liso(p[1]))}</span><b>${esc(p[2][0])}</b></li>`).join("")}</ol>`, pe: `<button class="bt" id="px" data-t="enter">Próximo caso</button><button class="bt cl" id="fx">Parar por aqui</button>` }, () => { $("#sai").onclick = $("#fx").onclick = sai; $("#px").onclick = () => abre(); });
    }
  }
  return { abre, gera, nomes, larga() { if (ativa && Palco.ok) { Vida.semCarga(); Vida.temCarga = false; } ativa = null; } };
})();
