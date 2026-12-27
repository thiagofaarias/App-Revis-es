/* O guarda-roupa: junta corpo, cabelo, roupa e objeto numa malha só e pinta com as cores do personagem. */
window.Gente = (() => {
  const { T, V } = Vivo, GAV = ["pele", "cabelo", "a", "b", "c", "baixo", "sapato", "olho", "branco", "boca", "blush", "metal", "preto", "x1", "x2", "x3"];
  const PELES = ["#f3c9a5", "#e6ac7f", "#c98a5e", "#a06a45", "#7d4e31", "#5c3825"], CABS = ["#2a1c16", "#4a2f20", "#7a4a28", "#b98242", "#191514", "#9a9a9e", "#c9c4bd"];
  const PADRAO = { pele: PELES[1], cabelo: CABS[0], a: "#1c7ed6", b: "#ffffff", c: "#e5383b", baixo: "#39424e", sapato: "#2b2f36", olho: "#1d1512", branco: "#ffffff", boca: "#7a2f2a", blush: null, metal: ["#cfd4da", .3, .6], preto: "#23272d", x1: "#ffb000", x2: "#8a5a35", x3: "#74c0fc" };
  const RUG = { pele: .62, cabelo: .55, a: .8, b: .8, c: .5, baixo: .85, sapato: .42, olho: .16, branco: .5, boca: .5, blush: .7, metal: .3, preto: .5, x1: .55, x2: .6, x3: .3 };
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, mist = (a, b, k) => "#" + hex(a).map((x, i) => Math.round(x + (hex(b)[i] - x) * k).toString(16).padStart(2, "0")).join("");
  const TOPO = { camiseta: ["camiseta", "bracos"], camisa: ["camisa", "gola", "botoes"], social: ["camisa", "gola", "botoes", "gravata"], terno: ["camisa", "gola", "gravata", "paleto", "lapela"], jaleco: ["camisa", "gola", "jaleco"], vestido: ["vestido", "bracos", "saia", "pernas"], macacao: ["blusa", "bracos", "macacao"], colete: ["camiseta", "bracos", "colete"], avental: ["camisa", "gola", "avental"], time: ["camiseta", "bracos", "faixa"] };
  const BAIXO = { calca: ["calca", "cinto"], bermuda: ["bermuda", "pernas"], saia: ["saia", "pernas"], nada: [] };
  const cache = {}, CHAPEU = { bone: 1, capacete: 1, quepe: 1, palha: 1, chef: 1, touca: 1 }, CABELO = { curto: 1, topete: 1, chanel: 1, longo: 1, rabo: 1, coque: 1, crespo: 1, careca: 1 };
  /* debaixo do chapéu o cabelo encolhe até o couro cabeludo */
  function achata(p) { if (p.sob) return p.sob; const q = new Float32Array(p.pos), y0 = .862; for (let i = 0; i < q.length; i += 3) if (q[i + 1] > y0) { const x = q[i], y = q[i + 1] - .815, z = q[i + 2] + .008, r = Math.hypot(x, y, z), k = Math.min(1, .163 / r), t = Math.min(1, (q[i + 1] - y0) / .02); q[i] = x * (1 + (k - 1) * t); q[i + 1] = .815 + y * (1 + (k - 1) * t); q[i + 2] = -.008 + z * (1 + (k - 1) * t); } return p.sob = q; }
  /* o: { topo, baixo, pe, cab, extra:[…], cores:{…}, alt } */
  function monta(M, o) {
    const ch = M.id + JSON.stringify(o); if (cache[ch]) return cache[ch]; const alta = M.id[0] === "m";
    const l = ["cabeca", "olhos", "boca", "maos", ...TOPO[o.topo || "camiseta"], ...BAIXO[o.baixo || (o.topo === "vestido" || o.topo === "macacao" ? "nada" : "calca")], o.pe || "sapatos", ...(o.cab ? [].concat(o.cab) : ["curto"]), ...(o.extra || []), ...(o.cilios && alta ? ["cilios"] : [])].filter(k => M.pecas[k]);
    const cor = { ...PADRAO, ...o.cores }; if (!cor.blush) cor.blush = mist(cor.pele, "#e0574a", .3); const pal = GAV.map(k => { const c = [].concat(cor[k]); return [...hex(c[0]), Math.round((c[1] ?? RUG[k]) * 255), Math.round((c[2] ?? 0) * 255), Math.round((c[3] ?? 0) * 127)]; });
    let nv = 0, ni = 0; l.forEach(k => { nv += M.pecas[k].v; ni += M.pecas[k].idx.length; });
    const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), c = new Uint8Array(nv * 4), mt = new Uint8Array(nv * 4), si = new Uint8Array(nv * 4), sw = new Uint8Array(nv * 4), idx = new Uint16Array(ni); let v = 0, i = 0;
    for (const k of l) { const p = M.pecas[k]; pos.set(CABELO[k] && l.some(x => CHAPEU[x]) ? achata(p) : p.pos, v * 3); nor.set(p.nor, v * 4); si.set(p.si, v * 4); sw.set(p.sw, v * 4); for (let j = 0; j < p.v; j++) { const q = pal[p.cor[j]], a = (v + j) * 4; c[a] = q[0]; c[a + 1] = q[1]; c[a + 2] = q[2]; c[a + 3] = p.ao[j]; mt[a] = q[3]; mt[a + 1] = q[4]; mt[a + 2] = q[5]; } for (let j = 0; j < p.idx.length; j++) idx[i + j] = p.idx[j] + v; v += p.v; i += p.idx.length; }
    return cache[ch] = geo(pos, nor, c, mt, si, sw, idx);
  }
  function geo(pos, nor, c, mt, si, sw, idx) { const G = new T.BufferGeometry(), A = T.BufferAttribute; G.setAttribute("position", new A(pos, 3)); G.setAttribute("normal", new A(nor, 4, true)); G.setAttribute("cor", new A(c, 4, true)); G.setAttribute("mt", new A(mt, 4, true)); G.setAttribute("skinIndex", new A(si, 4)); G.setAttribute("skinWeight", new A(sw, 4, true)); G.setIndex(new A(idx, 1)); return G; }
  const cria = (M, o, mat) => new Ator(M, monta(M, o), mat, { esc: o.alt || 1, nome: o.nome, humor: o.humor });
  return { cria, monta, geo, PELES, CABS, mist, hex, GAV };
})();
