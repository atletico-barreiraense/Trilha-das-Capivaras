/* ---------- telas ---------- */
function show(m) {
  mode = m;
  for (const i of ['home', 'win', 'lose', 'book', 'opt', 'help', 'ios']) $(i).hidden = i !== m;
  $('play-ui').hidden = !['play', 'lose'].includes(m);
  $('play-ui').inert = m !== 'play'; // atrás de outra tela, nada recebe foco
  $('toast').classList.remove('on');
  if (m === 'home') {
    if (save.cur && save.cur.n === 'd' && save.cur.k !== today()) save.cur = null;
    const n = save.cur ? save.cur.n : current();
    $('play').textContent = n === 'd' ? 'Continuar desafio' : save.cur ? `Continuar fase ${n + 1}` : `Jogar fase ${n + 1}`;
    const k = streak();
    $('dinfo').textContent =
      save.day && save.day.k === today()
        ? `Feito! ${k} ${k > 1 ? 'dias seguidos' : 'dia'}`
        : k
          ? `${k} ${k > 1 ? 'dias seguidos' : 'dia'}`
          : 'Um por dia';
    $('ainfo').textContent = `${painted()} de ${ARTS.length}`;
    offerInstall();
  }
  icons();
}
// Prévia clarinha do desenho: ligada, ou desligada para ser surpresa
function eyes() {
  const on = save.ghost,
    svg = `<svg width="28" height="24" fill="none" stroke="#3b1f1a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12Q14 -4 26 12Q14 28 2 12Z"/><circle cx="14" cy="12" r="3.500" fill="#3b1f1a"/>${on ? '' : '<path d="M4 22L24 2" stroke="#fff8ea" stroke-width="8"/><path d="M4 22L24 2"/>'}</svg>`;
  $('eye').innerHTML = svg + (on ? 'Desenho à mostra' : 'Desenho surpresa');
  $('eye2').innerHTML = svg;
  for (const i of ['eye', 'eye2']) {
    $(i).setAttribute('aria-pressed', on);
    $(i).setAttribute('aria-label', on ? 'Desenho à mostra. Tocar para deixar surpresa' : 'Desenho surpresa. Tocar para mostrar');
  }
}
$('eye').onclick = $('eye2').onclick = () => {
  save.ghost = !save.ghost;
  store();
  audio();
  sfx('tap');
  eyes();
  if (V) V.dirty = 1;
  if (mode === 'play') toast(save.ghost ? 'Desenho à mostra' : 'Desenho surpresa', 1300);
};
function icons() {
  eyes();
  for (const i of ['snd', 'snd2']) {
    $(i).innerHTML =
      `<svg width="26" height="24" fill="none" stroke="#3b1f1a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8h5l6-5v18l-6-5H2z" fill="#3b1f1a"/>${save.mute ? '<path d="M18 8l6 8M24 8l-6 8"/>' : '<path d="M18 8q3 4 0 8M22 5q5 7 0 14"/>'}</svg>`;
    $(i).setAttribute('aria-label', save.mute ? 'Ligar som' : 'Desligar som');
  }
}
let tt;
function toast(m, ms = 2200) {
  $('toast').firstChild.textContent = m;
  $('toast').classList.add('on');
  clearTimeout(tt);
  tt = setTimeout(() => $('toast').classList.remove('on'), ms);
}
let from = 'home';
function book(f) {
  from = f;
  const r = reached();
  $('bp').textContent = `${painted()} de ${ARTS.length} desenhos pintados`;
  $('grid').innerHTML = '';
  ARTS.forEach((a, i) => {
    if (i % 10 === 0) {
      const h = document.createElement('h3'),
        got = [...Array(10)].reduce((s, _, k) => s + (save.stars[i + k] || 0), 0);
      const name = document.createElement('span'),
        sum = document.createElement('small');
      name.textContent = CHAPTERS[chapterOf(i)].name;
      sum.innerHTML = STAR(1, 16);
      sum.prepend(`${got}/30 `);
      h.append(name, sum);
      $('grid').append(h);
    }
    const b = document.createElement('button'),
      c = document.createElement('canvas'),
      n = save.stars[i] || 0;
    pixels(c, a, !!n);
    const t = document.createElement('div');
    t.textContent = i + 1;
    const s = document.createElement('div');
    s.className = 'st';
    s.innerHTML = n ? [1, 2, 3].map(k => STAR(k <= n, 16)).join('') : '';
    b.append(c, t, s);
    b.disabled = i > r && !n;
    if (i === r) b.className = 'now';
    b.setAttribute('aria-label', `Fase ${i + 1}${n ? ', ' + a.name : i > r ? ', bloqueada' : ''}`);
    b.onclick = () => {
      audio();
      sfx('tap');
      save.cur && save.cur.n === i ? resume() : begin(i);
    };
    $('grid').append(b);
  });
  show('book');
  const now = $('grid').querySelector('.now');
  $('book').scrollTop = 0;
  if (now && r > 7) now.scrollIntoView({ block: 'center' });
}
const resume = () => {
  const c = save.cur;
  try {
    begin(c.n, c.m, c.u, c.k || undefined);
  } catch {
    save.cur = null;
    begin(current());
  }
};
$('play').onclick = () => {
  audio();
  sfx('tap');
  save.cur ? resume() : begin(current());
};
$('daily').onclick = () => {
  audio();
  sfx('tap');
  save.cur && save.cur.n === 'd' && save.cur.k === today() ? resume() : begin('d');
};
$('album').onclick = () => {
  audio();
  book('home');
};
$('walbum').onclick = () => book('home');
$('bback').onclick = () => show(from);
$('snd').onclick = $('snd2').onclick = () => {
  save.mute = !save.mute;
  store();
  audio();
  icons();
};
$('exit').onclick = $('lhome').onclick = () => {
  if (mode === 'lose') save.cur = null;
  store();
  show('home');
};
$('undo').onclick = $('lundo').onclick = undo;
$('hint').onclick = hint;
$('lre').onclick = $('wre').onclick = () => {
  sfx('tap');
  again();
};
// No meio da fase, recomeçar pede um segundo toque
let sure = 0;
$('redo').onclick = () => {
  sfx('tap');
  if (G.moves.length > 5 && performance.now() - sure > 2600) {
    sure = performance.now();
    return toast('Toque de novo para recomeçar a fase.', 2500);
  }
  sure = 0;
  again();
};
$('lskip').onclick = () => {
  sfx('tap');
  save.skip[G.n] = 1;
  save.cur = null;
  begin(G.n + 1);
};
$('next').onclick = () => {
  sfx('tap');
  if (G.k) show('home');
  else if (G.n + 1 < LEVELS.length) begin(G.n + 1);
  else book('home');
};
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => {
  if (e.button) return;
  audio();
  if (mode !== 'play') return;
  if (G.party) {
    V.paint.fill(1);
    V.dirty = 1;
    G.wait = 99;
    return;
  }
  const c = pickCol(e.clientX, e.clientY);
  if (c >= 0) tap(c);
});
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!$('news').hidden) return;
  if (e.code === 'Escape') {
    if (mode === 'play') $('exit').click();
    else if (mode === 'book') $('bback').click();
    else if (mode === 'opt') $('oback').click();
    else if (mode === 'help') $('hback').click();
  } else if (mode === 'play') {
    const d = /^(?:Digit|Numpad)([1-5])$/.exec(e.code);
    if (d) {
      audio();
      tap(d[1] - 1);
    } else if (e.code === 'KeyZ') undo();
    else if (e.code === 'KeyH') hint();
  }
});
document.addEventListener('visibilitychange', () => {
  if (ac) (document.hidden ? ac.suspend() : ac.resume()).catch(() => {});
  if (!document.hidden && mode === 'home') show('home'); // o dia pode ter virado
});
// Jogo aberto em duas abas: uma aproveita o progresso da outra em vez de apagar
addEventListener('storage', e => {
  if (e.key !== KEY || !e.newValue) return;
  Progress.merge(save, readSave());
  if (mode === 'home') show('home');
});
