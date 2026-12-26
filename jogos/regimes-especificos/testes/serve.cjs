/* Serve dist/ por http. Em file:// o Chromium de teste às vezes perde o localStorage ao recarregar, mesmo numa página vazia. */
const http = require("http"), fs = require("fs"), path = require("path"), RAIZ = path.join(__dirname, "../dist");
const TIPO = { ".html": "text/html;charset=utf-8", ".js": "text/javascript;charset=utf-8", ".css": "text/css;charset=utf-8", ".webp": "image/webp", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png" };
module.exports = () => new Promise(ok => {
  const s = http.createServer((q, r) => { const f = path.join(RAIZ, path.normalize(decodeURIComponent(q.url.split("?")[0]))); if (!f.startsWith(RAIZ)) return r.writeHead(403).end(); fs.readFile(f, (e, d) => e ? r.writeHead(404).end() : r.writeHead(200, { "content-type": TIPO[path.extname(f)] || "application/octet-stream" }).end(d)); });
  s.listen(0, "127.0.0.1", () => { s.unref(); ok(`http://127.0.0.1:${s.address().port}/arquipelago-dos-regimes.html`); });
});
