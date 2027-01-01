/* Leva o Santuário 227 para o Portal de Estudos: perguntas/santuario.json e as linhas do jogo em perguntas/indice.json e assuntos.json.
   Uso: node portal/gera.js <pasta do portal>. Rode de novo sempre que mudar uma regra ou uma questão. */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, ".."), FORA = process.argv[2], J = "santuario"; if (!FORA) { console.log("diga a pasta do portal"); process.exit(1); }
global.window = global; for (const f of ["dados.js", ...fs.readdirSync(path.join(R, "casas")).sort().map(c => "casas/" + c)]) (0, eval)(fs.readFileSync(path.join(R, f), "utf8"));
const falha = m => { throw Error(m); };
/* ==marca-texto== e **negrito** viram destaque; _letra da lei_ vira __itálico__ */
const rico = s => s.replace(/==(.+?)==/g, "**$1**").replace(/(^|[\s(])_(.+?)_(?=[\s.,;:)]|$)/g, "$1__$2__"), corta = (s, n) => s.length > n ? s.slice(0, s.lastIndexOf(" ", n)).replace(/[\s,;:(]+$/, "") + "…" : s;
const maiuscula = s => s[0].toUpperCase() + s.slice(1), lei = l => maiuscula(D.refs(l, true));
/* frase de cada casa no índice do portal */
const FRASE = {
  aries: "O que pode virar processo do IBS, os dezesseis princípios e como a fiscalização começa", touro: "Forma do ato, meio eletrônico, quem pode falar e como os Fiscos dividem provas", gemeos: "Dias úteis, recesso, queda do sistema, intimação e o que muda no processo da CBS", cancer: "O que o auto precisa ter, o que mata o ato e o que só precisa de conserto",
  leao: "Vinte dias, provas junto e o que faz a impugnação ser indeferida", virgem: "Quem não pode julgar, a diligência e as formas de sair da briga", libra: "O que vincula o julgador, os recursos, o rito sumário e a consulta", escorpiao: "Quando a decisão sobe sozinha e como o contribuinte recorre",
  sagitario: "Duas decisões que divergem: qual recurso usar, para qual Câmara e em quantos dias", capricornio: "A retificação da decisão e os incidentes que fixam tese, no IBS e na matéria comum", aquario: "As três instâncias por dentro: câmaras, cadeiras, presidência e desempate", peixes: "Quem fala pela Fazenda, como se escreve a decisão e o que tira o julgador do cargo" };
const P = [{ k: "_", paradas: Object.fromEntries(D.casas.map(c => [c.id, { n: c.nome }])) }], IND = [], ASS = [];
for (const c of D.casas) {
  c.regras.forEach((r, i) => P.push({ k: `i:${c.id}.${i}`, r: c.id, i, y: "id", q: r.t, mm: rico(r.m), x: rico(r.x) + "\n" + rico(r.p), b: lei(r.d) }));
  for (const q of c.ce) P.push({ k: q.k, r: c.id, i: q.r, n: q.e.length > 110 ? 2 : 1, y: "op", b: lei(c.regras[q.r].d), q: rico(q.e), o: ["Certo", "Errado"], a: q.ok ? 0 : 1, f: 1, e: rico(q.pq) });
  for (const q of c.op) P.push({ k: q.k, r: c.id, i: q.r, n: q.n, y: "op", b: lei(c.regras[q.r].d), q: rico(q.e), o: q.o.map(rico), a: q.ok, e: rico(q.p[q.ok]), pq: q.p.map(rico) });
  const m = P.filter(x => x.r === c.id), ids = m.filter(x => x.y === "id"), ce = m.filter(x => x.k[0] === "c"), op = m.filter(x => x.k[0] === "q"), ordem = [...ids, ...ce, ...op];
  ordem.forEach(x => { if (x.i < 0 || x.i >= ids.length) falha("ideia que não existe: " + x.k); }); if (op.some(x => x.o.length !== 5 || x.pq.length !== 5)) falha("questão sem cinco alternativas em " + c.id);
  IND.push([J, c.id, c.nome, `i:${c.id}.0-${ids.length - 1} c:${c.id}.0-${ce.length - 1} q:${c.id}.0-${op.length - 1}`, ordem.map(x => x.y === "id" ? "0" : ((x.k[0] === "c" ? 6 : 3) + x.n).toString(36)).join(""), ordem.map(x => x.i.toString(36)).join("")]);
  ASS.push({ j: J, id: c.id, nome: c.nome, frase: FRASE[c.id] || falha("sem frase: " + c.id), arts: c.arts, ideias: c.regras.map(r => [r.t, [...r.x.matchAll(/==(.+?)==/g)].map(x => x[1].toLowerCase()).join(" ")]) });
}
const le = f => JSON.parse(fs.readFileSync(path.join(FORA, f), "utf8")), poe = (f, o) => fs.writeFileSync(path.join(FORA, f), "[\n" + o.map(x => JSON.stringify(x)).join(",\n") + "\n]\n");
/* entra logo depois da Esplanada, na matéria da reforma */
const junta = (velho, novo, de) => { const l = velho.filter(x => de(x) !== J), k = l.findLastIndex(x => de(x) === "esplanada") + 1; return [...l.slice(0, k), ...novo, ...l.slice(k)]; };
poe(`perguntas/${J}.json`, P); poe("perguntas/indice.json", junta(le("perguntas/indice.json"), IND, x => x[0])); poe("assuntos.json", junta(le("assuntos.json"), ASS, x => x.j));
console.log(`${D.casas.length} casas, ${P.filter(x => x.y === "id").length} regras, ${P.filter(x => x.y === "op").length} questões`);
