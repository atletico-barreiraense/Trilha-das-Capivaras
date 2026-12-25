/* ---------- som ---------- */
let ac,
  out,
  nb = 0,
  bt = 0;
const lastS = {};
function audio() {
  if (!ac)
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createGain();
      out.gain.value = 0.55;
      out.connect(ac.destination);
    } catch (e) {
      return;
    }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
}
function tone(f, d, v = 0.2, type = 'sine', to = f, at = 0) {
  if (!ac || save.mute || ac.state !== 'running') return;
  const t = ac.currentTime + at,
    o = ac.createOscillator(),
    g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + d + 0.02);
}
const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
let run = 0;
const SFX = {
  tap: () => tone(330, 0.09, 0.25, 'triangle', 520),
  no: () => {
    tone(200, 0.12, 0.2, 'triangle', 150);
    tone(160, 0.14, 0.2, 'triangle', 120, 0.09);
  },
  drop: () => {
    tone(PENTA[run++ % 9], 0.16, 0.18);
  },
  paint: () => tone(1400 + Math.random() * 500, 0.05, 0.035),
  boat: () => [523, 659, 784].forEach((f, i) => tone(f, 0.25, 0.16, 'triangle', f, i * 0.07)),
  bank: () => tone(180, 0.12, 0.3, 'sine', 90),
  open: () => {
    tone(420, 0.1, 0.2, 'square', 240);
    tone(640, 0.2, 0.14, 'triangle', 900, 0.08);
  },
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.35, 0.2, 'triangle', f, i * 0.11)),
  lose: () => [392, 349, 311, 262].forEach((f, i) => tone(f, 0.35, 0.2, 'triangle', f, i * 0.16)),
};
const sfx = (n, gap = 0.03) => {
  const t = performance.now() / 1000;
  if (t - (lastS[n] || 0) >= gap) {
    lastS[n] = t;
    SFX[n]();
  }
};
const buzz = p => {
  if (save.vib)
    try {
      navigator.vibrate && navigator.vibrate(p);
    } catch (e) {}
};
function music() {
  if (!ac || save.mute || !save.music || ac.state !== 'running') return;
  const song = CHAPTERS[mode === 'home' || !G ? 0 : G.ch].song;
  if (nb < ac.currentTime) nb = ac.currentTime + 0.05;
  while (nb < ac.currentTime + 0.2) {
    const at = nb - ac.currentTime,
      b = bt % 32,
      r = song.bass[b >> 3];
    if (b % 8 === 0) tone(r, 1, 0.12, 'triangle', r, at);
    if (b % 8 === 4) tone(r * 1.5, 0.7, 0.07, 'triangle', r * 1.5, at);
    if ([0, 2, 3, 5, 6].includes(b % 8)) tone(r * [2, 3, 4, 2.5, 5, 4][(b * 5 + (b >> 2)) % 6], 0.5, 0.04, 'sine', r * 2, at);
    bt++;
    nb += song.step;
  }
}
