const test = require('node:test'),
  assert = require('node:assert');
const P = require('../js/progresso.js');
const read = v => P.read(typeof v === 'string' ? v : JSON.stringify(v), 70, ['base', 'tie']);
const cur = { n: 3, v: P.VER, k: null, m: [0, 1, 2], u: { u: 1, h: 0 } };

test('save ausente ou estragado vira progresso vazio', () => {
  for (const t of [null, '', '{x', 'null', '5', '"a"', '[1]', '{"stars":null,"day":7,"cur":[],"skip":"x"}'])
    assert.deepEqual(P.read(t, 70, []), P.fresh());
});
test('só passa o que tem a forma esperada', () => {
  const s = read(
    '{"__proto__":{"mute":true},"stars":{"0":"<img src=x onerror=alert(1)>","1":3,"2":9,"99":1,"x":2},"seen":{"tie":1,"zzz":1},"mute":"sim","extra":1}',
  );
  assert.deepEqual(s, { ...P.fresh(), stars: { 1: 3 }, seen: { tie: 1 } });
  assert.equal(Object.getPrototypeOf(s), Object.prototype);
});
test('partida pela metade só volta se for válida', () => {
  assert.deepEqual(read({ cur }).cur, cur);
  for (const x of [
    { n: 70 },
    { n: '3' },
    { v: 0 },
    { m: [5] },
    { m: 'abc' },
    { m: Array(300).fill(0) },
    { u: null },
    { u: { u: -5, h: 0 } },
    { u: { u: 0, h: 9 } },
    { n: 'd' },
  ])
    assert.equal(read({ cur: { ...cur, ...x } }).cur, null, JSON.stringify(x));
  assert.equal(read({ cur: { ...cur, n: 'd', v: P.DAYVER, k: '2026-12-25' } }).cur.k, '2026-12-25');
});
test('dias seguidos atravessam mês, ano e meia-noite', () => {
  assert.equal(P.dayBefore('2027-1-1'), '2026-12-31');
  assert.equal(P.dayBefore('2028-3-1'), '2028-2-29');
  assert.deepEqual(P.winDay(null, '2026-12-25'), { k: '2026-12-25', s: 1 });
  assert.deepEqual(P.winDay({ k: '2026-12-31', s: 4 }, '2027-1-1'), { k: '2027-1-1', s: 5 });
  assert.deepEqual(P.winDay({ k: '2026-12-20', s: 4 }, '2026-12-25'), { k: '2026-12-25', s: 1 });
  assert.deepEqual(P.winDay({ k: '2026-12-25', s: 4 }, '2026-12-25'), { k: '2026-12-25', s: 4 });
  assert.deepEqual(P.winDay({ k: '2026-12-26', s: 4 }, '2026-12-25'), { k: '2026-12-26', s: 4 });
});
test('duas abas somam o progresso, e apagar vale para as duas', () => {
  const a = { ...P.fresh(), stars: { 0: 1, 1: 3 }, skip: { 2: 1 } },
    b = { ...P.fresh(), stars: { 0: 3, 2: 2 }, day: { k: '2026-12-25', s: 2 } };
  P.merge(a, b);
  assert.deepEqual([a.stars, a.skip, a.day.s], [{ 0: 3, 1: 3, 2: 2 }, {}, 2]);
  P.merge(a, { ...P.fresh(), wiped: 1 });
  assert.deepEqual(a.stars, {});
});
