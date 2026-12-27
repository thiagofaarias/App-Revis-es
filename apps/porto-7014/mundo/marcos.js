/* Os 15 marcos do porto: um edifício-símbolo por doca. Cada função recebe a Peca, a cor da doca e devolve (se houver) a animação. */
window.Marcos = (() => {
  const { OURO, ACO } = Kit, { SphereGeometry, Vector2, LatheGeometry } = T3, S = Math.sin, C = Math.cos, PI = Math.PI;
  const coluna = (p, x, z, h, c = "branco", r = .3) => { p.cl(r * .82, r, h, c, { x, z, y: .25 }); p.cl(r * 1.5, r * 1.6, .25, c, { x, z }); p.cl(r * 1.55, r * 1.2, .22, c, { x, z, y: h + .2 }); };
  const facho = a => { const g = new T3.ConeGeometry(2.6, 24, 32, 1, true); g.translate(0, -12, 0); g.rotateZ(PI / 2); const m = new T3.Mesh(g, new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: T3.DoubleSide, blending: T3.AdditiveBlending, uniforms: { uSol: Motor.u.uSol, uLamp: Motor.u.uLamp }, vertexShader: "varying float d; varying vec3 n,w; void main(){ d=length(position)/24.; n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); w=normalize(-p.xyz); gl_Position=projectionMatrix*p; }", fragmentShader: "varying float d; varying vec3 n,w; uniform vec3 uSol; uniform float uLamp; void main(){ float a=pow(abs(dot(n,w)),1.6)*pow(max(0.,1.-d),1.7); gl_FragColor=vec4(uSol*a*(.18+uLamp*.3),1.); }" })); m.rotation.y = a; m.renderOrder = 6; return m; };
  return {
    /* Incidência: o portal que cobra de quem passa */
    incid(p, c) {
      p.cl(4.9, 5.2, .4, "branco"); p.to(4, .52, "branco", { y: 5, r: .3 }).to(4.02, .16, c, { y: 5, z: .47, l: 1.1 }).to(4.02, .16, c, { y: 5, z: -.47, l: 1.1 });
      [-1, 1].forEach(s => { p.cx(1.5, 3.4, 1.7, "branco", { x: s * 3.5, y: .3, rz: s * 14, b: .25 }); p.cx(.5, 2.4, 1.8, c, { x: s * 3.85, y: .7, rz: s * 14, b: .12 }); });
      for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; if (S(a) > -.72) p.cx(.18, .5, 1.18, i % 2 ? "ouro" : "gelo", { x: C(a) * 4.42, y: 5 + S(a) * 4.42 - .25, rz: a * 180 / PI - 90, b: .04, ...(i % 2 ? OURO : {}) }); }
      p.cl(3.5, 3.5, .06, "turq", { y: 5, z: -.03, rx: 90, v: 1 });
      const g = p.parte(0, 5, 0); [0, 1, 2].forEach(i => g.to(2.9 - i * .8, .045, "gelo", { z: 0, l: .9 })); const n = p.parte(0, 5, 0); [0, 120, 240].forEach(a => n.es(.2, "sol", { x: C(a * PI / 180) * 2.1, y: S(a * PI / 180) * 2.1, l: 1.6 }));
      return t => { g.g.rotation.y = t * .5; g.g.rotation.x = S(t * .3) * .25; n.g.rotation.z = t * .7; };
    },
    /* Não incidência: a cobertura onde a chuva do imposto não cai */
    naoinc(p, c) {
      p.cl(3.9, 4.2, .3, "branco"); p.tr([[.55, .3], [.34, 1.6], [.26, 5], [.3, 8.1]], "branco");
      for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, k = i % 2 ? c : "branco"; p.poe(new SphereGeometry(5.6, 6, 12, a, 2 * PI / 14, 0, 1.12), k, { y: 3.2, sy: .95, r: .34 }); p.poe(new SphereGeometry(5.52, 6, 12, a, 2 * PI / 14, 0, 1.12), "gelo", { y: 3.2, sx: -1, sy: .95, r: .8 }); const x = C(a) * 5.04, z = S(a) * 5.04; p.es(.14, "ouro", { x, z, y: 5.52, ...OURO }); p.tb([[0, 6.1, 0], [x * .5, 7.0, z * .5], [x * .93, 5.75, z * .93]], .04, "cinza", { seg: 8, ...ACO }); }
      p.es(.38, "ouro", { y: 8.65, ...OURO }); p.cl(3, 3.1, .5, "folha", { y: .25, r: .9 }); for (let i = 0; i < 7; i++) p.es(.5 + (i % 3) * .16, i % 2 ? "folha" : "verde", { x: C(i * .9) * 2, z: S(i * .9) * 2, y: .95, r: .85 });
    },
    /* Fato gerador: a rampa de lançamento, onde o que importa é o instante */
    fg(p, c) {
      p.cl(4.6, 5, .5, "branco").cl(3.1, 3.3, .3, "grafite", { y: .5 }).to(3.2, .13, c, { y: .82, rx: 90, l: 1.2 });
      const x = -3; p.cx(.9, 9.6, .9, "branco", { x, y: .5, b: .12 }); for (let i = 0; i < 6; i++) p.cx(1.02, .22, 1.02, c, { x, y: 1.5 + i * 1.5, b: .05 }); [3.4, 6.6].forEach(y => p.cx(2.2, .24, .4, "cinza", { x: x + 1.3, y, ...ACO }));
      const f = p.parte(.4, .9, 0); f.tr([[.02, 7.7], [.42, 7], [.86, 5.9], [1.12, 4.3], [1.16, 2.2], [.92, .8], [.7, .5]], "branco", { r: .25 }).cl(1.175, 1.175, .5, c, { y: 3.1 }).cl(1.13, 1.17, .16, "sol", { y: 4.1 }).es(.42, "petro", { y: 5.5, z: .74, sz: .5, r: .1 }).to(.45, .08, "ouro", { y: 5.5, z: .86, ...OURO }).cl(.55, .75, .5, "grafite", { y: .1 });
      [0, 120, 240].forEach(a => f.ex([[0, 0], [1.1, -.5], [1.1, .6], [0, 2.2]], .14, c, { x: C(a * PI / 180) * .95, z: -S(a * PI / 180) * .95, y: .5, ry: a })); 
      const r = p.parte(3.1, 6.2, 0); r.cl(1.7, 1.7, .3, "branco", { rx: 90, z: -.15 }).to(1.7, .16, c, { }).cl(1.5, 1.5, .05, "creme", { rx: 90, z: .14, r: .6 }); for (let i = 0; i < 12; i++) r.cx(.09, i % 3 ? .18 : .34, .06, "grafite", { x: S(i * PI / 6) * 1.24, y: C(i * PI / 6) * 1.24 - .1, z: .2, b: 0 }); p.cl(.18, .24, 4.6, "branco", { x: 3.1, y: .4 });
      const h = p.parte(3.1, 6.2, .26); h.cx(.11, 1.12, .05, c, { b: 0, l: .5 }); const m = p.parte(3.1, 6.2, .24); m.cx(.14, .78, .05, "grafite", { b: 0 });
      return t => { f.g.position.y = .9 + S(t * .9) * .09; h.g.rotation.z = -t * .7; m.g.rotation.z = -t * .06 - 1; };
    },
    /* Local: a esfera armilar que aponta onde o imposto é devido */
    local(p, c) {
      p.cl(3.3, 3.8, .45, "branco").tr([[1.6, .4], [.7, 1.2], [.42, 2.4], [.8, 3.1]], "branco");
      const g = p.parte(0, 6.2, 0); g.es(1.75, "azul", { r: .22 }); [[.3, .5, 1.5, .72], [-1.0, .3, 1.35, .6], [.9, -.7, 1.25, .62], [-.4, -.8, -1.45, .7], [1.2, .6, -1.0, .66]].forEach(([x, y, z, s]) => g.es(s, "folha", { x: x * .8, y: y * .9, z: z * .8, r: .6 }));
      const a = p.parte(0, 6.2, 0), b = p.parte(0, 6.2, 0), d = p.parte(0, 6.2, 0); a.to(2.9, .13, c, { r: .25 }).to(2.9, .05, "gelo", { z: .13, l: .9 }); b.to(3.3, .12, "ouro", { rx: 78, ...OURO }); d.to(2.5, .1, "branco", { ry: 90 });
      for (let i = 0; i < 24; i++) a.cx(.06, .2, .3, "branco", { x: C(i * PI / 12) * 2.9, y: S(i * PI / 12) * 2.9 - .1, b: 0 });
      const n = p.parte(.35, 8, 1.1); n.es(.42, "coral", { y: .95, r: .25 }).poe(new T3.ConeGeometry(.36, .95, 20), "coral", { y: .42, rx: 180 }).es(.17, "branco", { y: .98, z: .32 });
      return t => { g.g.rotation.y = t * .25; a.g.rotation.y = t * .35; b.g.rotation.set(.2 + S(t * .2) * .3, 0, t * .22); d.g.rotation.y = -t * .3; n.g.position.y = 8 + Math.abs(S(t * 1.6)) * .3; };
    },
    /* Contribuinte: indústria, comércio e campo no mesmo quarteirão */
    contrib(p, c) {
      p.cl(4.9, 5.1, .3, "branco");
      p.cx(3, 4.2, 2.7, "branco", { x: -2.4, y: .3, z: -.6, b: .15 }); [0, 1, 2].forEach(i => p.ex([[0, 0], [1, 0], [0, .9]], 2.66, c, { x: -3.9 + i, y: 4.5, z: -.6 })); p.cl(.32, .42, 3.4, "cinza", { x: -3.4, z: -1.4, y: 4.4 }).cl(.36, .36, .3, "verm", { x: -3.4, z: -1.4, y: 7.3 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) p.cx(.6, .9, .06, "ceu", { x: -3.3 + i * .9, y: 1.3 + j * 1.5, z: .77, b: .02, r: .1, l: .25 });
      p.cx(2.6, 3, 2.4, "creme", { x: 1.1, y: .3, z: .3, b: .12 }).cx(2.2, 1.3, .06, "ceu", { x: 1.1, y: .7, z: 1.53, b: .02, r: .1, l: .3 }); for (let i = 0; i < 6; i++) p.cx(.46, .12, 1.1, i % 2 ? "branco" : "coral", { x: -.05 + i * .46, y: 2.45, z: 1.9, rx: 22, b: .03 }); p.placa("LOJA", 1.9, .6, c, { x: 1.1, y: 2.9, z: 1.6 });
      p.cl(1.15, 1.15, 5.6, "gelo", { x: 3.3, y: .3, z: -1.3 }).es(1.15, "ouro", { x: 3.3, y: 5.9, z: -1.3, sy: .6, ...OURO }); [1.4, 2.8, 4.2].forEach(y => p.cl(1.2, 1.2, .1, "cinza", { x: 3.3, y, z: -1.3 }));
      p.cx(3.4, .34, .8, "branco", { x: .4, y: 3.9, z: -1.1 }); const f = [0, 1, 2].map(i => { const q = p.parte(-3.4, 8, -1.4); q.es(.42 + i * .1, "branco", { r: .9 }); return q; });
      return t => f.forEach((q, i) => { const k = (t * .16 + i / 3) % 1; q.g.position.set(-3.4 + k * 1.6, 7.8 + k * 3, -1.4); q.g.scale.setScalar(.35 + k * 1.1 * (1 - k * .6)); });
    },
    /* Responsáveis: elos e âncora, um segura o outro */
    resp(p, c) {
      p.cl(4.4, 4.8, .4, "branco"); const elo = (q, k, o) => { const s = new Kit.Shape(); const cap = (r, L, s) => { s.absarc(0, L, r, 0, PI, false); s.absarc(0, -L, r, PI, 2 * PI, false); }; cap(1.55, 1.3, s); const h = new Kit.Path(); h.absarc(0, 1.3, .85, 0, PI, false); h.absarc(0, -1.3, .85, PI, 2 * PI, false); s.holes.push(h); q.ex(s, .5, k, { b: .22, r: .28, ...o }); };
      elo(p, "branco", { x: -1.7, y: 3.1, rz: -34 }); elo(p, c, { x: .55, y: 5.3, rz: -56, rx: 62 }); elo(p, "branco", { x: 2.6, y: 7.0, rz: -40 });
      p.cl(.3, .3, 5, "ouro", { x: 3.2, y: 1.3, z: 1.6, ...OURO }).to(.55, .16, "ouro", { x: 3.2, y: 6.8, z: 1.6, ...OURO }).cx(2.2, .32, .32, "ouro", { x: 3.2, y: 5.2, z: 1.6, ...OURO }).to(1.8, .27, "ouro", { x: 3.2, y: 3.1, z: 1.6, arco: 180, rz: 180, ...OURO }); [-1, 1].forEach(s => p.poe(new T3.ConeGeometry(.5, .9, 4), "ouro", { x: 3.2 + s * 1.8, y: 3.4, z: 1.6, ...OURO }));
    },
    /* Base de cálculo: a grande balança */
    base(p, c) {
      p.cl(4.2, 4.6, .4, "branco").tr([[1.5, .4], [.8, .9], [.42, 1.8], [.36, 7.2], [.6, 7.7]], "branco"); p.es(.62, "ouro", { y: 8.1, ...OURO });
      const b = p.parte(0, 7.5, 0); b.cx(8.4, .34, .5, c, { y: -.17, b: .14 }).es(.34, "ouro", { x: -4.1, ...OURO }).es(.34, "ouro", { x: 4.1, ...OURO });
      const prato = s => { const q = p.parte(s * 4.1, 7.5, 0); [0, 120, 240].forEach(a => { const x = C(a * PI / 180) * 1.5, z = S(a * PI / 180) * 1.5; q.tb([[0, 0, 0], [x * .5, -1.6, z * .5], [x, -3.2, z]], .035, "ouro", { seg: 4, ...OURO }); }); q.tr([[0, -3.45], [1.2, -3.36], [1.68, -3.1], [1.72, -3.02], [1.6, -3.04], [1.1, -3.24], [0, -3.3]], "ouro", OURO); return q; };
      const e = prato(-1), d = prato(1); e.cx(1.1, 1.1, 1.1, "coral", { y: -3.25, ry: 20 }).cx(.7, .7, .7, "sol", { y: -2.15, ry: 48 }); for (let i = 0; i < 5; i++) d.cl(.6, .6, .2, "ouro", { y: -3.24 + i * .23, x: S(i) * .05, ...OURO }); d.cl(.6, .6, .2, "ouro", { x: .7, z: .5, y: -3.22, ...OURO });
      return t => { const a = S(t * .55) * .09; b.g.rotation.z = a; [[e, -1], [d, 1]].forEach(([q, s]) => { q.g.position.set(C(a) * 4.1 * s, 7.5 + S(a) * 4.1 * s, 0); q.g.rotation.z = S(t * .55 + 1.2) * .035; }); };
    },
    /* Alíquotas: o farol, com 20,5% gravado na luz */
    aliq(p, c) {
      p.cl(4.7, 5.1, .5, "branco").cl(3.4, 3.8, .9, "gelo", { y: .5 }); const r = y => 2.35 - y * .108; for (let i = 0; i < 7; i++) p.cl(r(i * 1.7 + 1.7), r(i * 1.7), 1.7, i % 2 ? "grafite" : "branco", { y: 1.4 + i * 1.7, n: 40, r: .38 });
      p.cl(1.9, 1.5, .4, "branco", { y: 13.3 }).to(1.85, .06, "ouro", { y: 14.2, rx: 90, ...OURO }); for (let i = 0; i < 14; i++) p.cl(.04, .04, .6, "ouro", { x: C(i / 7 * PI) * 1.85, z: S(i / 7 * PI) * 1.85, y: 13.65, n: 6, ...OURO });
      p.cl(1.05, 1.05, 1.7, "gelo", { y: 13.7, v: 1 }).es(.55, "sol", { y: 14.5, l: 5 }).tr([[1.35, 15.4], [1.1, 15.9], [.5, 16.5], [.1, 16.8]], c).es(.2, "ouro", { y: 17, ...OURO });
      const s = p.parte(0, 8.3, 0); s.to(3.2, .12, "ouro", { rx: 90, ...OURO }).to(3.2, .12, "ouro", { rx: 90, y: 1.5, ...OURO }); [0, 1, 2].forEach(i => { const a = i * 2 * PI / 3; s.placa("20,5%", 3.5, 1.35, c, { x: S(a) * 3.15, z: C(a) * 3.15, y: .06, ry: a * 180 / PI }); });
      const f = p.parte(0, 14.5, 0); p.feixe = f;
      return t => { if (!f.g.children.length) f.g.add(facho(0), facho(PI)); s.g.rotation.y = -t * .22; f.g.rotation.y = t * .45; };
    },
    /* DIFAL: a ponte que vence o degrau entre duas alíquotas */
    difal(p, c) {
      p.cx(3, 2.6, 3.4, "branco", { x: -3.3, y: 0, b: .3 }).cx(3, 5.6, 3.4, "branco", { x: 3.3, y: 0, b: .3 }).cx(3.04, .35, 3.44, "turq", { x: -3.3, y: 2.2 }).cx(3.04, .35, 3.44, c, { x: 3.3, y: 5.2 });
      p.placa("12%", 1.9, .95, "turq", { x: -3.3, y: .8, z: 1.75 }).placa("20,5%", 2.3, .95, c, { x: 3.3, y: 2.9, z: 1.75 });
      const a = Math.atan2(3, 3.6) * 180 / PI; p.cx(4.9, .26, 1.9, "sol", { y: 3.95, rz: a, b: .08 }); [-1, 1].forEach(z => p.tb([[-1.9, 2.7, z * .9], [0, 4.7, z * .9], [1.9, 5.8, z * .9]], .06, "ouro", OURO)); for (let i = 0; i < 6; i++) p.cx(.3, .06, 1.7, "laranja", { x: -1.6 + i * .62, y: 2.84 + i * .515, rz: a, b: 0 });
      p.cl(.2, .3, 4.6, "branco", { x: 3.3, y: 5.5, z: -1 }); [[-1.7, 2.9], [-.4, 4], [1, 5.1]].forEach(([x, y]) => p.tb([[3.3, 10, -1], [(3.3 + x) / 2, (10 + y) / 2, -.95], [x, y, -.9]], .03, "cinza", { seg: 2 }));
      const m = p.parte(0, 0, 0); m.es(.42, "coral", { r: .25 }); return t => { const k = (S(t * .7) + 1) / 2; m.g.position.set(-1.8 + k * 3.6, 3.1 + k * 3.0, 0); };
    },
    /* Substituição: uma comporta segura a água de todos */
    st(p, c) {
      p.cl(5, 5.2, .3, "branco"); for (let i = -4; i <= 4; i++) { const a = i * 10 * PI / 180, x = S(a) * 7.4, z = -7 + C(a) * 6.4; p.cx(1.36, 6 + (i % 2 ? 0 : .7), 1, "branco", { x: x * .82, z, y: .3, ry: i * 10, b: .1 }); if (i % 2) p.cx(.86, 4.2, .24, c, { x: x * .82 + S(a) * .52, z: z + .5, y: .8, ry: i * 10, b: .05 }); }
      const ag = [-3, -1, 1, 3].map(i => { const a = i * 10 * PI / 180, q = p.parte(S(a) * 6.5, .3, -.55 + (C(a) - 1) * 6.4 + .72); q.cx(.7, 3.4, .16, "turq", { l: .5, r: .1, ry: i * 10, b: .06 }); return q; });
      p.cl(3.6, 3.7, .12, "turq", { y: .3, z: 1.4, r: .05, l: .15 }).cl(3.8, 3.9, .1, "gelo", { y: .28, z: 1.4 }); p.placa("1 paga por todos", 4.6, .8, c, { y: 6.9, z: -.1 });
      return t => ag.forEach((q, i) => { q.g.scale.y = .8 + .22 * S(t * 1.3 + i * 1.4); });
    },
    /* Antecipação: a cabine na fronteira, paga antes de entrar */
    antec(p, c) {
      p.cx(10.4, .25, 5, "grafite", { b: .1 }); [-3.4, 0, 3.4].forEach(x => { p.cx(.9, 3.2, 1.8, "branco", { x, y: .25, b: .16 }).cx(.94, 1, 1.4, "ceu", { x, y: 1.7, b: .06, r: .08, l: .35 }).cx(1.1, .3, 4, "sol", { x, y: .2 }); });
      p.cx(10.6, .55, 5.2, "branco", { y: 4.6, b: .25 }).cx(10.7, .2, 5.3, c, { y: 5.15, b: .08 }); [-4.9, 4.9].forEach(x => p.cx(.5, 4.6, 1.4, "branco", { x, y: .2, b: .1 })); p.placa("Entrada na Bahia", 6.4, 1.25, c, { y: 5.35, z: 2.3 });
      const b = [-1.7, 1.7, 5.1].slice(0, 2).map((x, i) => { const q = p.parte(x - 1.15, 1.5, 2.2); q.cl(.22, .22, .3, "grafite", { y: -.15 }); for (let k = 0; k < 6; k++) q.cx(.42, .16, .16, k % 2 ? "branco" : "verm", { x: .25 + k * .42, y: -.08, b: .02 }); p.cx(.4, 1.5, .4, "sol", { x: x - 1.15, y: .2, z: 2.2 }); return q; });
      [-1.7, 1.7].forEach(x => p.es(.22, "folha", { x, y: 4.45, z: 2.5, l: 2 }));
      return t => b.forEach((q, i) => { const k = Math.min(1, Math.max(0, S(t * .5 + i * 2) * 1.8)); q.g.rotation.z = k * 1.25; });
    },
    /* Crédito: dois reservatórios ligados, o que entra abate o que sai */
    cred(p, c) {
      p.cl(5, 5.2, .35, "branco"); const tq = (x, k, h, t) => { p.cl(1.95, 2.05, .6, "branco", { x, y: .35 }).cl(1.75, 1.75, 6.4, "gelo", { x, y: .9, v: 1 }).cl(1.95, 1.95, .5, "branco", { x, y: 7.2 }).es(1.7, "branco", { x, y: 7.7, sy: .35 }); p.placa(t, 2.6, .8, k, { x, y: 3.6, z: 1.85 }); const q = p.parte(x, .95, 0); q.cl(1.66, 1.66, 5.6, k, { r: .08, l: .3 }); return q; };
      const a = tq(-2.6, "azul", 4, "Crédito"), b = tq(2.6, "coral", 5, "Débito"); p.tb([[-.8, 1.7, 0], [0, 1.1, 0], [.8, 1.7, 0]], .36, "ouro", OURO).tb([[-2.6, 8.2, 0], [-1.4, 9.4, 0], [1.4, 9.4, 0], [2.6, 8.2, 0]], .22, "ouro", OURO); p.es(.5, c, { y: 9.42, l: .8 });
      return t => { const k = (S(t * .5) + 1) / 2; a.g.scale.y = .42 + k * .4; b.g.scale.y = .98 - k * .4; };
    },
    /* Apuração: o painel que fecha a conta do mês */
    apur(p, c) {
      p.cl(4.4, 4.8, .4, "branco"); [-1, 1].forEach(s => p.cx(.8, 4.4, 1.3, "branco", { x: s * 2.1, y: .3, rz: s * 12, b: .2 })); p.cl(4, 4, .9, "branco", { y: 5.6, z: -.45, rx: 90, n: 56 }).to(3.95, .26, c, { y: 5.6, z: .1 }).cl(3.5, 3.5, .1, "creme", { y: 5.6, z: .42, rx: 90, r: .7, n: 48 });
      const seg = ["verde", "folha", "sol", "laranja", "verm"]; seg.forEach((k, i) => p.to(2.7, .22, k, { y: 5.6, z: .55, arco: 44, rz: i * 48 - 30, l: .15 })); p.tx("mês", 1.6, .6, { y: 3.7, z: .56, cor: "grafite" });
      const a = p.parte(0, 5.6, .62); a.ex([[-.14, -.4], [.14, -.4], [.04, 2.4], [-.04, 2.4]], .08, "grafite").es(.32, "ouro", { ...OURO });
      return t => { a.g.rotation.z = 1.35 * S(t * .45) + S(t * 2.7) * .025; };
    },
    /* Obrigações: a torre de livros e a nota que sai dela */
    obrig(p, c) {
      p.cl(4.4, 4.8, .35, "branco"); const L = [["verm", 5.2, 3.6, 0], ["azul", 4.8, 3.4, 9], ["sol", 5, 3.2, -7], [c, 4.5, 3.3, 5], ["rosa", 4.2, 3, -11], ["turq", 4.3, 2.9, 4]]; let y = .35;
      L.forEach(([k, w, d, r], i) => { const h = 1.15; p.cx(w, .16, d, k, { y, ry: r, b: .05 }).cx(w, .16, d, k, { y: y + h - .16, ry: r, b: .05 }).cx(w - .3, h - .3, d - .25, "creme", { y: y + .15, ry: r, b: .02, r: .9 }); const a = r * PI / 180; p.cx(w * .98, h * .96, .22, k, { x: S(a) * (d / 2 - .04), z: C(a) * (d / 2 - .04), y: y + .02, ry: r, b: .08 }).tx(["Entradas", "Saídas", "Apuração", "Inventário", "EFD", "NF-e"][i], w * .7, h * .52, { x: S(a) * (d / 2 + .09), z: C(a) * (d / 2 + .09), y: y + h / 2, ry: r, cor: k === "sol" ? "grafite" : "branco" }); y += h; });
      const n = p.parte(0, y + .1, 0); n.tb([[-.1, 0, 0], [0, 1.2, .1], [.1, 2.4, -.1]], .0001, "branco", { seg: 2 }).cx(2.1, 2.7, .08, "branco", { y: .1, rx: -6, b: .03 }).tx("NF-e", 1.6, .55, { y: 2.3, z: .16, cor: c, rx: -6 }); [0, 1, 2, 3].forEach(i => n.cx(i % 2 ? 1 : 1.5, .1, .04, "cinza", { x: i % 2 ? -.25 : 0, y: 1.7 - i * .32, z: .2 - i * .02 - .02, rx: -6, b: 0 }));
      return t => { n.g.position.y = y + .22 + S(t * 1.1) * .14; n.g.rotation.y = S(t * .5) * .3; };
    },
    /* Multas: o martelo e o tribunal */
    multas(p, c) {
      p.cx(9, .35, 6, "branco", { z: -.6, b: .1 }).cx(8.2, .35, 5.2, "gelo", { y: .35, z: -.8, b: .1 }); for (let i = 0; i < 6; i++) coluna({ cl: (a, b, h, k, o) => p.cl(a, b, h, k, { ...o, y: (o.y || 0) + .7 }) }, -3.4 + i * 1.36, -1, 4, "branco", .32);
      p.cx(8, .5, 3.4, "branco", { y: 5.2, z: -1.6, b: .08 }).ex([[-4.2, 0], [4.2, 0], [0, 1.9]], 3.2, "branco", { y: 5.7, z: -1.6 }).ex([[-3.2, .25], [3.2, .25], [0, 1.6]], .1, c, { y: 5.72, z: .06 }).cx(6.6, 4.2, .3, "gelo", { y: .7, z: -2.8 }); p.placa("Art. 42", 3, .8, c, { y: 4.35, z: .35 });
      p.cl(1.3, 1.5, .5, "madeira", { x: 0, y: .3, z: 2.6 }); const m = p.parte(2.5, 1.1, 2.6); m.cl(.16, .2, 3, "madeira", { rz: 90, x: 0, y: .3 }).cl(.72, .72, 1.7, "madeira", { x: -2.6, y: -.55 }).cl(.78, .78, .2, "ouro", { x: -2.6, y: -.3, ...OURO }).cl(.78, .78, .2, "ouro", { x: -2.6, y: .7, ...OURO });
      return t => { const k = (t * .45) % 1; m.g.rotation.z = k < .12 ? -.62 * (1 - k / .12) : k < .7 ? -.62 * Math.min(1, (k - .12) / .4) : -.62; };
    }
  };
})();
