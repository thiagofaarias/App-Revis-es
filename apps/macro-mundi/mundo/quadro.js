/* Gráficos em 3D: painel de vidro num cavalete, com as curvas em tubo que se deslocam sozinhas. */
(() => {
  const { ACO, OURO } = Kit, S = Math.sin, W = 2.2, H = 1.75, X0 = -W / 2 + .1, Y0 = .62;
  const pt = ([x, y], z = 0) => [X0 + x * (W - .3), Y0 + y * (H - .25), z];
  const AZ = "#2f8cff", VM = "#ff4b3e", VD = "#1fbf6b", AM = "#ffc21f", RX = "#b06cf0", CZ = "#9fb6c4";
  /* l: [pontos, cor, nome, posição do nome, {mov:[dx,dy], trac, fixo}] ; p: pontos marcados ; e: nomes dos eixos ; s: setas */
  const des = [[.08, .9], [.88, .14]], sob = [[.08, .14], [.88, .9]], hor = y => [[.06, y], [.92, y]], ver = x => [[x, .04], [x, .94]];
  const G = {
    IS: { e: ["Y", "i"], l: [[des, AZ, "IS", [.95, .12]]], p: [[.28, .71], [.68, .33]] }, ISinc: { e: ["Y", "i"], l: [[[[.4, .95], [.58, .08]], CZ, "", [0, 0]], [[[.06, .68], [.92, .34]], AZ, "IS", [.98, .34]]] },
    LM: { e: ["Y", "i"], l: [[sob, VM, "LM", [.92, .96]]], p: [[.28, .33], [.68, .71]] }, LMinc: { e: ["Y", "i"], l: [[[[.44, .08], [.6, .95]], CZ, "", [0, 0]], [[[.06, .34], [.92, .62]], VM, "LM", [.98, .64]]] },
    ISdir: { e: ["Y", "i"], l: [[sob, CZ, "LM", [.92, .96]], [[[.02, .78], [.62, .14]], AZ, "IS", [.7, .1], { mov: [.26, 0] }]] }, LMdir: { e: ["Y", "i"], l: [[des, CZ, "IS", [.95, .12]], [[[.04, .3], [.6, .92]], VM, "LM", [.66, .97], { mov: [.26, 0] }]] },
    quad: { e: ["Y", "i"], l: [[des, AZ, "IS", [.95, .12]], [sob, VM, "LM", [.92, .96]]], p: [[.48, .52]], t: [["1", .48, .84], ["2", .78, .52], ["3", .48, .2], ["4", .18, .52]] },
    fiscal: { e: ["Y", "i"], l: [[sob, VM, "LM", [.92, .96]], [[[.02, .78], [.62, .14]], AZ, "IS", [.7, .1], { mov: [.26, 0] }]] }, monet: { e: ["Y", "i"], l: [[des, AZ, "IS", [.95, .12]], [[[.04, .3], [.6, .92]], VM, "LM", [.66, .97], { mov: [.26, 0] }]] },
    armadilha: { e: ["Y", "i"], l: [[[[.05, .22], [.55, .22], [.72, .34], [.82, .9]], VM, "LM", [.84, .97]], [[[.06, .62], [.42, .06]], AZ, "IS", [.12, .72], { mov: [.18, 0] }]] }, classico: { e: ["Y", "i"], l: [[ver(.52), VM, "LM", [.6, .94]], [[[.12, .62], [.72, .06]], AZ, "IS", [.12, .72], { mov: [.14, .2] }]] },
    ISvert: { e: ["Y", "i"], l: [[ver(.5), AZ, "IS", [.58, .94]], [[[.08, .3], [.66, .92]], VM, "LM", [.72, .97], { mov: [.22, 0] }]] },
    DA: { e: ["Y", "P"], l: [[des, AZ, "DA", [.96, .14]]], p: [[.28, .71], [.68, .33]] }, OACP: { e: ["Y", "P"], l: [[[[.06, .22], [.4, .26], [.7, .46], [.86, .92]], VM, "OA", [.94, .94]]] }, OALP: { e: ["Y", "P"], l: [[ver(.56), VD, "OA longo", [.78, .92]], [des, AZ, "DA", [.96, .14], { mov: [.08, 0] }]], t: [["Yp", .56, -.1]] },
    chDA: { e: ["Y", "P"], l: [[sob, VM, "OA", [.92, .96]], [[[.02, .78], [.62, .14]], AZ, "DA", [.7, .1], { mov: [.26, 0] }]] }, ajuste: { e: ["Y", "P"], l: [[ver(.48), VD, "Yp", [.56, .94]], [[[.24, .94], [.9, .24]], AZ, "DA", [.96, .22]], [[[.2, .12], [.82, .74]], VM, "OA", [.9, .78], { mov: [-.14, .1] }]] },
    phillips: { e: ["u", "π"], l: [[[[.08, .92], [.2, .54], [.42, .28], [.9, .14]], RX, "Phillips", [.7, .34]]], p: [[.2, .54], [.62, .19]] }, phillipsE: { e: ["u", "π"], l: [[ver(.46), VD, "longo prazo", [.76, .94]], [[[.12, .56], [.3, .32], [.76, .12]], RX, "", [0, 0], { mov: [.04, .32] }]], t: [["un", .46, -.1]] },
    curvaJ: { e: ["tempo", "X−M"], l: [[hor(.5), CZ, "0", [-.04, .5]], [[[.08, .5], [.18, .3], [.3, .18], [.46, .34], [.62, .62], [.9, .9]], VD, "J", [.95, .82]]], bola: 1 },
    BP: { e: ["Y", "i"], l: [[[[.06, .24], [.92, .72]], VD, "BP", [.98, .76]]], t: [["superávit", .34, .72], ["déficit", .7, .24]] }, BPh: { e: ["Y", "i"], l: [[hor(.5), VD, "BP", [.98, .58]], [des, CZ, "IS", [.95, .12]], [sob, CZ, "LM", [.92, .96]]], t: [["i*", -.07, .5]] }, BPv: { e: ["Y", "i"], l: [[ver(.5), VD, "BP", [.58, .94]], [[[.02, .78], [.62, .14]], AZ, "IS", [.7, .1], { mov: [.26, 0] }]] },
    cruz: { e: ["Y", "gasto"], l: [[[[.03, .03], [.9, .92]], CZ, "45°", [.94, .82]], [[[.03, .34], [.92, .74]], AZ, "C + I", [.84, .6], { mov: [0, .1] }]] }
  };
  Pecas.quadro = (p, c, tipo) => {
    const g = G[tipo] || G.IS; p.cl(1.05, 1.15, .1, "branco", { n: 36, r: .3 }).to(1.08, .035, c, { rx: 90, y: .1, l: .5 });
    [-.75, .75].forEach(x => p.tb([[x * 1.05, .08, .34], [x * .95, .42, -.02]], .045, "madeira", { seg: 3 }).tb([[x * .8, .08, -.6], [x * .8, 1.3, -.14]], .03, "cafe", { seg: 3 }));
    p.cx(W + .16, H + .14, .1, "#0f2a44", { y: Y0 - .19, z: -.1, b: .04, r: .35 }).cx(W + .24, .08, .16, c, { y: Y0 - .25, z: -.08, b: .03 }).cx(W + .24, .06, .14, c, { y: Y0 + H - .1, z: -.09, b: .025 });
    for (let i = 1; i < 6; i++) p.cx(.006, H - .2, .01, "#31557a", { x: X0 + i * .33, y: Y0, z: -.045, b: 0 }).cx(W - .2, .006, .01, "#31557a", { x: 0, y: Y0 + i * .26, z: -.045, b: 0 });
    p.tb([pt([0, .97]), pt([0, 0]), pt([.02, 0])], .02, "branco", { seg: 8 }).tb([pt([0, 0]), pt([1.02, 0])], .02, "branco", { seg: 2 }).tx(g.e[1], g.e[1].length > 3 ? .56 : .28, .22, { x: X0 + (g.e[1].length > 3 ? .2 : .02), y: Y0 + H - .16, z: .03, cor: "sol" }).tx(g.e[0], g.e[0].length > 2 ? .52 : .28, .22, { x: X0 + W - .24, y: Y0 - .1, z: .03, cor: "sol" });
    const an = [];
    g.l.forEach(([pts, cor, nome, np, o = {}], k) => { const z = .03 + k * .022, q = o.mov ? p.parte(0, 0, 0) : p; q.tb(pts.map(a => pt(a, z)), .038, cor, { seg: pts.length < 3 ? 3 : 40, l: .55, r: .25 }); pts.slice(0, 1).concat(pts.slice(-1)).forEach(a => { const [x, y] = pt(a); q.es(.034, cor, { x, y, z, n: 8, l: .55 }); }); if (nome) { const [x, y] = pt(np); q.tx(nome, Math.max(.32, nome.length * .125), .24, { x: Math.min(x, W / 2 + .02), y, z: z + .05, cor }); }
      if (o.mov) { p.tb(pts.map(a => pt(a, z - .01)), .011, cor, { seg: pts.length < 3 ? 2 : 30, l: .3 }); an.push(t => { const u = .5 - .5 * Math.cos(Math.min(1, (t * .22) % 1.3) * Math.PI * 2 * .5), k = (t * .22) % 1.3 > 1 ? 1 - ((t * .22) % 1.3 - 1) / .3 : u; q.g.position.set(o.mov[0] * (W - .3) * k, o.mov[1] * (H - .25) * k, 0); }); } });
    (g.p || []).forEach(a => { const [x, y] = pt(a); p.es(.065, "branco", { x, y, z: .08, l: 1.2, n: 14 }); }); (g.t || []).forEach(([t, x, y]) => { const [a, b] = pt([x, y]); p.tx(t, Math.max(.28, t.length * .115), .23, { x: a, y: b, z: .09, cor: "branco" }); });
    if (g.bola) { const pts = g.l[1][0].map(a => new T3.Vector3(...pt(a, .08))), cr = new T3.CatmullRomCurve3(pts), b = p.parte(...pt(g.l[1][0][0], .08)); b.es(.08, "sol", { l: 2, n: 14 }); an.push(t => cr.getPoint((t * .2) % 1, b.g.position)); }
    return t => an.forEach(f => f(t));
  };
  Pecas.quadro.G = G;
  /* regime cambial: âncora ou boia, e o que acontece com a renda */
  const regime = fixo => (p, c, ef) => {
    PK.chao(p, "agua"); const q = p.parte(-.6, .1, 0); if (fixo) { p.cl(.1, .12, 1.3, "grafite", { x: -.6, n: 14 }).cx(.7, .1, .3, "grafite", { x: -.6, y: .05, b: .03 }); PK.moeda(p, { x: -.6, y: 1.7, r: .42 }, "US$"); p.placa("FIXO", .8, .26, "grafite", { x: -.6, y: .5, z: .16 }); } else { q.to(.42, .14, "laranja", { rx: 90, y: .06 }).cl(.05, .05, .6, "branco", { y: .1, n: 10 }); PK.moeda(q, { y: 1.05, r: .42 }, "US$"); p.placa("FLUTUA", .9, .26, c, { x: -.6, y: .12, z: .95 }); }
    p.cx(.72, .1, .72, "branco", { x: .62, y: .08, b: .03 }); const b = p.parte(.62, .18, 0); b.cx(.5, 1, .5, ef === "nada" ? "cinza" : "folha", { b: .04, r: .3 }); p.placa("Y", .34, .3, "azul", { x: .62, y: .02, z: .5 }); const s = p.parte(.62, 1.9, 0); if (ef === "nada") s.to(.2, .05, "verm", { arco: 300, l: .6 }).poe(new T3.ConeGeometry(.1, .2, 8), "verm", { x: .2, y: -.04, rz: 180, l: .6 }); else PK.seta(s, "folha", { rz: 90, l: .5 }, .6, .16);
    return t => { const k = (t * .3) % 1, u = ef === "nada" ? S(k * Math.PI) * .22 : Math.min(1, k * 1.8); b.g.scale.y = .8 + u * (ef === "nada" ? 1 : .7); s.g.position.y = .55 + b.g.scale.y + S(t * 2) * .03; if (ef === "nada") s.g.rotation.z = -t; if (!fixo) { q.g.position.y = .12 + S(t * 1.5) * .07; q.g.rotation.z = S(t * 1.2) * .1; } };
  };
  Pecas.regimeFx = regime(true); Pecas.regimeFl = regime(false);
})();
