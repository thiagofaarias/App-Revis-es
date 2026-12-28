/* O mar entre as placas do campus: cor por profundidade, reflexo do céu, brilho do sol e espuma nas bordas.
   Cada placa é um retângulo de cantos redondos: [centro x, centro z, meia largura, meia profundidade]. */
window.Mar = {
  Y: -2.05,
  cria(placas, canto = 9) {
    const { Mesh, CircleGeometry, ShaderMaterial, Vector4 } = T3, M = Motor, n = placas.length;
    const m = new ShaderMaterial({
      uniforms: { ...M.u, uPlacas: { value: placas.map(i => new Vector4(...i)) }, uDens: { value: .00105 } },
      vertexShader: `varying vec3 vP; void main(){ vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`,
      fragmentShader: M.CEU_GLSL + `
        varying vec3 vP; uniform float uT,uDens; uniform sampler2D uRuido; uniform vec3 uFundo,uRaso,uNevoa; uniform vec4 uPlacas[${n}];
        vec2 onda(vec2 p){ vec4 a=texture2D(uRuido,p*.016+vec2(uT*.006,uT*.0032)); vec4 b=texture2D(uRuido,p*.041-vec2(uT*.0085,-uT*.005)); vec4 c=texture2D(uRuido,p*.13+vec2(-uT*.017,uT*.021)); return (a.rg-.5)*.9+(b.gb-.5)*.62+(c.ba-.5)*.34; }
        float caixa(vec2 p,vec4 q){ float r=min(${canto.toFixed(1)},min(q.z,q.w)); vec2 d=abs(p-q.xy)-q.zw+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
        void main(){
          vec3 V=cameraPosition-vP; float dist=length(V); V/=dist; vec2 p=vP.xz;
          float calma=1./(1.+dist*.007); vec2 o=onda(p)*calma; vec3 N=normalize(vec3(o.x*.6,1.,o.y*.6));
          float perto=1e3, somb=1e3; vec2 ds=uDirSol.xz/max(uDirSol.y,.3)*1.7;
          for(int i=0;i<${n};i++){ perto=min(perto,caixa(p,uPlacas[i])); somb=min(somb,caixa(p+ds,uPlacas[i])); }
          float raso=exp(-max(perto,0.)*.058); float banco=texture2D(uRuido,p*.0045+.3).r; raso=clamp(raso*.95+smoothstep(.5,.72,banco)*.36,0.,1.);
          vec3 agua=mix(uFundo,uRaso,raso); agua*=.88+.34*texture2D(uRuido,p*.028+vec2(uT*.004)).g;
          float cau=texture2D(uRuido,p*.085+o*.6+vec2(uT*.012,-uT*.009)).b; agua+=uRaso*pow(smoothstep(.46,.74,cau),2.)*.34*raso;
          agua*=mix(1.,.64,smoothstep(.6,-.6,somb));
          vec3 R=reflect(-V,N); R.y=abs(R.y)*.8+.2; R=normalize(R); float F=.022+.6*pow(max(0.,1.-max(dot(N,V),0.)),4.6);
          vec3 c=mix(agua,ceu(R),F);
          vec3 Hh=normalize(V+uDirSol); float br=pow(max(dot(normalize(vec3(o.x*1.7,1.,o.y*1.7)),Hh),0.),620.); c+=uSol*br*6.*smoothstep(0.,.2,uDirSol.y);
          float r=texture2D(uRuido,p*.11+vec2(uT*.01)).a, r2=texture2D(uRuido,p*.33-vec2(uT*.016)).r;
          float borda=perto-.35-sin(uT*.8+p.x*.21+p.y*.17)*.28; float esp=smoothstep(1.15,0.,borda+r*1.6-.5)*.78; float anel=smoothstep(.36,0.,abs(borda-2.3+r*2.2))*.38;
          float crista=smoothstep(.8,.97,r2*.55+o.x*.35+.36)*.14*calma;
          c=mix(c,vec3(.97,1.,.99),clamp(esp+anel*step(.42,r2)+crista,0.,.88));
          float f=1.-exp(-dist*dist*uDens*uDens); vec3 hz=mix(uNevoa,ceu(normalize(vec3(-V.x,.08,-V.z))),.6); c=mix(c,hz,f);
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const g = new CircleGeometry(900, 56); g.rotateX(-Math.PI / 2); const mar = new Mesh(g, m); mar.position.y = Mar.Y; mar.renderOrder = -5; M.cena.add(mar); return mar;
  }
};
