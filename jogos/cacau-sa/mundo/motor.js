/* Motor gráfico: renderizador, luz do dia, céu, brilho (bloom), qualidade automática e laço de animação. */
window.Motor = (() => {
  const { WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, Vector2, Vector3, Color, Mesh, PlaneGeometry, SphereGeometry, ShaderMaterial, DirectionalLight, HemisphereLight, FogExp2, WebGLRenderTarget, PMREMGenerator, DataTexture, HalfFloatType, RGBAFormat, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, PCFSoftShadowMap, DepthTexture, UnsignedIntType, NearestFilter, NoToneMapping, NeutralToneMapping, BackSide } = T3;
  const M = { pronto: false, t: 0, dt: 0, passos: [], depois: [], nivel: 2, calmo: matchMedia("(prefers-reduced-motion: reduce)").matches };

  /* Duas horas do dia. O app acompanha o tema: claro é manhã de sol, escuro é a noite em que as cidades do mapa acendem. */
  const HORAS = {
    dia: { alto: "#1a6fd0", meio: "#6fb9ee", baixo: "#dcecf3", sol: "#fff1d0", luz: 3.5, ceu: "#c9e4ff", chao: "#8a9f86", amb: .62, dir: [-.5, .62, .46], fundo: "#063a68", raso: "#2fd3cf", nevoa: "#c4def0", lamp: .35, noite: 0, nuvem: .6, exp: 1.03, cor: 1.16, amp: .55 },
    noite: { alto: "#060d2c", meio: "#16306f", baixo: "#5b6fb0", sol: "#b9cdfa", luz: 1.5, ceu: "#6f8fe0", chao: "#26365f", amb: .62, dir: [-.62, .5, .42], fundo: "#051a3c", raso: "#1b86a4", nevoa: "#1a2c5a", lamp: 2.4, noite: 1, nuvem: .5, exp: 1.1, cor: 1.16, amp: .5 }
  };

  /* ruído em ladrilho: 4 canais, usado pelo mar e pelas nuvens */
  function ruido(n = 256) {
    const d = new Uint8Array(n * n * 4);
    for (let c = 0; c < 4; c++) {
      const soma = new Float32Array(n * n); let amp = 1, tot = 0;
      for (let o = 0; o < 5; o++) {
        const g = 4 << o, r = Float32Array.from({ length: g * g }, () => Math.random());
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const u = x / n * g, v = y / n * g, i = u | 0, j = v | 0; let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
          const p = (k, l) => r[(l % g) * g + k % g];
          soma[y * n + x] += amp * ((p(i, j) * (1 - a) + p(i + 1, j) * a) * (1 - b) + (p(i, j + 1) * (1 - a) + p(i + 1, j + 1) * a) * b);
        }
        tot += amp; amp *= .52;
      }
      for (let i = 0; i < n * n; i++) d[i * 4 + c] = soma[i] / tot * 255;
    }
    const t = new DataTexture(d, n, n, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }

  const CEU_GLSL = `
    uniform vec3 uAlto,uMeio,uBaixo,uSol; uniform vec3 uDirSol;
    vec3 ceu(vec3 d){
      float h=clamp(d.y,0.,1.); float s=max(dot(d,uDirSol),0.);
      vec3 c=mix(uBaixo,uMeio,smoothstep(0.,.17,h)); c=mix(c,uAlto,smoothstep(.1,.72,h));
      c+=uSol*(pow(s,6.)*.16+pow(s,48.)*.34); return c;
    }`;

  function montaCeu() {
    const u = M.u = { uAlto: { value: new Color() }, uMeio: { value: new Color() }, uBaixo: { value: new Color() }, uSol: { value: new Color() }, uDirSol: { value: new Vector3() }, uT: { value: 0 }, uRuido: { value: M.ruido }, uNuvem: { value: .6 }, uNevoa: { value: new Color() }, uFundo: { value: new Color() }, uRaso: { value: new Color() }, uLamp: { value: 1 }, uNoite: { value: 0 }, uPerto: { value: 0 } };
    const m = new ShaderMaterial({ side: BackSide, depthWrite: false, fog: false, uniforms: u,
      vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
      fragmentShader: CEU_GLSL + `
        varying vec3 vD; uniform float uT,uNuvem,uNoite; uniform sampler2D uRuido;
        void main(){
          vec3 d=normalize(vD); vec3 c=ceu(d);
          float s=max(dot(d,uDirSol),0.); c+=uSol*smoothstep(.9992,.9997,s)*9.;
          if(d.y>.015){
            vec2 p=d.xz/(d.y+.22);
            float a=texture2D(uRuido,p*.105+vec2(uT*.0011,0.)).r, b=texture2D(uRuido,p*.31-vec2(uT*.0017,uT*.0006)).g;
            float n=a*.72+b*.34; float m=smoothstep(1.-uNuvem,1.18-uNuvem*.78,n)*smoothstep(.015,.2,d.y);
            float luz=texture2D(uRuido,p*.105+vec2(uT*.0011,0.)+uDirSol.xz*.035).r;
            vec3 nv=mix(uMeio*.86+.12,vec3(1.06,1.03,.98)+uSol*.12,smoothstep(-.12,.16,a-luz+.05));
            c=mix(c,nv,m*.9);
          }
          if(uNoite>.5 && d.y>.2){ vec3 g=floor(d*150.); float e=fract(sin(dot(g,vec3(12.99,78.23,37.72)))*43758.5); vec3 f=fract(d*150.)-.5; c+=vec3(.9,.95,1.1)*step(.988,e)*smoothstep(.34,.0,length(f))*smoothstep(.2,.55,d.y)*(.6+.5*sin(uT*2.+e*900.)); }
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    M.ceu = new Mesh(new SphereGeometry(50, 40, 24), m); M.ceu.frustumCulled = false; M.ceu.renderOrder = -10; M.cena.add(M.ceu);
  }

  function ambiente() {                              // reflexos coerentes com o céu
    const s = new Scene(), g = new Mesh(new SphereGeometry(40, 32, 20), new ShaderMaterial({ side: BackSide, uniforms: M.u, vertexShader: `varying vec3 vD; void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: CEU_GLSL + `varying vec3 vD; uniform vec3 uRaso; void main(){vec3 d=normalize(vD); vec3 c=ceu(d); c=mix(c,uRaso*.42+vec3(.09),smoothstep(.02,-.14,d.y)); c+=uSol*smoothstep(.985,.999,dot(d,uDirSol))*14.; gl_FragColor=vec4(c,1.);}` }));
    s.add(g); const pm = new PMREMGenerator(M.r), a = M.env; M.env = pm.fromScene(s, .015); M.cena.environment = M.env.texture; pm.dispose(); if (a) a.dispose(); g.geometry.dispose(); g.material.dispose();
  }

  M.hora = nome => {
    const h = HORAS[nome] || HORAS.dia, u = M.u; M.horaAtual = nome;
    u.uAlto.value.set(h.alto); u.uMeio.value.set(h.meio); u.uBaixo.value.set(h.baixo); u.uSol.value.set(h.sol); u.uDirSol.value.set(...h.dir).normalize(); u.uNuvem.value = h.nuvem; u.uNevoa.value.set(h.nevoa); u.uFundo.value.set(h.fundo); u.uRaso.value.set(h.raso); u.uLamp.value = h.lamp; u.uNoite.value = h.noite;
    M.sol.color.set(h.sol); M.sol.intensity = h.luz; M.hemi.color.set(h.ceu); M.hemi.groundColor.set(h.chao); M.hemi.intensity = h.amb; M.cena.fog.color.set(h.nevoa); M.cena.environmentIntensity = h.amp; M.cor = h.cor; M.exp = h.exp;
    ambiente(); M.sombraSuja = 3;
  };

  /* sombra acompanha o foco: perto fica nítida, longe cobre os países em volta */
  M.focaSombra = (alvo, raio) => {
    const l = M.sol, c = l.shadow.camera, d = M.u.uDirSol.value; raio = Math.min(380, Math.max(13, raio));
    const passo = raio / 24, x = Math.round(alvo.x / passo) * passo, z = Math.round(alvo.z / passo) * passo, y = Math.round(alvo.y / passo) * passo;
    if (M._s && M._s[0] === x && M._s[1] === y && M._s[2] === z && Math.abs(M._s[3] - raio) < raio * .1) return;
    M._s = [x, y, z, raio]; l.target.position.set(x, y, z); const q = 110 + raio * 1.4; l.position.set(x + d.x * q, y + d.y * q, z + d.z * q); c.left = c.bottom = -raio; c.right = c.top = raio; c.near = 6; c.far = 200 + raio * 3; c.updateProjectionMatrix(); l.target.updateMatrixWorld(); l.shadow.normalBias = raio * .0022; M.sombraSuja = 2;
  };

  /* ---- pós-processamento: brilho em meia resolução, tom e cor ---- */
  const quad = new Mesh(new PlaneGeometry(2, 2)), camQ = new OrthographicCamera(-1, 1, 1, -1, 0, 1), cenaQ = new Scene(); quad.frustumCulled = false; cenaQ.add(quad);
  const VQ = `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`;
  const passo = (frag, uniforms) => new ShaderMaterial({ vertexShader: VQ, fragmentShader: "varying vec2 v; uniform sampler2D t; uniform vec2 px;" + frag, uniforms: { t: { value: null }, px: { value: new Vector2() }, ...uniforms }, depthTest: false, depthWrite: false });
  let mDesce, mSobe, mFim, mAO, mBor, mCop, mFoco, rt, ao1, ao2, me1, me2, mips = [];
  function criaPos() {
    mDesce = passo(`uniform float corte; vec3 p(vec2 o){ vec3 c=min(texture2D(t,v+o*px).rgb,vec3(24.)); if(corte>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(corte,corte+.9,l);} return c; }
      void main(){ vec3 c=p(vec2(0.))*.25; c+=(p(vec2(-1.,-1.))+p(vec2(1.,-1.))+p(vec2(-1.,1.))+p(vec2(1.,1.)))*.125; c+=(p(vec2(-2.,0.))+p(vec2(2.,0.))+p(vec2(0.,-2.))+p(vec2(0.,2.)))*.0625; gl_FragColor=vec4(c,1.); }`, { corte: { value: 0 } });
    mSobe = passo(`uniform sampler2D b; uniform float f; void main(){ vec3 c=texture2D(t,v).rgb*.25; c+=(texture2D(t,v+px*vec2(1.,0.)).rgb+texture2D(t,v+px*vec2(-1.,0.)).rgb+texture2D(t,v+px*vec2(0.,1.)).rgb+texture2D(t,v+px*vec2(0.,-1.)).rgb)*.125; c+=(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v+px*vec2(-1.,1.)).rgb)*.0625; gl_FragColor=vec4(texture2D(b,v).rgb+c*f,1.); }`, { b: { value: null }, f: { value: .85 } });
    /* oclusão: escurece encontros, cantos e a parte de baixo das coisas, lendo só a profundidade */
    const PROF = `uniform sampler2D p; uniform mat4 pi; uniform vec2 nf; float zv(float d){ float n=nf.x,f=nf.y; return n*f/((f-n)*d-f); } vec3 pos(vec2 u){ float d=texture2D(p,u).r; vec4 q=pi*vec4(vec3(u,d)*2.-1.,1.); return q.xyz/q.w; }`;
    mAO = passo(PROF + `uniform float raio,esc; uniform vec2 pxP;
      float ign(vec2 c){ return fract(52.9829189*fract(dot(c,vec2(.06711056,.00583715)))); }
      void main(){ float d0=texture2D(p,v).r; if(d0>=.99999){ gl_FragColor=vec4(1.,1.,0.,1.); return; } vec3 P=pos(v);
        vec3 dx1=pos(v+vec2(pxP.x,0.))-P, dx2=P-pos(v-vec2(pxP.x,0.)), dy1=pos(v+vec2(0.,pxP.y))-P, dy2=P-pos(v-vec2(0.,pxP.y)); vec3 N=cross(abs(dx1.z)<abs(dx2.z)?dx1:dx2,abs(dy1.z)<abs(dy2.z)?dy1:dy2); float nl=length(N); if(!(nl>1e-9)){ gl_FragColor=vec4(1.,-P.z/1000.,0.,1.); return; } N/=nl;
        float r=raio*(1.+.02*-P.z), ps=min(r*esc/-P.z,.12), a0=ign(gl_FragCoord.xy)*6.28318, occ=0., viés=.012*r+.0006*-P.z;
        for(int i=0;i<NA;i++){ float k=(float(i)+.5+.6*ign(gl_FragCoord.yx+7.))/float(NA), a=a0+float(i)*2.399963; vec2 u=v+vec2(cos(a),sin(a)*(px.y/px.x))*ps*k; vec3 D=pos(u)-P; float l2=dot(D,D), c=max(0.,dot(D,N)-viés)/sqrt(l2+1e-5); occ+=c*(1.-smoothstep(r*r*.35,r*r*1.4,l2)); }
        float ao=pow(clamp(1.-occ*1.75/float(NA),0.,1.),1.25); gl_FragColor=vec4(ao,-P.z/1000.,0.,1.); }`.replace(/viés/g, "vi"), { p: { value: null }, pi: { value: null }, nf: { value: new Vector2() }, raio: { value: .5 }, esc: { value: 1 }, pxP: { value: new Vector2() } }); mAO.defines = { NA: 12 };
    mBor = passo(`uniform vec2 dir; void main(){ vec4 c=texture2D(t,v); float s=c.r*.24, w=.24; for(int i=-3;i<=3;i++){ if(i==0) continue; vec4 q=texture2D(t,v+dir*px*float(i)); float g=exp(-float(i*i)*.11)*.24*max(0.,1.-abs(q.g-c.g)/(c.g*.02+.00004)); s+=clamp(q.r,0.,1.)*g; w+=g; } gl_FragColor=vec4(s/w,c.g,0.,1.); }`, { dir: { value: new Vector2(1, 0) } });
    /* foco: o fundo desmancha um pouco quando a câmera está perto de um objeto */
    mCop = passo(PROF + `uniform float foco; void main(){ vec3 c=(texture2D(t,v+px*vec2(-.5,-.5)).rgb+texture2D(t,v+px*vec2(.5,-.5)).rgb+texture2D(t,v+px*vec2(-.5,.5)).rgb+texture2D(t,v+px*vec2(.5,.5)).rgb)*.25; float z=-zv(texture2D(p,v).r); gl_FragColor=vec4(clamp(c,0.,9.),smoothstep(foco*1.45,foco*4.6,z)); }`, { p: { value: null }, pi: { value: null }, nf: { value: new Vector2() }, foco: { value: 10 } });
    mFoco = passo(`uniform float R; void main(){ vec4 c=texture2D(t,v); vec3 s=c.rgb; float w=1.; if(c.a>.004) for(int i=0;i<20;i++){ float k=sqrt((float(i)+.6)/20.), a=float(i)*2.399963; vec4 q=texture2D(t,v+vec2(cos(a),sin(a))*k*R*px*c.a); float g=smoothstep(0.,.25,q.a)*(1.+2.*smoothstep(1.,3.,max(q.r,max(q.g,q.b)))); s+=q.rgb*g; w+=g; } gl_FragColor=vec4(s/w,c.a); }`, { R: { value: 6 } });
    mFim = passo(`uniform sampler2D b,oc,fo; uniform float exp,forca,escuro,cor,uOc,uFo;
      vec3 neutro(vec3 c){ float s=.8-.04, d=.15; float x=min(c.r,min(c.g,c.b)); float o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p<s) return c; float dd=1.-s; float np=1.-dd*dd/(p+dd-s); c*=np/p; float g=1.-1./(d*(p-np)+1.); return mix(c,vec3(np),g); }
      vec3 srgb(vec3 c){ return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); }
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec3 c=texture2D(t,v).rgb; if(uOc>0.){ float o=mix(1.,texture2D(oc,v).r,uOc); c*=mix(vec3(o),vec3(1.),smoothstep(1.4,4.,max(c.r,max(c.g,c.b))))*mix(vec3(1.),vec3(1.,.985,.97)+vec3(0.,.0,.03)*o,1.-o); } if(uFo>0.){ vec4 f=texture2D(fo,v); c=mix(c,f.rgb,smoothstep(.02,.30,f.a)); } c+=texture2D(b,v).rgb*forca; c*=exp; float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,cor),0.); c=neutro(c);
        vec2 q=v-.5; c*=1.-dot(q,q)*.26; c=srgb(c); c=mix(c,vec3(.02,.09,.11),escuro); c+=(h(v*917.)-.5)/255.; gl_FragColor=vec4(c,1.); }`, { b: { value: null }, oc: { value: null }, fo: { value: null }, uOc: { value: 0 }, uFo: { value: 0 }, exp: { value: 1 }, forca: { value: .3 }, escuro: { value: 0 }, cor: { value: 1.1 } });
  }
  const alvo = (w, h, o = {}) => new WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), { type: HalfFloatType, depthBuffer: false, ...o });
  function dimensiona() {
    const c = M.r.domElement, pai = c.parentElement, w = pai.clientWidth || innerWidth, h = pai.clientHeight || innerHeight; if (w < 4 || h < 4) return;
    M.w = w; M.h = h; const teto = [1, 1.25, 1.75, 2][M.nivel], dpr = Math.min(devicePixelRatio || 1, teto) * (M.escala || 1);
    M.r.setPixelRatio(dpr); M.r.setSize(w, h, false); M.cam.aspect = w / h; M.cam.updateProjectionMatrix();
    [ao1, ao2, me1, me2].forEach(m => m && m.dispose()); ao1 = ao2 = me1 = me2 = null;
    if (rt) { rt.depthTexture && rt.depthTexture.dispose(); rt.dispose(); mips.forEach(m => { m.d.dispose(); m.s && m.s.dispose(); }); rt = null; mips = []; }
    if (M.nivel > 0) {
      const W = w * dpr, H = h * dpr; const pd = new DepthTexture(Math.max(2, W | 0), Math.max(2, H | 0), UnsignedIntType); pd.minFilter = pd.magFilter = NearestFilter; rt = alvo(W, H, { depthBuffer: true, samples: M.nivel > 1 ? 4 : 2, depthTexture: pd });
      const q = M.nivel > 1 ? 2 : 3; ao1 = alvo(W / q, H / q); ao2 = alvo(W / q, H / q); mAO.defines.NA = [6, 7, 12, 16][M.nivel]; mAO.needsUpdate = true; if (M.nivel > 1) { me1 = alvo(W / 2, H / 2); me2 = alvo(W / 2, H / 2); }
      for (let i = 0, x = W / 2, y = H / 2; i < (M.nivel > 1 ? 5 : 4) && y > 8; i++, x /= 2, y /= 2) mips.push({ d: alvo(x, y), s: alvo(x, y) });
    }
    (M.aoMudar || (() => {}))();
  }
  M.dimensiona = dimensiona;
  function roda(m, para) { quad.material = m; M.r.setRenderTarget(para); M.r.render(cenaQ, camQ); }
  function desenha(cena, cam) {
    const r = M.r;
    if (!rt) { r.toneMapping = NeutralToneMapping; r.toneMappingExposure = M.exp * 1.04; r.setRenderTarget(null); r.render(cena, cam); return; }
    r.toneMapping = NoToneMapping; r.setRenderTarget(rt); r.render(cena, cam);
    let e = rt.texture, W = rt.width, H = rt.height;
    mips.forEach((m, i) => { mDesce.uniforms.t.value = e; mDesce.uniforms.px.value.set(1 / W, 1 / H); mDesce.uniforms.corte.value = i ? 0 : 1.02; roda(mDesce, m.d); e = m.d.texture; W = m.d.width; H = m.d.height; });
    for (let i = mips.length - 2; i >= 0; i--) { mSobe.uniforms.t.value = e; mSobe.uniforms.px.value.set(1 / W, 1 / H); mSobe.uniforms.b.value = mips[i].d.texture; roda(mSobe, mips[i].s); e = mips[i].s.texture; W = mips[i].s.width; H = mips[i].s.height; }
    const pr = rt.depthTexture, F = mFim.uniforms, C = window.Camera, dist = C && C.m ? C.m.dist.x : 12, liga = (m, larg, alt) => { const u = m.uniforms; if (u.p) { u.p.value = pr; u.pi.value = cam.projectionMatrixInverse; u.nf.value.set(cam.near, cam.far); } u.px.value.set(1 / larg, 1 / alt); return u; };
    if (ao1) { let u = liga(mAO, ao1.width, ao1.height); u.raio.value = Math.min(9, Math.max(.42, dist * .028)); u.esc.value = cam.projectionMatrix.elements[5] * .5 * (rt.height / rt.width); u.pxP.value.set(1 / rt.width, 1 / rt.height); roda(mAO, ao1); u = liga(mBor, ao1.width, ao1.height); u.t.value = ao1.texture; u.dir.value.set(1, 0); roda(mBor, ao2); u.t.value = ao2.texture; u.dir.value.set(0, 1); roda(mBor, ao1); F.oc.value = ao1.texture; F.uOc.value = .92; } else F.uOc.value = 0;
    if (me1 && dist < 30 && M.foco !== false) { let u = liga(mCop, rt.width, rt.height); u.t.value = rt.texture; u.foco.value = dist; roda(mCop, me1); u = liga(mFoco, me1.width, me1.height); u.t.value = me1.texture; u.R.value = me1.height / 400 * 4.2; roda(mFoco, me2); F.fo.value = me2.texture; F.uFo.value = 1; } else F.uFo.value = 0;
    mFim.uniforms.t.value = rt.texture; mFim.uniforms.b.value = e; mFim.uniforms.exp.value = M.exp; mFim.uniforms.forca.value = .2; mFim.uniforms.cor.value = M.cor || 1.1; mFim.uniforms.escuro.value = M.escuro || 0; roda(mFim, null);
  }

  /* qualidade automática: mede o ritmo real e ajusta sem o aluno perceber. Um tranco isolado (carregar, compilar) não conta; ritmo ruim seguido, sim */
  let soma = 0, n = 0, folga = 0, tranco = 0, pula = 3;
  function mede(dt) {
    if (M.fixo) return; if (pula > 0) { pula--; return; } if (dt > .25 && ++tranco < 3) return; if (dt <= .25) tranco = 0;
    soma += Math.min(dt, .5); if (++n < 50 && !(soma > 1.5 && n > 3)) return; const q = soma / n, e = M.escala || 1; soma = n = tranco = 0;
    if (q > .031) { folga = 0; if (q > .050 && M.nivel > 0) { M.nivel = q > .110 ? 0 : M.nivel - 1; M.escala = 1; } else if (e > (M.nivel ? .75 : .6)) M.escala = Math.max(.6, e - (q > .050 ? .25 : .15)); else if (M.nivel > 0) { M.nivel--; M.escala = 1; } else return; pula = 4; sombras(); dimensiona(); }
    else if (q < .0175 && ++folga > 8 && e < 1) { folga = 0; pula = 4; M.escala = Math.min(1, e + .15); dimensiona(); }
  }
  function sombras() { const t = [0, 1024, 2048, 2048][M.nivel], s = M.sol.shadow; M.sol.castShadow = t > 0; if (t && s.mapSize.x !== t) { s.mapSize.set(t, t); if (s.map) { s.map.dispose(); s.map = null; } } M._s = null; M.sombraSuja = 3; }
  M.qualidade = q => { M.fixo = q !== "auto"; M.escala = 1; M.nivel = q === "leve" ? 0 : q === "alta" ? 3 : /Mobi|Android/i.test(navigator.userAgent) ? 1 : 2; sombras(); dimensiona(); };

  let ult = 0, id = 0, pausa = false;
  function quadro(agora) {
    id = requestAnimationFrame(quadro); if (pausa || document.hidden) { ult = agora; return; }
    const cru = Math.max(0, Math.min(.5, (agora - ult) / 1000)); ult = agora; mede(cru); const dt = M.dt = Math.min(.05, cru); M.t += dt; M.u.uT.value = M.t;
    M.passos.forEach(f => f(dt, M.t)); M.depois.forEach(f => f(dt, M.t));
    M.quadros = (M.quadros || 0) + 1; M.r.shadowMap.needsUpdate = M.sombraSuja > 0 || (M.sombraViva && (M.nivel > 1 || M.nivel > 0 && M.quadros % 2 > 0)); if (M.sombraSuja > 0) M.sombraSuja--;
    desenha(M.outra || M.cena, M.outraCam || M.cam);
  }
  M.pausa = v => { pausa = v; };
  M.foto = (cena = M.cena, cam = M.cam) => desenha(cena, cam);
  M.projeta = (v, o = {}) => { const p = M._p || (M._p = new Vector3()); p.copy(v).project(M.cam); o.x = (p.x * .5 + .5) * M.w; o.y = (-p.y * .5 + .5) * M.h; o.z = p.z; return o; };

  M.inicia = (canvas, { hora = "dia", qualidade = "auto" } = {}) => {
    M.r = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });   // lança erro se não houver WebGL 2
    M.r.shadowMap.enabled = true; M.r.shadowMap.type = PCFSoftShadowMap; M.r.shadowMap.autoUpdate = false; M.r.info.autoReset = true;
    M.cena = new Scene(); M.cena.fog = new FogExp2("#d8eef2", .00115); M.cam = new PerspectiveCamera(32, 1, .5, 3000); M.ruido = ruido();
    M.sol = new DirectionalLight(0xffffff, 3); M.sol.shadow.bias = -.0004; M.sol.shadow.radius = 3; M.hemi = new HemisphereLight(0xffffff, 0x88aaaa, .5); M.cena.add(M.sol, M.sol.target, M.hemi);
    M.frente = new DirectionalLight("#ffeecf", 1.1); M.cena.add(M.frente, M.frente.target);   // luz suave que acompanha a câmera e tira os objetos da sombra
    M.CEU_GLSL = CEU_GLSL; montaCeu(); criaPos(); M.hora(hora); M.qualidade(qualidade);
    new ResizeObserver(dimensiona).observe(canvas.parentElement); M.pronto = true;
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); pausa = true; }); canvas.addEventListener("webglcontextrestored", () => { pausa = false; M.hora(M.horaAtual); sombras(); dimensiona(); });
  };
  M.liga = () => { ult = performance.now(); cancelAnimationFrame(id); id = requestAnimationFrame(quadro); };
  return M;
})();
