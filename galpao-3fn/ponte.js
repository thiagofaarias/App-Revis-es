/* Ponte com o Portal de Estudos. Quando este jogo abre dentro do portal, recebe o que foi respondido lá e devolve cada resposta dada aqui,
   para as revisões ficarem num lugar só. Fora do portal não faz nada. */
(async () => {
  if (!window.claude || !claude.use) return; let embed = null; try { embed = await claude.use("embed"); } catch (e) { return; } if (!embed || !embed.input || !embed.emit) return;
  const foi = {}, CHAVE = /^[a-z]{1,2}:[\w.+-]{1,60}$/; let ligado = false, espera = null;
  function manda(tudo) {
    if (!ligado) return; const S = Estado.s, novas = Object.keys(S.box).filter(k => tudo || foi[k] !== String(S.box[k])), base = { de: "jogo-de-estudo", cen: S.cen || S.vis || {}, dias: S.dias || {}, ult: S.ult || null };
    for (let i = 0; i === 0 || i < novas.length; i += 150) { const box = {}; novas.slice(i, i + 150).forEach(k => { box[k] = S.box[k]; foi[k] = String(S.box[k]); }); try { embed.emit({ ...base, box }); } catch (e) { return; } }
  }
  function recebe(i) {
    if (!i || i.de !== "portal-de-estudos") return; ligado = true; let n = 0; const S = Estado.s, r = i.rev && typeof i.rev === "object" ? i.rev : {};
    for (const k in r) if (CHAVE.test(k) && Array.isArray(r[k]) && Revisao.maisNova(S.box[k], r[k])) { S.box[k] = r[k].slice(0, 7); n++; }
    if (n) Estado.grava(); else manda();
  }
  Estado.ouve(() => { if (ligado) { clearTimeout(espera); espera = setTimeout(manda, 250); } }); embed.onInput && embed.onInput(recebe); recebe(await embed.input());
  if (ligado) [600, 3000, 10000].forEach(t => setTimeout(() => manda(true), t));            // repete no começo, para o caso de o portal ainda não estar ouvindo
})();
