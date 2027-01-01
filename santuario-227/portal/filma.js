/* Filma cena.html para o Portal: img/p-santuario.webp, img/o-santuario.webp e video/santuario.mp4.
   Uso: node portal/filma.js <pasta de saída> [prova=0,40] [vista]. Precisa de Playwright e ffmpeg. Sem placa de vídeo leva alguns minutos. */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), { execFile, execFileSync } = require("child_process"), os = require("os");
const raiz = path.join(__dirname, ".."), fora = process.argv[2], prova = (process.argv[3] || "").replace("prova=", ""), vista = process.argv[4] || "montanha", VOLTA = 150, FUSAO = 30, LADO = prova ? 720 : 1200, CAMERAS = 3, TIPO = { html: "text/html", js: "text/javascript" };
const sv = http.createServer((q, r) => { try { const p = path.join(raiz, decodeURIComponent(q.url.split("?")[0])), b = fs.readFileSync(p); r.writeHead(200, { "content-type": (TIPO[p.split(".").pop()] || "text/plain") + ";charset=utf-8" }); r.end(b); } catch (e) { r.writeHead(404); r.end(); } }).listen(0);
(async () => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), "santuario-")), nome = i => path.join(pasta, `b${String(i).padStart(3, "0")}.png`), ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a]);
  const camera = async lista => { const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: LADO, height: LADO } }); p.setDefaultTimeout(180000); p.on("pageerror", e => console.log("ERRO", e.message)); await p.goto(`http://localhost:${sv.address().port}/portal/cena.html?vista=${vista}`); await p.evaluate(() => window.pronto); for (const i of lista) { const d = await p.evaluate(i => pinta(i), i); fs.writeFileSync(nome(i), Buffer.from(d.split(",")[1], "base64")); } await b.close(); };
  if (prova) { await camera(prova.split(",").map(Number)); for (const i of prova.split(",")) ff("-i", nome(+i), path.join(fora, `prova-${vista}-${i}.png`)); }
  else {
    const t = VOLTA + FUSAO; await Promise.all([...Array(CAMERAS).keys()].map(c => camera([...Array(t).keys()].filter(i => i % CAMERAS === c))));
    const reduz = "scale=960:960:flags=lanczos"; for (let i = 0; i < VOLTA; i++) { const s = path.join(pasta, `q${String(i).padStart(3, "0")}.png`); if (i < FUSAO) ff("-i", nome(i + VOLTA), "-i", nome(i), "-filter_complex", `[0][1]blend=all_expr='A*(1-${i / FUSAO})+B*${i / FUSAO}',${reduz}`, "-frames:v", "1", s); else ff("-i", nome(i), "-vf", reduz, s); }
    for (const d of ["img", "video"]) fs.mkdirSync(path.join(fora, d), { recursive: true }); const q = path.join(pasta, "q%03d.png"); ff("-framerate", "30", "-i", q, "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-preset", "slow", "-crf", "21", "-movflags", "+faststart", "-an", path.join(fora, "video/santuario.mp4"));
    ff("-i", path.join(pasta, "q000.png"), "-c:v", "libwebp", "-quality", "82", path.join(fora, "img/p-santuario.webp")); ff("-i", path.join(pasta, "q000.png"), "-vf", "scale=216:216:flags=lanczos", "-c:v", "libwebp", "-quality", "84", path.join(fora, "img/o-santuario.webp"));
  }
  fs.rmSync(pasta, { recursive: true }); sv.close();
})().catch(e => { console.log(e.message); process.exit(1); });
