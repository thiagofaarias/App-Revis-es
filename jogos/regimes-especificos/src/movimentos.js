/* O que se mexe em cada ilha. n = peças por nome; t = segundos; q(nome) = segundos desde o toque.
   Eixos no navegador: x direita, y para cima, z para quem olha. */
window.MOVE = (() => {
  const { sin, cos, PI, abs, min, max, floor } = Math, TAU = PI * 2, frac = x => x - floor(x), E = x => x * x * (3 - 2 * x), cl = x => max(0, min(1, x));
  /* vai, vira, volta, vira */
  const vaivem = (v, t, amp, T, giro = 0) => { if (!v) return; const u = frac(t / T), a = u < .42 ? E(u / .42) : u < .5 ? 1 : u < .92 ? 1 - E((u - .5) / .42) : 0; v.position.x = a * amp; v.rotation.y = u < .42 ? 0 : u < .5 ? E((u - .42) / .08) * PI : u < .92 ? PI : PI + E((u - .92) / .08) * PI; v.rotation.z = giro * sin(t * 18); };
  const boia = (v, t, a = .06, f = 1.1) => { if (!v) return; v.position.y = sin(t * f) * a; v.rotation.x = sin(t * f * .8) * .04; v.rotation.z = cos(t * f * .9) * .05; };
  const gente = (n, t) => { for (let i = 0; n["pes" + i]; i++) { const v = n["pes" + i], u = frac(t * .22 + i * .37); v.position.y = u < .16 ? sin(u / .16 * PI) * .12 : 0; v.rotation.y = sin(t * .5 + i * 2) * .5; } };
  const volta = (v, t, T, dur, rx, rz) => { const u = frac(t / T) * T / dur, b = v.base; if (u >= 1) { b.position.copy(v.p0); b.quaternion.copy(v.q0); v.position.y = sin(t * 1.4) * .1; return; } const k = E(u), a = k * TAU; b.position.set(v.p0.x - rx * (1 - cos(a)), v.p0.y + sin(k * PI) * .7, v.p0.z + rz * sin(a)); b.rotation.set(0, 0, 0); const dx = -rx * sin(a), dz = rz * cos(a), peso = min(1, u * 6, (1 - u) * 6), y0 = v.y0; let y = Math.atan2(-dz, dx); if (y < y0 - PI) y += TAU; b.rotation.set(-.3 * peso, u < .15 ? y0 + (((y - y0 + PI * 3) % TAU) - PI) * E(u / .15) : u > .85 ? y0 + (((y - y0 + PI * 3) % TAU) - PI) * E((1 - u) / .15) : y, .12 * peso, "YXZ"); };
  const pulo = (v, s, alt = .45) => { if (s > 1) return; const k = s < .5 ? s / .5 : (s - .5) / .5, h = s < .5 ? alt : alt * .35; v.position.y += sin(k * PI) * h; v.rotation.y += E(s) * TAU; };
  const braco = (v, ang) => { if (v) v.rotation.z = -(ang - v.ang0) * PI / 180; };

  const M = {
    comb: (n, t, q) => { vaivem(n.caminhao, t, 4.1, 15); n.um.rotation.y = sin(t * .8) * .45; n.um.position.y = sin(t * 1.6) * .06; if (q("um") < 1.2) n.um.rotation.y += E(q("um") / 1.2) * TAU; const l = q("litros"); n.litros.scale.y = l < 2.4 ? (l < 1 ? 1 - E(l) * .85 : .15 + E((l - 1) / 1.4) * .85) : 1 + sin(t * 2) * .015; },
    fin: (n, t, q) => { n.cifrao.rotation.y = t * 1.2; boia(n.jangada, t, .08); const u = frac(t / 5) * 9; for (let i = 0; i < 6; i++) { const k = u - i * .55; n["m" + i].position.y = k > 0 && k < 1 ? sin(k * PI) * .22 : 0; n["m" + i].scale.y = q("m" + i) < 1.2 ? 1 + sin(q("m" + i) / 1.2 * PI) * .8 : 1; } n.seta.position.y = sin(t * 2.4) * .07; n.porco.rotation.z = sin(t * 1.7) * .05; },
    saude: (n, t) => { const b = 1 + max(0, sin(t * 3.4)) ** 6 * .12; n.cruz.scale.set(b, b, b); n.cao.rotation.y = sin(t * 5) * .1; n.cao.position.y = abs(sin(t * 2.6)) * .06; vaivem(n.carroF, t + 4, 1.5, 17); },
    prog: (n, t, q) => { const s = q("roleta"), base = t * .35; n.roleta.rotation.z = -(s < 5 ? base + 26 * (1 - (1 - s / 5) ** 3) : base); n.bolas.rotation.y = t * 2.2; n.bolas.position.y = abs(sin(t * 4)) * .1; n.bolao.position.y = abs(sin(t * 3)) * .14; n.taca.rotation.y = t * .7; for (const i of [0, 1]) { const d = q("dado" + i), v = n["dado" + i]; if (d < 1.1) { const k = d / 1.1; v.position.y = abs(sin(k * PI * 2)) * .8 * (1 - k); v.rotation.x = (1 - k) * 9; v.rotation.z = (1 - k) * 7; } else v.rotation.x = v.rotation.z = 0; } },
    imov: (n, t, q) => { n.grua.rotation.y = sin(t * .3) * .95; const c = .34 * abs(sin(t * 2.2)); n.lam0.rotation.z = c; n.lam1.rotation.z = -c; vaivem(n.carro0, t, 2.5, 11); vaivem(n.carro1, t + 5, 1.2, 14); n.mala.position.y = max(0, sin(t * 2)) * .1; },
    coop: (n, t) => { n.roda.rotation.y = -t * .28; vaivem(n.trator, t, 1.4, 12, .012); const u = frac(t / 6); n.mochila.position.y = u < .3 ? abs(sin(u / .3 * PI * 3)) * .28 : 0; n.mochila.position.x = u < .3 ? u / .3 * .8 : u < .9 ? .8 : .8 * (1 - (u - .9) / .1); },
    bar: (n, t) => { const b = sin(t * 2.2) * .03; n.burger.scale.set(1 - b, 1 + b, 1 - b); n.sol0.rotation.y = t * .3; n.sol1.rotation.y = -t * .3; const u = frac(t / 4); n.gorjeta.position.y = u < .25 ? (1 - E(u / .25)) * .7 : 0; n.garrafa.rotation.z = sin(t * 1.5) * .04; },
    hotel: (n, t, q) => { const s = q("roda"), th = t * .22 + (s < 4 ? 5 * (1 - (1 - s / 4) ** 3) : 5); n.roda.rotation.z = th; for (let i = 0; i < 10; i++) { const a = i * PI / 5; n["cab" + i].position.set(1.45 * (cos(a + th) - cos(a)), 1.45 * (sin(a + th) - sin(a)), 0); n["cab" + i].rotation.z = sin(t * 1.6 + i) * .08; } vaivem(n.carrinho, t, 1.1, 13); n.calendario.rotation.z = sin(t * 1.4) * .03; n.mala.position.y = max(0, sin(t * 1.8)) * .08; },
    transp: (n, t) => { vaivem(n.onibus, t, 3.0, 14); const u = frac(t / 12); n.trem.position.x = sin(u * TAU) * .55; n.trem.position.y = abs(sin(t * 9)) * .008; volta(n.aviao, t, 16, 8, 3.3, 3.2); boia(n.barca, t, .07); n.barca.position.x = sin(t * .25) * .7; },
    agencia: (n, t) => { n.globo.rotation.y = t * .5; const v = n.aviao, a = t * .9; v.base.position.set(.1 + 1.25 * cos(a), 2.95 + .35 * sin(a), -1.4 + 1.25 * sin(-a)); v.base.rotation.set(0, a + PI / 2, 0); n.maleta.rotation.z = sin(t * 1.3) * .035; const u = frac(t / 6); n.repasse.position.x = u < .2 ? -E(u / .2) * .25 : u < .8 ? -.25 : -.25 * (1 - E((u - .8) / .2)); },
    saf: (n, t, q) => { const u = frac(t / 3.2), k = u < .5 ? E(u * 2) : 1 - E(u * 2 - 1), s = q("bola"); n.bola.position.set(-.45 + k * .95, abs(sin(u * TAU)) * .45, .1 - k * .55); n.bola.rotation.z = -t * 5; if (s < 1.1) { n.bola.position.x = s / 1.1 * 1.3; n.bola.position.y = sin(s / 1.1 * PI) * .9; } n.camisa.rotation.y = sin(t * 1.1) * .3; n.atleta.rotation.y = t * .5; },
    dipl: (n, t, q) => { n.espelho.rotation.y = sin(t * .9) * .4; const u = frac(t / 2.6); n.carimbo.position.y = u < .2 ? sin(u / .2 * PI) * .45 : 0; vaivem(n.carro, t, 1.1, 15); if (q("espelho") < 1.4) n.espelho.rotation.y += E(q("espelho") / 1.4) * TAU; },
    centro: (n, t, q) => { n.livro.position.y = sin(t * 1.3) * .05 + .03; n.calendario.rotation.z = sin(t * 1.4) * .025; const s = q("porta"); n.porta.rotation.y = -(s < 4 ? E(cl(s * 1.6)) * 1.5 * (1 - E(cl((s - 3) / 1))) : max(0, sin(t * .5) - .8) * 1.6); }
  };
  /* Quem compra chega na cancela. est: no, yes, cond, ree. c = ciclo (no "½", um passa e o seguinte não). */
  const ABERTO = 68;
  function cancela(carro, arm, est, s, moeda) {
    const c = floor(s / 5.2), u = s - c * 5.2, passa = est === "yes" || (est === "cond" && c % 2 === 0), fim = 5.2;
    carro.visible = u < fim - .25; carro.position.set(1.95, .5, 0); carro.rotation.set(0, PI / 2, 0);
    const chega = E(cl(u / 1.3)); let z = 4.35 - chega * 1.05, ang = 0, e = min(1, u * 4);
    if (passa) { ang = ABERTO * E(cl((u - 1.5) / .5)) * (1 - E(cl((u - 3.9) / .6))); z -= E(cl((u - 2.1) / 2)) * 3.6; e = min(e, cl((fim - .4 - u) * 2.5)); }
    else { ang = u > 1.5 && u < 2.4 ? abs(sin((u - 1.5) / .9 * PI * 2)) * 9 : 0; carro.position.x += u > 1.6 && u < 2.3 ? sin(u * 40) * .02 : 0; z += E(cl((u - 2.8) / 1.6)) * 1.3; e = min(e, cl((fim - .5 - u) * 2.5)); }
    carro.position.z = z; carro.position.y = z > 4.0 ? .4 : .5; carro.scale.setScalar(max(.001, e)); braco(arm, ang);
    if (moeda) { const k = cl((u - 1.8) / 1.1); moeda.visible = est === "ree" && u > 1.8 && u < 3.4; moeda.position.set(3.1 - k * 1.1, 1.5 + sin(k * PI) * .9 - k * .3, 2.2 + k * 1.1); moeda.rotation.set(PI / 2, 0, u * 9); }
    return { passa, u };
  }
  return { M, gente, pulo, braco, cancela, boia, frac, E, cl, ABERTO };
})();
