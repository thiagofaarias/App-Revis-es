/* Simula a conta do Claude: dois aparelhos com progressos diferentes precisam se somar, sem sobrescrever em leitura incerta. */
const { chromium } = require("playwright"), path = require("path"), assert = require("assert");
const U = "file://" + path.join(__dirname, "../dist/arquipelago-dos-regimes.html");
(async () => {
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
  console.log("sincronização ok"); await b.close();
})().catch(e => { console.error("FALHOU", e.message); process.exit(1); });
