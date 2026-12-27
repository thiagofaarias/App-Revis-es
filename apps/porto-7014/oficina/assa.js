/* node assa.js [nomes]  → mundo/elenco/<nome>.js */
import { writeFileSync, mkdirSync, readdirSync } from "node:fs";
const dir = new URL("../mundo/elenco/", import.meta.url), nomes = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(new URL("./elenco/", import.meta.url)).filter(f => f !== "comum.js").map(f => f.replace(".js", ""));
mkdirSync(dir, { recursive: true });
for (const n of nomes) { const t = Date.now(), b = (await import(`./elenco/${n}.js`)).default(), a = b.arquivo([1, .34, .1]); writeFileSync(new URL(n + ".js", dir), `/* Gerado por oficina/assa.js a partir de oficina/elenco/${n}.js */\n(window.Elenco = window.Elenco || {}).${a.id} = ${JSON.stringify(a)};\n`); console.log(n, a.lod.map(l => `${l.nv}v ${l.ni / 3}t`).join(" | "), (a.b.length / 1024 | 0) + " KB", ((Date.now() - t) / 1000).toFixed(1) + "s"); }
