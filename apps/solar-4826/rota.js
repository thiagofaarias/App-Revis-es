/* Partilha: casos de família montados na hora. Um drone leva o baú de sala em sala e, em cada parada, você decide uma coisa. */
window.Rota = (() => {
  const r2 = v => Math.round(v * 100) / 100, R = v => reais(r2(v), r2(v) % 1 ? 2 : 0), mil = (a, b, p = 5000) => a + Math.floor(Math.random() * ((b - a) / p + 1)) * p;
  const BA = ["Feira de Santana", "Vitória da Conquista", "Ilhéus", "Itabuna", "Juazeiro", "Barreiras", "Porto Seguro", "Jequié", "Alagoinhas", "Lençóis"], FORA = ["São Paulo", "Pernambuco", "Sergipe", "Minas Gerais", "Alagoas", "Goiás"], MUNDO = ["Lisboa", "Madri", "Miami", "Paris", "Buenos Aires"];
  /* tabelas do art. 9º: herança por quinhão e doação, sobre o valor inteiro; e a conta da LC 227, faixa por faixa */
  const aH = q => q <= 1e5 ? 0 : q <= 2e5 ? 4 : q <= 3e5 ? 6 : 8, aD = v => v <= 2e5 ? 3 : v <= 3e5 ? 3.5 : 4, H = q => r2(q * aH(q) / 100), D = v => r2(v * aD(v) / 100);
  const FX = [[1e5, 0], [2e5, .04], [3e5, .06], [1e12, .08]], faixas = q => { let s = 0, a = 0; for (const [t, k] of FX) { s += Math.max(0, Math.min(q, t) - a) * k; a = t; } return r2(s); };
  const QH = [120, 150, 180, 220, 240, 260, 280, 320, 350, 400, 450].map(x => x * 1e3), VD = [80, 120, 150, 180, 220, 250, 280, 320, 360, 400].map(x => x * 1e3);
  /* alternativas numéricas sem repetição */
  const op = (certa, ...erradas) => { if (typeof certa === "number") certa = r2(certa); const f = typeof certa === "number" ? R : x => x, l = [f(certa)]; for (const e of erradas) { const t = typeof e === "number" ? f(r2(e)) : e; if (!l.includes(t) && l.length < 4) l.push(t); } let k = 1.25; while (typeof certa === "number" && l.length < 3) { const t = R(r2((certa || 4000) * k)); if (!l.includes(t)) l.push(t); k += .25; } return l; };
  const pH = v => op(v ? pct(v) : "Nenhuma: é isento", ...[4, 6, 8, 3.5].filter(x => x !== v).map(pct)), pD = v => op(pct(v), ...[3, 3.5, 4, 8].filter(x => x !== v).map(pct));
  const porqueH = q => q <= 1e5 ? "Quinhão de até R$ 100 mil é isento (art. 4º, V)." : `Quinhão de ${R(q)} cai na faixa de ${pct(aH(q))}. Escada da herança: 4, 6 e 8.`, porqueD = v => `${R(v)} cai na faixa de ${pct(aD(v))}. Escada da doação: 3, 3,5 e 4.`, basH = q => q <= 1e5 ? "Lei 4.826/89, art. 4º, V" : `Lei 4.826/89, art. 9º, II, “${q <= 2e5 ? "a" : q <= 3e5 ? "b" : "c"}”`, basD = v => `Lei 4.826/89, art. 9º, I, “${v <= 2e5 ? "a" : v <= 3e5 ? "b" : "c"}”`;

  const T = {
    heranca() {
      const n = um([2, 3]), q = um([90, 120, 150, 180, 220, 240, 280, 320, 360]) * 1e3, h = q * n, div = um([0, 20, 40, 60, 80]) * 1e3, liq = h * 2, tot = liq + div, dias = um([38, 52, 75, 90]), imp = H(q) * n;
      return { t: "Inventário com viúva e filhos", h: `Em 2026 morreu Raimundo, morador de ${um(BA)}. Era casado com Zilda em comunhão parcial, e tudo o que havia foi comprado durante o casamento: ${R(tot)} em bens. ${div ? `Ele deixou ${R(div)} de dívidas dos dois, comprovadas.` : "Não havia dívida."} São **${n} filhos**, todos com parte igual. Não há testamento.`, p: [
        ["base", "Zilda fica com metade do patrimônio. Essa metade paga ITD?", ["Não. É meação, já era dela", "Sim, porque veio da morte", "Sim, mas com alíquota menor"], "Meação não é herança: a metade já pertencia a ela. Só o que era do falecido se transmite.", "Lei 4.826/89, art. 1º"],
        ["base", "Qual é o valor da herança que vai para os filhos?", op(h, tot, liq, div ? tot / 2 : h / n), `${div ? `${R(tot)} − ${R(div)} de dívidas = ${R(liq)}. ` : ""}Tirada a metade de Zilda, sobram ${R(h)}.`, "RITD, art. 16"],
        ["aliq", `Cada filho recebe ${R(q)}. Que alíquota se aplica?`, pH(aH(q)), `${porqueH(q)} Quem manda é o quinhão, não o espólio inteiro.`, basH(q)],
        ["mul", `O inventário foi pedido no **${dias}º dia** depois da morte${imp ? `, e o imposto total é de ${R(imp)}` : ""}. Há multa por atraso na abertura?`, dias <= 60 ? ["Não, o prazo é de 60 dias", "Sim, porque o prazo é de 30 dias", "Sim, 5% sobre a herança"] : imp ? op(`Sim, ${R(imp * .05)}`, `Sim, ${R(h * .05)}`, "Não, o prazo é de 180 dias") : ["Não há sobre o que calcular: o imposto é zero", `Sim, ${R(h * .05)}`, "Sim, 5% do espólio"], dias <= 60 ? `Pediu dentro dos 60 dias.` : `Passou dos 60 dias. A multa é de 5% **do imposto**, e não da herança${imp ? `: ${R(imp)} × 5%` : ""}.`, "Lei 4.826/89, art. 13, I"]] };
    },
    quinhoes() {
      const a = um([60, 80, 100]) * 1e3, b = um([140, 180, 200]) * 1e3, c = um([320, 400, 500]) * 1e3, l = sorteia([["Ana", a], ["Beto", b], ["Cida", c]]);
      return { t: "Testamento desigual", h: `Uma professora de ${um(BA)} morreu em 2026, solteira e sem herdeiros necessários. O testamento divide tudo: ${l.map(([n, v]) => `${n} fica com ${R(v)}`).join(", ")}.`, p: [
        ["fg", "Quantos fatos geradores há?", ["Três, um para cada pessoa que recebe", "Um só, porque a morte é uma", "Dois, um por móveis e outro por imóveis"], "Tantos fatos geradores quantos forem os herdeiros.", "Lei 4.826/89, art. 2º, § 2º"],
        ["isen", `Ana recebeu ${R(a)}. Quanto ela paga?`, op("Nada, é isenta", R(a * .04), R(a * .035)), "Quinhão de até R$ 100 mil é isento. O tamanho do espólio não importa mais desde a Lei 14.802/2024.", "Lei 4.826/89, art. 4º, V"],
        ["aliq", `E Beto, com ${R(b)}?`, op(H(b), b * .06, b * .08, b * .035), porqueH(b), basH(b)],
        ["aliq", `E Cida, com ${R(c)}?`, op(H(c), c * .06, faixas(c), c * .04), `${porqueH(c)} Pela conta da SEFAZ-BA, a alíquota pega o valor todo.`, basH(c)]] };
    },
    casa() {
      const v = um([130, 150, 160, 170, 180, 210]) * 1e3, quem = um([["o único filho", 1], ["a única filha", 1], ["o único sobrinho", 0], ["a única irmã", 0]]), ok = v <= 170000 && quem[1];
      return { t: "A única casa", h: `Um pedreiro de ${um(BA)} morreu em 2026. O único bem é a casa onde morava, avaliada em ${R(v)}. Quem herda é **${quem[0]}**, que comprova não ter outro imóvel.`, p: [
        ["isen", "Essa casa entra na isenção da casa única?", ok ? ["Sim: único bem, até 170 mil, para filho sem imóvel", "Não, porque passa de 100 mil", "Não, porque a isenção acabou em 2024"] : quem[1] ? ["Não, porque passa de R$ 170 mil", "Sim, porque é o único bem", "Sim, porque é filho"] : ["Não, porque só vale para cônjuge ou filhos", "Sim, porque é o único bem", "Sim, porque quem herda não tem imóvel"], "Quatro travas: residência, único bem do espólio, até R$ 170 mil, só cônjuge ou filhos sem outro imóvel.", "Lei 4.826/89, art. 4º, II"],
        ["aliq", "Então, quanto é o ITD?", ok ? op("Zero", R(H(v)), R(v * .035)) : op(H(v), v * (aH(v) === 4 ? .06 : .04), v * .035, v * .08), ok ? "Isenta pela casa única. Sem ela, um quinhão desse tamanho pagaria 4%." : porqueH(v), ok ? "Lei 4.826/89, art. 4º, II" : basH(v)],
        ["isen", "Um ano depois, o Fisco descobre que quem herdou já tinha outro imóvel. O que acontece numa isenção dessas?", ["Cobra o imposto com os acréscimos", "Nada, isenção dada não volta", "Só anota para a próxima herança"], "Verificado a qualquer tempo que faltava condição, a pessoa é notificada a recolher.", "RITD, art. 4º, § 1º"]] };
    },
    serie() {
      const [a, b] = um([[120, 60], [150, 90], [180, 80], [100, 80], [150, 200], [200, 150], [120, 160], [90, 90]]).map(x => x * 1e3), s = a + b, i1 = D(a), tot = D(s);
      return { t: "Duas doações no mesmo ano", h: `Em março de 2026, Dalva doou ${R(a)} ao filho Tiago. Em setembro do mesmo ano, doou mais ${R(b)} a ele. Os dois moram em Salvador.`, p: [
        ["aliq", "Quanto foi o ITD da primeira doação?", op(i1, a * .035, a * .04, a * .02), `${porqueD(a)} ${R(a)} × ${pct(aD(a))}.`, basD(a)],
        ["suc", "Na segunda, sobre que valor se acha a alíquota?", op(s, b, a, s / 2), "Mesmo doador, mesmo donatário, mesmo exercício: soma tudo na mesma panela.", "Lei 4.826/89, art. 9º, parágrafo único"],
        ["suc", "Quanto Dalva e Tiago recolhem agora?", op(tot - i1, D(b), tot, b * .04), `${R(s)} × ${pct(aD(s))} = ${R(tot)}. Menos ${R(i1)} já pagos.`, "Lei 4.826/89, art. 9º, parágrafo único"],
        ["suc", "E se a segunda fosse em janeiro de 2027?", op(D(b), tot - i1, tot, 0), "Virou o exercício, a panela esvazia. A nova doação é calculada sozinha.", "Lei 4.826/89, art. 9º, parágrafo único"]] };
    },
    casal() {
      const v = um([360, 400, 320, 380]) * 1e3, m = v / 2;
      return { t: "Presente de pai e mãe", h: `Ivo e Nair são casados, e um terreno em ${um(BA)} é metade de cada um. Em 2026 os dois doam o terreno à filha única. Valor: ${R(v)}. Não houve outra doação no ano.`, p: [
        ["loc", "Os três se mudaram para Sergipe. Quem cobra o ITD do terreno?", ["A Bahia, onde fica o terreno", "Sergipe, onde moram", "Metade para cada Estado"], "Imóvel paga onde está, more o dono onde morar.", "Lei 4.826/89, art. 8º, I"],
        ["suc", "Para achar a alíquota, junta a metade do pai com a da mãe?", ["Não, são doadores diferentes", "Sim, porque o terreno é um só", "Sim, porque a filha é a mesma"], "A soma pede o mesmo doador **e** o mesmo donatário. Aqui há dois doadores.", "Lei 4.826/89, art. 9º, parágrafo único"],
        ["aliq", "Quanto a filha paga ao todo?", op(D(m) * 2, D(v), D(m), v * .035), `Cada metade vale ${R(m)}, a ${pct(aD(m))}. Duas vezes ${R(D(m))}.`, basD(m)],
        ["pess", "Quem é o contribuinte?", ["A filha, que recebe", "Os pais, que doam", "O tabelião"], "Na doação, contribuinte é o donatário. Quem doa responde junto se o imposto não for pago.", "Lei 4.826/89, arts. 5º, II, e 6º"]] };
    },
    mapa() {
      const uf = um(FORA), uf2 = um(FORA.filter(x => x !== uf)), doa = Math.random() < .5;
      return doa ? { t: "Doação entre Estados", h: `Mário mora em **${uf}** e resolveu adiantar presentes à sobrinha, que mora em Salvador: um apartamento em **${um(BA)}**, um carro que está com ela na Bahia e dinheiro numa conta em ${uf2}.`, p: [
        ["loc", "Quem cobra o ITCMD do apartamento?", ["Bahia, onde fica o imóvel", `${uf}, onde mora o doador`, "O Estado onde se assina a escritura"], "Imóvel paga no Estado da situação do bem.", "Lei 4.826/89, art. 8º, I"],
        ["loc", "E do carro, que já está na Bahia?", [`${uf}, onde mora o doador`, "Bahia, onde está o carro", "Bahia, onde mora quem recebe"], "Bem móvel segue o domicílio do doador. O lugar do carro não importa.", "Lei 4.826/89, art. 8º, II"],
        ["loc", `E do dinheiro na conta em ${uf2}?`, [`${uf}, onde mora o doador`, `${uf2}, onde fica o banco`, "Bahia, onde mora quem recebe"], "Dinheiro e créditos também seguem o doador. O banco não muda nada.", "Lei 4.826/89, art. 8º, II; LC 227/26, art. 159, II, “a”"]] }
        : { t: "Herança espalhada", h: `Lia morava em **Salvador** e morreu em 2026. Deixou um sítio em **${uf}**, um carro guardado em **${uf2}** e aplicações num banco com sede em São Paulo. Os filhos moram em ${uf2} e abriram o inventário lá.`, p: [
        ["loc", "Para onde vai o ITCMD do sítio?", [`${uf}, onde fica o sítio`, "Bahia, onde ela morava", `${uf2}, onde corre o inventário`], "Imóvel paga onde está.", "Lei 4.826/89, art. 8º, I; LC 227/26, art. 158, I"],
        ["loc", "E das aplicações?", ["Bahia, onde ela morava", "São Paulo, onde fica o banco", `${uf2}, onde corre o inventário`], "Móveis, títulos e créditos seguem o domicílio do falecido.", "Lei 4.826/89, art. 8º, II"],
        ["loc", "E do carro guardado em outro Estado?", ["Bahia, onde ela morava", `${uf2}, onde está o carro`, "Divide entre os dois"], `Carro é bem móvel. O inventário em ${uf2} também não desvia o imposto: desde a EC 132/2023, vale o domicílio do falecido.`, "Lei 4.826/89, art. 8º, II; CF, art. 155, § 1º, II"]] };
    },
    fora() {
      const c = um(MUNDO), v = um(VD), nasce = um(["filha", "neta", "afilhada"]);
      return { t: "Presente que vem do exterior", h: `Otávio mora em **${c}** e, em 2026, doou ${R(v)} em dinheiro à ${nasce} Rosa, que mora em **Salvador**.`, p: [
        ["ext", "Quem cobra?", ["Bahia, onde mora Rosa", "Ninguém, porque o doador está fora", "O Distrito Federal"], "Doador no exterior: o imposto vai para o domicílio de quem recebe.", "Lei 4.826/89, art. 8º, parágrafo único, II, “a”; LC 227/26, art. 159, II, “b”"],
        ["ext", "E se fosse em 2022, só com a lei baiana daquela época?", ["Não podia cobrar: faltava lei complementar", "Podia cobrar normalmente", "Só podia cobrar metade"], "O STF decidiu que o Estado não podia tributar doação e herança do exterior sem lei complementar.", "Tema 825 do STF; CF, art. 155, § 1º, III"],
        ["aliq", `Quanto é o ITD de 2026?`, op(D(v), v * (aD(v) === 3 ? .035 : .03), v * (aD(v) === 4 ? .035 : .04), v * .08), `${porqueD(v)} ${R(v)} × ${pct(aD(v))}.`, basD(v)]] };
    },
    usufruto() {
      const v = um([160, 240, 300, 360, 440, 500, 640]) * 1e3, b = v / 2;
      return { t: "Usufruto de presente", h: `Celeste é dona de um casarão em ${um(BA)}, que vale ${R(v)}. Em 2026 ela dá à irmã, de graça, o **usufruto vitalício**, e continua como nua-proprietária.`, p: [
        ["hip", "Dar o usufruto de graça paga ITD?", ["Sim, instituir usufruto é hipótese de incidência", "Não, porque a propriedade não mudou", "Só quando o usufruto acabar"], "O regulamento lista a instituição de usufruto entre as hipóteses do imposto.", "RITD, art. 2º, III"],
        ["espec", "Qual é a base de cálculo?", op(b, v, v / 3, v / 20), `Usufruto vitalício entra pela metade: ${R(v)} ÷ 2.`, "RITD, art. 12, V"],
        ["aliq", "Quanto é o imposto?", op(D(b), D(v), b * .04, b * .08), `É doação. ${porqueD(b)}`, basD(b)],
        ["lc", "Anos depois a irmã morre, e a propriedade volta a ser plena com Celeste, que instituiu o usufruto. E agora?", ["O regulamento cobra; a LC 227 diz que não incide", "As duas normas cobram", "Nenhuma das duas fala disso"], "O RITD cobra a extinção pela metade. A LC 227 tira a consolidação em favor de quem instituiu. Leia o comando: “segundo o regulamento” ou “segundo a LC 227”.", "RITD, art. 2º, III; LC 227/26, art. 150, II"]] };
    },
    temporario() {
      const v = um([200, 300, 400, 500, 600]) * 1e3, n = um([3, 5, 6, 8, 12, 15]), k = Math.min(10, n), b = r2(v * k / 20);
      return { t: "Usufruto com prazo", h: `Um tio dá de graça ao sobrinho o usufruto de um imóvel em ${um(BA)} por **${n} anos**. O imóvel vale ${R(v)}.`, p: [
        ["espec", "Qual é a base de cálculo?", op(b, v / 2, n > 10 ? v * n / 20 : v * n / 10, v), n > 10 ? `Seria ${n}/20, mas a conta trava em 10/20: metade do valor.` : `1/20 por ano: ${n}/20 de ${R(v)}.`, "RITD, art. 12, § 2º"],
        ["aliq", "Que alíquota se aplica?", pD(aD(b)), porqueD(b), basD(b)],
        ["aliq", "Quanto é o imposto?", op(D(b), D(v), b * .04, b * .035), `${R(b)} × ${pct(aD(b))}.`, basD(b)]] };
    },
    renuncia() {
      const q = um(QH), dir = Math.random() < .6;
      return { t: "Abriu mão da herança", h: `Com a morte do pai, em 2026, cada um dos três irmãos teria um quinhão de ${R(q)}. Paulo ainda não aceitou nada e assina um termo: ${dir ? "“cedo a minha parte **para a minha irmã Vera**”" : "“renuncio à herança, **em benefício do monte**”"}.`, p: [
        ["hip", "Essa renúncia é doação?", dir ? ["Sim, porque apontou quem recebe", "Não, renúncia nunca é doação", "Só se Vera pagar algo em troca"] : ["Não, a parte volta ao monte, sem destinatário escolhido", "Sim, toda renúncia é doação", "Sim, porque os irmãos saem ganhando"], dir ? "Renúncia em favor de pessoa determinada é transmissão gratuita. Dedo apontado, doação." : "Sem ressalva, sem escolher quem recebe e sem ter aceitado antes: não há doação.", dir ? "RITD, art. 2º, I, “d”" : "LC 227/26, art. 150, I"],
        ...(dir ? [["fg", "Quantas transmissões tributáveis há sobre essa parte?", ["Duas: do pai para Paulo e de Paulo para Vera", "Uma, direto do pai para Vera", "Nenhuma"], "Para dar, Paulo precisa ter recebido. A herança paga, e a doação também.", "RITD, art. 2º, I, “a” e “d”"],
          ["aliq", "Quanto é o ITD da herança de Paulo?", op(H(q), D(q), q * (aH(q) === 8 ? .06 : .08), q * .035), `${porqueH(q)} ${R(q)} × ${pct(aH(q))}.`, basH(q)],
          ["aliq", "E o ITD da doação para Vera?", op(D(q), H(q), q * (aD(q) === 4 ? .03 : .04), q * .02), `Agora vale a escada da doação. ${porqueD(q)}`, basD(q)]]
          : [["aliq", "A parte de Paulo vai para os outros dois. Quanto cada um recebe ao todo?", op(q * 1.5, q, q * 2, q * 3), `${R(q * 3)} divididos por dois.`, "RITD, art. 12, II"], ["aliq", "Quanto cada um deles paga?", op(H(q * 1.5), H(q), q * 1.5 * (aH(q * 1.5) === 8 ? .06 : .04), D(q * 1.5)), `${porqueH(q * 1.5)}`, basH(q * 1.5)]])] };
    },
    divorcio() {
      const b = um([200, 250, 300]) * 1e3, e = um([60, 80, 100, 120, 160, 240]) * 1e3, a = b + e * 2, x = e;
      return { t: "Divórcio com partilha torta", h: `Casados em comunhão universal, Rute e Caio se divorciam em 2026. O patrimônio comum soma ${R(a + b)}. No acordo, Rute fica com ${R(a)} e Caio com ${R(b)}, **sem nenhuma compensação**. Só há aplicações financeiras, e os dois moram em Salvador.`, p: [
        ["hip", "O que é a parte que Rute levou a mais?", ["Excesso de meação, tratado como doação", "Herança antecipada", "Ajuste interno, sem imposto"], "Divisão desigual e gratuita: quem levou a mais recebeu uma doação do outro.", "RITD, art. 2º, V; LC 227/26, art. 147, VI, “c”"],
        ["base", "De quanto é o excesso?", op(x, a - b, a, (a + b) / 2), `Metade de ${R(a + b)} é ${R((a + b) / 2)}. Rute levou ${R(a)}: sobram ${R(x)}.`, "LC 227/26, art. 147, I"],
        ["aliq", "Quanto é o ITD?", op(D(x), D(a), (a - b) * .03, x * .08), porqueD(x), basD(x)],
        ["hip", "E se Rute tivesse pagado a Caio a diferença em dinheiro?", ["Não haveria doação, porque foi oneroso", "O ITD seria o mesmo", "O ITD dobraria"], "Pagou, deixou de ser presente. ITD só alcança o que é gratuito.", "Lei 4.826/89, art. 2º"]] };
    },
    aluguel() {
      const al = um([1200, 1600, 2000, 3000, 4500, 5200, 6400, 7000]), v = al * 50, l = um([2, 3, 4, 5]) * 1e4;
      return { t: "Avaliação pelo aluguel", h: `Uma sala comercial em ${um(BA)} vai ser doada em 2026. O contrato declara ${R(Math.max(2e4, v - l))}, mas a SEFAZ avalia pelo **aluguel médio da região**, que é de ${R(al)} por mês.`, p: [
        ["base", "Quanto vale a sala por esse critério?", op(v, al * 100, al * 12, Math.max(2e4, v - l)), `50 aluguéis: ${R(al)} × 50.`, "RITD, art. 29, V"],
        ["base", "Quem doa não concorda. O que a lei permite?", ["Pedir avaliação contraditória", "Pagar pelo valor do contrato e encerrar", "Nada, a avaliação é definitiva"], "A lei ressalva ao contribuinte a avaliação contraditória.", "Lei 4.826/89, art. 10"],
        ["aliq", "Mantida a avaliação, quanto é o ITD?", op(D(v), v * (aD(v) === 3 ? .035 : .03), v * (aD(v) === 4 ? .035 : .04), v * .08), `${porqueD(v)} ${R(v)} × ${pct(aD(v))}.`, basD(v)]] };
    },
    auto() {
      const imp = um([8, 12, 15, 20, 30]) * 1e3, fr = Math.random() < .5, [quando, red] = um([["20 dias depois da intimação", 70], ["antes de a dívida ser inscrita em dívida ativa, já fora dos 30 dias", 35], ["depois da inscrição, mas antes da execução fiscal", 25]]), m = imp * (fr ? 1 : .6), p = r2(m * (1 - red / 100));
      return { t: "Auto de infração", h: `A fiscalização achou uma doação sem recolhimento. O imposto devido é de ${R(imp)}. ${fr ? "Os envolvidos usaram um **documento falso** para esconder a doação." : "Foi puro **esquecimento**, sem nenhum ardil."} O pagamento foi feito ${quando}.`, p: [
        ["mul", "Qual é a multa cheia?", op(`${fr ? 100 : 60}% do imposto`, `${fr ? 60 : 100}% do imposto`, "5% do imposto", "60% do valor doado"), fr ? "Não pagou e enganou: 100% do imposto." : "Não pagou, sem fraude: 60% do imposto.", fr ? "Lei 4.826/89, art. 13, III" : "Lei 4.826/89, art. 13, II"],
        ["mul", "De quanto é a redução nesse momento?", op(red + "%", ...[70, 35, 25, 90].filter(x => x !== red).map(x => x + "%")), "Desconto descendo a escada: 70, 35 e 25.", "Lei 4.826/89, art. 13-A"],
        ["mul", "Quanto fica a multa?", op(p, m * red / 100, m, r2((fr ? .6 : 1) * imp * (1 - red / 100))), `${R(m)} com ${red}% de desconto. O imposto de ${R(imp)} continua inteiro.`, "Lei 4.826/89, arts. 13 e 13-A"],
        ["mul", "Quem paga com esse desconto ainda pode discutir o auto?", ["Não, renunciou à defesa", "Sim, em qualquer tempo", "Sim, por 60 dias"], "Pagar com redução implica renúncia à defesa e desistência do recurso já interposto.", "Lei 4.826/89, art. 13-A, § 2º"]] };
    },
    prazo() {
      const pub = Math.random() < .5, d = um([10, 18]);
      return { t: "Quando vence a guia", h: pub ? `Um casal de ${um(BA)} vai doar um apartamento à filha por **escritura pública**.` : `Dois irmãos assinam, por **contrato particular**, a doação de um terreno de pequeno valor em 5 de maio. No dia ${d} de maio, o contrato vai a registro no Cartório de Imóveis.`, p: [
        ["pag", "Até quando se paga o ITD?", pub ? ["Antes de lavrar a escritura", "Em 30 dias depois da escritura", "Em 60 dias depois do registro"] : [`Antes do registro, no dia ${d}`, "Em 4 de junho, 30 dias depois", "Em 60 dias da assinatura"], pub ? "Instrumento público: o imposto vem antes do ato." : "O prazo é de 30 dias, mas vence sempre antes da tradição ou do registro.", pub ? "RITD, art. 39" : "RITD, art. 40, “a” e parágrafo único"],
        ["pess", "Se o imposto não for pago, quem responde solidariamente?", ["O doador", "O tabelião", "O corretor"], "Doador e inventariante respondem de mãos dadas com o contribuinte.", "Lei 4.826/89, art. 6º"],
        ["pess", "E o tabelião que deixou o ato passar?", ["Responde de forma subsidiária", "Responde solidariamente", "Não responde por nada"], "Oficial público, serventuário e auxiliar de justiça entram no fim da fila.", "Lei 4.826/89, art. 7º"]] };
    },
    duascontas() {
      const q = um([150, 220, 250, 300, 320, 350, 400, 500]) * 1e3;
      return { t: "O mesmo quinhão, duas contas", h: `Um herdeiro baiano recebeu um quinhão de ${R(q)} por morte ocorrida em 2026. O enunciado pede a conta de dois jeitos.`, p: [
        ["aliq", "Pela Lei 4.826, como a SEFAZ-BA calcula: quanto é?", op(H(q), faixas(q), q * .035, q * (aH(q) === 8 ? .06 : .08)), `${pct(aH(q))} sobre o valor todo.`, basH(q)],
        ["lc", "E faixa por faixa, como manda a LC 227?", op(faixas(q), H(q), (q - 1e5) * aH(q) / 100, faixas(q) + 4000), `Os primeiros 100 mil não pagam. ${q > 1e5 ? `Depois ${R(Math.min(q, 2e5) - 1e5)} a 4%` : ""}${q > 2e5 ? `${q > 3e5 ? "," : " e"} ${R(Math.min(q, 3e5) - 2e5)} a 6%` : ""}${q > 3e5 ? ` e ${R(q - 3e5)} a 8%` : ""}.`, "LC 227/26, art. 156, § 2º"],
        ["lc", "Qual é a diferença entre as duas?", op(H(q) - faixas(q), H(q), faixas(q), (H(q) - faixas(q)) / 2), `${R(H(q))} − ${R(faixas(q))}. Leia se o comando fala da lei baiana ou da lei complementar.`, "LC 227/26, art. 156, § 2º; Lei 4.826/89, art. 9º, II"]] };
    },
    entidades() {
      const L = sorteia([["uma igreja evangélica", 1, "Entidades religiosas e templos de qualquer culto estão fora.", "Lei 4.826/89, art. 3º, II"], ["um sindicato de trabalhadores", 1, "Entidade sindical **de trabalhadores** está fora.", "Lei 4.826/89, art. 3º, III"], ["uma associação de empresários do comércio", 0, "A não incidência é das entidades sindicais dos trabalhadores. Associação de empresários não está na lista.", "Lei 4.826/89, art. 3º, III"], ["o Município de Ilhéus", 1, "União, Estados, DF e Municípios estão fora.", "Lei 4.826/89, art. 3º, I"], ["um partido político", 1, "Partidos e as suas fundações estão fora.", "Lei 4.826/89, art. 3º, III"], ["uma clínica particular que distribui lucros", 0, "Quem distribui lucro não é entidade sem fins lucrativos.", "Lei 4.826/89, art. 3º, VII; LC 227/26, art. 147, VII"], ["um clube de amigos sem registro como entidade de assistência", 0, "Não está em nenhum inciso do art. 3º.", "Lei 4.826/89, art. 3º"]]).slice(0, 3), v = um([60, 90, 120]) * 1e3;
      return { t: "Doações a entidades", h: `Um empresário de Salvador faz, em 2026, três doações de ${R(v)}: para ${L.map(x => x[0]).join(", ")}.`, p: [...L.map(([q, fora, p, b]) => ["nao", `A doação para ${q} paga ITD?`, fora ? ["Não incide", "Paga 3%", "É isenta até 100 mil"] : [`Paga 3%: ${R(v * .03)}`, "Não incide", "É isenta até 100 mil"], p, b])] };
    },
    seguro() {
      const s = um([200, 300, 500]) * 1e3, q = um(QH);
      return { t: "Previdência fora do baú", h: `Uma médica de Salvador morreu em 2026. O filho único recebe ${R(s)} de um plano **VGBL**, como beneficiário, e um quinhão de ${R(q)} no inventário.`, p: [
        ["jur", "O VGBL paga ITCMD?", ["Não incide", "Paga como herança", "Paga como doação"], "O STF decidiu que VGBL e PGBL pagos ao beneficiário pela morte do titular não sofrem ITCMD. A LC 227 diz o mesmo.", "Tema 1.214 do STF; LC 227/26, art. 150, III"],
        ["aliq", "Que alíquota vale para o quinhão?", pH(aH(q)), `${porqueH(q)} O VGBL não entra na soma.`, basH(q)],
        ["aliq", "Quanto é o imposto?", op(H(q), H(q + s), r2(q * .035), q * (aH(q) === 8 ? .04 : .08)), `${R(q)} × ${pct(aH(q))}.`, basH(q)]] };
    },
    tempo() {
      const q = um(QH.filter(x => x > 2e5)), v0 = q - 4e4;
      return { t: "A lei do dia da morte", h: `Uma pessoa morreu em **10 de maio de 2026**. O inventário só foi pedido em 2028, quando a tabela já era outra. O bem valia ${R(v0)} no dia da morte e foi avaliado em ${R(q)} durante o inventário.`, p: [
        ["jur", "Qual alíquota se usa?", ["A vigente em maio de 2026", "A vigente em 2028", "A mais favorável das duas"], "Vale a alíquota da abertura da sucessão, que é o dia da morte.", "Súmula 112 do STF; LC 227/26, art. 156, § 1º"],
        ["jur", "Pela Súmula 113 do STF, que valor do bem entra na conta?", op(R(q), R(v0), "A média dos dois"), "O imposto se calcula sobre o valor dos bens **na data da avaliação**.", "RITD, art. 12, § 4º; Súmula 113 do STF"],
        ["aliq", `Com ${R(q)} de quinhão único e a tabela de 2026, quanto é?`, op(H(q), H(v0) === H(q) ? q * .04 : H(v0), D(q), faixas(q)), `${porqueH(q)}`, basH(q)],
        ["mul", "E a demora para pedir o inventário?", ["Multa de 5% do imposto", "Multa de 5% da herança", "Não tem consequência"], "Passados 60 dias da abertura da sucessão, 5% sobre o imposto devido.", "Lei 4.826/89, art. 13, I"]] };
    }
  };
  const nomes = Object.keys(T); let recentes = [];
  const gera = n => { const k = n || um(nomes.filter(x => !recentes.includes(x))); recentes = [...recentes, k].slice(-7); return { k, ...T[k]() }; };

  let ativa = null;
  function abre(n) {
    const c = ativa = gera(n); let i = 0, certas = 0; Palco.rotulos([]); if (Palco.ok) { Vida.semMico(); Vida.carga(Solar.por[c.p[0][0]], !Vida.temCarga); Vida.temCarga = true; } Palco.mira("carga", c.p[0][0]); Som.toca("voa");
    const topo = () => `<button class="redondo" id="sai" data-t="escape" aria-label="Sair da partilha">${ic("x")}</button><div class="onde"><b>${esc(c.t)}</b><div class="paradas" aria-hidden="true">${c.p.map((p, j) => `<i class="${j < i ? "ok" : j === i ? "eu" : ""}" style="${DP[p[0]].tons}"></i>`).join("")}</div></div><span class="cont">${Math.min(i + 1, c.p.length)}/${c.p.length}</span>`;
    const sai = () => { ativa = null; if (Palco.ok) { Vida.semCarga(); Vida.temCarga = false; } vai("treinar"); };
    Painel.mostra({ classe: "rota", topo: topo(), corpo: `<p class="meta">Partilha ${(Estado.s.rec.rota || 0) + 1}</p><h2>${esc(c.t)}</h2><div class="texto">${paras(c.h)}</div>`, pe: `<button class="bt" id="px" data-t="enter">Levar à primeira sala</button>` }, () => { $("#sai").onclick = sai; $("#px").onclick = passo; });
    function passo() {
      const p = c.p[i]; if (!p) return fim(); const d = DP[p[0]], ops = sorteia(p[2]); if (Palco.ok) Vida.carga(Solar.por[d.id]); Palco.mira("carga", d.id); if (i) Som.toca("voa");
      Painel.mostra({ classe: "teste rota", tons: d.tons, topo: topo(), corpo: `<p class="meta">${esc(d.lugar)}: ${esc(d.nome)}</p><details class="caso"><summary>Rever o caso</summary>${paras(c.h)}</details><h2 class="perg">${rico(p[1])}</h2><div class="ops">${ops.map((o, j) => `<button class="op" data-t="${j + 1} ${"abcd"[j]}"><i>${"ABCD"[j]}</i><span>${esc(o)}</span></button>`).join("")}</div>` }, q => {
        $("#sai").onclick = sai; $("details", q).ontoggle = Palco.refaz; $$(".op", q).forEach((b, j) => { b.onclick = () => { const ok = ops[j] === p[2][0]; $$(".op", q).forEach((x, z) => { x.disabled = true; x.classList.add(ops[z] === p[2][0] ? "certa" : z === j ? "errada" : "apaga"); }); if (ok) certas++; Estado.pontua(d.id, ok); Estado.grava(); Som.toca(ok ? "certo" : "errado"); if (ok) Palco.festa(d.id, -1, 26); i++;
          const r = document.createElement("div"); r.className = "ret " + (ok ? "bom" : "ruim"); r.innerHTML = `<p><b>${ok ? "Certo." : "Não é isso."}</b> ${rico(p[3])}</p>${baseHTML(p[4])}`; $(".pcorpo", q).append(r); const pe = document.createElement("footer"); pe.className = "ppe"; pe.innerHTML = `<button class="bt" id="px" data-t="enter">${i < c.p.length ? (c.p[i][0] === d.id ? "Continuar nesta sala" : `Seguir para ${esc(DP[c.p[i][0]].nome)}`) : "Fechar a partilha"}</button>`; q.append(pe); $("#px").onclick = passo; setTimeout(() => { $("#px") && $("#px").focus({ preventScroll: true }); r.scrollIntoView({ block: "nearest", behavior: CALMO.matches ? "auto" : "smooth" }); }, 40); Palco.refaz(); }; });
      });
    }
    function fim() {
      Estado.s.rec.rota = (Estado.s.rec.rota || 0) + 1; Estado.grava(); const tudo = certas === c.p.length; Som.toca(tudo ? "vitoria" : "certo"); Palco.festa(c.p[c.p.length - 1][0], -1, tudo ? 120 : 40);
      Painel.mostra({ classe: "rota", topo: topo(), corpo: `<h2>${tudo ? "Partilha fechada" : `${certas} de ${c.p.length} paradas certas`}</h2><ol class="recibo">${c.p.map(p => `<li style="${DP[p[0]].tons}"><span>${esc(liso(p[1]))}</span><b>${esc(p[2][0])}</b></li>`).join("")}</ol>`, pe: `<button class="bt" id="px" data-t="enter">Próximo caso</button><button class="bt cl" id="fx">Parar por aqui</button>` }, () => { $("#sai").onclick = $("#fx").onclick = sai; $("#px").onclick = () => abre(); });
    }
  }
  return { abre, gera, nomes, larga() { if (ativa && Palco.ok) { Vida.semCarga(); Vida.temCarga = false; } ativa = null; } };
})();
