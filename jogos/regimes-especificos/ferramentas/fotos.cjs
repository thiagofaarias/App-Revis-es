/* Fotografa os modelos do próprio jogo para gerar as imagens de reserva (cartões, quadro e aparelhos sem 3D).
   Uso: node ferramentas/fotos.cjs <pasta> [id da ilha | capi | barco ...]      sai PNG com fundo transparente e pistas-<id>.json */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), B = path.join(__dirname, "..") + "/", [, , saida, ...quais] = process.argv;
const serve = () => new Promise(ok => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]), f = B + (u.startsWith("/assets/") ? u.slice(1) : "src" + u); fs.readFile(f, (e, d) => e ? r.writeHead(404).end() : r.writeHead(200, { "content-type": ({ ".html": "text/html;charset=utf-8", ".js": "text/javascript;charset=utf-8", ".css": "text/css" })[path.extname(f)] || "application/octet-stream" }).end(d)); }); s.listen(0, "127.0.0.1", () => { s.unref(); ok(`http://127.0.0.1:${s.address().port}/index.html`); }); });
const grava = (n, u) => fs.writeFileSync(path.join(saida, n + ".png"), Buffer.from(u.split(",")[1], "base64"));
(async () => {
  fs.mkdirSync(saida, { recursive: true }); const url = await serve(), b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: 420, height: 330 } }); p.setDefaultTimeout(90000); p.on("pageerror", e => console.log("ERRO", e.message));
  await p.addInitScript(() => { window.FIXA3D = true; window.NIVEL3D = 3; }); await p.goto(url);
  await p.evaluate(async () => {
    Vivo.sai(); document.body.innerHTML = '<div id="x" style="position:fixed;inset:0;z-index:99"></div>'; await Retrato.monta(); const i = new Image(); i.className = "capi"; i.dataset.capi = "ola"; i.src = "assets/capi-ola.webp"; i.style.height = "40px"; i.style.width = "32px"; document.body.append(i); while (!Retrato.atual) await new Promise(f => setTimeout(f, 60)); window.RT = Retrato.atual; i.remove(); await new Promise(f => setTimeout(f, 300));
    /* desenha em dobro e reduz: borda lisa e fundo transparente */
    window.bate = (s, cam, w, h) => { const P = RT.P; P.setPixelRatio(1); P.setSize(w * 2, h * 2, false); cam.aspect = w / h; cam.updateProjectionMatrix(); P.render(s, cam); const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(P.domElement, 0, 0, w, h); return c.toDataURL("image/png"); };
  });
  for (const id of quais) {
    if (id === "capi") {
      const POSES = { ola: ["acena", .16, .12], feliz: ["comemora", .3, .1], ops: ["ops", .5, .1], pensa: ["pensa", .6, .3] };
      for (const k in POSES) grava("capi-" + k, await p.evaluate(([g, t, d]) => { const { s, cam, capi } = RT, { V, T } = Vivo; s.add(capi.g); capi.g.scale.setScalar(1); capi.esc = 1; capi.poe(0, 0, 0, d); capi.fila = null; capi.ges = []; capi.sal = undefined; capi.humor = "calmo"; capi.olha(V(.2, .8, 5)); capi.solta(); capi.faz(g, 0); for (let i = 0; i < 30; i++) capi.quadro(.03); capi.ges.forEach(x => { x.s = .9 + t; }); capi.pk = 0; capi.pisca = 9; capi.quadro(.001); const H = 1.05, f = cam.clone(); f.fov = 2 * Math.atan(H / 2 / 5) * 180 / Math.PI; f.lookAt(0, -.03 + H / 2, 0); return bate(s, f, 397, 500); }, POSES[k])); console.log("ok capi"); continue;
    }
    if (id === "gate") {                                              // tira de 11 quadros: dúvida, 7 abrindo, 3 barrando
      const l = await p.evaluate(async () => { const X = await Retrato.fazRua(), f = X.cam.clone(), anda = n => { for (let i = 0; i < n; i++) X.passo(.033); RT.capi.pisca = 9; }, tira = () => bate(X.s, f, 440, 352), L = []; f.fov = 27.2; f.lookAt(0, 1.50, 0); X.zera(); anda(60); L.push(tira()); X.abre(true); anda(5); for (let i = 0; i < 7; i++) { anda(i < 4 ? 4 : 9); L.push(tira()); } X.zera(); anda(60); X.abre(false); anda(10); for (let i = 0; i < 3; i++) { anda(9); L.push(tira()); } return L; });
      l.forEach((u, i) => grava("gate-" + String(i).padStart(2, "0"), u)); console.log("ok gate"); continue;
    }
    if (id === "barco") {
      grava("ic-barco", await p.evaluate(async () => { const { T, V, tinta } = Vivo, s = new T.Scene(), M = await Vivo.modelo("m-barco"), g = Vivo.arma(M, tinta(), tinta({}, true)); s.environment = RT.s.environment; s.environmentIntensity = .8; RT.s.children.filter(o => o.isLight).forEach(l => { const k = l.clone(); if (k.shadow) { k.position.multiplyScalar(3); const c = k.shadow.camera; c.left = c.bottom = -3; c.right = c.top = 4; c.far = 30; } s.add(k); }); s.add(g); const { capi } = RT; g.add(capi.g); capi.g.scale.setScalar(2.05); capi.esc = 2.05; capi.poe(-.95, .14, .05, .35); capi.fila = null; capi.ges = []; capi.olha(V(1.5, 2.2, 9)); capi.faz("acena", 0); for (let i = 0; i < 32; i++) capi.quadro(.03); capi.pisca = 9; g.rotation.y = .32; const cam = new T.PerspectiveCamera(20, 1, 1, 60); cam.position.set(0, 3.4, 13.4); cam.lookAt(0, 1.5, 0); const u = bate(s, cam, 420, 372); g.remove(capi.g); capi.g.scale.setScalar(1); capi.esc = 1; RT.s.add(capi.g); return u; })); console.log("ok barco"); continue;
    }
    const r = await p.evaluate(async id => {
      const x = document.getElementById("x"); x.innerHTML = ""; Vivo.ilha(x, id, { pronta: true }); const espera = f => new Promise(ok => { const k = () => f() ? ok() : setTimeout(k, 80); k(); }); await espera(() => document.querySelector(".cena.pronta")); const q0 = Vivo.quadros; await espera(() => Vivo.quadros > q0 + 14);
      const { T, V, cabe } = Vivo, { s } = Vivo.atual, cam = new T.PerspectiveCamera(26, 1500 / 1170, 1, 400), d = cabe(cam, 6.7, 4.9) * .99, az = .35, el = .6, al = V(0, .7, 0); cam.position.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d).add(al); cam.lookAt(al); cam.updateMatrixWorld(true);
      const pes = [], tudo = new Set(); s.children.forEach(o => { if (o.isMesh && o.material.isShaderMaterial && (o.renderOrder === -2 || o.material.side === T.BackSide)) o.visible = false; }); s.traverse(o => { if (o.ator && o.isGroup) pes.push(o); if (o.material && o.material.u) tudo.add(o.material.u.uTudo); }); s.background = null; s.environment = RT.s.environment;
      const cor = bate(s, cam, 1200, 936); s.children.forEach(o => { if (o.isGroup && !o.nos) o.visible = false; }); tudo.forEach(u => { if (u) u.value = -5; }); const maq = bate(s, cam, 900, 702), H = (await Vivo.modelo("m-" + id)).pistas, raiz = s.children.find(o => o.nos), seg = { transp: { aereo: "aviao", pega: "barca" } }[id] || {}, P = {};
      for (const k in H) { const v = seg[k] ? V(0, 0, 0).setFromMatrixPosition(raiz.nos[seg[k]].matrixWorld) : V(...H[k]); v.project(cam); P[k] = [+((v.x + 1) / 2).toFixed(4), +((1 - v.y) / 2).toFixed(4)]; } Vivo.sai(); return { cor, maq, P };
    }, id);
    grava("i-" + id, r.cor); grava("i-" + id + "-m", r.maq); fs.writeFileSync(path.join(saida, "pistas-" + id + ".json"), JSON.stringify(r.P)); console.log("ok", id);
  }
  await b.close(); process.exit(0);
})().catch(e => { console.log("FALHA", e.message.slice(0, 500)); process.exit(1); });
