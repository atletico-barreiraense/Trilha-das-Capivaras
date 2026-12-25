// Regras do jogo, sem desenho: usadas pela página e pelo gerador de fases.
// Fase: { act, seq: 'rgb..', cols: [['r','g?','b!3','y~1'],..], gate: [null|0|1,..], croc: n }
// '?'  = fruta escondida até chegar à frente
// '!n' = caixa que abre após n canoas cheias
// '~k' = capivaras amarradas: as duas com o mesmo k saem juntas, quando ambas estão na frente
// gate = cancela que abre e fecha a cada jogada; croc = o jacaré ocupa um lugar do cais até n canoas cheias
const SLOTS = 5,
  CAP = 3;
const Rules = {
  parse(L) {
    const cols = L.cols.map((c, i) =>
      c.map((t, r) => {
        const lock = /!(\d+)/.exec(t),
          tie = /~(\d+)/.exec(t);
        return {
          id: i * 100 + r,
          col: i,
          row: r,
          c: t[0],
          hid: t.includes('?'),
          lock: lock ? +lock[1] : 0,
          tie: tie ? +tie[1] : 0,
          mate: null,
        };
      }),
    );
    const open = {};
    for (const t of cols.flat())
      if (t.tie) {
        const m = open[t.tie];
        if (m) [t.mate, m.mate] = [m, t];
        else open[t.tie] = t;
      }
    return cols;
  },
  init(L) {
    const act = [];
    for (let i = 0; i < L.act; i++) act.push(L.seq[i] ? { i, c: L.seq[i], n: 0 } : null);
    return {
      L,
      cols: L.tiles || (L.tiles = Rules.parse(L)),
      ptr: L.cols.map(() => 0),
      act,
      next: L.act,
      bank: Array(SLOTS).fill(null),
      moves: 0,
      done: 0,
    };
  },
  copy: s => ({
    L: s.L,
    cols: s.cols,
    ptr: s.ptr.slice(),
    act: s.act.map(b => b && { i: b.i, c: b.c, n: b.n }),
    next: s.next,
    bank: s.bank.slice(),
    moves: s.moves,
    done: s.done,
  }),
  front: (s, c) => s.cols[c][s.ptr[c]],
  boat(s, c) {
    let k = -1;
    s.act.forEach((b, i) => {
      if (b && b.c === c && b.n < CAP && (k < 0 || b.n > s.act[k].n)) k = i;
    });
    return k;
  },
  // O jacaré deita no último lugar do cais até a canoa de número `croc` partir.
  croc: s => (s.L.croc || 0) > s.done,
  hole(s) {
    const j = s.bank.indexOf(null);
    return j === SLOTS - 1 && Rules.croc(s) ? -1 : j;
  },
  // A dupla está na frente das duas filas?
  paired: (s, t) => !t.mate || s.ptr[t.mate.col] === t.mate.row,
  free(s, c) {
    const t = Rules.front(s, c);
    if (!t || t.lock > s.done || !Rules.paired(s, t)) return false;
    if (Rules.hole(s) >= 0 && !t.mate) return true;
    if (!t.mate) return Rules.boat(s, t.c) >= 0;
    return t.mate.lock <= s.done && Rules.send(Rules.copy(s), t, []) && true;
  },
  shut(s, c) {
    const t = Rules.front(s, c),
      bar = i => s.L.gate && s.L.gate[i] != null && (s.moves + s.L.gate[i]) % 2 === 1;
    return !!(bar(c) || (t && t.mate && bar(t.mate.col)));
  },
  moves(s) {
    const f = s.cols.map((_, i) => i).filter(i => Rules.free(s, i)),
      o = f.filter(i => !Rules.shut(s, i));
    return o.length ? o : f;
  },
  feed(s, t, ev) {
    const k = Rules.boat(s, t.c);
    if (k < 0) return false;
    const b = s.act[k];
    b.n++;
    ev.push({ k: 'go', t, slot: k, b: b.i });
    if (b.n === CAP) {
      s.done++;
      const i = s.next < s.L.seq.length ? s.next++ : -1;
      s.act[k] = i < 0 ? null : { i, c: s.L.seq[i], n: 0 };
      ev.push({ k: 'boat', slot: k, b: i });
      if (i >= 0)
        for (let j = 0; j < SLOTS; j++) {
          const w = s.bank[j];
          if (w && Rules.boat(s, w.c) >= 0) {
            s.bank[j] = null;
            Rules.feed(s, w, ev);
          }
        }
    }
    return true;
  },
  // Manda a capivara (e a dupla dela) para a canoa ou para o cais; false se faltar lugar.
  send(s, t, ev) {
    for (const x of t.mate ? [t, t.mate] : [t]) {
      s.ptr[x.col]++;
      if (Rules.feed(s, x, ev)) continue;
      const j = Rules.hole(s);
      if (j < 0) return false;
      s.bank[j] = x;
      ev.push({ k: 'bank', t: x, j });
    }
    return true;
  },
  play(s, c) {
    const ev = [];
    Rules.send(s, Rules.front(s, c), ev);
    s.moves++;
    return ev;
  },
  won: s => s.done === s.L.seq.length,
  order(s, m) {
    const v = c => {
      const f = Rules.front(s, c).c;
      const k = Rules.boat(s, f);
      if (k >= 0) return 100 + s.act[k].n;
      const w = s.bank.filter(b => b && b.c === f).length;
      const d = s.L.seq.indexOf(f, s.next);
      return (d < 0 ? -50 : -(d - s.next)) + w;
    };
    return m
      .map(c => [v(c), c])
      .sort((a, b) => b[0] - a[0])
      .map(x => x[1]);
  },
  // Busca um caminho até a vitória; null se não achar dentro do limite.
  solve(s0, limit = 20000) {
    const seen = new Set();
    let n = 0;
    const go = (s, p) => {
      if (Rules.won(s)) return p;
      if (++n > limit) return null;
      const k = s.ptr.join() + '|' + s.act.map(b => (b ? b.i + '.' + b.n : '')).join() + '|' + (s.moves % 2);
      if (seen.has(k)) return null;
      seen.add(k);
      for (const c of Rules.order(s, Rules.moves(s))) {
        const q = Rules.copy(s);
        Rules.play(q, c);
        const r = go(q, [...p, c]);
        if (r || n > limit) return r;
      }
      return null;
    };
    return go(s0, []);
  },
};
if (typeof module !== 'undefined') module.exports = Rules;
