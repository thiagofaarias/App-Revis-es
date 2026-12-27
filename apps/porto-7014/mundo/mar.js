/* O mar da baía: cor por profundidade, reflexo do céu, brilho do sol, espuma em volta das docas. */
window.Mar = {
  cria(ilhas) {
    const { Mesh, CircleGeometry, ShaderMaterial, Vector4 } = T3, M = Motor, n = ilhas.length;
    const m = new ShaderMaterial({
      uniforms: { ...M.u, uIlhas: { value: ilhas.map(i => new Vector4(...i)) }, uDens: { value: .00135 } },
      vertexShader: `varying vec3 vP; void main(){ vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`,
      fragmentShader: M.CEU_GLSL + `
        varying vec3 vP; uniform float uT,uDens; uniform sampler2D uRuido; uniform vec3 uFundo,uRaso,uNevoa; uniform vec4 uIlhas[${n}];
        vec2 onda(vec2 p){ vec4 a=texture2D(uRuido,p*.016+vec2(uT*.006,uT*.0032)); vec4 b=texture2D(uRuido,p*.041-vec2(uT*.0085,-uT*.005)); vec4 c=texture2D(uRuido,p*.13+vec2(-uT*.017,uT*.021)); return (a.rg-.5)*.9+(b.gb-.5)*.62+(c.ba-.5)*.34; }
        void main(){
          vec3 V=cameraPosition-vP; float dist=length(V); V/=dist; vec2 p=vP.xz;
          float calma=1./(1.+dist*.007); vec2 o=onda(p)*calma; vec3 N=normalize(vec3(o.x*.62,1.,o.y*.62));
          float perto=1e3, somb=0.; 
          for(int i=0;i<${n};i++){ vec4 I=uIlhas[i]; vec2 q=p-I.xy; float d=length(q)-I.z; perto=min(perto,d+I.w*2.2); vec2 s=q+uDirSol.xz/max(uDirSol.y,.25)*(I.w+1.); somb=max(somb,smoothstep(I.z+1.5,I.z-2.5,length(s))); }
          float raso=exp(-max(perto,0.)*.052); float banco=texture2D(uRuido,p*.0045+.3).r; raso=clamp(raso*.95+smoothstep(.5,.72,banco)*.42,0.,1.);
          vec3 agua=mix(uFundo,uRaso,raso); agua*=.86+.4*texture2D(uRuido,p*.028+vec2(uT*.004)).g;
          float cau=texture2D(uRuido,p*.085+o*.6+vec2(uT*.012,-uT*.009)).b; agua+=uRaso*pow(smoothstep(.46,.74,cau),2.)*.38*raso;
          agua*=mix(1.,.62,somb*.8);
          vec3 R=reflect(-V,N); R.y=abs(R.y)*.8+.2; R=normalize(R); float F=.022+.62*pow(max(0.,1.-max(dot(N,V),0.)),4.6);
          vec3 c=mix(agua,ceu(R),F);
          vec3 Hh=normalize(V+uDirSol); float br=pow(max(dot(normalize(vec3(o.x*1.7,1.,o.y*1.7)),Hh),0.),620.); c+=uSol*br*7.*(1.-somb)*smoothstep(0.,.2,uDirSol.y);
          float r=texture2D(uRuido,p*.11+vec2(uT*.01)).a, r2=texture2D(uRuido,p*.33-vec2(uT*.016)).r;
          float borda=perto-.5-sin(uT*.8+perto*1.1)*.3; float esp=smoothstep(1.25,0.,borda+r*1.7-.5)*smoothstep(-1.6,.1,perto)*.75; float anel=smoothstep(.4,0.,abs(borda-2.4+r*2.2))*.4; 
          float crista=smoothstep(.8,.97,r2*.55+o.x*.35+.36)*.16*calma;
          c=mix(c,vec3(.97,1.,.99),clamp(esp+anel*step(.42,r2)+crista,0.,.88));
          float f=1.-exp(-dist*dist*uDens*uDens); vec3 hz=mix(uNevoa,ceu(normalize(vec3(-V.x,.08,-V.z))),.6); c=mix(c,hz,f);
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const g = new CircleGeometry(620, 48); g.rotateX(-Math.PI / 2); const mar = new Mesh(g, m); mar.position.y = -.9; mar.renderOrder = -5; M.cena.add(mar); return mar;
  }
};
