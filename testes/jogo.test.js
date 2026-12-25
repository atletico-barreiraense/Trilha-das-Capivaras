const test = require('node:test'),
  assert = require('node:assert'),
  fs = require('fs'),
  path = require('path');
const root = path.join(__dirname, '..'),
  js = f => require(path.join(root, 'js', f));
const Rules = js('regras.js'),
  ARTS = js('quadros.js'),
  LEVELS = js('fases.js'),
  levelMaker = js('gerador.js');
const L = (cols, seq, extra) => ({ act: 1, seq, cols, ...extra });

function check(level, art, name) {
  const need = {};
  for (const c of level.seq) need[c] = (need[c] || 0) + 3;
  for (const t of level.cols.flat()) need[t[0]]--;
  assert.ok(
    Object.values(need).every(n => n === 0),
    `${name}: frutas e canoas não batem`,
  );
  // Uma fase pode juntar cores com poucos cubinhos, mas toda fruta dela precisa existir no desenho
  for (const c of level.seq) assert.ok(art.px.includes(c), `${name}: a cor ${c} não está no desenho`);
  const s = Rules.init(level),
    p = Rules.solve(Rules.init(level), 60000);
  assert.ok(p, `${name}: sem solução`);
  for (const c of p) {
    assert.ok(Rules.moves(s).includes(c), `${name}: jogada inválida`);
    Rules.play(s, c);
  }
  assert.ok(Rules.won(s), `${name}: o caminho não vence`);
}

test('há uma fase para cada desenho e todas têm solução', () => {
  assert.equal(LEVELS.length, ARTS.length);
  LEVELS.forEach((l, i) => check(l, ARTS[i], 'fase ' + (i + 1)));
});

test('o gerador entrega desafios do dia com solução', () => {
  [45, 23, 36, 33, 28, 34, 59].forEach((n, i) => {
    let l = null;
    for (let k = 0; !l; k++) l = levelMaker(Rules, 30000 + i + k * 99991).make(ARTS[i * 7], n, 60, 40, 0.06);
    check(l, ARTS[i * 7], 'desafio ' + i);
  });
});

test('capivaras amarradas só saem juntas', () => {
  const s = Rules.init(
    L(
      [
        ['r~1', 'r'],
        ['b', 'r~1'],
        ['b', 'b'],
      ],
      'rb',
    ),
  );
  assert.ok(!Rules.moves(s).includes(0), 'a dupla ainda não chegou à frente');
  Rules.play(s, 1);
  assert.ok(Rules.moves(s).includes(0));
  Rules.play(s, 0);
  assert.deepEqual([s.ptr, s.act[0].n, s.moves], [[1, 2, 0], 2, 2]);
});

test('dupla sem lugar para as duas não pode sair', () => {
  const s = Rules.init(
    L(
      [
        ['b', 'b', 'b', 'g', 'y~1'],
        ['y~1', 'r', 'r', 'r', 'y', 'g', 'g'],
      ],
      'rbyg',
    ),
  );
  for (let i = 0; i < 4; i++) Rules.play(s, 0);
  assert.equal(s.bank.filter(Boolean).length, 4);
  assert.equal(Rules.free(s, 0), false);
});

test('o jacaré ocupa um lugar do cais até a canoa combinada partir', () => {
  const s = Rules.init(
    L(
      [
        ['b', 'b', 'b', 'g', 'g'],
        ['r', 'r', 'r', 'g'],
      ],
      'rbg',
      { croc: 1 },
    ),
  );
  for (let i = 0; i < 4; i++) Rules.play(s, 0);
  assert.deepEqual(Rules.moves(s), [1], 'com 4 no cais, só resta o morango');
  for (let i = 0; i < 3; i++) Rules.play(s, 1);
  assert.equal(Rules.croc(s), false);
  assert.ok(Rules.won((Rules.play(s, 0), Rules.play(s, 1), s)));
});

test('a página e o cache offline usam arquivos que existem', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'),
    sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  const used = [...html.matchAll(/(?:src|href)="((?!https?:)[^"#]+)"/g)].map(m => m[1]),
    kept = [...sw.matchAll(/^ {2}'([^']+)',$/gm)].map(m => m[1]).filter(f => f !== './');
  for (const f of [...used, ...kept]) assert.ok(fs.existsSync(path.join(root, f)), 'falta ' + f);
  for (const f of used.filter(f => /\.(js|css|woff2)$/.test(f))) assert.ok(kept.includes(f), f + ' fora do cache offline');
});

test('a página só roda código próprio', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'),
    csp = /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /script-src 'self';/);
  assert.ok(!/unsafe|\*/.test(csp));
  assert.ok(!/<script(?![^>]*\bsrc=)|\son\w+=|\sstyle=/.test(html), 'há código ou estilo embutido na página');
  assert.ok(!/<script[^>]+src="https?:/.test(html), 'há script de outro site');
});
