// Gerador de fases: usado por ferramentas/gerar-fases.js (fases fixas) e pelo desafio do dia.
function levelMaker(R, seed) {
  let sd = seed;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
    pick = n => (rnd() * n) | 0;
  // Fração de vitórias de um jogador que não planeja: mede a dificuldade.
  const rate = (L, n) => {
    let w = 0;
    for (let i = 0; i < n; i++) {
      const s = R.init(L);
      for (;;) {
        const m = R.moves(s);
        if (!m.length) break;
        const good = m.filter(c => R.boat(s, R.front(s, c).c) >= 0);
        const inb = m.filter(c => s.bank.some(b => b && b.c === R.front(s, c).c));
        const p = good.length ? good : inb.length && rnd() < 0.5 ? inb : m;
        R.play(s, p[pick(p.length)]);
      }
      if (R.won(s)) w++;
    }
    return w / n;
  };
  // Receita da fase n: tamanho, dificuldade (taxa de vitória de quem não planeja) e novidades em jogo.
  // Até a 15 a curva só sobe. Depois ela ondula, com fases de respiro entre as mais duras.
  function recipe(n) {
    if (n < 16) {
      const i = n - 1;
      return {
        boats: Math.min(17, 5 + Math.floor(i * 0.68)),
        act: n < 3 ? 2 : 2 + (n % 3 === 0),
        cols: n < 3 ? 3 : n < 8 ? 4 : 5,
        target: n === 1 ? 1 : Math.max(0.06, 0.92 - i * 0.055),
        hide: n < 5 ? 0 : n === 5 ? 0.3 : [0.12, 0.2, 0.28][n % 3],
        crates: n < 9 ? 0 : n === 9 ? 2 : 1 + (n % 3),
        gates: n === 13 || n === 14 ? [1] : [],
        ties: 0,
        croc: 0,
        fog: 0,
      };
    }
    const p = (n - 1) % 10,
      ch = Math.floor((n - 1) / 10),
      intro = n === 21 || n === 31 || n === 41;
    return {
      boats: intro ? 11 : [12, 15, 14, 16, 13, 15, 17, 14, 16, 18][p],
      act: 2 + ((n + ch) % 2),
      cols: 5,
      target: intro ? 0.4 : [0.26, 0.14, 0.18, 0.09, 0.28, 0.14, 0.07, 0.2, 0.09, 0.05][p] * (1.06 - ch * 0.05),
      hide: intro ? 0 : [0.1, 0.25, 0, 0.18, 0.12][(n + ch) % 5],
      crates: intro ? 0 : [2, 0, 3, 1][(n + ch) % 4],
      gates: intro ? [] : [[], [1], [], [1, 3], [2], []][(n + ch) % 6],
      ties: n < 21 ? 0 : n === 21 ? 2 : [0, 2, 1, 3, 0, 2][(n + ch) % 6],
      croc: n < 31 ? 0 : n === 31 ? 4 : [0, 6, 0, 9, 0][(n + ch) % 5],
      fog: n < 41 ? 0 : +(n === 41 || (n + ch) % 4 === 2),
    };
  }
  // Amarra pares em filas vizinhas e linhas próximas
  function tie(cols, count) {
    for (let id = 1, t = 0; id <= count && t < 40; t++) {
      const c = pick(cols.length - 1),
        a = cols[c],
        b = cols[c + 1],
        r = (id === 1 ? 1 : 2) + pick(Math.min(a.length, b.length) - 3),
        q = Math.max(1, r + pick(3) - 1);
      if (!a[r] || !b[q] || a[r].length > 1 || b[q].length > 1) continue;
      a[r] += '~' + id;
      b[q] += '~' + id++;
    }
  }
  function make(a, n, tries = 900, games = 60, tol = 0.02) {
    const { boats: B, act, cols: C, target, hide, crates, gates, ties, croc, fog } = recipe(n);
    const cs = Object.keys(a.cells),
      k = {};
    cs.forEach(c => (k[c] = 1));
    for (let t = cs.length; t < B; t++) {
      const c = cs.slice().sort((x, y) => a.cells[y].length ** 0.7 / k[y] - a.cells[x].length ** 0.7 / k[x])[0];
      k[c]++;
    }
    let best = null,
      bd = 9;
    for (let tr = 0; tr < tries && bd > tol; tr++) {
      const seq = cs.flatMap(c => Array(k[c]).fill(c));
      for (let j = seq.length; j-- > 1;) {
        const q = pick(j + 1);
        [seq[j], seq[q]] = [seq[q], seq[j]];
      }
      const noise = 2 + rnd() * (4 + Math.min(n, 30)),
        g = seq.flatMap((c, j) => [0, 1, 2].map(() => ({ c, k: j * 3 + rnd() * noise * 3 }))).sort((x, y) => x.k - y.k),
        cols = Array.from({ length: C }, () => []);
      g.forEach(x => {
        const m = Math.min(...cols.map(c => c.length)),
          o = cols.filter(c => c.length <= m + 1);
        o[pick(o.length)].push(x.c);
      });
      tie(cols, ties);
      cols.forEach(c =>
        c.forEach((t, r) => {
          if (r && t.length === 1 && rnd() < hide) c[r] += '?';
        }),
      );
      for (let j = 0; j < crates; j++) {
        const c = cols[pick(C)],
          r = 1 + pick(c.length - 2),
          at = Math.max(1, Math.round(((r * C) / 3) * (0.6 + rnd() * 0.5)));
        if (c[r].length === 1) c[r] += '!' + Math.min(seq.length - 2, at);
      }
      const L = { act, seq: seq.join(''), cols };
      if (gates.length) L.gate = cols.map((_, j) => (gates.includes(j) ? pick(2) : null));
      if (croc) L.croc = croc;
      if (fog) L.fog = 1;
      const d = Math.abs(rate(L, games) - target);
      if (d >= bd) continue;
      const sol = R.solve(R.init(L), 5000);
      if (!sol) continue;
      const s = R.init(L);
      sol.forEach(c => {
        if (!R.moves(s).includes(c)) throw 'x';
        R.play(s, c);
      });
      if (!R.won(s)) throw 'não venceu';
      bd = d;
      best = L;
    }
    if (best) delete best.tiles;
    return best;
  }
  return { make, rate, recipe };
}
if (typeof module !== 'undefined') module.exports = levelMaker;
