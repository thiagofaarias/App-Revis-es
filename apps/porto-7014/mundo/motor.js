/* Motor gráfico: renderizador, luz do dia, céu, brilho (bloom), qualidade automática e laço de animação. */
window.Motor = (() => {
  const { WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, Vector2, Vector3, Color, Mesh, PlaneGeometry, SphereGeometry, ShaderMaterial, DirectionalLight, HemisphereLight, FogExp2, WebGLRenderTarget, PMREMGenerator, DataTexture, HalfFloatType, RGBAFormat, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, PCFSoftShadowMap, DepthTexture, Matrix4, NoToneMapping, NeutralToneMapping, BackSide } = T3;
  const M = { pronto: false, t: 0, dt: 0, passos: [], nivel: 2, calmo: matchMedia("(prefers-reduced-motion: reduce)").matches };

  /* Duas horas do dia. O app acompanha o tema: claro é manhã, escuro é fim de tarde. */
  const HORAS = {
    manha: { alto: "#1b8fe0", meio: "#6fc9f2", baixo: "#fdf0d2", sol: "#fff1cf", luz: 3.5, ceu: "#bfe6ff", chao: "#2fb6b0", amb: .55, dir: [-.55, .62, .52], fundo: "#04688f", raso: "#1fd0c0", nevoa: "#cfebf3", lamp: .55, nuvem: .62, exp: 1.02, cor: 1.16, amp: .54 },
    tarde: { alto: "#1668ab", meio: "#74b9dd", baixo: "#ffb98c", sol: "#ffd2a4", luz: 3.1, ceu: "#9fd0ea", chao: "#1b8f92", amb: .62, dir: [-.74, .36, .46], fundo: "#04506e", raso: "#16b3aa", nevoa: "#f3c9ae", lamp: 1.7, nuvem: .56, exp: 1.0, cor: 1.24, amp: .72 }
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
    const u = M.u = { uAlto: { value: new Color() }, uMeio: { value: new Color() }, uBaixo: { value: new Color() }, uSol: { value: new Color() }, uDirSol: { value: new Vector3() }, uT: { value: 0 }, uRuido: { value: M.ruido }, uNuvem: { value: .6 }, uNevoa: { value: new Color() }, uFundo: { value: new Color() }, uRaso: { value: new Color() }, uLamp: { value: 1 } };
    const m = new ShaderMaterial({ side: BackSide, depthWrite: false, fog: false, uniforms: u,
      vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
      fragmentShader: CEU_GLSL + `
        varying vec3 vD; uniform float uT,uNuvem; uniform sampler2D uRuido;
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
    const h = HORAS[nome] || HORAS.manha, u = M.u; M.horaAtual = nome;
    u.uAlto.value.set(h.alto); u.uMeio.value.set(h.meio); u.uBaixo.value.set(h.baixo); u.uSol.value.set(h.sol); u.uDirSol.value.set(...h.dir).normalize(); u.uNuvem.value = h.nuvem; u.uNevoa.value.set(h.nevoa); u.uFundo.value.set(h.fundo); u.uRaso.value.set(h.raso); u.uLamp.value = h.lamp;
    M.sol.color.set(h.sol); M.sol.intensity = h.luz; M.hemi.color.set(h.ceu); M.hemi.groundColor.set(h.chao); M.hemi.intensity = h.amb; M.cena.fog.color.set(h.nevoa); M.cena.environmentIntensity = h.amp; M.cor = h.cor; M.exp = h.exp;
    ambiente(); M.sombraSuja = 3;
  };

  /* sombra acompanha o foco: perto fica nítida, longe cobre o porto inteiro */
  M.focaSombra = (alvo, raio) => {
    const l = M.sol, c = l.shadow.camera, d = M.u.uDirSol.value; raio = Math.min(110, Math.max(13, raio));
    const passo = raio / 24, x = Math.round(alvo.x / passo) * passo, z = Math.round(alvo.z / passo) * passo, y = Math.round(alvo.y / passo) * passo;
    if (M._s && M._s[0] === x && M._s[1] === y && M._s[2] === z && Math.abs(M._s[3] - raio) < raio * .1) return;
    M._s = [x, y, z, raio]; l.target.position.set(x, y, z); l.position.set(x + d.x * 130, y + d.y * 130, z + d.z * 130); c.left = c.bottom = -raio; c.right = c.top = raio; c.near = 10; c.far = 330; c.updateProjectionMatrix(); l.target.updateMatrixWorld(); l.shadow.normalBias = raio * .0022; M.sombraSuja = 2;
  };

  /* ---- pós-processamento: brilho em meia resolução, tom e cor ---- */
  const quad = new Mesh(new PlaneGeometry(2, 2)), camQ = new OrthographicCamera(-1, 1, 1, -1, 0, 1), cenaQ = new Scene(); quad.frustumCulled = false; cenaQ.add(quad);
  const VQ = `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`;
  const passo = (frag, uniforms) => new ShaderMaterial({ vertexShader: VQ, fragmentShader: "varying vec2 v; uniform sampler2D t; uniform vec2 px; float bom(float x){ return x>=0.&&x<1e4?x:0.; } vec3 sao(vec3 c){ return vec3(bom(c.r),bom(c.g),bom(c.b)); }" + frag, uniforms: { t: { value: null }, px: { value: new Vector2() }, ...uniforms }, depthTest: false, depthWrite: false });
  let mDesce, mSobe, mFim, mAO, mLimpa, mFoco, rt, rAO, rAO2, rFoco, mips = []; M.foco = { d: 12, f: 0, x: 0 };
  function criaPos() {
    mDesce = passo(`uniform float corte; vec3 p(vec2 o){ vec3 c=min(sao(texture2D(t,v+o*px).rgb),vec3(24.)); if(corte>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(corte,corte+.9,l);} return c; }
      void main(){ vec3 c=p(vec2(0.))*.25; c+=(p(vec2(-1.,-1.))+p(vec2(1.,-1.))+p(vec2(-1.,1.))+p(vec2(1.,1.)))*.125; c+=(p(vec2(-2.,0.))+p(vec2(2.,0.))+p(vec2(0.,-2.))+p(vec2(0.,2.)))*.0625; gl_FragColor=vec4(c,1.); }`, { corte: { value: 0 } });
    mSobe = passo(`uniform sampler2D b; uniform float f; void main(){ vec3 c=texture2D(t,v).rgb*.25; c+=(texture2D(t,v+px*vec2(1.,0.)).rgb+texture2D(t,v+px*vec2(-1.,0.)).rgb+texture2D(t,v+px*vec2(0.,1.)).rgb+texture2D(t,v+px*vec2(0.,-1.)).rgb)*.125; c+=(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v+px*vec2(-1.,1.)).rgb)*.0625; gl_FragColor=vec4(texture2D(b,v).rgb+c*f,1.); }`, { b: { value: null }, f: { value: .85 } });
    /* sombra de contato: espiral de amostras no mapa de profundidade, em meia resolução */
    const VER = `uniform sampler2D tD; uniform mat4 inv; vec3 ver(vec2 u){ float d=texture2D(tD,u).r; vec4 p=inv*vec4(u*2.-1.,d*2.-1.,1.); return p.xyz/p.w; }`;
    mAO = passo(VER + `uniform float esc,raio; float ruidoI(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
      void main(){ vec3 c=ver(v); float z=-c.z; if(z>240.){ gl_FragColor=vec4(1.,z,0.,1.); return; } vec3 e1=ver(v+vec2(px.x,0.))-c, e2=c-ver(v-vec2(px.x,0.)), g1=ver(v+vec2(0.,px.y))-c, g2=c-ver(v-vec2(0.,px.y)); vec3 dx=abs(e1.z)<abs(e2.z)?e1:e2, dy=abs(g1.z)<abs(g2.z)?g1:g2; vec3 n=normalize(cross(dx,dy)+vec3(0.,0.,1e-7)); float R=raio*(1.+z*.012), r2=R*R, px0=esc*R/z, s=0.; float gi=ruidoI(gl_FragCoord.xy)*6.2831; px0=min(px0,120.);
        for(int i=0;i<NA;i++){ float a=(float(i)+.5)/float(NA), t=a*6.2831*5.+gi; vec2 u=v+vec2(cos(t),sin(t))*a*px0*px; vec3 q=ver(u)-c; float vv=dot(q,q), vn=dot(q,n)-.012-z*.0012; float f=max(r2-vv,0.); s+=f*f*f*max(vn/(vv+.012),0.); }
        float ao=clamp(1.-s*4.6/(r2*r2*r2*float(NA))*R,0.,1.); if(!(ao>=0.)) ao=1.; gl_FragColor=vec4(mix(ao,1.,smoothstep(70.,200.,z)),z,0.,1.); }`, { tD: { value: null }, inv: { value: new Matrix4() }, esc: { value: 1 }, raio: { value: 1.1 } }); mAO.defines = { NA: 12 };
    mLimpa = passo(`uniform vec2 dir; void main(){ vec4 c=texture2D(t,v); float s=c.r, w=1.; for(int i=1;i<6;i++){ float g=1.02-float(i)*.15; for(int k=-1;k<2;k+=2){ vec4 q=texture2D(t,v+dir*px*float(i*k)); float b=g*max(0.,1.-abs(q.g-c.g)*3.2/(1.+c.g*.06)); s+=q.r*b; w+=b; } } gl_FragColor=vec4(s/w,c.g,0.,1.); }`, { dir: { value: new Vector2() } });
    /* foco de cinema: disco de amostras, maior quanto mais longe do ponto focado */
    const COC = `uniform vec4 lente; float coc(float z){ return smoothstep(lente.x*1.22+1.2,lente.x*2.9+9.,z)*lente.y+smoothstep(lente.x*.62,lente.x*.3,z)*lente.y*.8; }`;
    mFoco = passo(COC + `uniform sampler2D tz; float ruidoI(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
      void main(){ float zc=texture2D(tz,v).g, cc=coc(zc); vec3 s=min(sao(texture2D(t,v).rgb),vec3(9.)); float w=1., R=lente.z, gi=ruidoI(gl_FragCoord.xy)*6.2831; if(cc>.01) for(int i=1;i<=NF;i++){ float r=sqrt(float(i)/float(NF)), a=float(i)*2.39996+gi; vec2 u=v+vec2(cos(a),sin(a))*r*R*cc*px; float z=texture2D(tz,u).g, k=coc(z); if(z>zc) k=min(k,cc); float b=smoothstep(r*cc-.22,r*cc+.02,k)+.001; vec3 q=min(sao(texture2D(t,u).rgb),vec3(9.)); b*=1.+max(q.r,max(q.g,q.b))*.22; s+=q*b; w+=b; } gl_FragColor=vec4(s/w,1.); }`, { tz: { value: null }, lente: { value: new T3.Vector4() } }); mFoco.defines = { NF: 18 };
    mFim = passo(COC + VER + `uniform sampler2D b,ta,tf; uniform float exp,forca,escuro,cor,comAO;
      vec3 neutro(vec3 c){ float s=.8-.04, d=.15; float x=min(c.r,min(c.g,c.b)); float o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p<s) return c; float dd=1.-s; float np=1.-dd*dd/(p+dd-s); c*=np/p; float g=1.-1./(d*(p-np)+1.); return mix(c,vec3(np),g); }
      vec3 srgb(vec3 c){ return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); }
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec3 c=texture2D(t,v).rgb; if(!(c.r+c.g+c.b>=0.)||c.r+c.g+c.b>1e5) c=sao(texture2D(t,v+px*2.).rgb); if(comAO>.5){ float z=-ver(v).z; if(lente.y>.01){ vec2 q=px*1.5; vec3 fo=(texture2D(tf,v).rgb*2.+texture2D(tf,v+q).rgb+texture2D(tf,v-q).rgb+texture2D(tf,v+vec2(q.x,-q.y)).rgb+texture2D(tf,v+vec2(-q.x,q.y)).rgb)/6.; c=mix(c,fo,smoothstep(.05,.42,coc(z))); } vec4 q=texture2D(ta,v); float o=q.r; if(abs(q.g-z)>1.+z*.05) o=mix(o,1.,.6); float l0=dot(c,vec3(.3,.6,.1)); c*=mix(vec3(1.),mix(vec3(o),pow(vec3(o),vec3(1.18,1.02,.92)),.7),mix(.96,.62,smoothstep(.5,2.,l0))); }
        c+=texture2D(b,v).rgb*forca; c*=exp; float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,cor),0.); c=neutro(c);
        vec2 q=v-.5; c*=1.-dot(q,q)*.26; c=srgb(c); c=mix(c,vec3(.02,.09,.11),escuro); c+=(h(v*917.)-.5)/255.; gl_FragColor=vec4(c,1.); }`, { b: { value: null }, ta: { value: null }, tf: { value: null }, tD: { value: null }, inv: { value: new Matrix4() }, lente: { value: new T3.Vector4() }, comAO: { value: 0 }, exp: { value: 1 }, forca: { value: .3 }, escuro: { value: 0 }, cor: { value: 1.1 } });
  }
  const alvo = (w, h, o = {}) => new WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), { type: HalfFloatType, depthBuffer: false, ...o });
  function dimensiona() {
    const c = M.r.domElement, pai = c.parentElement, w = pai.clientWidth || innerWidth, h = pai.clientHeight || innerHeight; if (w < 4 || h < 4) return;
    M.w = w; M.h = h; const teto = [1, 1.25, 1.75, 2][M.nivel], dpr = Math.min(devicePixelRatio || 1, teto) * (M.escala || 1);
    M.r.setPixelRatio(dpr); M.r.setSize(w, h, false); M.cam.aspect = w / h; M.cam.updateProjectionMatrix();
    if (rAO) { rAO.dispose(); rAO2.dispose(); rFoco.dispose(); rAO = null; } if (rt) { if (rt.depthTexture) rt.depthTexture.dispose(); rt.dispose(); mips.forEach(m => { m.d.dispose(); m.s && m.s.dispose(); }); rt = null; mips = []; }
    if (M.nivel > 0) {
      const W = w * dpr, H = h * dpr; rt = alvo(W, H, { depthBuffer: true, samples: M.nivel > 1 ? 4 : 2 }); if (M.nivel > 1) { rt.depthTexture = new DepthTexture(W | 0, H | 0); rAO = alvo(W / 2, H / 2); rAO2 = alvo(W / 2, H / 2); rFoco = alvo(W / 2, H / 2); const na = M.nivel > 2 ? 16 : 10, nf = M.nivel > 2 ? 28 : 16; if (mAO.defines.NA !== na) { mAO.defines.NA = na; mFoco.defines.NF = nf; mAO.needsUpdate = mFoco.needsUpdate = true; } }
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
    const F = mFim.uniforms; F.comAO.value = rAO ? 1 : 0; if (rAO) {
      const A = mAO.uniforms, w2 = rAO.width, h2 = rAO.height, fo = M.foco; A.tD.value = F.tD.value = rt.depthTexture; A.inv.value.copy(cam.projectionMatrixInverse); F.inv.value.copy(cam.projectionMatrixInverse); A.px.value.set(1 / w2, 1 / h2); A.esc.value = h2 / (2 * Math.tan(cam.fov * Math.PI / 360)); roda(mAO, rAO);
      mLimpa.uniforms.px.value.set(1 / w2, 1 / h2); mLimpa.uniforms.t.value = rAO.texture; mLimpa.uniforms.dir.value.set(1, 0); roda(mLimpa, rAO2); mLimpa.uniforms.t.value = rAO2.texture; mLimpa.uniforms.dir.value.set(0, 1); roda(mLimpa, rAO); F.ta.value = rAO.texture;
      mFoco.uniforms.lente.value.set(fo.d, fo.x, h2 * .0135, 0); F.lente.value.copy(mFoco.uniforms.lente.value); if (fo.x > .01) { mFoco.uniforms.t.value = rt.texture; mFoco.uniforms.tz.value = rAO.texture; mFoco.uniforms.px.value.set(1 / w2, 1 / h2); roda(mFoco, rFoco); } F.tf.value = rFoco.texture;
    }
    let e = rt.texture, W = rt.width, H = rt.height;
    mips.forEach((m, i) => { mDesce.uniforms.t.value = e; mDesce.uniforms.px.value.set(1 / W, 1 / H); mDesce.uniforms.corte.value = i ? 0 : 1.02; roda(mDesce, m.d); e = m.d.texture; W = m.d.width; H = m.d.height; });
    for (let i = mips.length - 2; i >= 0; i--) { mSobe.uniforms.t.value = e; mSobe.uniforms.px.value.set(1 / W, 1 / H); mSobe.uniforms.b.value = mips[i].d.texture; roda(mSobe, mips[i].s); e = mips[i].s.texture; W = mips[i].s.width; H = mips[i].s.height; }
    mFim.uniforms.t.value = rt.texture; mFim.uniforms.b.value = e; mFim.uniforms.exp.value = M.exp; mFim.uniforms.forca.value = .2; mFim.uniforms.cor.value = M.cor || 1.1; mFim.uniforms.escuro.value = M.escuro || 0; roda(mFim, null);
  }

  /* qualidade automática: mede o ritmo real e ajusta sem o aluno perceber */
  let soma = 0, n = 0, folga = 0, caiu = false;
  function mede(dt) {
    if (dt > .25) return; soma += dt; if (++n < 50) return; const q = soma / n; soma = n = 0;
    if (M.fixo) return;
    if (q > .031) { folga = 0; caiu = true; if ((M.escala || 1) > .75) M.escala = (M.escala || 1) - .15; else if (M.nivel > 0) { M.nivel--; M.escala = 1; } else return; sombras(); dimensiona(); }
    else if (q < .0175 && ++folga > 8 && (M.escala || 1) < 1) { folga = 0; M.escala = Math.min(1, M.escala + .15); dimensiona(); } else if (q < .0175 && folga > 5 && !caiu && M.nivel < 2) { folga = 0; M.nivel++; sombras(); dimensiona(); }
  }
  function sombras() { if (window.Materia && Materia.det) Materia.det.value = [0, 26, 70, 160][M.nivel]; const t = [0, 1024, 2048, 2048][M.nivel], s = M.sol.shadow; M.sol.castShadow = t > 0; if (t && s.mapSize.x !== t) { s.mapSize.set(t, t); if (s.map) { s.map.dispose(); s.map = null; } } M._s = null; M.sombraSuja = 3; }
  M.qualidade = q => { M.fixo = q !== "auto"; M.escala = 1; M.nivel = q === "leve" ? 0 : q === "alta" ? 3 : /Mobi|Android/i.test(navigator.userAgent) ? 1 : 2; sombras(); dimensiona(); };

  let ult = 0, id = 0, pausa = false;
  function quadro(agora) {
    id = requestAnimationFrame(quadro); if (pausa || document.hidden) { ult = agora; return; }
    const cru = Math.max(0, Math.min(.5, (agora - ult) / 1000)); ult = agora; mede(cru); const dt = M.dt = Math.min(.05, cru); M.t += dt; M.u.uT.value = M.t;
    M.passos.forEach(f => f(dt, M.t)); M.foco.x += (M.foco.f - M.foco.x) * (1 - Math.exp(-dt * 3));
    M.r.shadowMap.needsUpdate = M.sombraSuja > 0 || (M.sombraViva && M.nivel > 0); if (M.sombraSuja > 0) M.sombraSuja--;
    desenha(M.outra || M.cena, M.outraCam || M.cam);
  }
  M.pausa = v => { pausa = v; };
  M.foto = (cena = M.cena, cam = M.cam) => desenha(cena, cam);
  M.projeta = (v, o = {}) => { const p = M._p || (M._p = new Vector3()); p.copy(v).project(M.cam); o.x = (p.x * .5 + .5) * M.w; o.y = (-p.y * .5 + .5) * M.h; o.z = p.z; return o; };

  M.inicia = (canvas, { hora = "manha", qualidade = "auto" } = {}) => {
    M.r = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });   // lança erro se não houver WebGL 2
    M.r.shadowMap.enabled = true; M.r.shadowMap.type = PCFSoftShadowMap; M.r.shadowMap.autoUpdate = false; M.r.info.autoReset = true;
    M.cena = new Scene(); M.cena.fog = new FogExp2("#d8eef2", .00115); M.cam = new PerspectiveCamera(32, 1, .5, 900); M.ruido = ruido(); Materia.inicia();
    M.sol = new DirectionalLight(0xffffff, 3); M.sol.shadow.bias = -.0004; M.sol.shadow.radius = 3; M.hemi = new HemisphereLight(0xffffff, 0x88aaaa, .5); M.cena.add(M.sol, M.sol.target, M.hemi);
    M.frente = new DirectionalLight("#fff6ea", .5); M.cena.add(M.frente, M.frente.target);   // luz suave que acompanha a câmera e tira os objetos da sombra
    M.CEU_GLSL = CEU_GLSL; montaCeu(); criaPos(); M.hora(hora); M.qualidade(qualidade);
    new ResizeObserver(dimensiona).observe(canvas.parentElement); M.pronto = true;
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); pausa = true; }); canvas.addEventListener("webglcontextrestored", () => { pausa = false; M.hora(M.horaAtual); sombras(); dimensiona(); });
  };
  M.liga = () => { ult = performance.now(); cancelAnimationFrame(id); id = requestAnimationFrame(quadro); };
  return M;
})();
