/* Sons sintetizados na hora (sem arquivos) e leitura em voz alta opcional. */
window.Som = (() => {
  let c, saida; const ctx = () => { if (!c) { c = new (window.AudioContext || window.webkitAudioContext)(); saida = c.createDynamicsCompressor(); saida.connect(c.destination); } return c; };
  function nota(f, t = 0, d = .18, tipo = "triangle", v = .12) { const a = ctx(), o = a.createOscillator(), g = a.createGain(), i = a.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, i); g.gain.setValueAtTime(0, i); g.gain.linearRampToValueAtTime(v, i + .012); g.gain.exponentialRampToValueAtTime(.0008, i + d); o.connect(g).connect(saida); o.start(i); o.stop(i + d + .02); }
  function sopro(d = .4, f0 = 400, f1 = 1800, v = .06, t = 0) {
    const a = ctx(), i = a.currentTime + t, b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), x = b.getChannelData(0); for (let k = 0; k < x.length; k++) x[k] = (Math.random() * 2 - 1) * Math.sin(Math.PI * k / x.length);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); f.type = "bandpass"; f.Q.value = .9; f.frequency.setValueAtTime(f0, i); f.frequency.exponentialRampToValueAtTime(f1, i + d); g.gain.value = v; s.buffer = b; s.connect(f).connect(g).connect(saida); s.start(i);
  }
  const banco = {
    toque: () => nota(560, 0, .07, "sine", .06), voa: () => sopro(.7, 260, 900, .045), certo: () => { nota(659, 0, .16); nota(988, .09, .3); nota(1319, .17, .34, "sine", .06); }, errado: () => { nota(247, 0, .16, "sine", .13); nota(196, .12, .26, "sine", .12); },
    cristal: () => { [784, 988, 1175, 1568].forEach((f, i) => nota(f, i * .06, .5, "sine", .055)); sopro(.8, 700, 3200, .035); }, vitoria: () => [523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, i * .09, i > 2 ? .6 : .2)), tique: () => nota(1250, 0, .03, "square", .02), bloco: () => nota(180, 0, .09, "sine", .1)
  };
  return {
    toca(n) { if (!Estado.s.cfg.som) return; try { ctx().resume(); banco[n](); } catch (e) { /* navegador sem áudio */ } },
    fala(t, forca) { if (!(forca || Estado.s.cfg.voz) || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/\*\*|__/g, "").replace(/\bart\./g, "artigo").replace(/§/g, "parágrafo ")); u.lang = "pt-BR"; u.rate = 1.04; u.onstart = () => { if (window.Capi) Capi.voz = true; }; u.onend = u.onerror = () => { if (window.Capi) Capi.voz = false; }; speechSynthesis.speak(u); } catch (e) { /* sem voz */ } },
    cala() { if (window.Capi) Capi.voz = false; try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* sem voz */ } }
  };
})();
