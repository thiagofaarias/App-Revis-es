/* Cena 3D do portal: nove anéis sobre a água, cada um com o mundo do jogo em movimento lá dentro.
   Cena.inicia(tela, jogos, cores) -> { vai(i), entra(i), sai(i), pausa(v), guarda(), aoMudar, aoTocar }. Usa T3 (tres.js) e Ritmo (ritmo.js).
   Em tablet e celular o desenho vai direto para a tela, ponto por ponto; o brilho espalhado em várias passadas fica para computador com placa boa. */
window.Cena = (() => {
  const C = { pos: 0, alvo: 0, voo: 0, parada: false }, CALMO = matchMedia("(prefers-reduced-motion: reduce)");
  const R = 3, lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, suave = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
  let T, r, cena, cam, esp, tela, W = 1, H = 1, dpr = 1, fino = false, G = { escala: 1 }, chave = "", guardada = false, borda, vez = 0, U, portais = [], lugar = [], agua, rtE, rt, mips = [], quad, cenaQ, camQ, mDesce, mSobe, mFim, motas, ult = 0, id = 0, mouse = [0, 0, 0, 0], tween = null, cores = [];

  /* ---------- trechos comuns de shader ---------- */
  const RUIDO = `float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    uniform sampler2D uRu; float no(vec2 p){ return textureLod(uRu,p/64.,0.).b; } vec3 nd(vec2 p){ vec3 t=texture2D(uRu,p/64.).rgb; return vec3((t.rg-.50196)*3.,t.b); }`;
  /* o ruído do céu, da água e da energia vem pronto nesta textura: valor no azul, inclinação no vermelho e no verde */
  function ruido() {
    const n = 64, k = 8, t = n * k, c = document.createElement("canvas"), v = new Float32Array(n * n); let z = 11; for (let i = 0; i < v.length; i++) v[i] = (z = (z * 48271) % 2147483647) / 2147483647; c.width = c.height = t; const x = c.getContext("2d"), m = x.createImageData(t, t), d = m.data;
    for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) { const px = (i + .5) / k, py = (j + .5) / k, a = Math.floor(px), b = Math.floor(py), f = px - a, g = py - b, u = f * f * (3 - 2 * f), w = g * g * (3 - 2 * g), A = v[b * n + a], B = v[b * n + (a + 1) % n], D = v[(b + 1) % n * n + a], E = v[(b + 1) % n * n + (a + 1) % n], q = (j * t + i) * 4; d[q] = 128 + 85 * 6 * f * (1 - f) * ((B - A) * (1 - w) + (E - D) * w); d[q + 1] = 128 + 85 * 6 * g * (1 - g) * ((D - A) * (1 - u) + (E - B) * u); d[q + 2] = 255 * ((A * (1 - u) + B * u) * (1 - w) + (D * (1 - u) + E * u) * w); d[q + 3] = 255; }
    x.putImageData(m, 0, 0); const r = new T.Texture(c); r.wrapS = r.wrapT = 1000; r.flipY = false; r.minFilter = T.LinearMipmapLinearFilter; r.needsUpdate = true; return r;
  }
  /* sem as passadas de acabamento, cada material já sai com a curva de luz final */
  const TOM = `uniform float uDireto; void acaba(){ if(uDireto>0.){ vec3 c=gl_FragColor.rgb; c*=1.+.34*smoothstep(.62,1.5,max(c.r,max(c.g,c.b))); gl_FragColor.rgb=c/(1.+max(vec3(0.),c-.86)*.75)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.; } }\n`;
  const CEU = `uniform vec3 uAlto,uMeio,uBaixo,uLuz; uniform float uT;
    vec3 ceu(vec3 d){ float y=max(d.y,0.); vec3 c=mix(uBaixo,uMeio,smoothstep(0.,.20,y)); c=mix(c,uAlto,smoothstep(.10,.62,y)); float s=max(dot(d,normalize(vec3(.10,.045,-1.))),0.); return c+uLuz*(pow(s,7.)*.20+pow(s,90.)*.34); }`;
  const VS = `varying vec3 vW,vN,vL; varying vec2 vU; void main(){ vU=uv; vL=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
  const SECO = `if(vW.y<0.) discard;`;   // o que está debaixo d'água não aparece nem no reflexo
  const sh = (vs, fs, u = {}, o = {}) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: TOM + fs.replace(/\}\s*$/, " acaba(); }"), uniforms: { ...U, ...u }, ...o });

  /* ---------- céu, torres ao longe e tráfego de luz ---------- */
  function ambiente() {
    const dome = new T.Mesh(new T.SphereGeometry(420, 48, 24), sh(`varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`, CEU + RUIDO + `varying vec3 vD;
      void main(){ vec3 d=normalize(vD); vec3 c=ceu(d); float y=d.y; if(y>0.){ vec2 q=d.xz/(y+.20); vec2 a=q*vec2(1.1,2.7)+vec2(uT*.012,0.); float n=no(a)*.55+no(a*2.1+7.)*.28+no(a*4.3+3.)*.17; float m=smoothstep(.46,.86,n)*smoothstep(.0,.12,y)*(1.-smoothstep(.40,.85,y)); c=mix(c,mix(uLuz,vec3(1.),.25),m*.42);
        vec2 g=floor(d.xy/ max(.2,-d.z+.4) *190.); float e=step(.9965,h2(g))*smoothstep(.22,.6,y); c+=e*(.35+.35*sin(uT*2.+h2(g+3.)*40.)); }
        gl_FragColor=vec4(c,1.); }`, {}, { side: T.BackSide, depthWrite: false })); dome.renderOrder = 10; dome.frustumCulled = false; cena.add(dome);
    const n = 64, g = new T.CylinderGeometry(.22, .5, 1, 6, 1).translate(0, .5, 0), torres = new T.InstancedMesh(g, sh(`varying vec3 vW,vL; varying float vA; attribute float sorte; void main(){ vL=position; vA=sorte; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`, CEU + RUIDO + `varying vec3 vW,vL; varying float vA;
      void main(){ vec3 d=normalize(vW-cameraPosition); vec3 h=ceu(vec3(d.x,.012,d.z)); float alt=clamp(vW.y/46.,0.,1.); vec3 c=mix(h,mix(uMeio,uAlto,.45),.26+.34*alt); float fy=vW.y*.42, fw=clamp(fwidth(fy),.01,.3); fy=fract(fy); float faixa=step(.72,vA)*smoothstep(.55-fw,.55+fw,fy)*(1.-smoothstep(1.-fw,1.,fy))*step(3.,vW.y); c+=uLuz*faixa*.10; c+=uLuz*smoothstep(.985,1.,vL.y)*.6; gl_FragColor=vec4(c,1.); }`), n);
    const o = new T.Object3D(), s = new Float32Array(n); let z = 7; const a = () => (z = (z * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { const an = (i / n - .5) * 2.5 + (a() - .5) * .05, d = 120 + a() * 90, alto = 6 + a() ** 2.4 * 46, l = 2.2 + a() * 3.4; o.position.set(Math.sin(an) * d, 0, -Math.cos(an) * d); o.scale.set(l, alto, l); o.rotation.y = a() * 3; o.updateMatrix(); torres.setMatrixAt(i, o.matrix); s[i] = a(); }
    g.setAttribute("sorte", new T.InstancedBufferAttribute(s, 1)); torres.frustumCulled = false; cena.add(torres);
    const m = 46, gt = new T.BoxGeometry(1, 1, 1), tr = new T.InstancedMesh(gt, sh(`attribute vec4 rota; uniform float uT; varying float vX; varying float vB; void main(){ vX=position.x+.5; vB=rota.w; float dir=sign(rota.w-.5); float x=mod(rota.x*240.+uT*rota.z*dir*1.,240.)-120.; vec3 p=vec3(position.x*5.*dir+x, position.y*.10+rota.y, position.z*.1); vec4 w=instanceMatrix*vec4(p,1.); gl_Position=projectionMatrix*viewMatrix*w; }`, `uniform vec3 uLuz; varying float vX,vB; void main(){ gl_FragColor=vec4(mix(uLuz,vec3(1.),step(.8,vB)*.8+.1)*pow(vX,2.2)*1.6,1.); }`, {}, { blending: T.AdditiveBlending, depthWrite: false, transparent: true }), m), q = new Float32Array(m * 4);
    for (let i = 0; i < m; i++) { o.position.set(0, 0, -46 - a() * 70); o.scale.set(1, 1, 1); o.rotation.y = 0; o.updateMatrix(); tr.setMatrixAt(i, o.matrix); q.set([a(), 9 + a() * 20, 7 + a() * 13, a()], i * 4); }
    gt.setAttribute("rota", new T.InstancedBufferAttribute(q, 4)); tr.frustumCulled = false; C.trafego = tr; cena.add(tr);
  }

  /* ---------- água com reflexo de verdade ---------- */
  function mar() {
    agua = new T.Mesh(new T.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), sh(`uniform mat4 uTex; varying vec3 vW; varying vec4 vR; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vR=uTex*w; gl_Position=projectionMatrix*viewMatrix*w; }`, CEU + RUIDO + `uniform sampler2D tE; uniform vec3 uCor,uFundo; uniform float uAceso; varying vec3 vW; varying vec4 vR;
      vec3 al(vec2 p){ vec3 a=nd(p*.55+vec2(uT*.22,uT*.13)),b=nd(p*1.4-vec2(uT*.30,-uT*.17)),c=nd(p*3.6+vec2(-uT*.5,uT*.42)); return vec3(a.xy*.341+b.xy*.364+c.xy*.432,a.z*.62+b.z*.26+c.z*.12); }
      void main(){ vec3 V=cameraPosition-vW; float dist=length(V); V/=dist; vec3 o=al(vW.xz*vec2(.8,1.15)); float a=o.z; vec2 g=o.xy; float r=length(vW.xz-vec2(0.,.2)); float an=sin(r*3.4-uT*2.6)*exp(-r*.20)*.26*uAceso; g+=normalize(vW.xz+vec2(.001))*an; g*=1./(1.+dist*.020);
        vec3 N=normalize(vec3(-g.x*.34,1.,-g.y*.34)); vec2 uv=vR.xy/vR.w+vec2(N.x*.11,N.z*.20)*clamp(12./dist,.12,1.); vec3 ref=texture2D(tE,clamp(uv,.002,.998)).rgb; float F=pow(1.-max(dot(N,V),0.),3.2); vec3 c=mix(uFundo,ref,clamp(.30+F*.95,0.,1.));
        c+=uCor*exp(-r*.34)*.30*uAceso*(.75+.5*a); c+=pow(max(dot(reflect(-V,N),normalize(vec3(.10,.06,-1.))),0.),220.)*uLuz*.9; vec3 h=ceu(vec3(-V.x,.004,-V.z)); c=mix(c,h,smoothstep(70.,300.,dist)); gl_FragColor=vec4(c,1.); }`, { tE: { value: null }, uTex: { value: new T.Matrix4() }, uAceso: { value: 1 } })); agua.frustumCulled = false; agua.renderOrder = 5; cena.add(agua);
    /* o píer de placas que leva até o portal */
    const n = 6, g = new T.CylinderGeometry(1, .92, .16, 6, 1), pier = new T.InstancedMesh(g, sh(`varying vec3 vW,vN,vL; void main(){ vL=position; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); w.y+=sin(uT*1.1+w.z*.9)*.035; vW=w.xyz; vN=normalize(mat3(instanceMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`.replace("varying", "uniform float uT; varying"), CEU + `uniform vec3 uCor; varying vec3 vW,vN,vL; void main(){ vec3 V=normalize(cameraPosition-vW), N=normalize(vN); vec3 rf=reflect(-V,N); vec3 c=ceu(vec3(rf.x,abs(rf.y),rf.z))*.42+vec3(.012,.018,.026); float q=length(vL.xz); float a=abs(atan(vL.z,vL.x)); float bo=cos(mod(a,1.0471976)-.5235988)*q; if(N.y>.5){ c+=uCor*smoothstep(.735,.775,bo)*(1.-smoothstep(.80,.835,bo))*1.25; c+=uCor*smoothstep(.86,0.,q)*.10; } float onda=smoothstep(.86,1.,sin(vW.z*.55+uT*2.2)); c+=uCor*onda*.16; gl_FragColor=vec4(c,1.); }`), n), o = new T.Object3D();
    for (let i = 0; i < n; i++) { o.position.set([0, .5, -.35, .42, -.3, .2][i], .05, 3.3 + i * 2.05); o.rotation.y = [.52, .3, .75, .2, .9, .5][i]; const s = 1.02 - i * .03; o.scale.set(s, 1, s); o.updateMatrix(); pier.setMatrixAt(i, o.matrix); } pier.frustumCulled = false; C.pier = pier; cena.add(pier);
  }

  /* ---------- anéis ---------- */
  const PERFIL = [[.985, -.10], [1.005, -.20], [1.06, -.235], [1.125, -.20], [1.15, -.10], [1.15, .10], [1.125, .20], [1.06, .235], [1.005, .20], [.985, .10], [.985, -.10]];
  let gMetal, gDisco, gLuz, gHalo, gBase, gPlaca;
  function moldes() {
    gMetal = new T.LatheGeometry(PERFIL.map(([x, y]) => new T.Vector2(x * R, y * R * .62)), 128).rotateX(Math.PI / 2); gDisco = new T.CircleGeometry(R * .99, 96); gLuz = new T.TorusGeometry(R * 1.0, .034, 10, 128); gHalo = new T.PlaneGeometry(R * 4.2, R * 4.2);
    gBase = new T.CylinderGeometry(R * .98, R * 1.08, .34, 64, 1).scale(1, 1, .52); const f = new T.Shape(), a = .222, r1 = R * 1.178, r2 = R * 1.232; f.absarc(0, 0, r2, -a, a, false); f.absarc(0, 0, r1, a * .92, -a * .92, true); f.closePath(); gPlaca = new T.ExtrudeGeometry(f, { depth: .17, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2, curveSegments: 18 }).translate(0, 0, -.085);
  }
  const METAL = CEU + `uniform vec3 uTom; uniform float uAt,uLonge,uFesta; varying vec3 vW,vN,vL; varying vec2 vU; uniform vec3 uCentro;
    void main(){ ${SECO} vec3 V=normalize(cameraPosition-vW), N=normalize(vN); if(dot(N,V)<0.) N=-N; vec3 rf=reflect(-V,N); vec3 e=ceu(normalize(vec3(rf.x,abs(rf.y)+.02,rf.z))); float F=pow(1.-max(dot(N,V),0.),4.); vec3 c=e*mix(vec3(.46,.50,.56),vec3(1.),F)+vec3(.02,.028,.04);
      c+=vec3(1.)*pow(max(dot(N,normalize(vec3(-.4,.75,.62)+V)),0.),46.)*.55; vec3 L=uCentro-vW; float ld=length(L); c+=uTom*max(dot(N,L/ld),0.)*(.55+.75*uAt); c+=uTom*pow(1.-max(dot(N,V),0.),2.)*.14; float an=atan(vL.y,vL.x), r=length(vL.xy)/${R.toFixed(1)};
      if(EXTRA>0){ float k=fract(an*12./6.2831853+uT*.03); float lin=smoothstep(.012,0.,abs(k-.5)-.004)*step(1.02,r); c*=1.-lin*.7; float tr=smoothstep(.010,.0,abs(r-1.066)-.005)*step(0.,vL.z*N.z); float cor=smoothstep(.55,1.,sin(an*3.-uT*1.7)*.5+.5); c+=uTom*tr*(.35+1.9*cor*(.35+uAt)); }
      else { float bd=smoothstep(.02,.0,abs(r-1.205)-.004)*step(.05,vL.z*N.z); c+=uTom*bd*(.25+1.1*uAt); }
      vec3 h=ceu(normalize(vec3(vW.x-cameraPosition.x,.02,vW.z-cameraPosition.z))); gl_FragColor=vec4(mix(c,h,uLonge),1.); }`;
  const DISCO = RUIDO + `uniform sampler2D tFoto,tFilme; uniform float uTem,uFilme,uT,uAt,uLonge,uOnda,uAbre; uniform vec3 uTom,uCam,uBaixo; varying vec3 vW,vL;
    vec3 olha(vec2 u){ u=clamp(u,.003,.997); vec3 a=texture2D(tFoto,vec2(u.x,1.-u.y)).rgb; return uFilme>0.?mix(a,texture2D(tFilme,u).rgb,uFilme):a; }
    void main(){ ${SECO} vec2 p=vL.xy/${(R * .99).toFixed(3)}; float r=length(p); vec2 d=p/max(r,.001); vec3 v=normalize(uCam-vL); vec2 par=clamp(v.xy/max(v.z,.35),-.9,.9); float an=atan(p.y,p.x);
      float zoom=mix(.415,.485,uAbre); vec2 u=vec2(.5)+p*zoom-par*.075*(1.-uAbre); float borda=smoothstep(.80,1.,r)*(1.-uAbre); u+=d*borda*(no(vec2(an*5.,uT*1.4))-.5)*.022; u-=d*borda*borda*.035; float q=r-uOnda*1.5; float ond=exp(-q*q*70.)*step(.001,uOnda)*(1.-uOnda); u+=d*ond*.045;
      float cr=(borda*.004+ond*.012+uAbre*(1.-uAbre)*r*.05); vec3 c=vec3(olha(u+d*cr).r,olha(u).g,olha(u-d*cr).b); vec3 vazio=uTom*(.12+.5*no(p*3.+vec2(uT*.4,-uT*.3)))+uTom*.2; c=mix(vazio,c,uTem);
      c*=.93+ond*.6; float ene=pow(r,30.)*(.55+.55*no(vec2(an*7.+uT*.8,uT*1.8))); c+=uTom*ene*(.9+uAt*.9)*(1.-uAbre); c+=uTom*ond*.5; c=mix(c,mix(vec3(dot(c,vec3(.3,.59,.11))),uTom,.35)*.62,(1.-uAt)*.30); c=mix(c,uBaixo,uLonge); gl_FragColor=vec4(c,1.); }`;
  function portal(j, i) {
    const g = new T.Group(), tom = new T.Color(cores[i].tom), u = { uTom: { value: tom }, uAt: { value: 0 }, uLonge: { value: 0 }, uFesta: { value: 0 }, uCentro: { value: new T.Vector3() } };
    const metal = sh(VS, METAL, u, { defines: { EXTRA: 1 } }), chapa = sh(VS.replace("modelMatrix*vec4(position,1.)", "modelMatrix*instanceMatrix*vec4(position,1.)").replace("mat3(modelMatrix)*normal", "mat3(modelMatrix)*mat3(instanceMatrix)*normal"), METAL, u, { defines: { EXTRA: 0 } });
    const disco = sh(VS, DISCO, { ...u, tFoto: { value: null }, tFilme: { value: null }, uTem: { value: 0 }, uFilme: { value: 0 }, uOnda: { value: 0 }, uAbre: { value: 0 }, uCam: { value: new T.Vector3() } }, { side: T.DoubleSide });
    const luz = sh(VS, `uniform vec3 uTom; uniform float uT,uAt,uLonge; uniform vec3 uBaixo; varying vec3 vW,vL; void main(){ ${SECO} float an=atan(vL.y,vL.x); float k=.75+.45*sin(an*2.+uT*2.1)+uAt*.7; gl_FragColor=vec4(mix(mix(uTom,vec3(1.),.42)*k*1.35,uBaixo,uLonge),1.); }`, u);
    const halo = sh(VS, `uniform vec3 uTom; uniform float uT,uAt,uLonge; varying vec3 vW,vL; void main(){ ${SECO} float r=length(vL.xy)/${R.toFixed(1)}; float d=r-1.08, a=exp(-(d<0.&&uDireto>0.?-d*8.:abs(d)*3.1))*smoothstep(2.05,1.3,r)*(1.+uDireto*(1.3*smoothstep(1.10,1.27,r)-1.))+uDireto*(exp(-abs(r-1.0)*17.)*.60+exp(-abs(r-1.205)*17.)*.26); gl_FragColor=vec4(uTom*a*(.10+.30*uAt)*(1.-uLonge),1.); }`, u, { transparent: true, blending: T.AdditiveBlending, depthWrite: false });
    const base = sh(VS, CEU + `uniform vec3 uTom; uniform float uAt,uLonge; varying vec3 vW,vN,vL; void main(){ ${SECO} vec3 V=normalize(cameraPosition-vW),N=normalize(vN),rf=reflect(-V,N); vec3 c=ceu(vec3(rf.x,abs(rf.y),rf.z))*.5+vec3(.015,.02,.03); if(N.y<.5) c+=uTom*smoothstep(.05,0.,abs(vL.y-.06)-.018)*(.7+uAt); else c+=uTom*exp(-abs(vL.z)*2.4)*(.25+.4*uAt); vec3 h=ceu(normalize(vec3(vW.x-cameraPosition.x,.02,vW.z-cameraPosition.z))); gl_FragColor=vec4(mix(c,h,uLonge),1.); }`, u);
    const corpo = new T.Group(); corpo.position.y = R * .86; const mD = new T.Mesh(gDisco, disco), mH = new T.Mesh(gHalo, halo); mH.position.z = -.25; mH.renderOrder = 2; const n = 12, pl = new T.InstancedMesh(gPlaca, chapa, n), o = new T.Object3D(), giro = new T.Group();
    for (let k = 0; k < n; k++) { if (k % 4 === 3) o.scale.setScalar(.0001); else o.scale.set(k % 4 === 1 ? 1.035 : 1, k % 4 === 1 ? 1.035 : 1, k % 4 === 1 ? 1.5 : 1); o.rotation.z = k / n * Math.PI * 2; o.updateMatrix(); pl.setMatrixAt(k, o.matrix); } giro.add(pl);
    const b = new T.Mesh(gBase, base); b.position.y = .06; corpo.add(mD, new T.Mesh(gMetal, metal), new T.Mesh(gLuz, luz), giro, mH); g.add(corpo, b); cena.add(g);
    return { j, i, g, corpo, halo: mH, giro, disco, u, mD, tom, filme: null, foto: false, at: 0 };
  }

  /* ---------- imagens e filmes: carrega só o que está perto ---------- */
  async function foto(p) {
    if (p.foto) return; p.foto = true; const t = new T.Texture(), u = `img/p-${p.j.id}.webp`; try { t.image = await createImageBitmap(await (await fetch(u)).blob()); } catch (e) { const m = new Image(); m.src = u; try { await m.decode(); } catch (x) { p.foto = false; return; } t.image = m; }   // já decodificada: não trava o quadro
    t.flipY = false; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; r.initTexture(t); p.disco.uniforms.tFoto.value = t; p.temAlvo = 1;
  }
  async function filme(p) {
    if (p.filme || guardada || CALMO.matches) return; p.filme = {}; try {
      const v = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("muted", ""); v.preload = "auto"; p.url = p.url || await fetch(`video/${p.j.id}.mp4`).then(q => q.blob()).then(b => URL.createObjectURL(b.type ? b : new Blob([b], { type: "video/mp4" }))).catch(() => `video/${p.j.id}.mp4`); if (guardada || Math.abs(p.i - perto()) > LADO()) { p.filme = null; return; } v.src = p.url; p.filme = { v };
      v.addEventListener("playing", () => { if (p.disco.uniforms.tFilme.value || !p.filme || p.filme.v !== v) return; const t = new T.VideoTexture(v); t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; p.disco.uniforms.tFilme.value = t; p.filmeAlvo = 1; }); toca();
    } catch (e) { /* fica a foto */ }
  }
  /* devolve a memória do filme; a foto fica no lugar, e o arquivo já baixado serve para a volta */
  function apaga(p) { const v = p.filme && p.filme.v; if (!v) return; const D = p.disco.uniforms, t = D.tFilme.value; p.filme = null; p.filmeAlvo = 0; D.uFilme.value = 0; D.tFilme.value = null; t && t.dispose(); v.pause(); v.removeAttribute("src"); v.load(); }
  const estreita = () => W / H < .8, LADO = () => Ritmo.toque || !fino ? 0 : 1;   // filmes rodando ao mesmo tempo: só o do portal da frente, ou também os vizinhos
  function toca() { const c = Math.round(perto()); for (const p of portais) { const v = p.filme && p.filme.v; if (!v) continue; if (Math.abs(p.i - c) > LADO() + 1) { apaga(p); continue; } const deve = !C.parada && !document.hidden && Math.abs(p.i - c) <= (estreita() ? 0 : LADO()); if (deve && v.paused) v.play().catch(() => {}); else if (!deve && !v.paused) v.pause(); } }
  const perto = () => { let m = 0, d = 1e9; lugar.forEach((x, i) => { const q = Math.abs(x - C.pos); if (q < d) { d = q; m = i; } }); return m; };

  /* ---------- faíscas que saem do portal ---------- */
  function faiscas() {
    const n = 240, a = new Float32Array(n * 3), s = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) s[i] = Math.random(); const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(a, 3)); g.setAttribute("s", new T.BufferAttribute(s, 4));
    motas = new T.Points(g, sh(`attribute vec4 s; uniform float uT,uPx,uAceso; varying float vA,vB; void main(){ float k=fract(s.x+uT*(.045+s.y*.07)); float a=s.z*6.2831+k*(1.2+s.w*1.6); float r=${R.toFixed(1)}*(.86+.38*k*s.y+.16*s.w); vec3 p=vec3(cos(a)*r,sin(a)*r+${(R * .86).toFixed(2)}+k*k*1.4,.25+k*k*(3.+7.*s.w)); p.x+=sin(uT*.6+s.y*20.)*.12; vA=smoothstep(0.,.12,k)*(1.-smoothstep(.55,1.,k))*uAceso*step(.05,p.y); vB=s.w; vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; gl_PointSize=uPx*(.028+.055*s.y*s.y)/-v.z; }`, `uniform vec3 uCor; varying float vA,vB; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.0,d); gl_FragColor=vec4(mix(uCor,vec3(1.),vB*.6)*a*a*vA*1.7,1.); }`, { uPx: { value: 800 }, uAceso: agua.material.uniforms.uAceso }, { transparent: true, blending: T.AdditiveBlending, depthWrite: false })); motas.frustumCulled = false; cena.add(motas);
  }

  /* ---------- acabamento: brilho e lente ---------- */
  function passos() {
    cenaQ = new T.Scene(); camQ = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad = new T.Mesh(new T.PlaneGeometry(2, 2), null); quad.frustumCulled = false; cenaQ.add(quad); const p = (fs, u) => new T.ShaderMaterial({ vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`, fragmentShader: `varying vec2 v; uniform sampler2D t; uniform vec2 px; ` + fs, uniforms: { t: { value: null }, px: { value: new T.Vector2() }, ...u }, depthTest: false, depthWrite: false });
    borda = new T.Mesh(quad.geometry, new T.ShaderMaterial({ vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`, fragmentShader: `varying vec2 v; uniform float forca; void main(){ vec2 q=v-.5; gl_FragColor=vec4(0.,0.,0.,dot(q,q)*forca); }`, uniforms: { forca: { value: .38 } }, depthTest: false, depthWrite: false, transparent: true })); borda.frustumCulled = false; borda.renderOrder = 99; cena.add(borda);
    mDesce = p(`uniform float corte; void main(){ vec3 c=(texture2D(t,v+px*vec2(-1.,-1.)).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v+px*vec2(-1.,1.)).rgb+texture2D(t,v+px).rgb)*.25; c=min(c,vec3(3.)); float m=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(corte>0.?c*smoothstep(corte,corte+.55,m):c,1.); }`, { corte: { value: 0 } });
    mSobe = p(`uniform sampler2D b; void main(){ vec3 c=(texture2D(t,v+px*vec2(-1.,0.)).rgb+texture2D(t,v+px*vec2(1.,0.)).rgb+texture2D(t,v+px*vec2(0.,1.)).rgb+texture2D(t,v+px*vec2(0.,-1.)).rgb)*.25; gl_FragColor=vec4(texture2D(b,v).rgb+c*.85,1.); }`, { b: { value: null } });
    mFim = p(`uniform sampler2D b; uniform float uVoo,uT; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } void main(){ vec2 q=v-.5; float k=uVoo*(1.-uVoo)*4.; vec3 c=vec3(0.); if(k>.02){ for(int i=0;i<12;i++){ float f=(float(i)+h(v*713.+uT))/12.; vec2 u=.5+q*(1.-f*.16*k); c+=texture2D(t,u).rgb; } c/=12.; } else c=texture2D(t,v).rgb; c+=texture2D(b,v).rgb*(.34+.5*k); c*=1.-dot(q,q)*.38*(1.-uVoo); c=c/(1.+max(vec3(0.),c-.86)*.75); c+=(h(v*917.+uT)-.5)/140.; gl_FragColor=vec4(c,1.); }`, { b: { value: null }, uVoo: { value: 0 }, uT: U.uT });
  }
  const roda = (m, para) => { quad.material = m; r.setRenderTarget(para); r.render(cenaQ, camQ); };
  function esvazia() { [rt, rtE, ...mips.flatMap(m => [m.d, m.s])].forEach(x => x && x.dispose()); rt = rtE = null; mips = []; }
  function mede() {
    if (!tela.parentElement || guardada) return; W = tela.parentElement.clientWidth || innerWidth; H = tela.parentElement.clientHeight || innerHeight; if (W < 4 || H < 4) return; dpr = Ritmo.dpr(W, H, fino ? { pontos: 3.6e6 } : {}) * G.escala; const nova = [W, H, dpr.toFixed(3), fino].join(); if (nova === chave) return; chave = nova; r.setPixelRatio(dpr); r.setSize(W, H, false); const w = W * dpr | 0, h = H * dpr | 0;
    esvazia(); const q = fino ? .5 : .4; U.uDireto.value = fino ? 0 : 1; borda.visible = !fino; rtE = new T.WebGLRenderTarget(Math.max(2, w * q | 0), Math.max(2, h * q | 0), { type: T.HalfFloatType }); agua.material.uniforms.tE.value = rtE.texture;
    if (fino) { rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4 }); for (let i = 0, x = w / 2, y = h / 2; i < 5 && y > 8; i++, x /= 2, y /= 2) mips.push({ d: new T.WebGLRenderTarget(x | 0, y | 0, { type: T.HalfFloatType, depthBuffer: false }), s: new T.WebGLRenderTarget(x | 0, y | 0, { type: T.HalfFloatType, depthBuffer: false }) }); }
    portais.forEach(p => { p.halo.position.z = fino ? -.25 : .42; }); motas.material.uniforms.uPx.value = h * 1.45; quadra();
  }

  /* ---------- câmera ---------- */
  const E = { d: 16, tx: .5, ty: .42 };
  function quadra() { const a = W / H, f = Math.tan(19 * Math.PI / 180) * 2, diam = R * 2.62; if (a < .8) { E.tx = .5; E.ty = H < 700 ? .33 : .355; E.d = Math.max(diam / (.90 * f * a), diam / (.46 * f)); } else if (a < 1.25) { E.tx = .5; E.ty = .37; E.d = Math.max(diam / (.72 * f * a), diam / (.56 * f)); } else { E.tx = .615; E.ty = .435; E.d = diam / (.70 * f); } E.passo = a < .8 ? R * 2.75 : R * 2.95; }
  function poeCam(t) {
    const k = suave(C.voo), s = CALMO.matches ? 0 : 1; mouse[2] += (mouse[0] - mouse[2]) * .06; mouse[3] += (mouse[1] - mouse[3]) * .06; const y0 = R * .86, bal = Math.sin(t * .35) * .12 * s;
    cam.fov = 38 + 34 * Math.sin(k * Math.PI * .5) ** 2; cam.aspect = W / H; cam.position.set((mouse[2] * 1.5 + bal) * (1 - k), mix(y0 + .75 - mouse[3] * .55 + Math.sin(t * .5) * .05 * s, y0, k), mix(E.d, .42, k)); cam.up.set(0, 1, 0); cam.lookAt(0, mix(y0 - .1, y0, k), -8 * k); cam.near = .1; cam.far = 700;
    const q = 1 - k; cam.setViewOffset(W, H, -(E.tx - .5) * W * q, -(E.ty - .5) * H * q, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  function espelho() {
    esp.position.set(cam.position.x, -cam.position.y, cam.position.z); const e = cam.matrixWorld.elements, q = new T.Vector3(cam.position.x - e[8], -(cam.position.y - e[9]), cam.position.z - e[10]); esp.up.set(e[4], -e[5], e[6]); esp.lookAt(q); esp.updateMatrixWorld(); esp.projectionMatrix.copy(cam.projectionMatrix); esp.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    agua.material.uniforms.uTex.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(esp.projectionMatrix).multiply(esp.matrixWorldInverse); agua.visible = C.pier.visible = borda.visible = false; r.setRenderTarget(rtE); r.render(cena, esp); agua.visible = C.pier.visible = true; borda.visible = !fino;
  }

  /* ---------- quadro a quadro ---------- */
  const _a = {}, cor = n => _a[n] || (_a[n] = new Map()); function tinta(u, l, f, k) { const c = cor("c"); const pega = h => { if (!c.has(h)) c.set(h, new T.Color(h)); return c.get(h); }; u.value.copy(pega(l)).lerp(pega(f), k); }
  function passo(dt, t) {
    U.uT.value = t; if (tween) { tween.t += dt / tween.dur; const k = lim(tween.t, 0, 1); C.voo = mix(tween.de, tween.para, k); if (!tween.avisou && k >= tween.em) { tween.avisou = true; tween.meio && tween.meio(); } if (k >= 1) { const f = tween.fim; tween = null; f && f(); } }
    if (!arr) { const d = C.alvo - C.pos; C.pos = CALMO.matches || Math.abs(d) < .0004 ? C.alvo : C.pos + d * (1 - Math.exp(-dt * 5.2)); }
    /* o céu e a água misturam as cores das matérias vizinhas */
    let i = 0; while (i < lugar.length - 2 && lugar[i + 1] < C.pos) i++; const k = lim((C.pos - lugar[i]) / (lugar[i + 1] - lugar[i]), 0, 1), a = cores[i], b = cores[i + 1], ks = k * k * (3 - 2 * k);
    tinta(U.uAlto, a.alto, b.alto, ks); tinta(U.uMeio, a.meio, b.meio, ks); tinta(U.uBaixo, a.baixo, b.baixo, ks); tinta(U.uLuz, a.luz, b.luz, ks); tinta(U.uFundo, a.fundo, b.fundo, ks); tinta(U.uCor, a.tom, b.tom, ks);
    let longe = 1e9; for (const p of portais) {
      const d = lugar[p.i] - C.pos, q = Math.abs(d); longe = Math.min(longe, q); p.g.visible = q < 4.2; if (!p.g.visible) continue; const s = Math.sign(d), m = Math.min(q, 1), at = 1 - lim(q * 1.7, 0, 1); p.g.position.set(s * (m * E.passo + Math.max(0, q - 1) * E.passo * .86), 0, -(q ** 1.25) * 3.1); p.g.rotation.y = -s * m * .56; p.corpo.position.y = R * .86 + (CALMO.matches ? 0 : Math.sin(t * .8 + p.i * 1.7) * .045);
      p.at += (at - p.at) * (1 - Math.exp(-dt * 7)); p.u.uAt.value = p.at; p.u.uLonge.value = lim((q - .9) * .24, 0, .62) * (1 - C.voo); p.giro.rotation.z += CALMO.matches ? 0 : dt * (.05 + p.at * .12 + C.voo * 3); p.g.updateMatrixWorld(); p.mD.getWorldPosition(p.u.uCentro.value); p.disco.uniforms.uCam.value.copy(p.mD.worldToLocal(cam.position.clone()));
      const D = p.disco.uniforms; D.uAbre.value = q < .5 ? lim(C.voo * 1.6 - .35, 0, 1) : 0; if (p.temAlvo) D.uTem.value += (1 - D.uTem.value) * Math.min(1, dt * 3); if (p.filmeAlvo && D.uFilme.value < 1) D.uFilme.value = Math.min(1, D.uFilme.value + dt * 1.6); if (D.uOnda.value > 0) { D.uOnda.value += dt * .9; if (D.uOnda.value >= 1) D.uOnda.value = 0; }
      if (q < 2.3) foto(p); if (q < (estreita() || !LADO() ? .3 : 1.2) && t > 1) filme(p);
    }
    agua.material.uniforms.uAceso.value = 1 - lim(longe * 2.2, 0, 1); C.trafego.visible = !CALMO.matches; const at = perto(); if (at !== C.atual) { C.atual = at; const D = portais[at].disco.uniforms; if (!CALMO.matches) D.uOnda.value = .01; toca(); C.aoMudar && C.aoMudar(at); }
    poeCam(t);
  }
  function desenha(tudo) {
    if (fino || tudo || C.voo || vez++ % 2 === 0) espelho(); borda.material.uniforms.forca.value = .38 * (1 - suave(C.voo)); if (!rt) { r.setRenderTarget(null); r.render(cena, cam); return; } r.setRenderTarget(rt); r.render(cena, cam); let e = rt.texture, w = rt.width, h = rt.height;
    mips.forEach((m, i) => { mDesce.uniforms.t.value = e; mDesce.uniforms.px.value.set(.5 / w, .5 / h); mDesce.uniforms.corte.value = i ? 0 : .92; roda(mDesce, m.d); e = m.d.texture; w = m.d.width; h = m.d.height; });
    for (let i = mips.length - 2; i >= 0; i--) { mSobe.uniforms.t.value = e; mSobe.uniforms.px.value.set(1 / w, 1 / h); mSobe.uniforms.b.value = mips[i].d.texture; roda(mSobe, mips[i].s); e = mips[i].s.texture; w = mips[i].s.width; h = mips[i].s.height; }
    mFim.uniforms.t.value = rt.texture; mFim.uniforms.b.value = e; mFim.uniforms.uVoo.value = suave(C.voo); roda(mFim, null);
  }
  function quadro(agora) { id = 0; if (C.parada) return; id = requestAnimationFrame(quadro); if (document.hidden) { ult = agora; G.descansa(); return; } G.fixo = !!C.fixo; if (!G.passo(agora)) return; const cru = Math.max(0, (agora - ult) / 1000); ult = agora; const dt = Math.min(.05, cru); C.t = (C.t || 0) + (CALMO.matches ? 0 : dt); passo(dt, C.t); if (!guardada) desenha(); }

  /* ---------- gestos ---------- */
  let arr = null, roda_ = 0, solta = 0;
  const raio = e => { const b = tela.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = 1 - (e.clientY - b.top) / b.height * 2, v = new T.Vector3(); let m = -1, d = 1e9; for (const p of portais) { if (!p.g.visible) continue; p.mD.getWorldPosition(v); const z = v.distanceTo(cam.position); v.project(cam); const tam = R / (z * Math.tan(cam.fov * Math.PI / 360)), q = Math.hypot((v.x - x) * W / H, v.y - y); if (q < tam * 1.15 && z < d) { d = z; m = p.i; } } return m; };
  function gestos(el) {
    el.addEventListener("pointerdown", e => { if (C.voo || e.button) return; arr = { x: e.clientX, p: C.pos, andou: 0, v: 0, ux: e.clientX, ut: performance.now() }; try { el.setPointerCapture(e.pointerId); } catch (x) { /* sem captura */ } });
    el.addEventListener("pointermove", e => { if (e.pointerType === "mouse") { mouse[0] = e.clientX / W * 2 - 1; mouse[1] = e.clientY / H * 2 - 1; } if (!arr) { if (e.pointerType === "mouse") el.style.cursor = raio(e) >= 0 ? "pointer" : "grab"; return; } const dx = e.clientX - arr.x, ag = performance.now(); arr.andou = Math.max(arr.andou, Math.abs(dx)); arr.v = (e.clientX - arr.ux) / Math.max(8, ag - arr.ut); arr.ux = e.clientX; arr.ut = ag; C.pos = lim(arr.p - dx / (W * (estreita() ? .78 : .42)), lugar[0] - .35, lugar[lugar.length - 1] + .35); });
    const fim = e => { if (!arr) return; const a = arr; arr = null; if (a.andou < 8) { C.alvo = lugar[C.atual]; const i = e.type === "pointerup" ? raio(e) : -1; if (i >= 0) C.aoTocar && C.aoTocar(i, i === C.atual); return; } let i = perto(); const parado = lugar.reduce((m, x, k) => Math.abs(x - a.p) < Math.abs(lugar[m] - a.p) ? k : m, 0); if (i === parado && Math.abs(a.v) > .25) i -= Math.sign(a.v); C.vai(i); };
    el.addEventListener("pointerup", fim); el.addEventListener("pointercancel", fim);
    el.addEventListener("wheel", e => { e.preventDefault(); if (C.voo) return; const ag = performance.now(); if (ag < solta) return; roda_ += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(roda_) > 40) { C.vai(indice(C.alvo) + Math.sign(roda_)); roda_ = 0; solta = ag + 420; } }, { passive: false });
  }
  const indice = x => lugar.reduce((m, v, k) => Math.abs(v - x) < Math.abs(lugar[m] - x) ? k : m, 0);

  /* ---------- comandos ---------- */
  C.vai = (i, ja) => { C.alvo = lugar[lim(i, 0, lugar.length - 1)]; if (ja) C.pos = C.alvo; }; C.indice = () => indice(C.alvo);
  C.entra = (i, meio, fim) => { C.vai(i, Math.abs(lugar[i] - C.pos) > 1.2); if (CALMO.matches) { meio && meio(); fim && fim(); return; } const v = portais[i].filme && portais[i].filme.v; v && v.play().catch(() => {}); tween = { de: C.voo, para: 1, t: 0, dur: 1.25, em: .80, meio, fim }; };
  C.sai = i => { C.vai(i, true); C.voo = 1; C.pausa(false); tween = CALMO.matches ? null : { de: 1, para: 0, t: 0, dur: 1.15, em: 2 }; if (CALMO.matches) C.voo = 0; };
  C.pausa = v => { C.parada = v; if (!v && guardada) { guardada = false; chave = ""; mede(); passo(0, C.t || 0); desenha(true); } toca(); G.descansa && G.descansa(); if (!v && !id) { ult = performance.now(); id = requestAnimationFrame(quadro); } };
  /* com um jogo aberto, o portal devolve a placa de vídeo e a memória para ele */
  C.guarda = () => { C.pausa(true); if (guardada) return; guardada = true; portais.forEach(apaga); esvazia(); r.setPixelRatio(1); r.setSize(2, 2, false); };
  C.inicia = async (el, jogos, paleta, comeco = 0) => {
    T = window.T3; tela = el; cores = jogos.map(j => paleta[j.materia]); let x = 0; jogos.forEach((j, i) => { if (i) x += j.materia === jogos[i - 1].materia ? 1 : 1.3; lugar.push(x); }); r = new T.WebGLRenderer({ canvas: el, antialias: true, powerPreference: "high-performance" });   // sem WebGL lança erro e fica a versão em imagem
    r.outputColorSpace = "srgb-linear"; r.autoClear = true; Ritmo.mede(r.getContext()); r.resetState(); fino = !Ritmo.toque && Ritmo.nota >= 1; T.Color.prototype.convertSRGBToLinear && (T.cm = 1); cena = new T.Scene(); cam = new T.PerspectiveCamera(38, 1, .1, 700); esp = new T.PerspectiveCamera(); const v = () => ({ value: new T.Color() }); U = { uT: { value: 0 }, uRu: { value: ruido() }, uDireto: { value: 0 }, uAlto: v(), uMeio: v(), uBaixo: v(), uLuz: v(), uFundo: v(), uCor: v() };
    moldes(); ambiente(); mar(); portais = jogos.map(portal); faiscas(); passos(); C.vai(comeco, true); gestos(el); mede();
    G = Ritmo.cria({ gl: r.getContext(), quadro: () => desenha(true), escala: mede, alivia: () => { if (!fino) return false; fino = false; mede(); return true; }, parado: () => !tween && !arr && Math.abs(C.alvo - C.pos) < .002 });
    el.addEventListener("webglcontextlost", e => { e.preventDefault(); C.parada = true; C.aoCair && C.aoCair(); }); await Promise.race([r.compileAsync(cena, cam), new Promise(f => setTimeout(f, 5000))]); passo(0, 0); G.fixo = !!C.fixo; if (!document.hidden) G.calibra();
    new ResizeObserver(() => { const c = chave; mede(); if (c !== chave && !C.parada) desenha(true); }).observe(el.parentElement); document.addEventListener("visibilitychange", toca);
    ult = performance.now(); if (!C.parada) id = requestAnimationFrame(quadro); (async () => { for (const p of portais) { await new Promise(f => setTimeout(f, 350)); foto(p); } })();   // as outras fotos chegam aos poucos, antes de alguém virar para elas
  };
  C.info = () => ({ fino, dpr: +dpr.toFixed(3), escala: G.escala, trinta: G.trinta, custo: G.custo, nota: Ritmo.nota, filmes: portais.filter(p => p.filme && p.filme.v).length, guardada });
  return C;
})();
