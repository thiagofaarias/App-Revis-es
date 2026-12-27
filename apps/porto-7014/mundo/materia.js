/* Matéria: cada superfície tem um tipo (madeira, pano, metal, pelo...) e o shader aplica relevo, cor e brilho próprios dele. */
window.Materia = (() => {
  const { DataArrayTexture, Data3DTexture, RGBAFormat, RedFormat, UnsignedByteType, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, MeshStandardMaterial, Color, DoubleSide, Vector3 } = T3;
  /* o número é gravado em cada vértice; a mesma lista vive na oficina */
  const TIPO = { liso: 0, pelo: 1, pano: 2, metal: 3, couro: 4, olho: 5, casco: 6, pena: 7, verniz: 8, luz: 9, escama: 10, palha: 11, madeira: 12, reboco: 13, folha: 14, painel: 15, papel: 16, pedra: 17, listra: 18, gravata: 19 };
  const M = { TIPO, det: { value: 1 } }, N = 256, CAM = 12;

  /* ---- desenha as texturas de relevo: rg = inclinação, b = cor, a = aspereza ---- */
  function texturas() {
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(91), grade = {};
    const noise = (fx, fy, sem) => { const k = fx + "," + fy + "," + sem, g = grade[k] || (grade[k] = Float32Array.from({ length: fx * fy }, rnd)); return (u, v) => { u *= fx; v *= fy; const i = Math.floor(u), j = Math.floor(v); let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const p = (x, y) => g[((y % fy) + fy) % fy * fx + ((x % fx) + fx) % fx]; return (p(i, j) * (1 - a) + p(i + 1, j) * a) * (1 - b) + (p(i, j + 1) * (1 - a) + p(i + 1, j + 1) * a) * b; }; };
    const cel = (n, sem) => { const g = Array.from({ length: n * n }, () => [rnd(), rnd(), rnd()]); return (u, v) => { u *= n; v *= n; const i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9, id = 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const q = g[((j + y + n) % n) * n + (i + x + n) % n], d = Math.hypot(i + x + q[0] - u, j + y + q[1] - v); if (d < a) { b = a; a = d; id = q[2]; } else if (d < b) b = d; } return [a, b, id]; }; };
    const S = Math.sin, PI2 = Math.PI * 2, r1 = noise(8, 8, 1), r2 = noise(32, 32, 2), r3 = noise(96, 96, 3), r4 = noise(5, 90, 4), r5 = noise(3, 24, 5), r6 = noise(10, 128, 6), c1 = cel(14, 1), c2 = cel(9, 2), c3 = cel(22, 3), su = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    /* cada função devolve [altura, cor, aspereza] */
    const F = [
      (u, v) => { const n = r2(u, v) * .5 + r3(u, v) * .5; return [n * .5, .985 + n * .03, .9 + r1(u, v) * .22]; },                                                             // liso
      (u, v) => { const n = noise(48, 9, 7)(u, v + r1(u, v) * .1) * .6 + r3(u, v) * .4; return [n, .72 + n * .5, 1]; },                                                          // pelo
      (u, v) => { const n = 40, a = S(u * n * PI2), b = S(v * n * PI2), t = (Math.floor(u * n * 2) + Math.floor(v * n * 2)) % 2 ? Math.abs(a) : Math.abs(b), q = r1(u, v); return [t * .8 + r3(u, v) * .25, .8 + t * .2 + q * .08, 1]; }, // pano
      (u, v) => { const n = r6(u, v) * .7 + r3(u, v) * .3; return [n * .55, .94 + n * .1, .75 + n * .5]; },                                                                     // metal escovado
      (u, v) => { const [a, b, i] = c3(u, v), k = su(0, .22, b - a); return [k * .8 + r3(u, v) * .2, .8 + k * .2 + i * .06, .85 + k * .2]; },                                      // couro
      (u, v) => { const q = r5(u, v + S(u * PI2) * .012), f = Math.abs(S((v * 9 + q * 1.3) * PI2)), n = r4(u, v); return [f * .5 + n * .6, .72 + f * .16 + n * .22, .9 + n * .25]; }, // madeira
      (u, v) => { const n = r1(u, v) * .4 + r2(u, v) * .35 + r3(u, v) * .45; return [n, .92 + n * .1, .95 + n * .12]; },                                                       // reboco
      (u, v) => { const [a, b, i] = c1(u, v); return [(1 - a) * .9 + r3(u, v) * .3, .66 + i * .3 + (1 - a) * .18, .9 + a * .2]; },                                                // folhagem
      (u, v) => { const [a, b, i] = c2(u, v), k = su(.02, .16, b - a); return [k, .74 + k * .22 + i * .1, .7 + (1 - k) * .5]; },                                                  // escama e casco
      (u, v) => { const n = 18, a = Math.floor(v * n) % 2 ? 0 : .5, x = (u * n / 2 + a) % 1, y = v * n % 1, k = Math.min(su(0, .14, x), su(1, .86, x), su(0, .2, y), su(1, .8, y)); return [k * .8 + r3(u, v) * .3, .74 + k * .22 + r2(u, v) * .08, 1]; }, // palha
      (u, v) => { const a = Math.min(u, 1 - u), b = Math.min(v, 1 - v), k = su(0, .012, Math.min(a, b)), p = [[.08, .08], [.92, .08], [.08, .92], [.92, .92]].reduce((m, q) => Math.min(m, Math.hypot(u - q[0], v - q[1])), 1), f = su(.012, .02, p); return [k * 1.4 + f * .5, .55 + .45 * k - (1 - f) * .25 + r1(u, v) * .02, .8 + r2(u, v) * .35 + r1(u, v) * .2]; }, // painel
      (u, v) => { const t = v * 14 % 1, x = Math.abs((u * 9 + (Math.floor(v * 14) % 2) * .5) % 1 - .5) * 2, k = su(1, .55, x * x + t * .9), b = S((u * 150 + v * 60) * PI2) * .5 + .5; return [k * .9 + b * .18, .74 + k * .22 + b * .06, .9]; }                                              // pena
    ];
    const d = new Uint8Array(N * N * CAM * 4), h = new Float32Array(N * N);
    const FORCA = [.5, 1, 1.1, .5, 1, .9, .8, 1.3, 1.3, 1.2, 1.6, 1.1];
    F.forEach((f, c) => { const cb = new Float32Array(N * N * 2); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [a, b, r] = f((x + .5) / N, (y + .5) / N), i = y * N + x; h[i] = a; cb[i * 2] = b; cb[i * 2 + 1] = r; }
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, o = (c * N * N + i) * 4, dx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], dy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x]; d[o] = Math.max(0, Math.min(255, 127.5 + dx * FORCA[c] * 200)); d[o + 1] = Math.max(0, Math.min(255, 127.5 + dy * FORCA[c] * 200)); d[o + 2] = Math.max(0, Math.min(255, cb[i * 2] * 212)); d[o + 3] = Math.max(0, Math.min(255, cb[i * 2 + 1] * 200)); } });
    const t = new DataArrayTexture(d, N, N, CAM); t.format = RGBAFormat; t.type = UnsignedByteType; t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; M.textura = { value: t };
    /* ruído 3D dos fios de pelo */
    const L = 64, q = new Uint8Array(L * L * L); for (let i = 0; i < q.length; i++) q[i] = rnd() * 255; const g = new Data3DTexture(q, L, L, L); g.format = RedFormat; g.type = UnsignedByteType; g.wrapS = g.wrapT = g.wrapR = RepeatWrapping; g.minFilter = g.magFilter = LinearFilter; g.unpackAlignment = 1; g.needsUpdate = true; M.fios = { value: g };
  }

  /* camada, escala e força do relevo por tipo */
  const TAB = { liso: [0, .9, .35], pelo: [1, 2.2, .7], pano: [2, 2.6, .8], metal: [3, .8, .5], couro: [4, 2.6, .8], olho: [0, 1, 0], casco: [8, 1.5, 1], pena: [11, 2.4, .9], verniz: [0, .9, .1], luz: [0, .9, 0], escama: [8, 3.6, .8], palha: [9, 1.6, 1], madeira: [5, .7, .8], reboco: [6, .8, .7], folha: [7, .9, 1], painel: [10, .36, 1], papel: [6, 1.6, .25], pedra: [6, .5, 1.2], listra: [2, 2.6, .8], gravata: [2, 3, .6] };
  const lista = Object.keys(TIPO).map(k => TAB[k]);
  const TAB_GLSL = `const vec3 TAB[${lista.length}]=vec3[${lista.length}](${lista.map(v => `vec3(${v.map(x => Number(x).toFixed(3)).join(",")})`).join(",")});`;

  const GLSL = `
    uniform mediump sampler2DArray uTex; uniform float uDet; ${TAB_GLSL}
    /* amostra nos três eixos; devolve inclinação no espaço da peça, cor e aspereza */
    void materia(vec3 p, vec3 n, float tipo, out vec3 grad, out vec2 ca){
      vec3 t=TAB[int(tipo+.5)]; vec3 q=p*t.y, w=pow(abs(n),vec3(5.)); w/=w.x+w.y+w.z;
      vec4 a=texture(uTex,vec3(q.zy,t.x)), b=texture(uTex,vec3(q.xz,t.x)), c=texture(uTex,vec3(q.xy,t.x));
      a.rg-=.5; b.rg-=.5; c.rg-=.5; grad=vec3(0.,a.g,a.r)*w.x+vec3(b.r,0.,b.g)*w.y+vec3(c.r,c.g,0.)*w.z; grad*=t.z;
      vec2 k=a.ba*w.x+b.ba*w.y+c.ba*w.z; ca=k*vec2(1.2028,1.275);
    }`;

  /* ---- material único: serve a objetos, docas, cidade e personagens ---- */
  M.cria = (o = {}) => {
    const m = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, ...o.base });
    m.u = { uVida: { value: o.vida ?? 1 }, uCristal: { value: new Color("#b9f3ee") }, uAceso: { value: 0 }, uAlt: { value: o.alt || 4 }, ...(o.u || {}) };
    const gente = !!o.gente, casca = !!o.casca;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, m.u, { uT: Motor.u.uT, uLamp: Motor.u.uLamp, uTex: M.textura, uDet: M.det, uDirSol: Motor.u.uDirSol, uSol: Motor.u.uSol, uMeio: Motor.u.uMeio, uFios: M.fios });
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute vec4 aM; varying vec4 vM; varying vec3 vL; varying vec3 vLN; ${gente ? "attribute float aO; varying float vO;" : ""} ${casca ? "attribute float aF; attribute float aS; varying float vS; varying float vF; uniform vec3 uVento;" : ""}`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>\nvM=aM; vL=position; vLN=normal; ${gente ? "vO=aO;" : ""} ${casca ? `vS=aS; vF=aF; vec3 pt=vec3(0.,-1.,-.35); pt-=normal*dot(pt,normal); transformed+=normal*aF*aS*(1.-aS*.22)+(pt*.62+uVento)*aF*aS*aS;` : ""}`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec4 vM; varying vec3 vL; varying vec3 vLN; uniform float uVida,uAceso,uAlt,uT,uLamp; uniform vec3 uCristal,uDirSol,uSol,uMeio; ${gente ? "varying float vO; uniform vec3 uOlhoE,uOlhoD,uIris; uniform vec2 uPupila;" : ""} ${casca ? "varying float vS; varying float vF; uniform mediump sampler3D uFios;" : ""} ${GLSL}
        vec3 mGrad; vec2 mCa; float mCurva;
        vec3 relevo(vec3 pv, vec3 n, vec2 dh){ vec3 a=dFdx(pv), b=dFdy(pv), r1=cross(b,n), r2=cross(n,a); float d=dot(a,r1); d*=float(gl_FrontFacing)*2.-1.; vec3 g=sign(d)*(dh.x*r1+dh.y*r2); vec3 q=abs(d)*n-g; float m=dot(q,q); return m>1e-24&&m<1e12?q*inversesqrt(m):n; }`)
        .replace("#include <color_fragment>", `#include <color_fragment>
          mGrad=vec3(0.); mCa=vec2(1.); ${casca ? `
          float f1=texture(uFios,vL*4.3).r, f2=texture(uFios,vL*2.1+.37).r, f3=texture(uFios,vL*.55+.7).r; float fio=f1*.6+f2*.28+f3*.12; float corteF=mix(.2,.72,pow(vS,1.25)); float af=smoothstep(corteF-.05,corteF+.06,fio); if(af<.4||vF<.0035) discard; diffuseColor.a=af;
          diffuseColor.rgb*=mix(.5,1.2,vS*vS*.6+vS*.4)*(.84+.34*f3)*(.9+.2*f1);` : `if(vViewPosition.z<uDet) { materia(vL,normalize(vLN+vec3(1e-5)),vM.w,mGrad,mCa); float fa=smoothstep(uDet,uDet*.7,vViewPosition.z); mGrad*=fa; mCa=mix(vec2(1.),mCa,fa); diffuseColor.rgb*=mCa.x; }
          ${gente ? "if(vM.w>17.5){ float s=vM.w<18.5?vL.x*11.5:(vL.y+vL.x*.8)*13., q=abs(fract(s)-.5), aa=fwidth(s); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.86,.74),smoothstep(.26-aa,.26+aa,q)); }" : ""}`}
          ${gente && !casca ? `
          float olho=0.; if(int(vM.w+.5)==5){ olho=1.; vec3 o=vL.x>0.?uOlhoE:uOlhoD; vec3 e=normalize(vL-o); float r=length(e.xy)*step(0.,e.z), ang=atan(e.y,e.x); float ir=uPupila.x, pu=ir*uPupila.y;
            float raio=.5+.5*sin(ang*46.+sin(ang*7.)*3.); vec3 iris=mix(uIris*.34,uIris*1.5,smoothstep(pu,ir,r))*(.78+.34*raio); iris=mix(iris,uIris*2.,smoothstep(-.1,-.8,e.y/ir)*.4*step(pu,r));
            vec3 c=mix(vec3(.93,.93,.9)*(1.-.22*smoothstep(.45,1.,length(e.xy))),iris,smoothstep(ir+.02,ir-.02,r)); c*=1.-.72*smoothstep(ir-.13,ir,r)*step(r,ir+.02); c=mix(c,vec3(.012,.01,.014),smoothstep(pu+.025,pu-.025,r)); diffuseColor.rgb=c; }` : ""}`)
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
          mCurva=0.; ${casca ? "" : `if(vViewPosition.z<uDet) { vec3 a=dFdx(vL), b=dFdy(vL); normal=relevo(-vViewPosition,normal,vec2(dot(mGrad,a),dot(mGrad,b))*.11); }`}`)
        .replace("#include <roughnessmap_fragment>", `float roughnessFactor=clamp(vM.x*mCa.y,.04,1.);`).replace("#include <metalnessmap_fragment>", "float metalnessFactor=vM.y;")
        .replace("#include <emissivemap_fragment>", `
          vec3 vis=normalize(vViewPosition); float cris=0.; vec3 corLuz=diffuseColor.rgb;
          ${gente ? "" : `float corte=uVida*(uAlt+1.2)-.6-vL.y-.2*sin(vL.x*3.+vL.z*4.+uT*2.); cris=uVida>=1.?0.:smoothstep(.12,-.12,corte);
          diffuseColor.rgb=mix(diffuseColor.rgb,uCristal*.62,cris); roughnessFactor=mix(roughnessFactor,.16,cris); metalnessFactor=mix(metalnessFactor,.05,cris);`}
          totalEmissiveRadiance+=corLuz*vM.z*(1.-cris)*(.35+uLamp);
          ${gente && !casca ? `if(olho>.5){ vec3 nn=normalize(vNormal); totalEmissiveRadiance+=vec3(1.)*(smoothstep(.965,.985,dot(nn,normalize(vec3(-.34,.46,.82))))*1.6+smoothstep(.985,.995,dot(nn,normalize(vec3(.3,-.26,.92))))*.45); }` : ""} float rasante=max(0.,1.-abs(dot(vis,normal)));
          ${gente ? "" : `float fr=pow(rasante,2.4); totalEmissiveRadiance+=uCristal*cris*(.1+fr*.85+.07*step(.86,fract(vL.y*2.2-uT*.35)));
          if(uVida<1.) totalEmissiveRadiance+=vec3(.55,1.,.92)*smoothstep(.3,0.,abs(corte))*2.2*step(.001,uVida);
          totalEmissiveRadiance+=diffuseColor.rgb*uAceso*(.12+fr*.6);`}
          ${gente ? `
          { vec3 ls=normalize((viewMatrix*vec4(uDirSol,0.)).xyz); float tras=pow(clamp(dot(-vis,ls)*.5+.5,0.,1.),2.); float bor=pow(rasante,3.2); int k=int(vM.w+.5); float mac=(k==1||k==7)?1.:k==2?.45:.12;
            totalEmissiveRadiance+=diffuseColor.rgb*(uMeio*.55+uSol*tras*1.6)*bor*mac*vO; }` : ""}`)
        .replace("#include <lights_fragment_maps>", `#include <lights_fragment_maps>
          ${gente ? "iblIrradiance=mix(vec3(dot(iblIrradiance,vec3(.34))),iblIrradiance,.3)*vec3(1.1,1.,.9); irradiance=mix(vec3(dot(irradiance,vec3(.34))),irradiance,.3)*vec3(1.1,1.,.9);" : ""}`)
        .replace("#include <aomap_fragment>", `${gente ? `float oc=mix(.22,1.,vO); reflectedLight.indirectDiffuse*=oc; reflectedLight.indirectSpecular*=oc*oc; reflectedLight.directDiffuse*=mix(.62,1.,vO);` : ""}`);
      if (o.extra) o.extra(s);
    };
    const chave = "materia" + (gente ? "G" : "") + (casca ? "C" : "") + (o.nome || ""); m.customProgramCacheKey = () => chave; return m;
  };
  M.inicia = texturas; return M;
})();
