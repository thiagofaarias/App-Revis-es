/* A ilha-modelo: um país inteiro à vista. Famílias, empresas, governo, bancos e porto trocam moedas; o tanque do meio mostra o PIB. */
window.Ilha = (() => {
  const { Vector3, Group, Mesh, InstancedMesh, Object3D, Color, CatmullRomCurve3, CylinderGeometry, MeshStandardMaterial, MathUtils } = T3, { Peca, OURO, ACO, VIDRO } = Kit, em = Veic.em, PI = Math.PI, S = Math.sin, C = Math.cos;
  const I = { lugar: [-17, -24], pos: new Vector3(), R: 26, on: false }, damp = MathUtils.damp, CORES = { C: "#ff5a43", W: "#ffc21f", T: "#17a557", G: "#0f7fd8", S: "#ff4f8b", I: "#7c5cd6", X: "#ff8a1f", M: "#0cc0b4" };
  I.CORES = CORES;
  /* pontos de cada bairro (x, y, z) e altura dos rótulos */
  const L = { fam: [-12, 1, 9.5], emp: [12.5, 1, 8.5], gov: [0, 1, -15], ban: [15, 1, -7.5], por: [-20.5, 1, -5.5], fila: [0, 1, 17] };
  I.rot = { pib: [0, 15.4, 0], fam: [-12, 6.2, 9.5], emp: [12.5, 8, 7], gov: [-1.2, 9.6, -15], juro: [15, 8.6, -8], por: [-20.5, 8.8, -5.5], fila: [0, 4.2, 17.4], inf: [-7.4, 10.4, -6.6], cam: [-14, 8.2, -13.4], res: [21, 5.2, -1.4], sefaz: [8, 7, -14.6] };
  const borda = (r, f = 1) => Array.from({ length: 144 }, (_, i) => { const a = i / 144 * 2 * PI, k = r * (1 + (.05 * S(a * 3 + 1) + .035 * S(a * 5 + 2.2) + .02 * S(a * 9)) * f); return [C(a) * k * 1.06, S(a) * k * .92]; });
  let u = null, moedas, gente, tanque, mat; const N = 230, o = new Object3D(), _c = new Color(), _v = new Vector3(), fl = {}, alvo = {};

  function solo(p) {
    const R = I.R, chapa = (r, h, y, c, f, tex) => p.ex(borda(r, f), h, c, { rx: -90, y: y - .3 - h / 2, b: .3, r: .95, tex });
    chapa(R + 1.5, .5, .24, "#6fd3cf", 1, 0); chapa(R, 1.3, .7, "areia", 1, 3); chapa(R - 2.1, .8, 1.02, "#5c9147", 1, 6); chapa(R - 3, .3, 1.1, "#6a9f50", 1, 6);
    /* praça e ruas */
    p.cl(6.4, 6.6, .24, "#e9edf0", { y: .98, n: 56, r: .7 }).to(6.2, .1, "sol", { rx: 90, y: 1.22, l: .5 }); for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; p.cx(.07, .02, 1.5, "#b9c6cf", { x: S(a) * 5.2, z: C(a) * 5.2, y: 1.215, ry: a * 180 / PI, b: 0 }); }
    const rua = pts => { const c = new CatmullRomCurve3(pts.map(([x, z]) => new Vector3(x, 0, z))), n = 26; for (let i = 0; i < n; i++) { const a = c.getPointAt(i / n), b = c.getPointAt((i + 1) / n), g = Math.atan2(b.x - a.x, b.z - a.z) * 180 / PI, d = a.distanceTo(b); p.cx(1.7, .1, d + .5, "#4b555c", { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, y: 1.1, ry: g, b: 0, r: .9 }); if (i % 2) p.cx(.1, .02, d * .8, "#ffe9a8", { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, y: 1.2, ry: g, b: 0 }); } };
    rua([[-6, 3], [-9, 5], [-12, 8]]); rua([[6, 3], [9, 4.6], [12, 6]]); rua([[0, -6], [.6, -9], [0, -12]]); rua([[6, -2.5], [10, -4.4], [13, -5]]); rua([[-6, -1.5], [-12, -3.5], [-18.5, -5.4]]); rua([[0, 6], [.4, 11], [0, 14.4]]);
  }
  function bairros(p) {
    /* famílias */
    [[-15.5, 6.4, 24, "coral"], [-11.6, 5.8, 8, "azul"], [-17.4, 10, 40, "sol"], [-13.6, 9.8, 16, "folha"], [-9.6, 9.6, 0, "rosa"], [-15.6, 13.6, 30, "turq"], [-11.4, 13.8, 10, "laranja"], [-7.6, 13.2, -6, "lilas"], [-8.2, 17, 0, "coral"]].forEach(([x, z, ry, c], i) => PK.casa(p, { x, y: 1.1, z, ry, s: 2.05 + (i % 3) * .16 }, c));
    /* empresas */
    PK.fabrica(p, { x: 10.4, y: 1.1, z: 5.8, ry: -12, s: 3 }, "azul"); PK.fabrica(p, { x: 15.6, y: 1.1, z: 7.2, ry: -24, s: 2.6 }, "petro"); PK.fabrica(p, { x: 11.4, y: 1.1, z: 11.4, ry: -10, s: 2.7 }, "verde");
    [[17.4, 12, 5.6, "#9fc4dc"], [19.6, 8.6, 4.4, "#d9c39a"], [16, 15, 3.8, "#c9d6df"]].forEach(([x, z, h, c]) => { p.cx(2.2, h, 2.2, c, { x, y: 1.1, z, b: .06, r: .3 }); for (let i = 0; i < h / .8 - 1; i++) p.cx(2.26, .3, 2.26, "#2d5d7b", { x, y: 1.6 + i * .8, z, b: .01, r: .1, l: .5 }); });
    /* governo e SEFAZ */
    PK.palacio(p, { x: -1.2, y: 1.1, z: -14.8, s: 3.7 }, "verde", "GOVERNO"); p.cx(4, 3.2, 3, "creme", { x: 8, y: 1.1, z: -14.6, b: .05 }).cx(4.3, .3, 3.3, "azul", { x: 8, y: 4.3, z: -14.6, b: .05 }).placa("SEFAZ", 3.2, .9, "azul", { x: 8, y: 4.7, z: -13.1 }); for (let i = 0; i < 4; i++) p.cx(.62, 1, .06, "#7fc2e8", { x: 6.7 + i * .87, y: 2.4, z: -13.09, b: .02, l: .5 });
    p.cl(.05, .07, 7, "gelo", { x: -6.6, y: 1.1, z: -14, n: 10, ...ACO }).cx(1.9, 1.2, .05, "verde", { x: -5.62, y: 6.7, z: -14, b: .01, l: .2 }).ex([[-.75, 0], [0, .46], [.75, 0], [0, -.46]], .03, "sol", { x: -5.62, y: 7.3, z: -13.96, b: 0, l: .3 }).cl(.27, .27, .04, "azul", { x: -5.62, y: 7.3, z: -13.95, rx: 90, l: .3 });
    /* bancos e Banco Central */
    PK.banco(p, { x: 13.4, y: 1.1, z: -8.8, ry: -22, s: 2.7 }, "petro", "BC"); PK.banco(p, { x: 18.6, y: 1.1, z: -5.4, ry: -34, s: 2.2 }, "lilas", "BANCOS");
    /* cofre das reservas */
    p.cl(2, 2.1, .3, "grafite", { x: 21, y: 1.1, z: -1.4, n: 32 });
    /* porto */
    p.cx(9, .6, 7, "#8d979e", { x: -23.4, y: .75, z: -5.6, b: .04, r: .9 }); [-3.4, -7.8].forEach((z, j) => em(p, { x: -24.6, y: 1.35, z, s: 1.05 }, () => { [[-1.1, -1], [1.1, -1], [-1.1, 1], [1.1, 1]].forEach(([x, q]) => p.cx(.24, 5, .24, "coral", { x, z: q, b: .02 })); p.cx(8, .3, .34, "coral", { x: -1.4, y: 5, b: .03 }).cx(2.7, .24, 2.4, "vinho", { y: 4.6, b: .03 }).tb([[-5, 5.2, 0], [0, 7.2, 0], [2.4, 5.2, 0]], .05, "grafite", { seg: 12 }).cx(.1, 2.3, .1, "grafite", { x: -3.8, y: 2.8, b: 0 }); PK.cont(p, { x: -3.8, y: 2.3 }, j ? "sol" : "azul", 1.5); }));
    for (let i = 0; i < 14; i++) PK.cont(p, { x: -19.6 - (i % 3) * 1.75, y: 1.35 + (i / 9 | 0) * .62, z: -1.9 + (i % 9 / 3 | 0) * -.9 + (i > 8 ? -.45 : 0), s: 1.35 }, ["coral", "azul", "sol", "verde", "laranja", "turq", "vinho"][i % 7]);
    em(p, { x: -31.4, y: -.05, z: -5.6, ry: 90, s: 1.25 }, () => Mapa.navio(p, "#1d3557", 2));
    /* placa do câmbio */
    p.cl(.14, .2, 5, "grafite", { x: -14, y: 1.1, z: -13.4, n: 14 });
    /* termômetro da inflação: vidro; o líquido é peça viva */
    p.cl(1.5, 1.7, .3, "branco", { x: -7.4, y: 1.1, z: -6.6 }).es(1, "verm", { x: -7.4, y: 2.2, z: -6.6, l: .5 }).cl(.62, .62, 6.6, "gelo", { x: -7.4, y: 2.7, z: -6.6, v: 1 }).es(.62, "gelo", { x: -7.4, y: 9.3, z: -6.6, v: 1 }); for (let i = 0; i < 7; i++) p.cx(i % 2 ? .3 : .5, .06, .05, "grafite", { x: -6.65, y: 3.4 + i * .85, z: -6.1, b: 0 });
    /* fila do emprego */
    p.cx(9.4, .16, 4.4, "#dfe6ea", { x: 0, y: 1.08, z: 17.2, b: .04, r: .8 }).placa("VAGAS", 2.6, .74, "azul", { x: 0, y: 2.7, z: 15 }); [-1.1, 1.1].forEach(x => p.cl(.06, .06, 1.7, "grafite", { x, y: 1.1, z: 15, n: 8 }));
    /* praia, árvores e bancos de praça */
    for (let i = 0; i < 44; i++) { const a = i * 2.399 + .3, r = i < 22 ? 23.2 + (i % 3) * .5 : 8.6 + (i * 7 % 13), x = C(a) * r * 1.04, z = S(a) * r * .9, perto = [[-12, 10, 6.6], [14, 9, 7], [2, -14.6, 9], [16, -7, 5.4], [-22, -5, 6], [0, 16, 5.4], [0, 0, 7], [-7.4, -6.6, 2.4], [21, -1.4, 3], [-14, -13.4, 1.6]].some(([q, w, d]) => Math.hypot(x - q, z - w) < d); if (perto) continue; if (i < 22) Mapa.coqueiro(p, { x, y: .9, z, h: 3.8 + (i % 4) * .5, s: i }); else { const h = 1.1 + (i % 3) * .3; Flora.planta(i % 5 ? "copa" : "arbusto", I.pos.x + x, i % 5 ? 1.05 : 1.15, I.pos.z + z, i % 5 ? .95 + (i % 3) * .12 : 1.7, i, ["#ffc83a", "#ff5d8f"][i % 2]); } }
  }
  /* fluxos: caminho em arco entre os bairros; a quantidade de moedas acompanha o valor */
  const arco = (a, b, h, lado = 0) => new CatmullRomCurve3([new Vector3(a[0], 2.4, a[1]), new Vector3((a[0] * 2 + b[0]) / 3 + lado, h, (a[1] * 2 + b[1]) / 3 + Math.abs(lado) * .4), new Vector3((a[0] + b[0] * 2) / 3 + lado, h, (a[1] + b[1] * 2) / 3 + Math.abs(lado) * .4), new Vector3(b[0], 2.4, b[1])]);
  const FL = { C: [[-10, 11.6], [10.6, 12.4], 5.4, 0, 11], W: [[10.4, 7], [-10, 7.6], 9.4, 0, 16], T: [[-13.4, 5], [-3.6, -11.4], 6, -3, 12], G: [[2, -11.6], [10.6, 3], 7, 2.4, 12], S: [[-9, 5], [12.4, -6], 12, 0, 12], I: [[15.4, -4.6], [14.6, 5], 6.4, 2.4, 12], X: [[-22, -2.4], [9, 3], 12.6, 0, 12], M: [[-13.6, 7], [-21.6, -1.4], 5.8, -2, 12] };

  I.monta = () => {
    mat = Kit.material(); const g = I.g = new Group(); g.position.copy(I.pos); g.position.y = 0; Motor.cena.add(g); const p = new Peca(); solo(p); bairros(p); const vivos = I.v = {};
    const fum = [PK.fumaca(p, 5, 11.6, 5.2, 5, "gelo"), PK.fumaca(p, 5, 16.6, 4.7, 6.4, "gelo"), PK.fumaca(p, 5, 12.5, 4.8, 10.6, "gelo")];
    /* tanque do PIB */
    p.cl(3.1, 3.3, .5, "grafite", { y: 1.2, n: 48 }).cl(2.9, 2.9, 12, "gelo", { y: 1.7, n: 48, v: 1, aberto: 1 }).to(2.92, .12, "branco", { rx: 90, y: 13.7 }).to(2.92, .1, "branco", { rx: 90, y: 1.75 }); for (let i = 0; i <= 10; i++) p.cx(i % 5 ? .5 : .9, .07, .06, "grafite", { x: 0, y: 1.7 + i * 1.2, z: 2.98, b: 0 });
    const alvoY = vivos.alvo = p.parte(0, 0, 0); alvoY.to(3.12, .13, "folha", { rx: 90, l: 1.6 }).placa("pleno emprego", 3.3, .62, "folha", { x: 0, y: .22, z: 3.2 });
    vivos.liq = p.parte(-7.4, 2.8, -6.6); vivos.liq.cl(.42, .42, 1, "verm", { l: .7 });
    vivos.dol = p.parte(-14, 6.1, -13.4); PK.moeda(vivos.dol, { r: 1.5 }, "US$"); vivos.dol.placa("câmbio", 2, .5, "laranja", { y: -2.5 });
    vivos.ouro = Array.from({ length: 9 }, (_, i) => { const q = p.parte(20.1 + (i % 3) * .9, 1.4 + (i / 3 | 0) * .42, -1.4 + (i % 2) * .1); q.ex([[-.36, 0], [.36, 0], [.27, .34], [-.27, .34]], 1.7, "ouro", { ...OURO, b: .03 }); return q; });
    /* mercado de trabalho: quem perde a vaga anda da fábrica até a fila; quem é contratado faz o caminho de volta, com capacete */
    vivos.gente = Array.from({ length: 26 }, (_, i) => { const q = Gente.nova({ esc: .86, ate: 210, corpo: i % 2 ? "mulher" : "homem", extras: i % 3 === 2 ? [["mochila", ["#1c7fe0", "#ffc21f", "#17a557"][i % 9 / 3 | 0]]] : i % 4 === 1 ? [["maleta", "#6b3b22"]] : [] }); q.papel = ""; q.vez = -1; return q; });
    g.add(p.fim(mat)); I.fum = fum;
    tanque = new Mesh(new CylinderGeometry(2.72, 2.72, 1, 48), new MeshStandardMaterial({ color: "#1c8fe8", roughness: .12, metalness: .05, emissive: "#0a4fa0", emissiveIntensity: .35 })); tanque.castShadow = true; g.add(tanque);
    moedas = new InstancedMesh(new CylinderGeometry(.34, .34, .13, 18), new MeshStandardMaterial({ roughness: .28, metalness: .25, emissiveIntensity: .3 }), N); moedas.frustumCulled = false; moedas.castShadow = true; for (let i = 0; i < N; i++) { o.scale.setScalar(0); o.updateMatrix(); moedas.setMatrixAt(i, o.matrix); moedas.setColorAt(i, _c.set("#ffc21f")); } g.add(moedas);
    for (const k in FL) { const [a, b, h, l] = FL[k], c = arco(a, b, h, l), pts = c.getSpacedPoints(60); fl[k] = { pts, n: 0, L: c.getLength() }; }
    /* trocas com o resto do mundo: saem do porto da ilha para três continentes */
    const pt = (lo, la) => { const [x, z] = Mapa.P(lo, la); return new Vector3(x, 1.5, z); }, porto = new Vector3(I.pos.x - 24, 2.5, I.pos.z - 5.6), DEST = I.dest = [pt(-74, 40), pt(4, 51), pt(121, 31)];
    I.arcos = DEST.flatMap((d, i) => [{ t: "X", a: Mapa.arco(porto, d, CORES.X, { alt: 74 + i * 24, lado: -14, r: 1.1, n: 12, v: .32 }), k: [.34, .3, .36][i] }, { t: "M", a: Mapa.arco(d, porto, CORES.M, { alt: 56 + i * 18, lado: 22, r: 1.1, n: 12, v: .32 }), k: [.34, .3, .36][i] }]);
    const cof = new Vector3(I.pos.x + 21, 3, I.pos.z - 1.4); I.capE = Mapa.arco(DEST[1], cof, "#ffd23f", { alt: 74, lado: 10, r: 1.3, n: 16, v: .5 }); I.capS = Mapa.arco(cof, DEST[1], "#ffd23f", { alt: 74, lado: 10, r: 1.3, n: 16, v: .5 });
    I.mostra(Modelo.base()); Object.assign(u, JSON.parse(JSON.stringify(alvo)));
    Motor.passos.push(passo);
  };
  /* recebe o resultado do modelo e define para onde cada peça viva caminha */
  I.mostra = r => {
    const lim = (v, a, z) => Math.max(a, Math.min(z, v)), un = 13.5; Object.assign(alvo, { Y: lim(6 + (r.Y - 1000) * .032, .6, 11.6), yp: lim(6 + (r.yp - 1000) * .032, .6, 11.6), inf: lim(r.inf * .62 + .4, .25, 6.2), E: r.aberta ? lim((r.E / 5 - 1) * 4, -2.6, 3.4) : 0, u: r.u, res: r.regime === undefined ? lim(5 + r.res / 9, 0, 9) : 5, cap: r.cap || 0,
      f: { C: r.C / un, W: r.Y / un * .8, T: Math.max(0, r.T) / un, G: r.G / un, S: Math.max(0, r.Y - r.T - r.C) / un, I: Math.max(0, r.I) / un, X: r.X / un, M: r.Mi / un }, X: r.X, M: r.Mi, aberta: r.aberta }); if (!u) u = JSON.parse(JSON.stringify(alvo));
  };
  const grossura = () => { const d = Camera.m.dist.x; return .42 + .58 * Mapa.suave(80, 170, d) + Mapa.suave(100, 700, d) * 4.4; };
  I.comercio = v => { I.fora = v; Motor.sombraSuja = 3; };                                             // liga os arcos com o mundo (só na sala de comando)
  function passo(dt, t) {
    const perto = Math.hypot(Camera.centro.x - I.pos.x, Camera.centro.z - I.pos.z) < 260 || Camera.m.dist.x > 230; I.g.visible = perto; const l = Motor.calmo ? 60 : 2.6; for (const k of ["Y", "yp", "inf", "E", "u", "res", "X", "M"]) u[k] = damp(u[k], alvo[k], l, dt); for (const k in u.f) u.f[k] = damp(u.f[k], alvo.f[k], l, dt);
    const fora = I.fora && alvo.aberta; I.arcos.forEach(({ t: q, a, k }) => { const al = fora && u[q] > 1 ? .85 : 0; a.u.uA.value = damp(a.u.uA.value, al, 4, dt); a.w.visible = a.u.uA.value > .01; a.u.uR.value = (.16 + u[q] / 120 * .5 * k * 3) * grossura(); });
    [[I.capE, 1], [I.capS, -1]].forEach(([a, s]) => { const on = fora && alvo.cap * s > .8; a.u.uA.value = damp(a.u.uA.value, on ? .95 : 0, 4, dt); a.w.visible = a.u.uA.value > .01; a.u.uR.value = (.24 + Math.min(1, Math.abs(alvo.cap) / 40)) * grossura(); });
    if (!perto || Camera.m.dist.x > 420) { moedas.visible = false; return; } moedas.visible = true;
    const V = I.v; tanque.scale.y = u.Y; tanque.position.y = 1.72 + u.Y / 2; V.alvo.g.position.y = 1.72 + u.yp; V.liq.g.scale.y = u.inf; V.dol.g.position.y = 5.6 + u.E * .55; V.dol.g.rotation.y = Motor.calmo ? 0 : S(t * .7) * .5;
    V.ouro.forEach((q, i) => { q.g.visible = i < Math.round(u.res); }); trabalho(V.gente, Math.max(0, Math.min(20, Math.round(u.u))), dt);
    if (!Motor.calmo) I.fum.forEach(f => f(t));
    let i = 0; for (const k in fl) { const f = fl[k], n = Math.min(70, Math.round(u.f[k])); _c.set(CORES[k]); for (let j = 0; j < n && i < N; j++, i++) { const q = ((Motor.calmo ? 0 : t * 5.2 / f.L) + j / n) % 1, x = q * 60, a = f.pts[x | 0], b = f.pts[Math.min(60, (x | 0) + 1)], w = x % 1, s = Math.min(1, q * 9, (1 - q) * 9), z = (j * 7 % 5 - 2) * .26; o.position.set(a.x + (b.x - a.x) * w + z * .3, a.y + (b.y - a.y) * w + z * .25, a.z + (b.z - a.z) * w + z); o.rotation.set(PI / 2, 0, Motor.calmo ? 0 : t * 1.6 + j); o.scale.setScalar(Math.max(.001, s)); o.updateMatrix(); moedas.setMatrixAt(i, o.matrix); moedas.setColorAt(i, _c); } } moedas.count = i; moedas.instanceMatrix.needsUpdate = true; if (moedas.instanceColor) moedas.instanceColor.needsUpdate = true;
  }
  /* a taxa de desemprego decide quantos ficam na fila; o resto trabalha em volta da fábrica */
  const FILA = i => [-3.9 + (i % 10) * .92, 16.3 + (i / 10 | 0) * 1.5], TRAB = i => [[8.2, 15.4], [10, 15.9], [11.8, 15.2], [13.6, 15.7], [15.4, 15], [17.2, 15.4], [8.6, 7.4], [19.4, 8.4], [19.6, 11], [9.4, 17], [12.6, 17.1], [16, 16.8]][i % 12], OFI = ["martela", "opera", "leva", "fala", "opera", "ouve", "martela", "opera", "aponta", "fala", "entrega", "opera"];
  let nf = -1; function trabalho(l, fila, dt) {
    if (nf < 0) l.forEach((q, i) => { const f = i < fila; poeEm(q, f ? "fila" : "trab", f ? i : i - fila, true); });
    else if (nf !== fila) { const F = l.filter(q => q.papel === "fila").sort((a, b) => a.vez - b.vez), T = l.filter(q => q.papel === "trab").sort((a, b) => b.vez - a.vez); while (F.length < fila && T.length) { const q = T.shift(); F.push(q); q.papel = "fila"; } while (F.length > fila) { const q = F.shift(); T.push(q); q.papel = "trab"; q.vez = -1; } F.forEach((q, i) => poeEm(q, "fila", i)); const uso = new Set(T.filter(q => q.vez >= 0 && q.papel === "trab" && q.la).map(q => q.vez)); let k = 0; T.forEach(q => { if (q.la && q.vez >= 0) return; while (uso.has(k)) k++; uso.add(k); poeEm(q, "trab", k); }); }
    nf = fila; l.forEach(q => { q.on = q.papel === "fila" || q.vez < 12 || !!q.rota; Gente.caminha(q, dt); });
  }
  function poeEm(q, papel, vez, ja) {
    q.papel = papel; q.vez = vez; q.la = papel === "trab"; const [x, z] = papel === "fila" ? FILA(vez) : TRAB(vez), px = I.pos.x + x, pz = I.pos.z + z, g = papel === "fila" ? (vez % 10 === 0 ? PI : -PI / 2) + (vez * 37 % 10 - 5) * .05 : PI + (vez * 53 % 20 - 10) * .08, clipe = papel === "fila" ? ["espera", "celular", "triste", "parado", "espera", "ouve", "aflito"][vez % 7] : OFI[vez % 12], humor = papel === "fila" ? -.65 : .6; q.y = 1.22; const cap = q.extras.findIndex(e => e[0] === "capacete");
    if (papel === "trab" && cap < 0) { q.extras.push(["capacete", [1, .87, .35]]); q.partes.push("capacete"); q.fl |= 8; } if (papel === "fila" && cap >= 0) { q.extras.splice(cap, 1); q.partes.splice(q.partes.indexOf("capacete"), 1); q.fl &= ~8; } const cel = clipe === "celular", ic = q.extras.findIndex(e => e[0] === "celular"); if (cel && ic < 0) { q.extras.push(["celular", [.35, .38, .44]]); q.partes.push("celular"); } if (!cel && ic >= 0) { q.extras.splice(ic, 1); q.partes.splice(q.partes.indexOf("celular"), 1); }
    if (ja || Motor.calmo) { q.x = px; q.z = pz; q.g = q.rumo = g; q.rota = null; q.a = clipe; q.b = null; q.humor = humor; return; } const longe = Math.abs(q.x - px) > 3; Gente.vai(q, longe ? [[px + (q.x - px) * .5, I.pos.z + 18.9 + (q.sem - .5) * 1.2], [px, pz]] : [[px, pz]], { g, clipe, humor, corre: longe && papel === "trab" });
  }
  I.ponto = k => { const a = I.rot[k]; return new Vector3(I.pos.x + a[0], a[1], I.pos.z + a[2]); };
  I.vista = (o = {}) => ({ x: I.pos.x, y: 3.4, z: I.pos.z, guina: .06, mergulho: .5, dist: 78, tempo: .9, ...o });
  return I;
})();
