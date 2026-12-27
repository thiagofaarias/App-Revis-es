/* Confere a coerência do conteúdo: ids, gabaritos, ilhas existentes, tamanhos e o gerador de auditorias. */
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import { fileURLToPath } from "node:url";
const S = path.join(path.dirname(fileURLToPath(import.meta.url)), "../src/");
const w = {}; w.window = w; vm.createContext(w);
for (const f of ["regimes.js", "questoes.js", "avancadas.js", "auditoria.js", "fundo.js", "mais.js", "casos.js", "pistas.js"]) vm.runInContext(fs.readFileSync(S + f, "utf8"), w, { filename: f });
const { D, PISTAS } = w, erros = [], ok = (c, m) => c || erros.push(m), ilhas = new Set([...D.regimes.map(r => r.id), "centro", "fora"]);
ok(D.regimes.length === 12, "12 regimes");
for (const r of [...D.regimes, D.centro]) for (const p of r.pistas) { ok(PISTAS[r.id] && PISTAS[r.id][p[0]], `pista sem posição: ${r.id}.${p[0]}`); ok(D.dims[p[1]], `dimensão: ${r.id}.${p[0]}`); ok(p[3].split(" ").length <= 36, `pista longa: ${r.id}.${p[0]} (${p[3].split(" ").length})`); ok(p[4], "sem artigo " + r.id); }
for (const r of D.regimes) { ok(D.sinal[r.dna.cred[0]], "sinal " + r.id); for (const d of ["aliq", "base", "cred", "pega"]) ok(r.pistas.some(p => p[1] === d) || PISTAS[r.id][d], `${r.id} sem pista de ${d}`); }
const ids = new Set(), textos = new Set();
for (const q of D.questoes) {
  ok(!ids.has(q.id), "id repetido " + q.id); ids.add(q.id); ok(!textos.has(q.q), "enunciado repetido " + q.id); textos.add(q.q);
  ok(ilhas.has(q.r), "ilha " + q.id); ok(D.dims[q.d], "dim " + q.id); ok([1, 2, 3].includes(q.n), "nível " + q.id); ok(q.e && q.art, "sem comentário/artigo " + q.id);
  if (q.o) { ok(Number.isInteger(q.a) && q.a < q.o.length, "gabarito " + q.id); ok(new Set(q.o).size === q.o.length, "opção repetida " + q.id); } else ok(typeof q.a === "boolean", "gabarito " + q.id);
}
D.triagem.forEach(k => ok(ilhas.has(k.r) && k.t && k.e, "triagem " + k.id)); D.creditos.forEach(k => ok(ilhas.has(k.r) && typeof k.a === "boolean" && k.e, "crédito " + k.id));
D.duelos.forEach(d => { ok(ilhas.has(d.a[1]) && ilhas.has(d.b[1]), "duelo " + d.id); d.q.forEach(q => ok(["a", "b", "x"].includes(q[1]) && q[2], `duelo ${d.id}: ${q[0]}`)); });
for (const id of D.auditorias) for (let i = 0; i < 300; i++) {
  const x = D.auditar(id, i % 5 === 0); ok(ilhas.has(x.r), "auditoria " + id);
  x.linhas.forEach(l => { ok(!/NaN|undefined|-\d/.test(l.mostra + l.ok), `${id}: ${l.k} = ${l.mostra}`); l.ko.forEach(k => { ok(k[0] !== l.ok, `${id}: erro igual ao certo em ${l.k}: ${l.ok}`); ok(!k[2] || ilhas.has(k[2]), id + " origem"); }); });
  ok((x.erro === -1) === x.linhas.every(l => l.mostra === l.ok), id + " marca do erro");
}
for (const [id, l] of Object.entries(D.fundo)) { ok(ilhas.has(id) && l.length <= 8, "fundo " + id); l.forEach(f => { const q = f.q; ok(f.t && f.x && f.art && q.e && D.dims[q.d], "nível " + q.id); ok(f.x.split(" ").length <= 74, "nível longo " + q.id); ok(!textos.has(q.q), "enunciado repetido " + q.id); textos.add(q.q); if (q.o) { ok(q.o[q.a] !== undefined && new Set(q.o).size === 4, "opções " + q.id); ok(q.tipo !== "lac" || q.q.includes("___"), "lacuna " + q.id); } else ok(typeof q.a === "boolean", "gabarito " + q.id); }); }
D.lacunas.forEach(q => ok(ilhas.has(q.r) && D.dims[q.d] && q.q.split("___").length === 2 && new Set(q.o).size === 4 && q.e && q.art, "lacuna " + q.id));
D.portas.forEach(q => ok(ilhas.has(q.r) && q.e && typeof q.a === "boolean", "cartão " + q.id));
for (const c of D.casos) c.p.forEach(p => ok(D.por?.[c.r] || (PISTAS[c.r][p.foco] && D.dims[p.d] && p.o[p.a] !== undefined && p.e), "caso " + p.id));
for (const s of D.tempo.series) ok(s.v.length === 7 && ilhas.has(s.r), "série " + s.id);
for (const id in D.achados) for (const k in D.achados[id]) ok(D.achados[id][k].length === 3, "achado " + id + "." + k);
const vf = D.questoes.filter(q => !q.o), c = vf.filter(q => q.a).length, mc = D.questoes.filter(q => q.o), dist = [0, 0, 0, 0, 0]; mc.forEach(q => dist[q.a]++);
console.log(`questões ${D.questoes.length} (C/E ${vf.length}: ${c} certas; múltipla ${mc.length}, gabaritos ${dist}) · triagem ${D.triagem.length} · crédito ${D.creditos.length} · duelos ${D.duelos.length} · auditorias ${D.auditorias.length} · mergulho ${D.fundoItens.length} · lacunas ${D.lacunas.length} · cartões ${D.portas.length} · casos ${D.casos.length} · achados ${Object.values(D.achados).reduce((a, o) => a + Object.keys(o).length, 0)}`);
if (erros.length) { console.error([...new Set(erros)].join("\n")); process.exit(1); } console.log("conteúdo ok");
{ // nenhuma imagem de reserva vazia: transparente demais pesa quase nada
  const { readdirSync, statSync } = await import("node:fs"), A = new URL("../assets/", import.meta.url), magras = readdirSync(A).filter(f => f.endsWith(".webp") && statSync(new URL(f, A)).size < 3000); if (magras.length) { console.error("imagem vazia:", magras.join(", ")); process.exit(1); }
}
