const $ = i => document.getElementById(i),
  cv = $('g'),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mix = (a, b, t) => a + (b - a) * t;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  KEY = 'trilha-capivaras-1',
  NC = SIDE * SIDE,
  UNDOS = 3,
  HINTS = 2;
const VER = 1, // muda quando as fases mudam: uma partida pela metade de outra versão é descartada
  HARD = [45, 23, 36, 33, 28, 34, 59]; // receita do desafio em cada dia da semana, de domingo a sábado
const save = { stars: {}, skip: {}, fails: {}, seen: {}, mute: false, music: true, vib: true, cur: null, day: null, ghost: true };
try {
  Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}'));
} catch (e) {}
const store = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch (e) {}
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
const today = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
let dayCache = null;
function dayLevel() {
  const k = today();
  if (dayCache && dayCache.k === k) return dayCache;
  const d = new Date(),
    n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5),
    art = ARTS[(n * 7) % ARTS.length],
    hard = HARD[d.getDay()];
  let L = null;
  for (let i = 0; !L; i++) L = levelMaker(Rules, 1e4 + n + i * 99991).make(art, hard, 60, 40, 0.06);
  return (dayCache = { k, L, art });
}
const streak = () => {
  const y = new Date();
  y.setDate(y.getDate() - 1);
  return save.day && [today(), today(y)].includes(save.day.k) ? save.day.s : 0;
};
