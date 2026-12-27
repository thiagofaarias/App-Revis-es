/* Kit de modelagem: uma "Peca" junta muitas formas numa malha só (cor, brilho e metal por vértice), mais vidro e letreiros. */
window.Kit = (() => {
  const { Vector3, Matrix4, Quaternion, Euler, Color, BufferGeometry, BufferAttribute, BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, LatheGeometry, ExtrudeGeometry, TubeGeometry, PlaneGeometry, CircleGeometry, IcosahedronGeometry, RoundedBoxGeometry, Shape, Path, CatmullRomCurve3, Vector2, Mesh, Group, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, DoubleSide } = T3;
  const COR = { branco: "#f6f3ec", gelo: "#dfeceb", cinza: "#9fb1b5", grafite: "#27424b", preto: "#13262d", coral: "#ff5a43", verm: "#e0252b", vinho: "#8c1c2c", laranja: "#ff8a1f", sol: "#ffc21f", ouro: "#ffbf3d", creme: "#ffe6b8", areia: "#e9c99a", madeira: "#a8643a", cafe: "#6b3b22", verde: "#17a557", folha: "#56c02c", mata: "#0f7a4d", turq: "#0cc0b4", petro: "#07708c", azul: "#1c7fe0", ceu: "#7ccdf5", rosa: "#ff4f8b", lilas: "#b48be8", pele: "#c98a5b" };
  const cor = c => COR[c] || c;

  /* ---- material único dos sólidos: atributo aM = (rugosidade, metal, luz) ---- */
  const GL = { u: null };
  function material(o = {}) {
    const m = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, ...o.base });   // cristal: a cor que o objeto tem antes de ser aprendido
    m.u = { uCasa: { value: o.casa || 0 }, ...(o.varios ? { uV: { value: new Float32Array(12).fill(1) } } : {}), uVida: { value: o.vida ?? 1 }, uCristal: { value: new Color(o.cristal || "#b9f3ee") }, uAceso: { value: 0 }, uAlt: { value: o.alt || 4 } };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, m.u, { uT: Motor.u.uT, uLamp: Motor.u.uLamp });
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute vec3 aM; varying vec3 vM; varying vec3 vL; ${o.varios ? "attribute float aK; uniform float uV[12]; varying float vV;" : ""}`).replace("#include <begin_vertex>", `#include <begin_vertex>\nvM=aM; vL=position; ${o.varios ? "vV=uV[int(aK+.5)]; if(vV<-.5) transformed*=0.;" : ""}`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vM; varying vec3 vL; uniform float ${o.varios ? "" : "uVida,"}uAceso,uAlt,uT,uLamp,uCasa; uniform vec3 uCristal; ${o.varios ? "varying float vV;" : ""}`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor=clamp(vM.x,.04,1.);").replace("#include <metalnessmap_fragment>", "float metalnessFactor=vM.y;")
        .replace("#include <emissivemap_fragment>", `
          ${o.varios ? "float uVida=vV;" : ""} float corte=uVida*(uAlt+1.2)-.6-vL.y-.2*sin(vL.x*3.+vL.z*4.+uT*2.); float cris=uVida>=1.?0.:smoothstep(.12,-.12,corte); vec3 corLuz=diffuseColor.rgb;
          diffuseColor.rgb=mix(diffuseColor.rgb,uCristal*.62,cris*.84); roughnessFactor=mix(roughnessFactor,.16,cris); metalnessFactor=mix(metalnessFactor,.05,cris);
          totalEmissiveRadiance+=corLuz*vM.z*(1.-cris)*(.35+uLamp);
          float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.4); totalEmissiveRadiance+=uCristal*cris*(.1+fr*.85+.07*step(.86,fract(vL.y*2.2-uT*.35)));
          if(uVida<1.) totalEmissiveRadiance+=vec3(.55,1.,.92)*smoothstep(.3,0.,abs(corte))*2.2*step(.001,uVida);
          totalEmissiveRadiance+=diffuseColor.rgb*uAceso*(.12+fr*.6)+diffuseColor.rgb*vec3(1.,.84,.62)*uCasa*(.1+.2*uLamp);`);
    };
    m.customProgramCacheKey = () => o.varios ? "solidos" : "solido"; return m;
  }
  const vidroMat = new MeshStandardMaterial({ vertexColors: true, roughness: .06, metalness: .1, transparent: true, opacity: .34, depthWrite: false, side: DoubleSide, envMapIntensity: 1.7 });
  vidroMat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `float fv=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2); diffuseColor.a=clamp(diffuseColor.a+fv*.55,0.,.92);\n#include <opaque_fragment>`); };

  /* ---- letreiros: todos no mesmo atlas ---- */
  const AT = 2048, AH = 4096, tela = document.createElement("canvas"); tela.width = AT; tela.height = AH; const cx = tela.getContext("2d", { willReadFrequently: false });
  const atlas = new CanvasTexture(tela); atlas.colorSpace = SRGBColorSpace; atlas.anisotropy = 8; let ax = 2, ay = 2, al = 0; const cacheT = {};
  const letraMat = new MeshStandardMaterial({ map: atlas, transparent: true, roughness: .5, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, alphaTest: .02 });
  function letreiro(txt, prop, c, fundo) {
    const k = [txt, prop.toFixed(2), c, fundo].join("|"); if (cacheT[k]) return cacheT[k];
    const linhas = String(txt).split("\n"); let h = linhas.length > 1 ? 104 : 80; if (prop > 4.4) h *= .82; let w = Math.min(1000, h * prop); if (ax + w > AT - 2) { ax = 2; ay += al + 4; al = 0; }
    if (ay + h > AH) { console.warn("atlas cheio", txt); ay = 2; }
    if (fundo) { cx.fillStyle = cor(fundo); cx.fillRect(ax, ay, w, h); }
    cx.fillStyle = cor(c); cx.textAlign = "center"; cx.textBaseline = "middle"; let f = h / linhas.length * .8; const fam = `"Unbounded","Lexend",sans-serif`;
    cx.font = `700 ${f}px ${fam}`; const larg = Math.max(...linhas.map(l => cx.measureText(l).width)); if (larg > w * .92) { f *= w * .92 / larg; cx.font = `700 ${f}px ${fam}`; }
    linhas.forEach((l, i) => cx.fillText(l, ax + w / 2, ay + h * (i + .5) / linhas.length + f * .05));
    const r = [ax / AT, 1 - (ay + h) / AH, (ax + w) / AT, 1 - ay / AH]; Kit.uso = (ay + h) / AH; ax += w + 4; al = Math.max(al, h); atlas.needsUpdate = true; return cacheT[k] = r;
  }

  const _q = new Quaternion(), _e = new Euler(), _m = new Matrix4(), _p = new Vector3(), _s = new Vector3(), _c = new Color();
  const cacheG = {}; let fino = 1; const geo = (k, f) => cacheG[k += fino] || (cacheG[k] = f()), seg = (n, m) => fino === 1 ? n : Math.max(m, Math.round(n * fino));   // fino < 1 gera a versão leve, vista de longe
  class Peca {
    constructor() { this.solidos = []; this.vidros = []; this.textos = []; this.partes = []; }
    /* o: x,y,z (y é a base, salvo em esferas e toros), rx,ry,rz em graus, sx..sz, r rugosidade, m metal, l luz, v vidro */
    poe(g, c, o = {}) {
      _e.set((o.rx || 0) * Math.PI / 180, (o.ry || 0) * Math.PI / 180, (o.rz || 0) * Math.PI / 180, "YXZ"); _q.setFromEuler(_e);
      _m.compose(_p.set(o.x || 0, o.y || 0, o.z || 0), _q, _s.set(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1));
      if (this.base) _m.premultiply(this.base);
      const x = g.clone().applyMatrix4(_m); (o.v ? this.vidros : this.solidos).push([x, cor(c), o]); return this;
    }
    cx(w, h, d, c, o = {}) { const b = Math.min(o.b ?? .06, w * .45, h * .45, d * .45); return this.poe(geo(["cx", w, h, d, b].join(), () => { const g = b < .012 || fino < .5 || fino < 1 && b < .045 ? new BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, fino < 1 || Math.min(w, h, d) < .4 ? 1 : 2, b); g.translate(0, h / 2, 0); return g; }), c, o); }
    cl(rt, rb, h, c, o = {}) { const n = o.n || 28; return this.poe(geo(["cl", rt, rb, h, n, o.aberto].join(), () => { const g = new CylinderGeometry(rt, rb, h, seg(n, 6), 1, !!o.aberto); g.translate(0, h / 2, 0); return g; }), c, o); }
    es(r, c, o = {}) { return this.poe(geo(["es", r, o.n || 24].join(), () => new SphereGeometry(r, seg(o.n || 24, 6), seg(Math.round((o.n || 24) * .7), 4))), c, o); }
    to(R, r, c, o = {}) { const a = (o.arco || 360) * Math.PI / 180; return this.poe(geo(["to", R, r, a].join(), () => new TorusGeometry(R, r, seg(12, 4), seg(48, 10), a)), c, o); }
    tr(pts, c, o = {}) { return this.poe(new LatheGeometry(pts.map(p => new Vector2(...p)), seg(o.n || 48, 8)), c, o); }
    ex(pts, h, c, o = {}) {                           // contorno em x,y extrudado em z; f = furos
      const s = Array.isArray(pts) ? new Shape(pts.map(p => new Vector2(...p))) : pts, b = fino < 1 ? 0 : o.b ?? .04; const g = new ExtrudeGeometry(s, { depth: h, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: seg(20, 3) }); g.translate(0, 0, -h / 2); return this.poe(g, c, o);
    }
    tb(pts, r, c, o = {}) { return this.poe(new TubeGeometry(new CatmullRomCurve3(pts.map(p => new Vector3(...p)), !!o.fecha), seg(o.seg || Math.max(12, pts.length * 10), 3), r, seg(10, 4), !!o.fecha), c, o); }
    tx(t, w, h, o = {}) { const g = new PlaneGeometry(w, h), u = letreiro(t, w / h, o.cor || "branco", o.fundo), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) ? u[2] : u[0], uv.getY(i) ? u[3] : u[1]);
      _e.set((o.rx || 0) * Math.PI / 180, (o.ry || 0) * Math.PI / 180, (o.rz || 0) * Math.PI / 180, "YXZ"); _q.setFromEuler(_e); _m.compose(_p.set(o.x || 0, o.y || 0, o.z || 0), _q, _s.set(1, 1, 1)); if (this.base) _m.premultiply(this.base); g.applyMatrix4(_m); this.textos.push([g, "#ffffff", {}]); return this; }
    placa(t, w, h, c, o = {}) { const { cor: ct, ...r } = o; this.cx(w, h, .14, c, { b: .05, ...r }); const a = (o.ry || 0) * Math.PI / 180, k = .075, cy = (o.y || 0) + h / 2; return this.tx(t, w * .94, h * .9, { x: (o.x || 0) + Math.sin(a) * k, y: cy, z: (o.z || 0) + Math.cos(a) * k, ry: o.ry, cor: ct }); }
    parte(x = 0, y = 0, z = 0) { const p = new Peca(); p.pos = [x, y, z]; this.partes.push(p); return p; }
    fim(mat, opt = {}) {
      const g = new Group(); if (this.pos) g.position.set(...this.pos);
      const s = junta(this.solidos, true), v = junta(this.vidros), t = junta(this.textos);
      if (s) { const m = new Mesh(s, mat); m.castShadow = m.receiveShadow = opt.sombra !== false; g.add(m); } if (v) { const m = new Mesh(v, vidroMat); m.renderOrder = 3; g.add(m); } if (t) { const m = new Mesh(t, letraMat); m.renderOrder = 1; g.add(m); }
      this.g = g; this.partes.forEach(p => g.add(p.fim(mat, opt))); return g;
    }
  }
  function junta(l, comM) {
    if (!l.length) return null; let nv = 0, ni = 0; l.forEach(([g]) => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), U = new Float32Array(nv * 2), A = comM ? new Float32Array(nv * 3) : null, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, k = 0;
    l.forEach(([g, c, o]) => {
      const n = g.attributes.position.count; P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); if (g.attributes.uv) U.set(g.attributes.uv.array, v * 2); _c.set(c);
      const r = o.r ?? .42, m = o.m || 0, e = o.l || 0; for (let i = 0; i < n; i++) { const j = (v + i) * 3; C[j] = _c.r; C[j + 1] = _c.g; C[j + 2] = _c.b; if (A) { A[j] = r; A[j + 1] = m; A[j + 2] = e; } }
      if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) I[k++] = a[i] + v; } else for (let i = 0; i < n; i++) I[k++] = i + v; v += n; g.dispose();
    });
    const r = new BufferGeometry(); r.setAttribute("position", new BufferAttribute(P, 3)); r.setAttribute("normal", new BufferAttribute(N, 3)); r.setAttribute("color", new BufferAttribute(C, 3)); r.setAttribute("uv", new BufferAttribute(U, 2)); if (A) r.setAttribute("aM", new BufferAttribute(A, 3)); r.setIndex(new BufferAttribute(I, 1)); return r;
  }
  /* junta várias peças prontas (malhas com aM) numa malha só; aK diz de qual peça veio cada vértice */
  function funde(grupos) {
    const l = []; grupos.forEach((g, k) => { if (!g) return; g.updateMatrixWorld(true); g.traverse(m => { if (m.geometry && m.geometry.attributes.aM) l.push([m.geometry, m.matrixWorld, k]); }); }); if (!l.length) return null;
    let nv = 0, ni = 0; l.forEach(([g]) => { nv += g.attributes.position.count; ni += g.index.count; }); const A = { position: new Float32Array(nv * 3), normal: new Float32Array(nv * 3), color: new Float32Array(nv * 3), aM: new Float32Array(nv * 3) }, K = new Float32Array(nv), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, i = 0;
    l.forEach(([g, m, k]) => { g.applyMatrix4(m); const n = g.attributes.position.count; for (const a in A) A[a].set(g.attributes[a].array, v * 3); K.fill(k, v, v + n); const x = g.index.array; for (let j = 0; j < x.length; j++) I[i++] = x[j] + v; v += n; g.dispose(); });
    const r = new BufferGeometry(); for (const a in A) r.setAttribute(a, new BufferAttribute(A[a], 3)); r.setAttribute("aK", new BufferAttribute(K, 1)); r.setIndex(new BufferAttribute(I, 1)); return r;
  }
  const OURO = { m: .62, r: .24 }, ACO = { m: .6, r: .34 };
  return { get fino() { return fino; }, set fino(v) { fino = v; }, funde, Peca, material, vidroMat, letraMat, atlas, COR, cor, OURO, ACO, Shape, Path, limpaCache() { for (const k in cacheG) { cacheG[k].dispose(); delete cacheG[k]; } } };
})();
