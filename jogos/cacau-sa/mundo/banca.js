/* A bancada das simulações: blocos com letreiro que nascem, crescem, encolhem e trocam de lugar com mola, sobre uma mesa no mar.
   Banca.cena({ piso: [largura, fundo], rot, blocos: [{ id, x, y, z, w, h, d, cor, t, s, vidro }], linhas: [{ y, t, cor }] }) compara com a cena anterior pelo id.
   Banca.voa(de, para, cor) manda cubos de um bloco a outro: a origem é o crédito, o destino é o débito. */
window.Banca = (() => {
  const { Group, Mesh, MeshStandardMaterial, CanvasTexture, PlaneGeometry, Vector3, Color, InstancedMesh, Object3D, RoundedBoxGeometry, SRGBColorSpace, BoxGeometry } = T3, B = { pos: new Vector3(0, 0, 128), ativa: false };
  let g, mesa, blocos = {}, cubos, livres = [], geo;
  const K = 170, AM = 21;                                                  // mola: rigidez e freio
  const claro = c => { const k = new Color(c), l = .2126 * k.r + .7152 * k.g + .0722 * k.b; return l > .36; };
  function textura(b) {
    const px = 150, w = Math.max(40, Math.round(b.w * px)), h = Math.max(24, Math.round(Math.max(.22, b.h) * px)); const c = b.tela || document.createElement("canvas"); c.width = Math.min(1024, w); c.height = Math.min(700, h); const e = c.width / w, k = c.getContext("2d"); k.scale(e, e); k.textAlign = "center"; k.textBaseline = "middle"; k.fillStyle = b.tcor || (b.vidro || b.nu ? "#16323c" : claro(b.cor) ? "#2a1a08" : "#ffffff");
    const linhas = [b.t, b.s].filter(x => x !== undefined && x !== ""), fam = `"Barlow Semi Condensed","Lexend",sans-serif`; let tam = Math.min(b.max || 74, h / (linhas.length > 1 ? 2.5 : 1.35)); const mede = f => { k.font = `700 ${f}px ${fam}`; return Math.max(...linhas.map((l, i) => k.measureText(String(l)).width * (i ? .92 : 1))); }; const lg = mede(tam); if (lg > w * .9) tam *= w * .9 / lg;
    if (tam > 13) linhas.forEach((l, i) => { k.font = `${i ? 600 : 700} ${tam * (i ? .92 : 1)}px ${fam}`; k.globalAlpha = i ? .92 : 1; k.fillText(String(l), w / 2, h / 2 + (i - (linhas.length - 1) / 2) * tam * 1.06 + tam * .05); });
    b.tela = c; if (!b.tex || b.tw !== c.width || b.th !== c.height) { if (b.tex) b.tex.dispose(); b.tex = new CanvasTexture(c); b.tex.colorSpace = SRGBColorSpace; b.tex.anisotropy = 8; b.tw = c.width; b.th = c.height; b.face.material.map = b.tex; b.face.material.needsUpdate = true; } b.tex.needsUpdate = true;
  }
  B.cria = () => {
    g = new Group(); g.position.copy(B.pos); g.visible = false; Motor.cena.add(g); geo = new BoxGeometry(1, 1, 1); geo.translate(0, .5, 0);
    mesa = new Mesh(new RoundedBoxGeometry(1, 1, 1, 3, .04), new MeshStandardMaterial({ color: "#f7f5ef", roughness: .5 })); mesa.receiveShadow = true; g.add(mesa); B.borda = new Mesh(new RoundedBoxGeometry(1, 1, 1, 3, .04), new MeshStandardMaterial({ color: "#c98a00", roughness: .3 })); g.add(B.borda);
    cubos = new InstancedMesh(new RoundedBoxGeometry(.42, .42, .42, 2, .08), new MeshStandardMaterial({ roughness: .3 }), 60); cubos.count = 60; cubos.frustumCulled = false; cubos.castShadow = true; const o = new Object3D(); o.scale.setScalar(.0001); o.updateMatrix(); for (let i = 0; i < 60; i++) { cubos.setMatrixAt(i, o.matrix); cubos.setColorAt(i, new Color("#fff")); livres.push(i); } g.add(cubos); B.o = o; B.voos = []; B.linhas = [];
    Motor.passos.push(passo);
  };
  function novo(id) {
    const b = { id, v: {}, a: {} }; b.g = new Group(); b.m = new Mesh(geo, new MeshStandardMaterial({ roughness: .32 })); b.m.castShadow = b.m.receiveShadow = true; b.face = new Mesh(new PlaneGeometry(1, 1), new MeshStandardMaterial({ transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false })); b.face.renderOrder = 2; b.g.add(b.m, b.face); g.add(b.g); return blocos[id] = b;
  }
  const some = b => { g.remove(b.g); b.m.material.dispose(); b.face.material.dispose(); b.face.geometry.dispose(); if (b.tex) b.tex.dispose(); delete blocos[b.id]; };
  B.cena = (c, ja) => {
    if (!g) B.cria(); B.ativa = true; g.visible = true; const [w, d] = c.piso || [12, 6]; mesa.scale.set(w, .5, d); mesa.position.y = -.28; B.borda.scale.set(w + .3, .22, d + .3); B.borda.position.y = -.42; if (c.cor) B.borda.material.color.set(c.cor); B.larg = w;
    const vistos = new Set(); c.blocos.forEach(q => { const id = q.id; vistos.add(id); const nv = !blocos[id], b = blocos[id] || novo(id), alvo = { x: q.x || 0, y: q.y || 0, z: q.z || 0, w: q.w || 1, h: Math.max(.02, q.h ?? 1), d: q.d || 1, r: q.rz || 0 }; b.morre = false; b.alvo = alvo; if (nv) { b.a = { ...alvo, h: ja ? alvo.h : .02 }; for (const k in alvo) b.v[k] = 0; } if (ja) { b.a = { ...alvo }; for (const k in alvo) b.v[k] = 0; }
      if (b.cor !== q.cor || b.vidro !== !!q.vidro) { b.cor = q.cor; b.vidro = !!q.vidro; b.m.material.color.set(q.cor); b.m.material.transparent = b.vidro; b.m.material.opacity = b.vidro ? .3 : 1; b.m.material.needsUpdate = true; } b.m.visible = !q.nu; b.nu = q.nu; b.tcor = q.tcor; b.max = q.max; const ch = [q.t, q.s, alvo.w.toFixed(2), alvo.h.toFixed(2), q.cor, b.vidro, q.tcor].join("|"); if (b.ch !== ch) { b.ch = ch; b.t = q.t; b.s = q.s; b.w = alvo.w; b.h = Math.max(.22, alvo.h); textura(b); } b.deitado = q.deitado; b.toca = q.toca; });
    Object.values(blocos).forEach(b => { if (!vistos.has(b.id)) { b.morre = true; b.alvo = { ...b.alvo, h: .02, w: b.alvo.w * .6 }; if (ja) some(b); } }); Motor.sombraSuja = 3; B.quente = 90;
  };
  B.some = () => { if (!g) return; B.ativa = false; g.visible = false; Object.values(blocos).forEach(some); B.voos = []; };
  /* cubos de um bloco ao outro; ids que não existem são ignorados */
  B.voa = (de, para, cor, n = 7) => { const a = blocos[de], b = blocos[para]; if (!a || !b || Motor.calmo) return; for (let i = 0; i < n && livres.length; i++) B.voos.push({ i: livres.pop(), a, b, t: -i * .07, cor: new Color(cor || a.cor), s: (i * 7 % 5 - 2) * .16 }); };
  B.pulsa = id => { const b = blocos[id]; if (b) { b.v.h = (b.v.h || 0) + 5; b.v.w = (b.v.w || 0) + 2; } };
  B.ponto = id => { const b = blocos[id]; return b ? new Vector3(B.pos.x + b.alvo.x, B.pos.y + b.alvo.y + b.alvo.h, B.pos.z + b.alvo.z) : null; };
  /* que bloco tocável está sob o ponto da tela: compara com a face da frente projetada; o mais próximo da câmera ganha */
  B.em = (x, y) => { let r = null, z0 = 9; const v = new Vector3(), q = {}; for (const b of Object.values(blocos)) { if (!b.toca || b.morre) continue; const a = b.a, X = [], Y = []; let z = 0; [[-.5, 0], [.5, 0], [-.5, 1], [.5, 1]].forEach(([i, j]) => { Motor.projeta(v.set(B.pos.x + a.x + i * a.w, B.pos.y + a.y + j * a.h, B.pos.z + a.z + a.d / 2), q); X.push(q.x); Y.push(q.y); z = q.z; }); const m = 6; if (x >= Math.min(...X) - m && x <= Math.max(...X) + m && y >= Math.min(...Y) - m && y <= Math.max(...Y) + m && z < z0) { z0 = z; r = b.id; } } return typeof r === "string" ? r : null; };
  function passo(dt) {
    if (!B.ativa) return; const p = Math.min(dt, .033); let mexe = false;
    for (const id in blocos) { const b = blocos[id]; for (const k in b.alvo) { const d = b.alvo[k] - b.a[k]; if (Motor.calmo) { b.a[k] = b.alvo[k]; b.v[k] = 0; continue; } b.v[k] = (b.v[k] || 0) + (d * K - (b.v[k] || 0) * AM) * p; b.a[k] += b.v[k] * p; if (Math.abs(d) > .002 || Math.abs(b.v[k]) > .01) mexe = true; }
      const a = b.a, h = Math.max(.01, a.h); b.g.position.set(a.x, a.y, a.z); b.g.rotation.z = a.r; b.m.scale.set(Math.max(.01, a.w), h, a.d); const fh = Math.max(.22, b.alvo.h); if (b.deitado) { b.face.rotation.x = -Math.PI / 2; b.face.position.set(0, h + .01, 0); } else { b.face.rotation.x = 0; b.face.position.set(0, b.nu ? fh / 2 : Math.max(h / 2, 0), a.d / 2 + .012); } b.face.scale.set(b.w, b.h, 1); b.face.visible = !b.morre && (b.nu || h > b.h * .55); if (b.morre && a.h < .06) some(b); }
    const o = B.o, m = B.voos.length; B.voos = B.voos.filter(v => { v.t += dt * 1.25; const k = Math.max(0, Math.min(1, v.t)), e = k * k * (3 - 2 * k), a = v.a.a, b = v.b.a; if (v.t >= 1) { livres.push(v.i); o.scale.setScalar(.0001); o.updateMatrix(); cubos.setMatrixAt(v.i, o.matrix); if (blocos[v.b.id]) { v.b.v.h += .5; } return false; } o.position.set(a.x + (b.x - a.x) * e + v.s, (a.y + a.h) + ((b.y + b.h) - (a.y + a.h)) * e + Math.sin(e * Math.PI) * (1.6 + Math.abs(b.x - a.x) * .16), a.z + (b.z - a.z) * e + v.s * .5); o.rotation.set(v.t * 5, v.t * 4 + v.s, 0); o.scale.setScalar(Math.min(1, k * 7, (1 - k) * 7) || .001); o.updateMatrix(); cubos.setMatrixAt(v.i, o.matrix); cubos.setColorAt(v.i, v.cor); return true; });
    if (m) { cubos.instanceMatrix.needsUpdate = true; if (cubos.instanceColor) cubos.instanceColor.needsUpdate = true; mexe = true; } if (mexe) Motor.sombraSuja = 2;
  }
  /* câmera que enquadra a mesa */
  B.vista = (o = {}) => ({ x: B.pos.x, y: B.pos.y + (o.alto || 2.4), z: B.pos.z, guina: 0, mergulho: .3, dist: Math.max(14, (B.larg || 12) * 1.55), tempo: .9, ...o });
  return B;
})();
