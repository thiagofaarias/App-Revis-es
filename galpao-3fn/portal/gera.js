/* Escreve, na pasta do Portal de Estudos, tudo o que ele precisa saber das perguntas do galpão:
     perguntas/galpao.json   ideias e questões no formato das revisões
     perguntas/indice.json   uma linha por bancada: chaves, nível, formato e ideia de cada pergunta
     assuntos.json           bancadas e ideias para a busca e para o cronograma
   Uso: node gera.js <pasta do portal>. Pode rodar de novo: troca só as linhas do galpão. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const PORTAL = process.argv[2], AQUI = path.join(__dirname, ".."), J = "galpao"; if (!PORTAL) { console.error("Diga a pasta do portal."); process.exit(1); }
const c = {}; c.window = c; vm.createContext(c); for (const f of ["base", "aulas1", "aulas2", "questoes1", "questoes2", "questoes-fgv"]) vm.runInContext(fs.readFileSync(path.join(AQUI, "dados", f + ".js"), "utf8"), c, { filename: f });
const { AULAS, QUESTOES } = vm.runInContext("({ AULAS, QUESTOES })", c);

/* a ideia que cada questão cobra, na ordem das autorais e depois as de prova. null: cobra o assunto inteiro */
const X = null, IDEIA = {
  mod: [0, 3, 0, X], er: [1, 2, 5, 1], card: [2, 3, 4, X], chave: [0, 2, 3, 1, { "manaus22-52": 0, "manaus22-54": 3 }], norm: [2, 3, 4, 5, 6, { "dataprev24-62": 2 }], ddl: [3, 4, 1, 5, { "cgu22-58": 4, "manaus22-51": 1 }],
  sel: [0, 2, 4, 5, { "tcepi25-82": 6, "tcepi25-83": 6, "manaus22-47": 6, "manaus22-62": 3, "manaus22-64": X }], agr: [4, 3, 3, 5], jun: [0, 4, 2, 1, { "cgu22-61": 3 }], sub: [2, 6, 3, 5, { "cgu22-62": 1, "manaus22-48": 6, "manaus22-50": 1 }], conj: [1, 2, 2, 3], fun: [4, 1, 3, 2], jan: [0, 2, 3, 4],
  obj: [1, 4, 3, 2, { "cgu22-57": X, "cgesc23-44": 0 }], acid: [4, X, X, 3, { "cgu22-64": X }], conc: [0, 2, X, 1, 4, { "tcepi25-81": 6, "manaus22-46": 2 }], rec: [0, 1, 2, 4], idx: [5, 4, 2, 6, { "cgesc23-39": 6, "manaus22-57": 1 }], part: [2, 4, 1, 4], plano: [4, 5, 3, 0],
  dim: [0, 2, 1, 4, { "dataprev24-64": 0, "cgesc23-12": 5, "cgesc23-13": 5, "cgesc23-15": 1 }], estr: [1, 2, 4, 5], scd: [1, 2, 2, 3], nosql: [2, X, 3, 1, X, { "cgu22-56": 1 }], dist: [2, 0, X, 4, 5]
};
/* a frase que apresenta a bancada e os termos pelos quais alguém a procuraria */
const FRASE = {
  mod: ["Três desenhos do banco, da conversa com o cliente até o disco", "modelagem de dados, modelo conceitual, lógico e físico, minimundo, ANSI/SPARC, independência de dados, engenharia reversa"],
  er: ["O que vira entidade, o que é só característica", "modelo entidade-relacionamento, MER, DER, Chen, atributo composto, multivalorado, derivado, entidade fraca, associativa, especialização, generalização"],
  card: ["Quantos de um lado para quantos do outro, e onde vai a chave", "relacionamento 1:1, 1:N, N:N, participação total e parcial, pé de galinha, tabela associativa, mapeamento para o relacional"],
  chave: ["O que identifica a linha e o que prende uma tabela na outra", "chave primária, estrangeira, candidata, superchave, surrogate, integridade referencial, de entidade e de domínio, CASCADE, SET NULL, RESTRICT, CHECK, UNIQUE"],
  norm: ["Cada informação no seu lugar, uma vez só", "formas normais, 1FN, 2FN, 3FN, FNBC, BCNF, 4FN, primeira, segunda e terceira forma normal, dependência funcional, parcial e transitiva, anomalias, desnormalização"],
  ddl: ["Quem mexe na estrutura, quem mexe nas linhas, quem dá permissão", "DDL, DML, DQL, DCL, TCL, CREATE, ALTER, DROP, TRUNCATE, INSERT, UPDATE, DELETE, GRANT, REVOKE"],
  sel: ["A ordem em que você escreve e a ordem em que o banco lê", "SELECT, FROM, WHERE, ORDER BY, LIMIT, NULL, IS NULL, lógica de três valores, AND, OR, LIKE, IN, BETWEEN, DISTINCT"],
  agr: ["Muitas linhas viram um número, no total ou por monte", "GROUP BY, HAVING, COUNT, SUM, AVG, MIN, MAX, funções de agregação, agrupamento"],
  jun: ["Quem acha par entra, quem não acha depende do JOIN", "JOIN, INNER, LEFT, RIGHT, FULL OUTER, CROSS, produto cartesiano, autojunção, ON, WHERE"],
  sub: ["Uma consulta dentro da outra", "subconsulta, subquery, correlacionada, EXISTS, NOT EXISTS, IN, NOT IN, ANY, ALL, CTE, WITH, RECURSIVE, divisão relacional"],
  conj: ["Juntar, cruzar e subtrair listas", "UNION, UNION ALL, INTERSECT, EXCEPT, MINUS, operadores de conjunto"],
  fun: ["O que se faz com uma linha de cada vez", "funções de texto, data e conversão, UPPER, TRIM, SUBSTRING, EXTRACT, CAST, COALESCE, NULLIF, CASE"],
  jan: ["Calcular sobre o grupo sem perder as linhas", "window functions, OVER, PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, acumulado"],
  obj: ["O que fica guardado no banco além das tabelas", "view, visão materializada, CHECK OPTION, tabela temporária, stored procedure, procedimento, função, trigger, gatilho, sequence"],
  acid: ["Ou tudo acontece, ou nada aconteceu", "transação, COMMIT, ROLLBACK, SAVEPOINT, atomicidade, consistência, isolamento, durabilidade"],
  conc: ["Duas transações na mesma linha ao mesmo tempo", "níveis de isolamento, leitura suja, não repetível, fantasma, READ COMMITTED, SERIALIZABLE, bloqueio, lock, 2PL, deadlock, otimista, MVCC, serializabilidade"],
  rec: ["Como o banco volta depois da queda", "WAL, write-ahead logging, REDO, UNDO, checkpoint, backup completo, diferencial e incremental, recuperação"],
  idx: ["Achar a linha sem ler a tabela inteira", "índice, árvore B, B+ tree, hash, bitmap, clusterizado, composto, cobertura, INCLUDE, seek"],
  part: ["Uma tabela grande dividida em gavetas", "particionamento, range, list, hash, horizontal, vertical, partition pruning, expurgo, sharding"],
  plano: ["Por que a mesma consulta pode levar um segundo ou uma hora", "plano de execução, otimizador, EXPLAIN, table scan, index seek, nested loop, hash join, merge join, estatísticas, sargable"],
  dim: ["A tabela que mede e as tabelas que explicam", "data warehouse, modelagem dimensional, tabela fato, dimensão, grão, granularidade, medida aditiva e semiaditiva, indicador, KPI, OLTP, OLAP"],
  estr: ["Dimensão inteira ou dimensão em galhos", "star schema, esquema estrela, snowflake, floco de neve, constelação, dimensão conformada, degenerada, drill-down, roll-up, slice, dice, pivot, cubo"],
  scd: ["O cliente mudou de cidade: e as vendas antigas?", "SCD, slowly changing dimension, tipo 1, tipo 2, tipo 3, dimensão lentamente mutável, chave substituta, histórico"],
  nosql: ["Quando a tabela não é o melhor formato", "NoSQL, documento, MongoDB, chave-valor, Redis, colunar, Cassandra, grafo, Neo4j, série temporal, esquema flexível"],
  dist: ["O mesmo banco em várias máquinas, ou inteiro na memória", "replicação, sharding, teorema CAP, BASE, consistência eventual, quórum, 2PC, confirmação em duas fases, in-memory, Redis"]
};

/* ---- marcas do galpão → marcas do portal. Lá o *itálico* não existe: no enunciado vira __itálico__; na explicação, pergunta vira aspas e o resto vira negrito ---- */
const foraDoCodigo = (s, f) => s.split(/(```[\s\S]*?```|`[^`\n]+`|\[\[[\s\S]*?\]\])/).map((p, i) => i % 2 ? p : f(p)).join("");
const ITAL = /(^|[^*])\*([^*\n]+)\*(?!\*)/g, doEnunciado = s => foraDoCodigo(s, p => p.replace(ITAL, "$1__$2__")), daExplicacao = s => foraDoCodigo(s, p => p.replace(ITAL, (_, a, t) => a + (/\?$/.test(t) ? `“${t}”` : `**${t}**`)));
/* alternativa com mais de uma linha é consulta: vai como código, com o recuo encurtado, igual à tela do galpão */
const daAlternativa = s => { s = s.replace(/\n {7,}/g, "\n    "); return /^```/.test(s) ? s : s.includes("\n") ? "```sql\n" + s + "\n```" : doEnunciado(s); };
/* chamada curta para as listas de erros: “Considere a tabela a seguir” não diz qual questão é. Estas não se resumem sozinhas */
const CHAMADA = {
  "card.2": "FUNCIONARIO (0,1) gerencia (1,1) DEPARTAMENTO: como implementar sem nulos?", "card.3": "Número mínimo de tabelas para três entidades, com 1:N, N:N, autorrelacionamento e atributo multivalorado", "chave.0": "Qual é superchave, mas não é chave candidata?", "norm.2": "R(A, B, C, D), com A → B, A → C e C → D: qual a mais alta forma normal?",
  "conc.2": "A escala r1(A); r2(A); w1(A); w2(A) é serializável?", "rec.1": "Log com checkpoint: quem sofre REDO e quem sofre UNDO?", "part.3": "Relacione as técnicas de divisão dos dados às descrições", "fun.2": "Em que ordem saem os códigos guardados como VARCHAR(5)?",
  "mod.2": "Etapas do projeto de banco de dados: quais afirmativas valem?", "mod.3": "Esquema e instância: verdadeiro ou falso?", "ddl.0": "GRANT, TRUNCATE e UPDATE: de que família é cada um?", "jun.1": "LEFT JOIN com a condição no ON ou no WHERE: quantas linhas saem?",
  "sub.3": "WITH RECURSIVE dobrando x enquanto x < 20: quanto dão COUNT e MAX?", "conj.0": "UNION e UNION ALL entre A e B: quantas linhas cada um devolve?", "conj.2": "A UNION B INTERSECT C: que valores saem?", "acid.1": "Relacione as propriedades das transações às situações", "acid.2": "SAVEPOINT e ROLLBACK no meio da transação: qual o saldo final?", "acid.3": "Controle de transações: quais afirmativas valem?",
  "jan.1": "ROW_NUMBER, RANK e DENSE_RANK com empate: que números saem?", "fun.1": "UPPER com SUBSTRING, concatenado a LENGTH: qual o texto?", "dim.3": "Ticket médio da rede e média dos tickets das lojas: quais os valores?", "norm.1": "ITEM_NOTA, com cod_produto → descricao_produto: em que forma normal está?", "norm.3": "TURMA(aluno, disciplina, professor): em que forma normal está?",
  "manaus22-62": "NULL em expressões com OR e AND: verdadeiro, falso ou desconhecido?", "cgu22-57": "CREATE SEQUENCE TESTE: que funções nativas se aplicam ao objeto?", "cgu22-56": "MongoDB v5.0: quais afirmativas estão certas?", "cgu22-64": "Transferência de A para B em três casos de falha: que propriedade ACID cada um viola?", "cgesc23-44": "VIEW, segundo Ramakrishnan: quais afirmativas estão certas?",
  "manaus22-52": "Banco happyhour: qual a chave de cada tabela?", "manaus22-51": "Banco happyhour: incluir a cerveja Forster em todos os bares que ainda não a oferecem", "manaus22-47": "Banco happyhour: listar os bares que João da Silva frequenta", "manaus22-48": "Banco happyhour: clientes que frequentam todos os bares", "manaus22-50": "Banco happyhour: apagar de frequencia os bares que não estão em oferta", "cgu22-58": "Depois do script com vários TRUNCATE, qual o valor de max(C1)?", "cgu22-61": "Visitas de cada cliente em cada mês, mesmo de quem não visitou: qual script serve?"
};
function chamada(q, k) {
  if (CHAMADA[k]) return CHAMADA[k];
  const t = q.e.replace(/```\w*\n?([\s\S]*?)```/g, (_, s) => "\u0001" + s.replace(/\s+/g, " ").trim() + "\u0001").replace(/\[\[[\s\S]*?\]\]/g, "").split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  const corta = (s, n) => s.length > n ? s.slice(0, s.lastIndexOf(" ", n)).replace(/[\s,;:(]+$/, "") + "…" : s, limpa = s => s.replace(/[*`]/g, "").replace(/\s+/g, " "), sql = t.find(p => p[0] === "\u0001"); if (sql) return "`" + corta(sql.replace(/\u0001/g, ""), 110).replace(/`/g, "") + "`";
  const generica = /^(Considere (a|as|o|os)|Analise|No contexto)/.test(t[0]) && t[0].length < 120, p = generica && t.length > 1 ? t.slice(1).join(" ") : t[0]; return corta(limpa(p), 170);
}
const fonte = q => { const m = q.fonte.match(/^(.*), (\d{4})$/), n = q.id.match(/-(\d+)$/); return `${m[1]} ${m[2]}. Questão ${+n[1]}`; };

/* ---- monta ---- */
const P = [{ k: "_", paradas: Object.fromEntries(AULAS.map(a => [a.id, { n: a.n }])) }], IND = [], ASS = [], falha = m => { throw new Error(m); };
for (const a of AULAS) {
  const ks = [`i:${a.id}.0-${a.ideias.length - 1}`], gs = a.ideias.map(() => "0"), is = a.ideias.map((_, i) => i.toString(36)), mapa = IDEIA[a.id] || falha("sem ideias para " + a.id), porId = mapa.find(x => x && typeof x === "object") || {};
  a.ideias.forEach((x, i) => P.push({ k: `i:${a.id}.${i}`, r: a.id, i, y: "id", q: x.t, ...(x.m ? { mm: daExplicacao(x.m) } : {}), x: daExplicacao(x.x), b: daExplicacao(x.b) }));
  const qs = QUESTOES.filter(q => q.m === a.id), minhas = qs.filter(q => !q.id), deles = qs.filter(q => q.id); if (minhas.length !== mapa.filter(x => typeof x === "number" || x === null).length) falha(`${a.id}: ${minhas.length} questões autorais, mapa diferente`);
  [...minhas, ...deles].forEach((q, n) => {
    const k = q.id || `${a.id}.${n}`, i = q.id ? (q.id in porId ? porId[q.id] : falha("sem ideia: " + q.id)) : mapa[n], certa = q.r ?? 0; if (i !== null && !a.ideias[i]) falha(`${k}: ideia ${i} não existe`); if (q.a.length !== 5 || q.p.length !== 5) falha(k + ": faltam alternativas");
    P.push({ k: "q:" + k, r: a.id, ...(i === null ? {} : { i }), n: q.n, y: "op", bl: 1, tt: chamada(q, k), ...(q.id ? { of: 1, h: fonte(q) } : {}), q: doEnunciado(q.e), o: q.a.map(daAlternativa), a: certa, ...(q.r === undefined ? {} : { f: 1 }), pi: daExplicacao(q.pista), e: daExplicacao(q.x), pq: q.p.map(daExplicacao) });
    gs.push((q.n + (q.id ? 12 : 3)).toString(36)); is.push(i === null ? "-" : i.toString(36)); if (q.id) ks.push("q:" + k);
  });
  if (minhas.length) ks.splice(1, 0, `q:${a.id}.0-${minhas.length - 1}`); IND.push([J, a.id, a.n, ks.join(" "), gs.join(""), is.join("")]);
  const termos = x => [...new Set([...(x.x + " " + x.b).matchAll(/\*\*([^*]+)\*\*|`([^`]+)`/g)].map(m => (m[1] || m[2]).replace(/`/g, "").toLowerCase()))].join(" "), [frase, arts] = FRASE[a.id] || falha("sem frase: " + a.id);
  ASS.push({ j: J, id: a.id, nome: a.n, frase, arts, ideias: a.ideias.map(x => [x.t, termos(x)]) });
}
const le = f => JSON.parse(fs.readFileSync(path.join(PORTAL, f), "utf8")), poe = (f, o) => fs.writeFileSync(path.join(PORTAL, f), "[\n" + o.map(x => JSON.stringify(x)).join(",\n") + "\n]\n");
poe("perguntas/galpao.json", P); poe("perguntas/indice.json", [...le("perguntas/indice.json").filter(x => x[0] !== J), ...IND]); poe("assuntos.json", [...le("assuntos.json").filter(x => x.j !== J), ...ASS]);
console.log(`${AULAS.length} bancadas, ${P.filter(x => x.y === "id").length} ideias, ${P.filter(x => x.y === "op").length} questões (${P.filter(x => x.of).length} de prova)`);
