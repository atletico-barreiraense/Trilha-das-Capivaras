/* ---------- animação ---------- */
function hop(v, to, d, h, done) {
  v.tw = { a: v.g.position.clone(), to, t: 0, d: calm ? d * 0.5 : d, h, done };
}
const boatPos = sl =>
  v3(
    boatX(sl.i) + sl.off * sl.off * 16 + sl.out * sl.out * (boatX(sl.i) < 0 ? -16 : 16),
    WY + 0.74 + (calm ? 0 : Math.sin(T * 2 + sl.i * 2) * 0.05),
    -3.1 - Math.sin((Math.min(1, sl.out * 1.6) * Math.PI) / 2) * 0.9,
  );
function spark(x, y, z, c, k = 1) {
  if (calm || V.conf.length > 230) return;
  V.conf.push({
    x,
    y,
    z,
    c,
    vx: (Math.random() - 0.5) * 6 * k,
    vy: (3 + Math.random() * 4) * k,
    vz: (Math.random() - 0.5) * 5 * k,
    t: 0.7 + Math.random() * 0.5 * k,
    a: Math.random() * 6,
  });
}
function update(dt) {
  const s = G.s;
  ropes();
  let busy = V.bits.length + Object.keys(G.glow).length;
  for (const sl of V.slots) {
    if (sl.off > 0) sl.off = Math.max(0, sl.off - dt * 2.2);
    if (sl.got >= CAP) {
      busy++;
      if (!sl.wait) {
        sfx('boat');
        const p = boatPos(sl);
        for (let i = 0; i < 16; i++) spark(p.x, 1.4, p.z, G.L.seq[sl.b]);
      }
      sl.wait = (sl.wait || 0) + dt;
      if (sl.wait > 0.32) sl.out += dt * 1.9;
      if (sl.out >= 1) {
        G.shown++;
        sl.b = sl.q.length ? sl.q.shift() : -1;
        sl.out = sl.wait = 0;
        sl.off = 1;
        setBoat(sl);
        V.tiles.forEach(cover);
      }
    }
    if (sl.g) {
      sl.bump = Math.max(0, (sl.bump || 0) - dt);
      sl.g.position.copy(boatPos(sl));
      sl.g.position.y -= Math.sin((sl.bump / 0.3) * Math.PI) * 0.16;
      sl.g.rotation.set(calm ? 0 : Math.sin(T * 1.7 + sl.i) * 0.03, 0, calm ? 0 : Math.sin(T * 1.3 + sl.i * 2) * 0.035);
      if (sl.wait)
        sl.g.children.forEach((c, i) => {
          if (c.userData.b && !sl.out) c.position.y = -0.42 + Math.abs(Math.sin(sl.wait * 11 + i)) * 0.22;
        });
      sl.gh.forEach((f, i) => {
        f.rotation.y = T * 0.8 + i;
      });
    }
  }
  const can = Rules.moves(s);
  for (const [id, v] of V.tiles) {
    const t = v.t,
      p = v.g.position,
      k = 1 - Math.exp(-dt * 11);
    let run = 0,
      face = 0;
    v.pop = Math.max(0, (v.pop || 0) - dt);
    v.no = Math.max(0, (v.no || 0) - dt);
    if (v.place !== 'col') {
      v.pad.visible = false;
      if (v.want) cover(v);
    }
    if (v.tw) {
      const w = v.tw,
        to = w.sl ? w.sl.g.localToWorld(v3((w.seat - 1) * 0.95, -0.42, -0.08)) : w.to;
      w.t += dt / w.d;
      const e = Math.min(1, w.t),
        q = e * e * (3 - 2 * e);
      p.lerpVectors(w.a, to, q);
      p.y += Math.sin(e * Math.PI) * w.h;
      face = Math.atan2(to.x - w.a.x, to.z - w.a.z);
      run = 1;
      busy++;
      if (w.t >= 1) {
        v.tw = null;
        if (w.done) w.done();
        if (w.sl) {
          arrive(v, w.sl);
          V.tiles.delete(id);
          continue;
        }
      }
    } else if (v.go) {
      busy++;
      const sl = V.slots[v.go.slot];
      if (sl.b === v.go.b && sl.off < 0.1 && !sl.wait) {
        sl.exp = sl.b === sl.eb ? sl.exp : sl.got;
        sl.eb = sl.b;
        const seat = sl.exp++;
        hop(v, null, 0.5, 1.7);
        v.tw.sl = sl;
        v.tw.seat = seat;
      }
    } else if (v.place === 'col') {
      const r = t.row - s.ptr[t.col],
        z = Z0 + r * DZ;
      run = Math.abs(p.z - z) > 0.08 ? 1 : 0;
      p.x = mix(p.x, colX(t.col), k);
      p.z = mix(p.z, z, k);
      cover(v);
      v.g.visible = r < ROWS.n + 0.4;
    }
    const tip = G.tip === t.col && v.place === 'col' && t.row === s.ptr[t.col],
      ready = v.place === 'col' && t.row === s.ptr[t.col] && can.includes(t.col),
      idle = calm ? 0 : Math.sin(T * 2.2 + v.ph);
    v.o.rotation.y += ((run ? face : ready ? idle * 0.13 : 0) - v.o.rotation.y) * Math.min(1, dt * 16);
    v.o.userData.b.geometry = v.o.userData.l[run ? ((T * 16) | 0) % 4 : 0];
    v.o.position.y =
      (v.place === 'col' ? 0.1 : 0) +
      (run && !v.tw ? Math.abs(Math.sin(T * 18)) * 0.12 : 0) +
      (ready && !calm ? Math.max(0, Math.sin(T * 3 + v.ph)) * 0.07 : 0);
    const sq = Math.sin(v.pop * 18) * 0.16 * (v.pop > 0 ? 1 : 0);
    v.o.scale.set(0.82 * (1 + sq), 0.82 * (1 - sq + idle * 0.012), 0.82 * (1 + sq));
    v.o.rotation.z = v.no ? Math.sin(v.no * 40) * 0.16 : 0;
    if (v.box) v.box.rotation.z = v.o.rotation.z;
    v.g.scale.setScalar(tip ? 1.08 : 1);
  }
  strokes(dt);
  for (const c of V.conf) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.z += c.vz * dt;
    c.vy -= 14 * dt;
    c.t -= dt;
  }
  V.conf = V.conf.filter(c => c.t > 0);
  let moving = V.dirty;
  for (let i = 0; i < NC; i++) {
    const p = V.paint[i];
    if (p > 0 && p < 1) {
      V.paint[i] = Math.min(1, p + dt * 2.3);
      moving = 1;
    }
  }
  V.dirty = 0;
  for (const c in G.glow) {
    G.glow[c] += dt;
    moving = 1;
    if (G.glow[c] > 1.3) delete G.glow[c];
  }
  if (moving || G.party) drawCells();
  drawFlying();
  for (const g of gates) {
    const live = s.ptr[g.i] < G.L.cols[g.i].length,
      sh = live && Rules.shut(s, g.i) && !can.includes(g.i);
    g.a += ((sh ? 0 : 1.35) - g.a) * Math.min(1, dt * 9);
    g.arm.rotation.z = g.a;
    g.g.visible = live;
    if (g.sh !== sh) {
      g.sh = sh;
      g.p.material.color.copy(lin(sh ? '#e08a5a' : '#a3bf4a'));
    }
  }
  const full = s.bank.filter(Boolean).length + (Rules.croc(s) ? 1 : 0);
  spots.forEach((o, j) => {
    o.material.color.copy(lin(full > 3 && !s.bank[j] ? '#ff2f5f' : '#fff1cf'));
    o.scale.setScalar(full > 3 && !s.bank[j] && !calm ? 1 + Math.sin(T * 7) * 0.08 : 1);
  });
  let at = G.tip;
  if (at < 0 && G.n === 0 && G.moves.length < 4 && !G.end) at = can.find(i => Rules.boat(s, Rules.front(s, i).c) >= 0) ?? -1;
  arrow.visible = at >= 0 && mode === 'play';
  if (arrow.visible) {
    arrow.position.set(colX(at), 2.3 + (calm ? 0 : Math.abs(Math.sin(T * 4)) * 0.4), Z0 + 0.35);
    arrow.rotation.y = T * 2;
  }
  painter.rotation.y = 0.5 + (V.bits.length ? Math.sin(T * 14) * 0.22 : Math.sin(T) * 0.1);
  painter.position.y = V.bits.length && !calm ? Math.abs(Math.sin(T * 12)) * 0.25 : 0;
  if (G.end && !busy && mode === 'play') {
    G.wait = (G.wait || 0) + dt;
    if (G.end === 'win' && !G.party) {
      G.party = 0.001;
      $('play-ui').hidden = true;
    }
    if (G.end === 'win') replay();
    if (G.wait > (G.end === 'win' ? (calm ? 1 : 4) : 0.45)) finish();
  }
  if (G.party) G.party += dt;
  const aim = G.party ? winCam : base,
    k = calm ? 1 : 1 - Math.exp(-dt * 3.2);
  look.p.lerp(aim.p, k);
  look.t.lerp(aim.t, k);
  cam.position.copy(look.p);
  cam.lookAt(look.t);
}
function arrive(v, sl) {
  world.remove(v.g);
  const o = v.o;
  o.visible = true;
  o.rotation.z = 0;
  sit(sl, o);
  sl.bump = 0.3;
  sfx('drop');
  const p = boatPos(sl);
  for (let i = 0; i < 5; i++) spark(p.x + (Math.random() - 0.5) * 3, -0.2, p.z + 0.8, i % 2 ? 'b' : 'w', 0.5);
  const c = v.t.c,
    a = share(c, G.sent[c]),
    b = share(c, ++G.sent[c]);
  stroke(c, G.cells[c].slice(a, b), v3(p.x, 1.4, p.z), b === G.cells[c].length);
}
const CS = 4.96 / SIDE,
  cellAt = i => [((i % SIDE) - (SIDE - 1) / 2) * CS, 2.95 + ((SIDE - 1) / 2 - ((i / SIDE) | 0)) * CS, 0];
const MIXC = new THREE.Color(),
  PALE = {},
  pale = (k, d) => PALE[k + d] || (PALE[k + d] = lin(d ? '#fff3dc' : '#f6e6c8').lerp(CLIN[k], 0.4));
function drawCells() {
  tmp.rotation.set(0, 0, 0);
  const P = G.party || 0,
    wave = P > 2.5 && !calm ? P - 2.5 : 0;
  for (let i = 0; i < NC; i++) {
    const p = V.paint[i],
      [x, y] = cellAt(i),
      on = p > 0,
      d = (i % SIDE) + ((i / SIDE) | 0),
      k = G.art.px[i] + G.art.tone[i],
      live = p > 0 && p < 1,
      own = V.own[i],
      gl = G.glow[own];
    let up = 0,
      fl = 0;
    if (live) {
      up = Math.sin(Math.min(1, p * 1.25) * Math.PI) * 0.75;
      fl = (1 - p) ** 2 * 0.85;
    }
    if (gl != null && on) {
      const q = gl * 1.5 - (d / (SIDE * 2)) * 1;
      if (q > 0 && q < 1) {
        up += Math.sin(q * Math.PI) * 0.5;
        fl = Math.max(fl, Math.sin(q * Math.PI) * 0.5);
      }
    }
    if (wave) {
      const q = wave * 1.5 - (d / (SIDE * 2)) * 1.1;
      if (q > 0 && q < 1) {
        up += Math.sin(q * Math.PI) * 0.6;
        fl = Math.max(fl, Math.sin(q * Math.PI) * 0.35);
      }
    }
    const z = on ? 0.22 + G.art.h[i] * 0.08 : 0.08,
      w = CS * (on ? 1.01 + (live ? up * 0.9 : up * 0.15) : 0.97);
    tmp.position.set(x, y, z / 2 + up * 0.8);
    tmp.scale.set(w, w, z);
    tmp.updateMatrix();
    cells.setMatrixAt(i, tmp.matrix);
    cells.setColorAt(
      i,
      on ? (fl ? MIXC.copy(CLIN[k]).lerp(CLIN.w2, fl) : CLIN[k]) : save.ghost ? pale(k, d % 2) : CLIN[d % 2 ? 'e1' : 'e0'],
    );
  }
  cells.instanceMatrix.needsUpdate = true;
  cells.instanceColor.needsUpdate = true;
}
// Pincel gigante: sai da canoa, voa até o quadro e pinta os cubinhos da entrega
let brushes = [];
function stroke(c, list, p, last) {
  if (!list.length) return;
  const b = brushes.find(q => !q.busy);
  if (b) {
    b.busy = 1;
    b.tip.material = M3.padMat[c];
    b.pos = null;
  }
  V.bits.push({ t: 0, c, list, p, n: 0, b, last, dur: clamp(list.length * 0.035, 0.55, 1.15) });
}
function strokes(dt) {
  V.bits = V.bits.filter(s => {
    s.t += dt;
    const fly = calm ? 0.05 : 0.42,
      k = clamp((s.t - fly) / s.dur, 0, 1),
      upto = Math.ceil(k * s.list.length),
      b = s.b;
    while (s.n < upto) {
      const i = s.list[s.n++];
      V.paint[i] = 0.001;
      V.dirty = 1;
      G.order.push(i);
      sfx('paint', 0.05);
      if (s.n % 2) {
        const [x, y] = cellAt(i),
          q = onBoard(x, y, 0.6);
        spark(q.x, q.y, q.z, s.c, 0.55);
      }
    }
    if (b) {
      const f = k * (s.list.length - 1),
        a = cellAt(s.list[Math.floor(f)]),
        e = cellAt(s.list[Math.ceil(f)]),
        tg = onBoard(mix(a[0], e[0], f % 1), mix(a[1], e[1], f % 1), 0.45),
        out = clamp((s.t - fly - s.dur) / 0.28, 0, 1);
      if (s.t < fly) {
        const q = s.t / fly,
          z = q * q * (3 - 2 * q);
        b.g.position.lerpVectors(s.p, tg, z);
        b.g.position.y += Math.sin(q * Math.PI) * 1.6;
        b.pos = b.g.position.clone();
      } else {
        b.pos.lerp(tg, 1 - Math.exp(-dt * 26));
        b.g.position.copy(b.pos);
        b.g.position.z += out * 2;
        b.g.position.y += out;
      }
      b.g.visible = !calm;
      b.g.rotation.set(0.5, 0, -0.55 + Math.sin(s.t * 24) * 0.16);
      b.g.scale.setScalar(1.35 * Math.min(1, s.t * 6 + 0.3) * (1 - out) + 0.001);
    }
    if (s.t < fly + s.dur + 0.28) return true;
    if (b) {
      b.busy = 0;
      b.g.visible = false;
    }
    if (s.last && !calm) {
      G.glow[s.c] = 0;
      SFX.boat();
    }
    return false;
  });
}
// Ao vencer: repete a pintura inteira em câmera rápida, na ordem em que você pintou
function replay() {
  const P = G.party,
    n = G.order.length;
  if (calm) return;
  if (!G.rep && P > 0.55) {
    G.rep = 1;
    G.ri = 0;
    V.paint.fill(0);
    V.dirty = 1;
  }
  if (G.rep !== 1) return;
  const upto = Math.min(n, Math.floor(clamp((P - 0.75) / 1.5, 0, 1) * n));
  while (G.ri < upto) {
    V.paint[G.order[G.ri++]] = 0.001;
    V.dirty = 1;
    sfx('paint', 0.035);
  }
  if (G.ri >= n && P > 2.5) {
    G.rep = 2;
    V.paint = V.paint.map(p => p || 1);
    for (let i = 0; i < 120; i++) {
      const q = onBoard((Math.random() - 0.5) * 5, 0.5 + Math.random() * 5, 0.8);
      spark(q.x, q.y, q.z, Object.keys(COL)[i % 10], 1.2);
    }
    sfx('boat');
  }
}
function drawFlying() {
  let n = 0;
  for (const c of V.conf) {
    if (n > 458) break;
    tmp.position.set(c.x, c.y, c.z);
    tmp.rotation.set(c.a + c.t * 7, c.a, c.t * 5);
    tmp.scale.set(0.2, 0.2, 0.07).multiplyScalar(Math.min(1, c.t * 3));
    tmp.updateMatrix();
    flying.setMatrixAt(n, tmp.matrix);
    flying.setColorAt(n++, CLIN[c.c]);
  }
  flying.count = n;
  flying.instanceMatrix.needsUpdate = true;
  flying.instanceColor.needsUpdate = true;
}
function waves(m, amp) {
  if (calm && m.done) return;
  m.done = 1;
  const p = m.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    p.setY(i, Math.sin(x * 0.9 + T * 1.3) * amp + Math.sin(z * 1.7 - T * 1.7 + x * 0.4) * amp);
  }
  p.needsUpdate = true;
}
function alive(dt) {
  const t = calm ? 0 : T;
  swimmer(t, dt);
  air(t);
  stork.rotation.x = Math.max(0, Math.sin(t * 0.8) - 0.72) * 1.1;
  stork.rotation.y = -0.6 + Math.sin(t * 0.4) * 0.3;
  for (const f of flies3) {
    const u = f.userData,
      q = t + u.p * 3;
    f.position.set(u.x + Math.sin(q * 0.7) * 1.3, 1.5 + Math.sin(q * 1.9) * 0.4, u.z + Math.cos(q * 0.5) * 0.8);
    f.rotation.y = q * 0.5;
    u.a.rotation.z = Math.sin(q * 17) * 0.9;
    u.b.rotation.z = u.a.rotation.z;
  }
  tmp.rotation.set(0, 0, 0);
  for (let i = 0; i < 34; i++) {
    const x = ((i * 3.73 + t * (0.25 + (i % 3) * 0.08)) % 26) - 13;
    tmp.position.set(x, WY + 0.1, -5 + ((i * 1.37) % 3.7));
    tmp.scale.set(0.5 + (i % 4) * 0.22 + Math.sin(t + i) * 0.15, 1, 1);
    tmp.updateMatrix();
    ripples.setMatrixAt(i, tmp.matrix);
  }
  ripples.instanceMatrix.needsUpdate = true;
}
// O jacaré nada no rio ou, nas fases dele, toma sol no último lugar do cais
let lazy = 0;
function swimmer(t, dt) {
  const left = (G.L.croc || 0) - G.shown,
    on = left > 0,
    dir = Math.cos(t * 0.13) > 0 ? 1 : -1;
  lazy = clamp(lazy + (on ? dt : -dt) * (calm ? 9 : 1.6), 0, 1);
  const q = lazy * lazy * (3 - 2 * lazy),
    swim = v3(on || lazy ? 3.6 : Math.sin(t * 0.13) * 6.2, WY + 0.06 + Math.sin(t * 1.6) * 0.03, -1.98),
    spot = bankPos(SLOTS - 1).add(v3(-0.1, 0.12, 0.1));
  gator.position.lerpVectors(swim, spot, q);
  gator.position.y += Math.sin(q * Math.PI) * 1.4;
  gator.rotation.y = mix((dir * Math.PI) / 2, 0.42, q);
  gator.scale.setScalar(mix(0.62, 0.78, q));
  if (lazy > 0.99 && !calm) gator.rotation.z = Math.sin(t * 1.8) * 0.04;
  else gator.rotation.z = 0;
  if (gator.userData.left !== left) {
    gator.userData.left = left;
    if (gator.userData.sign) gator.remove(gator.userData.sign);
    gator.userData.sign = null;
    if (on) {
      const b = (gator.userData.sign = crate(String(left)));
      b.scale.setScalar(0.72);
      b.position.set(-0.05, 0.75, -0.75);
      b.rotation.set(-0.75, -0.42, 0);
      gator.add(b);
    }
  }
  spots[SLOTS - 1].visible = !on;
}
// Partículas do capítulo: pétalas, vaga-lumes, chuva, plumas e fagulhas
function air(t) {
  const a = CHAPTERS[G.ch].air;
  motes.visible = !!a && !calm;
  mist.visible = !!G.L.fog;
  if (mist.visible)
    mist.children.forEach((m, i) => {
      m.position.x = ((i * 3.1 + t * 0.35) % 19) - 9.5;
      m.position.y = 0.35 + Math.sin(t * 0.6 + i) * 0.12;
    });
  if (!motes.visible) return;
  const loop = (v, n) => ((v % n) + n) % n;
  for (let i = 0; i < MOTES; i++) {
    const h = (i * 0.618) % 1,
      x0 = ((i * 7.93) % 22) - 11,
      z0 = ((i * 5.37) % 20) - 11;
    let x = x0,
      y = 1,
      z = z0,
      sx = 0.17,
      sy = 0.03,
      sz = 0.13;
    tmp.rotation.set(0, 0, 0);
    if (a.kind === 'fall') {
      y = 9 - loop(t * (0.7 + h * 0.6) + h * 9, 9);
      x += Math.sin(t * 0.9 + i) * 0.9;
      tmp.rotation.set(t * 1.3 + i, i, t + i);
    } else if (a.kind === 'rain') {
      y = 10 - loop(t * 15 + h * 40, 10);
      sx = sz = 0.022;
      sy = 0.55;
    } else if (a.kind === 'glow') {
      x += Math.sin(t * 0.5 + i) * 1.4;
      z += Math.cos(t * 0.4 + i * 2) * 1.2;
      y = 1.5 + Math.sin(t * 0.7 + i) * 0.8;
      sx = sy = sz = 0.13 * Math.max(0.05, Math.sin(t * 1.7 + i * 1.9));
    } else if (a.kind === 'fluff') {
      x = loop(x0 + 11 + t * (0.4 + h * 0.4), 22) - 11;
      y = 1.6 + h * 2.5 + Math.sin(t * 0.8 + i) * 0.5;
      sx = sy = sz = 0.09;
    } else {
      const q = loop(t * (0.16 + h * 0.12) + h, 1);
      y = q * 7;
      x += Math.sin(t + i) * 0.5;
      sx = sy = sz = 0.13 * (1 - q);
    }
    tmp.position.set(x, y, z);
    tmp.scale.set(sx, sy, sz);
    tmp.updateMatrix();
    motes.setMatrixAt(i, tmp.matrix);
  }
  motes.instanceMatrix.needsUpdate = true;
}
function poster() {
  waves(hwater, 0.05);
  const tall = clamp(H / W, 0.6, 2.1),
    b = calm ? 0 : Math.sin(T * 1.5);
  hcapy.position.set(-0.1, -0.62 + b * 0.05, 0);
  hcapy.rotation.z = b * 0.02;
  hcapy.rotation.y = 0.62 + (calm ? 0 : Math.sin(T * 0.5) * 0.12);
  const d = 5 + tall * 2.9;
  hcam.position.set(0, 2.9, d);
  hcam.lookAt(0, 1.05, 0);
  hrings.forEach((r, i) => {
    const q = calm ? (i + 1) / 4 : (T * 0.28 + i / 3) % 1,
      s = 0.9 + q * 1.7;
    r.scale.set(s, 1, s * 1.1);
    r.position.set(-0.1, 0.06, 0);
    r.material.opacity = (1 - q) * 0.8;
  });
  hfruit.forEach((f, i) => {
    const x = (((i / 6 + (calm ? 0 : T * 0.018)) % 1) - 0.5) * 9;
    f.position.set(x, -0.02 + Math.sin(T * 1.6 + i) * 0.06, 1.9 + (i % 3) * 0.75 - (i === 4 ? 4 : 0));
    f.rotation.set(Math.sin(T + i) * 0.2, i + T * 0.2, 0.25);
  });
  gl.render(home, hcam);
}
/* Se o aparelho for lento, baixa a resolução e depois as sombras. */
let slow = 0,
  ft = 0,
  fn = 0;
const sharp = () => Math.min([2, 1.5, 1.1, 1.1][slow], devicePixelRatio || 1);
function pace(dt) {
  ft += dt;
  if (++fn < 70) return;
  const a = ft / fn;
  ft = fn = 0;
  if (a > 0.027 && slow < 3) {
    slow++;
    if (slow < 3) {
      gl.setPixelRatio(sharp());
      gl.setSize(W, H, false);
    } else sun.castShadow = false;
  }
}
let pv = performance.now();
function frame(n) {
  requestAnimationFrame(frame);
  const raw = (n - pv) / 1000,
    dt = Math.min(0.04, raw);
  pv = n;
  T += dt;
  if (raw < 0.25 && ['home', 'play'].includes(mode)) pace(raw);
  if (G && ['play', 'win', 'lose'].includes(mode)) {
    waves(water, 0.045);
    alive(dt);
    lilies.forEach((l, i) => (l.position.y = (i < 6 ? WY + 0.06 : 0.05) + (calm ? 0 : Math.sin(T * 1.4 + i) * 0.04)));
    update(dt);
    gl.render(scene, cam);
  } else if (mode === 'home') poster();
  music();
}
