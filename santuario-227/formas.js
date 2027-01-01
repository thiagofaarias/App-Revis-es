/* Lê os modelos comprimidos (modelos*.js) e devolve geometrias prontas. Posição em 16 bits, normal em 2 bytes e sombra de contato por vértice. */
window.Formas = (() => {
  const g = {}; let pronto = null;
  async function infla(b64) { const b = atob(b64), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()); }
  function monta(c, u) {
    const n = c.v, m = c.t * 3; let o = c.o; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = c.k || 1, S = new Uint8Array(n * K), I = new (n < 65536 ? Uint16Array : Uint32Array)(m);
    for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) P[i * 3 + k] = u[o + k * n + i] | u[o + (3 + k) * n + i] << 8;
    for (let k = 0; k < 3; k++) { let a = 0; for (let i = 0; i < n; i++) { a = (a + P[i * 3 + k]) & 65535; P[i * 3 + k] = c.lo[k] + a / 65535 * c.e[k]; } } o += n * 6;
    let a = 0, b = 0; for (let i = 0; i < n; i++) { a = (a + u[o + i]) << 24 >> 24; b = (b + u[o + n + i]) << 24 >> 24; let x = a / 127, y = b / 127, z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const t = x; x = (1 - Math.abs(y)) * (t >= 0 ? 1 : -1); y = (1 - Math.abs(t)) * (y >= 0 ? 1 : -1); } const l = Math.hypot(x, y, z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; } o += n * 2;
    for (let k = 0; k < K; k++) { a = 0; for (let i = 0; i < n; i++) { a = (a + u[o + i]) & 255; S[i * K + k] = a; } o += n; } a = 0; for (let i = 0; i < m; i++) { let z = 0; for (let b2 = 0; b2 < c.w; b2++) z |= u[o + b2 * m + i] << (8 * b2); a += z & 1 ? -((z + 1) >> 1) : z >> 1; I[i] = a; }
    const r = new THREE.BufferGeometry(); r.setAttribute("position", new THREE.BufferAttribute(P, 3)); r.setAttribute("normal", new THREE.BufferAttribute(N, 3)); r.setAttribute(K > 1 ? "luz" : "ao", new THREE.BufferAttribute(S, K, true)); r.setIndex(new THREE.BufferAttribute(I, 1)); r.userData = c; return r;
  }
  const abre = (...nomes) => Promise.all(nomes.map(async n => { const M = window.MODELOS[n]; if (!M || M.feito) return; const u = await infla(M.z); for (const k in M.c) g[k] = monta(M.c[k], u); M.feito = true; M.z = null; }));
  return { abre, g, nomes: () => Object.keys(g) };
})();
