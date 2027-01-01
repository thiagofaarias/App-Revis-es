/* Agenda das revisões. O mesmo arquivo vai no Portal de Estudos e nos nove jogos, para os dez contarem o tempo do mesmo jeito.
   Usa o FSRS-6, algoritmo aberto de repetição espaçada (github.com/open-spaced-repetition), com os pesos padrão dele.
   Cada pergunta guarda [caixa, dia da volta, vezes, estabilidade, dificuldade, última vez em ms, erros].
   Estabilidade é quantos dias a lembrança leva para cair a 90%: a pergunta volta quando chega lá.
   Notas: 0 acertou no chute (a memória conta como erro, mas a pergunta só volta amanhã), 1 errou, 2 lembrou em parte, 3 sabia, 4 muito fácil. */
window.Revisao = (() => {
  const W = [.212, 1.2931, 2.3065, 8.2956, 6.4133, .8334, 3.0194, .001, 1.8722, .1666, .796, 1.4835, .0614, .2629, 1.6483, .6014, 1.8729, .5425, .0912, .0658, .1542];
  const CURVA = -W[20], FATOR = Math.pow(.9, 1 / CURVA) - 1, TETO = 180;          // nada fica mais de 180 dias sem voltar
  const PRAZO = [0, 1, 3, 7, 16, 35], FIRMEZA = [.5, 2.3065, 4, 9, 20, 40];       // caixas antigas dos jogos e a estabilidade que elas valem
  const DATA = /^\d{4}-\d\d-\d\d$/, dois = n => String(n).padStart(2, "0"), num = s => { const [a, m, d] = s.split("-"); return Date.UTC(+a, m - 1, +d) / 864e5; };
  const data = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate()); };
  const soma = (s, n) => new Date((num(s) + n) * 864e5).toISOString().slice(0, 10), entre = (a, b) => num(b) - num(a);
  const chance = (dias, S) => Math.pow(1 + FATOR * Math.max(0, dias) / S, CURVA), prende = (x, a, b) => Math.min(b, Math.max(a, x));
  const dif0 = g => prende(W[4] - Math.exp((g - 1) * W[5]) + 1, 1, 10), casas = x => Math.round(x * 1e4) / 1e4;
  const sorte = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

  /* lê a pergunta guardada; a caixa antiga [caixa, dia, vezes] ganha estabilidade e dificuldade aproximadas */
  function le(b) {
    if (!Array.isArray(b) || !DATA.test(b[1])) return null; const c = prende(b[0] | 0, 0, 5), n = Math.max(1, b[2] | 0);
    if (b[3] > 0 && b[4] >= 1 && b[5] > 0) return { c, vem: b[1], n, S: b[3], D: b[4], t: b[5], l: b[6] | 0 };
    const l = n > c && c < 5 ? 1 : 0, [a, m, d] = soma(b[1], -PRAZO[c]).split("-");
    return { c, vem: b[1], n, S: FIRMEZA[c], D: l ? 6.5 : dif0(3), t: +new Date(+a, m - 1, +d, 12), l };
  }
  /* memória depois de uma resposta: d = dias desde a última vez */
  function memoria(S, D, d, g) {
    if (!S) return [W[g - 1], dif0(g)];
    const R = chance(d, S); let s;
    if (d < 1) { const k = Math.pow(S, -W[19]) * Math.exp(W[17] * (g - 3 + W[18])); s = S * (g > 1 ? Math.max(1, k) : k); }
    else if (g === 1) s = Math.min(S / Math.exp(W[17] * W[18]), W[11] * Math.pow(D, -W[12]) * (Math.pow(S + 1, W[13]) - 1) * Math.exp((1 - R) * W[14]));
    else s = S * (1 + Math.exp(W[8]) * (11 - D) * Math.pow(S, -W[9]) * (Math.exp((1 - R) * W[10]) - 1) * (g === 2 ? W[15] : g === 4 ? W[16] : 1));
    const p = D - W[6] * (g - 3) * (10 - D) / 9; return [prende(s, .001, 36500), prende(W[7] * (W[4] - Math.exp(3 * W[5]) + 1) + (1 - W[7]) * p, 1, 10)];
  }
  /* quem estudou junto não volta tudo no mesmo dia: a data varia até 8%, sempre igual para a mesma pergunta */
  function prazo(S, k, n) { const p = prende(Math.round(S), 1, TETO); if (p < 3) return p; const f = Math.max(1, Math.round(p * .08)); return Math.min(TETO, p + sorte(k + n) % (2 * f + 1) - f); }
  function passo(b, g, k, agora = Date.now()) {
    const v = le(b), h = data(agora), d = v ? Math.max(0, entre(data(v.t), h)) : 0, [S, D] = memoria(v && v.S, v && v.D, d, g || 1), n = (v ? v.n : 0) + 1, p = !g ? 1 : g === 1 ? 0 : v && !v.c && !d ? 1 : prazo(S, k, n);      // refez no mesmo dia do erro: volta amanhã, para conferir se ficou
    const deNovo = v && !v.c && !d;                                               // errar duas vezes no mesmo dia conta um erro só
    return [g === 1 ? 0 : p < 3 ? 1 : p < 7 ? 2 : p < 16 ? 3 : p < 35 ? 4 : 5, soma(h, p), n, casas(S), casas(D), agora, (v ? v.l : 0) + (g === 1 && !deNovo ? 1 : 0)];
  }
  /* de duas cópias da mesma pergunta vale a mais recente */
  const maisNova = (a, b) => { const x = le(a), y = le(b); return !y ? false : !x || y.t > x.t || y.t === x.t && (y.n > x.n || y.n === x.n && Math.min(7, b.length) > a.length); };
  function une(a = {}, b = {}) { const r = { ...a }; for (const k in b) if (maisNova(r[k], b[k])) r[k] = b[k]; return r; }
  const lembra = (b, h = data()) => { const v = le(b); return v ? chance(Math.max(0, entre(data(v.t), h)), v.S) : 0; };
  return { data, soma, entre, chance, le, passo, maisNova, une, lembra, memoria, prazo, W };
})();
