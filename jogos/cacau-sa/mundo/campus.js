/* O campus da Cacau S.A. é um balanço patrimonial visto de cima: Ativo a oeste, Passivo e PL a leste, Resultado ao sul,
   demonstrações e análise ao norte. No canal do meio fica a balança. O que o Resultado apura sobe pelo tubo até o PL. */
window.Campus = (() => {
  const { Vector3, Group, Mesh, InstancedMesh, Color, CatmullRomCurve3, TubeGeometry, MeshStandardMaterial, Object3D, PlaneGeometry, CanvasTexture, SRGBColorSpace } = T3, { Peca, OURO, ACO, Shape } = Kit, PI = Math.PI, S = Math.sin, C = Math.cos;
  const T = {}, G = T.GRUPO = { fund: "#0b7a8c", ativo: "#1c6fe0", passivo: "#e0303a", pl: "#7d4bd8", result: "#17a557", desp: "#ef6c1a", norte: "#c98a00" };
  const suave = T.suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mistura = (a, b, k) => "#" + new Color(a).lerp(new Color(b), k).getHexString();
  let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

  /* placas: x0, x1, z0, z1, cor, e os letreiros pintados no chão [texto, x, z, altura] */
  T.PLACAS = [
    { id: "ativo", x: [-96.5, -11.5], z: [-39, 27], c: G.ativo, l: [["ATIVO CIRCULANTE", -54, -11.6, 3.2], ["ATIVO NÃO CIRCULANTE", -54, 24, 3.2]], risca: -8.2 },
    { id: "passivo", x: [11.5, 96.5], z: [-39, -9], c: G.passivo, l: [["PASSIVO", 54, -11.6, 3.2]] },
    { id: "pl", x: [11.5, 96.5], z: [-3, 27], c: G.pl, l: [["PATRIMÔNIO LÍQUIDO", 54, 24, 3.2]] },
    { id: "fund", x: [-102.5, -17.5], z: [38, 69], c: G.fund, l: [["FUNDAMENTOS", -60, 66, 3.2]] },
    { id: "result", x: [-10.5, 102.5], z: [38, 69], c: G.result, l: [["RESULTADO", 46, 66, 3.2]] },
    { id: "norte", x: [-70.5, 70.5], z: [-80, -49], c: G.norte, l: [["DEMONSTRAÇÕES E ANÁLISE", 0, -52, 3.2]] }
  ];
  T.LUGAR = { base: [-88, 52], contas: [-60, 52], fatos: [-32, 52], receita: [4, 52], tributos: [32, 52], despesa: [60, 52], dre: [88, 52], ativo: [-82, -25.5], caixa: [-54, -25.5], estoque: [-26, -25.5], invest: [-82, 10], imob: [-54, 10], intang: [-26, 10], passivo: [26, -25.5], emprest: [54, -25.5], provis: [82, -25.5], capital: [26, 10], lucros: [54, 10], mutacoes: [82, 10], bp: [-56, -66], dfc: [-28, -66], dva: [0, -66], analise: [28, -66], vpl: [56, -66] };
  T.TOPO = -.55;

  const redondo = (w, h, r) => { const s = new Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, PI / 2, PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, PI, 1.5 * PI); return s; };
  function letreiro(txt, x, z, h, cor) {
    const c = document.createElement("canvas"), k = c.getContext("2d"), fam = `800 128px "Barlow Semi Condensed","Lexend",sans-serif`; k.font = fam; const w = Math.ceil(k.measureText(txt).width + txt.length * 6) + 24; c.width = w; c.height = 150; k.font = fam; if ("letterSpacing" in k) k.letterSpacing = "6px"; k.fillStyle = cor; k.textBaseline = "middle"; k.textAlign = "center"; k.fillText(txt, w / 2, 80);
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; const m = new Mesh(new PlaneGeometry(h * w / 118, h * 150 / 118), new MeshStandardMaterial({ map: t, transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.x = -PI / 2; m.position.set(x, T.TOPO + .03, z); m.receiveShadow = true; m.renderOrder = 1; Motor.cena.add(m);
  }
  function placa(p, q) {
    const w = q.x[1] - q.x[0], h = q.z[1] - q.z[0], x = (q.x[0] + q.x[1]) / 2, z = (q.z[0] + q.z[1]) / 2, y = T.TOPO, o = { x, z, rx: 90, cs: 14 };
    p.ex(redondo(w, h, 9), 2.4, "#eef3f1", { ...o, y: y - 1.42, b: .22, r: .62, tex: 3 });                                    // corpo de pedra clara
    p.ex(redondo(w + .1, h + .1, 9.05), .34, q.c, { ...o, y: y - .74, b: .09, r: .3, l: .25 });                               // faixa da cor do grupo
    p.ex(redondo(w - 1.3, h - 1.3, 8.4), .02, mistura(q.c, "#ffffff", .1), { ...o, y: y - .005, b: 0, r: .5, tex: 0 });
    p.ex(redondo(w - 2.1, h - 2.1, 8), .02, mistura(q.c, "#f7faf8", .78), { ...o, y: y + .004, b: 0, r: .7, tex: 3 });
    if (q.risca !== undefined) p.cx(w - 12, .03, .5, q.c, { x, z: q.risca, y: y + .01, b: 0, r: .4 });
    q.l.forEach(([t, lx, lz, lh]) => letreiro(t, lx, lz, lh, q.c));
  }
  /* jardim de cantos redondos com árvores e flores, entre as praças: centro, largura, profundidade */
  function jardim(p, x, z, w, h, n = 3) {
    const y = T.TOPO, r = Math.min(w, h) / 2 * .92, o = { x, z, rx: 90, cs: 10 }; p.ex(redondo(w, h, r), .16, "#ffffff", { ...o, y: y + .09, b: .03, r: .5 }).ex(redondo(w - .4, h - .4, r - .2), .06, "#55a748", { ...o, y: y + .2, b: 0, r: .95, tex: 6 });
    const comp = h > w, L = Math.max(w, h) / 2 - r * .5, F = Math.min(w, h) / 2 - .7; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) * 2 - 1 : 0, q = (rnd() - .5) * F * .7, e = .8 + rnd() * .5; Flora.planta(rnd() < .55 ? "palma" : "copa", x + (comp ? q : t * L), y + .22, z + (comp ? t * L : q), e * 1.15); }
    for (let i = 0; i < n * 2 + 1; i++) { const t = (rnd() * 2 - 1) * L * 1.04, q = (rnd() - .5) * 2 * F; Flora.planta("arbusto", x + (comp ? q : t), y + .2, z + (comp ? t : q), .6 + rnd() * .5, i, ["#ffc83a", "#ffffff", "#ff7aa8", "#ff8a5c"][i % 4]); }
  }
  /* poste de luz e banco de praça */
  const poste = (p, x, z) => p.cl(.1, .16, 4.2, "#33454d", { x, z, y: T.TOPO, n: 12, r: .4 }).cl(.5, .16, .22, "#33454d", { x, z, y: T.TOPO + 4.1, n: 16 }).es(.3, "#fff3cf", { x, z, y: T.TOPO + 4.1, l: 1.8, n: 14 });
  const bancoP = (p, x, z, ry) => Veic.em(p, { x, y: T.TOPO, z, ry }, () => { p.cx(2, .1, .6, "madeira", { y: .5, b: .03, r: .7, tex: 1 }).cx(2, .5, .08, "madeira", { y: .66, z: -.3, rx: -10, b: .03, r: .7, tex: 1 }); [-.8, .8].forEach(a => p.cx(.1, .5, .5, "#33454d", { x: a, b: .02 })); });
  /* passarela em arco entre placas; dir 0 = leste-oeste, 1 = norte-sul */
  function ponte(p, x, z, L, dir, cor) {
    const n = 14, w = 4, y0 = T.TOPO, H = Math.min(2.2, L * .12), pt = i => { const t = i / n - .5; return [t * L, y0 + H * (1 - 4 * t * t) + .06]; }, por = (a, b, u) => dir ? { x: x + u, y: b, z: z + a } : { x: x + a, y: b, z: z + u };
    for (let i = 0; i < n; i++) { const [a, b] = pt(i), [c, d] = pt(i + 1), l = Math.hypot(c - a, d - b) + .03, ang = Math.atan2(d - b, c - a) * 180 / PI, q = por((a + c) / 2, (b + d) / 2 - .16, 0); p.cx(dir ? w : l, .2, dir ? l : w, "#ffffff", { ...q, b: .02, r: .5, tex: 3, ...(dir ? { rx: -ang } : { rz: ang }) }); }
    [-1, 1].forEach(s => { p.tb(Array.from({ length: 9 }, (_, i) => { const [a, b] = pt(i / 8 * n), q = por(a, b + .85, s * (w / 2 - .12)); return [q.x, q.y, q.z]; }), .07, cor, { seg: 22, r: .3, l: .3 }); for (let i = 0; i <= n; i += 2) { const [a, b] = pt(i), q = por(a, b, s * (w / 2 - .12)); p.cl(.045, .045, .86, "#ffffff", { ...q, n: 8 }); } });
  }

  /* a balança do canal: prato azul do Ativo, prato vermelho e roxo do Passivo + PL */
  function balanca(mat) {
    const p = new Peca(), x = 0, z = -6; p.cl(8.6, 9, 1.6, "#eef3f1", { x, z, y: -2.15, n: 56, r: .6, tex: 3 }).cl(8.2, 8.2, .06, "#ffffff", { x, z, y: T.TOPO, n: 56, r: .5, tex: 7 }).to(8.3, .16, "ouro", { x, z, y: T.TOPO, rx: 90, ...OURO });
    p.tr([[3.2, 0], [3, .5], [1.5, .9], [.8, 2], [.6, 6], [.55, 15], [.9, 15.6], [.6, 16.2], [0, 16.6]], "#ffffff", { x, z, y: T.TOPO, n: 36, r: .3 }).es(1, "ouro", { x, y: 16.6, z, ...OURO }).to(3.05, .12, "ouro", { x, z, y: T.TOPO + .5, rx: 90, ...OURO });
    Motor.cena.add(p.fim(mat));
    const b = new Peca(); b.ex([[-9.4, -.16], [0, -.5], [9.4, -.16], [9.4, .16], [0, .5], [-9.4, .16]], .55, "ouro", { b: .08, ...OURO }).es(.42, "ouro", { x: -9.4, ...OURO }).es(.42, "ouro", { x: 9.4, ...OURO }); const br = b.fim(mat); br.position.set(x, 15, z); Motor.cena.add(br);
    const prato = (cor, faz) => { const q = new Peca(); [0, 120, 240].forEach(a => q.tb([[0, 0, 0], [S(a * PI / 180) * 3.6, -7.4, C(a * PI / 180) * 3.6]], .05, "#e9eef0", { seg: 2, ...ACO })); q.tr([[0, -7.9], [2.6, -7.8], [3.9, -7.3], [3.95, -7.1], [3.7, -7.15], [2.4, -7.55], [0, -7.62]], cor, { n: 44, r: .28 }).to(3.85, .1, "ouro", { y: -7.12, rx: 90, ...OURO }); faz(q); const g = q.fim(mat); Motor.cena.add(g); return g; };
    const pilha = (q, l) => l.forEach(([w, h, d, c, X, Y, Z]) => q.cx(w, h, d, c, { x: X, y: -7.55 + Y, z: Z, b: .1, r: .3 }));
    const e = prato(G.ativo, q => pilha(q, [[2.2, 1.7, 2, G.ativo, -1.1, 0, .6], [2, 2.6, 2, "#4a93f0", 1.1, 0, .2], [1.9, 1.3, 1.9, "#7db4f7", -1, 1.7, .5], [1.6, 1, 1.6, "#a9cffb", .1, 0, -1.7]])), d = prato("#ffffff", q => pilha(q, [[2.1, 2.9, 2.1, G.passivo, -1.2, 0, .3], [2.1, 1.9, 2.1, G.pl, 1.1, 0, .5], [1.8, 1.1, 1.8, "#a77cf0", 1.1, 1.9, .4], [1.5, 1, 1.5, "#f0787e", .1, 0, -1.7]]));
    T.balanca = { pos: new Vector3(x, 9, z), br, e, d };
    const anda = t => { const a = S(t * .55) * .055 + S(t * .23) * .02; br.rotation.z = a; [[e, -1], [d, 1]].forEach(([g, s]) => g.position.set(x + s * 9.4 * C(a), 15 + s * 9.4 * S(a) - .3, z)); }; anda(2); Motor.passos.push((dt, t) => { if (!Motor.calmo) anda(t); });
  }

  /* o tubo do resultado: verde é receita, laranja é despesa, dourado é o lucro que chega ao PL */
  function tubo() {
    const z = 32.6, pts = [[-9, -.2, z + 3], [-4, 1.5, z], [12, 1.7, z], [20, 2.6, z], [26, 3.7, z], [32, 2.6, z], [40, 1.7, z], [70, 1.7, z], [90, 1.8, z], [99, 2.2, 29], [101.4, 2.4, 20], [101.4, 2.4, 4], [98, 2.4, -4], [90, 2.4, -6], [72, 2.4, -6], [60, 3, -5.6], [55, 3.2, -3.4], [54, 1.2, -1.6]].map(a => new Vector3(...a)), c = new CatmullRomCurve3(pts, false, "centripetal"); c.arcLengthDivisions = 600; T.curva = c;
    const vid = new Mesh(new TubeGeometry(c, 380, 1.02, 14, false), new MeshStandardMaterial({ color: "#eafcff", roughness: .05, metalness: .1, transparent: true, opacity: .16, depthWrite: false, envMapIntensity: 1.7 })); vid.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "float fv=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),2.); diffuseColor.a=clamp(diffuseColor.a+fv*.6,0.,.9);\n#include <opaque_fragment>"); }; vid.renderOrder = 4; Motor.cena.add(vid);
    const L = c.getLength(), o = new Object3D(), nA = Math.round(L / 6.5), an = new InstancedMesh(new T3.TorusGeometry(1.06, .1, 8, 26), new MeshStandardMaterial({ color: "#ffffff", roughness: .3 }), nA), v = new Vector3(); for (let i = 0; i < nA; i++) { const t = i / (nA - 1); c.getPointAt(t, o.position); o.lookAt(v.copy(o.position).add(c.getTangentAt(t))); o.updateMatrix(); an.setMatrixAt(i, o.matrix); } an.castShadow = true; Motor.cena.add(an);
    const nP = 9, pi = new InstancedMesh(new T3.CylinderGeometry(.2, .32, 1, 12), an.material, nP); for (let i = 0; i < nP; i++) { c.getPointAt((i + .6) / nP * .98, o.position); const h = o.position.y + 1.6; o.rotation.set(0, 0, 0); o.scale.set(1, h, 1); o.position.y = h / 2 - 2.5; o.updateMatrix(); pi.setMatrixAt(i, o.matrix); } Motor.cena.add(pi);
    const n = 40, cap = new InstancedMesh(new T3.RoundedBoxGeometry(.95, .95, 1.25, 2, .16), new MeshStandardMaterial({ roughness: .25, metalness: .04 }), n), pos = Array.from({ length: n }, (_, i) => i / n), VE = new Color(G.result), LA = new Color(G.desp), OU = new Color("#ffc21f"), k = new Color(); cap.frustumCulled = false; cap.castShadow = true; Motor.cena.add(cap); o.scale.set(1, 1, 1);
    const anda = dt => { for (let i = 0; i < n; i++) { const p = pos[i] = (pos[i] + dt * 7.5 / L) % 1; c.getPointAt(p, o.position); o.lookAt(v.copy(o.position).add(c.getTangentAt(p))); const desp = i % 3 === 1, fim = desp ? 1 - suave(.36, .44, p) : 1; o.scale.setScalar(Math.max(.001, fim * Math.min(1, p * 26, (1 - p) * 26))); o.updateMatrix(); cap.setMatrixAt(i, o.matrix); k.copy(desp ? LA : VE).lerp(OU, desp ? 0 : suave(.42, .5, p)); cap.setColorAt(i, k); } cap.instanceMatrix.needsUpdate = true; cap.instanceColor.needsUpdate = true; }; anda(0); Motor.passos.push(dt => { if (!Motor.calmo) anda(dt); });
  }

  /* barcos e o cargueiro de cacau em volta do campus */
  function trafego(mat) {
    const L = []; [["veleiro", "coral", -128, 20, 14, 1.5], ["veleiro", "sol", 128, 34, 16, 1.5], ["veleiro", "turq", 118, -62, 13, 1.4], ["veleiro", "branco", -112, -64, 15, 1.5], ["lancha", "azul", 0, 96, 40, 1.3]].forEach(([k, c, x, z, r, s], i) => { const p = new Peca(); Veic[k](p, c); const g = p.fim(mat); g.scale.setScalar(s); Motor.cena.add(g); L.push({ g, x, z, r, f: i * 1.7, v: .05 + i * .01 }); });
    const n = new Peca(); Veic.navio(n, "#1d3557"); const ng = n.fim(mat); ng.scale.setScalar(1.7); Motor.cena.add(ng);
    const anda = t => { L.forEach(b => { const a = b.f + t * b.v; b.g.position.set(b.x + C(a) * b.r, Mar.Y + S(t * 1.1 + b.f) * .1, b.z + S(a) * b.r * .5); b.g.rotation.y = -a - PI / 2; b.g.rotation.z = S(t * .8 + b.f) * .04; }); ng.position.set(((t * 1.8 + 90) % 340) - 170, Mar.Y, -100); }; anda(4); Motor.passos.push((dt, t) => { if (!Motor.calmo) anda(t); });
  }

  T.monta = async (avanca = () => {}) => {
    const mat = T.mat = Kit.material(), p = new Peca(); T.PLACAS.forEach(q => placa(p, q)); await avanca(.3);
    /* jardins nos vãos entre as praças */
    [[-68, -30, 4.4, 14, 4], [-40, -30, 4.4, 14, 4], [-68, 9, 4.4, 20, 5], [-40, 9, 4.4, 20, 5], [40, -30, 4.4, 14, 4], [68, -30, 4.4, 14, 4], [40, 9, 4.4, 19, 4], [68, 9, 4.4, 19, 4], [-74, 48, 4.4, 15, 4], [-46, 48, 4.4, 15, 4], [18, 48, 4.4, 15, 4], [46, 48, 4.4, 15, 4], [74, 48, 4.4, 15, 4], [-42, -70, 4.4, 15, 4], [-14, -70, 4.4, 15, 4], [14, -70, 4.4, 15, 4], [42, -70, 4.4, 15, 4],
     [-93.6, 1, 2.6, 7, 2], [-14.4, 1, 2.4, 6, 2], [-85, -36.6, 9, 2.4, 2], [93.6, -13, 2.4, 5, 1], [14.6, -13, 2.4, 5, 1], [14.6, 20.5, 2.4, 6, 1], [93.6, 20.5, 2.4, 6, 1], [-20.4, 61, 2.6, 8, 2], [-7.6, 61.5, 2.6, 7, 2], [99.6, 61.5, 2.6, 7, 2], [-99.6, 61.5, 2.4, 7, 1], [-67.6, -57, 2.6, 7, 2], [67.6, -57, 2.6, 7, 2]].forEach(([x, z, w, h, n]) => jardim(p, x, z, w, h, n));
    [[-70, -16], [-38, -16], [-92, 22], [-70, 22.6], [-38, 22.6], [-16, 22.6], [38, -14.4], [70, -14.4], [38, 22.6], [70, 22.6], [-76, 62], [-44, 62], [16, 62], [48, 62], [76, 62], [-44, -56], [44, -56], [-16, -56], [16, -56]].forEach(([x, z]) => poste(p, x, z)); [[-76, -14.6, 180], [-32, -14.6, 180], [-76, 63.8, 180], [-26, 63.8, 180], [20, 63.8, 180], [72, 63.8, 180], [28, 24, 180], [80, 24, 180], [28, -11.4, 180], [80, -11.4, 180], [-34, -52, 180], [34, -52, 180]].forEach(a => bancoP(p, ...a));
    [[-10.05, -6, 4.2, 0, G.ativo], [-40, -44, 11, 1, G.ativo], [40, -44, 11, 1, G.passivo], [40, -6, 7, 1, G.pl], [-54, 32.5, 12, 1, G.ativo], [-14, 53.5, 8, 0, G.fund], [26, 32.5, 12, 1, G.pl]].forEach(a => ponte(p, ...a)); ponte(p, 10.05, -4.6, 4.2, 0, G.pl);
    Motor.cena.add(p.fim(mat)); await avanca(.5); balanca(mat); tubo(); trafego(mat); await avanca(.7);
    Mar.cria([...T.PLACAS.map(q => [(q.x[0] + q.x[1]) / 2, (q.z[0] + q.z[1]) / 2, (q.x[1] - q.x[0]) / 2, (q.z[1] - q.z[0]) / 2]), [0, -6, 9, 9]]);
    Flora.liga();
  };
  /* folha de coqueiro usada pelas peças dos objetos */
  T.coqueiro = (p, o = {}) => { const { x = 0, y = 0, z = 0, h = 4.6, s = 0 } = o, cx = x + S(s * 2.3) * .8, cz = z + C(s * 2.3) * .5; p.tb([[x, y - .3, z], [x + (cx - x) * .2, y + h * .4, z + (cz - z) * .2], [x + (cx - x) * .62, y + h * .78, z + (cz - z) * .62], [cx, y + h, cz]], .11, "#8a6a4a", { seg: 9, r: .9, tex: 1 }); for (let i = 0; i < 12; i++) p.poe(Flora.fronde(), i % 3 ? (i % 2 ? "#3f9a35" : "#2b8038") : "#7fb53c", { x: cx, y: y + h, z: cz, ry: i * 137.5 + s * 40, rz: [16, -4, -18][i % 3], s: .92 + (i % 3) * .10, r: .65, tex: 0 }); return p; };
  return T;
})();
