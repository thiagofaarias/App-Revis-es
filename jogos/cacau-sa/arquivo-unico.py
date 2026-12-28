#!/usr/bin/env python3
"""Junta o jogo em um só HTML, para abrir sem internet: python3 arquivo-unico.py saida.html"""
import base64, json, pathlib, re, sys

pasta = pathlib.Path(__file__).parent
html = (pasta / "index.html").read_text("utf-8")
figuras = {f.stem: "data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode() for f in sorted((pasta / "img").glob("*.webp"))}
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: "<style>\n" + (pasta / m[1]).read_text("utf-8") + "\n</style>", html)
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: "<script>\n" + (pasta / m[1]).read_text("utf-8").replace("</script", "<\\/script") + "\n</script>", html)
html = html.replace("<script>", "<script>window.FIGURAS = " + json.dumps(figuras) + ";</script>\n<script>", 1)
saida = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "cacau-sa.html")
saida.write_text(html, "utf-8")
print(saida, round(saida.stat().st_size / 1e6, 1), "MB")
