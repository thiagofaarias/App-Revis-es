/* As cenas 3D abrem, animam e respondem em todas as ilhas. Uso: node testes/cena.cjs [parte de 1 a 3] */
const { chromium } = require("playwright"), assert = require("assert");
const serve = require("./serve.cjs"), P = +(process.argv[2] || 0);
(async () => {
  const U = await serve();
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await (await b.newContext({ viewport: { width: 640, height: 480 } })).newPage(), erros = []; p.setDefaultTimeout(20000);
  await p.addInitScript(() => { window.FIXA3D = true; }); p.on("pageerror", e => erros.push(e.message)); p.on("console", m => ["error", "warning"].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && erros.push(m.text().slice(0, 300)));
  await p.goto(U); const vivo = async n => { const a = await p.evaluate(() => Vivo.quadros); await p.waitForFunction(a => Vivo.quadros > a + 2, a); assert(await p.evaluate(() => !!Vivo.atual), n); };
  const pronta = () => p.waitForSelector(".cena.pronta");
  await p.evaluate(() => D.ordem.forEach(i => Estado.s.vis[i] = ["fim"]));
  const ids = await p.evaluate(() => D.ordem), meus = P ? ids.filter((_, i) => i % 3 === P - 1) : ids;
  if (P < 2) await vivo("mapa");
  for (const id of meus) {
    await p.evaluate(i => explorar(i), id); await pronta(); await vivo("ilha " + id);
    const falta = await p.evaluate(i => { const nos = []; Vivo.atual.s.traverse(o => o.nome && nos.push(o.nome)); return Object.keys(D.achados[i]).filter(k => !nos.some(n => (D.achado(i, n) || [])[0] === k)); }, id); assert.deepEqual(falta, [], "achado sem objeto em " + id);
    await p.evaluate(i => mergulhar(i, 0), id); await pronta(); await vivo("mergulho " + id); await p.click(".ponto.vez", { force: true }).catch(() => p.click("#vai")); await p.click(".cartao .resp button"); await vivo("baú " + id);
  }
  if (P !== 1) { for (const id of await p.evaluate(() => D.labs.map(l => l.id))) { await p.evaluate(i => { Estado.s.lab[i] = 1; abreLab(i); }, id); await vivo("lab " + id); assert(await p.evaluate(() => document.querySelectorAll(".rot3 b").length >= 3), "rótulos " + id); } await p.evaluate("linhaTempo()"); await vivo("tempo"); }
  assert.deepEqual(erros, []); console.log("cenas ok", P || "todas", meus.join(" ")); await b.close();
})().catch(e => { console.error("FALHOU cena", P, e.message); process.exit(1); });
