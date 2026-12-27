/* As cenas 3D abrem, animam e respondem em todas as ilhas. Uso: node testes/cena.cjs [parte de 1 a 3] */
const { chromium } = require("playwright"), assert = require("assert");
const serve = require("./serve.cjs"), P = +(process.argv[2] || 0);
(async () => {
  const U = await serve();
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await (await b.newContext({ viewport: { width: 640, height: 480 } })).newPage(), erros = []; p.setDefaultTimeout(30000);
  await p.addInitScript(() => { window.FIXA3D = true; }); p.on("pageerror", e => erros.push(e.message)); p.on("console", m => ["error", "warning"].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && erros.push(m.text().slice(0, 300)));
  await p.goto(U); const vivo = async n => { const a = await p.evaluate(() => Vivo.quadros); await p.waitForFunction(a => Vivo.quadros > a + 2, a); assert(await p.evaluate(() => !!Vivo.atual), n); };
  const pronta = () => p.waitForSelector(".cena.pronta");
  await p.evaluate(() => D.ordem.forEach(i => Estado.s.vis[i] = ["fim"]));
  const ids = await p.evaluate(() => D.ordem), meus = P ? ids.filter((_, i) => i % 3 === P - 1) : ids;
  const gente = () => p.evaluate(() => { const l = []; Vivo.atual.s.traverse(o => o.isGroup && o.ator && l.push(o.ator)); return l.length; });
  if (P < 2) { await vivo("mapa"); await p.waitForFunction(() => { let n = 0; Vivo.atual.s.traverse(o => o.isGroup && o.ator && n++); return n === 1; }); await p.waitForSelector(".guia .retrato"); assert(await p.evaluate(() => { const c = document.querySelector(".guia .retrato"), i = document.querySelector(".guia .capi"); return i.classList.contains("viva") && c.offsetHeight > i.offsetHeight; }), "Capi viva no guia"); }
  for (const id of meus) {
    await p.evaluate(i => explorar(i), id); await pronta(); await p.waitForFunction(() => { const c = []; Vivo.atual && Vivo.atual.s.traverse(o => o.isGroup && o.ator && c.push(o.ator.q)); return c.some(q => q && q.capi) && c.length > 2; }); await vivo("ilha " + id);
    /* toca numa pessoa visível: ela responde num balão com a base legal */
    const fala = await p.evaluate(async () => {
      const c = document.querySelector(".cena"), r = c.getBoundingClientRect(), a = Vivo.atual, l = []; a.s.traverse(o => o.isGroup && o.ator && o.ator.q && !o.ator.q.ach && !o.ator.jogador && l.push(o.ator)); l.sort((x, y) => !!y.q.capi - !!x.q.capi);
      for (const g of l) { const v = g.onde("peito").project(a.cam), x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height; for (const t of ["pointerdown", "pointerup"]) c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, bubbles: true, pointerId: 1 })); const b = document.querySelector(".balao"); if (!b.hidden) return b.textContent.trim().length; } return 0;
    }); assert(fala > 20, "ninguém respondeu ao toque em " + id);
    const falta = await p.evaluate(i => { const nos = []; Vivo.atual.s.traverse(o => o.nome && nos.push(o.nome)); return Object.keys(D.achados[i]).filter(k => !nos.some(n => (D.achado(i, n) || [])[0] === k)); }, id); assert.deepEqual(falta, [], "achado sem objeto em " + id);
    await p.evaluate(i => mergulhar(i, 0), id); await pronta(); await vivo("mergulho " + id); assert.equal(await gente(), 1, "Capi no mergulho"); await p.click(".ponto.vez", { force: true }).catch(() => p.click("#vai")); await p.click(".cartao .resp button"); await vivo("baú " + id);
  }
  if (P !== 1) { for (const id of await p.evaluate(() => D.labs.map(l => l.id))) { await p.evaluate(i => { Estado.s.lab[i] = 1; abreLab(i); }, id); await vivo("lab " + id); assert(await p.evaluate(() => document.querySelectorAll(".rot3 b").length >= 3), "rótulos " + id); } await p.evaluate("linhaTempo()"); await vivo("tempo"); }
  assert.deepEqual(erros, []); console.log("cenas ok", P || "todas", meus.join(" ")); await b.close();
})().catch(e => { console.error("FALHOU cena", P, e.message); process.exit(1); });
