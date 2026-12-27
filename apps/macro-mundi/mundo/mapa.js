/* O mapa-múndi: relevo e cores de satélite, mar com ondas, nuvens, fronteiras, cidades que acendem, navios nas rotas reais e aviões. */
window.Mapa = (() => {
  const { Vector2, Vector3, Color, Mesh, Group, Line, InstancedMesh, Object3D, BufferGeometry, BufferAttribute, PlaneGeometry, BoxGeometry, ConeGeometry, IcosahedronGeometry, TubeGeometry, CatmullRomCurve3, QuadraticBezierCurve3, MeshStandardMaterial, ShaderMaterial, LineBasicMaterial, CanvasTexture, SRGBColorSpace, NoColorSpace, RepeatWrapping, ClampToEdgeWrapping, DoubleSide, AdditiveBlending, MathUtils } = T3;
  const { Peca, ACO } = Kit, PI = Math.PI, S = Math.sin, C = Math.cos, T = { W: GEO.W, H: (GEO.norte - GEO.sul) * GEO.k, chatos: [], rotas: [] }, W = T.W, H = T.H;
  let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * rnd(), suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const mil = la => 1.25 * Math.log(Math.tan(PI / 4 + .4 * la * PI / 180));
  T.P = (lo, la) => [lo / 360 * W, -(mil(la) - GEO.meio) * GEO.k];

  /* relevo e distância da costa, lidos na CPU para assentar objetos */
  const ALT = (() => { const b = atob(GEO.alt), n = b.length, r = new Float32Array(n); for (let i = 0; i < n; i++) { const v = b.charCodeAt(i) / 255; r[i] = v * v * 9; } return r; })();
  const le = (d, nx, nz, x, z) => { const u = Math.min(nx - 1.001, Math.max(0, (x / W + .5) * nx - .5)), v = Math.min(nz - 1.001, Math.max(0, (z / H + .5) * nz - .5)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * nx + i; return (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + nx] * (1 - a) + d[k + nx + 1] * a) * b; };
  let COS = null, LUZ = null; const CX = 1536, CZ = Math.round(1536 * H / W);
  T.costa = (x, z) => COS ? (le(COS, CX, CZ, x, z) / 255 - .5) * 48 * W / 4096 : 1;
  T.luz = (x, z) => LUZ ? le(LUZ, CX, CZ, x, z) / 255 : 0;
  T.h = (x, z) => { const c = T.costa(x, z); let h = c < -.4 ? 0 : le(ALT, GEO.nx, GEO.nz, x, z) * suave(-.4, 2.4, c) + suave(0, 1.1, c) * .3; for (const q of T.chatos) { const d = Math.hypot(x - q.x, z - q.z); if (d < q.r + 7) h += (q.y - h) * (1 - suave(q.r, q.r + 7, d)) * (c > -.4 ? 1 : 0); } return h; };

  const imagem = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const canal = img => { const c = document.createElement("canvas"); c.width = CX; c.height = CZ; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, CX, CZ); const d = g.getImageData(0, 0, CX, CZ).data, r = new Uint8Array(CX * CZ); for (let i = 0; i < r.length; i++) r[i] = d[i * 4]; return r; };
  const textura = (img, srgb) => { const t = new CanvasTexture(img); t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.wrapS = RepeatWrapping; t.wrapT = ClampToEdgeWrapping; t.anisotropy = Math.min(8, Motor.r.capabilities.getMaxAnisotropy()); return t; };

  T.carrega = async () => { const [cor, nor, cos, luz] = await Promise.all([TEX.cor, TEX.normal, TEX.costa, TEX.luz].map(imagem)); COS = canal(cos); LUZ = canal(luz); T.tex = { cor: textura(cor, true), nor: textura(nor), cos: textura(cos), luz: textura(luz) }; TEX.cor = TEX.normal = TEX.costa = TEX.luz = null; };

  /* nuvens: o mesmo ruído desenha a camada e a sombra dela no chão */
  const NUV = `float nuv(vec2 p){ vec2 q=p*.0036+vec2(uT*.0009,uT*.0002); float a=texture2D(uRuido,q).r*.62+texture2D(uRuido,q*2.7+.3).g*.3+texture2D(uRuido,q*7.1+vec2(uT*.002,.1)).b*.16; return smoothstep(.56,.76,a); }`;

  /* ---- chão e mar num só material ---- */
  function material() {
    const m = new MeshStandardMaterial({ roughness: 1, metalness: 0 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { tCor: { value: T.tex.cor }, tNor: { value: T.tex.nor }, tCos: { value: T.tex.cos }, tLuz: { value: T.tex.luz }, uRuido: Motor.u.uRuido, uT: Motor.u.uT, uNoite: Motor.u.uNoite, uRaso: Motor.u.uRaso, uFundo: Motor.u.uFundo, uDirSol: Motor.u.uDirSol });
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP=(modelMatrix*vec4(transformed,1.)).xyz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
        varying vec3 vP; uniform sampler2D tCor,tNor,tCos,tLuz,uRuido; uniform float uT,uNoite; uniform vec3 uRaso,uFundo,uDirSol; float terra,perto,ond; vec2 mm; vec4 r2,r3; ${NUV}`)
        .replace("#include <map_fragment>", `
          vec2 p=vP.xz; mm=vec2(p.x/${W.toFixed(1)}+.5,.5-p.y/${H.toFixed(3)}); float dist=length(vViewPosition); perto=1.-smoothstep(70.,300.,dist); ond=1.-smoothstep(60.,520.,dist);
          float d=(texture2D(tCos,mm).r-.5)*10.547; float fora=max(max(-mm.y,mm.y-1.),0.); d=mix(d,-6.,smoothstep(0.,.002,fora));
          r2=texture2D(uRuido,p*.083); r3=texture2D(uRuido,p*.41); vec4 r1=texture2D(uRuido,p*.019); d=mix(d,-3.,smoothstep(.462,.495,abs(mm.y-.5)+(r1.r-.5)*.034));
          d+=((r2.r-.5)*1.1+(r3.g-.5)*.4)*perto*(1.-smoothstep(1.5,4.,abs(d)));
          float fw=max(fwidth(d)*.8,.004); terra=smoothstep(-fw,fw,d);
          vec3 cor=mix(texture2D(tCor,mm).rgb,uFundo*1.6,max(smoothstep(0.,.02,fora+max(0.,abs(mm.y-.5)-.485)),smoothstep(.3,.485,abs(mm.y-.5))*smoothstep(-.2,-3.,d)));
          float lum=dot(cor,vec3(.3,.59,.11)); vec3 ct=cor*mix(1.,.66+.62*r2.g,perto)*mix(1.,.78+.44*r3.r,perto*.9)*(.9+.2*r1.r);
          ct=mix(ct,ct*vec3(.72,.98,.62),perto*smoothstep(.45,.62,r2.b)*smoothstep(.30,.10,lum));
          ct=mix(ct,vec3(.74,.60,.38)*(.85+.3*r3.b),(1.-smoothstep(.05,.75,d))*perto*.85);
          float raso=exp(min(0.,d)*.75), plat=smoothstep(.05,.30,cor.b); vec3 cm=mix(uFundo,cor*vec3(.8,1.05,1.1),.55)+uFundo*plat*.5; cm=mix(cm,uRaso*(.75+.3*r2.a),raso*(.18+.5*perto)); 
          float w=-d, esp=smoothstep(.02,.12,w)*(1.-smoothstep(.12,1.1,w))*(.35+.65*smoothstep(.25,.8,.5+.5*sin(w*7.5+uT*1.1+r2.b*9.)))*smoothstep(.35,.62,r3.b+.12); cm=mix(cm,vec3(.93,.97,.96),esp*.8*perto);
          ct=mix(ct,pow(ct,vec3(.86))*vec3(1.16,1.30,1.02),perto*(1.-smoothstep(.45,.8,lum))); diffuseColor.rgb=mix(cm,ct,terra); diffuseColor.rgb*=1.-.34*nuv(p-uDirSol.xz*30.);`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(mix(.42,.13,ond),.94,terra);")
        .replace("#include <normal_fragment_maps>", `
          { vec2 q=vP.xz; vec2 a=texture2D(uRuido,q*.041+uT*vec2(.0052,.0034)).rg-.5, b=texture2D(uRuido,q*.13-uT*vec2(.0101,.0062)).ba-.5, c=texture2D(uRuido,q*.52+uT*vec2(.016,-.011)).rg-.5; vec2 o=a*.26+b*.30*ond+c*.42*perto; float am=.05+.17*(1.-smoothstep(90.,420.,length(vViewPosition)))+.42*ond*ond; vec3 na=normalize(vec3(o.x*am,1.,o.y*am));
            vec2 t=texture2D(tNor,mm).rg*2.-1.; t=t*mix(1.5,.9,perto)+(vec2(r3.r-.5,r3.b-.5)*.55+vec2(r2.r-.5,r2.b-.5)*.3)*perto; vec3 nt=normalize(vec3(t.x,sqrt(max(.08,1.-dot(t,t))),-t.y)); vec3 ng=inverseTransformDirection(normal,viewMatrix); nt=normalize(nt+vec3(ng.x,0.,ng.z)*.45);
            normal=normalize((viewMatrix*vec4(mix(na,nt,terra),0.)).xyz); }`)
        .replace("#include <emissivemap_fragment>", `float lz=texture2D(tLuz,mm).r; lz=pow(lz,1.25)*mix(1.,.10+.75*smoothstep(.40,.75,r3.g),perto); totalEmissiveRadiance+=vec3(1.,.60,.24)*lz*uNoite*2.3*(.25+.75*terra)*step(abs(mm.y-.5),.494);`);
    };
    return m;
  }
  function chao() {
    const leve = Motor.nivel < 2, nx = leve ? 360 : 640, nz = Math.round(nx * H / W), P = new Float32Array((nx + 1) * (nz + 1) * 3), N = new Float32Array(P.length), I = new Uint32Array(nx * nz * 6); let k = 0;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = (i / nx - .5) * W, z = (j / nz - .5) * H, q = (j * (nx + 1) + i) * 3; P[q] = x; P[q + 1] = T.h(x, z); P[q + 2] = z; }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; I[k++] = a; I[k++] = c; I[k++] = b; I[k++] = b; I[k++] = c; I[k++] = d; }
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(P, 3)); g.setAttribute("normal", new BufferAttribute(N, 3)); g.setIndex(new BufferAttribute(I, 1)); g.computeVertexNormals();
    const m = T.mat = material(), t = new Mesh(g, m); t.receiveShadow = true; t.frustumCulled = false; Motor.cena.add(t);
    const f = new PlaneGeometry(W * 5, H * 6); f.rotateX(-PI / 2); const o = new Mesh(f, m); o.position.y = -.35; o.frustumCulled = false; Motor.cena.add(o);
  }
  function nuvens() {
    const g = new PlaneGeometry(W * 1.6, H * 1.7); g.rotateX(-PI / 2); const m = T.mNuv = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: { uRuido: Motor.u.uRuido, uT: Motor.u.uT, uNoite: Motor.u.uNoite, uDirSol: Motor.u.uDirSol, uSol: Motor.u.uSol, uMeio: Motor.u.uMeio, uAlfa: { value: 1 } },
      vertexShader: "varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }",
      fragmentShader: `varying vec3 vP; uniform sampler2D uRuido; uniform float uT,uNoite,uAlfa; uniform vec3 uDirSol,uSol,uMeio; ${NUV} void main(){ vec2 p=vP.xz; float a=nuv(p); if(a<.01) discard; float s=nuv(p+uDirSol.xz*9.); vec3 c=mix(vec3(1.02,1.01,1.),vec3(.62,.72,.84),clamp(s*.75-a*.2,0.,1.)); c=mix(c,c*vec3(.20,.26,.46),uNoite); float b=smoothstep(.5,.36,abs(p.x/${(W * 1.6).toFixed(1)}))*smoothstep(.5,.36,abs(p.y/${(H * 1.7).toFixed(1)})); gl_FragColor=vec4(c,a*.74*uAlfa*b); }` });
    const n = T.nuv = new Mesh(g, m); n.position.y = 34; n.renderOrder = 7; n.frustumCulled = false; Motor.cena.add(n);
  }

  /* ---- fronteiras ---- */
  function fronteiras() {
    const seg = (l, dy) => { const P = []; l.forEach(f => { for (let i = 0; i + 3 < f.length; i += 2) { const n = Math.max(1, Math.ceil(Math.hypot(f[i + 2] - f[i], f[i + 3] - f[i + 1]) / 2.4)); for (let k = 0; k < n; k++) for (const u of [k / n, (k + 1) / n]) { const x = f[i] + (f[i + 2] - f[i]) * u, z = f[i + 1] + (f[i + 3] - f[i + 1]) * u; P.push(x, T.h(x, z) + dy, z); } } }); const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(P), 3)); return g; };
    const linha = (l, cor, op, dy) => { const o = new Line(seg(l, dy), new LineBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false })); o.isLineSegments = true; o.frustumCulled = false; o.renderOrder = 2; Motor.cena.add(o); return o; };
    T.fronteira = linha(GEO.front, "#fff6dc", .5, .22); T.divisa = linha(GEO.est, "#ffffff", .5, .22);
    /* contorno do Brasil e da Bahia: fita que mantém a espessura na tela */
    const fita = (f, cor, k) => { const n = f.length / 2, P = [], N = [], I = []; for (let i = 0; i < n; i++) { const a = (i + n - 1) % n, b = (i + 1) % n; let dx = f[b * 2] - f[a * 2], dz = f[b * 2 + 1] - f[a * 2 + 1]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; const x = f[i * 2], z = f[i * 2 + 1], y = Math.max(.1, T.h(x, z)) + .3; for (const s of [-1, 1]) { P.push(x, y, z); N.push(-dz * s, s, dx * s); } const q = i * 2, r = b * 2; if (i < n - 1) I.push(q, r, q + 1, q + 1, r, r + 1); } const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(P), 3)); g.setAttribute("lado", new BufferAttribute(new Float32Array(N), 3)); g.setIndex(I);
      const m = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: { uL: { value: 1 }, uCor: { value: new Color(cor) }, uA: { value: 1 }, uT: Motor.u.uT }, vertexShader: "attribute vec3 lado; uniform float uL; varying float v; void main(){ v=lado.y; vec3 p=position+vec3(lado.x,0.,lado.z)*uL; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }", fragmentShader: "uniform vec3 uCor; uniform float uA; varying float v; void main(){ float a=1.-smoothstep(.45,1.,abs(v)); gl_FragColor=vec4(uCor*1.5,a*uA); }" });
      const o = new Mesh(g, m); o.frustumCulled = false; o.renderOrder = 3; o.k = k; Motor.cena.add(o); return o; };
    T.fitas = [fita(GEO.brasil, "#ffd23f", .0028), fita(GEO.bahia, "#ff5a43", .0021)];
  }

  /* ---- prédios com janelas que acendem ---- */
  function matPredio() {
    const m = new MeshStandardMaterial({ roughness: .55, metalness: .05 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { uNoite: Motor.u.uNoite, uPerto: Motor.u.uPerto, uRuido: Motor.u.uRuido });
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uPerto; varying vec3 vO,vW; flat varying vec3 vNo,vEs; flat varying float vId;").replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed*=smoothstep(uPerto*.96,uPerto*1.12+.01,distance((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz,cameraPosition)); vEs=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vO=(position+vec3(.5,0.,.5))*vEs; vNo=normal; vId=fract(sin(instanceMatrix[3].x*12.9898+instanceMatrix[3].z*78.233)*43758.5); vW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
        varying vec3 vO,vW; flat varying vec3 vNo,vEs; flat varying float vId; uniform float uNoite; uniform sampler2D uRuido; float jan,rugo; vec3 dentro;
        float hp(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }`)
      /* fachada: andares, caixilhos, varandas e, atrás do vidro, um cômodo em perspectiva */
      .replace("#include <color_fragment>", `#include <color_fragment>
        jan=0.; rugo=.78; dentro=vec3(0.); vec3 par=diffuseColor.rgb; float luzb=0.;
        if(abs(vNo.y)<.5){
          bool lx=abs(vNo.x)>.5; float LW=lx?vEs.z:vEs.x, u=lx?vO.z:vO.x, H=vEs.y-.25, y=vO.y-.25; float tipo=vId<.34?0.:vId<.72?1.:2., cw0=tipo<.5?.24:.31, ch=tipo<.5?.33:.36;
          float n=max(2.,floor((LW-.10)/cw0)), cw=(LW-.10)/n, terreo=.46; vec2 f=vec2((u-.05)/cw,(y-terreo)/ch); vec2 c=floor(f), k=fract(f); float topo=floor((H-terreo-.10)/ch); bool vale=u>.05&&u<LW-.05&&c.y>=0.&&c.y<topo;
          float fw=max(fwidth(u)/cw,fwidth(y)/ch), longe=smoothstep(.22,.75,fw), h=hp(c+floor(vId*977.)+(lx?31.:0.)+(vNo.x+vNo.z)*7.); vec4 bx=tipo<.5?vec4(.035,.965,.10,.93):tipo<1.5?vec4(.17,.83,.20,.84):vec4(.24,.76,.22,.82); float a=fw*.6;
          float ja=smoothstep(bx.x-a,bx.x+a,k.x)*smoothstep(bx.y+a,bx.y-a,k.x)*smoothstep(bx.z-a,bx.z+a,k.y)*smoothstep(bx.w+a,bx.w-a,k.y)*(vale?1.:0.);
          par*=.90+.16*texture2D(uRuido,vec2(u,y)*.8).r; if(tipo>1.5){ float ti=fract(y/.045), jx=fract(u/.13+mod(floor(y/.045),2.)*.5), pf=smoothstep(.02,.006,fwidth(y)); par*=mix(1.,(smoothstep(.0,.16,ti))*(.55+.45*smoothstep(0.,.08,jx))*.25+.80+.10*hp(vec2(floor(u/.13+mod(floor(y/.045),2.)*.5),floor(y/.045))),pf); }
          if(vale){ float fr=smoothstep(.028+a,.0,min(min(abs(k.x-bx.x),abs(k.x-bx.y))*cw/ch,min(abs(k.y-bx.z),abs(k.y-bx.w)))); par=mix(par,tipo<.5?vec3(.20,.24,.27):mix(par*1.25,vec3(.95),.5),fr*(1.-longe)*step(ja,.99)); par*=1.-.30*smoothstep(.10,.0,abs(k.y-bx.z+.04))*step(bx.x-.03,k.x)*step(k.x,bx.y+.03)*(1.-longe); }
          if(tipo>.5&&tipo<1.5&&vale&&hp(vec2(c.x+3.,floor(vId*91.)))>.45){ float g=step(k.y,.36)*step(.06,k.x)*step(k.x,.94); float bal=smoothstep(.3,.7,sin(k.x*56.))*.5+.5; vec3 cb=mix(vec3(.86),par*.7,step(k.y,.10)); par=mix(par,cb*mix(bal,1.,step(.31,k.y)+step(k.y,.10)),g*(1.-longe)); ja*=1.-g*(1.-longe)*mix(bal,1.,step(.31,k.y)+step(k.y,.10)); }
          if(y<terreo){ float nl=max(1.,floor(LW/.55)), q=fract(u/LW*nl), il=floor(u/LW*nl); float vit=step(.09,q)*step(q,.91)*step(.05,y)*step(y,.32); par=mix(par*.75,vec3(.10,.14,.17),0.); vec3 ct=mix(vec3(.86,.22,.18),vec3(.12,.46,.72),step(.5,hp(vec2(il,vId*50.)))); ct=mix(ct,vec3(.95,.72,.16),step(.75,hp(vec2(il+9.,vId*70.)))); par=mix(par,mix(ct,vec3(.95),step(.5,fract(q*7.))*step(.5,vId)),step(.32,y)*step(y,.41)*step(.05,q)*step(q,.95)); ja=vit; k=vec2(q,y/.4); c=vec2(il,-1.); luzb=.9; h=.9; ch=.4; cw=LW/nl; longe=smoothstep(.2,.7,fwidth(u)/cw); }
          if(y>H-.10) par*=1.10;
          jan=ja; if(jan>.001){
            vec3 dir=normalize(vW-cameraPosition); vec3 l=lx?vec3(dir.z,dir.y,-dir.x*vNo.x):vec3(dir.x,dir.y,-dir.z*vNo.z); l=vec3(l.x/cw,l.y/ch,max(l.z,.05)/.42); vec3 o=vec3(k,0.), iv=1./(l+vec3(1e-5)); vec3 tt=max(-o*iv,(1.-o)*iv); float t=min(min(tt.x,tt.y),tt.z); vec3 q=o+l*t; vec3 pc=mix(mix(vec3(.86,.78,.64),vec3(.62,.74,.78),step(.4,h)),vec3(.80,.56,.46),step(.8,h));
            vec3 co=tt.z<=min(tt.x,tt.y)?pc*(1.-.35*step(.30,q.x)*step(q.x,.72)*step(q.y,.42)):tt.y<tt.x?(l.y>0.?vec3(.92):vec3(.42,.30,.20)):pc*.72; co*=1.-.55*clamp(q.z,0.,1.); float per=step(1.-.55*fract(h*7.3)*step(.45,h),k.y); co=mix(co,mix(vec3(.92,.90,.84),pc,.2)*(.85+.15*sin(k.y*70.)),per*(luzb>0.?0.:1.)); float ac=max(luzb,step(.52,h)); vec3 cl=mix(vec3(1.,.70,.36),vec3(.78,.90,1.),step(.82,fract(h*17.))); dentro=co*mix(vec3(.30)*(1.-.35*smoothstep(.5,1.,k.y)),cl*ac*1.55+.015,uNoite); vec3 md=mix(vec3(.10,.17,.23),mix(vec3(.02),cl*.62,ac),uNoite); dentro=mix(dentro,mix(md,vec3(.09,.15,.20)+cl*.30*uNoite,.5),longe); par=mix(par,vec3(.03,.055,.075),jan); rugo=mix(rugo,.05,jan); }
          par*=mix(.72,1.,smoothstep(0.,.8,y));
        } else { vec2 e=min(vO.xz,vEs.xz-vO.xz); float b=min(e.x,e.y); par=mix(vec3(.50,.52,.53)*(.8+.4*texture2D(uRuido,vO.xz*2.).r),par,step(b,.07)); par*=1.-.35*smoothstep(.16,.07,b)*step(.07,b); }
        diffuseColor.rgb=par;`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=rugo;")
      .replace("#include <emissivemap_fragment>", `totalEmissiveRadiance+=dentro*jan*(1.-.6*pow(1.-abs(dot(normalize(vViewPosition),normal)),3.));
        #ifdef ENVMAP_TYPE_CUBE_UV
        { vec3 V=normalize(vViewPosition); float fz=.10+.75*pow(1.-abs(dot(V,normal)),3.); vec3 R=inverseTransformDirection(reflect(-V,normalize(normal+(vId-.5)*.05)),viewMatrix); totalEmissiveRadiance+=textureCubeUV(envMap,R,.06).rgb*jan*fz*.8*envMapIntensity; }
        #endif`); };
    m.customProgramCacheKey = () => "predio"; return m;
  }
  /* coberturas: casa de máquinas, caixa-d'água, ar-condicionado e antena em cima dos prédios de perto */
  function coberturas(b) { const mat = Kit.material({ mata: 1 }), M = [p => p.cx(.46, .26, .40, "#d9dcdc", { b: .02, r: .8 }).cx(.40, .03, .34, "#8f999d", { y: .26, b: .01 }).cx(.10, .18, .02, "#4a5a63", { x: .08, z: .2, b: 0 }), p => { p.cl(.17, .17, .26, "#7fa8c9", { y: .10, n: 16, r: .6 }).cl(.05, .18, .06, "#5f8bb0", { y: .36, n: 16 }); [[-.1, -.1], [.1, -.1], [-.1, .1], [.1, .1]].forEach(([x, z]) => p.cx(.03, .12, .03, "grafite", { x, z, b: 0 })); }, p => { [0, .24].forEach(x => p.cx(.20, .14, .20, "#c9d0d2", { x: x - .12, b: .01, r: .5 }).cl(.07, .07, .02, "grafite", { x: x - .12, y: .14, n: 12 })); }, p => p.cl(.012, .018, 1.1, "#8d989c", { n: 6 }).cx(.26, .012, .012, "#8d989c", { y: .7, b: 0 }).cx(.18, .012, .012, "#8d989c", { y: .86, b: 0 }).es(.03, "verm", { y: 1.12, l: 4, n: 6 })], dm = new Object3D(), L = M.map(() => []);
    b.forEach(([x, z, w, h, d], i) => { const y = T.h(x, z) + h; L[0].push([x - w * .18, y, z - d * .15, i]); L[i % 2 ? 1 : 2].push([x + w * .24, y, z + d * .20, i]); if (h > 6 || i % 5 === 0) L[3].push([x - w * .2, y + .28, z - d * .1, i]); });
    T.cob = L.map((l, i) => { const q = new Peca(); M[i](q); const m = new InstancedMesh(q.fim(mat).children[0].geometry, mat, Math.max(1, l.length)); l.forEach(([x, y, z, k], j) => { dm.position.set(x, y, z); dm.rotation.y = (k % 4) * PI / 2; dm.scale.setScalar(.85 + (k % 3) * .15); dm.updateMatrix(); m.setMatrixAt(j, dm.matrix); }); m.count = l.length; m.receiveShadow = true; m.frustumCulled = false; Motor.cena.add(m); return m; }); }
  const CORP = ["#f4efe4", "#f0d3ae", "#dfe9ec", "#f3c9b4", "#cfe3da", "#f2dfa4", "#cfd8ea", "#b9c6cf"];
  function cidades(paradas) {
    const l = []; const longe = (x, z, r) => paradas.every(p => Math.hypot(x - p.pos.x, z - p.pos.z) > r) && T.chatos.every(q => Math.hypot(x - q.x, z - q.z) > r - 1);
    const alvo = Motor.nivel < 2 ? 900 : 2300; for (let t = 0; t < 90000 && l.length < alvo; t++) { const x = entre(-W / 2, W / 2), z = entre(-H / 2, H / 2), v = T.luz(x, z); if (rnd() > v * 1.3 || T.costa(x, z) < .5 || !longe(x, z, 12.6)) continue; const s = entre(.5, 1.05), h = .4 + v * v * entre(.6, 3.6); l.push([x, z, s, h, s * entre(.8, 1.2)]); }
    T.nCid = l.length;
    /* bairro de cada parada */
    const b = []; paradas.forEach(p => { const e = p.vila || {}, [a, z] = e.alt || [1, 4]; for (let t = 0, n = 0; t < 420 && n < (e.n ?? 46); t++) { const g = entre(0, 2 * PI), r = entre(13.4, 27), x = p.pos.x + S(g) * r, q = p.pos.z + C(g) * r; if (T.costa(x, q) < .9 || !longe(x, q, 12.8) || b.some(k => Math.abs(k[0] - x) < 2.1 && Math.abs(k[1] - q) < 2.1)) continue; n++; b.push([x, q, entre(1.1, 1.9), entre(a, z) * (r < 18 ? .7 : 1), entre(1.1, 1.9), 1]); } });
    const todos = [...l, ...b], g = new BoxGeometry(1, 1, 1); g.translate(0, .5, 0); const m = matPredio(), dm = new Object3D();
    const faz = lista => { const M = new InstancedMesh(g, m, lista.length); lista.forEach(([x, z, w, h, d, pt], i) => { dm.position.set(x, T.h(x, z) - .25, z); dm.scale.set(w, h + .25, d); dm.rotation.y = pt ? 0 : 0; dm.updateMatrix(); M.setMatrixAt(i, dm.matrix); M.setColorAt(i, new Color(CORP[(i * 5 + (i >> 3)) % CORP.length])); }); M.castShadow = M.receiveShadow = true; M.frustumCulled = false; Motor.cena.add(M); return M; };
    T.cid = faz(l); T.vilas = faz(b); coberturas(b); return b;
  }

  /* ---- árvores ---- */
  const folhaPalma = () => Flora.fronde(1.9, 10);
  T.coqueiro = (p, o = {}) => { const { x = 0, y = 0, z = 0, h = 4.6, s = 0 } = o, cx = x + S(s * 2.3) * .8, cz = z + C(s * 2.3) * .5; p.tb([[x, y - .3, z], [x + (cx - x) * .2, y + h * .4, z + (cz - z) * .2], [x + (cx - x) * .62, y + h * .78, z + (cz - z) * .62], [cx, y + h, cz]], .11, "#8a6a4a", { seg: 9, r: .9, tex: 1 }); for (let i = 0; i < 4; i++) p.es(.11, i % 2 ? "#6a8a2f" : "#8a6a36", { x: cx + S(i * 1.6) * .15, y: y + h - .12, z: cz + C(i * 1.6) * .15, n: 8 }); for (let i = 0; i < 12; i++) p.poe(folhaPalma(), i % 3 ? (i % 2 ? "#3f9a35" : "#2b8038") : "#7fb53c", { x: cx, y: y + h, z: cz, ry: i * 137.5 + s * 40, rz: [16, -4, -18][i % 3], s: .92 + (i % 3) * .10, r: .65, tex: 0 }); return p; };
  function mata(paradas, predios) {
    const l = { palma: [], copa: [], pinho: [], seca: [] };
    paradas.forEach(p => { const e = p.vila || {}, k = e.arv || "copa"; for (let t = 0, n = 0; t < 500 && n < (e.na ?? 42); t++) { const g = entre(0, 2 * PI), r = entre(12.2, 27), x = p.pos.x + S(g) * r, z = p.pos.z + C(g) * r; if (T.costa(x, z) < .5 || paradas.some(q => Math.hypot(x - q.pos.x, z - q.pos.z) < 11.8) || predios.some(q => Math.abs(q[0] - x) < 1.6 && Math.abs(q[1] - z) < 1.6)) continue; n++; l[k].push([x, z, entre(.55, 1)]); } });
    if (Motor.nivel > 1) for (let t = 0, n = 0; t < 9000 && n < 700; t++) { const x = entre(-125, 250), z = entre(-60, 130), [k, a] = z < -10 ? ["pinho", .8] : ["copa", 1]; if (T.costa(x, z) < 1.2 || T.luz(x, z) > .02 || paradas.some(q => Math.hypot(x - q.pos.x, z - q.pos.z) < 13)) continue; n++; l[k].push([x, z, entre(.5, .9) * a]); }
    for (const k in l) l[k].forEach(([x, z, s]) => Flora.planta(k, x, T.h(x, z) - .05, z, s)); Flora.liga();
  }

  /* ---- navios ---- */
  const CONT = ["#d8392b", "#1f6fc4", "#f2a516", "#2c9a55", "#e8e4d8", "#7a3fb0", "#e8662a", "#12858a"];
  T.navio = (p, casco = "#1d3557", n = 0) => {
    const f = [[-4, 0], [3.1, 0], [4.7, .95], [-4.1, .95]]; p.ex(f, 1.5, casco, { b: .05, r: .5 }).ex([[-3.9, -.25], [3, -.25], [3.2, .06], [-3.95, .06]], 1.42, "#b3362c", { b: .03 }).cx(8.2, .09, 1.5, "#c9ced2", { x: .1, y: .95, b: .02 });
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { const h = 1 + ((i * 7 + j * 5 + n * 3) % 3); for (let k = 0; k < h; k++) p.cx(.68, .36, .44, CONT[(i * 3 + j * 5 + k * 2 + n) % 8], { x: -2.15 + i * .72, y: 1.04 + k * .37, z: (j - 1) * .47, b: .015, r: .6 }); }
    p.cx(.8, 1.9, 1.3, "branco", { x: -3.2, y: 1, b: .05 }).cx(.9, .34, 1.5, "#17384a", { x: -3.15, y: 2.5, b: .03, r: .1, l: .4 }).cx(1, .1, 1.7, "branco", { x: -3.2, y: 2.9, b: .02 }).cl(.2, .24, .8, "#e0552b", { x: -3.75, y: 1.6, n: 12 }).cl(.04, .05, 1, "cinza", { x: 3.7, y: .95, n: 6 }).es(.09, "verm", { x: 3.7, y: 2, l: 4, n: 6 }); return p; };
  const ROTAS = [ /* longitude e latitude, como nas rotas de verdade */
    [[-39, -14], [-34, -24], [-28, -35], [-12, -39], [17, -37], [35, -36], [60, -22], [90, -3], [96.5, 6.5]], [[104, 1], [108, 8], [113, 17], [119.5, 22.5], [123, 29]], [[-38, -13.5], [-33, -7], [-27, 8], [-20, 25], [-13, 40], [-6, 48.5], [0, 50.2]], [[-38, -13], [-34, -5], [-45, 8], [-62, 25], [-72, 38]], [[-47, -25.5], [-50, -29], [-54, -35.5]], [[-6, 49], [-20, 49], [-45, 44], [-68, 40.5]],
    [[-9, 38], [-5.6, 36], [5, 38], [12, 37], [22, 34.5], [31.5, 32]], [[33.5, 28], [38, 20], [43.3, 12.5], [52, 13], [65, 12], [78, 6], [88, 5.5], [96, 6]], [[56, 25.5], [62, 21], [72, 10], [80, 5]], [[-79, 7], [-88, 9], [-105, 16], [-118, 31], [-126, 44], [-126, 48]], [[-73, 38], [-74, 30], [-75, 20], [-79.5, 10]], [[166, -40], [155, -36], [152, -24], [146, -11], [130, -9], [118, -6], [107, -3]], [[-38, -15.5], [-33, -20], [-31, -26]], [[-5, -24], [4, -29], [12, -35]]];
  function navios() {
    const mat = T.matNav = Kit.material(), mod = ["#1d3557", "#7a2230", "#14523f"].map((c, i) => { const p = new Peca(); T.navio(p, c, i); return p.fim(mat); });
    const gw = new PlaneGeometry(9, 2.6, 12, 1); gw.rotateX(-PI / 2); gw.translate(-8, .06, 0); const mw = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: Motor.u.uT, uRuido: Motor.u.uRuido }, vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying vec2 v; uniform float uT; uniform sampler2D uRuido; void main(){ float x=v.x, y=abs(v.y-.5)*2.; float e=smoothstep(.18,.0,abs(y-(.95-x*.8)))*.75+smoothstep(.35,.0,y)*.6; float n=texture2D(uRuido,vec2(v.x*1.3-uT*.12,v.y*.7)).r; gl_FragColor=vec4(vec3(.93,.98,1.),e*x*x*smoothstep(.25,.75,n+.18)*.85); }" });
    ROTAS.forEach((r, i) => { const c = new CatmullRomCurve3(r.map(([lo, la]) => { const [x, z] = T.P(lo, la); return new Vector3(x, 0, z); }), false, "centripetal"), L = c.getLength(), n = Math.max(1, Math.round(L / 62)); T.rotas.push({ c, L }); for (let k = 0; k < n; k++) { const g = new Group(), m = mod[(i + k) % 3].clone(); g.add(m); const w = new Mesh(gw, mw); w.renderOrder = 2; g.add(w); Motor.cena.add(g); NAV.push({ g, c, L, t: (k + .3 + (i % 3) * .2) / n, ida: (i + k) % 2 ? 1 : -1, v: 1.5 + (k % 3) * .3 }); } });
  }
  const NAV = T.frota = [], _a = new Vector3(), _b = new Vector3();
  function passoNavios(dt, t) {
    const e = 1 + (T.esc - 1) * .5, q = Camera.centro; NAV.forEach((n, i) => { if (!Motor.calmo) n.t = (n.t + n.ida * n.v * dt / n.L * (1 + e * .12) + 1) % 1; n.c.getPointAt(n.t, _a); n.c.getTangentAt(n.t, _b); const s = Math.min(1, Math.min(n.t, 1 - n.t) * 14) * .8 * e; n.g.visible = s > .05; n.g.position.set(_a.x, .02 + (Motor.calmo ? 0 : S(t * .9 + i) * .03), _a.z); n.g.scale.setScalar(Math.max(.01, s)); n.g.rotation.y = Math.atan2(-_b.z * n.ida, _b.x * n.ida); n.g.rotation.z = Motor.calmo ? 0 : S(t * .8 + i * 2) * .012; if (e < 2 && Math.hypot(_a.x - q.x, _a.z - q.z) < 11 && Camera.m.dist.x < 60) n.g.visible = false; });
  }

  /* ---- aviões ---- */
  const VOO = [[[-46, -23], [2, 47]], [[-73, 41], [-1, 51]], [[55, 25], [104, 1.5]], [[139, 35], [151, -33]], [[-46, -22], [-80, 26]], [[-118, 34], [-75, 41]], [[-38, -12], [-9, 39]]], AV = [];
  function avioes() {
    const mat = T.matNav, p = new Peca(); Veic.jato(p, "azul", { s: 1.5 }); const mod = p.fim(mat), g0 = new PlaneGeometry(16, .5, 1, 1); g0.rotateX(-PI / 2); g0.translate(-10, 0, 0); const mr = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying vec2 v; void main(){ float y=abs(abs(v.y-.5)-.28); gl_FragColor=vec4(1.,1.,1.,smoothstep(.16,.0,y)*v.x*v.x*.65); }" });
    VOO.forEach(([a, b], i) => { const [ax, az] = T.P(...a), [bx, bz] = T.P(...b), L = Math.hypot(bx - ax, bz - az), c = new QuadraticBezierCurve3(new Vector3(ax, 3, az), new Vector3((ax + bx) / 2, 22 + L * .1, (az + bz) / 2 - L * .1), new Vector3(bx, 3, bz)), g = new Group(); g.add(mod.clone()); const r = new Mesh(g0, mr); r.renderOrder = 8; g.add(r); Motor.cena.add(g); AV.push({ g, c, L, t: i / VOO.length, v: 5.4 }); });
  }
  function passoAvioes(dt) { const e = T.esc; AV.forEach(n => { if (!Motor.calmo) n.t = (n.t + n.v * dt / n.L) % 1; n.c.getPointAt(n.t, _a); n.c.getTangentAt(n.t, _b); n.g.position.copy(_a); n.g.rotation.set(0, Math.atan2(-_b.z, _b.x), Math.asin(MathUtils.clamp(_b.y, -1, 1)), "YXZ"); n.g.scale.setScalar(Math.max(.01, Math.min(1, Math.min(n.t, 1 - n.t) * 12)) * .55 * e); n.g.visible = Camera.m.dist.x > 90; }); }

  /* ---- arcos: fluxo de mercadoria ou de dinheiro entre dois pontos ---- */
  T.arco = (a, b, cor, o = {}) => {
    const L = Math.hypot(b.x - a.x, b.z - a.z), m = a.clone().add(b).multiplyScalar(.5); m.y += o.alt ?? L * .3; m.z += o.lado || 0; const c = new QuadraticBezierCurve3(a, m, b), g = new TubeGeometry(c, 60, 1, 8), u = { uT: Motor.u.uT, uCor: { value: new Color(cor) }, uA: { value: 0 }, uR: { value: o.r || .5 }, uN: { value: o.n || Math.max(3, L / 14) }, uV: { value: o.v ?? .5 } };
    const w = new Mesh(g, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: "uniform float uR; varying float x; varying vec3 n,w; void main(){ x=uv.x; vec3 p=position; vec3 c=position-normal; p=c+normal*uR; n=normalize(normalMatrix*normal); vec4 q=modelViewMatrix*vec4(p,1.); w=normalize(-q.xyz); gl_Position=projectionMatrix*q; }", fragmentShader: "uniform vec3 uCor; uniform float uT,uA,uN,uV; varying float x; varying vec3 n,w; void main(){ float f=fract(x*uN-uT*uV); float s=smoothstep(.0,.14,f)*smoothstep(.72,.5,f); float b=smoothstep(0.,.03,x)*smoothstep(1.,.97,x); float r=.55+.45*abs(dot(n,w)); gl_FragColor=vec4(uCor*(.55+s*1.6)*r,(.22+.78*s)*b*uA); }" }));
    w.renderOrder = 9; w.frustumCulled = false; w.visible = false; Motor.cena.add(w); return { w, c, u, L, alvo: 0, cor };
  };

  T.monta = async (paradas, avanca) => {
    await T.carrega(); await avanca(.12); T.esc = 1;
    paradas.forEach(p => { p.pos.y = Math.max(.55, le(ALT, GEO.nx, GEO.nz, p.pos.x, p.pos.z) + .75); T.chatos.push({ x: p.pos.x, z: p.pos.z, r: 11.2, y: p.pos.y - .5 }); });
    chao(); await avanca(.2); fronteiras(); nuvens(); await avanca(.24); const b = cidades(paradas); mata(paradas, b); await avanca(.3); navios(); avioes(); await avanca(.34);
    Motor.passos.push((dt, t) => {
      const d = Camera.m.dist.x, longe = suave(110, 560, d); T.esc = 1 + longe * 4.2; T.mNuv.uniforms.uAlfa.value = suave(150, 420, d); T.nuv.visible = d > 150; T.cid.visible = d < 520; T.vilas.visible = d < 460; T.cob.forEach(m => { m.visible = d < 150; });
      T.fitas.forEach(f => { f.material.uniforms.uL.value = Math.max(.06, d * f.k); f.material.uniforms.uA.value = suave(60, 150, d); f.visible = d > 60; }); T.fronteira.material.opacity = .16 + .4 * suave(60, 260, d); T.divisa.visible = d < 520 && d > 60; T.divisa.material.opacity = .42 * suave(60, 140, d);
      passoNavios(dt, t); passoAvioes(dt);
    });
  };
  T.suave = suave; T.entre = entre; T.rnd = rnd; return T;
})();
