/* O que se mexe em cada ilha: veículos que dirigem de verdade, objetos com mola e a cancela.
   n = peças por nome; t = segundos; q(nome) = segundos desde o toque. Eixos: x direita, y para cima, z para quem olha. */
window.MOVE = (() => {
  const { sin, cos, PI, abs, min, max, floor, hypot, atan2, exp } = Math, TAU = PI * 2, frac = x => x - floor(x), cl = x => max(0, min(1, x)), E = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const { T } = Vivo, mola = Ator.mola, vira = Ator.volta;
  const boia = (v, t, a = .06, f = 1.1) => { if (!v) return; v.position.y = sin(t * f) * a; v.rotation.x = sin(t * f * .8) * .04; v.rotation.z = cos(t * f * .9) * .05; };
  /* pulo de objeto: encolhe, estica no ar, amassa na chegada e assenta */
  const pulo = (v, s, alt = .42) => { if (s > 1.25) { if (v.pul) { v.scale.set(1, 1, 1); v.pul = 0; } return; } v.pul = 1; const a = E(s / .14), u = cl((s - .14) / .5), h = 4 * u * (1 - u) * alt, d = s > .64 ? exp(-(s - .64) * 7) * cos((s - .64) * 24) : 0, y = s < .14 ? 1 - .16 * a : s < .64 ? 1 + .13 * sin(u * PI) - .16 * (1 - u) ** 6 : 1 - .15 * d; v.position.y += h; v.scale.set(1 / Math.sqrt(y), y, 1 / Math.sqrt(y)); v.rotation.y += E(u) * TAU; };
  const braco = (v, ang) => { if (v) v.rotation.z = -(ang - v.ang0) * PI / 180; };

  /* ---------- caminho fechado, medido em distância ---------- */
  function trilha(P) {
    const n = P.length, X = [], Z = []; for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) { const [a, b, c, d] = [-1, 0, 1, 2].map(j => P[(i + j + n) % n]), t = k / 8, f = m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3); X.push(f(0)); Z.push(f(1)); }
    const N = X.length, S = [0]; for (let i = 1; i <= N; i++) S.push(S[i - 1] + hypot(X[i % N] - X[i - 1], Z[i % N] - Z[i - 1])); const L = S[N];
    const em = s => { s = ((s % L) + L) % L; let a = 0, b = N; while (b - a > 1) { const m = a + b >> 1; if (S[m] <= s) a = m; else b = m; } const k = (s - S[a]) / (S[a + 1] - S[a] || 1); return [X[a] + (X[(a + 1) % N] - X[a]) * k, Z[a] + (Z[(a + 1) % N] - Z[a]) * k]; };
    return { L, em, perto(x, z) { let m = 1e9, r = 0; for (let i = 0; i < N; i++) { const d = hypot(X[i] - x, Z[i] - z); if (d < m) { m = d; r = S[i]; } } return r; } };
  }
  /* um veículo: roda gira pela distância, dianteira esterça pela curva, carroceria mergulha no freio e tomba na curva */
  class Veiculo {
    constructor(nos, nome, vmax) {
      const v = nos[nome]; this.nome = nome; this.b = v.base; this.v = v; this.c = nos[nome + "_c"]; this.e = this.b.scale.x; this.rodas = []; for (let i = 0; nos[`${nome}_r${i}`]; i++) { const r = nos[`${nome}_r${i}`]; r.rotation.order = "YXZ"; this.rodas.push({ v: r, r: r.base.position.y * this.e, x: r.base.position.x }); }
      const xs = this.rodas.map(r => r.x); this.xf = max(...xs) * this.e; this.xt = min(...xs) * this.e; this.vmax = vmax; this.vel = vmax * .7; this.acel = 0; this.gira = 0; this.est = 0; this.arf = { x: 0, v: 0 }; this.rol = { x: 0, v: 0 }; this.sus = { x: 0, v: 0 }; this.y0 = this.b.position.y; this.sem = this.xf * 37 % 7; this.meio = (max(...xs) - min(...xs)) * this.e / 2 + .32 * this.e;
    }
    /* empurra o veículo para a velocidade pedida, com arranque e freio humanos */
    acelera(alvo, dt) { const a = max(-1.9, min(.75, (alvo - this.vel) * 3.2)); this.acel += (a - this.acel) * (1 - exp(-dt * 9)); this.vel = max(0, this.vel + this.acel * dt); if (alvo <= 0 && this.vel < .012) { this.vel = 0; this.acel *= .5; } return this.vel * dt; }
    poe(x, z, yaw, curva, dt, liga = 1) {
      const b = this.b; b.position.set(x, this.y0, z); b.rotation.set(0, yaw, 0); this.gira += this.vel * dt; this.est += (max(-.62, min(.62, curva)) - this.est) * (1 - exp(-dt * 10)); for (const r of this.rodas) { r.v.rotation.z = -this.gira / r.r; if (r.x > 0) r.v.rotation.y = this.est; }
      if (dt > 0) { const lat = this.vel * this.vel * Math.tan(this.est) / (this.xf - this.xt); mola(this.arf, this.acel * .055, dt, 1.9, .28); mola(this.rol, lat * .30, dt, 1.7, .3); mola(this.sus, 0, dt, 2.6, .25); this.sus.v += (Math.random() - .5) * this.vel * dt * 1.6; } const T0 = Vivo.geral.uT.value; this.c.rotation.set(this.rol.x, 0, this.arf.x); this.c.position.y = this.sus.x + sin(T0 * 46 + this.sem) * .0014 * liga;
    }
  }
  /* quem dirige onde. casa = onde o veículo espera quando a câmera chega perto dele */
  const RUAS = {
    comb: { corte: [-3.9, 3.95], retas: [{ n: "caminhao", s: 1, v: .62, para: [[-.35, 3.4]] }, { n: "carro", s: -1, v: 1.05 }] },
    saude: { rota: "ambul", nos: [["ambul", 1.05], ["carroF", .5]], faixa: .3 }, imov: { rota: "carro0", nos: [["carro0", .95], ["carro1", .8], ["carro2", .9]], faixa: -.95 },
    coop: { rota: "trator", nos: [["trator", .42]] }, bar: { rota: "moto", nos: [["moto", .85]], faixa: .2, inclina: 1 },
    hotel: { rota: "carro", nos: [["carro", .8], ["carrob", .85]], faixa: -.2 }, dipl: { rota: "carro", nos: [["carro", .6], ["carrob", .75]], faixa: .3 },
    transp: { corte: [-3.9, 3.95], retas: [{ n: "onibus", s: 1, v: .95, para: [[.55, 3.8]] }, { n: "carro", s: -1, v: 1.1 }, { n: "trem", s: 1, v: .8, para: [[-.35, 4.2]] }] }
  };
  function transito(id, nos, H, mats) {
    const C = RUAS[id]; if (!C) return null; const vs = [], trava = {};
    if (C.retas) { const pl = [new T.Plane(new T.Vector3(1, 0, 0), -C.corte[0]), new T.Plane(new T.Vector3(-1, 0, 0), C.corte[1])]; for (const r of C.retas) if (nos[r.n]) { const v = new Veiculo(nos, r.n, r.v); v.reta = r; v.x = v.b.position.x * r.s; v.z = v.b.position.z; v.de = -4.0 - v.meio - .35; v.ate = 4.0 + v.meio + .35; v.casa = v.x; vs.push(v); const m = mats(r.n); m.clippingPlanes = pl; m.clipShadows = true; } }
    else if (H.rotas && H.rotas[C.rota]) { const tr = trilha(H.rotas[C.rota]); for (const [n, vm] of C.nos) if (nos[n]) { const v = new Veiculo(nos, n, vm); v.s = v.casa = tr.perto(v.b.position.x, v.b.position.z); v.tr = tr; vs.push(v); mats(n); } }
    return {
      vs, de: n => vs.find(v => v.nome === n), pressa(n) { const v = this.de(n); if (v) v.press = 2.2; },
      quadro(dt, foco, pedestre) {
        for (const v of vs) {
          let alvo = v.vmax * (v.press > 0 ? 1.7 : 1); v.press = max(0, (v.press || 0) - dt); if (v.press > 0 && !v.buz) v.sus.v = .5; const quer = foco === v.nome;
          if (v.reta) {
            const r = v.reta, brk = d => Math.sqrt(max(0, 2 * 1.05 * (d - .02))); let falta = 1e9; for (const [x, seg] of r.para || []) { const px = x * r.s, d = px - v.x; if (d > -.04 && d < 2.6 && !v.parou) { falta = min(falta, d); if (d < .05 && v.vel < .03) { v.esp = (v.esp || 0) + dt; if (v.esp > seg) { v.parou = 1; v.esp = 0; } } } } if (v.parou && v.x > 2.4) v.parou = 0;
            if (quer) { let d = v.casa - v.x; if (d < -.06) { d += v.ate - v.de; alvo *= 2.6; } falta = min(falta, max(0, d)); if (d > .06 && d < 1.2) v.parou = 1; } alvo = min(alvo, brk(falta) * 1.0); v.x += v.acelera(alvo, dt); if (v.x > v.ate) { v.x = v.de; v.parou = 0; } v.poe(v.x * r.s, v.z, r.s > 0 ? 0 : PI, 0, dt);
          } else {
            const tr = v.tr, L = tr.L, ad = (a, b) => ((b - a) % L + L) % L; let livre = 1e9; for (const o of vs) if (o !== v) livre = min(livre, ad(v.s, o.s) - o.meio - v.meio - .14); if (pedestre && C.faixa !== undefined) { for (const z of [1, -1]) { const p = tr.faixas || (tr.faixas = {}), k = z > 0 ? "a" : "b"; if (p[k] === undefined) { let m = 1e9; for (let i = 0; i < 260; i++) { const s = i / 260 * L, [x, zz] = tr.em(s), d = abs(x - C.faixa) + ((zz - vs[0].tr.em(0)[1]) * z < 0 ? 0 : 0); if (d < m && (k === "a" ? zz > tr.meioZ : zz < tr.meioZ)) { m = d; p[k] = s; } } } const d = ad(v.s, p[k]) - v.meio - .36; if (d < 1.6 && d > -.02 && pedestre(C.faixa)) livre = min(livre, max(0, d)); } }
            if (quer) { const d = ad(v.s, v.casa); livre = min(livre, d > L - .08 ? 0 : d); if (d > 2) alvo *= 1.7; }
            const [ax, az] = tr.em(v.s + v.xf), [bx, bz] = tr.em(v.s + v.xt), [cx, cz] = tr.em(v.s + v.xf + .10), yaw = atan2(-(az - bz), ax - bx), rumo = atan2(-(cz - az), cx - ax), [fx, fz] = tr.em(v.s + v.xf + .5), [gx, gz] = tr.em(v.s + v.xf + .62), adiante = abs(vira(atan2(-(gz - fz), gx - fx) - yaw)); alvo *= 1 - .42 * E(adiante / 1.1); alvo = min(alvo, Math.sqrt(max(0, 2 * .95 * (livre - .02)))); v.s = (v.s + v.acelera(alvo, dt)) % L;
            const k = -v.xt / (v.xf - v.xt); v.poe(bx + (ax - bx) * k, bz + (az - bz) * k, yaw, vira(rumo - yaw), dt); if (C.inclina) v.b.rotation.set(-v.est * min(1, v.vel) * .9, yaw, 0, "YXZ");
          }
        }
      }, prepara() { for (const v of vs) if (v.tr && v.tr.meioZ === undefined) { let a = 1e9, b = -1e9; for (let i = 0; i < 60; i++) { const z = v.tr.em(i / 60 * v.tr.L)[1]; a = min(a, z); b = max(b, z); } v.tr.meioZ = (a + b) / 2; } return this; }
    };
  }

  /* ---------- objetos de cada ilha ---------- */
  const M = {
    comb: (n, t, q) => { n.um.rotation.y = sin(t * .8) * .45; n.um.position.y = sin(t * 1.6) * .06; if (q("um") < 1.2) n.um.rotation.y += E(q("um") / 1.2) * TAU; const l = q("litros"); n.litros.scale.y = l < 2.4 ? (l < 1 ? 1 - E(l) * .85 : .15 + E((l - 1) / 1.4) * .85) : 1 + sin(t * 2) * .015; },
    fin: (n, t, q) => { n.cifrao.rotation.y = t * 1.2; boia(n.jangada, t, .08); const u = frac(t / 5) * 9; for (let i = 0; i < 6; i++) { const k = u - i * .55, v = n["m" + i]; v.position.y = k > 0 && k < 1 ? sin(k * PI) * .22 : 0; v.rotation.y = k > 0 && k < 1 ? E(k) * PI : 0; v.scale.y = q("m" + i) < 1.2 ? 1 + sin(q("m" + i) / 1.2 * PI) * .8 : 1 - (k > 1 && k < 1.5 ? sin((k - 1) * TAU) * .12 : 0); } n.seta.position.y = sin(t * 2.4) * .07; n.porco.rotation.z = sin(t * 1.7) * .05; n.porco.position.y = abs(sin(t * 1.7)) * .02; },
    saude: (n, t) => { const u = frac(t / 1.1), b = 1 + (exp(-((u - .08) ** 2) * 420) + .6 * exp(-((u - .28) ** 2) * 420)) * .10; n.cruz.scale.set(b, b, b); const f = sin(t * .37) > .2 ? 1 : 0; n.rabo.rotation.y = sin(t * (9 + f * 7)) * (.35 + f * .4); n.cao.rotation.y = sin(t * .9) * .16; n.cao.position.y = f * abs(sin(t * 6)) * .07; n.cao.rotation.z = f * sin(t * 6) * .05; },
    prog: (n, t, q) => { const s = q("roleta"), base = t * .35; n.roleta.rotation.z = -(s < 5 ? base + 26 * (1 - (1 - s / 5) ** 3) : base); n.bolas.rotation.y = t * 2.2; n.bolas.position.y = abs(sin(t * 4)) * .1; n.bolao.position.y = abs(sin(t * 3)) * .14; n.taca.rotation.y = t * .7; for (const i of [0, 1]) { const d = q("dado" + i), v = n["dado" + i]; if (d < 1.1) { const k = d / 1.1; v.position.y = abs(sin(k * PI * 2)) * .8 * (1 - k); v.rotation.x = (1 - k) * 9; v.rotation.z = (1 - k) * 7; } else v.rotation.x = v.rotation.z = 0; } },
    imov: (n, t) => { n.grua.rotation.y = sin(t * .3) * .95; const c = .34 * abs(sin(t * 2.2)); n.lam0.rotation.z = c; n.lam1.rotation.z = -c; if (n.beton) n.beton.rotation.y = t * 1.9; n.mala.position.y = max(0, sin(t * 2)) * .1; },
    coop: (n, t) => { n.roda.rotation.y = -t * .28; if (n.catav) n.catav.rotation.z = -t * 1.7 - sin(t * .4); if (n.galo) n.galo.rotation.y = sin(t * .5) * .7 + sin(t * 1.7) * .15; if (n.espanta) n.espanta.rotation.z = sin(t * 1.3) * .035; for (let i = 0; n["gal" + i]; i++) { const g = n["gal" + i], b = n["bico" + i], k = frac(t * .13 + i * .37), c = frac(t * .9 + i * .3); b.rotation.z = k < .45 ? -max(0, sin(c * PI * 2)) * 1.15 : sin(t * 3 + i) * .06; b.rotation.y = k > .6 ? (floor(t * 1.1 + i) % 3 - 1) * .6 : 0; g.position.x = sin(t * .16 + i * 2) * .22; g.rotation.y = sin(t * .23 + i) * .8; g.position.y = k > .92 ? sin((k - .92) / .08 * PI) * .10 : 0; } const u = frac(t / 6); n.mochila.position.y = u < .3 ? abs(sin(u / .3 * PI * 3)) * .24 : 0; n.mochila.position.x = u < .3 ? u / .3 * .7 : u < .9 ? .7 : .7 * (1 - E((u - .9) / .1)); },
    bar: (n, t) => { const b = sin(t * 2.2) * .03; n.burger.scale.set(1 - b, 1 + b, 1 - b); n.sol0.rotation.y = t * .1; n.sol1.rotation.y = -t * .1; n.sol0.rotation.z = sin(t * .9) * .025; n.sol1.rotation.z = sin(t * .8 + 1) * .025; const u = frac(t / 4); n.gorjeta.position.y = u < .25 ? (1 - E(u / .25)) * .7 : 0; n.garrafa.rotation.z = sin(t * 1.5) * .04; },
    hotel: (n, t, q) => { const s = q("roda"), th = t * .22 + (s < 4 ? 5 * (1 - (1 - s / 4) ** 3) : 5); n.roda.rotation.z = th; for (let i = 0; i < 10; i++) { const a = i * PI / 5; n["cab" + i].position.set(1.45 * (cos(a + th) - cos(a)), 1.45 * (sin(a + th) - sin(a)), 0); n["cab" + i].rotation.z = sin(t * 1.6 + i) * .08 + (s < 4 ? sin(s * 5 + i) * .25 * (1 - s / 4) : 0); } n.calendario.rotation.z = sin(t * 1.4) * .03; if (n.boia) { n.boia.position.set(sin(t * .3) * .22, sin(t * 1.7) * .012, cos(t * .23) * .10); n.boia.rotation.set(sin(t * 1.3) * .1, t * .2, cos(t * 1.1) * .1); } },
    transp: (n, t) => { if (n.ponteiro) n.ponteiro.rotation.z = -t * TAU / 12; aviao(n, t); boia(n.barca, t, .05, 1.2); const u = t * .16; n.barca.position.x = sin(u) * 1.15; n.barca.position.z += 0; n.barca.rotation.y = cos(u) > 0 ? 0 : 0; },
    agencia: (n, t) => { n.globo.rotation.y = t * .5; const v = n.aviao, a = t * .9; v.base.position.set(.1 + 1.25 * cos(a), 2.95 + .35 * sin(a), -1.4 + 1.25 * sin(-a)); v.base.rotation.set(-.35, a + PI / 2, .22 * cos(a), "YXZ"); n.maleta.rotation.z = sin(t * 1.3) * .035; const u = frac(t / 6); n.repasse.position.x = u < .2 ? -E(u / .2) * .25 : u < .8 ? -.25 : -.25 * (1 - E((u - .8) / .2)); },
    saf: (n, t) => { n.camisa.rotation.y = sin(t * 1.1) * .3; if (n.atleta) n.atleta.rotation.y = 0; },
    dipl: (n, t, q) => { n.espelho.rotation.y = sin(t * .9) * .4; const u = frac(t / 2.6); n.carimbo.position.y = u < .2 ? sin(u / .2 * PI) * .45 : u < .3 ? -sin((u - .2) * 10 * PI) * .012 : 0; if (q("espelho") < 1.4) n.espelho.rotation.y += E(q("espelho") / 1.4) * TAU; },
    centro: (n, t, q) => { n.livro.position.y = sin(t * 1.3) * .05 + .03; n.calendario.rotation.z = sin(t * 1.4) * .025; if (n.chafariz) { const k = .9 + .12 * sin(t * 2.1) + .04 * sin(t * 9); n.chafariz.scale.set(1, k, 1); n.chafariz.rotation.y = t * .3; } const s = q("porta"); n.porta.rotation.y = -(s < 4 ? E(cl(s * 1.6)) * 1.5 * (1 - E(cl((s - 3) / 1))) : max(0, sin(t * .5) - .8) * 1.6); }
  };
  /* turboélice em voo de oito: inclina para dentro da curva, sobe e desce, hélices sempre girando */
  function aviao(n, t) {
    const v = n.aviao, b = v.base, em = t => { const a = t * .34; return [1.1 + 2.7 * sin(a), 3.55 + .3 * sin(a * 2 + .6), -1.7 - 1.25 * sin(a * 2)]; }, [x, y, z] = em(t), [x1, y1, z1] = em(t + .06), [x2, , z2] = em(t + .5), yaw = atan2(-(z1 - z), x1 - x), y2 = atan2(-(z2 - em(t + .44)[2]), x2 - em(t + .44)[0]), h = hypot(x1 - x, z1 - z); b.position.set(x, y, z); b.rotation.set(max(-.75, min(.75, -vira(y2 - yaw) * 1.5)), yaw, atan2(y1 - y, h) * .9, "YZX"); b.scale.setScalar(.82); for (const i of [0, 1]) if (n["helice" + i]) n["helice" + i].rotation.x = t * 31;
  }
  /* Quem compra chega na cancela. est: no, yes, cond, ree. No "½", um passa e o seguinte não. */
  const ABERTO = 72, CICLO = 5.8;
  function cancela(car, arm, est, s, moeda, dt) {
    const c = floor(s / CICLO), u = s - c * CICLO, passa = est === "yes" || (est === "cond" && c % 2 === 0), b = car.b; if (c !== car.ci) { car.ci = c; car.zz = 4.55; car.vel = 1.15; car.arf.x = car.arf.v = 0; car.mo = { x: 0, v: 0 }; }
    /* braço com mola: abre com folga, fecha quicando no batente */
    const quer = passa ? (u > 1.75 && u < 4.35 ? ABERTO : 0) : 0; let ang = mola(car.mo, quer, dt || .016, quer ? 1.1 : 1.5, quer ? .55 : .7); if (ang < 0) { car.mo.x = ang = -ang * .4; car.mo.v = abs(car.mo.v) * .35; } if (!passa && u > 1.7 && u < 2.7) ang += abs(sin((u - 1.7) * PI * 2)) * 6 * (2.7 - u);
    let alvo; if (passa) alvo = u < 2.25 ? Math.sqrt(max(0, 1.9 * (car.zz - 3.32))) : 1.5; else alvo = u < 3.1 ? Math.sqrt(max(0, 1.9 * (car.zz - 3.32))) : -.72; let e = min(1, u * 4) * cl((CICLO - .25 - u) * 3);
    if (alvo >= 0) car.zz -= car.acelera(min(alvo, 1.5), dt || 0); else { car.vel = 0; const v = car.re = min(.72, (car.re || 0) + (dt || 0) * .8); car.zz += v * (dt || 0); car.gira -= v * (dt || 0) * 1; } if (alvo >= 0) car.re = 0;
    e *= cl((car.zz - 1.28) / .5); b.visible = e > .01; car.y0 = car.zz > 4.05 ? .40 : .5 + (car.zz < 3.2 ? .035 : 0); car.poe(1.95, car.zz, PI / 2, 0, dt || 0); b.scale.setScalar(max(.001, e * car.e)); braco(arm, ang);
    if (moeda) { const k = cl((u - 1.8) / 1.1); moeda.visible = est === "ree" && u > 1.8 && u < 3.4; moeda.position.set(3.1 - k * 1.1, 1.5 + sin(k * PI) * .9 - k * .3, 2.2 + k * 1.1); moeda.rotation.set(PI / 2, 0, u * 9); }
    return { passa, u, c };
  }
  return { M, aviao, pulo, braco, cancela, boia, frac, E, cl, ABERTO, Veiculo, transito, trilha, RUAS };
})();
