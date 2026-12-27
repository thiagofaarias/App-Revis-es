/* A lente: desenha a cena em alta faixa de luz e finaliza a imagem com oclusão, foco, brilho, cor e vinheta.
   nível 3 = tudo; 2 = brilho e cor; 1 = desenho direto, para aparelho mais simples. */
window.Lente = (() => {
  const T = window.T3; if (!T) return { pinta: (R, C) => R.render(C.s, C.cam), nivel: 1 };
  const vazio = new T.PerspectiveCamera(), quadro = new T.Mesh(new T.PlaneGeometry(2, 2)), palco = new T.Scene(); palco.add(quadro); quadro.frustumCulled = false;
  const VQ = "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }", passe = (fs, uni, extra = {}) => new T.ShaderMaterial({ vertexShader: VQ, fragmentShader: "varying vec2 u;\n" + fs, uniforms: uni, depthTest: false, depthWrite: false, toneMapped: false, ...extra });
  let rt = null, meio = [], ao = null, L = 0, A = 0, nv = 0;
  const PROF = `uniform sampler2D tD; uniform vec2 uNF; uniform vec4 uProj; float dist(vec2 q){ float z = texture2D(tD, q).x; return uNF.x*uNF.y/(uNF.y - z*(uNF.y-uNF.x)); } vec3 ponto(vec2 q){ float d = dist(q); return vec3((q*2.-1.)*uProj.xy*d, -d); }`;
  const mAO = passe(`${PROF} uniform vec2 uPx; uniform float uRaio; void main(){
    vec3 p = ponto(u); if (-p.z > uNF.y*.9) { gl_FragColor = vec4(1.); return; } vec3 a = ponto(u+vec2(uPx.x,0.)), b = ponto(u-vec2(uPx.x,0.)), c = ponto(u+vec2(0.,uPx.y)), d = ponto(u-vec2(0.,uPx.y));
    vec3 dx = abs(a.z-p.z) < abs(p.z-b.z) ? a-p : p-b, dy = abs(c.z-p.z) < abs(p.z-d.z) ? c-p : p-d; vec3 n = normalize(cross(dx, dy));
    float g = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))))*6.2831, s = 0.; float r = uRaio/(uProj.y*-p.z)*.5;
    for (int i = 0; i < 10; i++) { float k = (float(i)+.5)/10., an = g + float(i)*2.39996; vec2 q = u + vec2(cos(an),sin(an))*r*sqrt(k)*vec2(uProj.y/uProj.x,1.); vec3 v = ponto(q)-p; float m = length(v)+1e-4; s += max(0., dot(n, v/m)-.12) * smoothstep(uRaio*1.6, uRaio*.4, m); }
    gl_FragColor = vec4(vec3(clamp(1.-s*.21, 0., 1.)), 1.); }`, { tD: { value: null }, uNF: { value: new T.Vector2() }, uProj: { value: new T.Vector4() }, uPx: { value: new T.Vector2() }, uRaio: { value: .5 } });
  const mDesce = passe(`uniform sampler2D t; uniform vec2 uPx; uniform float uLim; vec3 l(vec2 o){ return texture2D(t, u+o*uPx).rgb; } void main(){
    vec3 c = (l(vec2(-1.,-1.))+l(vec2(1.,-1.))+l(vec2(-1.,1.))+l(vec2(1.,1.)))*.18 + (l(vec2(0.))*2.+l(vec2(-2.,0.))+l(vec2(2.,0.))+l(vec2(0.,-2.))+l(vec2(0.,2.)))*.0467;
    if (uLim > 0.) { c = min(c, vec3(6.)); float m = max(c.r, max(c.g, c.b)), k = clamp(m-uLim+.35, 0., .7); k = k*k/1.4; c *= max(k, m-uLim)/max(m, 1e-4); } gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, uPx: { value: new T.Vector2() }, uLim: { value: 0 } });
  const mSobe = passe(`uniform sampler2D t; uniform vec2 uPx; vec3 l(float x, float y){ return texture2D(t, u+vec2(x,y)*uPx).rgb; } void main(){ gl_FragColor = vec4((l(-1.,-1.)+l(1.,-1.)+l(-1.,1.)+l(1.,1.)+(l(0.,-1.)+l(0.,1.)+l(-1.,0.)+l(1.,0.))*2.+l(0.,0.)*4.)/16., 1.); }`, { t: { value: null }, uPx: { value: new T.Vector2() } }, { blending: 5, blendSrc: 201, blendDst: 201, transparent: true });
  const mFim = passe(`${PROF} uniform sampler2D t, tB, tA; uniform vec2 uPx; uniform float uBri, uAO, uDof, uFoco, uFaixaF, uVin, uT, uNoite, uSub; uniform vec3 uTom;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 q = u; if (uSub > 0.) q += vec2(sin(u.y*22.+uT*1.6), cos(u.x*18.+uT*1.3))*.0011*uSub; vec3 c = texture2D(t, q).rgb; float d = 0.;
      if (uDof > 0.) { d = dist(q); float co = clamp((abs(d-uFoco)-uFaixaF)/(uFaixaF*2.2), 0., 1.)*uDof; if (d < uFoco) co *= .6; if (co > .02) { float g = h(gl_FragCoord.xy)*.6; vec3 s = c; float w = 1.; for (int i = 0; i < 14; i++) { float a = float(i)*2.39996+g, r = sqrt((float(i)+.6)/14.)*co*7.; vec2 o = q+vec2(cos(a),sin(a))*r*uPx; float e = dist(o) > d-1.2 ? 1. : .12; s += min(texture2D(t, o).rgb, vec3(4.))*e; w += e; } c = s/w; } }
      if (uAO > 0.) { vec2 k = uPx*2.; float a = (texture2D(tA, q+vec2(-.75,-.75)*k).r+texture2D(tA, q+vec2(.75,-.75)*k).r+texture2D(tA, q+vec2(-.75,.75)*k).r+texture2D(tA, q+vec2(.75,.75)*k).r)*.25; c *= mix(vec3(1.), mix(vec3(.30,.26,.42), vec3(1.), a), uAO); }
      c += texture2D(tB, q).rgb*uBri; c *= uTom; float lu = dot(c, vec3(.25,.62,.13)); c = mix(vec3(lu), c, 1.09); c = max(c, 0.); vec2 v = u-.5; c *= 1.-uVin*smoothstep(.18, .62, dot(v,v)*1.35);
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb*gl_FragColor.rgb*(3.-2.*gl_FragColor.rgb), .16) + (h(gl_FragCoord.xy+uT)-.5)/255.; }`,
    { t: { value: null }, tB: { value: null }, tA: { value: null }, tD: { value: null }, uNF: { value: new T.Vector2() }, uProj: { value: new T.Vector4() }, uPx: { value: new T.Vector2() }, uBri: { value: .55 }, uAO: { value: 0 }, uDof: { value: 0 }, uFoco: { value: 30 }, uFaixaF: { value: 8 }, uVin: { value: .22 }, uT: { value: 0 }, uNoite: { value: 0 }, uSub: { value: 0 }, uTom: { value: new T.Vector3(1, 1, 1) } }, { toneMapped: true });
  const alvo = (w, h, o = {}) => new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: T.HalfFloatType, depthBuffer: false, ...o });
  function prepara(w, h) { if (rt && L === w && A === h && nv === api.nivel) return; solta(); L = w; A = h; nv = api.nivel; const d = new T.DepthTexture(w, h); d.type = T.UnsignedIntType; rt = alvo(w, h, { samples: 4, depthBuffer: true, depthTexture: d }); for (let i = 1, k = 2; i <= 5; i++, k *= 2) meio.push(alvo(w / k, h / k)); if (nv > 2) ao = alvo(w / 2, h / 2, { type: T.UnsignedByteType }); }
  function solta() { if (rt) { rt.depthTexture.dispose(); rt.dispose(); } meio.forEach(m => m.dispose()); ao && ao.dispose(); rt = ao = null; meio = []; }
  const passa = (R, m, a) => { quadro.material = m; R.setRenderTarget(a); R.render(palco, vazio); }, tam = new T.Vector2();
  /* C: cena em uso; C.lente = { ao, dof, foco, faixa, brilho } */
  function pinta(R, C) {
    if (api.nivel < 2) { rt && solta(); R.render(C.s, C.cam); return; }
    const o = C.lente || {}, cam = C.cam; R.getDrawingBufferSize(tam); prepara(tam.x, tam.y); const auto = R.autoClear; R.autoClear = true; R.setRenderTarget(rt); R.render(C.s, cam); R.shadowMap.enabled = false;
    const t = Math.tan(cam.fov * Math.PI / 360) / (cam.zoom || 1), alto = api.nivel > 2; for (const m of [mAO, mFim]) { const x = m.uniforms; x.tD.value = rt.depthTexture; x.uNF.value.set(cam.near, cam.far); x.uProj.value.set(t * cam.aspect, t, 0, 0); }
    R.autoClear = false; if (alto && o.ao !== 0) { mAO.uniforms.uPx.value.set(1 / L, 1 / A); mAO.uniforms.uRaio.value = o.ao || .5; passa(R, mAO, ao); }
    let f = rt, fw = L, fh = A; meio.forEach((m, i) => { const x = mDesce.uniforms; x.t.value = f.texture; x.uPx.value.set(1 / fw, 1 / fh); x.uLim.value = i ? 0 : o.limiar || 1.02; passa(R, mDesce, m); f = m; fw = m.width; fh = m.height; });
    for (let i = meio.length - 1; i > 0; i--) { mSobe.uniforms.t.value = meio[i].texture; mSobe.uniforms.uPx.value.set(1 / meio[i].width, 1 / meio[i].height); passa(R, mSobe, meio[i - 1]); }
    const x = mFim.uniforms, n = Vivo.geral.uNoite.value; x.t.value = rt.texture; x.tB.value = meio[0].texture; x.tA.value = ao && ao.texture; x.uPx.value.set(1 / L, 1 / A); x.uAO.value = alto && o.ao !== 0 ? .85 : 0; x.uDof.value = alto ? o.dof || 0 : 0; x.uFoco.value = o.foco || 30; x.uFaixaF.value = o.faixa || 8; x.uBri.value = (o.brilho ?? .30) * (1 + n * .7); x.uT.value = Vivo.geral.uT.value % 97; x.uNoite.value = n; x.uSub.value = o.sub || 0; x.uTom.value.set(1.02 - n * .03, 1, .985 + n * .06); x.uVin.value = o.vinheta ?? .22;
    passa(R, mFim, null); R.autoClear = auto; R.shadowMap.enabled = true;
  }
  const celular = matchMedia("(pointer:coarse)").matches, api = { nivel: window.NIVEL3D || (celular ? 2 : 3), pinta, solta, celular, desce() { if (api.nivel <= 1) return false; api.nivel--; return true; } };
  return api;
})();
