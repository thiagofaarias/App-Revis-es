/* Personagens articulados. Um esqueleto só para pessoas e Capi: os pés travam no chão enquanto apoiam,
   os braços alcançam o ponto pedido (cinemática inversa), a cabeça e os olhos acompanham um alvo, e cabelo e orelhas reagem por mola.
   Medidas em "alturas do personagem": x para a direita de quem olha, y para cima, z para a frente dele. */
window.Ator = (() => {
  const { T, V, lim, mix, suave } = Vivo, { sin, cos, abs, max, min, PI, hypot, atan2, sqrt, exp, random } = Math, TAU = PI * 2;
  const Y = V(0, 1, 0), quat = () => new T.Quaternion(), frac = x => x - Math.floor(x), pico = (x, a, b) => suave(lim((x - a) / (b - a), 0, 1));
  const volta = a => { a = (a + PI) % TAU; return (a < 0 ? a + TAU : a) - PI; }, LADOS = [["D", 1], ["E", -1]];
  const v1 = V(0, 0, 0), v2 = V(0, 0, 0), v3 = V(0, 0, 0), v4 = V(0, 0, 0), q1 = quat(), q2 = quat(), q3 = quat(), e1 = new T.Euler(0, 0, 0, "YXZ"), m1 = new T.Matrix4();
  const giro = (q, x, y, z) => q.setFromEuler(e1.set(x, y, z, "YXZ"));
  /* mola amortecida: valor que persegue o alvo, passa um pouco e assenta */
  const mola = (s, alvo, dt, f = 3, z = .45) => { const w = f * TAU, n = max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { s.v += (w * w * (alvo - s.x) - 2 * z * w * s.v) * h; s.x += s.v * h; } return s.x; };
  /* duas partes de comprimento a e b de O até A, dobrando para o lado de P. Devolve as direções em d1 e d2. */
  function ik(O, A, a, b, P, d1, d2) {
    v1.subVectors(A, O); let d = v1.length() || 1e-4; const lm = (a + b) * .9985; v1.divideScalar(d); d = lim(d, abs(a - b) * 1.05, lm);
    const ca = lim((a * a + d * d - b * b) / (2 * a * d), -1, 1), h = a * sqrt(max(0, 1 - ca * ca)); v2.copy(P).addScaledVector(v1, -P.dot(v1)); if (v2.lengthSq() < 1e-8) v2.set(0, 0, 1); v2.normalize();
    v3.copy(v1).multiplyScalar(a * ca).addScaledVector(v2, h); d2.copy(v1).multiplyScalar(d).sub(v3).divideScalar(b).normalize(); d1.copy(v3).divideScalar(a).normalize();
  }

  /* ---------- gestos: cada um diz onde as mãos ficam, para onde a palma olha e o que o tronco faz ----------
     s = segundos no gesto, B = pose que está sendo montada, o = opções. Mãos em coordenadas do corpo (y a partir do chão). */
  const mao = (B, l, x, y, z, px, py, pz, dx, dy, dz) => { const m = B[l]; m.on = 1; m.p.set(x, y, z); if (px !== undefined) { m.palma.set(px, py, pz); m.temP = 1; } else m.temP = 0; if (dx !== undefined) { m.dedo.set(dx, dy, dz); m.temD = 1; } else m.temD = 0; return m; };
  const GESTOS = {
    acena(s, B) { const k = sin(s * 9.5); mao(B, "D", .275 + k * .035, .755 - abs(k) * .01, .085, .1, .1, 1, k * .55 + .1, 1, .08); B.cab[2] -= .1 + sin(s * 2) * .03; B.tro[2] += .05; B.cara.riso = 1; B.pd.D = [1.1, .1, -.6]; },
    aponta(s, B, o) { const k = pico(s, 0, .28), r = sin(max(0, s - .28) * 14) * exp(-max(0, s - .28) * 5) * .03; const l = o.lado || "D", sg = l === "D" ? 1 : -1, a = o.dir || [.75 * sg, .15, .65]; mao(B, l, sg * .09 + a[0] * (.24 * k + r), .575 + a[1] * .26 * k, .02 + a[2] * (.24 * k + r), -.2 * sg, -1, 0, a[0], a[1], a[2]); B.tro[1] += .16 * sg * k; },
    fala(s, B, o) { const f = o.f || 0, a = sin(s * 2.3 + f), b = sin(s * 3.7 + 1.3 + f), c = max(0, sin(s * 1.1 + f)); mao(B, "D", .17 + a * .035, .50 + c * .075 + b * .012, .155 + b * .02, -.35, .75, .5, .15, .25, 1); mao(B, "E", -.165 - b * .03, .47 + max(0, -a) * .06, .145, .35, .7, .5, -.1, .2, 1); B.cab[0] += sin(s * 4.6 + f) * .045; B.cab[2] += a * .05; B.cara.voz = .35 + .65 * abs(sin(s * 8.3 + f) * sin(s * 3.1 + f * 2)); },
    escuta(s, B) { mao(B, "D", .035, .435, .135, -1, 0, .1, -.7, -.4, .4); mao(B, "E", -.035, .425, .14, 1, 0, .1, .7, -.4, .4); B.cab[0] += max(0, sin(s * 3.2)) * .13 * (sin(s * .8) > 0 ? 1 : 0); B.cab[2] += .06; },
    empurra(s, B) { mao(B, "D", .115, .50, .245, 0, -1, .2, 0, .1, 1); mao(B, "E", -.115, .50, .245, 0, -1, .2, 0, .1, 1); B.tro[0] += .14; B.cab[0] -= .1; },
    leva(s, B) { mao(B, "E", -.17, .40, -.12, 0, 0, -1, -.1, -1, -.2); B.pd.E = [-.5, -.2, -1]; },
    continencia(s, B) { const k = pico(s, 0, .3); mao(B, "D", .125 * k + .2 * (1 - k), .855 * k + .5 * (1 - k), .135, 0, -.8, .3, -.8, .5, .1); B.pd.D = [1, .1, .1]; B.cab[0] -= .05; B.cara.serio = 1; },
    ciranda(s, B, o) { const k = sin(s * 3.2 + (o.f || 0)); mao(B, "D", .315, .485 + k * .035, .045, 0, 0, -1, 1, -.25, .05); mao(B, "E", -.315, .485 + k * .035, .045, 0, 0, 1, -1, -.25, .05); B.cab[2] += sin(s * 1.6) * .06; B.qua[1] += abs(k) * .006; B.cara.riso = 1; },
    guidao(s, B) { mao(B, "D", .155, .505, .225, 0, -1, .2, .1, -.1, 1); mao(B, "E", -.155, .505, .225, 0, -1, .2, -.1, -.1, 1); B.tro[0] += .16; B.cab[0] -= .14; B.pd.D = [1, -.5, -.3]; B.pd.E = [-1, -.5, -.3]; },
    pensa(s, B) { mao(B, "D", .045, .672 + sin(s * 2.4) * .006, .152, -.3, .6, -.7, -.35, 1, .1); mao(B, "E", .02, .475, .15, 0, .9, -.4, 1, 0, .2); B.cab[0] -= .1 + sin(s * .9) * .04; B.cab[2] += .13; B.cab[1] += .18; B.olho[1] += .9; B.olho[0] += .6; B.cara.sobr = [.7, .1]; B.cara.serio = 1; B.pd.E = [-.5, -1, .2]; },
    comemora(s, B) { const k = sin(s * 11), l = cos(s * 11); mao(B, "D", .225 + k * .02, .79 + l * .03, .055, -1, 0, .3, -.1, 1, .1); mao(B, "E", -.225 + k * .02, .79 - l * .03, .055, 1, 0, .3, .1, 1, .1); B.cab[0] -= .16; B.tro[0] -= .06; B.cara.riso = 1; B.cara.voz = .8; B.cara.sobr = [1, 1]; B.pd.D = [1, 0, .1]; B.pd.E = [-1, 0, .1]; },
    ops(s, B) { const k = exp(-s * 1.2) * sin(s * 13); mao(B, "D", .185, .765, .075, -.9, -.2, .1, -.45, .9, .05); mao(B, "E", -.185, .765, .075, .9, -.2, .1, .45, .9, .05); B.cab[1] += k * .3; B.cab[0] += .1; B.tro[0] += .07; B.cara.triste = 1; B.cara.sobr = [1, 1]; B.pd.D = [1, .2, .35]; B.pd.E = [-1, .2, .35]; },
    palmas(s, B) { const k = abs(sin(s * 10.5)), a = .018 + k * .075; mao(B, "D", a, .60, .175, -1, 0, .1, -.15, .8, .6); mao(B, "E", -a, .592, .175, 1, 0, .1, .15, .8, .6); B.cara.riso = 1; B.cab[0] += k * .03; },
    digita(s, B) { mao(B, "D", .062 + sin(s * 7) * .018, .485 + abs(sin(s * 11)) * .014, .195, 0, -1, .1, -.1, -.15, 1); mao(B, "E", -.062 + sin(s * 6 + 1) * .018, .485 + abs(sin(s * 11 + 1.6)) * .014, .195, 0, -1, .1, .1, -.15, 1); B.cab[0] += .24; B.tro[0] += .05; },
    carimba(s, B) { const u = frac(s / 1.35), y = u < .42 ? suave(u / .42) : u < .52 ? 1 - ((u - .42) / .1) ** 2 : u < .66 ? -.0 : 0, r = u > .52 ? exp(-(u - .52) * 22) * sin((u - .52) * 60) * .02 : 0; mao(B, "D", .07, .462 + y * .19 + r, .20 - y * .025, 0, -1, .05, -.1, -.1, 1); mao(B, "E", -.09, .455, .19, 0, -1, .1, .3, -.1, 1); B.cab[0] += .26 - y * .12; B.tro[0] += .09 - y * .07; },
    escreve(s, B) { mao(B, "E", -.07, .505, .165, .2, 1, -.25, .5, .1, .8); mao(B, "D", .035 + sin(s * 7.5) * .018 + frac(s * .4) * .03, .565 + sin(s * 15) * .006 - Math.floor(s * .4 % 4) * .008, .175, -.35, -.8, .1, -.45, -.35, .8); B.cab[0] += .27; B.cab[2] -= .05; },
    segura(s, B) { mao(B, "E", -.10, .47, .155, .2, .9, -.3, .5, .2, .8); },
    carrega(s, B) { mao(B, "D", .098, .455, .165, -1, .15, 0, -.15, .1, 1); mao(B, "E", -.098, .455, .165, 1, .15, 0, .15, .1, 1); B.tro[0] -= .06; },
    bandeja(s, B) { mao(B, "E", -.175, .60 + sin(s * 2.2) * .004, .13, 0, 1, -.05, -.15, .1, 1); B.pd.E = [-.6, -1, .1]; },
    serve(s, B) { mao(B, "E", -.12, .55, .19, 0, 1, 0, .2, .05, 1); const k = suave(.5 - .5 * cos(s * 2.6)); mao(B, "D", mix(.02, .19, k), .60 - k * .07, .21 + k * .03, -.2, -1, 0, .1, -.1, 1); B.tro[0] += .1; B.cara.riso = 1; },
    celular(s, B) { mao(B, "D", .05, .585, .16, -.15, .55, -.8, -.25, .7, .55); if (s % 3 < 1.6) mao(B, "E", .0 + sin(s * 6) * .012, .60 + cos(s * 5) * .012, .19, 0, -.4, -1, .4, .5, .4); B.cab[0] += .3; B.cab[1] += .06; },
    telefona(s, B) { mao(B, "D", .165, .755, .055, -1, 0, .2, -.2, 1, .1); B.cab[2] -= .12; B.cara.voz = abs(sin(s * 7) * sin(s * 2.3)); B.pd.D = [1, -.6, .2]; },
    foto(s, B) { const k = pico(s, 0, .4); mao(B, "D", .062, .66 + .10 * k, .185, -.6, 0, -.6, -.3, .8, .2); mao(B, "E", -.062, .66 + .10 * k, .185, .6, 0, -.6, .3, .8, .2); B.cab[0] += .04; B.tro[0] += .07; B.pd.D = [1, -.7, 0]; B.pd.E = [-1, -.7, 0]; },
    cumprimenta(s, B) { const k = pico(s, 0, .35); mao(B, "D", .04, .47 + sin(s * 10) * .022 * k, .13 + .14 * k, -1, 0, 0, 0, .1, 1); B.tro[0] += .07 * k; B.cara.riso = 1; },
    reverencia(s, B) { const k = sin(min(1, s / 1.7) * PI); mao(B, "D", .03, .47, .15, 0, .1, -1, -.9, 0, .1); mao(B, "E", -.05, .45, -.13, 0, 0, 1, .9, 0, 0); B.tro[0] += .55 * k; B.cab[0] += .25 * k; },
    enxada(s, B) { const u = frac(s / 1.7), y = u < .5 ? suave(u / .5) : u < .64 ? 1 - ((u - .5) / .14) ** 2 : 0, r = u > .64 ? exp(-(u - .64) * 16) * sin((u - .64) * 50) * .02 : 0; mao(B, "D", .07, .50 + y * .30 + r, .19 - y * .05, -.9, 0, -.2, -.2, -.45 - y * .4, .8 - y * .9); mao(B, "E", -.02, .44 + y * .28 + r, .17 - y * .03, .9, 0, -.2, .3, -.4, .7); B.tro[0] += .24 - y * .32; B.cab[0] += .16 - y * .1; B.qua[1] -= (1 - y) * .012; },
    abastece(s, B) { mao(B, "D", .085, .43, .235, -.6, .2, 0, -.1, -.2, 1); mao(B, "E", -.12, .44, .02, .2, 0, 1, .7, -.3, .4); B.tro[0] += .07; B.cab[0] += .16; },
    chuta(s, B, o) { const u = lim(s / .85, 0, 1), tras = pico(u, 0, .32) * (1 - pico(u, .36, .5)), fr = pico(u, .36, .52) * (1 - pico(u, .68, 1)); B.pe = { l: "D", z: -.15 * tras + .235 * fr, y: .075 * tras + .125 * fr + .02 * sin(u * PI), a: .9 * tras - .35 * fr }; B.tro[0] += .1 * tras - .16 * fr; B.tro[1] += .25 * tras - .3 * fr; B.qua[1] -= .012; mao(B, "E", -.2 - .06 * fr, .52 + .13 * tras, .05 + .15 * tras - .05 * fr); mao(B, "D", .22, .50 + .06 * fr, -.02 - .14 * fr); },
    joga(s, B) { const u = lim(s / 1.5, 0, 1), k = pico(u, .55, .68); mao(B, "D", mix(.13 + sin(s * 26) * .012, .15, k), mix(.76 + cos(s * 26) * .012, .53, k), mix(.09, .29, k), 0, -k, 1 - k, -.1, 1 - k * 1.4, .3 + k); B.tro[1] += mix(.18, -.2, k); B.tro[0] += .12 * k; B.cara.riso = 1; },
    puxa(s, B) { mao(B, "D", .155, .40, -.115, -1, 0, 0, 0, -.7, -.6); B.tro[0] += .04; },
    pasta(s, B) { mao(B, "D", .155, .338, .01, -1, 0, 0, .05, -1, .02); },
    relogio(s, B) { mao(B, "E", .0, .575, .155, 0, -.5, -.6, 1, .12, .1); B.cab[0] += .26; B.cab[1] -= .08; B.pd.E = [-1, -.2, .3]; },
    espera(s, B) { mao(B, "D", .062, .47, -.115, 0, 0, 1, -.9, -.3, -.1); mao(B, "E", -.062, .47, -.115, 0, 0, 1, .9, -.3, -.1); B.cab[1] += sin(s * .7) * .3; B.pd.D = [1, 0, -.4]; B.pd.E = [-1, 0, -.4]; },
    cintura(s, B) { mao(B, "D", .125, .415, .03, -.6, 0, -.6, -.6, -.4, .5); mao(B, "E", -.125, .415, .03, .6, 0, -.6, .6, -.4, .5); B.pd.D = [1, .1, -.25]; B.pd.E = [-1, .1, -.25]; },
    cruza(s, B) { mao(B, "D", -.065, .535, .12, 0, 0, -1, -1, .1, .1); mao(B, "E", .06, .505, .125, 0, 0, -1, 1, .15, .1); B.pd.D = [1, -.35, .5]; B.pd.E = [-1, -.35, .5]; B.cara.sobr = [.2, .6]; },
    volante(s, B) { const k = sin(s * 1.7) * .02; mao(B, "D", .075, .52 + k, .205, -.6, -.5, 0, -.3, .6, .6); mao(B, "E", -.075, .52 - k, .205, .6, -.5, 0, .3, .6, .6); },
    come(s, B) { const k = suave(.5 - .5 * cos(s * 2.1)); mao(B, "D", mix(.09, .035, k), mix(.47, .70, k), mix(.20, .165, k), -.2, .5, -.8, -.3, .4 + k, .5); mao(B, "E", -.09, .46, .19, .2, -.9, 0, .2, 0, 1); B.cab[0] += .1 + k * .06; B.cara.voz = (1 - k) * abs(sin(s * 9)) * .5; },
    brinda(s, B) { const k = pico(s % 3.2, .2, .7) * (1 - pico(s % 3.2, 1.2, 1.8)); mao(B, "D", mix(.11, .10, k), mix(.47, .66, k), mix(.17, .25, k), -.9, 0, .1, -.1, .9, .4); B.cara.riso = 1; B.cab[0] -= .05 * k; },
    ventila(s, B) { mao(B, "D", .10 + sin(s * 12) * .03, .70, .16, -.5, 0, -.9, -.3, .9, .1); B.cab[2] += sin(s * 1.2) * .06; },
    regente(s, B) { const a = sin(s * 5.2), b = cos(s * 5.2); mao(B, "D", .19 + a * .06, .66 + abs(b) * .09, .16, 0, -.7, .6, .1, .5, 1); mao(B, "E", -.19 - a * .06, .66 + abs(b) * .09, .16, 0, -.7, .6, -.1, .5, 1); B.cara.riso = 1; },
    dança(s, B) { const a = sin(s * 6), b = sin(s * 12); mao(B, "D", .2, .62 + a * .12, .1, -.5, 0, .8, .1, 1, .2); mao(B, "E", -.2, .62 - a * .12, .1, .5, 0, .8, -.1, 1, .2); B.qua[0] += a * .025; B.qua[1] -= abs(b) * .012; B.tro[2] += a * .13; B.cab[2] -= a * .16; B.cara.riso = 1; },
    nada(s, B, o) { const f = o.vel || 1, a = sin(s * 3.2 * f); mao(B, "D", .30 + a * .05, .62 + a * .03, .10 - a * .13, 0, -a * .4, -1, .9, .1, .3); mao(B, "E", -.30 - a * .05, .62 + a * .03, .10 - a * .13, 0, -a * .4, -1, -.9, .1, .3); B.nada = 1; }
  };

  const novaPose = () => { const m = () => ({ on: 0, w: 0, p: V(0, 0, 0), palma: V(0, 0, 0), dedo: V(0, 0, 0), temP: 0, temD: 0 }); return { D: m(), E: m(), pd: {}, tro: [0, 0, 0], cab: [0, 0, 0], qua: [0, 0, 0], olho: [0, 0], cara: {}, pe: null }; };
  const limpaPose = B => { B.D.on = B.E.on = B.D.cru = B.E.cru = 0; B.pd = {}; B.tro.fill(0); B.cab.fill(0); B.qua.fill(0); B.olho.fill(0); B.cara = {}; B.pe = null; B.nada = 0; return B; };

  class Ator {
    /* E: esqueleto { ossos:[[nome, pai, [x,y,z]]] }; geo: geometria já montada; mat: material */
    constructor(E, geo, mat, o = {}) {
      const g = this.g = new T.Group(); this.esc = o.esc || 1; g.scale.setScalar(this.esc); this.o = {}; this.r = {}; this.opt = o; const lista = [];
      E.ossos.forEach(([n, p, v]) => { const b = new T.Bone(); b.name = n; this.r[n] = V(...v); if (p >= 0) { b.position.copy(this.r[n]).sub(this.r[E.ossos[p][0]]); lista[p].add(b); } b.p0 = b.position.clone(); lista.push(b); this.o[n] = b; });
      g.add(lista[0]); g.updateMatrixWorld(true); this.esq = new T.Skeleton(lista, lista.map(b => new T.Matrix4().makeTranslation(-this.r[b.name].x, -this.r[b.name].y, -this.r[b.name].z)));
      this.malhas = []; (Array.isArray(geo) ? geo : [geo]).forEach((G, i) => this.veste(G, Array.isArray(mat) ? mat[i] : mat));
      const c = (a, b) => this.r[a].distanceTo(this.r[b]), d = (a, b) => V(0, 0, 0).subVectors(this.r[b], this.r[a]).normalize();
      this.m = {}; for (const [l] of LADOS) this.m[l] = { a: c("braco" + l, "ante" + l), b: c("ante" + l, "mao" + l), da: d("braco" + l, "ante" + l), db: d("ante" + l, "mao" + l), c: c("coxa" + l, "canela" + l), e: c("canela" + l, "pe" + l), dc: d("coxa" + l, "canela" + l), de: d("canela" + l, "pe" + l), qa: quat(), qb: quat(), qm: quat(), v: V(0, 0, 0) };
      for (const [l, s] of LADOS) { const m = this.m[l], lat = V(0, 0, 1), nor = V(0, 0, 0).crossVectors(m.db, lat).multiplyScalar(s); m.base = new T.Matrix4().makeBasis(m.db, nor.normalize(), V(0, 0, 0).crossVectors(m.db, nor)).invert(); }
      this.ank = this.r.peD.y; this.larg = this.r.peD.x; this.H0 = this.r.quadril.y; this.passo = o.passo || 1;
      this.p = V(0, 0, 0); this.dir = 0; this.v = 0; this.vx = 0; this.vz = 0; this.gir = 0; this.fase = random(); this.alto = 0; this.pel = V(0, 0, 0); this.pelv = { x: 0, v: 0 }; this.acel = 0; this.t = random() * 50; this.piso = null; this.sem = random() * 100;
      this.pes = { D: { x: 0, z: 0, y: 0, a: 0, yaw: 0, u: 1, bal: 0, s: 1 }, E: { x: 0, z: 0, y: 0, a: 0, yaw: 0, u: 1, bal: 0, s: 1 } };
      this.pose = novaPose(); this.ges = []; this.cab = { y: { x: 0, v: 0 }, p: { x: 0, v: 0 }, r: { x: 0, v: 0 } }; this.oi = { x: 0, y: 0, tx: 0, ty: 0, t: 0 }; this.pisca = 1 + random() * 3; this.pk = 0; this.mk = {}; this.humor = o.humor || "calmo"; this.est = { x: 1, v: 0 };
      this.rab = { x: { x: 0, v: 0 }, z: { x: 0, v: 0 }, u: V(0, 0, 0), vv: V(0, 0, 0), ok: 0 }; this.sent = 0; this.fila = null; this.i = 0; this.q0 = quat(); this.cara = { riso: 0, voz: 0, triste: 0, serio: 0, s0: 0, s1: 0 };
      g.ator = this;
    }
    veste(G, mat) { const m = new T.SkinnedMesh(G, mat); m.castShadow = m.receiveShadow = true; m.bind(this.esq, new T.Matrix4()); m.boundingSphere = new T.Sphere(V(0, .55, 0), 1.1); m.raycast = (r, L) => { cx1.min.set(-.24, 0, -.24); cx1.max.set(.24, 1.08, .24); m1.copy(m.matrixWorld).invert(); rl.copy(r.ray).applyMatrix4(m1); if (rl.intersectBox(cx1, v4)) { v4.applyMatrix4(m.matrixWorld); L.push({ distance: r.ray.origin.distanceTo(v4), point: v4.clone(), object: m }); } }; m.no = this.opt.nome; this.g.add(m); this.malhas.push(m); return m; }
    poe(x, y, z, dir = 0) { this.p.set(x, y, z); this.dir = dir; for (const [l, s] of LADOS) { const f = this.pes[l], a = this.larg * s * this.esc; f.x = x + cos(dir) * a; f.z = z - sin(dir) * a; f.yaw = dir; f.bal = 0; f.u = 1; f.y = 0; f.a = 0; } this.v = this.vx = this.vz = 0; return this; }
    /* toca um gesto por `seg` segundos (0 = até trocar) */
    gesto(n) { return this.gestos && this.gestos[n] || GESTOS[n]; }
    faz(n, seg = 0, o = {}) { if (!this.gesto(n)) return this; const u = this.ges[this.ges.length - 1]; if (u && u.n === n && !u.sai) { u.o = o; u.dur = seg ? u.s + seg : 0; return this; } this.ges.forEach(x => { x.sai = 1; }); this.ges.push({ n, s: 0, dur: seg, o, w: 0, sai: 0 }); return this; }
    solta() { this.ges.forEach(x => { x.sai = 1; }); return this; }
    pula(h = .32) { if (this.sal === undefined) { this.sal = 0; this.salH = h; } return this; }
    senta(h, frente = .15) { this.sent = h; this.sentF = frente; return this; }
    levanta() { this.sent = 0; return this; }
    olha(p) { this.alvo = p; return this; }
    /* roteiro: lista de passos que se repete. ["vai",x,z,vel] ["vira",ang|[x,z]] ["faz",gesto,seg,opções] ["para",seg] ["senta",h] ["levanta"] ["chama",função] */
    roteiro(l) { this.fila = l; this.i = 0; this.pt = null; return this; }
    passoRoteiro(dt) {
      const L = this.fila; let vq = 0, dq = null; if (!L || !L.length || this.pausa > 0) { this.pausa = max(0, (this.pausa || 0) - dt); return [0, null]; }
      const c = L[this.i % L.length], prox = () => { this.i = (this.i + 1) % L.length; this.pt = null; }; if (!this.pt) this.pt = { t: 0 }; const e = this.pt; e.t += dt;
      switch (c[0]) {
        case "vai": { const dx = c[1] - this.p.x, dz = c[2] - this.p.z, d = hypot(dx, dz), pr = L[(this.i + 1) % L.length], passa = pr[0] === "vai"; dq = atan2(dx, dz); const er = abs(volta(dq - this.dir)), V0 = c[3] || .42; vq = V0 * max(.0, cos(min(er, PI / 2))) ** .7 * (passa ? 1 : min(1, d / .22 + .12)); if (d < (passa ? .13 : .03) || e.t > 30) prox(); break; }
        case "vira": { dq = Array.isArray(c[1]) ? atan2(c[1][0] - this.p.x, c[1][1] - this.p.z) : c[1]; if (abs(volta(dq - this.dir)) < .06 || e.t > 4) prox(); break; }
        case "faz": if (!e.k) { e.k = 1; this.faz(c[1], c[2], c[3] || {}); } if (e.t >= c[2]) prox(); break;
        case "segue": if (!e.k) { e.k = 1; this.faz(c[1], 0, c[2] || {}); } prox(); break;
        case "solta": this.solta(); prox(); break;
        case "para": if (e.t >= c[1]) prox(); break;
        case "senta": this.senta(c[1], c[2]); prox(); break;
        case "levanta": this.levanta(); prox(); break;
        case "olha": this.alvo = c[1] ? V(...c[1]) : null; prox(); break;
        case "pula": this.pula(c[1]); prox(); break;
        case "chama": c[1](this); prox(); break;
      }
      return [vq, dq];
    }
    quadro(dt) {
      dt = min(dt, .05); const T0 = this.t += dt, P = this.p, k1 = 1 / this.esc, B = limpaPose(this.pose), O = this.o, R = this.r; if (this.flutua) B.nada = 1;
      /* 1. para onde vai */
      let [vq, dq] = this.passoRoteiro(dt); if (this.guia) [vq, dq] = this.guia(dt) || [0, null];
      const va = this.v; this.v += lim(vq - this.v, -dt * 1.6, dt * 1.1); this.acel = mix(this.acel, (this.v - va) / max(dt, 1e-3), 1 - exp(-dt * 6));
      const er = dq === null || dq === undefined ? 0 : volta(dq - this.dir), gq = lim(er * 5.5, -3.4, 3.4); this.gir = mix(this.gir, abs(er) < .012 ? 0 : gq, 1 - exp(-dt * 9)); this.dir = volta(this.dir + this.gir * dt);
      this.vx = sin(this.dir) * this.v; this.vz = cos(this.dir) * this.v; const la = this.lat || 0; this.vx += cos(this.dir) * la; this.vz -= sin(this.dir) * la; P.x += this.vx * dt; P.z += this.vz * dt; if (this.piso) { const h = this.piso(P.x, P.z); P.y += (h - P.y) * (1 - exp(-dt * 16)); } const vl = hypot(this.v, la) * k1, sl = vl > .01 ? la * k1 / vl : 0, sf = la ? abs(this.v * k1 / max(vl, .01)) : 1, anda = lim(vl / .3, 0, 1), corre = lim((vl - .75) / .6, 0, 1);
      /* 2. pulo com preparo e amortecimento */
      let agacha = 0, ar = 0; this.alto = 0; if (this.sal !== undefined) { this.sal += dt / .82; const s = this.sal; if (s < .24) agacha = pico(s, 0, .24); else if (s < .72) { const k = (s - .24) / .48; this.alto = this.salH * 4 * k * (1 - k); ar = 1; agacha = .25 * sin(k * PI); } else agacha = (1 - pico(s, .8, 1)) * pico(s, .72, .78); if (s >= 1) this.sal = undefined; if (s >= .72 && !this.pousou) { this.est.v = -2.2; this.pousou = 1; } if (s < .3) this.pousou = 0; }
      const est = mola(this.est, 1 + (ar ? .05 : 0) - agacha * .07, dt, 4.2, .35);
      /* 3. pés: cada um trava no chão, e só sai quando a passada pede */
      const passada = (.235 + .52 * vl) * this.passo, apoio = mix(.6, .4, corre), cad = max(vl / passada, abs(this.gir) * .42 * (1 - anda)), S = sin(this.dir), Cc = cos(this.dir), mexe = cad > .06, rest = (s, z = 0, w = 0) => { const a = (this.larg * s * (1 - corre * .35) + w) * this.esc, b = z * this.esc; return [P.x + Cc * a + S * b, P.z - S * a + Cc * b]; };
      this.fase = frac(this.fase + dt * (mexe ? cad : 0)); const sentado = this.sentK = mix(this.sentK || 0, this.sent ? 1 : 0, 1 - exp(-dt * 5.5));
      for (const [l, s] of LADOS) {
        const f = this.pes[l], fa = frac(this.fase + (l === "D" ? 0 : .5));
        if (ar || B.nada) { const [x, z] = rest(s); f.x = x; f.z = z; f.yaw = this.dir; f.bal = 0; f.y = 0; f.a = .5; continue; }
        const fr = mexe ? vl * apoio / cad * .5 : sentado * (this.sentF || 0), [ix, iz] = rest(s, mexe && la ? fr * sf : fr, mexe && la ? fr * sl : 0), ou = this.pes[l === "D" ? "E" : "D"];
        if (!f.bal) { const longe = hypot(f.x - ix, f.z - iz) * k1, tor = abs(volta(f.yaw - this.dir)); if (mexe ? fa >= apoio && !ou.bal || longe > .34 : !ou.bal && (longe > .022 || tor > .25)) { f.bal = 1; f.u = 0; f.dx = f.x; f.dz = f.z; f.dy = f.yaw; f.a0 = f.a; f.dur = mexe ? lim((1 - apoio) / cad, .12, .42) : .24; } else { const u = mexe ? lim(fa / apoio, 0, 1) : 1; f.a = mexe ? (u < .2 ? -.3 * (1 - u / .2) * anda : u > .62 ? .62 * ((u - .62) / .38) ** 1.4 * anda : 0) : f.a * exp(-dt * 12); f.y = 0; } }
        if (f.bal) { f.u += dt / f.dur; const u = min(1, f.u), k = suave(u); f.x = mix(f.dx, ix, k); f.z = mix(f.dz, iz, k); f.yaw = f.dy + volta(this.dir - f.dy) * k; f.y = sin(PI * u ** .85) * (.026 + .042 * anda + .07 * corre); f.a = u < .55 ? mix(f.a0, .25 * anda + corre * .5, u / .55) : mix(.25 * anda + corre * .5, -.3 * anda, (u - .55) / .45); if (u >= 1) { f.bal = 0; f.y = 0; } }
      }
      /* 4. gestos: entram e saem suavemente, na ordem em que foram pedidos */
      for (const [l] of LADOS) { this.m[l].w = 0; }
      const G = this.ges; for (const x of G) { x.s += dt; if (x.dur && x.s > x.dur - .22) x.sai = 1; x.w = lim(x.w + (x.sai ? -dt / .3 : dt / .24), 0, 1); } while (G.length && G[0].sai && G[0].w <= 0) G.shift(); for (let i = G.length - 1; i >= 0; i--) if (G[i].sai && G[i].w <= 0) G.splice(i, 1);
      const alvos = []; for (const x of G) { const N = x.pose || (x.pose = novaPose()); limpaPose(N); this.gesto(x.n)(x.s, N, x.o); if (this.mapa) for (const [l] of LADOS) if (N[l].on && !N[l].cru) this.mapa(N[l].p); const w = suave(x.w); for (let i = 0; i < 3; i++) { B.tro[i] += N.tro[i] * w; B.cab[i] += N.cab[i] * w; B.qua[i] += N.qua[i] * w; } B.olho[0] += N.olho[0] * w; B.olho[1] += N.olho[1] * w; for (const k in N.cara) B.cara[k] = Array.isArray(N.cara[k]) ? N.cara[k].map((a, i) => ((B.cara[k] || [])[i] || 0) + a * w) : max(B.cara[k] || 0, N.cara[k] * w); if (N.pe) B.pe = { ...N.pe, w }; if (N.nada) B.nada = 1; alvos.push([N, w]); }
      /* 5. bacia: sobe no apoio único, desce no duplo, pende para o pé que sustenta */
      const D = this.pes.D, E = this.pes.E, ru = (a, f) => sin(T0 * f + this.sem + a), loc = f => { const x = (f.x - P.x) * k1, z = (f.z - P.z) * k1; return [Cc * x - S * z, S * x + Cc * z]; }, [dx, dz] = loc(D), [ex, ez] = loc(E), livre = 1 - max(anda, sentado);
      const px = mola(this.pelv, mexe && !ar ? ((D.bal ? -1 : 0) + (E.bal ? 1 : 0)) * .02 * (1 - corre * .5) : lim(ru(0, .43) * 2.2, -1, 1) * .016 * livre, dt, 2.6, .7), bob = anda * (cos(this.fase * TAU * 2 + (apoio - .5) * 6) * -.0085 * (1 + corre));
      const pel = this.pel.set(px + B.qua[0], this.H0 + bob - .006 - agacha * .085 + B.qua[1] - corre * .012 + ru(1, 1.7) * .0012 * livre, B.qua[2] + lim(this.acel, -1, 1) * -.004);
      if (sentado > .001) { pel.y = mix(pel.y, (this.sent || this.sentU || .22) + .045, sentado); if (this.sent) this.sentU = this.sent; }
      const qP = giro(q1, corre * .16 + anda * .03, lim((dz - ez) * -.42, -.35, .35), px * -1.9); const hip = {}, tor = {};
      for (const [l, s] of LADOS) {
        const f = this.pes[l], [x, z] = l === "D" ? [dx, dz] : [ex, ez], H = hip[l] = V(0, 0, 0).subVectors(R["coxa" + l], R.quadril).applyQuaternion(qP); let a = f.a, y = f.y, xx = x, zz = z; if (B.pe && B.pe.l === l && !ar) { const w = B.pe.w; zz += B.pe.z * w; y += B.pe.y * w; a += B.pe.a * w; }
        if (B.nada) { const u = sin(T0 * 5.5 * (this.nadaV || 1) + (s > 0 ? 0 : PI)); zz = -.03 + u * .085; y = .035 + abs(u) * .02; a = .75 + u * .35; xx = this.larg * s * 1.15; }
        /* o pé gira na ponta (a>0) ou no calcanhar (a<0) */
        const pv = a > 0 ? .058 : -.03, ay = this.ank * cos(a) + pv * sin(a), az = zz + pv * (1 - cos(a)) + this.ank * sin(a) * (a > 0 ? 1 : 1) * .8, yy = volta(f.yaw - this.dir); tor[l] = { x: xx + sin(yy) * (az - zz), y: ay + y + (ar ? this.alto * k1 + .03 * sin((this.sal - .24) / .48 * PI) : 0), z: zz + cos(yy) * (az - zz), a, yaw: yy + s * .1 };
        const m = this.m[l], L = (m.c + m.e) * .996, hx = xx - H.x - pel.x, hz = tor[l].z - H.z - pel.z, hm = L * L - hx * hx - hz * hz; if (!B.nada) pel.y = min(pel.y + (ar && l === "D" ? this.alto * k1 : 0), tor[l].y - H.y + sqrt(max(.0004, hm)));
      }
      if (B.nada) pel.y = this.H0;
      const raiz = O.raiz; raiz.scale.set(1 / sqrt(est), est, 1 / sqrt(est)); O.quadril.position.set(pel.x, pel.y, pel.z); O.quadril.quaternion.copy(qP); const qPi = this.q0.copy(qP).invert();
      for (const [l, s] of LADOS) {
        const m = this.m[l], t = tor[l], H = v4.copy(hip[l]).add(pel), A = V(t.x, t.y, t.z), d1 = V(0, 0, 0), d2 = V(0, 0, 0); ik(H, A, m.c, m.e, V(s * .12 + sin(t.yaw) * .6, .1 + sentado * .5, 1), d1, d2);
        const qc = quat().setFromUnitVectors(m.dc, d1), qk = quat().setFromUnitVectors(m.de, d2), qf = quat(); giro(qf, t.a, t.yaw, 0); O["coxa" + l].quaternion.copy(qPi).multiply(qc); O["canela" + l].quaternion.copy(qc).invert().multiply(qk); O["pe" + l].quaternion.copy(qk).invert().multiply(qf);
      }
      /* 6. tronco contrabalança a bacia e respira */
      const resp = sin(T0 * 1.9 + this.sem), yb = lim((dz - ez) * .62, -.4, .4), inc = lim(this.v * k1 * .11 + this.acel * k1 * .1, -.16, .2); q2.copy(qP).invert();
      giro(O.tronco.quaternion, inc * .5 + B.tro[0] * .5 + agacha * .16, yb * .45 + B.tro[1] * .4, px * 1.6 + B.tro[2] * .5 + this.gir * -.012); O.tronco.quaternion.premultiply(q2);
      giro(O.peito.quaternion, inc * .5 + B.tro[0] * .5 - resp * .011 + agacha * .1, yb * .55 + B.tro[1] * .6, B.tro[2] * .5 + ru(2, .5) * .012); O.peito.position.copy(O.peito.p0); O.peito.position.y += resp * .0017;
      O.peito.scale.set(1 + resp * .006, 1, 1 + resp * .011);
      /* 7. braços: balanço oposto às pernas e, por cima, o que o gesto pede */
      for (const [l, s] of LADOS) {
        const m = this.m[l], osz = l === "D" ? ez : dz, lag = m.lag = mix(m.lag || 0, anda ? osz * 2.6 : 0, 1 - exp(-dt * 14)), ab = .19 + corre * .1 + this.alto * .8 + ru(3 + s, .8) * .012, an = -lag * (1 + corre * .35), cot = .22 + anda * .16 + max(0, -an) * .75 + corre * 1.15 + sentado * .5;
        const S0 = V(0, 0, 0).subVectors(R["braco" + l], R.peito), d1 = V(s * sin(ab), -cos(ab) * cos(an), -sin(an) * -1 * -1).normalize(), d2 = V(s * sin(ab) * .55, -cos(cot - an), sin(cot - an)).normalize(); const qa = m.qa.setFromUnitVectors(m.da, d1).clone(), qb = m.qb.setFromUnitVectors(m.db, d2).clone(), qm = qb.clone();
        for (const [N, w] of alvos) { const h = N[l]; if (!h.on) continue; const A = v4.copy(h.p).sub(R.peito), pd = N.pd[l]; ik(S0, A, m.a, m.b, pd ? V(...pd) : V(s * .75, -.65, -.45), d1, d2); q1.setFromUnitVectors(m.da, d1); q2.setFromUnitVectors(m.db, d2); qa.slerp(q1, w); qb.slerp(q2, w);
          const dd = h.temD ? V(h.dedo.x, h.dedo.y, h.dedo.z).normalize() : d2.clone(), nn = h.temP ? V(h.palma.x, h.palma.y, h.palma.z) : null; if (nn) { nn.addScaledVector(dd, -nn.dot(dd)); if (nn.lengthSq() < 1e-4) nn.set(-s, 0, 0).addScaledVector(dd, s * dd.x); nn.normalize(); q3.setFromRotationMatrix(m1.makeBasis(dd, nn, V(0, 0, 0).crossVectors(dd, nn)).multiply(m.base)); } else q3.copy(q2); qm.slerp(q3, w); }
        /* o antebraço divide a torção com a mão */
        O["braco" + l].quaternion.copy(qa); O["ante" + l].quaternion.copy(qa).invert().multiply(qb); O["mao" + l].quaternion.copy(qb).invert().multiply(qm);
        const om = O["braco" + l]; om.position.copy(om.p0); om.position.y += resp * .0016 + (B.cara.triste || 0) * .012;
      }
      /* 8. cabeça e olhos: o olho chega primeiro, a cabeça depois */
      const oi = this.oi; oi.t -= dt; let ay = 0, ap = 0; if (this.alvo) { v1.copy(this.alvo).sub(P); const h = R.cabeca.y * this.esc + .15 * this.esc, al = volta(atan2(v1.x, v1.z) - this.dir), dd = hypot(v1.x, v1.z); if (abs(al) < 2.1) { ay = lim(al, -1.15, 1.15); ap = lim(-atan2(v1.y - h, dd), -.55, .6); } oi.tx = lim(al * 1.4, -1, 1); oi.ty = lim(-ap * 1.6, -1, 1); }
      else { if (oi.t < 0) { oi.t = .9 + random() * 2.8; oi.tx = random() < .4 ? 0 : (random() - .5) * 2; oi.ty = (random() - .5) * .9; } ay = oi.tx * .42 * (1 - anda * .6); ap = -oi.ty * .14; }
      const cy = mola(this.cab.y, ay + B.cab[1] - this.gir * -.1, dt, 1.5, .85), cp = mola(this.cab.p, ap + B.cab[0], dt, 1.9, .8), cr = mola(this.cab.r, B.cab[2] - this.gir * .035, dt, 1.7, .6);
      giro(O.pescoco.quaternion, cp * .35 - inc * .4 - B.tro[0] * .25, cy * .38, cr * .3); giro(O.cabeca.quaternion, cp * .65 - inc * .3 + sin(this.fase * TAU * 2) * .012 * anda, cy * .62 - yb * .4, cr * .7);
      oi.x = mix(oi.x, lim(oi.tx * (this.alvo ? 1 - abs(this.cab.y.x) * .5 : 1) + B.olho[0], -1, 1), 1 - exp(-dt * 22)); oi.y = mix(oi.y, lim(oi.ty + B.olho[1], -1, 1), 1 - exp(-dt * 22));
      this.pisca -= dt; if (this.pisca < 0) { this.pk = .15; this.pisca = random() < .16 ? .24 : 1.6 + random() * 3.6; } this.pk = max(0, this.pk - dt); this.rosto(B, dt, oi, this.pk > 0 ? 1 - abs(this.pk / .15 * 2 - 1) : 0);
      /* 9. o que balança sozinho */
      const g = this.g; g.position.set(P.x, P.y, P.z); g.rotation.y = this.dir; if (B.nada && this.incl) g.rotation.set(this.incl.x, this.dir, this.incl.z, "YXZ");
      this.balanca(dt, B); return this;
    }
    rosto(B, dt, oi, fecha) {
      const c = this.cara, k = 1 - exp(-dt * 13), h = this.humor, O = this.o, R = this.r, al = B.cara; c.riso = mix(c.riso, al.riso || (h === "feliz" ? .8 : 0), k); c.triste = mix(c.triste, al.triste || (h === "triste" ? 1 : 0), k); c.voz = mix(c.voz, al.voz || 0, 1 - exp(-dt * 26)); c.serio = mix(c.serio, al.serio || (h === "serio" ? 1 : 0), k); const sb = al.sobr || [0, 0]; c.s0 = mix(c.s0, sb[0], k); c.s1 = mix(c.s1, sb[1], k);
      const f = max(fecha, 0), ab = 1 - f * .92; for (const [l, s] of LADOS) { const o = O["olho" + l]; o.position.copy(o.p0); o.position.x += oi.x * .0085; o.position.y += oi.y * .0065 - f * .004; o.scale.set(1 + f * .12, ab * (1 - c.riso * .1 + c.triste * .06), 1); const b = O["sobr" + l]; b.position.copy(b.p0); b.position.y += (l === "D" ? c.s0 : c.s1) * .014 + c.riso * .004 - f * .004; b.rotation.z = s * (c.triste * -.32 + c.serio * .12); }
      const bo = O.boca, fa = O.fala, v = lim(c.voz, 0, 1), lt = c.triste; bo.scale.set((1 + c.riso * .28 - c.serio * .25), (1 - 1.9 * lt) * (1 - c.serio * .75) * (1 + c.riso * .5), 1); bo.position.copy(bo.p0); bo.position.y += c.riso * .002; const m = v > .06 ? 0 : 1; bo.scale.multiplyScalar(m || .001); fa.scale.set(m ? .001 : .75 + c.riso * .35, m ? .001 : .25 + v * .85, m ? .001 : 1);
    }
    balanca(dt, B) {                                    // cabelo comprido e orelhas: pêndulo puxado pela cabeça
      const b = this.o.cabelo; if (!b) return; const r = this.rab; this.g.updateMatrixWorld(true); v1.setFromMatrixPosition(b.matrixWorld); if (!r.ok) { r.u.copy(v1); r.vv.set(0, 0, 0); r.ok = 1; } v2.copy(v1).sub(r.u).divideScalar(max(dt, .004)); v3.copy(v2).sub(r.vv).multiplyScalar(1 / this.esc); r.vv.copy(v2); r.u.copy(v1); const S = sin(this.dir), C = cos(this.dir), ax = lim(C * v3.x - S * v3.z, -9, 9), az = lim(S * v3.x + C * v3.z, -9, 9), vz = lim((S * v2.x + C * v2.z) / this.esc, 0, 2);
      b.rotation.x = lim(mola(r.x, lim(az * .05 + vz * .34 - this.cab.p.x * .8, -.7, 1.1), dt, 2.1, .28), -.5, 1.25); b.rotation.z = lim(mola(r.z, lim(-ax * .06 + this.gir * .1, -.7, .7), dt, 2.1, .25), -.8, .8);
    }
    /* posição de um osso no mundo */
    onde(n, out = V(0, 0, 0)) { return out.setFromMatrixPosition(this.o[n].matrixWorld); }
  }
  const cx1 = new T.Box3(), rl = { r: null, copy(r) { this.ray = r.clone(); return this; }, applyMatrix4(m) { this.ray.applyMatrix4(m); return this; }, intersectBox(b, o) { return this.ray.intersectBox(b, o); } };
  Object.assign(Ator, { GESTOS, mola, ik, volta, frac, pico, quat, giro }); return Ator;
})();
