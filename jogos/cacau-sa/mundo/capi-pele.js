/* A pele da Capi: pelo em camadas, couro do focinho e das patas, tecido do colete e do boné, olhos com íris. Tudo desenhado no espaço de repouso do corpo, sem depender de textura esticada. */
window.CapiPele = (() => {
  const { MeshStandardMaterial, MeshDepthMaterial, RGBADepthPacking, SkinnedMesh, InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, CanvasTexture, SRGBColorSpace, Vector3 } = T3;
  const RUIDO = `
    float hs(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
    float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }
    vec3 ondula(vec3 n, float h, float k){ vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition); vec3 a=cross(dy,n), b=cross(n,dx); float d=dot(dx,a); vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b); return normalize(abs(d)*n-k*g); }`;
  const VERT = s => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aC,aX; varying vec4 vC,vX; varying vec3 vR,vNR;").replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nvC=vec4(aC.rgb*aC.rgb,aC.a); vX=aX; vR=position; vNR=normal;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vC,vX; varying vec3 vR,vNR;" + RUIDO).replace("#include <aomap_fragment>", "{ vec3 dc=max(diffuseColor.rgb,vec3(.004)), li=reflectedLight.indirectDiffuse/dc; reflectedLight.indirectDiffuse=dc*mix(li,vec3(dot(li,vec3(.3,.5,.2)))*vec3(1.04,1.,.95),.75); } reflectedLight.indirectDiffuse*=vC.a; reflectedLight.indirectSpecular*=vC.a*vC.a; reflectedLight.directDiffuse*=mix(1.,vC.a,.45);"); };

  /* estampas: bordado do boné, costas do colete e crachá */
  function estampas() {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d"), f = (t, x, y, h, cor, p = 800, larg) => { g.font = `${p} ${h}px "Barlow Semi Condensed","Arial Narrow",sans-serif`; g.fillStyle = cor; g.fillText(t, x, y, larg); };
    g.textAlign = "center"; g.textBaseline = "middle"; g.clearRect(0, 0, 1024, 512);
    f("D = C", 256, 130, 150, "#ffffff"); f("CACAU S.A.", 256, 330, 104, "#ffffff"); f("CONTABILIDADE", 256, 440, 52, "#ffffff", 700, 470);
    g.fillStyle = "#fbf8f0"; g.fillRect(512, 0, 512, 512); g.fillStyle = "#1c7fe0"; g.fillRect(512, 0, 512, 110); f("MACRO MÚNDI", 768, 60, 66, "#fff"); g.fillStyle = "#cfe5f5"; g.fillRect(552, 140, 190, 230); g.fillStyle = "#9c5c2e"; g.beginPath(); g.ellipse(647, 280, 62, 70, 0, 0, 7); g.fill(); g.fillStyle = "#6b3d25"; g.beginPath(); g.ellipse(647, 312, 40, 34, 0, 0, 7); g.fill(); g.fillStyle = "#1c7fe0"; g.beginPath(); g.ellipse(647, 222, 64, 40, 0, Math.PI, 0); g.fill(); g.fillRect(583, 218, 128, 14); g.fillStyle = "#1a100b"; [[622, 266], [672, 266]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); });
    g.textAlign = "left"; f("CAPI", 772, 190, 92, "#13262d", 800, 230); f("economista", 772, 262, 50, "#13262d", 600, 230); g.fillStyle = "#9fb1b5"; [310, 344].forEach((y, i) => g.fillRect(772, y, i ? 150 : 210, 14)); g.fillStyle = "#13262d"; for (let i = 0, x = 560; x < 976; i++) { const w = 3 + (i * 7 % 5) * 2; g.fillRect(x, 410, w, 70); x += w + 4 + (i * 5 % 3) * 3; }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
  }

  function roupa(u) {
    const m = new MeshStandardMaterial({ roughness: .8, metalness: 0 }); m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u); VERT(s); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D tEst; uniform float uLamp; float rel,brilho,refl;")
        .replace("#include <color_fragment>", `
          float tp=vX.x*255.; vec3 c=vC.rgb; rel=0.; brilho=.82; refl=0.; float px=length(fwidth(vR)); float fio=1.-smoothstep(.0011,.0030,px); vec3 an=abs(vNR); vec2 uv=an.z>an.x&&an.z>an.y?vR.xy:an.x>an.y?vR.zy:vR.xz;
          if(tp<1.5){                                             // colete: sarja, costura e faixas refletivas
            float ax=abs(vR.x), y=vR.y; float t=sin((uv.x+uv.y)*620.)*.5+.5; rel+=t*.00035*fio; c*=mix(1.,.86+.2*t,fio); c*=.93+.14*vn(vR*9.);
            float fh=smoothstep(.030+px,.030,abs(y-.952)), fv=smoothstep(.026+px,.026,abs(ax-.225))*step(.982,y); float bv=max(fh,fv); float nu=max(smoothstep(.0135+px,.0135,abs(y-.952)),smoothstep(.0115+px,.0115,abs(ax-.225))*step(.982,y));
            if(vNR.z>0.&&y>1.01&&vR.x<-.14&&vR.x>-.285&&y<1.14) bv=nu=0.; c=mix(c,vec3(.80,.98,.10),bv); c=mix(c,vec3(.72,.76,.78),nu*bv); refl=bv*mix(.35,1.,nu); brilho=mix(brilho,.35,bv); rel+=bv*.0016; float col=(sin(uv.x*900.)*sin(uv.y*900.))*.5+.5; c*=mix(1.,.90+.12*col,nu*fio);
            float pt=min(abs(abs(y-.952)-.036),y>.982?abs(abs(ax-.225)-.032):9.); float ps=smoothstep(.0028,.0012,pt)*step(.35,fract((uv.x+uv.y)*42.)); c=mix(c,c*.55+.12,ps*fio); rel+=ps*.0008*fio;
            if(vNR.z<-.15){ vec2 q=vec2(.5-vR.x/.52,(y-1.055)/.30); q=vec2(q.x*.5,.02+q.y*.46); if(q.x>.01&&q.x<.49&&q.y>.02&&q.y<.47){ vec4 e=texture2D(tEst,q); c=mix(c,vec3(.95),e.a); rel+=e.a*.0012; } }
          } else if(tp<2.5){ float r=sin((uv.x+uv.y*.3)*420.); rel+=r*.0007*fio; brilho=.75; }
          else if(tp<3.5){ float d=sin(vR.y*520.); rel+=d*.0012*fio; c*=.75+.35*smoothstep(-.4,.4,d); brilho=.28; }
          else if(tp<4.5){ if(vNR.z>.5){ vec2 q=vec2((vR.x+.066)/.132,(vR.y-.837)/.176); c=texture2D(tEst,vec2(.5+q.x*.5,q.y)).rgb; } brilho=.12; }
          else if(tp<5.5){                                        // boné: gomos pespontados e bordado
            vec3 l=vR-vec3(0.,1.955,-.035); float a9=.157; l=vec3(l.x,l.y*cos(a9)-l.z*sin(a9),l.y*sin(a9)+l.z*cos(a9)); float t=sin((uv.x-uv.y)*560.)*.5+.5; rel+=t*.0003*fio; c*=mix(1.,.88+.16*t,fio)*(.92+.16*vn(vR*8.));
            if(l.y>.05){ float g=abs(fract(atan(l.x,l.z)/3.14159*3.)-.5)*2.; float la=(1.-g)*length(l.xz)*.52; float ps=smoothstep(.0035,.0015,abs(la-.012))*step(.35,fract(l.y*46.)); c=mix(c,vec3(.55,.75,.98),ps*.8*fio); rel+=ps*.001*fio; c*=1.-.35*smoothstep(.004,.0,la); vec2 b=l.xz; float ol=smoothstep(.011,.008,abs(length(vec2(abs(b.x)-.16,b.y+.06))-.0)); c=mix(c,vec3(.02,.07,.2),ol*.9);
              if(l.z>.12&&abs(l.x)<.15&&l.y<.205){ vec2 q=vec2((l.x+.135)/.27,(l.y-.058)/.135); if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ vec4 e=texture2D(tEst,vec2(.02+q.x*.46,.55+q.y*.42)); c=mix(c,vec3(.97,.97,.94),e.a); rel=mix(rel,.0016+.0004*sin(l.x*700.)*fio,smoothstep(.3,.9,e.a)); } } }
            else { float r=length(vec2(l.x/.92,l.z-.15)); float ps=smoothstep(.0028,.0012,abs(fract(r*24.)-.5)/24.)*step(.3,fract(atan(l.x,l.z-.15)*26.)); c=mix(c,vec3(.40,.62,.92),ps*.75*fio); rel+=ps*.0008*fio; } }
          else if(tp<6.5){ float t=sin(uv.x*300.+uv.y*300.); rel+=t*.0004*fio; brilho=.6; }
          else brilho=.18;
          diffuseColor.rgb=c;`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor=brilho;").replace("#include <metalnessmap_fragment>", "float metalnessFactor=(vX.x*255.>2.5&&vX.x*255.<3.5)?.85:0.;").replace("#include <normal_fragment_maps>", "normal=ondula(normal,rel,1.);")
        .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=diffuseColor.rgb*refl*(.10+.30*uLamp*.4)*pow(max(dot(normalize(vViewPosition),normal),0.),1.5);");
    }; m.customProgramCacheKey = () => "capi-roupa"; return m;
  }

  function rosto(u) {
    const m = new MeshStandardMaterial({ roughness: .5, metalness: 0 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, u); VERT(s); s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", "float tp=vX.x*255.; vec3 c=vC.rgb; diffuseColor.rgb=c;").replace("#include <roughnessmap_fragment>", "float roughnessFactor=tp<9.5?.62:tp<11.5?.16:.45;").replace("#include <normal_fragment_maps>", "if(tp<9.5) normal=ondula(normal,vn(vR*120.)*.0012,1.);"); }; m.customProgramCacheKey = () => "capi-rosto"; return m;
  }

  function olhos(u) {
    const m = new MeshStandardMaterial({ roughness: .06, metalness: 0, envMapIntensity: 1.5 }); m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u); VERT(s); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uPupila; uniform vec3 uDirSol;").replace("#include <color_fragment>", `
        vec3 l=normalize((vX.xyz*255.-128.)/127.); float r=acos(clamp(l.z,-1.,1.)), a=atan(l.y,l.x), fw=fwidth(r)*.9; vec3 br=mix(vec3(.52,.40,.31),vec3(.16,.075,.05),smoothstep(1.02,1.42,r));
        float fi=vn(vec3(cos(a)*7.,sin(a)*7.,r*3.))*.6+vn(vec3(cos(a)*19.,sin(a)*19.,r*2.))*.4; vec3 ir=mix(vec3(.050,.018,.007),vec3(.30,.125,.032),smoothstep(.25,.9,fi)*smoothstep(1.0,.55,r)); ir+=vec3(.42,.19,.045)*smoothstep(.05,-.95,l.y/max(.2,length(l.xy)))*smoothstep(1.02,.55,r)*.75; ir=mix(ir,vec3(.010,.005,.003),smoothstep(.80,1.0,r));
        vec3 c=mix(ir,br,smoothstep(1.02-fw,1.02+fw,r)); c=mix(vec3(.003),c,smoothstep(uPupila-fw,uPupila+fw,r)); diffuseColor.rgb=c;`)
        .replace("#include <emissivemap_fragment>", `vec3 vn2=normalize(normal); float b1=smoothstep(.985,.992,dot(vn2,normalize(vec3(-.36,.46,.81)))), b2=smoothstep(.994,.998,dot(vn2,normalize(vec3(.30,-.20,.93)))); totalEmissiveRadiance+=vec3(1.)*b1*1.15+vec3(.6,.75,.9)*b2*.5;`);
    }; m.customProgramCacheKey = () => "capi-olhos"; return m;
  }

  /* pelo: a base lisa e, por cima, camadas finas que deixam só os fios */
  const FIO = `vec3 an=abs(vNR); vec2 q=an.z>an.x&&an.z>an.y?vR.xy:an.x>an.y?vR.zy+7.:vR.xz+13.;`;
  function corpo(u, casca) {
    const m = new MeshStandardMaterial({ roughness: .78, metalness: 0 }); if (casca) { m.alphaToCoverage = true; m.transparent = false; }
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u); VERT(s);
      if (casca) s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aK; varying float vK; uniform float uT; uniform vec3 uVento;").replace("#include <begin_vertex>", `#include <begin_vertex>
          vK=aK; float L=aX.x*.07; float cb=smoothstep(1.40,1.55,position.y); vec3 pt=mix(vec3(0.,-1.,-.18),vec3(0.,.12,-1.),cb); pt+=uVento*(.35+.25*sin(uT*2.3+position.x*6.+position.y*5.)); pt-=normal*dot(pt,normal); transformed+=normal*L*aK*(1.-.28*aK)+pt*L*aK*aK*.78;`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${casca ? "varying float vK;" : ""}`).replace("#include <color_fragment>", `
        vec3 c=vC.rgb; float couro=vX.y; float man=vn(vR*14.)*.6+vn(vR*31.)*.4; c*=.78+.44*man; ${FIO}
        ${casca ? `q+=(vec2(vn(vR*38.),vn(vR*38.+9.))-.5)*.030; vec2 g=q*vec2(150.,128.); g.x+=.5*mod(floor(g.y),2.); vec2 ig=floor(g); float h1=hs(vec3(ig,1.)), h2=hs(vec3(ig,5.)); vec2 o=vec2(h2,hs(vec3(ig,9.)))*.5+.25; float d=length(fract(g)-o); float alto=.38+.62*h1; float raio=.52*pow(max(0.,1.-vK/alto),.55); float fw=max(fwidth(g.x),fwidth(g.y)); float a=smoothstep(raio+.16+fw*.35,raio-.10,d)*step(vK,alto); float longe=smoothstep(.55,1.5,fw); a=mix(a,clamp((alto-vK)*2.4,0.,1.),longe); if(vX.x<.004) a=0.; if(a<.06) discard; diffuseColor.a=a; c*=mix(.42,1.34,smoothstep(0.,.95,vK))*(.80+.42*h2); c=mix(c,c*vec3(1.22,1.10,.92)+.02,smoothstep(.6,1.,vK)*.5);`
        : `c*=mix(1.,.52,smoothstep(.0,.25,vX.x)); float gr=vn(vR*160.); c*=mix(1.,.80+.4*gr,couro);`}
        c=mix(c,vC.rgb*.6,vX.z); diffuseColor.rgb=c;`)
        .replace("#include <roughnessmap_fragment>", `float roughnessFactor=${casca ? ".72" : "mix(.85,.36+.2*vn(vR*60.),couro)"}; `).replace("#include <normal_fragment_maps>", casca ? "" : "normal=ondula(normal,(vn(vR*150.)*.0014+vn(vR*70.)*.0016)*vX.y,1.);")
        .replace("#include <emissivemap_fragment>", casca ? "float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.); totalEmissiveRadiance+=diffuseColor.rgb*fr*.55*vK*vC.a;" : "");
    };
    m.customProgramCacheKey = () => casca ? "capi-pelo" : "capi-corpo"; return m;
  }

  /* devolve as malhas ligadas ao esqueleto; n = número de camadas de pelo */
  function monta(E, n) {
    const u = { tEst: { value: estampas() }, uPupila: { value: .50 }, uVento: { value: new Vector3() }, uT: Motor.u.uT, uLamp: Motor.u.uLamp, uDirSol: Motor.u.uDirSol }, L = [], poe = (g, m, sombra = true) => { const x = new SkinnedMesh(g, m); x.bind(E.sk, x.matrixWorld); x.bindMode = "attached"; x.frustumCulled = false; x.castShadow = x.receiveShadow = sombra; L.push(x); return x; };
    const gc = Osso.malha(CORPO_CAPI, "corpo"); poe(gc, corpo(u, false)); poe(Osso.malha(CORPO_CAPI, "roupa"), roupa(u)); poe(Osso.malha(CORPO_CAPI, "rosto"), rosto(u)); poe(Osso.malha(CORPO_CAPI, "olhos"), olhos(u));
    const X = gc.attributes.aX.array, I = gc.index.array, J = []; for (let i = 0; i < I.length; i += 3) if (X[I[i] * 4] + X[I[i + 1] * 4] + X[I[i + 2] * 4] > 3) J.push(I[i], I[i + 1], I[i + 2]);
    const gp = new InstancedBufferGeometry(); for (const k in gc.attributes) gp.setAttribute(k, gc.attributes[k]); gp.setIndex(new BufferAttribute(new Uint16Array(J), 1)); const pelo = poe(gp, corpo(u, true)); pelo.castShadow = false; pelo.renderOrder = 1;
    const camadas = n => { gp.instanceCount = n; gp.setAttribute("aK", new InstancedBufferAttribute(Float32Array.from({ length: Math.max(1, n) }, (_, i) => (i + 1) / Math.max(1, n)), 1)); pelo.visible = n > 0; }; camadas(n);
    return { L, u, camadas };
  }
  return { monta };
})();
