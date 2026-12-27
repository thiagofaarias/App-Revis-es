/* 3D ao vivo: carrega as malhas feitas no Blender e cuida de luz, mar, câmera, toque e movimento.
   Se o aparelho não tiver WebGL (ou a pessoa preferir), o jogo segue com as imagens prontas. */
window.Vivo = (() => {
  const T = window.T3, PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, suave = x => x * x * (3 - 2 * x);
  let R = null, falhou = false, atual = null, env = null, quadros = 0, lento = 0, escala = 1;

  /* ---------- malhas ---------- */
  const cache = {}, pend = {};
  const script = n => pend[n] || (pend[n] = new Promise((ok, no) => { const s = document.createElement("script"); s.src = "assets/" + n + ".js"; s.onload = ok; s.onerror = () => { delete pend[n]; no(Error("sem " + n)); }; document.head.append(s); }));
  const modelo = n => cache[n] || (cache[n] = le(n).catch(e => { delete cache[n]; throw e; }));
  async function abre(n) {
    if (!(window.M3D && M3D[n])) await script(n);
    const cru = Uint8Array.from(atob(M3D[n]), c => c.charCodeAt(0)); delete M3D[n];
    const b = new Uint8Array(await new Response(new Blob([cru]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
    const nh = b[0] | b[1] << 8 | b[2] << 16 | b[3] << 24; let p = 4 + nh; return { H: JSON.parse(new TextDecoder().decode(b.subarray(4, p))), pega: n => b.subarray(p, p += n) };
  }
  const zz = v => (v >>> 1) ^ -(v & 1);
  /* peças com esqueleto (pessoas, Capi): cada uma vira arranjos soltos que o guarda-roupa junta */
  function lePecas(n, H, pega) {
    H.id = n; for (const k in H.pecas) {
      const g = H.pecas[k], v = g.v, pos = g.pos = new Float32Array(v * 3), nor = g.nor = new Int8Array(v * 4), idx = g.idx = new Uint16Array(g.i);
      for (let a = 0; a < 3; a++) { const x = pega(v), y = pega(v), z = pega(v); let s = 0; for (let i = 0; i < v; i++) { s += zz(x[i] | y[i] << 8 | z[i] << 16); pos[i * 3 + a] = g.o[a] + s / 32767 * g.e; } }
      for (let a = 0; a < 3; a++) { const x = pega(v); for (let i = 0; i < v; i++) nor[i * 4 + a] = x[i]; }
      if (g.rgb) { g.cor = new Uint8Array(v * 3); for (let a = 0; a < 3; a++) { const x = pega(v); for (let i = 0; i < v; i++) g.cor[i * 3 + a] = x[i]; } } else g.cor = pega(v).slice(); g.ao = pega(v).slice();
      if (g.mt) { g.m = new Uint8Array(v * 4); for (let a = 0; a < 4; a++) { const x = pega(v); for (let i = 0; i < v; i++) g.m[i * 4 + a] = x[i]; } }
      g.si = new Uint8Array(v * 4); g.sw = new Uint8Array(v * 4); for (let a = 0; a < g.nb; a++) { const x = pega(v), w = pega(v); for (let i = 0; i < v; i++) { g.si[i * 4 + a] = x[i]; g.sw[i * 4 + a] = w[i]; } }
      const x = pega(g.i), y = pega(g.i), z = pega(g.i); let s = 0; for (let i = 0; i < g.i; i++) { s += zz(x[i] | y[i] << 8 | z[i] << 16); idx[i] = s; }
    }
    return H;
  }
  async function le(n) {
    const { H, pega } = await abre(n); if (H.pecas) return lePecas(n, H, pega);
    for (const no of H.n) no.g = no.g.map(g => {
      const v = g.v, pos = new Float32Array(v * 3), nor = new Int8Array(v * 4), cor = new Uint8Array(v * 4), mt = new Uint8Array(v * 4), idx = new (v > 65535 ? Uint32Array : Uint16Array)(g.i);
      for (let a = 0; a < 3; a++) { const x = pega(v), y = pega(v), z = pega(v); let s = 0; for (let i = 0; i < v; i++) { s += zz(x[i] | y[i] << 8 | z[i] << 16); pos[i * 3 + a] = g.o[a] + s / 32767 * g.e; } }
      for (let a = 0; a < 3; a++) { const x = pega(v); for (let i = 0; i < v; i++) nor[i * 4 + a] = x[i]; }
      for (let a = 0; a < 4; a++) { const x = pega(v); for (let i = 0; i < v; i++) cor[i * 4 + a] = x[i]; }
      for (let a = 0; a < 4; a++) { const x = pega(v); for (let i = 0; i < v; i++) mt[i * 4 + a] = x[i]; }
      const x = pega(g.i), y = pega(g.i), z = pega(g.i); let s = 0; for (let i = 0; i < g.i; i++) { s += zz(x[i] | y[i] << 8 | z[i] << 16); idx[i] = s; }
      const G = new T.BufferGeometry(), A = T.BufferAttribute;
      G.setAttribute("position", new A(pos, 3)); G.setAttribute("normal", new A(nor, 4, true)); G.setAttribute("cor", new A(cor, 4, true)); G.setAttribute("mt", new A(mt, 4, true)); G.setIndex(new A(idx, 1)); G.computeBoundingSphere();
      return { G, vidro: g.vidro };
    });
    if (H.chao) { const n = H.chao.n * H.chao.n; H.chao.alt = pega(n).slice(); H.chao.verde = pega(n).slice(); }
    return H;
  }

  /* ---------- tinta: um material só, que lê cor, brilho e "resposta" de cada vértice ---------- */
  const RUIDO = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
  const PAPEL = "vec3(.88,.855,.80)", geral = { uT: { value: 0 }, uNoite: { value: 0 }, uFundo: { value: 0 } };
  const NOVOS = 8, LUZES = 6;
  function tinta(u = {}, vidro = false) {
    const m = new T.MeshStandardMaterial({ transparent: vidro, opacity: 1, depthWrite: !vidro });
    m.u = { uP: { value: Array.from({ length: NOVOS }, () => new T.Vector4(0, 0, 0, 0)) }, uTudo: { value: 1e3 }, uFaixa: { value: 0 }, uC: { value: V(0, 0, 0) }, uBrilho: { value: new T.Color("#ffd43b") }, uVento: { value: 1 }, uAnc: { value: new T.Vector4(0, 0, 0, 0) }, uLuz: { value: Array.from({ length: LUZES }, () => V(0, -99, 0)) }, ...u };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, m.u, geral);
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
        attribute vec4 cor; attribute vec4 mt; varying vec4 vCor; varying vec4 vMt; varying vec3 vMu; uniform float uT, uVento;`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
        vCor = vec4(pow(cor.rgb, vec3(2.2)), cor.a); vMt = mt;
        { vec4 w0 = vec4(position, 1.);
        #ifdef USE_INSTANCING
        w0 = instanceMatrix * w0; { float hi = fract(sin(dot(floor(instanceMatrix[3].xz*40.), vec2(12.98,78.23)))*4375.85); vCor.rgb *= .80 + .42*hi; vCor.r *= .9 + .5*fract(hi*7.3); }
        #endif
        w0 = modelMatrix * w0; float f = mt.w * 255.;
          if (f > .5 && f < 125.) { float k = f / 120. * uVento; transformed.x += (sin(uT * 1.5 + w0.x * .7 + w0.z * .5) + .5 * sin(uT * 3.1 + w0.z)) * k * .13; transformed.z += cos(uT * 1.2 + w0.x) * k * .06; }
          else if (f > 125. && f < 250.) { float k = (f - 130.) / 110.; transformed.z += sin(uT * 5. - k * 5.5) * k * .13; } }
        `).replace("#include <skinning_vertex>", "#include <skinning_vertex>\n vec4 wm = vec4(transformed, 1.);\n #ifdef USE_INSTANCING\n wm = instanceMatrix * wm;\n #endif\n vMu = (modelMatrix * wm).xyz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
        varying vec4 vCor; varying vec4 vMt; varying vec3 vMu; uniform vec4 uP[${NOVOS}]; uniform float uTudo, uFaixa, uNoite, uFundo, uT; uniform vec3 uC, uBrilho, uLuz[${LUZES}]; uniform vec4 uAnc; ${RUIDO}
        float ru(vec3 p) { return sin(p.x * 2.7 + sin(p.z * 1.9)) * .5 + sin(p.z * 3.3 + p.y * 2.1 + sin(p.x * 1.3)) * .5; }`)
        .replace("#include <map_fragment>", `
        float dP = 1e3; vec3 mu = mix(vMu, vec3(uAnc.x, vMu.y, uAnc.z), uAnc.w); float r0 = ru(mu) * .22;
        for (int i = 0; i < ${NOVOS}; i++) if (uP[i].w > .01) dP = min(dP, distance(mu, uP[i].xyz) + r0 - uP[i].w);
        dP = min(dP, distance(mu.xz, uC.xz) + r0 - uTudo);
        float pt = 1. - smoothstep(-.12, .12, dP);
        if (vMt.w > .985 && pt < .5) discard;
        vec3 sombra = mix(vec3(.34, .31, .46), vec3(1.), vCor.a);
        vec3 vv = vCor.rgb; float lu = dot(vv, vec3(.3, .59, .11)); vv = mix(vec3(lu), vv, .95);
        vec2 vq = vMu.xz + vMu.yy * vec2(.35, 1.7); float aspero = step(.775, vMt.x) * (1. - uAnc.w), gr = no(vq * 2.1) * .6 + no(vq * 6.3) * .4, molha = smoothstep(.17, .03, vMu.y) * aspero * (1. - uFundo);
        vv *= mix(1., (.86 + .28 * gr) * (1. - .30 * molha), aspero);
        float nuvem = smoothstep(.52, .78, no(vMu.xz * .085 + vec2(uT * .035, uT * .012))) * (1. - uFundo);
        diffuseColor.rgb = mix(${PAPEL}, vv, pt) * sombra * (1. - .17 * nuvem);`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(.9, clamp(vMt.x, .16, 1.), pt); roughnessFactor = mix(roughnessFactor, .38, molha * pt);")
        .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vMt.y * pt * .45;")
        .replace("#include <emissivemap_fragment>", `
        totalEmissiveRadiance += vCor.rgb * vMt.z * (1.5 + uNoite * .9) * pt;
        { vec3 vn = normalize(normal); float ct = pow(1. - abs(dot(vn, normalize(vViewPosition))), 3.2); totalEmissiveRadiance += mix(vec3(.55, .74, .92), vec3(.30, .42, .85), uNoite) * diffuseColor.rgb * ct * .55; }
        if (uNoite > .01) { vec3 som = vec3(0.); for (int i = 0; i < ${LUZES}; i++) { vec3 dl = uLuz[i] - vMu; float dd = length(dl); som += vec3(1., .70, .34) * pow(max(0., 1. - dd / 2.3), 2.); } totalEmissiveRadiance += diffuseColor.rgb * som * 2.4 * uNoite; }
        float jan = step(vMt.x, .135) * step(vMt.z, .01) * step(vMt.y, .01);
        totalEmissiveRadiance += vec3(1., .70, .30) * jan * uNoite * 1.05 * pt;
        totalEmissiveRadiance += uBrilho * smoothstep(.34, .0, abs(dP)) * uFaixa;
        if (uFundo > .5) { vec2 cq = vMu.xz + vMu.yy * vec2(.55, -.42); float ca = pow(1. - abs(no(cq * 1.25 + vec2(uT * .22, -uT * .14)) - .5) * 2., 9.) * .8 + pow(1. - abs(no(cq * 2.3 - vec2(uT * .19, uT * .25)) - .5) * 2., 9.) * .45; ca *= .35 + .65 * smoothstep(-.3, .8, normalize(vNormal).y + .3); totalEmissiveRadiance += vec3(.35, .8, .8) * ca * 1.05 * exp(vMu.y * .10) * step(vMu.y, .0); }`);
      if (vidro) s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "diffuseColor.a = mix(.5, .34, pt) + .4 * pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.);\n#include <opaque_fragment>");
    };
    m.customProgramCacheKey = () => "tinta" + vidro; return m;
  }

  /* monta uma cópia de um modelo: cada peça móvel vira um eixo próprio, com .viva para animar */
  function arma(M, mat, vid, so) {
    const raiz = new T.Group(), nos = {};
    for (const n of M.n) {
      if (so && !(typeof so === "function" ? so(n.n) : so.includes(n.n))) continue;
      const g = new T.Group(), v = new T.Group(); g.matrix.fromArray(n.m); g.matrix.decompose(g.position, g.quaternion, g.scale); g.add(v); g.viva = v; v.nome = n.n; nos[n.n] = v; v.base = g;
      for (const x of n.g) { const me = new T.Mesh(x.G, x.vidro ? vid : mat); me.castShadow = !x.vidro; me.receiveShadow = !x.vidro; me.no = n.n; v.add(me); }
      (n.pai && nos[n.pai] || raiz).add(g);
    }
    raiz.nos = nos; return raiz;
  }

  /* ---------- mar ---------- */
  const VS = `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;
  const FIMCOR = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
  function mar(U) {
    const m = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uT: geral.uT, ...U }, vertexShader: VS, fragmentShader: `${RUIDO}
      varying vec3 vW; uniform float uT; uniform vec3 uRaso, uFundoC, uCeu, uSol, uTopo, uLuzS; uniform float uLonge;
      float alt(vec2 p){ return no(p*.33+vec2(uT*.16,uT*.07))*.55 + no(p*.83-vec2(uT*.21,-uT*.12))*.28 + no(p*2.3+vec2(-uT*.5,uT*.36))*.11; }
      void main(){ vec2 p = vW.xz; vec3 o = normalize(cameraPosition-vW);
        if (cameraPosition.y < 0.) { float br = pow(no(p*.5+uT*.4)*no(p*.9-uT*.3)*2., 1.6), ja = smoothstep(.55,.0,length(p-cameraPosition.xz)/26.); gl_FragColor = vec4(mix(uRaso*1.4, vec3(1.3,1.5,1.45), clamp(br+ja*.35,0.,1.)), 1.); float dd = length(p-cameraPosition.xz); gl_FragColor.rgb = mix(gl_FragColor.rgb, uFundoC, smoothstep(8.,46.,dd)); }
        else { float lg = length(p-cameraPosition.xz), e = .07+lg*.0012, h = alt(p); vec3 n = normalize(vec3((h-alt(p+vec2(e,0.)))/e, 1.35, (h-alt(p+vec2(0.,e)))/e));
          float ban = no(p*.055+vec2(3.1,uT*.012))*.65 + no(p*.17-uT*.03)*.35; vec3 cor = mix(uFundoC, uRaso, clamp(ban*.75+h*.42-.08,0.,1.)); cor += uRaso*vec3(.35,.55,.5)*pow(h,3.)*.9;
          float rd = abs(no(p*.62+vec2(uT*.13,-uT*.05))-.5), l = smoothstep(.035,.0,rd)*smoothstep(.48,.72,no(p*.09-uT*.03)); cor += uLuzS*l*mix(.20,.05,smoothstep(38.,80.,lg));
          vec3 r = reflect(-o,n); float nv = max(dot(o,n),0.), fr = .03+.97*pow(1.-nv,5.); vec3 cu = mix(uCeu, uTopo, smoothstep(0.,.7,r.y)); cor = mix(cor, cu, clamp(fr*1.15,0.,.9));
          vec3 sd = normalize(uSol); float s = pow(max(dot(r,sd),0.),340.)*7. + pow(max(dot(r,sd),0.),26.)*.10; cor += uLuzS*s;
          cor = mix(cor, uCeu, smoothstep(uLonge*.42,uLonge,lg)); gl_FragColor = vec4(cor,1.);
        #include <tonemapping_fragment>
        }
        #include <colorspace_fragment>
      }` });
    const me = new T.Mesh(new T.PlaneGeometry(900, 900, 64, 64).rotateX(-PI / 2), m); me.renderOrder = -2; return me;
  }
  /* cúpula do céu: degradê, sol ou lua, nuvens e estrelas */
  function ceu(U) {
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { uT: geral.uT, uNoite: geral.uNoite, ...U }, vertexShader: "varying vec3 vD; void main(){ vD = position; vec4 q = projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position = q.xyww; }", fragmentShader: `${RUIDO}
      varying vec3 vD; uniform vec3 uCeu, uTopo, uSol, uLuzS; uniform float uT, uNoite; float fb(vec2 p){ return no(p)*.55+no(p*2.1+3.)*.28+no(p*4.3)*.17; }
      void main(){ vec3 d = normalize(vD); float y = max(d.y,0.); vec3 c = mix(uCeu, uTopo, pow(smoothstep(0.,.75,y),.7)); float s = max(dot(d,normalize(uSol)),0.); c += uLuzS*(pow(s,900.)*9.+pow(s,40.)*.22+pow(s,6.)*.10);
        vec2 q = d.xz/(y+.16)*1.3+vec2(uT*.012,0.); float n = fb(q); float k = smoothstep(.50,.74,n)*smoothstep(.02,.22,y); vec3 nu = mix(uCeu*.86, vec3(1.)*mix(1.05,.35,uNoite), smoothstep(.5,.95,n+(fb(q+normalize(uSol).xz*.25)<n?.16:0.))); c = mix(c, nu*mix(vec3(1.),uLuzS,.35), k*.85);
        vec2 g = d.xz/(1.+y)*70.; float e = h2(floor(g)); c += vec3(.8,.9,1.)*step(.985,e)*smoothstep(.35,.0,length(fract(g)-.5))*uNoite*(1.-k)*(1.2+sin(uT*2.+e*90.))*smoothstep(.0,.3,y); gl_FragColor = vec4(c,1.); ${FIMCOR} }` });
    const me = new T.Mesh(new T.SphereGeometry(10, 32, 20), m); me.frustumCulled = false; me.renderOrder = -3; return me;
  }
  function praia(contorno, U) {                       // água rasa e espuma que respira em volta da ilha
    const n = contorno.length, d = new Float32Array(n * 4); contorno.forEach((r, i) => { d[i * 4] = r; d[i * 4 + 3] = 1; });
    const tx = new T.DataTexture(d, n, 1, T.RGBAFormat, T.FloatType); tx.needsUpdate = true; tx.wrapS = T.RepeatWrapping;
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: geral.uT, tC: { value: tx }, uN: { value: n }, uL: U.uLuzMar }, vertexShader: `varying vec2 vL; void main(){ vL = position.xz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `${RUIDO}
      varying vec2 vL; uniform sampler2D tC; uniform float uT, uN; uniform vec3 uL;
      float raio(float a){ float x = fract(a/6.2831853)*uN; float i = floor(x); return mix(texture2D(tC,vec2((i+.5)/uN,.5)).r, texture2D(tC,vec2((mod(i+1.,uN)+.5)/uN,.5)).r, fract(x)); }
      void main(){ float r = length(vL), d = r - raio(atan(-vL.y, vL.x)); float k = no(vL*1.3+uT*.15);
        float raso = 1.-smoothstep(-.2,2.1+k*.6,d); vec3 cor = mix(vec3(.13,.66,.68),vec3(.50,.93,.85),1.-smoothstep(.0,1.3,d)); vec2 cp = vL*2.3; float ca = pow(abs(sin(cp.x+uT*.7+sin(cp.y*1.2-uT*.5)))*abs(sin(cp.y*1.1-uT*.6+sin(cp.x*.9+uT*.4))),3.); cor += vec3(.55,.75,.6)*ca*(1.-smoothstep(.1,1.7,d));
        float onda = .02+.16*sin(uT*1.1)+k*.18, e1 = 1.-smoothstep(onda-.10,onda,d), rn = no(vL*3.3+vec2(uT*.13,-uT*.09))*.6+no(vL*8.1-uT*.12)*.4, renda = max(smoothstep(.09,.0,abs(d-onda+.05)), smoothstep(.40,.62,rn+clamp((onda-d)*.35,-.1,.16))); e1 *= mix(.16,1.,renda); float o2 = .85+.3*sin(uT*1.1-1.4)+k*.45, e2 = smoothstep(.13,.0,abs(d-o2))*smoothstep(.32,.6,no(vL*2.2-uT*.1));
        float a = max(raso*.72, max(e1*.9,e2*.55)); gl_FragColor = vec4(mix(cor,vec3(.93,.98,.97),max(e1,e2*.8))*uL, a*(1.-smoothstep(7.2,8.2,r))); ${FIMCOR} }` });
    const me = new T.Mesh(new T.CircleGeometry(8.2, 56).rotateX(-PI / 2), m); me.position.y = .012; me.renderOrder = -1; return me;
  }

  /* ---------- luz e hora do dia ---------- */
  const HORAS = {
    dia: { sol: "#ffeccb", fs: 3.0, ceuL: "#cfe6ff", chao: "#c7ae84", fh: 1.12, raso: "#35bdbf", fundo: "#0f8797", ceu: "#b5e6ee", topo: "#4fb3e6", noite: 0, dir: [-9, 15, 8], mar: "#ffffff", env: .5 },
    tarde: { sol: "#ffab5e", fs: 3.7, ceuL: "#ffd2bd", chao: "#8a6890", fh: .95, raso: "#e88a6e", fundo: "#2b6f88", ceu: "#ffc793", topo: "#8f8fd0", noite: .5, dir: [-17, 8, 5], mar: "#ffdcc2", env: .5 },
    noite: { sol: "#9dbcff", fs: 1.5, ceuL: "#6f8de0", chao: "#2b3764", fh: .82, raso: "#1a5180", fundo: "#0a2747", ceu: "#28497e", topo: "#0a1838", noite: 1, dir: [-8, 16, 4], mar: "#8fb2e6", env: .16 }
  };
  function ambiente(sombra = 11) {
    const s = new T.Scene(), U = { uRaso: { value: new T.Color() }, uFundoC: { value: new T.Color() }, uCeu: { value: new T.Color() }, uSol: { value: V(0, 1, 0) }, uLonge: { value: 120 }, uLuzMar: { value: new T.Color("#fff") }, uTopo: { value: new T.Color() }, uLuzS: { value: new T.Color() } };
    const sol = new T.DirectionalLight(0xffffff, 3), abobada = new T.HemisphereLight(0xffffff, 0xffffff, 1); s.add(sol, sol.target, abobada);
    sol.castShadow = true; const tam = matchMedia("(max-width:899px)").matches ? 1024 : 2048; sol.shadow.mapSize.set(tam, tam); const c = sol.shadow.camera; c.left = c.bottom = -sombra; c.right = c.top = sombra; c.near = 1; c.far = 80; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; sol.shadow.radius = 3.5;
    s.background = new T.Color(); s.environment = env; const cupula = ceu({ uCeu: U.uCeu, uTopo: U.uTopo, uSol: U.uSol, uLuzS: U.uLuzS }); s.add(cupula);
    const A = { s, U, sol, ceu: abobada, cupula, hora(h, foco = V(0, 0, 0), alt = 1) { const x = HORAS[h] || HORAS.dia; A.h = h; sol.color.set(x.sol); sol.intensity = x.fs; abobada.color.set(x.ceuL); abobada.groundColor.set(x.chao); abobada.intensity = x.fh; U.uRaso.value.set(x.raso); U.uFundoC.value.set(x.fundo); U.uCeu.value.set(x.ceu); U.uLuzMar.value.set(x.mar); U.uTopo.value.set(x.topo); U.uLuzS.value.set(x.sol); s.background.set(x.ceu); sol.position.set(...x.dir).multiplyScalar(alt).add(foco); sol.target.position.copy(foco); U.uSol.value.set(...x.dir); geral.uNoite.value = x.noite; s.environmentIntensity = x.env; } };
    return A;
  }
  function fazEnv(quem = R) {                                  // céu simples só para o brilho de vidro e metal
    const s = new T.Scene(), m = new T.ShaderMaterial({ side: T.BackSide, vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying vec3 p; void main(){ vec3 d = normalize(p); vec3 c = mix(vec3(.46,.52,.36), vec3(.80,.94,1.), smoothstep(-.06,.10,d.y)); c = mix(c, vec3(.42,.68,1.), smoothstep(.1,.85,d.y)); float f = sin(atan(d.z,d.x)*5.+d.y*7.)*sin(atan(d.z,d.x)*3.-d.y*11.); c = mix(c, vec3(1.5), smoothstep(.35,.7,f)*smoothstep(.05,.3,d.y)*.75); c += vec3(9.,8.,6.) * smoothstep(.94,.99,dot(d,normalize(vec3(-.5,.75,.42)))); gl_FragColor = vec4(c,1.); }" });
    s.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), m)); const g = new T.PMREMGenerator(quem), t = g.fromScene(s, .02).texture; g.dispose(); return t;
  }

  /* ---------- renderizador único, que muda de lugar conforme a tela ---------- */
  function liga() {
    if (R || falhou) return !!R;
    try {
      if (!T || typeof DecompressionStream === "undefined") throw Error("sem suporte");
      R = new T.WebGLRenderer({ antialias: Lente.nivel < 2 || Lente.celular, powerPreference: "high-performance" });
      R.toneMapping = T.NeutralToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.localClippingEnabled = true; R.domElement.className = "tela3d"; R.domElement.setAttribute("aria-hidden", "true");
      R.domElement.addEventListener("webglcontextlost", e => { e.preventDefault(); falhou = true; const a = atual; sai(); R = null; a && a.perdeu && a.perdeu(); });
      env = fazEnv();
    } catch (e) { falhou = true; R = null; }
    return !!R;
  }
  const apto = () => Estado.s.cfg.vivo !== false && !falhou && !!T && liga();
  function entra(cont, C) {                            // C: { s, cam, quadro(t,dt), aoMudar(w,h) }
    sai(); atual = C; C.cont = cont; cont.prepend(R.domElement); C.ro = new ResizeObserver(() => mede()); C.ro.observe(cont); mede(); C.t0 = ult = performance.now(); C.desl = C.mexer ? C.mexer() : null; cancelAnimationFrame(rq); rq = requestAnimationFrame(volta); return C;
  }
  function sai() { if (!atual) return; const a = atual; atual = null; cancelAnimationFrame(rq); a.ro.disconnect(); a.desl && a.desl(); a.fim && a.fim(); R && R.domElement.remove(); }
  function mede() {
    if (!atual) return; const w = atual.cont.clientWidth, h = atual.cont.clientHeight; if (!w || !h) return;
    R.setPixelRatio(Math.min(devicePixelRatio || 1, w < 900 ? 1.75 : 2) * escala); R.setSize(w, h, false); atual.w = w; atual.h = h; atual.cam.aspect = w / h; atual.cam.updateProjectionMatrix(); atual.aoMudar && atual.aoMudar(w, h);
  }
  let rq = 0, ult = 0;
  function volta(t) {
    if (!atual) return; if (!atual.cont.isConnected) return sai();
    rq = requestAnimationFrame(volta); if (document.hidden) { ult = t; return; }
    const real = (t - ult) / 1000, dt = Math.min(.05, Math.max(0, real)); ult = t; geral.uT.value = CALMO.matches ? 0 : (geral.uT.value + dt) % 6283;
    if (real > .034) lento++; else lento = Math.max(0, lento - .5);
    if (lento > 40 && !window.FIXA3D) { lento = 0; if (!Lente.desce() && escala > .55) { escala *= .8; mede(); } }   // aparelho apertado: menos pixels, mesma fluidez
    try { atual.quadro((t - atual.t0) / 1000, dt); if (atual) { if (!atual.sombraPropria) R.shadowMap.autoUpdate = Lente.nivel > 2 || !(quadros & 1); Lente.pinta(R, atual); quadros++; } } catch (e) { console.error(e); sai(); falhou = true; }
  }

  /* ---------- câmera em órbita, com arraste, pinça, roda e teclado ---------- */
  function orbita(cam, o = {}) {
    const K = { az: .35, el: .62, d: 30, al: V(0, .9, 0), min: .12, max: 1.35, dmin: 9, dmax: 60, solta: 0, ...o }, a = { az: K.az, el: K.el, d: K.d, al: K.al.clone() };
    K.vai = (x, ja) => { Object.assign(K, x.al ? { ...x, al: x.al.clone() } : x); if (ja) { a.az = K.az; a.el = K.el; a.d = K.d; a.al.copy(K.al); } };
    K.quadro = (t, dt, vel = 4.2) => {
      const k = 1 - Math.exp(-dt * vel); a.az += (K.az - a.az) * k; a.el += (K.el - a.el) * k; a.d += (K.d - a.d) * k; a.al.lerp(K.al, k);
      const bal = K.balanco && !CALMO.matches ? Math.sin(t * .32) * K.balanco * (t - (K.mexeu || -9) > 3 ? 1 : 0) : 0; K.bal = mix(K.bal || 0, bal, Math.min(1, dt * .9));
      const az = a.az + K.bal, ce = Math.cos(a.el); cam.position.set(a.al.x + Math.sin(az) * ce * a.d, a.al.y + Math.sin(a.el) * a.d, a.al.z + Math.cos(az) * ce * a.d); cam.lookAt(a.al);
    };
    K.liga = (el, { toque, pan, mexeu } = {}) => {
      const ps = new Map(); let ini = null, andou = 0, pin = 0;
      const dn = e => { if (e.button) return; if (e.target.closest("button,a")) return; ps.set(e.pointerId, [e.clientX, e.clientY]); ini = [e.clientX, e.clientY, performance.now()]; if (ps.size === 1) andou = 0; if (ps.size === 2) { const [p, q] = [...ps.values()]; pin = Math.hypot(p[0] - q[0], p[1] - q[1]); andou = 99; } };
      const mv = e => {
        const p = ps.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; ps.set(e.pointerId, [e.clientX, e.clientY]); andou += Math.hypot(dx, dy);
        if (andou < 6) return; try { el.setPointerCapture(e.pointerId); } catch (x) { /* ponteiro já solto */ }
        K.mexeu = (performance.now() - (atual ? atual.t0 : 0)) / 1000; mexeu && mexeu();
        if (ps.size === 2) { const [a1, b1] = [...ps.values()], n = Math.hypot(a1[0] - b1[0], a1[1] - b1[1]); if (pin) K.d = lim(K.d * pin / n, K.dmin, K.dmax); pin = n; return; }
        if (pan) return pan(dx, dy); K.az -= dx * .0075; K.el = lim(K.el + dy * .006, K.min, K.max);
      };
      const up = e => { const tinha = ps.delete(e.pointerId); pin = 0; if (tinha && andou < 8 && ini && performance.now() - ini[2] < 600 && toque && e.type === "pointerup") toque(e); };
      const wh = e => { e.preventDefault(); K.mexeu = (performance.now() - (atual ? atual.t0 : 0)) / 1000; K.d = lim(K.d * Math.exp(e.deltaY * (e.deltaMode ? .03 : .0011)), K.dmin, K.dmax); };
      el.addEventListener("pointerdown", dn); el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("wheel", wh, { passive: false });
      return () => { el.removeEventListener("pointerdown", dn); el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("wheel", wh); };
    };
    return K;
  }
  const raio = new (T ? T.Raycaster : Object)();
  function acerta(e, cont, cam, objs) { const r = cont.getBoundingClientRect(); raio.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); return raio.intersectObjects(objs, true)[0]; }
  const naTela = (p, cam, w, h, out = {}) => { const q = p.clone().project(cam); out.x = (q.x + 1) / 2 * w; out.y = (1 - q.y) / 2 * h; out.atras = q.z > 1; return out; };
  /* distância para caber uma caixa de meia largura L e meia altura H */
  const cabe = (cam, L, H) => { const f = Math.tan(cam.fov * PI / 360); return Math.max(H / f, L / (f * cam.aspect)); };

  return { desliga: () => { sai(); falhou = true; }, T, V, lim, mix, suave, modelo, arma, tinta, mar, praia, ambiente, orbita, ceu, LUZES, entra, sai, apto, acerta, naTela, cabe, geral, RUIDO, FIMCOR, HORAS, fazEnv, get atual() { return atual; }, get R() { return R; }, get quadros() { return quadros; }, get escala() { return escala; } };
})();
