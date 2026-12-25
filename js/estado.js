const $ = i => document.getElementById(i),
  cv = $('g'),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mix = (a, b, t) => a + (b - a) * t;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  KEY = 'trilha-capivaras-1',
  NC = SIDE * SIDE,
  { UNDOS, HINTS } = Progress,
  HARD = [45, 23, 36, 33, 28, 34, 59]; // receita do desafio em cada dia da semana, de domingo a sábado
const readSave = () => {
  let t = null;
  try {
    t = localStorage.getItem(KEY);
  } catch {}
  return Progress.read(
    t,
    LEVELS.length,
    NEWS.map(x => x.id),
  );
};
const save = readSave();
const store = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {}
};
const reached = () => {
  let n = 0;
  while (n < LEVELS.length && (save.stars[n] || save.skip[n])) n++;
  return n;
};
// Fase aberta mais adiante; com tudo aberto, a primeira que foi pulada, ou a última.
const current = () => {
  const n = reached();
  if (n < LEVELS.length) return n;
  const k = LEVELS.findIndex((_, i) => !save.stars[i]);
  return k < 0 ? LEVELS.length - 1 : k;
};
const painted = () => Object.keys(save.stars).length;

// Desafio do dia: a data local define o desenho e a fase, iguais para todos.
const today = () => Progress.dayKey(new Date());
let dayCache = null;
function dayLevel(k) {
  if (dayCache && dayCache.k === k) return dayCache;
  const d = Progress.dayDate(k),
    n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5),
    // 37 não tem divisor comum com 70, então o desafio passa por todos os desenhos
    art = ARTS[(n * 37) % ARTS.length],
    ch = d.getDay();
  let L = null;
  for (let i = 0; !L; i++) L = levelMaker(Rules, 1e4 + n + i * 99991).make(art, HARD[ch], 60, 40, 0.06);
  return (dayCache = { k, L, art, ch });
}
const streak = () => (save.day && [today(), Progress.dayBefore(today())].includes(save.day.k) ? save.day.s : 0);
