/* Gera dist/site (vários arquivos, para o Artifact) e dist/arquipelago-dos-regimes.html (arquivo único, abre sem internet). */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.dirname(fileURLToPath(import.meta.url)), S = R + "/src/", A = R + "/assets/", O = R + "/dist/";
fs.rmSync(O, { recursive: true, force: true }); fs.mkdirSync(O + "site/assets", { recursive: true });
for (const f of fs.readdirSync(S)) fs.copyFileSync(S + f, O + "site/" + f);
for (const f of fs.readdirSync(A)) fs.copyFileSync(A + f, O + "site/assets/" + f);
const b64 = f => fs.readFileSync(A + f).toString("base64");
let html = fs.readFileSync(S + "index.html", "utf8");
const css = fs.readFileSync(S + "estilo.css", "utf8").replace(/url\(assets\/([\w-]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`);
fs.writeFileSync(O + "site/estilo.css", css); for (const f of ["fredoka", "figtree"]) fs.rmSync(O + `site/assets/${f}.woff2`);   // fontes embutidas
html = html.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`);
const imgs = Object.fromEntries(fs.readdirSync(A).filter(f => f.endsWith(".webp")).map(f => [f.slice(0, -5), "data:image/webp;base64," + b64(f)]));
const malhas = fs.readdirSync(A).filter(f => f.endsWith(".js")).map(f => fs.readFileSync(A + f, "utf8")).join("\n");
let primeiro = true;
html = html.replace(/<script src="([\w.]+)"><\/script>/g, (_, f) => { const pre = primeiro ? `<script>window.ASSETS=${JSON.stringify(imgs)}</script>\n<script>${malhas}</script>\n` : ""; primeiro = false; return pre + `<script>\n${fs.readFileSync(S + f, "utf8")}</script>`; });
fs.writeFileSync(O + "arquipelago-dos-regimes.html", html);
console.log("ok", (html.length / 1e6).toFixed(1) + " MB");
