/* Simula a conta do Claude: dois aparelhos com progressos diferentes precisam se somar, sem sobrescrever em leitura incerta. */
const { chromium } = require("playwright"), assert = require("assert");
const serve = require("./serve.cjs");
(async () => {
  const U = await serve();
  const b = await chromium.launch();
  const aparelho = async (doc, cache) => {
    const p = await (await b.newContext()).newPage();
    await p.addInitScript(([doc, cache]) => {
      window.gravado = null; let d = doc;
      const ref = { get: async () => ({ exists: !!d, data: () => Object.freeze({ ...d }), metadata: { fromCache: cache } }), set: async x => { d = x; window.gravado = x; } };
      window.claude = { use: async n => n === "db" ? { doc: q => { window.caminho = q; return ref; } } : n === "user" ? { id: async () => "u1" } : null };
    }, [doc, cache]);
    await p.goto(U); await p.waitForTimeout(300); return p;
  };
  const a = await aparelho(null, false);
  await a.evaluate(() => { Estado.responde(Banco.pega("q:e01"), true); Estado.s.vis.hotel = ["aliq", "fim"]; Estado.grava(); }); await a.waitForTimeout(2300);
  const g = await a.evaluate(() => window.gravado); assert(g && g.j, "não gravou na conta"); assert.equal(await a.evaluate(() => window.caminho), "data/users/u1/progresso"); assert.equal(await a.evaluate(() => Estado.nuvem), "conta");
  const c = await aparelho(g, false); assert(await c.evaluate(() => Estado.explorada("hotel") && Estado.s.xp === 10), "segundo aparelho não recebeu");
  const e = await aparelho(null, true); await e.evaluate(() => Estado.responde(Banco.pega("q:e02"), true)); await e.waitForTimeout(2300); assert.equal(await e.evaluate(() => window.gravado), null, "gravou sem ter certeza do que havia na conta");
  assert(await e.evaluate(() => { const a = Estado.junta({ v: 1, xp: 1, m: {}, box: {}, conf: {}, vis: {}, rec: {}, duel: {}, dias: {}, prova: [], cfg: {}, t: 1, fundo: { fin: 3 }, ach: { fin: ["a", "b"] }, lab: { bar: 2 } }, { v: 1, xp: 1, m: {}, box: {}, conf: {}, vis: {}, rec: {}, duel: {}, dias: {}, prova: [], cfg: {}, t: 2, fundo: { fin: 1, saf: 2 }, ach: { fin: ["b", "c"] }, caso: { h1: 3 } }); return a.fundo.fin === 3 && a.fundo.saf === 2 && a.ach.fin.length === 3 && a.lab.bar === 2 && a.caso.h1 === 3; }), "mergulho, achados, laboratório e casos somam");
  console.log("sincronização ok"); await b.close();
})().catch(e => { console.error("FALHOU", e.message); process.exit(1); });
