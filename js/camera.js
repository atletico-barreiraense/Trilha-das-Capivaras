/* ---------- câmera ---------- */
let base = { p: v3(), t: v3() },
  look = { p: v3(), t: v3() },
  winCam = { p: v3(), t: v3() };
function solveCam(pts, pitch, top, bot, side = 8) {
  const dir = v3(0, Math.sin(pitch), Math.cos(pitch)),
    t = v3(0, 0, 0),
    q = v3();
  let d = 30;
  cam.fov = 30;
  cam.aspect = W / H;
  cam.updateProjectionMatrix();
  for (let k = 0; k < 40; k++) {
    cam.position.copy(t).addScaledVector(dir, d);
    cam.lookAt(t);
    cam.updateMatrixWorld();
    let x = 0,
      a = 1e9,
      b = -1e9;
    for (const p of pts) {
      q.copy(p).project(cam);
      x = Math.max(x, (Math.abs(q.x) * W) / 2);
      const y = ((1 - q.y) * H) / 2;
      a = Math.min(a, y);
      b = Math.max(b, y);
    }
    d *= Math.max(x / (W / 2 - side), (b - a) / (H - top - bot)) ** 0.8;
    const e = (a + b) / 2 - (top + H - bot) / 2,
      wpp = (2 * d * Math.tan((cam.fov * Math.PI) / 360)) / H;
    t.z += ((e * wpp) / Math.sin(pitch)) * 0.8;
  }
  return { d, p: cam.position.clone(), t: t.clone() };
}
// Celular deitado: botões nas laterais em vez de em cima e embaixo
const lying = () => W > H * 1.2 && H < 560,
  inset = side => parseFloat(getComputedStyle($('safe'))['padding' + side]) || 0;
function fit() {
  W = innerWidth;
  H = innerHeight;
  gl.setPixelRatio(sharp());
  gl.setSize(W, H, false);
  hcam.aspect = W / H;
  hcam.updateProjectionMatrix();
  if (!G) return;
  const n = Math.max(4, G.L.cols.length),
    hw = (n * CW) / 2 - 0.05;
  const pts = R => [
    ...boardPts(),
    v3(-4.6, 0.3, 0.35),
    v3(4.6, 0.3, 0.35),
    v3(-hw, 0.2, Z0 + (R - 0.55) * DZ),
    v3(hw, 0.2, Z0 + (R - 0.55) * DZ),
    ...(G.L.act > 2 ? [v3(-5.1, 0, -3), v3(5.1, 0, -3)] : []),
  ];
  let best = null;
  for (let R = 3; R < 7; R++) {
    const c = solveCam(pts(R), 0.92, (lying() ? 6 : 64) + inset('Top'), (lying() ? 6 : 74) + inset('Bottom'));
    if (best && c.d > best.d * 1.035) break;
    best = c;
    ROWS.n = R;
  }
  base = best;
  scene.fog.near = best.d + 9;
  scene.fog.far = best.d + 48;
  winCam = frameBoard();
  look.p.copy(base.p);
  look.t.copy(base.t);
  cam.position.copy(base.p);
  cam.lookAt(base.t);
  cam.updateMatrixWorld();
  G.scr = G.L.cols.map((_, i) => ((v3(colX(i), 0, Z0 + (ROWS.n - 0.6) * DZ).project(cam).x + 1) * W) / 2);
  badges();
}
// Enquadra o desenho de frente, na metade de cima da tela
const onBoard = (x, y, z) => v3(x, y, z).multiplyScalar(BS).applyEuler(board.rotation).add(board.position),
  boardPts = () => [-2.86, 2.86].flatMap(x => [onBoard(x, 5.85, 0), onBoard(x, 0.1, 0)]);
function frameBoard() {
  const c = onBoard(0, 2.95, 0),
    nrm = v3(0, Math.sin(BT), Math.cos(BT)),
    h = 2 * Math.tan((15 * Math.PI) / 180),
    d = Math.max((6.1 * BS) / ((h * W) / H), (6.1 * BS) / (h * 0.46)),
    up = v3(0, Math.cos(BT), -Math.sin(BT));
  if (lying()) {
    const e = Math.max((6.6 * BS) / h, (6.4 * BS) / ((h * W * 0.52) / H)),
      m = c.clone().add(v3(e * h * (W / H) * 0.22, 0, 0));
    return { p: m.clone().addScaledVector(nrm, e), t: m };
  }
  const off = d * h * 0.16,
    t = c.clone().addScaledVector(up, -off);
  return { p: t.clone().addScaledVector(nrm, d), t };
}
const ray = () => {
    const r = new THREE.Raycaster();
    return r;
  },
  plane = new THREE.Plane(v3(0, 1, 0), -0.75);
function pickCol(x, y) {
  if (!lying() && y > H - 70 - inset('Bottom')) return -1;
  const r = ray(),
    p = v3();
  r.setFromCamera({ x: (x / W) * 2 - 1, y: 1 - (y / H) * 2 }, cam);
  if (!r.ray.intersectPlane(plane, p) || p.z < Z0 - 1.5) return -1;
  const c = Math.floor(p.x / CW + G.L.cols.length / 2);
  return c >= 0 && c < G.L.cols.length ? c : -1;
}
addEventListener('resize', () => fit());
