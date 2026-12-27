/* Capi em 3D: mesmo esqueleto dos outros personagens, com pálpebras, queixo, orelhas e pelo em camadas de fios. */
window.Capi3D = (() => {
  const { T, V, lim, mix } = Vivo, { sin, cos, abs, max, min, PI, exp, random } = Math, { mola, pico, giro } = Ator;
  const mao = (B, l, p, palma, dedo, polo) => { const m = B[l]; m.on = 1; m.p.set(...p); m.cru = 1; if (palma) { m.palma.set(...palma); m.temP = 1; } else m.temP = 0; if (dedo) { m.dedo.set(...dedo); m.temD = 1; } else m.temD = 0; if (polo) B.pd[l] = polo; };
  const G = {
    acena(s, B) { const k = sin(s * 9); mao(B, "D", [.345 + k * .03, .665 - abs(k) * .012, .11], [.05, .1, 1], [k * .5 + .15, 1, .08], [1, -.2, -.4]); B.cab[2] -= .09; B.tro[2] += .06; B.cara.riso = 1; },
    prancheta(s, B) { mao(B, "E", [-.165, .405, .185], [.55, .55, -.35], [.35, -.1, 1], [-1, -.5, -.3]); },
    anota(s, B) { G.prancheta(s, B); mao(B, "D", [.0 + sin(s * 7) * .016, .475 + sin(s * 14) * .006, .245], [-.35, -.8, .1], [-.6, -.3, .7], [1, -.4, .2]); B.cab[0] += .22; B.cab[2] -= .05; },
    aponta(s, B, o) { const k = pico(s, 0, .28), r = sin(max(0, s - .28) * 14) * exp(-max(0, s - .28) * 5) * .03, l = o.lado || "D", sg = l === "D" ? 1 : -1, a = o.dir || [.8 * sg, .25, .5]; mao(B, l, [sg * .13 + a[0] * (.25 * k + r), .49 + a[1] * .27 * k, .03 + a[2] * (.25 * k + r)], [-.2 * sg, -1, 0], a); B.tro[1] += .16 * sg * k; B.cara.riso = .6; },
    comemora(s, B) { const k = sin(s * 11), l = cos(s * 11); mao(B, "D", [.315 + k * .02, .705 + l * .03, .07], [-1, 0, .3], [-.1, 1, .1], [1, 0, .1]); mao(B, "E", [-.315 + k * .02, .705 - l * .03, .07], [1, 0, .3], [.1, 1, .1], [-1, 0, .1]); B.cab[0] -= .12; B.cara.riso = 1; B.cara.voz = .75; B.cara.sobr = [1, 1]; },
    ops(s, B) { const k = exp(-s * 1.2) * sin(s * 13); mao(B, "D", [.225, .665, .115], [-.9, 0, .1], [-.35, .95, .1], [1, .1, .3]); mao(B, "E", [-.225, .665, .115], [.9, 0, .1], [.35, .95, .1], [-1, .1, .3]); B.cab[1] += k * .26; B.cab[0] += .1; B.tro[0] += .05; B.cara.triste = 1; B.cara.sobr = [1, 1]; B.cara.voz = .3 * exp(-s); },
    pare(s, B) { const k = pico(s, 0, .22), r = sin(s * 9) * exp(-s * 1.6) * .02; mao(B, "D", [.17, .50 + .15 * k, .10 + .21 * k + r], [-.05, .05, 1], [.05, 1, .12], [1, -.5, -.1]); G.prancheta(s, B); B.tro[0] += .05; B.cab[1] += sin(s * 7.5) * exp(-s * .9) * .22; B.cara.serio = .9; B.cara.sobr = [-.5, -.5]; },
    pensa(s, B) { mao(B, "D", [.085, .565 + sin(s * 2.4) * .005, .235], [-.2, .9, -.3], [-.55, .6, .5], [1, -.6, .1]); mao(B, "E", [-.03, .40, .235], [0, .9, -.4], [1, 0, .2], [-.6, -1, .2]); B.cab[0] -= .05 + sin(s * .9) * .04; B.cab[2] += .11; B.cab[1] += .16; B.olho[1] += .9; B.olho[0] += .5; B.cara.sobr = [1, .1]; B.cara.serio = .8; },
    palmas(s, B) { const k = abs(sin(s * 10.5)), a = .02 + k * .08; mao(B, "D", [a, .50, .275], [-1, 0, .1], [-.15, .8, .6]); mao(B, "E", [-a, .494, .275], [1, 0, .1], [.15, .8, .6]); B.cara.riso = 1; B.cab[0] += k * .03; },
    fala(s, B, o) { const a = sin(s * 2.3), b = sin(s * 3.7 + 1.3), c = max(0, sin(s * 1.1)); mao(B, "D", [.21 + a * .035, .43 + c * .09 + b * .012, .215], [-.35, .75, .5], [.25, .3, 1]); if (!o.uma) mao(B, "E", [-.205 - b * .03, .41 + max(0, -a) * .06, .205], [.35, .7, .5], [-.2, .2, 1]); B.cab[0] += sin(s * 4.6) * .04; B.cab[2] += a * .045; B.cara.voz = .3 + .7 * abs(sin(s * 8.3) * sin(s * 3.1)); },
    lupa(s, B) { mao(B, "D", [.105 + sin(s * .9) * .05, .53, .285], [-1, 0, .1], [.1, .95, .3], [1, -.7, 0]); B.cab[0] += .1; B.tro[0] += .1; B.cab[1] += sin(s * .9) * .15; B.cara.sobr = [.8, -.2]; },
    nada(s, B, o) { const f = o.vel ? o.vel() : 1, a = sin(s * 3.1 * f); mao(B, "D", [.345 + a * .02, .47 + a * .06, .12 - a * .12], [0, -a * .3, -1], [.9, .1 + a * .2, .3]); mao(B, "E", [-.345 - a * .02, .47 + a * .06, .12 - a * .12], [0, -a * .3, -1], [-.9, .1 + a * .2, .3]); B.nada = 1; B.cara.riso = .5; },
    rema(s, B) { const u = s * 2.4, y = sin(u), z = cos(u); mao(B, "D", [.24, .46 + y * .05, .19 + z * .07], [-.6, -.6, 0], [-.2, .2, 1]); mao(B, "E", [-.24, .46 + y * .05, .19 + z * .07], [.6, -.6, 0], [.2, .2, 1]); B.tro[0] += .12 - z * .1; },
    leme(s, B) { mao(B, "E", [-.24, .43, .06 + sin(s) * .02], [0, -1, 0], [-.4, -.3, .5]); }
  };
  /* gestos feitos para pessoas, ajustados ao braço curto e à barriga da Capi */
  const MAPA = p => { p.x += Math.sign(p.x || 1) * .05; p.y = .492 + (p.y - .583) * .95; p.z += .055; };

  const RUIDO = `float hz(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }`;
  function pelo(camadas) {
    const m = new T.MeshStandardMaterial({ roughness: 1 }); m.u = { uComp: { value: .02 }, uDens: { value: 165 }, uIn: { value: V(0, 0, 0) } };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, m.u, { uNoite: Vivo.geral.uNoite });
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n attribute vec4 cor; attribute vec4 mt; attribute float cam; varying vec4 vCor; varying vec3 vR; varying float vCam, vLen; uniform float uComp; uniform vec3 uIn;`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>\n vCor = vec4(pow(cor.rgb, vec3(2.2)), cor.a); vR = position; vCam = cam; vLen = mt.y; { float L = mt.y*uComp; transformed += objectNormal*L*cam + (vec3(0.,-1.,-.35)+uIn)*L*cam*cam*.6; }`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n varying vec4 vCor; varying vec3 vR; varying float vCam, vLen; uniform float uDens, uNoite; ${RUIDO}`)
        .replace("#include <map_fragment>", `vec3 pp = vR*uDens*vec3(1.,.42,1.) + vec3(0.,vR.x*20.,0.), ii = floor(pp), ff = fract(pp)-.5; float h1 = hz(ii), h2 = hz(ii+17.3), h3 = hz(ii+41.7); ff -= (vec3(h2,h3,h1)-.5)*.45; vec3 fw = fwidth(pp); float lon = smoothstep(.45,1.5,max(fw.x,max(fw.y,fw.z))), alt = .5+.5*mix(h1,.45,lon), dd = mix(length(ff),.12,lon); h2 = mix(h2,.5,lon);
          if (vLen < .03 || vCam > alt || dd > .60*(1.-.82*vCam/alt)) discard;
          float cu = smoothstep(.12,.62,vLen); diffuseColor.rgb = vCor.rgb * mix(mix(.90,1.06,vCam),mix(.62,1.22,vCam),cu) * mix(1.,.88+.24*h2,.25+.75*cu) * mix(vec3(.42,.34,.42),vec3(1.),vCor.a);`)
        .replace("#include <emissivemap_fragment>", `{ float fr = pow(1.-abs(dot(normalize(normal), normalize(vViewPosition))), 2.5); totalEmissiveRadiance += vCor.rgb*fr*.35*vCam*(1.-uNoite*.6); }`);
    };
    m.customProgramCacheKey = () => "pelo"; m.camadas = camadas; return m;
  }
  const BASE = ["pelo", "queixo", "patas", "pes", "nariz", "boca", "lingua", "dentes", "olhos", "palpebras", "sobrancelhas", "camisa", "detalhes", "distintivo", "bone", "costura", "visto"];
  const cache = {};
  function junta(M, l) {
    const ch = l.join(); if (cache[ch]) return cache[ch]; let nv = 0, ni = 0; l.forEach(k => { nv += M.pecas[k].v; ni += M.pecas[k].idx.length; }); const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), c = new Uint8Array(nv * 4), mt = new Uint8Array(nv * 4), si = new Uint8Array(nv * 4), sw = new Uint8Array(nv * 4), idx = new Uint16Array(ni); let v = 0, i = 0;
    for (const k of l) { const p = M.pecas[k]; pos.set(p.pos, v * 3); nor.set(p.nor, v * 4); si.set(p.si, v * 4); sw.set(p.sw, v * 4); mt.set(p.m, v * 4); for (let j = 0; j < p.v; j++) { const a = (v + j) * 4; c[a] = p.cor[j * 3]; c[a + 1] = p.cor[j * 3 + 1]; c[a + 2] = p.cor[j * 3 + 2]; c[a + 3] = p.ao[j]; } for (let j = 0; j < p.idx.length; j++) idx[i + j] = p.idx[j] + v; v += p.v; i += p.idx.length; }
    return cache[ch] = Gente.geo(pos, nor, c, mt, si, sw, idx);
  }
  /* a boca foi esculpida sorrindo; esta segunda forma desce os cantos, e o rosto mistura as duas */
  function boca(g) {
    if (g.morphAttributes.position) return g; const p = g.attributes.position, d = new Float32Array(p.count * 3), S = (x, a, b) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ax = abs(x); if (z < .06 || y < .60 || y > .80) continue; const c = lim(ax - .016, 0, .08) ** 1.35 * 1.25 * lim((z - .10) / .10, 0, 1), f = .646 + lim(.25 - z, 0, 1) ** 1.6 * 1.25 + ax * .10 + c, q = exp(-(((y - f) / .034) ** 2)); d[i * 3 + 1] = -(c * 1.75 + ax * .10) * q * S(z, .06, .12); d[i * 3 + 2] = -.010 * q * S(ax, .03, .08) * S(z, .06, .12); }
    g.morphAttributes.position = [new T.Float32BufferAttribute(d, 3)]; g.morphTargetsRelative = true; return g;
  }
  let matPelo = null;
  class Capi extends Ator {
    constructor(M, o = {}) {
      const extra = o.extra || ["prancheta"], sem = o.sem || [], corpo = BASE.filter(k => !sem.includes(k)).concat(extra.filter(k => k !== "visor" && k !== "lente")), mat = o.mat || Vivo.tinta(), G0 = junta(M, corpo);
      if (!G0.semMet) { G0.semMet = 1; const n = M.pecas.pelo.v + M.pecas.queixo.v, a = (boca(G0), G0.attributes.mt.array), novo = new Uint8Array(a); for (let i = 0; i < n; i++) novo[i * 4 + 1] = 0; G0.setAttribute("mt", new T.BufferAttribute(novo, 4, true)); }
      super(M, G0, mat, { ...o, passo: .8 }); this.vestes = {}; const N = o.camadas ?? 12;
      if (N) { matPelo = matPelo || pelo(N); const g = boca(junta(M, ["pelo", "queixo"])), I = new T.InstancedBufferGeometry(); I.morphAttributes.position = g.morphAttributes.position; I.morphTargetsRelative = true; for (const k in g.attributes) I.setAttribute(k, g.attributes[k]); I.setIndex(g.index); I.setAttribute("cam", new T.InstancedBufferAttribute(new Float32Array(Array.from({ length: N }, (_, i) => (i + 1) / N)), 1)); I.instanceCount = N; const f = this.veste(I, matPelo); f.castShadow = false; f.raycast = () => {}; this.fios = f; }
      const vd = extra.filter(k => k === "visor" || k === "lente"); if (vd.length) { const g = this.veste(junta(M, vd), Vivo.tinta(mat.u, true)); g.castShadow = false; g.raycast = () => {}; }
      this.gestos = G; this.mapa = MAPA; this.or = { D: { x: 0, v: 0, t: 1 }, E: { x: 0, v: 0, t: 2.3 } }; this.bo = { x: 0, v: 0 }; this.H0 = this.r.quadril.y;
    }
    rosto(B, dt, oi, fecha) {
      const c = this.cara, k = 1 - exp(-dt * 13), O = this.o, al = B.cara, h = this.humor; for (const n of ["riso", "triste", "serio"]) c[n] = mix(c[n], al[n] || (h === { riso: "feliz", triste: "triste", serio: "serio" }[n] ? .7 : 0), k); c.voz = mix(c.voz, al.voz || 0, 1 - exp(-dt * 24)); const sb = al.sobr || [0, 0]; c.s0 = mix(c.s0, sb[0], k); c.s1 = mix(c.s1, sb[1], k);
      for (const [l, s] of [["D", 1], ["E", -1]]) {
        O["olho" + l].scale.setScalar(1.16); O["palp" + l].scale.setScalar(1.17); O["olho" + l].rotation.set(oi.y * -.26, oi.x * .34, 0, "YXZ"); const ab = -.34 - (l === "D" ? c.s0 : c.s1) * .28 + c.riso * .10 + c.triste * .05 + c.serio * .12 - (oi.y > 0 ? oi.y * .12 : oi.y * .03); O["palp" + l].rotation.set(mix(ab, 1.42, fecha), 0, s * (c.triste * -.22 + c.serio * .12));
        const b = O["sobr" + l]; b.position.copy(b.p0); b.position.y += (l === "D" ? c.s0 : c.s1) * .016 + c.riso * .004 - fecha * .005; b.position.y += -.007; b.position.z += .002; b.rotation.z = s * (-.26 + c.triste * -.30 + c.serio * .34);
        const r = this.or[l]; r.t -= dt; if (r.t < 0) { r.t = 1.5 + random() * 4; r.v += (random() < .5 ? 1 : -1) * 9; } O["orelha" + l].rotation.set(mola(r, lim(this.cab.p.v * -.05, -.4, .4) + c.triste * -.5, dt, 3.4, .3), 0, s * (r.x * .5 - c.triste * .35));
      }
      this.bc = mix(this.bc || 0, lim(c.triste * 1.05 + c.serio * .55 - c.riso * .28, -.3, 1.1), k); for (const m of this.malhas) if (m.morphTargetInfluences && m.morphTargetInfluences.length) m.morphTargetInfluences[0] = this.bc; O.queixo.rotation.x = lim(c.voz * .34 + c.riso * .13 + (c.triste + c.serio < .2 ? .035 : 0), 0, .5); O.bone.position.copy(O.bone.p0); O.bone.position.y += max(-.002, mola(this.bo, this.alto ? .014 : 0, dt, 5, .4)); O.bone.rotation.x = this.bo.x * -3;
    }
    balanca() { if (this.fios) { const u = matPelo.u.uIn.value; u.set(lim(this.cab.y.v * -.12, -.8, .8), lim(-this.est.v * .2, -.8, .8), lim(this.cab.p.v * -.12 - this.v * .5, -.8, .8)); } }
  }
  return { Capi, pelo, cria: (M, o) => new Capi(M, o) };
})();
