// Leitura do progresso salvo. O navegador divide esse espaço com os outros sites do mesmo endereço
// (usuario.github.io), então nada do que vem de lá é confiável: só passa o que tem a forma esperada.
const Progress = {
  VER: 1, // muda quando as fases mudam: uma partida pela metade de outra versão é descartada
  DAYVER: 2, // o mesmo, para o desafio do dia
  UNDOS: 3,
  HINTS: 2,
  fresh: () => ({
    stars: {},
    skip: {},
    fails: {},
    seen: {},
    mute: false,
    music: true,
    vib: true,
    ghost: true,
    cur: null,
    day: null,
    wiped: 0,
  }),
  int: (v, a, b) => Number.isInteger(v) && v >= a && v <= b,
  isDay: k => typeof k === 'string' && /^20\d\d-\d{1,2}-\d{1,2}$/.test(k),
  dayKey: d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`,
  dayDate: k => new Date(...k.split('-').map((v, i) => v - (i === 1)), 12),
  dayBefore(k) {
    const d = Progress.dayDate(k);
    d.setDate(d.getDate() - 1);
    return Progress.dayKey(d);
  },
  // Dia vencido: soma se o anterior também foi, e não anda para trás se o relógio voltar
  winDay(day, k) {
    if (day && Progress.dayDate(day.k) >= Progress.dayDate(k)) return day;
    return { k, s: day && day.k === Progress.dayBefore(k) ? day.s + 1 : 1 };
  },
  read(text, levels, news) {
    const out = Progress.fresh(),
      { int } = Progress,
      obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
    let raw;
    try {
      raw = obj(JSON.parse(text));
    } catch {
      return out;
    }
    const map = (k, a, b) => {
      const m = obj(raw[k]);
      for (let i = 0; i < levels; i++) if (int(m[i], a, b)) out[k][i] = m[i];
    };
    map('stars', 1, 3);
    map('skip', 1, 1);
    map('fails', 1, 9999);
    for (const id of news) if (obj(raw.seen)[id]) out.seen[id] = 1;
    for (const k of ['mute', 'music', 'vib', 'ghost']) if (typeof raw[k] === 'boolean') out[k] = raw[k];
    if (int(raw.wiped, 0, 1e6)) out.wiped = raw.wiped;
    const d = obj(raw.day);
    if (Progress.isDay(d.k) && int(d.s, 1, 99999)) out.day = { k: d.k, s: d.s };
    const c = obj(raw.cur),
      u = obj(c.u),
      day = c.n === 'd';
    if (
      (day ? Progress.isDay(c.k) && c.v === Progress.DAYVER : int(c.n, 0, levels - 1) && c.v === Progress.VER) &&
      Array.isArray(c.m) &&
      c.m.length < 200 &&
      c.m.every(x => int(x, 0, 4)) &&
      int(u.u, 0, Progress.UNDOS) &&
      int(u.h, 0, Progress.HINTS)
    )
      out.cur = { n: c.n, v: c.v, k: day ? c.k : null, m: c.m.slice(), u: { u: u.u, h: u.h } };
    return out;
  },
  // Junta o progresso de duas abas sem perder nada
  merge(a, b) {
    if (b.wiped !== a.wiped) return b.wiped > a.wiped ? Object.assign(a, b) : a; // a outra aba apagou tudo
    for (const i in b.stars) a.stars[i] = Math.max(a.stars[i] || 0, b.stars[i]);
    for (const k of ['skip', 'seen']) Object.assign(a[k], b[k]);
    for (const i in a.stars) delete a.skip[i];
    if (b.day && (!a.day || Progress.dayDate(b.day.k) > Progress.dayDate(a.day.k))) a.day = b.day;
    return a;
  },
};
if (typeof module !== 'undefined') module.exports = Progress;
