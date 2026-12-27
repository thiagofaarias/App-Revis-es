/* Kit de modelagem: uma "Peca" junta muitas formas numa malha só (cor, brilho e metal por vértice), mais vidro e letreiros. */
window.Kit = (() => {
  const { Vector3, Matrix4, Quaternion, Euler, Color, BufferGeometry, BufferAttribute, BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, LatheGeometry, ExtrudeGeometry, TubeGeometry, PlaneGeometry, CircleGeometry, IcosahedronGeometry, RoundedBoxGeometry, Shape, Path, CatmullRomCurve3, Vector2, Mesh, Group, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, DoubleSide } = T3;
  const COR = { branco: "#f6f3ec", gelo: "#dfeceb", cinza: "#9fb1b5", grafite: "#27424b", preto: "#13262d", coral: "#ff5a43", verm: "#e0252b", vinho: "#8c1c2c", laranja: "#ff8a1f", sol: "#ffc21f", ouro: "#ffb02a", creme: "#ffe6b8", areia: "#e9c99a", madeira: "#a8643a", cafe: "#6b3b22", verde: "#17a557", folha: "#56c02c", mata: "#0f7a4d", turq: "#0cc0b4", petro: "#07708c", azul: "#1c7fe0", ceu: "#7ccdf5", rosa: "#ff4f8b", lilas: "#b48be8", pele: "#c98a5b" };
  const cor = c => COR[c] || c;

  /* ---- material único dos sólidos: atributo aM = (rugosidade, metal, luz) ---- */
  const GL = { u: null };
  function material(o = {}) {
    const m = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, ...o.base });
    m.u = { uVida: { value: o.vida ?? 1 }, uCristal: { value: new Color("#b9f3ee") }, uAceso: { value: 0 }, uAlt: { value: o.alt || 4 } };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, m.u, { uT: Motor.u.uT, uLamp: Motor.u.uLamp, uPerto: Motor.u.uPerto });
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute vec3 aM; varying vec3 vM; varying vec3 vL;`).replace("#include <begin_vertex>", `#include <begin_vertex>\nvM=aM*vec3(1.,1.,6.); vL=position;`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vM; varying vec3 vL; uniform float uPerto; uniform float uVida,uAceso,uAlt,uT,uLamp; uniform vec3 uCristal;`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor=clamp(vM.x,.04,1.);").replace("#include <metalnessmap_fragment>", "float metalnessFactor=vM.y;")
        .replace("#include <emissivemap_fragment>", `
          float corte=uVida*(uAlt+1.2)-.6-vL.y-.2*sin(vL.x*3.+vL.z*4.+uT*2.); float cris=uVida>=1.?0.:smoothstep(.12,-.12,corte); vec3 corLuz=diffuseColor.rgb;
          diffuseColor.rgb=mix(diffuseColor.rgb,uCristal*.62,cris); roughnessFactor=mix(roughnessFactor,.16,cris); metalnessFactor=mix(metalnessFactor,.05,cris);
          totalEmissiveRadiance+=corLuz*vM.z*(1.-cris)*(.35+uLamp);
          float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.4); totalEmissiveRadiance+=uCristal*cris*(.1+fr*.85+.07*step(.86,fract(vL.y*2.2-uT*.35)));
          if(uVida<1.) totalEmissiveRadiance+=vec3(.55,1.,.92)*smoothstep(.3,0.,abs(corte))*2.2*step(.001,uVida);
          totalEmissiveRadiance+=diffuseColor.rgb*uAceso*(.12+fr*.6);`);
    };
    /* árvores entre a câmera e a parada encolhem até sumir */
    if (o.mata) { const f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uPerto;").replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed*=smoothstep(uPerto*.96,uPerto*1.12+.01,distance((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz,cameraPosition));"); }; }
    m.customProgramCacheKey = () => o.mata ? "mata" : "solido"; return m;
  }
  const vidroMat = new MeshStandardMaterial({ vertexColors: true, roughness: .06, metalness: .1, transparent: true, opacity: .34, depthWrite: false, side: DoubleSide, envMapIntensity: 1.7 });
  vidroMat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `float fv=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2); diffuseColor.a=clamp(diffuseColor.a+fv*.55,0.,.92);\n#include <opaque_fragment>`); };

  /* ---- letreiros: todos no mesmo atlas ---- */
  const AT = 2048, AH = 4096, tela = document.createElement("canvas"); tela.width = AT; tela.height = AH; const cx = tela.getContext("2d", { willReadFrequently: false });
  const atlas = new CanvasTexture(tela); atlas.colorSpace = SRGBColorSpace; atlas.anisotropy = 8; let ax = 2, ay = 2, al = 0; const cacheT = {};
  const letraMat = new MeshStandardMaterial({ map: atlas, transparent: true, roughness: .5, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, alphaTest: .02 });
  function letreiro(txt, prop, c, fundo, alt = .3) {
    const linhas = String(txt).split("\n"); let h = linhas.length > 1 ? 100 : alt < .19 ? 46 : alt < .36 ? 60 : alt < .6 ? 72 : 88; const k = [txt, prop.toFixed(1), c, fundo, h].join("|"); if (cacheT[k]) return cacheT[k]; if (prop > 4.4 && h > 60) h *= .82; let w = Math.min(1000, h * prop); if (ax + w > AT - 2) { ax = 2; ay += al + 4; al = 0; }
    if (ay + h > AH) { console.warn("atlas cheio", txt); ay = 2; }
    if (fundo) { cx.fillStyle = cor(fundo); cx.fillRect(ax, ay, w, h); }
    cx.fillStyle = cor(c); cx.textAlign = "center"; cx.textBaseline = "middle"; let f = h / linhas.length * .8; const fam = `"Barlow Semi Condensed","Lexend",sans-serif`;
    cx.font = `700 ${f}px ${fam}`; const larg = Math.max(...linhas.map(l => cx.measureText(l).width)); if (larg > w * .92) { f *= w * .92 / larg; cx.font = `700 ${f}px ${fam}`; }
    linhas.forEach((l, i) => cx.fillText(l, ax + w / 2, ay + h * (i + .5) / linhas.length + f * .05));
    const r = [ax / AT, 1 - (ay + h) / AH, (ax + w) / AT, 1 - ay / AH]; Kit.uso = (ay + h) / AH; ax += w + 4; al = Math.max(al, h); atlas.needsUpdate = true; return cacheT[k] = r;
  }

  /* caixa chanfrada: 24 vértices com normal de face; a luz corre pelo chanfro e parece arredondada */
  function chanfro(w, h, d, b) {
    const P = [], N = [], I = [], H = [w / 2, h / 2, d / 2], id = {}; const v = (s, e) => id[s.join() + e] ?? (P.push(...s.map((k, i) => k * (H[i] - (i === e ? 0 : b)))), N.push(...[0, 1, 2].map(i => i === e ? s[i] : 0)), id[s.join() + e] = P.length / 3 - 1);
    const q = (l, dir) => { const p = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], [a, c, f] = l.map(p), u = c.map((x, i) => x - a[i]), t = f.map((x, i) => x - a[i]), n = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]]; if (n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0) l.reverse(); for (let i = 1; i < l.length - 1; i++) I.push(l[0], l[i], l[i + 1]); };
    for (let e = 0; e < 3; e++) { const a = (e + 1) % 3, c = (e + 2) % 3; for (const s of [1, -1]) { const m = (x, y) => { const r = [0, 0, 0]; r[e] = s; r[a] = x; r[c] = y; return r; }; q([v(m(1, 1), e), v(m(-1, 1), e), v(m(-1, -1), e), v(m(1, -1), e)], m(0, 0)); for (const t of [1, -1]) { const k = z => { const r = [0, 0, 0]; r[e] = s; r[a] = t; r[c] = z; return r; }; q([v(k(1), e), v(k(-1), e), v(k(-1), a), v(k(1), a)], k(0)); } } }
    for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) q([v([x, y, z], 0), v([x, y, z], 1), v([x, y, z], 2)], [x, y, z]);
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(P), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(N), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); return g;
  }

  const _q = new Quaternion(), _e = new Euler(), _m = new Matrix4(), _p = new Vector3(), _s = new Vector3(), _c = new Color();
  const cacheG = {}; const geo = (k, f) => cacheG[k] || (cacheG[k] = f());
  class Peca {
    constructor() { this.solidos = []; this.vidros = []; this.textos = []; this.partes = []; }
    /* o: x,y,z (y é a base, salvo em esferas e toros), rx,ry,rz em graus, sx..sz, r rugosidade, m metal, l luz, v vidro */
    poe(g, c, o = {}) {
      _e.set((o.rx || 0) * Math.PI / 180, (o.ry || 0) * Math.PI / 180, (o.rz || 0) * Math.PI / 180, "YXZ"); _q.setFromEuler(_e);
      _m.compose(_p.set(o.x || 0, o.y || 0, o.z || 0), _q, _s.set(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1));
      if (this.base) _m.premultiply(this.base);
      const x = g.clone().applyMatrix4(_m); (o.v ? this.vidros : this.solidos).push([x, cor(c), o]); return this;
    }
    cx(w, h, d, c, o = {}) { const b = Math.min(o.b ?? .06, w * .45, h * .45, d * .45); return this.poe(geo(["cx", w, h, d, b].join(), () => { const g = b < .008 ? new BoxGeometry(w, h, d) : b < .11 ? chanfro(w, h, d, b) : new RoundedBoxGeometry(w, h, d, 2, b); g.translate(0, h / 2, 0); return g; }), c, o); }
    cl(rt, rb, h, c, o = {}) { const n = o.n || 28; return this.poe(geo(["cl", rt, rb, h, n, o.aberto].join(), () => { const g = new CylinderGeometry(rt, rb, h, n, 1, !!o.aberto); g.translate(0, h / 2, 0); return g; }), c, o); }
    es(r, c, o = {}) { return this.poe(geo(["es", r, o.n || 24].join(), () => new SphereGeometry(r, o.n || (r < .13 ? 12 : r < .34 ? 18 : 28), Math.round((o.n || (r < .13 ? 12 : r < .34 ? 18 : 28)) * .7))), c, o); }
    to(R, r, c, o = {}) { const a = (o.arco || 360) * Math.PI / 180; return this.poe(geo(["to", R, r, a].join(), () => new TorusGeometry(R, r, R < .4 ? 6 : R < 1.2 ? 9 : 12, Math.max(6, Math.round((R < .4 ? 20 : R < 1.2 ? 32 : 60) * Math.max(.3, a / 6.283))), a)), c, o); }
    /* o perfil é orientado sozinho, para a face de fora ficar sempre para fora */
    tr(pts, c, o = {}) { const q = [[0, pts[0][1]], ...pts, [0, pts[pts.length - 1][1]]]; let a = 0; q.forEach((u, i) => { const v = q[(i + 1) % q.length]; a += u[0] * v[1] - v[0] * u[1]; }); if (a < 0) pts = [...pts].reverse(); return this.poe(new LatheGeometry(pts.map(p => new Vector2(...p)), o.n || 40), c, o); }
    ex(pts, h, c, o = {}) {                           // contorno em x,y extrudado em z; f = furos
      const s = Array.isArray(pts) ? new Shape(pts.map(p => new Vector2(...p))) : pts, b = o.b ?? .04; const g = new ExtrudeGeometry(s, { depth: h, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: b < .045 ? 1 : 2, curveSegments: o.cs || 9 }); g.translate(0, 0, -h / 2); return this.poe(g, c, o);
    }
    tb(pts, r, c, o = {}) { return this.poe(new TubeGeometry(new CatmullRomCurve3(pts.map(p => new Vector3(...p)), !!o.fecha), o.seg || Math.max(12, pts.length * 10), r, r < .05 ? 6 : 10, !!o.fecha), c, o); }
    tx(t, w, h, o = {}) { const g = new PlaneGeometry(w, h), u = letreiro(t, w / h, o.cor || "branco", o.fundo, h), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) ? u[2] : u[0], uv.getY(i) ? u[3] : u[1]);
      _e.set((o.rx || 0) * Math.PI / 180, (o.ry || 0) * Math.PI / 180, (o.rz || 0) * Math.PI / 180, "YXZ"); _q.setFromEuler(_e); _m.compose(_p.set(o.x || 0, o.y || 0, o.z || 0), _q, _s.set(1, 1, 1)); if (this.base) _m.premultiply(this.base); g.applyMatrix4(_m); this.textos.push([g, "#ffffff", {}]); return this; }
    placa(t, w, h, c, o = {}) { const { cor: ct, ...r } = o, e = h < .3 ? .1 : .14; this.cx(w, h, e, c, { b: Math.min(.05, h * .1), ...r }); const a = (o.ry || 0) * Math.PI / 180, k = e / 2 + .008, cy = (o.y || 0) + h * .53; return this.tx(t, w * .94, h * .86, { x: (o.x || 0) + Math.sin(a) * k, y: cy, z: (o.z || 0) + Math.cos(a) * k, ry: o.ry, cor: ct }); }
    parte(x = 0, y = 0, z = 0) { const p = new Peca(); p.pos = [x, y, z]; this.partes.push(p); return p; }
    fim(mat, opt = {}) {
      const g = new Group(); if (this.pos) g.position.set(...this.pos);
      const s = junta(this.solidos, true), v = junta(this.vidros), t = junta(this.textos);
      if (s) { const m = new Mesh(s, mat); m.castShadow = m.receiveShadow = opt.sombra !== false; g.add(m); } if (v) { const m = new Mesh(v, vidroMat); m.renderOrder = 3; g.add(m); } if (t) { const m = new Mesh(t, letraMat); m.renderOrder = 1; g.add(m); }
      this.g = g; this.partes.forEach(p => g.add(p.fim(mat, opt))); return g;
    }
  }
  /* une tudo numa malha com atributos compactos: 28 bytes por vértice em vez de 56 */
  function junta(l, comM) {
    if (!l.length) return null; let nv = 0, ni = 0; l.forEach(([g]) => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    const P = new Float32Array(nv * 3), N = new Int16Array(nv * 4), C = new Uint16Array(nv * 4), U = comM ? null : new Float32Array(nv * 2), A = comM ? new Uint8Array(nv * 4) : null, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, k = 0;
    l.forEach(([g, c, o]) => {
      const n = g.attributes.position.count, na = g.attributes.normal.array; P.set(g.attributes.position.array, v * 3); if (U && g.attributes.uv) U.set(g.attributes.uv.array, v * 2); _c.set(c);
      const r = Math.round((o.r ?? .42) * 255), m = Math.round((o.m || 0) * 255), e = Math.round(Math.min(6, o.l || 0) / 6 * 255), R = _c.r * 65535, G = _c.g * 65535, B = _c.b * 65535;
      for (let i = 0; i < n; i++) { const j = (v + i) * 4, q = i * 3; N[j] = na[q] * 32767; N[j + 1] = na[q + 1] * 32767; N[j + 2] = na[q + 2] * 32767; C[j] = R; C[j + 1] = G; C[j + 2] = B; C[j + 3] = 65535; if (A) { A[j] = r; A[j + 1] = m; A[j + 2] = e; } }
      if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) I[k++] = a[i] + v; } else for (let i = 0; i < n; i++) I[k++] = i + v; v += n; g.dispose();
    });
    const r = new BufferGeometry(); r.setAttribute("position", new BufferAttribute(P, 3)); r.setAttribute("normal", new BufferAttribute(N, 4, true)); r.setAttribute("color", new BufferAttribute(C, 4, true)); if (U) r.setAttribute("uv", new BufferAttribute(U, 2)); if (A) r.setAttribute("aM", new BufferAttribute(A, 4, true)); r.setIndex(new BufferAttribute(I, 1)); return r;
  }
  const OURO = { m: .28, r: .2 }, ACO = { m: .6, r: .34 };
  return { Peca, material, vidroMat, letraMat, atlas, COR, cor, OURO, ACO, Shape, Path, limpaCache() { for (const k in cacheG) { cacheG[k].dispose(); delete cacheG[k]; } } };
})();
