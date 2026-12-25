const INK = '#3b1f1a',
  TAU = Math.PI * 2;
const COL = {
  r: '#e8353f',
  o: '#ff8b1f',
  y: '#ffd23f',
  g: '#54b435',
  b: '#4aa8f0',
  p: '#8d4fd1',
  k: '#ff7fb5',
  w: '#fff8ea',
  n: '#95592f',
  j: '#33233f',
};
const DARK = {
  r: '#b01c33',
  o: '#d4620c',
  y: '#e0a51a',
  g: '#36852a',
  b: '#2a78c4',
  p: '#6530a3',
  k: '#dd4f8d',
  w: '#dfcdb0',
  n: '#6b3b1d',
  j: '#1c1226',
};
const LITE = {};
for (const k in COL)
  LITE[k] =
    '#' +
    [1, 3, 5]
      .map(i => {
        const v = parseInt(COL[k].slice(i, i + 2), 16);
        return Math.round(v + (255 - v) * 0.42)
          .toString(16)
          .padStart(2, '0');
      })
      .join('');
const NAME = {
  r: 'morango',
  o: 'laranja',
  y: 'banana',
  g: 'limão',
  b: 'mirtilo',
  p: 'uva',
  k: 'pitaya',
  w: 'coco',
  n: 'cacau',
  j: 'jabuticaba',
};
function ell(c, x, y, a, b, f, s = 3, r = 0) {
  c.beginPath();
  c.ellipse(x, y, a, b, r, 0, TAU);
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (s) {
    c.lineWidth = s;
    c.strokeStyle = INK;
    c.stroke();
  }
}
function path(c, d, f, s = 3, col = INK) {
  const p = new Path2D(d);
  if (f) {
    c.fillStyle = f;
    c.fill(p);
  }
  if (s) {
    c.lineWidth = s;
    c.strokeStyle = col;
    c.lineJoin = c.lineCap = 'round';
    c.stroke(p);
  }
}
const leaf = (c, x, y, r = 0, f = '#54b435') => {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  path(c, 'M0 0C2 -8 10 -9 14 -6C11 0 5 3 0 0Z', f, 2.5);
  c.restore();
};
const shine = (c, x, y, a = 4, b = 2.5) => ell(c, x, y, a, b, '#ffffffa8', 0, -0.6);
// Frutas em caixa de 44x44, centro 0,0
const FRUIT = {
  r: c => {
    path(c, 'M0 19C-10 14 -18 2 -15 -6C-12 -13 -4 -11 0 -9C4 -11 12 -13 15 -6C18 2 10 14 0 19Z', COL.r);
    for (const [x, y] of [
      [-8, -2],
      [0, 1],
      [8, -2],
      [-4, 7],
      [5, 8],
    ])
      ell(c, x, y, 1.4, 2, '#ffe08a', 0);
    path(c, 'M-11 -11L-4 -9L0 -4L4 -9L11 -11L4 -15L0 -19L-4 -15Z', COL.g, 2.5);
  },
  o: c => {
    ell(c, 0, 2, 16, 16, COL.o);
    ell(c, 4, 7, 9, 7, DARK.o + '55', 0);
    shine(c, -7, -5);
    leaf(c, 0, -13, 0.2);
  },
  y: c => {
    path(c, 'M-10 -17C-7 -4 1 6 17 7C14 17 -4 19 -13 6C-18 -2 -17 -12 -15 -17Z', COL.y);
    path(c, 'M-14 -8C-10 4 0 12 11 12', 0, 2.4, DARK.y);
    path(c, 'M-15 -17L-10 -17L-10 -13L-15 -13Z', '#95592f', 2.5);
  },
  g: c => {
    path(c, 'M-19 2C-15 -13 11 -16 15 -3L20 0L16 5C10 18 -14 17 -19 2Z', COL.g);
    shine(c, -7, -5, 5, 3);
    ell(c, 4, 8, 8, 4, DARK.g + '66', 0);
  },
  b: c => {
    ell(c, -7, 6, 11, 11, COL.b);
    ell(c, 8, 5, 11, 11, COL.b);
    ell(c, 0, -7, 11, 11, COL.b);
    path(c, 'M-5 -8L-2 -11L0 -14L2 -11L5 -8L0 -6Z', DARK.b, 2);
    shine(c, -10, 2, 3, 2);
    shine(c, 6, 0, 3, 2);
  },
  p: c => {
    for (const [x, y] of [
      [-10, -4],
      [0, -6],
      [10, -4],
      [-5, 4],
      [5, 4],
      [0, 12],
    ]) {
      ell(c, x, y, 7, 7, COL.p, 2.6);
      shine(c, x - 2, y - 2, 2, 1.4);
    }
    path(c, 'M0 -13V-19', 0, 3.4);
    leaf(c, 1, -14, 0.1);
  },
  k: c => {
    path(
      c,
      'M0 18C-14 18 -17 6 -14 -3C-20 -5 -19 -11 -18 -14C-12 -13 -9 -11 -7 -9C-6 -15 -2 -18 0 -20C2 -18 6 -15 7 -9C9 -11 12 -13 18 -14C19 -11 20 -5 14 -3C17 6 14 18 0 18Z',
      COL.k,
    );
    path(c, 'M-18 -14C-12 -13 -9 -11 -7 -9M18 -14C12 -13 9 -11 7 -9M0 -20V-10', 0, 3.4, COL.g);
    ell(c, 0, 5, 9, 9, '#fff', 2.4);
    for (const [x, y] of [
      [-4, 3],
      [1, 1],
      [4, 6],
      [-1, 9],
    ])
      ell(c, x, y, 1.3, 1.3, INK, 0);
  },
  w: c => {
    ell(c, 0, 1, 18, 17, '#7a4726');
    ell(c, 0, 0, 13.5, 12.5, COL.w, 2.5);
    ell(c, 1, 1, 7.5, 6.5, '#d8ecf0', 0);
    shine(c, -2, -2, 3, 1.6);
  },
  n: c => {
    path(c, 'M-17 11C-21 -2 -4 -18 16 -15C20 2 5 19 -17 11Z', COL.n);
    path(c, 'M-15 8C-12 -4 0 -12 14 -14M-12 11C-2 9 11 2 15 -12', 0, 2.4, DARK.n);
    shine(c, -6, -5, 4, 2);
    path(c, 'M16 -15L20 -19', 0, 4);
  },
  j: c => {
    ell(c, -7, 6, 11, 11, COL.j);
    ell(c, 9, 7, 9, 9, COL.j);
    ell(c, 2, -8, 10, 10, COL.j);
    for (const [x, y] of [
      [-11, 2],
      [6, 4],
      [-2, -12],
    ])
      shine(c, x, y, 3, 2);
    leaf(c, 6, -15, 0.3);
  },
};
function spr(w, h, fn, k = 3) {
  const v = document.createElement('canvas');
  v.width = w * k;
  v.height = h * k;
  const c = v.getContext('2d');
  c.scale(k, k);
  c.translate(w / 2, h / 2);
  fn(c);
  return v;
}
// Frutas em 2D só para os ícones da interface
const ICON = {};
for (const k in FRUIT) ICON[k] = spr(46, 46, FRUIT[k], 2).toDataURL();
const STAR = (on, s) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.6 5.6 21.3l1.6-7.1L1.8 9.400l7.2-.8z" fill="${on ? '#ffd23f' : '#7a5a50'}" stroke="#3b1f1a" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
function pixels(cv, a, on = true) {
  const c = cv.getContext('2d');
  cv.width = cv.height = SIDE;
  [...a.px].forEach((k, i) => {
    c.fillStyle = on ? [COL, DARK, LITE][a.tone[i]][k] : (i + ((i / SIDE) | 0)) % 2 ? '#e6cfa4' : '#dcc292';
    c.fillRect(i % SIDE, (i / SIDE) | 0, 1, 1);
  });
}
