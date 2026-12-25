/* ---------- partida ---------- */
let mode = 'home',
  T = 0,
  W = 0,
  H = 0,
  D = 1,
  lay = {},
  V = null,
  G = null;
function begin(n, moves = [], used = { u: 0, h: 0 }) {
  const day = n === 'd' ? dayLevel() : null,
    L = day ? day.L : LEVELS[n],
    s = Rules.init(L);
  for (const c of moves) Rules.play(s, c);
  G = {
    ch: day ? new Date().getDay() : chapterOf(n),
    n,
    k: day && day.k,
    L,
    s,
    moves,
    used,
    art: day ? day.art : ARTS[n],
    end: 0,
    tip: -1,
    sent: {},
    groups: {},
  };
  [...L.seq].forEach(c => (G.groups[c] = (G.groups[c] || 0) + CAP));
  G.cells = splitCells(G.art, Object.keys(G.groups));
  clearWorld();
  V = { ropes: [], tiles: new Map(), slots: [], own: [], bits: [], paint: Array(NC).fill(0), conf: [] };
  for (const c in G.cells) for (const i of G.cells[c]) V.own[i] = c;
  G.shown = s.done;
  dress(G.ch);
  buildCols();
  fit();
  s.cols.forEach((col, c) =>
    col.forEach((t, r) => {
      if (r >= s.ptr[c]) addTile(t, 'col');
    }),
  );
  s.bank.forEach((t, j) => {
    if (t) addTile(t, 'bank', j);
  });
  s.act.forEach((b, i) => {
    const sl = { i, b: b ? b.i : -1, got: 0, off: 1, out: 0, q: [] };
    V.slots.push(sl);
    setBoat(sl);
    if (b) for (let k = 0; k < b.n; k++) sit(sl, newCapy(b.c));
  });
  tieRopes();
  const left = {};
  G.order = [];
  G.glow = {};
  V.tiles.forEach(v => (left[v.t.c] = (left[v.t.c] || 0) + 1));
  for (const c in G.groups) {
    G.sent[c] = G.groups[c] - (left[c] || 0);
    G.cells[c].slice(0, share(c, G.sent[c])).forEach(i => {
      V.paint[i] = 1;
      G.order.push(i);
    });
  }
  V.dirty = 1;
  keep();
  show('play');
  ui();
  if (!moves.length) {
    const msg = {
      0: 'Toque nas capivaras com a mesma fruta das canoas.',
      1: 'Sem canoa certa, elas esperam no cais. Só cabem 5!',
    }[n];
    const fresh = NEWS.filter(x => x.has && x.has(L) && !save.seen[x.id]);
    if (fresh.length) news(fresh);
    else if (msg) toast(msg, 5200);
    else if (n % 10 === 0) toast(`Novo lugar: ${CHAPTERS[G.ch].name}`, 2600);
  }
}
const share = (c, k) => Math.floor((k * G.cells[c].length) / G.groups[c]);
const keep = () => {
  save.cur = G && G.moves.length && !G.end ? { n: G.n, v: VER, k: G.k, m: G.moves, u: G.used } : null;
  store();
};
function tap(c) {
  if (mode !== 'play' || G.end) return;
  const s = G.s,
    t = Rules.front(s, c);
  if (!t) return;
  if (!Rules.moves(s).includes(c)) {
    const v = V.tiles.get(t.id);
    v.no = 0.4;
    sfx('no');
    buzz(20);
    toast(
      t.lock > s.done
        ? `Encha mais ${t.lock - s.done} ${t.lock - s.done > 1 ? 'canoas' : 'canoa'} para abrir esta caixa.`
        : Rules.shut(s, c) && Rules.free(s, c)
          ? 'A cancela está fechada. Ela abre na próxima jogada.'
          : !Rules.paired(s, t)
            ? 'Elas saem juntas: a dupla também precisa chegar à frente.'
            : t.mate && Rules.hole(s) >= 0
              ? 'Falta lugar no cais para as duas.'
              : 'O cais está cheio.',
      1900,
    );
    return;
  }
  G.tip = -1;
  G.moves = [...G.moves, c];
  sfx('tap');
  buzz(8);
  for (const e of Rules.play(s, c)) {
    if (e.k === 'boat') {
      if (e.b >= 0) V.slots[e.slot].q.push(e.b);
      continue;
    }
    const v = V.tiles.get(e.t.id);
    v.pop = 0.25;
    if (e.k === 'bank') {
      v.place = 'bank';
      v.j = e.j;
      hop(v, bankPos(e.j), 0.38, 1.5, () => sfx('bank'));
    } else {
      if (v.place === 'col') {
        v.place = 'fly';
        hop(v, new THREE.Vector3(colX(e.t.col) * 0.9, 0, 1.75), 0.24, 0.8);
      }
      v.go = { slot: e.slot, b: e.b };
    }
  }
  if (Rules.won(s)) G.end = 'win';
  else if (!Rules.moves(s).length) G.end = 'lose';
  ui();
  if (G.end !== 'lose') keep();
}
function undo() {
  if (!G.moves.length || G.used.u >= UNDOS) return;
  begin(G.n, G.moves.slice(0, -1), { u: G.used.u + 1, h: G.used.h });
  sfx('tap');
}
function hint() {
  if (G.end || G.used.h >= HINTS || G.tip >= 0) return;
  const p = Rules.solve(Rules.copy(G.s), 12000);
  if (!p) return toast(G.used.u < UNDOS ? 'Não achei saída daqui. Tente desfazer.' : 'Não achei saída daqui. Tente recomeçar.', 2600);
  G.tip = p[0];
  G.used.h++;
  ui();
  keep();
  sfx('open');
}
function ui() {
  const s = G.s,
    r = G.L.seq.length - s.done;
  $('ttl').textContent = G.k ? 'Desafio do dia' : `Fase ${G.n + 1}`;
  $('left').textContent = !r ? 'Desenho completo!' : r === 1 ? 'Falta 1 canoa' : `Faltam ${r} canoas`;
  if (G.k) $('ttl').textContent = 'Desafio';
  const u = UNDOS - G.used.u,
    h = HINTS - G.used.h;
  $('undo').textContent = `Desfazer ${u}`;
  $('undo').disabled = !u || !G.moves.length || G.end === 'win';
  $('hint').textContent = `Dica ${h}`;
  $('hint').disabled = !h || !!G.end;
  const q = [...G.L.seq.slice(s.next, s.next + 4)];
  $('next3').hidden = !q.length;
  $('next3').innerHTML = q
    .map((c, i) => (G.L.fog && i ? '<b aria-label="escondida">?</b>' : `<img src="${ICON[c]}" alt="${NAME[c]}">`))
    .join('');
  badges();
}
function finish() {
  if (G.end === 'win') {
    const used = G.used.u + G.used.h,
      st = used === 0 ? 3 : used < 3 ? 2 : 1,
      last = G.n === LEVELS.length - 1;
    if (G.k) {
      if (!save.day || save.day.k !== G.k) save.day = { k: G.k, s: streak() + 1 };
    } else save.stars[G.n] = Math.max(save.stars[G.n] || 0, st);
    if (!G.k) delete save.skip[G.n];
    save.cur = null;
    store();
    G.st = st;
    card(st);
    $('wt').textContent = G.art.name + '!';
    $('ws').innerHTML = [1, 2, 3].map(i => STAR(i <= st, 52)).join('');
    $('wp').textContent = G.k
      ? save.day.s > 1
        ? `${save.day.s} dias seguidos! Amanhã tem outro.`
        : 'Desafio vencido! Amanhã tem outro.'
      : !last && (G.n + 1) % 10 === 0
        ? `Próxima parada: ${CHAPTERS[chapterOf(G.n + 1)].name}`
        : last
          ? 'Você chegou ao último desenho!'
          : st === 3
            ? 'Sem ajuda nenhuma!'
            : 'Sem dica nem desfazer, são 3 estrelas.';
    $('next').textContent = G.k ? 'Voltar às fases' : last ? 'Ver o álbum' : 'Próxima fase';
    show('win');
    sfx('win');
    buzz([40, 40, 90]);
  } else {
    const r = G.L.seq.length - G.s.done,
      u = UNDOS - G.used.u;
    $('lp').textContent = `${r === 1 ? 'Faltava só 1 canoa' : `Faltavam ${r} canoas`} para terminar o desenho.`;
    if (!G.k) save.fails[G.n] = (save.fails[G.n] || 0) + 1;
    store();
    $('lskip').hidden = !!G.k || save.fails[G.n] < 3 || !!save.stars[G.n] || G.n === LEVELS.length - 1;
    $('lundo').hidden = !u;
    $('lundo').textContent = `Desfazer (${u})`;
    show('lose');
    sfx('lose');
  }
}
