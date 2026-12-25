/* ---------- novidades, ajuda, opções e compartilhar ---------- */
const SITE = location.href.replace(/[?#].*$/, '').replace(/index\.html$/, '');

// Retrato 3D de cada novidade, feito com os próprios modelos do jogo
const shots = {};
function portrait(id) {
  if (shots[id]) return shots[id];
  const w = 560,
    h = 380,
    s = new THREE.Scene(),
    c = new THREE.PerspectiveCamera(30, w / h, 0.5, 60),
    ground = (col, x = 0, z = 0, sx = 30, sz = 30) => {
      const m = mesh(rbox(1, 1, 1, 0.02, 1), std(col), false);
      m.position.set(x, -0.5, z);
      m.scale.set(sx, 1, sz);
      s.add(m);
    },
    capy = (f, x, z, look = 0, y = 0) => {
      const g = new THREE.Group();
      g.add(mesh(M3.capy[look][0]), mesh(M3.kit[f]));
      g.position.set(x, y, z);
      s.add(g);
      return g;
    },
    boat = (f, x, y, z, n = 0) => {
      const g = put(M3.boat[f], MAT, x, y, z);
      for (let i = 0; i < 3; i++) {
        const o = i < n ? new THREE.Group() : mesh(M3.fruit[f], M3.ghost, false);
        if (i < n) {
          o.add(mesh(M3.capy[i][0]), mesh(M3.kit[f]));
          o.scale.setScalar(0.74);
        }
        o.position.set((i - 1) * 0.95, i < n ? -0.42 : 0.02, 0);
        g.add(o);
      }
      s.add(g);
    },
    dock = (n = 5) => {
      for (let i = 0; i < 9; i++) s.add(put(rbox(0.86, 0.2, 2, 0.05, 2), M3.plank[i % 2], (i - 4) * 0.92, 0.1, 0));
      for (let i = 0; i < n; i++) {
        const o = mesh(new THREE.TorusGeometry(0.66, 0.06, 6, 24).rotateX(Math.PI / 2), std('#fff1cf'), false);
        o.position.set((i - 2) * 1.6, 0.24, 0);
        s.add(o);
      }
    };
  s.background = lin('#ffc888');
  lights(s);
  let eye = [0, 4.2, 9.2],
    aim = [0, 0.9, 0];
  if (id === 'base') {
    ground('#eeb347', 0, 16.4);
    ground('#35a7ea', 0, -13.8);
    boat('r', 0, 0.62, -1, 2);
    capy('r', -1.9, 2.7, 1).rotation.y = Math.PI * 0.8;
    capy('y', 1.9, 2.7, 2);
    eye = [0, 7.2, 11.2];
    aim = [0, 0.7, 0.7];
  } else if (id === 'dock') {
    ground('#eeb347');
    dock();
    ['r', 'y', 'p', 'g'].forEach((f, i) => capy(f, (i - 2) * 1.6, 0, i, 0.2).scale.setScalar(0.85));
    eye = [0, 5.4, 11.4];
  } else if (id === 'hide' || id === 'crate') {
    ground('#eeb347');
    capy(id === 'hide' ? 'o' : 'b', -1.1, 1, 3);
    const b = crate(id === 'hide' ? '?' : '3');
    b.position.set(1.1, 0.72, 0);
    b.scale.setScalar(1.25);
    b.rotation.y = -0.3;
    s.add(b);
    eye = [0, 3.6, 8.6];
  } else if (id === 'gate') {
    ground('#eeb347');
    capy('k', 0, -0.6, 2);
    s.add(put(cyl(0.12, 0.15, 1.3, 8), M3.plank[2], -1.7, 0.6, 1));
    for (let i = 0; i < 7; i++) {
      const o = put(cyl(0.12, 0.12, 0.48, 10).rotateZ(Math.PI / 2), i % 2 ? M3.padMat.w : M3.padMat.r, -1.4 + i * 0.48, 1.05, 1);
      s.add(o);
    }
    eye = [0, 3.6, 8.4];
  } else if (id === 'tie') {
    ground('#eeb347');
    const r = mesh(M3.rope, M3.ropeMat[0]);
    for (const [f, x, l] of [
      ['p', -1.25, 2],
      ['o', 1.25, 1],
    ])
      capy(f, x, 0, l).add(mesh(M3.belt, M3.ropeMat[0]));
    r.position.set(0, 0.95, 0.15);
    r.scale.x = 1.4;
    s.add(r);
    eye = [0, 3.4, 8.4];
  } else if (id === 'croc') {
    ground('#eeb347');
    dock(4);
    capy('g', -1.6, 0, 1, 0.2).scale.setScalar(0.85);
    capy('r', 0, 0, 3, 0.2).scale.setScalar(0.85);
    const g = put(M3.gator, MAT, 3, 0.36, 0.1, 0.95, -0.35),
      b = crate('4');
    b.scale.setScalar(0.75);
    b.position.set(0, 0.75, -0.75);
    b.rotation.set(-0.5, 0.35, 0);
    g.add(b);
    s.add(g);
    eye = [0.4, 5, 11.4];
    aim = [0.4, 0.6, 0];
  } else {
    ground('#35a7ea');
    boat('b', -1.9, 0.6, 0.6);
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false });
    boat('p', 2, 0.6, -1.4);
    for (let i = 0; i < 6; i++) {
      const o = mesh(sph(1, 16, 10), m, false);
      o.position.set(0.9 + i * 0.75, 0.6 + (i % 3) * 0.35, 0.2 - (i % 2) * 0.6);
      o.scale.set(1.5, 0.55, 0.6);
      s.add(o);
    }
    eye = [0, 3.8, 9.2];
  }
  c.position.set(...eye);
  c.lookAt(...aim);
  const rt = new THREE.WebGLRenderTarget(w * 2, h * 2, { encoding: THREE.sRGBEncoding }),
    px = new Uint8Array(w * h * 16);
  rt.texture.encoding = THREE.sRGBEncoding;
  gl.setRenderTarget(rt);
  gl.render(s, c);
  gl.readRenderTargetPixels(rt, 0, 0, w * 2, h * 2, px);
  gl.setRenderTarget(null);
  rt.dispose();
  const big = document.createElement('canvas'),
    k = big.getContext('2d');
  big.width = w * 2;
  big.height = h * 2;
  const im = k.createImageData(w * 2, h * 2),
    row = w * 8;
  for (let y = 0; y < h * 2; y++) im.data.set(px.subarray(y * row, (y + 1) * row), (h * 2 - 1 - y) * row);
  k.putImageData(im, 0, 0);
  const v = document.createElement('canvas'),
    q = v.getContext('2d');
  v.width = w;
  v.height = h;
  q.imageSmoothingQuality = 'high';
  q.drawImage(big, 0, 0, w, h);
  return (shots[id] = v.toDataURL('image/jpeg', 0.86));
}
const newsCard = x =>
  `<img src="${portrait(x.id)}" width="560" height="380" alt=""><h3>${x.title}</h3><p>${x.text}${x.from ? ` <small>A partir da fase ${x.from}.</small>` : ''}</p>`;

function news(list) {
  const x = list[0];
  $('ncard').innerHTML = newsCard({ ...x, from: 0 });
  $('news').hidden = false;
  $('play-ui').inert = true;
  $('nok').focus({ preventScroll: true });
  $('nok').onclick = () => {
    save.seen[x.id] = 1;
    store();
    sfx('tap');
    if (list.length > 1) news(list.slice(1));
    else {
      $('news').hidden = true;
      $('play-ui').inert = false;
    }
  };
}

/* ---------- opções ---------- */
const SWITCHES = [
  ['mute', 'Som', true],
  ['music', 'Música'],
  ['vib', 'Vibração'],
  ['ghost', 'Mostrar o desenho clarinho'],
];
function options() {
  $('sw').innerHTML = SWITCHES.map(
    ([k, t, inv]) => `<button role="switch" data-k="${k}" aria-checked="${inv ? !save[k] : !!save[k]}">${t}<i></i></button>`,
  ).join('');
  offerInstall();
  $('wipe').textContent = 'Apagar meu progresso';
  $('wipe').dataset.sure = '';
  show('opt');
}
$('sw').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const k = b.dataset.k;
  save[k] = !save[k];
  store();
  audio();
  sfx('tap');
  if (k === 'vib') buzz(30);
  if (V) V.dirty = 1;
  b.setAttribute('aria-checked', k === 'mute' ? !save.mute : save[k]);
};
$('gear').onclick = () => {
  audio();
  sfx('tap');
  options();
};
$('oback').onclick = () => show('home');
$('how').onclick = () => {
  sfx('tap');
  $('hlist').innerHTML = NEWS.map(x => `<article>${newsCard(x)}</article>`).join('');
  show('help');
  $('help').scrollTop = 0;
};
$('hback').onclick = options;
$('wipe').onclick = () => {
  if (!$('wipe').dataset.sure) {
    $('wipe').dataset.sure = 1;
    $('wipe').textContent = 'Toque de novo para apagar tudo';
    return;
  }
  Object.assign(save, { stars: {}, skip: {}, fails: {}, seen: {}, cur: null, day: null, wiped: save.wiped + 1 });
  store();
  show('home');
  toast('Progresso apagado.');
};

/* ---------- instalar ---------- */
let installer = null;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone,
  iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installer = e;
  offerInstall();
});
addEventListener('appinstalled', () => {
  installer = null;
  offerInstall();
});
// O Android tem um pedido pronto do navegador; no iPhone só dá para ensinar o caminho
function offerInstall() {
  for (const i of ['inst', 'get']) {
    $(i).hidden = standalone || !(installer || iOS);
    $(i).textContent = iOS ? 'Baixar no iPhone' : 'Baixar no celular';
  }
}
$('inst').onclick = $('get').onclick = () => {
  sfx('tap');
  if (installer) {
    installer.prompt();
    installer = null;
    offerInstall();
  } else show('ios');
};
$('iback').onclick = () => show('home');

/* ---------- compartilhar ---------- */
let photo = null; // imagem pronta antes do toque: o iPhone só compartilha logo depois dele
function card(st) {
  photo = null;
  const v = document.createElement('canvas'),
    c = v.getContext('2d'),
    ch = CHAPTERS[G.ch],
    art = document.createElement('canvas'),
    title = (t, y, size, fill) => {
      c.font = `${size}px "Titan One",Nunito,sans-serif`;
      c.lineWidth = size / 4;
      c.strokeStyle = INK;
      c.strokeText(t, 540, y, 1000);
      c.fillStyle = fill;
      c.fillText(t, 540, y, 1000);
    };
  v.width = 1080;
  v.height = 1350;
  c.fillStyle = ch.grass;
  c.fillRect(0, 0, 1080, 1350);
  c.fillStyle = ch.sky;
  c.fillRect(0, 0, 1080, 520);
  c.fillStyle = ch.water;
  c.fillRect(0, 960, 1080, 190);
  c.textAlign = 'center';
  c.lineJoin = 'round';
  title(G.art.name, 128, 84, '#fff8ea');
  c.fillStyle = INK;
  c.fillRect(126, 176, 828, 828);
  c.fillStyle = '#b9763f';
  c.fillRect(136, 186, 808, 808);
  pixels(art, G.art);
  c.imageSmoothingEnabled = false;
  c.drawImage(art, 162, 212, 756, 756);
  const star = new Path2D('M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.6 5.6 21.3l1.6-7.1L1.8 9.4l7.2-.8z');
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(540 + (i - 1) * 130 - 60, 1022);
    c.scale(5, 5);
    c.fillStyle = i < st ? '#ffd23f' : '#7a5a50';
    c.fill(star);
    c.lineWidth = 1.8;
    c.strokeStyle = INK;
    c.stroke(star);
    c.restore();
  }
  title(G.k ? 'Desafio do dia' : `Fase ${G.n + 1}`, 1220, 58, '#ffd23f');
  title('Trilha das Capivaras', 1300, 44, '#fff8ea');
  const g = G;
  v.toBlob(b => g === G && b && (photo = new File([b], 'trilha-das-capivaras.jpg', { type: 'image/jpeg' })), 'image/jpeg', 0.9);
}
async function shareIt(text, file) {
  const data = { title: 'Trilha das Capivaras', text, url: SITE };
  try {
    if (file && navigator.canShare && navigator.canShare({ files: [file] }))
      return await navigator.share({ files: [file], text: `${text}\n${SITE}` });
    if (navigator.share) return await navigator.share(data);
  } catch (e) {
    if (e.name === 'AbortError') return;
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${SITE}`);
    toast('Mensagem copiada. É só colar na conversa.', 2800);
  } catch (e) {
    toast(SITE, 6000);
  }
}
$('wshare').onclick = () => {
  const n = [1, 2, 3].map(i => (i <= G.st ? '⭐' : '☆')).join('');
  shareIt(
    G.k
      ? `Venci o desafio de hoje na Trilha das Capivaras: ${G.art.name} ${n}${save.day && save.day.s > 1 ? ` (${save.day.s} dias seguidos)` : ''}. Consegue também?`
      : `Pintei "${G.art.name}" na fase ${G.n + 1} da Trilha das Capivaras ${n}`,
    photo,
  );
};
$('invite').onclick = () => shareIt('Joga comigo a Trilha das Capivaras! É grátis e abre direto no navegador.');
