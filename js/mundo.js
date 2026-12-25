/* ---------- mundo 3D ---------- */
let gl,
  scene,
  cam,
  home,
  hcam,
  sun,
  water,
  hwater,
  board,
  cells,
  flying,
  bitsI,
  world,
  colsG,
  arrow,
  painter,
  gates = [],
  hcapy,
  hfruit = [],
  shadowsOn = true;
const CW = 1.86,
  DZ = 1.78,
  Z0 = 2.55,
  BZ = -6.35,
  BS = 1.34,
  BT = 0.66,
  ROWS = { n: 3 },
  v3 = (x, y, z) => new THREE.Vector3(x, y, z),
  tmp = new THREE.Object3D(),
  CLIN = {};
const colX = c => (c - (G.L.cols.length - 1) / 2) * CW,
  bankPos = j => v3((j - 2) * 1.8, 0.2, 0.35),
  boatX = i => (i - (G.L.act - 1) / 2) * 3.45,
  WY = -0.38;
function lights(s) {
  const hemi = new THREE.HemisphereLight(0xfff2dc, 0xc98a4a, 0.72);
  s.add(hemi);
  const d = new THREE.DirectionalLight(0xffe3b8, 1.02);
  d.position.set(-6, 13, 7);
  s.add(d);
  d.userData.hemi = hemi;
  return d;
}
function waterMesh(w, h, x, y, z) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h, 44, 12).rotateX(-Math.PI / 2),
    std('#35a7ea', { flatShading: true, roughness: 0.35 }),
  );
  m.position.set(x, y, z);
  m.receiveShadow = true;
  return m;
}
function put(g, m, x, y, z, s = 1, r = 0, cast = false) {
  const o = mesh(g, m, cast);
  o.position.set(x, y, z);
  o.scale.setScalar(s);
  o.rotation.y = r;
  return o;
}
function init3() {
  gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  gl.outputEncoding = THREE.sRGBEncoding;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  buildModels();
  for (const k in COL) {
    CLIN[k] = lin(COL[k]);
    CLIN[k + 0] = CLIN[k];
    CLIN[k + 1] = lin(DARK[k]);
    CLIN[k + 2] = lin(LITE[k]);
  }
  CLIN.w2 = lin('#ffffff');
  CLIN.e0 = lin('#d9b98a');
  CLIN.e1 = lin('#cba873');
  scene = new THREE.Scene();
  scene.background = lin('#ffc888');
  scene.fog = new THREE.Fog(lin('#ffc888'), 34, 70);
  cam = new THREE.PerspectiveCamera(30, 1, 1, 120);
  sun = lights(scene);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 13, bottom: -13, near: 1, far: 40 });
  sun.shadow.bias = -0.0012;
  sun.shadow.normalBias = 0.03;
  const grass = std('#eeb347'),
    far = std('#a9b94c'),
    sand = std('#d89a45');
  const add = (g, m, x, y, z) => {
    const o = mesh(g, m, false, true);
    o.position.set(x, y, z);
    scene.add(o);
    return o;
  };
  add(new THREE.BoxGeometry(90, 2, 40), grass, 0, -1, 18.9);
  add(new THREE.BoxGeometry(90, 2, 34), far, 0, -1, -22.3);
  add(new THREE.BoxGeometry(90, 1, 0.5), sand, 0, -0.62, -1.2);
  add(new THREE.BoxGeometry(90, 1, 0.5), sand, 0, -0.62, -5.2);
  scene.add((water = waterMesh(90, 5, 0, WY, -3.2)));
  // cais com 5 lugares
  const dock = [];
  for (let i = 0; i < 13; i++)
    dock.push(part(rbox(0.68, 0.18, 1.75, 0.05, 2), i % 2 ? '#b9763f' : '#c98a4e', [(i - 6) * 0.73, 0.09, 0.35]));
  for (const x of [-4.6, 4.6]) for (const z of [-0.6, 1.2]) dock.push(part(cyl(0.13, 0.13, 0.9, 8), '#7f4a27', [x, 0.2, z]));
  for (const x of [-4.6, 4.6]) {
    dock.push(
      part(tor(0.17, 0.05, 5, 12), '#f3dfb0', [x, 0.52, -0.6], [Math.PI / 2, 0, 0]),
      part(tor(0.17, 0.05, 5, 12), '#f3dfb0', [x, 0.52, 1.2], [Math.PI / 2, 0, 0]),
      part(tor(0.9, 0.035, 5, 14, Math.PI), '#f3dfb0', [x, 0.55, 0.3], [Math.PI, Math.PI / 2, 0], [1, 0.35, 1]),
      part(rbox(0.24, 0.32, 0.24, 0.06, 2), '#ffe28a', [x, 0.84, -0.6]),
      part(cone(0.22, 0.16, 4), '#7f4a27', [x, 1.07, -0.6], [0, 0.78, 0]),
    );
  }
  for (let i = 0; i < 13; i++) for (const z of [-0.42, 1.12]) dock.push(part(sph(0.035, 5, 4), '#5a3420', [(i - 6) * 0.73, 0.185, z]));
  const dk = mesh(merge(dock), MAT, true, true);
  scene.add(dk);
  spots = [0, 1, 2, 3, 4].map(j => {
    const o = mesh(new THREE.TorusGeometry(0.66, 0.06, 6, 24).rotateX(Math.PI / 2), std('#fff1cf'), false);
    o.position.set((j - 2) * 1.8, 0.2, 0.35);
    scene.add(o);
    return o;
  });
  // quadro de voxels
  board = new THREE.Group();
  board.position.set(0, 0.1, BZ);
  board.rotation.x = -BT;
  board.scale.setScalar(BS);
  const fr = mesh(
    merge([
      part(rbox(5.5, 5.5, 0.3, 0.14), '#95592f', [0, 2.95, -0.2]),
      part(rbox(5.02, 5.02, 0.1, 0.02, 2), '#7a4726', [0, 2.95, -0.04]),
      ...[-1, 1].flatMap(q => [
        part(rbox(0.26, 5.7, 0.3, 0.08, 3), '#b9763f', [q * 2.68, 2.95, 0.02]),
        part(rbox(5.7, 0.26, 0.3, 0.08, 3), '#b9763f', [0, 2.95 + q * 2.68, 0.02]),
        ...[-1, 1].map(w => part(ico(0.27, 1), '#ffc02e', [q * 2.68, 2.95 + w * 2.68, 0.1], [0, 0, 0], [1, 1, 0.6])),
      ]),
      ...[...Array(9)].flatMap((_, i) => [
        part(sph(0.16, 8, 5), i % 2 ? '#5aa845' : '#7cc45a', [-2.5 + i * 0.62, 5.72 + (i % 2) * 0.1, 0.12], [0, 0, i], [1.4, 0.7, 0.5]),
        ...(i % 3 === 1 ? [part(sph(0.13, 8, 6), '#ff8fc0', [-2.5 + i * 0.62, 5.85, 0.2])] : []),
      ]),
      part(cyl(0.13, 0.13, 3, 7), '#7f4a27', [-2, 1, -0.8], [0.5, 0, 0]),
      part(cyl(0.13, 0.13, 3, 7), '#7f4a27', [2, 1, -0.8], [0.5, 0, 0]),
    ]),
    MAT,
    true,
    true,
  );
  board.add(fr);
  cells = new THREE.InstancedMesh(M3.cell, new THREE.MeshStandardMaterial({ roughness: 0.62, emissive: 0x000000 }), NC);
  cells.castShadow = false;
  cells.receiveShadow = true;
  board.add(cells);
  scene.add(board);
  flying = new THREE.InstancedMesh(M3.cube, WHITE, 460);
  flying.frustumCulled = false;
  flying.setColorAt(0, CLIN.r);
  flying.count = 0;
  scene.add(flying);
  painter = new THREE.Group();
  painter.add(mesh(M3.capy[0][0]));
  const be = mesh(M3.beret);
  be.position.set(0, 1.9, 0.55);
  painter.add(be);
  painter.position.set(-4.75, 0, -5.75);
  painter.scale.setScalar(0.85);
  painter.rotation.y = 0.5;
  scene.add(painter);
  const tk = [0, 1, 2, 0, 4, 1, 3, 0, 2, 4, 1];
  for (let i = 0; i < 34; i++) {
    const x = (i - 17) * 1.75 + ((i * 37) % 10) / 9,
      z = -10.2 - ((i * 53) % 50) / 10;
    if (Math.abs(x) < 5 && z > -13.5) continue;
    scene.add(put(M3.tree[tk[i % 11]], MAT, x, 0, z, 0.95 + ((i * 29) % 10) / 16, i));
  }
  for (const [x, z, s, k] of [
    [6.6, -7.6, 0.95, 3],
    [-6.9, -8.2, 1, 2],
    [-8, -6.6, 1.15, 4],
    [8.2, -6.6, 1.1, 0],
    [10.5, -7.6, 1.2, 4],
    [-11, -7.4, 1.2, 1],
  ])
    scene.add(put(M3.tree[k], MAT, x, 0, z, s, x, true));
  const hillm = std('#93a848');
  Object.assign(PAINT, { grass, far, sand, hill: hillm, water: water.material });
  for (const [x, w] of [
    [-17, 14],
    [4, 16],
    [22, 13],
  ]) {
    const h = mesh(sph(1, 26, 14), hillm, false);
    h.position.set(x, -0.5, -25);
    h.scale.set(w, 6, 5);
    scene.add(h);
  }
  const deco = [],
    drop = (g, x, z, s, q) => {
      const c = g.clone();
      c.applyMatrix4(new THREE.Matrix4().compose(v3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, q, 0)), v3(s, s, s)));
      deco.push(c);
    },
    blooms = ['#fff8ea', '#ff7fb5', '#e93d74', '#b48cf0'].map(M3.bloom);
  for (let i = 0; i < 90; i++) {
    const x = ((i * 7.31) % 24) - 12,
      z = i % 2 ? -5.7 - ((i * 1.37) % 4.5) : -0.5 + ((i * 2.17) % 15);
    if (i % 2 ? Math.abs(x) < 3.1 && z < -6.2 : Math.abs(x) < 5) continue;
    drop(i % 3 ? M3.tuft : blooms[i % 4], x, z, 0.9 + (i % 5) * 0.12, i);
  }
  scene.add(mesh(merge(deco), MAT, false));
  const jar = mesh(
    merge([
      part(cyl(0.3, 0.25, 0.5, 14), '#c9cfd8', [0, 0.25, 0]),
      part(cyl(0.27, 0.27, 0.04, 14), '#e93d74', [0, 0.5, 0]),
      part(tor(0.3, 0.025, 5, 14, Math.PI), '#8a93a3', [0, 0.5, 0]),
      part(cyl(0.035, 0.035, 0.7, 6), '#c98a4e', [0.1, 0.75, 0], [0, 0, -0.35]),
      part(cyl(0.3, 0.25, 0.5, 14), '#c9cfd8', [0.62, 0.25, 0.25]),
      part(cyl(0.27, 0.27, 0.04, 14), '#4aa8f0', [0.62, 0.5, 0.25]),
    ]),
    MAT,
    true,
  );
  jar.position.set(-3.75, 0, -5.55);
  jar.scale.setScalar(0.8);
  scene.add(jar);
  brushes = [0, 1, 2, 3, 4].map(() => {
    const g = new THREE.Group(),
      tip = mesh(M3.tip, M3.padMat.r);
    g.add(mesh(M3.brush), tip);
    g.visible = false;
    scene.add(g);
    return { g, tip, busy: 0 };
  });
  stork = put(M3.stork, MAT, 4.95, 0, -5.75, 0.72, -0.6, true);
  gator = put(M3.gator, MAT, 0, WY, -1.55, 0.62, Math.PI / 2);
  scene.add(stork, gator);
  flies3 = [
    [-3.6, -7, 0],
    [4, -5.6, 2],
    [-4.9, 3, 4],
  ].map(([x, z, p]) => {
    const g = new THREE.Group(),
      a = mesh(M3.wing, MAT, false),
      b = mesh(M3.wing, MAT, false),
      h = new THREE.Group();
    h.scale.x = -1;
    const m2 = MAT.clone();
    m2.side = THREE.DoubleSide;
    b.material = m2;
    h.add(b);
    g.add(mesh(M3.bug, MAT, false), a, h);
    g.userData = { a, b, x, z, p };
    scene.add(g);
    return g;
  });
  ripples = new THREE.InstancedMesh(
    rbox(1, 0.03, 0.07, 0.012, 1),
    new THREE.MeshBasicMaterial({ color: 0xcdeeff, transparent: true, opacity: 0.55 }),
    34,
  );
  ripples.frustumCulled = false;
  scene.add(ripples);
  for (const [x, z] of [
    [-6.4, 0.3],
    [6.5, 1.6],
    [7.6, -5.9],
    [-7.4, 5],
  ])
    scene.add(put(M3.rock, MAT, x, 0, z, 1.2, x, true));
  for (const [x, z] of [
    [-5.9, -1.2],
    [6, -1.3],
    [-5.3, -5.2],
    [5.9, -5.3],
    [8, -1.2],
    [-8, -1.3],
  ])
    scene.add(put(M3.reed, MAT, x, -0.3, z, 1, x));
  lilies = [
    [-6.7, -2.3],
    [6.9, -4],
    [-7.8, -4.1],
    [8.4, -2.4],
    [11, -3.5],
    [-11, -2.9],
  ].map(([x, z]) => {
    const o = put(M3.lily, MAT, x, WY, z, 1, x);
    scene.add(o);
    return o;
  });
  arrow = mesh(
    merge([part(cone(0.5, 0.75, 4), '#e93d74', [0, 0.37, 0], [Math.PI, 0.78, 0]), part(cyl(0.2, 0.2, 0.55, 8), '#e93d74', [0, 1, 0])]),
    new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0x5a0f28 }),
    false,
  );
  arrow.visible = false;
  arrow.scale.setScalar(1.25);
  scene.add(arrow);
  world = new THREE.Group();
  colsG = new THREE.Group();
  scene.add(world, colsG);
  buildAir();
  // tela inicial
  home = new THREE.Scene();
  home.background = lin('#ffb27c');
  home.fog = new THREE.Fog(lin('#ffb27c'), 16, 46);
  const hs = lights(home);
  hs.position.set(6, 9, 5);
  hcam = new THREE.PerspectiveCamera(34, 1, 0.5, 90);
  home.add((hwater = waterMesh(80, 50, 0, 0, -8)));
  const sn = new THREE.Mesh(new THREE.CircleGeometry(2.7, 40), new THREE.MeshBasicMaterial({ color: lin('#fff3c4'), fog: false }));
  sn.position.set(3.6, 4.6, -36);
  home.add(sn);
  for (let i = 0; i < 30; i++)
    home.add(
      put(M3.tree[tk[i % 11]], MAT, (i - 15) * 1.7 + (i % 3) * 0.4, -0.1, -23 - ((i * 53) % 40) / 10, 0.85 + ((i * 29) % 10) / 16, i),
    );
  const hill = mesh(new THREE.SphereGeometry(1, 24, 12), std('#c9954a'), false);
  for (const [x, s] of [
    [-13, 15],
    [10, 17],
  ]) {
    const h = hill.clone();
    h.position.set(x, -1.5, -30);
    h.scale.set(s, 4.6, 5);
    home.add(h);
  }
  hcapy = new THREE.Group();
  const hc = mesh(M3.zen);
  hcapy.add(hc);
  const ho = mesh(M3.fruit.o);
  ho.position.set(0, 1.78, 0.55);
  ho.scale.setScalar(0.95);
  hcapy.add(ho);
  hcapy.rotation.y = 0.62;
  home.add(hcapy);
  hrings = [0, 1, 2].map(() => {
    const o = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.02, 5, 48).rotateX(Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xd8f4ff, transparent: true }),
    );
    home.add(o);
    return o;
  });
  hfruit = [...'rgkypb'].map((k, i) => {
    const o = mesh(M3.fruit[k]);
    o.scale.setScalar(0.62);
    home.add(o);
    return o;
  });
  for (const [x, z] of [
    [-2.7, -2],
    [2.9, -3.6],
    [2.3, 1.5],
    [-3.6, -6],
  ]) {
    const l = put(M3.lily, MAT, x, 0.03, z, 0.9, x);
    home.add(l);
    lilies.push(l);
  }
}
let stork,
  gator,
  ripples,
  flies3 = [],
  spots = [],
  lilies = [],
  hrings = [];
// Troca as cores, a luz e o ar da cena conforme o capítulo
const PAINT = {},
  MOTES = 70;
let motes, mist, flags;
function dress(k) {
  const c = CHAPTERS[k];
  for (const m in PAINT) PAINT[m].color.copy(lin(c[m]));
  scene.background.copy(lin(c.sky));
  scene.fog.color.copy(lin(c.sky));
  const h = sun.userData.hemi;
  h.color.set(c.hemi[0]);
  h.groundColor.set(c.hemi[1]);
  h.intensity = c.hemi[2];
  sun.color.set(c.sun[0]);
  sun.intensity = c.sun[1];
  flags.visible = !!c.flags;
  if (c.air) {
    for (let i = 0; i < MOTES; i++) motes.setColorAt(i, lin(c.air.colors[i % c.air.colors.length]));
    motes.instanceColor.needsUpdate = true;
    motes.material.opacity = c.air.kind === 'rain' ? 0.6 : 1;
  }
}
function buildAir() {
  motes = new THREE.InstancedMesh(rbox(1, 1, 1, 0.3, 2), new THREE.MeshBasicMaterial({ transparent: true }), MOTES);
  motes.frustumCulled = false;
  motes.setColorAt(0, CLIN.w);
  mist = new THREE.Group();
  const fogm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false });
  for (let i = 0; i < 6; i++) {
    const m = mesh(sph(1, 16, 10), fogm, false);
    m.position.z = -4.7 + (i % 2) * 0.5;
    m.scale.set(2.1 + (i % 3) * 0.4, 0.45, 0.6);
    mist.add(m);
  }
  // Bandeirinhas do arraial, penduradas na frente do cais e entre as árvores
  const ps = [],
    line = (x0, z0, x1, z1, y, n, sag) => {
      for (let i = 0; i < n; i++) {
        const q = (i + 0.5) / n,
          x = mix(x0, x1, q),
          z = mix(z0, z1, q),
          h = y - sag * (1 - (2 * q - 1) ** 2),
          c = ['#e93d74', '#ffd23f', '#4aa8f0', '#54b435', '#fff8ea'][i % 5];
        ps.push(
          part(
            rbox((Math.hypot(x1 - x0, z1 - z0) / n) * 1.05, 0.03, 0.03, 0.01, 1),
            '#fff1cf',
            [x, h, z],
            [0, Math.atan2(z0 - z1, x1 - x0), 0],
          ),
        );
        for (const s of [-1, 1])
          ps.push(part(rbox(0.16, 0.3, 0.03, 0.01, 1), c, [x + s * 0.075, h - 0.17, z + 0.02], [-0.35, 0, s * 0.12]));
      }
    };
  line(-4.6, -0.62, 4.6, -0.62, 1.15, 17, 0.35);
  line(-12, -9, -3.9, -6.6, 3.6, 15, 0.7);
  line(3.9, -6.6, 12, -9, 3.6, 15, 0.7);
  flags = mesh(merge(ps), MAT, true);
  scene.add(motes, mist, flags);
}
// Cordas entre as capivaras amarradas
const ROPE = ['#fff1cf', '#ff9cc8', '#9fdcff'];
function tieRopes() {
  V.tiles.forEach(v => {
    const t = v.t;
    if (!t.mate || v.place !== 'col') return;
    const mat = M3.ropeMat[(t.tie - 1) % ROPE.length];
    v.o.add(mesh(M3.belt, mat));
    if (t.id > t.mate.id) return;
    const g = mesh(M3.rope, mat);
    world.add(g);
    V.ropes.push({ g, a: v, b: V.tiles.get(t.mate.id) });
  });
}
function ropes() {
  for (const r of V.ropes) {
    const p = r.a.g.position,
      q = r.b.g.position,
      on = r.a.place === 'col' && r.b.place === 'col' && (r.a.g.visible || r.b.g.visible);
    if (r.g.visible && !on && r.a.place !== 'col') for (let i = 0; i < 6; i++) spark((p.x + q.x) / 2, 0.9, p.z, 'w', 0.6);
    r.g.visible = on;
    if (!on) continue;
    r.g.position.set((p.x + q.x) / 2, 0.86, (p.z + q.z) / 2 + 0.1);
    r.g.scale.x = Math.hypot(q.x - p.x, q.z - p.z) - 0.75;
    r.g.rotation.y = Math.atan2(p.z - q.z, q.x - p.x);
  }
}
function clearWorld() {
  world.clear();
  colsG.clear();
  arrow.visible = false;
  flying.count = 0;
  brushes.forEach(b => {
    b.busy = 0;
    b.g.visible = false;
  });
}
function newCapy(c) {
  const g = new THREE.Group(),
    l = M3.capy[(Math.random() * 4) | 0],
    b = mesh(l[0]),
    f = mesh(M3.kit[c]);
  g.add(b, f);
  g.userData = { b, f, l };
  return g;
}
function addTile(t, place, j) {
  const o = newCapy(t.c),
    g = new THREE.Group(),
    pad = mesh(M3.pad, M3.padMat[t.c], false, true);
  o.scale.setScalar(0.82);
  o.position.y = 0.1;
  g.add(pad, o);
  const v = { t, place, j, g, o, pad, ph: Math.random() * 9, box: null };
  if (place === 'bank') {
    g.position.copy(bankPos(j));
    pad.visible = false;
  } else g.position.set(colX(t.col), 0.02, Z0 + (t.row - G.s.ptr[t.col]) * DZ);
  world.add(g);
  V.tiles.set(t.id, v);
  cover(v);
  return v;
}
// Caixa por cima da capivara enquanto a fruta está escondida ou trancada
function cover(v) {
  const t = v.t,
    front = t.row <= G.s.ptr[t.col] || v.place !== 'col',
    want = v.place !== 'col' ? '' : t.hid && !front ? '?' : t.lock > G.shown ? String(t.lock - G.shown) : '';
  if (v.want === want) return;
  const had = v.want;
  v.want = want;
  if (v.box) {
    v.g.remove(v.box);
    v.box = null;
  }
  v.o.visible = !want;
  v.pad.material = M3.padMat[want ? 'x' : t.c];
  if (want) v.g.add((v.box = crate(want)));
  else if (had) {
    v.pop = 0.35;
    if (had !== '?') sfx('open');
    const p = v.g.position;
    for (let i = 0; i < 9; i++) spark(p.x, 1, p.z, i % 2 ? 'n' : 'y');
  }
}
function setBoat(sl) {
  if (sl.g) world.remove(sl.g);
  sl.g = null;
  sl.got = 0;
  if (sl.b < 0) return;
  const c = G.L.seq[sl.b],
    g = (sl.g = new THREE.Group());
  g.add(mesh(M3.boat[c], MAT, true, true));
  sl.gh = [-1, 0, 1].map(k => {
    const f = mesh(M3.fruit[c], M3.ghost, false);
    f.position.set(k * 0.95, 0.02, 0);
    f.scale.setScalar(1.02);
    g.add(f);
    return f;
  });
  world.add(g);
}
function sit(sl, o) {
  const k = sl.got++;
  sl.gh[k].visible = false;
  o.position.set((k - 1) * 0.95, -0.42, -0.08);
  o.rotation.set(0, 0, 0);
  o.scale.setScalar(0.74);
  o.userData.b.geometry = o.userData.l[0];
  sl.g.add(o);
}
function buildCols() {
  gates = [];
  G.L.cols.forEach((col, i) => {
    const gate = G.L.gate && G.L.gate[i] != null,
      p = mesh(M3.path || (M3.path = rbox(1.72, 0.1, 40, 0.05, 2)), std(gate ? '#8fbf4a' : CHAPTERS[G.ch].path), false, true);
    p.position.set(colX(i), -0.02, Z0 + 19);
    colsG.add(p);
    if (gate) {
      const g = new THREE.Group(),
        post = mesh(merge([part(cyl(0.1, 0.13, 1.15, 8), '#7f4a27', [0, 0.55, 0]), part(sph(0.17), '#ffd23f', [0, 1.18, 0])])),
        arm = new THREE.Group();
      arm.add(
        mesh(
          merge(
            [0, 1, 2, 3, 4].map(k =>
              part(cyl(0.1, 0.1, 0.33, 8), k % 2 ? '#ffffff' : '#e93d74', [0.16 + k * 0.33, 0, 0], [0, 0, Math.PI / 2]),
            ),
          ),
        ),
      );
      arm.position.y = 0.95;
      g.add(post, arm);
      g.position.set(colX(i) - 0.83, 0, Z0 - 0.95 + 1.75);
      colsG.add(g);
      gates.push({ i, g, arm, p, a: 0 });
    }
  });
}
function badges() {
  if (!G || !G.scr) return;
  $('more').innerHTML = G.L.cols
    .map((c, i) => {
      const n = c.length - G.s.ptr[i] - ROWS.n;
      return n > 0 ? `<span style="left:${G.scr[i] - $('play-ui').getBoundingClientRect().left}px">+${n}</span>` : '';
    })
    .join('');
}
