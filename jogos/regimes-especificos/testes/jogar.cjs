/* Joga cada modo até o fim, sem erro de script nem rolagem lateral, com as cenas 3D desligadas (o 3D tem teste próprio: cena.cjs).
   Uso: node testes/jogar.cjs [largura] [ilhas|modos|novos|tudo] */
const { chromium } = require("playwright"), assert = require("assert");
const serve = require("./serve.cjs"), W = +(process.argv[2] || 390), PARTE = process.argv[3] || "tudo", faz = x => PARTE === "tudo" || PARTE === x;
(async () => {
  const U = await serve();
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: W, height: 800 }, reducedMotion: "reduce" }), p = await ctx.newPage(), erros = [];
  p.setDefaultTimeout(5000); p.on("pageerror", e => erros.push(e.message)); p.on("console", m => m.type() === "error" && erros.push(m.text()));
  const lado = async n => { const o = await p.evaluate(() => [...document.querySelectorAll("body, #jogo")].map(e => e.scrollWidth - e.clientWidth)); if (!o.every(x => x <= 1)) throw Error(n + " rola para o lado: " + o + " " + await p.evaluate(() => [...document.querySelectorAll(document.querySelector("#jogo").hidden ? "#tela *" : "#jogo *")].filter(e => e.getBoundingClientRect().right > innerWidth + 1).slice(0, 4).map(e => e.tagName + "." + e.className + " " + e.textContent.slice(0, 40)).join(" | "))); };
  await p.addInitScript(() => { const k = "arquipelago-regimes-v1"; if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ v: 1, m: {}, box: {}, xp: 0, conf: {}, vis: {}, rec: {}, duel: {}, dias: {}, prova: [], cfg: { som: false, voz: false, vivo: false }, t: 0 })); });
  await p.goto(U); await lado("mapa");
  // todas as ilhas: explorar, reconstruir errando às vezes, perguntas
  const ordem = await p.evaluate(() => D.ordem);
  if (!faz("ilhas")) await p.evaluate(() => D.ordem.forEach(i => { Estado.s.vis[i] = ["fim"]; Estado.grava(); }));
  if (faz("ilhas")) for (const id of ordem) {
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
  if (faz("modos")) {
  for (const m of ["treinoTipo('lac','L',12)", "treinoTipo('porta','P',12)", "desafioTempo()", "treinoTipo('tri','T',10)", "treinoTipo('cred','C',10)", "auditoria(21)", "revisao()"]) { await p.evaluate(m); await joga(m, 120); }
  const nd = await p.evaluate(() => D.duelos.length); for (let i = 0; i < nd; i++) { await p.evaluate(i => jogaDuelo(D.duelos[i]), i); await joga("duelo " + i); }
  await p.evaluate(() => { for (const a of D.regimes) for (const c of D.regimes) if (a !== c) { const l = Banco.doDuelo(Banco.duelo(a.id, c.id)); if (l.length < 6 || l.some(x => !x.t || !Banco.pega(x.k))) throw Error("duelo " + a.id + c.id); } });
  for (const t of ["ce", "mc", "mix"]) { await p.evaluate("prova()"); await p.click(`[data-v=${t}]`); await p.click("#qt [data-v='20']"); await p.click("#ini"); await lado("prova " + t); for (let i = 0; i < 20; i++) { if (i !== 4) await p.evaluate(() => { const l = document.querySelectorAll(".resp button"); l[Math.floor(Math.random() * l.length)].click(); }); await p.click("#prx"); } await p.click("#prx"); await p.waitForSelector(".gab li"); assert.equal(await p.$$eval(".gab li", l => l.length), 20); await lado("gabarito"); }
  }
  if (faz("novos")) {
    const clica = s => p.evaluate(s => { const l = [...document.querySelectorAll(s)].filter(x => !x.disabled && x.offsetParent); if (!l.length) throw Error("sem botão " + s); l[Math.floor(Math.random() * l.length)].click(); }, s);
    for (const id of ordem) {                          // mergulho inteiro, nível por nível
      await p.evaluate(i => mergulhar(i), id); const n = await p.evaluate(i => D.fundo[i].length, id); assert(n <= 8, "recife só tem 8 varandas"); await clica("#vai");
      for (let i = 0; i < n; i++) { if (i === 1) await lado("mergulho " + id); await clica("#vai"); if (i === 1) await lado("baú " + id); await clica(".cartao .resp button"); assert(await p.$(".fb"), "retorno"); await clica("#vai"); }
      assert(await p.$(".trouxe"), "fim do mergulho " + id); assert(await p.evaluate(i => Estado.mergulhada(i), id));
    }
    for (const id of await p.evaluate(() => D.labs.map(l => l.id))) {   // bancadas: palpite, extremos de cada controle e nada quebrado
      await p.evaluate(i => abreLab(i), id); await clica(".pecas button"); await clica("#vai"); await lado("lab " + id);
      const ruim = await p.evaluate(i => {
        const L = D.labs.find(l => l.id === i), base = {}; L.campos.forEach(c => base[c.id] = c.v); const feitas = [0, 0, 0], ruins = [];
        const vals = c => c.ops ? c.ops.map(o => String(o[0])) : [c.min, c.v, +(c.min + Math.round((c.max - c.min) * .85 / c.passo) * c.passo).toFixed(2), c.max], tenta = (k, o) => { if (k === L.campos.length) { const x = L.conta(o, "#123456"); if (/NaN|undefined|Infinity/.test(JSON.stringify([x.cols, x.l]) ) || x.cols.some(c => c.itens.some(t => !(t.h >= 0) || t.h > 4.6))) ruins.push(JSON.stringify(o)); L.m.forEach((m, j) => m[1](o, x) && (feitas[j] = 1)); return; } for (const v of vals(L.campos[k])) tenta(k + 1, { ...o, [L.campos[k].id]: v }); };
        tenta(0, base); return [ruins.slice(0, 3), feitas];
      }, id); assert.deepEqual(ruim[0], [], "conta estranha em " + id); assert.deepEqual(ruim[1], [1, 1, 1], "missão impossível em " + id + ": " + ruim[1]);
    }
    for (const id of await p.evaluate(() => D.casos.map(c => c.id))) { await p.evaluate(i => jogaCaso(i), id); const n = await p.evaluate(i => D.casos.find(c => c.id === i).p.length, id); await clica("#vai"); for (let i = 0; i < n; i++) { if (!i) await lado("caso " + id); await clica(".pecas button"); await clica("#vai"); } assert(await p.$(".ficha"), "fim do caso " + id); }
    for (const id of await p.evaluate(() => D.baralhos.map(b => b.id))) { await p.evaluate(i => jogaBaralho(i), id); await lado("baralho"); for (let i = 0; i < 40 && !(await p.$(".tfim")); i++) { await p.evaluate(() => { const s = document.querySelector("#seg"); if (s) return s.click(); const l = [...document.querySelectorAll(".lados button")].filter(x => !x.disabled); l.length && l[Math.floor(Math.random() * 2)].click(); }); await p.waitForTimeout(720 / 3); } assert(await p.$(".tfim"), "fim do baralho " + id); }
    await p.evaluate(() => jogaBaralho("inc")); const bx = await (await p.$("#fr")).boundingBox(); await p.mouse.move(bx.x + bx.width / 2, bx.y + 60); await p.mouse.down(); await p.mouse.move(bx.x + bx.width / 2 + 140, bx.y + 60, { steps: 5 }); await p.mouse.up(); assert(await p.evaluate(() => document.querySelector(".lados .sim").disabled), "arrastar responde");
    await p.evaluate("linhaTempo()"); await lado("tempo"); for (let i = 0; i < 7; i++) { await p.click(`#ser button:nth-child(${i + 1})`); await p.click("#anos button:last-child"); assert.match(await p.textContent("#ano h2"), /^2033: /); }
    for (const t of ["escolheMergulho()", "laboratorio()", "casos()", "baralhos()"]) { await p.evaluate(t); await lado(t); }
    const chaves = await p.evaluate(() => Object.keys(Estado.s.box).filter(k => !k.startsWith("a:") && !Banco.pega(k))); assert.deepEqual(chaves, [], "revisão não acha a questão");
  }
  await p.evaluate("relampago()"); for (let i = 0; i < 6; i++) { await p.evaluate(() => { const l = document.querySelector(".arena .resp button"); l && l.click(); }); await p.waitForTimeout(300); }
  await p.keyboard.press("Escape"); assert(await p.evaluate(() => document.querySelector("#jogo").hidden), "Esc fecha");
  for (const t of ["treinos", "quadro", "progresso", "mapa"]) { await p.evaluate(x => location.hash = x, t); await p.waitForTimeout(80); await lado(t); if (t === "quadro") for (const v of ["cancelas", "bases", "tabela", "comuns"]) { await p.click(`[data-v=${v}]`); await lado(v); } }
  // progresso: persiste, exporta, importa e soma
  await p.waitForTimeout(500); const antes = await p.evaluate(() => [Estado.s.xp, Object.keys(Estado.s.box).length]); await p.reload(); const dep = await p.evaluate(() => [Estado.s.xp, Object.keys(Estado.s.box).length]); assert.equal(String(dep), String(antes));
  assert(await p.evaluate(() => { const c = Estado.exporta(), x = Estado.s.xp; Estado.zera(); if (Estado.s.xp) return false; return Estado.importa(c) && Estado.s.xp === x && !Estado.importa("lixo"); }), "exportar e importar");
  await p.screenshot({ path: process.env.FOTO || "/dev/null", type: "png" }).catch(() => 0);
  const st = await p.evaluate(() => localStorage.getItem("arquipelago-regimes-v1")); if (process.env.ESTADO) require("fs").writeFileSync(process.env.ESTADO, st);
  assert.deepEqual(erros, []); console.log("largura", W, PARTE, "ok · pontos", antes[0], "· itens vistos", antes[1]); await b.close();
})().catch(e => { console.error("FALHOU", W, e.message); process.exit(1); });
