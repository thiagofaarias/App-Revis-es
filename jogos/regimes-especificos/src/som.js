/* Sons sintetizados na hora (sem arquivos) e leitura em voz alta opcional. */
window.Som = (() => {
  let c;
  const ctx = () => (c = c || new (window.AudioContext || window.webkitAudioContext)());
  function nota(f, t = 0, d = .16, tipo = "triangle", v = .14) {
    const a = ctx(), o = a.createOscillator(), g = a.createGain(), i = a.currentTime + t;
    o.type = tipo; o.frequency.setValueAtTime(f, i);
    g.gain.setValueAtTime(0, i); g.gain.linearRampToValueAtTime(v, i + .012); g.gain.exponentialRampToValueAtTime(.0008, i + d);
    o.connect(g).connect(a.destination); o.start(i); o.stop(i + d + .02);
  }
  function sopro(d = .35, f0 = 500, f1 = 2400, v = .1) {
    const a = ctx(), b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / x.length);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = "bandpass"; f.Q.value = 1.2; f.frequency.setValueAtTime(f0, a.currentTime); f.frequency.exponentialRampToValueAtTime(f1, a.currentTime + d);
    g.gain.value = v; s.buffer = b; s.connect(f).connect(g).connect(a.destination); s.start();
  }
  const banco = {
    toque: () => nota(520, 0, .06, "sine", .07),
    certo: () => { nota(659, 0, .13); nota(988, .09, .24); },
    errado: () => { nota(233, 0, .16, "sine", .16); nota(185, .11, .24, "sine", .14); },
    pinta: () => { sopro(); nota(784, .16, .2, "sine", .07); },
    zoom: () => sopro(.3, 900, 350, .05),
    carimbo: () => { nota(92, 0, .16, "square", .16); sopro(.09, 1600, 300, .22); },
    vitoria: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * .1, i === 3 ? .5 : .16)),
    pulo: () => { nota(330, 0, .1, "sine", .1); nota(560, .07, .14, "sine", .09); },
    moeda: () => { nota(1319, 0, .07, "square", .04); nota(1760, .06, .22, "square", .035); },
    buzina: () => { nota(392, 0, .13, "sawtooth", .05); nota(494, 0, .13, "sawtooth", .04); nota(392, .19, .2, "sawtooth", .05); nota(494, .19, .2, "sawtooth", .04); },
    fala: () => [0, 1, 2, 3, 4].forEach(i => nota(250 + Math.random() * 170, i * .085, .08, "triangle", .06)),
    bolha: () => [420, 620, 900].forEach((f, i) => nota(f, i * .07, .09, "sine", .06)),
    mergulho: () => { sopro(.9, 1800, 160, .2); [300, 420, 560, 760].forEach((f, i) => nota(f, .5 + i * .09, .1, "sine", .05)); },
    bau: () => { nota(196, 0, .12, "square", .05); [784, 988, 1175].forEach((f, i) => nota(f, .14 + i * .08, .2, "triangle", .09)); },
    tique: () => nota(1200, 0, .03, "square", .03)
  };
  return {
    toca(n) { if (!Estado.s.cfg.som) return; try { ctx().resume(); banco[n](); } catch (e) { /* navegador sem áudio */ } },
    fala(t) {
      if (!Estado.s.cfg.voz || !window.speechSynthesis) return;
      try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "pt-BR"; u.rate = 1.05; speechSynthesis.speak(u); } catch (e) { /* sem voz */ }
    },
    cala() { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* sem voz */ } }
  };
})();
