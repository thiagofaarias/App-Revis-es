/* Joga cada modo até o fim, sem erro de script nem rolagem lateral. Uso: node testes/jogar.cjs [largura] */
const { chromium } = require("playwright"), path = require("path"), assert = require("assert");
const U = "file://" + path.join(__dirname, "../dist/arquipelago-dos-regimes.html"), W = +(process.argv[2] || 390);
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: W, height: 800 }, reducedMotion: "reduce" }), p = await ctx.newPage(), erros = [];
  p.setDefaultTimeout(5000); p.on("pageerror", e => erros.push(e.message)); p.on("console", m => m.type() === "error" && erros.push(m.text()));
  const lado = async n => { const o = await p.evaluate(() => [...document.querySelectorAll("body, #jogo")].map(e => e.scrollWidth - e.clientWidth)); assert(o.every(x => x <= 1), n + " rola para o lado: " + o); };
  await p.goto(U); await lado("mapa");
  // todas as ilhas: explorar, reconstruir errando às vezes, perguntas
  const ordem = await p.evaluate(() => D.ordem);
  for (const id of ordem) {
    await p.evaluate(i => explorar(i), id); await p.click("#vai");
    const n = await p.evaluate(i => D.por[i].pistas.length, id);
    for (let i = 0; i < n; i++) { if (i === 1) await lado("pista " + id); await p.click("#vai"); }
    if (id !== "centro") {
      for (let f = 0; f < 4; f++) {
        await p.waitForFunction(f => document.querySelectorAll(".passos .on").length === f && document.querySelector(".pecas button:not(:disabled)"), f);
        const t = await p.evaluate(([i, f]) => { const r = D.por[i], d = ["aliq", "base", "cred", "pega"][f]; return d === "cred" ? D.sinal[r.dna.cred[0]].c : r.dna[d][0]; }, [id, f]);
        const l = await p.$$eval(".pecas button span", s => s.map(x => x.textContent)); assert.equal(l.length, 4, id + " fase " + f + ": " + l); assert.equal(new Set(l).size, 4, l.join("|")); assert(l.includes(t));
        if (f === 1) await p.click(`.pecas button:nth-child(${l.findIndex(x => x !== t) + 1})`);
        await p.click(`.pecas button:nth-child(${l.indexOf(t) + 1})`);
      }
      await p.click("#vai");
    }
    await joga(id);
  }
  async function joga(nome, max = 60) {
    for (let i = 0; i < max; i++) {
      const fim = await p.evaluate(() => { if (document.querySelector(".tfim")) return true; const s = document.querySelector("#seg"); if (s && !document.querySelector("#ret").hidden) { s.click(); return false; } const l = [...document.querySelectorAll(".arena .resp button, .arena .linhas button")].filter(x => !x.disabled); l[Math.floor(Math.random() * l.length)].click(); return false; });
      if (i === 1) await lado(nome); if (fim) return;
    }
    throw Error(nome + " não terminou");
  }
  const mapaOk = await p.evaluate(() => D.ordem.every(Estado.explorada)); assert(mapaOk, "ilhas exploradas");
  for (const m of ["treinoTipo('tri','T',10)", "treinoTipo('cred','C',10)", "auditoria(21)", "revisao()"]) { await p.evaluate(m); await joga(m, 120); }
  const nd = await p.evaluate(() => D.duelos.length); for (let i = 0; i < nd; i++) { await p.evaluate(i => jogaDuelo(D.duelos[i]), i); await joga("duelo " + i); }
  await p.evaluate(() => { for (const a of D.regimes) for (const c of D.regimes) if (a !== c) { const l = Banco.doDuelo(Banco.duelo(a.id, c.id)); if (l.length < 6 || l.some(x => !x.t || !Banco.pega(x.k))) throw Error("duelo " + a.id + c.id); } });
  for (const t of ["ce", "mc", "mix"]) { await p.evaluate("prova()"); await p.click(`[data-v=${t}]`); await p.click("[data-v='20']"); await p.click("#ini"); await lado("prova " + t); for (let i = 0; i < 20; i++) { if (i !== 4) await p.evaluate(() => { const l = document.querySelectorAll(".resp button"); l[Math.floor(Math.random() * l.length)].click(); }); await p.click("#prx"); } await p.click("#prx"); await p.waitForSelector(".gab li"); assert.equal(await p.$$eval(".gab li", l => l.length), 20); await lado("gabarito"); }
  await p.evaluate("relampago()"); for (let i = 0; i < 6; i++) { await p.evaluate(() => { const l = document.querySelector(".arena .resp button"); l && l.click(); }); await p.waitForTimeout(300); }
  await p.keyboard.press("Escape"); assert(await p.evaluate(() => document.querySelector("#jogo").hidden), "Esc fecha");
  for (const t of ["treinos", "quadro", "progresso", "mapa"]) { await p.evaluate(x => location.hash = x, t); await p.waitForTimeout(80); await lado(t); if (t === "quadro") for (const v of ["cancelas", "bases", "tabela", "comuns"]) { await p.click(`[data-v=${v}]`); await lado(v); } }
  // progresso: persiste, exporta, importa e soma
  const antes = await p.evaluate(() => [Estado.s.xp, Object.keys(Estado.s.box).length]); await p.reload(); assert.deepEqual(await p.evaluate(() => [Estado.s.xp, Object.keys(Estado.s.box).length]), antes, "progresso persiste");
  assert(await p.evaluate(() => { const c = Estado.exporta(), x = Estado.s.xp; Estado.zera(); if (Estado.s.xp) return false; return Estado.importa(c) && Estado.s.xp === x && !Estado.importa("lixo"); }), "exportar e importar");
  await p.screenshot({ path: process.env.FOTO || "/dev/null", type: "png" }).catch(() => 0);
  const st = await p.evaluate(() => localStorage.getItem("arquipelago-regimes-v1")); if (process.env.ESTADO) require("fs").writeFileSync(process.env.ESTADO, st);
  assert.deepEqual(erros, []); console.log("largura", W, "ok · pontos", antes[0], "· itens vistos", antes[1]); await b.close();
})().catch(e => { console.error("FALHOU", W, e.message); process.exit(1); });
