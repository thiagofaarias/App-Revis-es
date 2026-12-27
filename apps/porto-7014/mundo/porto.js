/* Monta o porto: 15 docas em três andares, o tubo por onde a carga viaja, a cidade ao fundo e o trânsito. */
window.Porto = (() => {
  const { Vector3, Group, Mesh, InstancedMesh, Matrix4, Quaternion, Color, CatmullRomCurve3, TubeGeometry, CylinderGeometry, MeshStandardMaterial, Object3D, MathUtils } = T3, { Peca, OURO, ACO } = Kit, PI = Math.PI;
  const P = { docas: [], por: {}, RAIO: 10.6 }, PASSO = [23.6, 26.6, 30.5], ALT = [0, 5.5, 11];
  const lugar = i => { const f = i / 5 | 0, k = i % 5, x = (f === 1 ? 2 - k : k - 2) * PASSO[f]; return new Vector3(x, ALT[f] + (i === 7 ? 1.2 : 0), 31 - f * 33 - Math.abs(k - 2) * 1.8); };
  const ang = (n, i) => (n < 2 ? 0 : (i / (n - 1) - .5) * Math.min(236, 27 * (n - 1))) * PI / 180;   // objetos em arco na frente da doca

  function base(d, n) {
    const p = new Peca(), R = P.RAIO, c = d.cor, y = d.pos.y;
    p.tr([[0, -.02], [R - .9, 0], [R - .28, -.05], [R, -.32], [R - .06, -.72], [R - 1.1, -1.25], [R - 4.5, -1.7], [0, -1.9]].reverse(), "branco", { n: 72, r: .36, t: "painel" });
    p.tr([[R - 2.5, .012], [R - 2.38, .05], [R - 2.24, .05], [R - 2.12, .012]].reverse(), c, { n: 72, r: .3 }).cl(5.7, 5.7, .06, "gelo", { n: 56, r: .55, t: "painel" }).to(5.7, .07, "ouro", { rx: 90, y: .05, ...OURO }); p.to(R - .1, .1, c, { rx: 90, y: -.5, l: .9 });
    if (y > 2) for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + .3; p.tb([[Math.cos(a) * 5.4, -1.4, Math.sin(a) * 5.4], [Math.cos(a) * 4.2, -y * .5 - .8, Math.sin(a) * 4.2], [Math.cos(a) * 6.4, -y - 1.6, Math.sin(a) * 6.4]], .52, "branco", { seg: 12 }); }
    else p.cl(R - 3, R - 4.2, 1.6, "gelo", { y: -3, n: 40 });
    for (let i = 0; i < n; i++) { const a = ang(n, i), x = Math.sin(a) * 7.9, z = Math.cos(a) * 7.9; p.cl(1.42, 1.56, .26, "branco", { x, z, n: 32 }).to(1.44, .055, c, { x, z, y: .27, rx: 90, l: .5 }); }
    const mv = new Peca(); cais(p, mv, R, c, d.i, ang(n, n - 1) * 180 / PI); const g = p.fim(d.mat); d.g.add(g); d.movel = mv.fim(d.mat); d.g.add(d.movel);
    /* anel de progresso: um segmento por ideia aprendida */
    d.segs = new InstancedMesh(new T3.RoundedBoxGeometry(1, .18, .34, 1, .06), new MeshStandardMaterial({ roughness: .3 }), n); const o = new Object3D(), tot = 2 * PI * .74, w = tot / n; for (let i = 0; i < n; i++) { const a = -tot / 2 + (i + .5) * w; o.position.set(Math.sin(a) * (R - .2), -.09, Math.cos(a) * (R - .2)); o.rotation.y = a; o.scale.set((R - .2) * w * .93, 1, 1); o.updateMatrix(); d.segs.setMatrixAt(i, o.matrix); d.segs.setColorAt(i, new Color("#cfdcdc")); } d.g.add(d.segs);
    /* jardim que aparece com o domínio */
    const j = new Peca(); [145, 215, 158, 202, 170, 190].map(a => [Math.sin(a * PI / 180) * 9, Math.cos(a * PI / 180) * 9]).forEach(([x, z], i) => { j.cl(.62, .5, .5, "branco", { x, z }); palma(j, x, .45, z, 1.7 + (i % 3) * .5, i); }); d.jardim = j.fim(d.mat); d.jardim.visible = false; d.g.add(d.jardim);
  }
  /* o que faz a doca parecer cais: calçadão de madeira, defensas, postes, cabeços com corda e a guarda de trás */
  const TABUA = ["#b07a4c", "#a36b40", "#bd8858", "#986039"];
  function cais(p, mv, R, c, i, fim) {
    const n = 124, r = 9.94, L = 2 * PI * r / n, pol = (a, q) => [Math.sin(a) * q, Math.cos(a) * q];
    for (let k = 0; k < n; k++) { const a = k / n * 2 * PI, [x, z] = pol(a, r); p.cx(L * .93, .06, .74, TABUA[(k * 7 + i * 3 + (k >> 2)) % 4], { x, z, y: -.058, ry: a * 180 / PI, rx: 2.2, b: 0, t: "madeira", r: .62 }); }
    p.to(9.54, .035, "ouro", { rx: 90, y: .006, ...OURO });
    for (let k = 0; k < 26; k++) { const a = (k + .5) / 26 * 2 * PI, [x, z] = pol(a, R + .02); p.to(.27, .11, "grafite", { x, z, y: -.86, ry: a * 180 / PI, r: .85 }); }                                         // defensas de borracha
    const rad = PI / 180; [fim + 14, 346 - fim].forEach(g => { const [x, z] = pol(g * rad, 6.55), [bx, bz] = pol(g * rad, 7.12); mv.cl(.2, .27, .22, "grafite", { x, z, n: 16 }).cl(.065, .1, 3.1, "petro", { x, z, y: .2, n: 12, ...ACO }).to(.12, .03, "ouro", { x, z, y: 1.1, rx: 90, ...OURO }).tb([[x, 3.2, z], [(x + bx) / 2, 3.62, (z + bz) / 2], [bx, 3.42, bz]], .045, "petro", { seg: 10, ...ACO }).cl(.09, .3, .2, "petro", { x: bx, z: bz, y: 3.2, n: 18 }).es(.17, "sol", { x: bx, y: 3.17, z: bz, l: 2.2, n: 14 }); mv.to(.24, .075, i % 2 ? "coral" : "branco", { x: x + (bx - x) * .22, y: 1.75, z: z + (bz - z) * .22, ry: g }).to(.24, .079, "sol", { x: x + (bx - x) * .22, y: 1.75, z: z + (bz - z) * .22, ry: g, arco: 70 }); });
    const g0 = [146, 163, 180, 197, 214].map(g => pol(g * rad, R - .42)); g0.forEach(([x, z], k) => { p.cl(.13, .17, .34, "grafite", { x, z, y: -.05, n: 14, ...ACO }).cl(.2, .2, .09, "ouro", { x, z, y: .27, n: 16, ...OURO }); if (k) { const [a, b] = g0[k - 1]; p.tb([[a, .2, b], [(a * 3 + x) / 4, .05, (b * 3 + z) / 4], [(a + x) / 2, 0.01, (b + z) / 2], [(a + x * 3) / 4, .05, (b + z * 3) / 4], [x, .2, z]], .045, "areia", { seg: 14, t: "pano" }); } });
    const [ex, ez] = pol(177 * rad, 8.25); mv.cl(.34, .34, .8, i % 3 ? "azul" : c, { x: ex, z: ez, n: 22 }).to(.345, .028, "ouro", { x: ex, z: ez, y: .24, rx: 90, ...OURO }).to(.345, .028, "ouro", { x: ex, z: ez, y: .56, rx: 90, ...OURO }).cl(.3, .3, .02, "grafite", { x: ex, z: ez, y: .79, n: 20 }); const [fx, fz] = pol(186 * rad, 7.9); for (let k = 0; k < 3; k++) mv.to(.26 - k * .03, .05, "areia", { x: fx, z: fz, y: .05 + k * .085, rx: 90, t: "pano" });
  }
  function palma(p, x, y, z, h, s = 0) {
    const cx = x + Math.sin(s * 2) * .35, cz = z + Math.cos(s * 2) * .25; p.tb([[x, y, z], [(x + cx) / 2 + .08, y + h * .55, (z + cz) / 2], [cx, y + h, cz]], .1, "madeira", { seg: 6, r: .8 });
    for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI + s, X = Math.cos(a), Z = Math.sin(a); p.poe(new T3.SphereGeometry(.5, 8, 5), i % 2 ? "folha" : "verde", { x: cx + X * .55, y: y + h - .02, z: cz + Z * .55, sx: 1.35, sy: .16, sz: .42, ry: -a * 180 / PI, rz: -22, r: .7 }); }
  }

  /* cidade ao fundo: a encosta, o casario colorido e o elevador, todos do futuro */
  function cidade(mat) {
    const p = new Peca(), r = (a, b) => a + Math.random() * (b - a); let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
    const curva = x => -84 - Math.cos(x / 130 * PI / 2) * 16 + 10 * Math.sin(x * .03);
    for (let i = 0; i < 46; i++) { const x = -165 + i * 7.4, z = curva(x), h = 11 + 5 * Math.sin(x * .05 + 1) + rnd() * 4; p.poe(new T3.IcosahedronGeometry(1, 2), i % 3 ? "mata" : "verde", { x, y: -2, z: z - 6, sx: 9, sy: h, sz: 11, r: .95 }); if (i % 2) p.poe(new T3.IcosahedronGeometry(1, 2), "folha", { x: x + 3, y: -2, z: z - 1, sx: 6, sy: h * .62, sz: 7, r: .95 }); }
    const K = ["coral", "sol", "rosa", "turq", "azul", "branco", "laranja", "ceu", "creme", "folha"];
    for (let f = 0; f < 3; f++) for (let i = 0; i < 40; i++) { const x = -118 + i * 6 + f * 2.4, z = curva(x) + 9 - f * 5.4, y = -1 + f * 4.6, h = 4.6 + rnd() * 3.4, w = 4.2 + rnd() * 1.4, k = K[(i * 7 + f * 3 + (rnd() * 3 | 0)) % K.length]; if (Math.abs(x + 34) < 6) continue; p.cx(w, h, 4.4, k, { x, y, z, b: .14, r: .6 }); p.cx(w + .3, .3, 4.7, "branco", { x, y: y + h, z, b: .08 }); for (let a = 0; a < 3; a++) p.cx(.7, 1.15, .1, a % 2 ? "sol" : "ceu", { x: x + (a - 1) * w * .29, y: y + h * .45, z: z + 2.22, b: 0, l: .55, r: .2 }); if (i % 4 === 0) p.es(w * .36, "gelo", { x, y: y + h + .3, z, r: .2 }); }
    /* elevador */ const ex = -34, ez = curva(ex) + 10; p.cx(5, 27, 5, "branco", { x: ex, y: -1, z: ez, b: .5 }).cx(3.4, 19, 5, "branco", { x: ex, y: -1, z: ez - 14, b: .4 }).cx(4, 2.6, 16, "branco", { x: ex, y: 18.5, z: ez - 7, b: .4 }).cx(5.4, 2.2, 5.4, "ouro", { x: ex, y: 26, z: ez, b: .3, ...OURO }); [0, 1, 2].forEach(i => p.cx(.7, 21, .2, "ceu", { x: ex - 1.4 + i * 1.4, y: 2, z: ez + 2.52, b: 0, l: 1, r: .1 })); p.cx(4.1, 1.1, 14, "ceu", { x: ex, y: 19.4, z: ez - 7, b: .05, l: .6, r: .1 });
    /* torres novas */ [[-88, 30, 3.4], [-76, 38, 3], [48, 34, 3.2], [61, 44, 3.8], [74, 29, 3], [100, 36, 3.6], [-110, 26, 3], [22, 27, 2.6]].forEach(([x, h, w], i) => { const z = curva(x) - 10; p.tr([[w, 0], [w * .82, h * .4], [w * .95, h * .75], [w * .3, h], [0, h + 1]], i % 2 ? "gelo" : "branco", { x, y: -1, z, n: 28, r: .16 }); for (let k = 1; k < 9; k++) p.to(w * (.9 - .02 * k), .1, "ceu", { x, y: h * k * .085, z, rx: 90, l: 1 }); p.es(.7, "sol", { x, y: h + .6, z, l: 2.4 }); });
    const g = p.fim(mat, { sombra: false }); Motor.cena.add(g); return g;
  }

  function rota() {
    const pts = [], f = 12.4; P.docas.forEach((d, i) => { const q = d.pos, dir = (i / 5 | 0) === 1 ? -1 : 1; if (i % 5 === 0 && i) { const a = P.docas[i - 1].pos, s = dir * -1; pts.push(new Vector3(a.x + s * 17, a.y + 2.2, a.z - f + 2), new Vector3(a.x + s * 23, (a.y + q.y) / 2 + 2, (a.z + q.z) / 2 - f), new Vector3(q.x + s * 17, q.y + 1.8, q.z - f - 1)); } pts.push(new Vector3(q.x, q.y + 1.5, q.z - f)); });
    const a = pts[0], b = pts[pts.length - 1]; pts.unshift(new Vector3(a.x - 60, 2, a.z + 26), new Vector3(a.x - 26, 1.8, a.z + 3)); pts.push(new Vector3(b.x + 26, b.y + 1, b.z - 6), new Vector3(b.x + 64, b.y + 6, b.z - 30)); P.curva = new CatmullRomCurve3(pts, false, "centripetal"); P.curva.arcLengthDivisions = 1200;
    const m = P.curva, L = m.getLength(); const vid = new Mesh(new TubeGeometry(m, 700, 1.15, 14, false), new MeshStandardMaterial({ color: "#e9fbff", roughness: .05, metalness: .1, transparent: true, opacity: .17, depthWrite: false, envMapIntensity: 1.8 })); vid.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "float fv=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),2.); diffuseColor.a=clamp(diffuseColor.a+fv*.62,0.,.9);\n#include <opaque_fragment>"); }; vid.renderOrder = 4; Motor.cena.add(vid);
    const trilho = new Mesh(new TubeGeometry(m, 700, .09, 6, false), new MeshStandardMaterial({ color: "#ffffff", emissive: "#7ff5e6", emissiveIntensity: 1.3 })); trilho.position.y = -.85; Motor.cena.add(trilho);
    const n = Math.round(L / 6), an = new InstancedMesh(new T3.TorusGeometry(1.2, .1, 8, 28), new MeshStandardMaterial({ color: "#f6f3ec", roughness: .3 }), n), o = new Object3D(); for (let i = 0; i < n; i++) { const t = i / (n - 1); m.getPointAt(t, o.position); const v = m.getTangentAt(t); o.lookAt(o.position.clone().add(v)); o.updateMatrix(); an.setMatrixAt(i, o.matrix); } an.castShadow = true; Motor.cena.add(an);
    /* pilares do tubo */ const np = Math.round(L / 15), pi = new InstancedMesh(new CylinderGeometry(.22, .38, 1, 12), an.material, np); for (let i = 0; i < np; i++) { m.getPointAt((i + .5) / np, o.position); const h = o.position.y + .2; o.rotation.set(0, 0, 0); o.scale.set(1, h, 1); o.position.y = h / 2 - 1.3; o.updateMatrix(); pi.setMatrixAt(i, o.matrix); } Motor.cena.add(pi); o.scale.set(1, 1, 1);
    /* cápsulas */ const cg = new Peca(); cg.es(.72, "branco", { sz: 1.9, r: .18 }).cl(.735, .735, .5, "branco", { rx: 90, z: -.25 }); const nc = 34, cap = new InstancedMesh(cg.fim(new MeshStandardMaterial({ roughness: .22, metalness: .1 })).children[0].geometry, new MeshStandardMaterial({ roughness: .22, metalness: .05 }), nc), K = ["#ff5a43", "#ffc21f", "#1c7fe0", "#17a557", "#ff4f8b", "#ff8a1f", "#f6f3ec"]; cap.instanceMatrix.setUsage(T3.DynamicDrawUsage); for (let i = 0; i < nc; i++) cap.setColorAt(i, new Color(K[i % K.length])); cap.frustumCulled = false; Motor.cena.add(cap);
    const pos = Array.from({ length: nc }, (_, i) => i / nc); Motor.passos.push(dt => { if (Motor.calmo) dt = 0; for (let i = 0; i < nc; i++) { pos[i] = (pos[i] + dt * 13 / L) % 1; m.getPointAt(pos[i], o.position); const v = m.getTangentAt(pos[i]); o.lookAt(_v.copy(o.position).add(v)); o.updateMatrix(); cap.setMatrixAt(i, o.matrix); } cap.instanceMatrix.needsUpdate = true; });
  }
  const _v = new Vector3();

  function transito(mat) {
    /* saveiros do futuro, cargueiros e drones */
    const barcos = []; const vela = (k1, k2) => { const p = new Peca(); p.ex([[-2.3, .8], [2.6, 1.05], [1.7, -.25], [-1.7, -.25]], 1.1, "branco", { b: .22 }).cx(4, .12, 1.3, "madeira", { y: .85, b: .04 }).cl(.08, .1, 5.4, "ouro", { y: .8, ...OURO }).ex([[.15, 1.4], [2.5, 1.7], [.15, 6]], .05, k1, { b: .02 }).ex([[-.15, 1.4], [-1.9, 1.7], [-.15, 5.3]], .05, k2, { b: .02 }); return p.fim(mat); };
    [["coral", "sol"], ["azul", "branco"], ["sol", "verde"], ["rosa", "branco"], ["turq", "laranja"]].forEach(([a, b], i) => { const g = vela(a, b); g.scale.setScalar(1.25); Motor.cena.add(g); barcos.push({ g, r: 20 + i * 5, f: i * 1.7, x: [-46, 46, -78, 80, -20][i], z: [64, 66, 58, 60, 96][i], v: .05 + i * .006 }); });
    const navio = new Peca(); navio.ex([[-13, 2.2], [14, 2.8], [11.6, -1.2], [-12, -1.2]], 5, "petro", { b: .5 }).cx(25, .5, 5.7, "coral", { y: 2, b: .15 }).cx(3.6, 5.4, 4.6, "branco", { x: -10, y: 2.4, b: .3 }).cx(3.7, .8, 4.7, "ceu", { x: -10, y: 6.1, b: .1, l: .5, r: .1 }); const K = ["coral", "sol", "turq", "azul", "rosa", "folha", "laranja"]; for (let i = 0; i < 7; i++) for (let j = 0; j < 2 + (i * 5) % 2; j++) for (let k = 0; k < 2; k++) navio.cx(2.3, 1.6, 2.2, K[(i * 3 + j * 2 + k) % 7], { x: -6.4 + i * 2.5, y: 2.5 + j * 1.66, z: -1.2 + k * 2.4, b: .06 });
    const n1 = navio.fim(mat), n2 = n1.clone(); Motor.cena.add(n1, n2); n2.scale.setScalar(.8);
    const dr = new Peca(); dr.es(.5, "branco", { sy: .5, r: .2 }).cx(2.6, .1, .16, "grafite", { y: .05 }).cx(.16, .1, 2.6, "grafite", { y: .05 }).cx(1.1, .75, .9, "coral", { y: -1.2, b: .08 }).es(.14, "sol", { y: -.2, z: .4, l: 3 }); [[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].forEach(([x, z]) => dr.to(.44, .05, "branco", { x, z, y: .16, rx: 90 }).cx(.8, .03, .09, "grafite", { x, z, y: .16, ry: x * 40 + z * 70, b: 0 })); const dg = dr.fim(mat).children[0].geometry, nd = 9, D = new InstancedMesh(dg, mat, nd), o = new Object3D(); D.castShadow = true; D.frustumCulled = false; Motor.cena.add(D);
    const passo = (dt, t) => {
      barcos.forEach(b => { const a = b.f + t * b.v; b.g.position.set(b.x + Math.cos(a) * b.r, -.7 + Math.sin(t * 1.1 + b.f) * .16, b.z + Math.sin(a) * b.r * .35); b.g.rotation.y = -a - PI / 2 * 1 + PI; b.g.rotation.z = Math.sin(t * .8 + b.f) * .05; });
      n1.position.set(((t * 2.2 + 60) % 300) - 150, -.5 + Math.sin(t * .4) * .1, 88); n2.position.set(150 - ((t * 1.7 + 40) % 300), -.5, -64); n2.rotation.y = PI;
      for (let i = 0; i < nd; i++) { const a = t * (.1 + (i % 4) * .012) + i * 1.9, r = 26 + (i * 17) % 52; o.position.set(Math.cos(a) * r * 1.1, 17 + (i * 5) % 14 + Math.sin(t * .9 + i) * .6, Math.sin(a) * r * .75); o.rotation.set(.12, -a, 0); o.scale.setScalar(1.05); o.updateMatrix(); D.setMatrixAt(i, o.matrix); } D.instanceMatrix.needsUpdate = true;
    }; passo(0, 3); Motor.passos.push((dt, t) => { if (!Motor.calmo) passo(dt, t); });
  }

  /* lista = [{ id, nome, cor, cenas:[{ p:[nome, ...args] }] }] */
  P.monta = async (lista, avanca = () => {}) => {
    const n = lista.length; for (let i = 0; i < n; i++) {
      const l = lista[i]; await avanca((i + 1) / (n + 2));
      const d = { ...l, i, pos: lugar(i), g: new Group(), mat: Kit.material(), pecas: [], cor: l.cor }; d.g.position.copy(d.pos); Motor.cena.add(d.g); P.docas.push(d); P.por[l.id] = d;
      base(d, l.cenas.length); const m = new Peca(); d.anima = Marcos[l.id](m, l.cor) || null; d.marco = m.fim(d.mat); d.marco.position.z = -2.2; d.marco.scale.setScalar(.92); d.g.add(d.marco);
      l.cenas.forEach((c, k) => {
        const a = ang(l.cenas.length, k), q = new Peca(), mat = Kit.material({ vida: 0, alt: 3 }), an = (window.Pecas && Pecas[c.p[0]] ? Pecas[c.p[0]] : q2 => { q2.cx(1.4, 1.4, 1.4, l.cor); })(q, l.cor, ...c.p.slice(1)) || null; const g = q.fim(mat); const s = new Group(); s.add(g); s.position.set(Math.sin(a) * 7.9, .3, Math.cos(a) * 7.9); s.rotation.y = a; d.g.add(s); d.pecas.push({ s, g, mat, an, a, vida: 0, alvo: 0 });
      });
    }
    const geral = Kit.material(); P.geral = geral; rota(); cidade(geral); await avanca((n + 1) / (n + 2)); transito(geral); if (window.Vida) { Vida.cria(); await Promise.race([Trip.prepara().catch(() => 0), new Promise(r => setTimeout(r, 6000))]); } Mar.cria(P.docas.map(d => [d.pos.x, d.pos.z, d.pos.y > 2 ? 7 : P.RAIO - 1, d.pos.y])); Kit.limpaCache();
    /* doca que está entre a câmera e o assunto recolhe os objetos no piso, para nada tapar a cena */
    Motor.passos.push(dt => {
      const o = Motor.cam.position, c = Camera.centro, vx = c.x - o.x, vz = c.z - o.z, l2 = vx * vx + vz * vz || 1; P.docas.forEach(d => {
        const u = Math.max(0, Math.min(1, ((d.pos.x - o.x) * vx + (d.pos.z - o.z) * vz) / l2)), q = Math.hypot(o.x + vx * u - d.pos.x, o.z + vz * u - d.pos.z), h = o.y + (c.y - o.y) * u - d.pos.y, alvo = q < P.RAIO + 2 && h < 12 && h > -4 && Math.hypot(c.x - d.pos.x, c.z - d.pos.z) > P.RAIO + 1 ? 1 : 0, a = d.some || 0;
        if (a === alvo) return; d.some = Motor.calmo ? alvo : Math.max(0, Math.min(1, a + Math.sign(alvo - a) * dt * 3.2)); const k = 1 - d.some * d.some * (3 - 2 * d.some), e = Math.max(.001, k), v = k > .01; [d.marco, d.jardim, d.movel].forEach((g, i) => { g.scale.setScalar(e * (i ? 1 : .92)); if (i !== 1) g.visible = v; }); d.pecas.forEach(p => { p.s.scale.setScalar(e); p.s.visible = v; }); Motor.sombraSuja = 2;
      });
    });
    Motor.passos.push((dt, t) => {
      const c = Camera.centro, perto = Camera.m.dist.x < 62; P.docas.forEach(d => { const q = Math.hypot(d.pos.x - c.x, d.pos.z - c.z); if (d.anima && !Motor.calmo && (q < 50 || (Motor.t * 60 | 0) % 2 === d.i % 2)) d.anima(t); d.pecas.forEach((p, k) => { if (p.vida !== p.alvo) { p.vida += Math.sign(p.alvo - p.vida) * Math.min(Math.abs(p.alvo - p.vida), dt * .75); p.mat.u.uVida.value = p.vida; }
        const f = P.foco && P.foco[0] === d && P.foco[1] === k; p.f = MathUtils.damp(p.f || 0, f ? 1 : 0, 5, dt); if (q < 26 && !Motor.calmo) { p.g.rotation.y = Math.sin(t * .7 + k) * .16 * (.3 + p.f); p.g.position.y = p.f * (.16 + Math.sin(t * 1.5) * .06); if (p.an) p.an(t, p.f); } p.g.scale.setScalar(1 + p.f * .14); p.mat.u.uAceso.value = p.f * .35; }); });
      Motor.sombraViva = perto || (Motor.t * 60 | 0) % 6 === 0;
    });
  };
  P.pinta = (id, feitas, total, dominio = 0) => { const d = P.por[id]; if (!d) return; const c = new Color(d.cor), v = new Color("#cfdcdc"); d.pecas.forEach((p, k) => { p.alvo = feitas.includes(k) ? 1 : 0; d.segs.setColorAt(k, feitas.includes(k) ? c : v); }); d.segs.instanceColor.needsUpdate = true; d.jardim.visible = feitas.length >= total; Motor.sombraSuja = 3; };
  P.jaPinta = () => P.docas.forEach(d => d.pecas.forEach(p => { p.vida = p.alvo; p.mat.u.uVida.value = p.vida; }));
  P.mostra = (id, k) => { const d = P.por[id]; if (d && d.pecas[k]) d.pecas[k].alvo = 1; };
  /* enquadramentos */
  P.vista = { geral: r => { const a = r ?? Motor.w / Motor.h; return a > 1.1 ? { x: 0, y: 7, z: -1, guina: .06, mergulho: .43, dist: Math.max(134, 252 / Math.min(2, a)), tempo: 1 } : { x: 0, y: 6, z: 2, guina: .08, mergulho: .74, dist: Math.min(215, 150 / Math.max(.45, a)), tempo: 1 }; },
    doca: (id, o = {}) => { const d = P.por[id]; return { x: d.pos.x, y: d.pos.y + 4, z: d.pos.z, guina: .28, mergulho: .36, dist: 40, tempo: .8, ...o }; },
    cena: (id, k, o = {}) => { const d = P.por[id], p = d.pecas[k]; return { x: d.pos.x + Math.sin(p.a) * 7.2, y: d.pos.y + 1.75, z: d.pos.z + Math.cos(p.a) * 7.2, guina: p.a * .86 + .16, mergulho: .2, dist: 10.5, tempo: .7, ...o }; } };
  return P;
})();
