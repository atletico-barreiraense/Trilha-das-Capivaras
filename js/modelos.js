// Modelos 3D feitos por código. Cada bicho ou fruta é uma única malha com cor por vértice (leve no celular).
const M3 = {},
  lin = h => new THREE.Color(h).convertSRGBToLinear();
function part(g, col, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
  g = g.index ? g.toNonIndexed() : g.clone();
  g.applyMatrix4(
    new THREE.Matrix4().compose(
      new THREE.Vector3(...p),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
      new THREE.Vector3(...(s.length ? s : [s, s, s])),
    ),
  );
  const n = g.attributes.position.count,
    a = new Float32Array(n * 3),
    c = lin(col);
  for (let i = 0, k = 0; i < n; i++) {
    a[k++] = c.r;
    a[k++] = c.g;
    a[k++] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
function merge(ps) {
  const g = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color']) {
    const n = ps.reduce((s, p) => s + p.attributes[k].array.length, 0),
      a = new Float32Array(n);
    let o = 0;
    for (const p of ps) {
      a.set(p.attributes[k].array, o);
      o += p.attributes[k].array.length;
    }
    g.setAttribute(k, new THREE.BufferAttribute(a, 3));
  }
  return g;
}
function rbox(w, h, d, r, n = 5) {
  const g = new THREE.BoxGeometry(w, h, d, n, n, n),
    p = g.attributes.position,
    m = g.attributes.normal,
    v = new THREE.Vector3(),
    q = new THREE.Vector3(),
    cl = THREE.MathUtils.clamp;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    q.set(cl(v.x, r - w / 2, w / 2 - r), cl(v.y, r - h / 2, h / 2 - r), cl(v.z, r - d / 2, d / 2 - r));
    v.sub(q).normalize();
    m.setXYZ(i, v.x, v.y, v.z);
    p.setXYZ(i, q.x + v.x * r, q.y + v.y * r, q.z + v.z * r);
  }
  return g;
}
const sph = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b),
  cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n),
  cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n);
const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }),
  WHITE = new THREE.MeshStandardMaterial({ roughness: 0.75 });
const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.8 }, o));
const mesh = (g, m = MAT, cast = true, rec = false) => {
  const o = new THREE.Mesh(g, m);
  o.castShadow = cast;
  o.receiveShadow = rec;
  return o;
};
const ico = (r, d = 1) => new THREE.IcosahedronGeometry(r, d),
  tor = (r, t, a = 6, b = 18, arc = TAU) => new THREE.TorusGeometry(r, t, a, b, arc),
  at = (ps, f) => (ps.forEach(f), ps);
// Capivara olhando para +z, pés em y=0, ~1.2 de largura. step mexe as pernas; look: 0 simples, 1 óculos, 2 flor, 3 fones.
function capyGeo(step = 0, zen = false, look = 0) {
  const B = '#b97440',
    L = '#cf8f58',
    D = '#8a5129',
    K = '#2d1712',
    ps = [
      part(rbox(1.08, 0.9, 1.55, 0.42), B, [0, 0.82, -0.2]),
      part(sph(0.5, 16, 12), B, [0, 0.9, -0.62], [0, 0, 0], [1.12, 0.98, 0.95]),
      part(rbox(0.92, 0.5, 1.3, 0.24), L, [0, 0.56, -0.16]),
      part(sph(0.45, 14, 10), B, [0, 1.12, 0.3], [0, 0, 0], [1.02, 0.95, 1]),
      part(rbox(0.84, 0.8, 0.8, 0.33), B, [0, 1.42, 0.55], [0.12, 0, 0]),
      part(rbox(0.7, 0.6, 0.72, 0.25), '#a5652f', [0, 1.3, 0.92], [0.14, 0, 0]),
      part(rbox(0.6, 0.42, 0.26, 0.12), D, [0, 1.33, 1.2], [0.1, 0, 0]),
      part(rbox(0.5, 0.2, 0.3, 0.1, 3), L, [0, 1.07, 1.08]),
    ];
  for (const s of [-1, 1]) {
    ps.push(
      part(sph(0.16), D, [s * 0.36, 1.86, 0.28], [0, 0, s * -0.2], [1, 1.15, 0.6]),
      part(sph(0.1), '#e8a87a', [s * 0.365, 1.87, 0.355], [0, 0, 0], [1, 1.15, 0.4]),
      part(sph(0.05, 8, 6), K, [s * 0.13, 1.42, 1.32], [0, 0, 0], [1, 1.2, 0.7]),
      part(sph(0.2), '#bd7a45', [s * 0.32, 1.22, 0.84], [0, 0, 0], [0.75, 0.9, 1.1]),
      part(sph(0.07, 8, 6), '#f0906f', [s * 0.43, 1.3, 0.84], [0, 0, 0], [0.4, 0.8, 1.2]),
    );
    if (zen) ps.push(part(tor(0.11, 0.026, 5, 10, Math.PI), K, [s * 0.425, 1.55, 0.72], [0, Math.PI / 2, 0]));
    else
      ps.push(
        part(sph(0.135), K, [s * 0.375, 1.57, 0.8]),
        part(sph(0.05, 8, 6), '#ffffff', [s * 0.43, 1.64, 0.9]),
        part(sph(0.125), B, [s * 0.35, 1.7, 0.735], [0, 0, 0], [1, 0.5, 1]),
      );
    for (const [z, k] of [
      [0.34, step * s],
      [-0.66, -step * s],
    ]) {
      const f = z + k * 0.26,
        up = Math.max(0, k) * 0.08;
      ps.push(part(rbox(0.31, 0.5, 0.36, 0.14, 3), D, [s * 0.35, 0.28 + up, z + k * 0.14], [-k * 0.4, 0, 0]));
      for (const t of [-0.1, 0, 0.1])
        ps.push(part(sph(0.075, 7, 5), '#6b3b1d', [s * 0.35 + t, 0.06 + up, f + 0.17], [0, 0, 0], [0.85, 0.8, 1.3]));
    }
    ps.push(
      part(sph(0.33), B, [s * 0.34, 0.72, -0.62], [0, 0, 0], [0.72, 1.05, 1.05]),
      part(sph(0.27), B, [s * 0.36, 0.72, 0.3], [0, 0, 0], [0.65, 1.05, 0.95]),
      part(tor(0.07, 0.016, 4, 8, Math.PI), K, [s * 0.066, 1.19, 1.31], [0, 0, Math.PI]),
    );
    for (let i = 0; i < 5; i++)
      ps.push(
        part(cone(0.05, 0.2, 4), '#a5652f', [s * (0.42 - (i % 2) * 0.16), 1.02 + (i % 2) * 0.15, -0.1 - i * 0.19], [-1.95, 0, s * 0.3]),
      );
  }
  ps.push(part(rbox(0.025, 0.13, 0.03, 0.01, 1), K, [0, 1.24, 1.33]));
  for (let i = -1; i < 2; i++) ps.push(part(cone(0.06, 0.24, 5), D, [i * 0.08, 1.86, 0.22 - Math.abs(i) * 0.05], [-0.5, 0, -i * 0.4]));
  if (look === 1) {
    for (const s of [-1, 1])
      ps.push(
        part(tor(0.17, 0.03, 6, 16), '#2a2140', [s * 0.3, 1.57, 0.98], [0, s * 0.5, 0]),
        part(cyl(0.02, 0.02, 0.55, 5), '#2a2140', [s * 0.45, 1.6, 0.66], [Math.PI / 2, 0, 0]),
      );
    ps.push(part(cyl(0.022, 0.022, 0.3, 5), '#2a2140', [0, 1.6, 1.05], [0, 0, Math.PI / 2]));
  }
  if (look === 2) {
    for (let i = 0; i < 6; i++)
      ps.push(
        part(
          sph(0.1, 8, 6),
          '#fff8ea',
          [0.47 + Math.cos((i * TAU) / 6) * 0.12, 1.86 + Math.sin((i * TAU) / 6) * 0.12, 0.48],
          [0, 0, 0],
          [1, 1, 0.5],
        ),
      );
    ps.push(part(sph(0.075, 8, 6), '#ffc02e', [0.47, 1.86, 0.54]));
  }
  if (look === 3) {
    ps.push(part(tor(0.5, 0.05, 6, 18, Math.PI), '#f4f0e8', [0, 1.55, 0.34]));
    for (const s of [-1, 1])
      ps.push(
        part(cyl(0.19, 0.19, 0.15, 14), '#3a3550', [s * 0.5, 1.55, 0.36], [0, 0, Math.PI / 2]),
        part(cyl(0.13, 0.13, 0.17, 12), '#f4f0e8', [s * 0.51, 1.55, 0.36], [0, 0, Math.PI / 2]),
      );
  }
  return merge(ps);
}
// Fruta na cabeça + lenço no pescoço, na cor da fruta
const kitGeo = c =>
  merge([
    ...FR[c]().map(g => g.scale(1.12, 1.12, 1.12).translate(0, 1.74, 0.42)),
    part(tor(0.47, 0.085, 7, 22), COL[c], [0, 1.1, 0.3], [1.25, 0, 0], [1.08, 1.02, 1]),
    part(cone(0.3, 0.42, 3), DARK[c], [0, 0.86, 0.72], [Math.PI - 0.25, 0.52, 0], [1, 1, 0.4]),
    part(sph(0.1, 8, 6), DARK[c], [0.35, 1.2, -0.08]),
    part(cone(0.09, 0.3, 5), COL[c], [0.45, 1.1, -0.2], [-0.8, 0, -0.8]),
  ]);
const stem = (h, y, x = 0, z = 0, r = [0, 0, 0]) => part(cyl(0.028, 0.045, h, 6), '#6b3b1d', [x, y, z], r),
  leafy = (x, y, z, s = 1, r = [0, 0, 0.35], c = COL.g) => [
    part(sph(0.19, 10, 6), c, [x, y, z], r, [1.15 * s, 0.16 * s, 0.55 * s]),
    part(rbox(0.34 * s, 0.02, 0.025, 0.008, 1), DARK.g, [x, y + 0.035 * s, z], r),
  ];
// Frutas ~0.9 de altura, base em y=0
const FR = {
  r: () => {
    const pr = [
        [0, 0],
        [0.1, 0.02],
        [0.22, 0.13],
        [0.33, 0.29],
        [0.41, 0.48],
        [0.42, 0.62],
        [0.35, 0.73],
        [0.2, 0.78],
        [0, 0.76],
      ],
      p = [
        part(
          new THREE.LatheGeometry(
            pr.map(q => new THREE.Vector2(...q)),
            20,
          ),
          COL.r,
        ),
      ];
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        k = i % 5,
        y = [0.17, 0.29, 0.41, 0.53, 0.65][k],
        r = [0.255, 0.335, 0.39, 0.42, 0.405][k];
      p.push(part(sph(0.03, 5, 4), '#ffe08a', [Math.cos(a) * r, y, Math.sin(a) * r], [0, -a, 0], [0.6, 1.4, 1]));
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      p.push(
        part(
          cone(0.085, 0.3, 5),
          i % 2 ? '#3f9c2e' : COL.g,
          [Math.cos(a) * 0.19, 0.78, Math.sin(a) * 0.19],
          [Math.sin(a) * 1.5, 0, -Math.cos(a) * 1.5],
          [1, 1, 0.6],
        ),
        part(cone(0.05, 0.14, 4), '#3f9c2e', [Math.cos(a) * 0.36, 0.81, Math.sin(a) * 0.36], [Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8]),
      );
    }
    p.push(part(cyl(0.03, 0.045, 0.2, 6), '#3f9c2e', [0.02, 0.87, 0], [0, 0, -0.25]));
    return p;
  },
  o: () => {
    const p = [
      part(sph(0.43, 22, 16), COL.o, [0, 0.42, 0], [0, 0, 0], [1, 0.96, 1]),
      part(cyl(0.1, 0.08, 0.03, 8), '#4d8f2f', [0, 0.835, 0]),
      stem(0.12, 0.88),
      ...leafy(0.2, 0.9, 0, 1.2),
      ...leafy(-0.13, 0.89, 0.1, 0.8, [0, 2.4, 0.3], '#6cc64a'),
    ];
    for (let i = 0; i < 26; i++) {
      const y = -0.8 + i * 0.062,
        r = Math.sqrt(1 - y * y),
        a = i * 2.4;
      p.push(part(sph(0.018, 5, 4), DARK.o, [Math.cos(a) * r * 0.425, 0.42 + y * 0.41, Math.sin(a) * r * 0.425]));
    }
    return p;
  },
  y: () => {
    const p = [];
    for (const [k, a] of [
      [-1, -0.2],
      [0, 0],
      [1, 0.2],
    ])
      p.push(
        ...at(
          [
            part(tor(0.42, 0.125, 7, 16, 2.3), k ? '#f7c52c' : COL.y, [0, 0.56, 0], [0, 0, Math.PI + 0.42]),
            part(sph(0.115, 8, 6), COL.y, [-0.38, 0.38, 0]),
            part(cone(0.1, 0.15, 6), '#5a3a1a', [0.41, 0.47, 0], [0, 0, -0.35]),
            part(tor(0.42, 0.022, 4, 14, 2.1), DARK.y, [0, 0.56, 0.118], [0, 0, Math.PI + 0.5]),
          ],
          g => g.translate(0, k * 0.13, k * 0.2).rotateX(a * 0.6),
        ),
      );
    p.push(part(cyl(0.08, 0.11, 0.24, 7), '#7a5a22', [-0.44, 0.5, 0], [0, 0, 0.25]));
    return at(p, g => g.translate(0, -0.35, 0).rotateX(-0.95).scale(1.08, 1.08, 1.08).translate(0, 0.4, 0.1));
  },
  g: () => {
    const p = [
      part(sph(0.35, 18, 12), COL.g, [-0.12, 0.34, -0.12], [0, 0.4, 0], [1.2, 0.92, 0.95]),
      part(cone(0.1, 0.16), COL.g, [-0.52, 0.34, 0.05], [0, 0.4, 1.57]),
      part(sph(0.06), DARK.g, [0.3, 0.35, -0.28]),
      ...leafy(0.02, 0.72, -0.2, 1.1, [0, 0.5, 0.25], '#6cc64a'),
    ];
    const s = [
      part(cyl(0.31, 0.31, 0.12, 22), COL.g, [0, 0, 0]),
      part(cyl(0.275, 0.275, 0.13, 22), '#f3ffd0'),
      part(cyl(0.245, 0.245, 0.14, 22), '#b8e86a'),
    ];
    for (let i = 0; i < 8; i++)
      s.push(
        part(
          rbox(0.235, 0.02, 0.024, 0.008, 1),
          '#f3ffd0',
          [Math.cos((i * TAU) / 8) * 0.12, 0.072, -Math.sin((i * TAU) / 8) * 0.12],
          [0, (i * TAU) / 8, 0],
        ),
      );
    p.push(...at(s, g => g.rotateX(0.95).translate(0.2, 0.34, 0.3)));
    return p;
  },
  b: () => {
    const p = [
      [-0.23, 0.24, 0.14],
      [0.25, 0.24, 0.1],
      [0, 0.24, -0.27],
      [0, 0.57, 0],
    ].flatMap((q, k) => {
      const o = [part(sph(0.265, 16, 12), k % 2 ? '#5fb4f5' : COL.b, q), part(cyl(0.1, 0.06, 0.05, 10), DARK.b, [q[0], q[1] + 0.25, q[2]])];
      for (let i = 0; i < 5; i++)
        o.push(
          part(
            cone(0.05, 0.11, 4),
            DARK.b,
            [q[0] + Math.cos((i * TAU) / 5) * 0.1, q[1] + 0.28, q[2] + Math.sin((i * TAU) / 5) * 0.1],
            [Math.sin((i * TAU) / 5) * 0.7, 0, -Math.cos((i * TAU) / 5) * 0.7],
          ),
        );
      return o;
    });
    p.push(...leafy(0.36, 0.5, -0.1, 1.1, [0, 0.4, 0.6]), ...leafy(-0.34, 0.5, -0.12, 0.95, [0, 2.7, 0.5], '#6cc64a'));
    return p;
  },
  p: () => {
    const p = [];
    for (const [y, n, r] of [
      [0.14, 1, 0],
      [0.3, 3, 0.15],
      [0.48, 6, 0.24],
      [0.66, 8, 0.3],
      [0.74, 3, 0.1],
    ])
      for (let i = 0; i < n; i++) {
        const a = (i * TAU) / n + y * 4;
        p.push(part(sph(0.145, 10, 8), ['#8d4fd1', '#a269e2', '#7a3fc0'][i % 3], [Math.cos(a) * r, y, Math.sin(a) * r]));
      }
    p.push(stem(0.26, 0.92));
    for (let i = 0; i < 5; i++)
      p.push(
        part(
          cone(0.13, 0.32, 4),
          i % 2 ? COL.g : '#6cc64a',
          [0.2 + Math.cos(i * 0.75 - 1.5) * 0.15, 0.9, Math.sin(i * 0.75 - 1.5) * 0.15 + 0.02],
          [Math.sin(i * 0.75 - 1.5) * 1.5, 0, -Math.cos(i * 0.75 - 1.5) * 1.5],
          [1, 1, 0.3],
        ),
      );
    p.push(part(tor(0.07, 0.014, 4, 12, 5), COL.g, [-0.16, 0.95, 0]));
    return p;
  },
  k: () => {
    const p = [part(sph(0.36, 18, 14), COL.k, [0, 0.42, 0], [0, 0, 0], [1, 1.15, 1])];
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4,
        y = 0.12 + i * 0.037,
        r = Math.sqrt(Math.max(0, 1 - ((y - 0.42) / 0.43) ** 2)) * 0.35;
      p.push(
        part(
          cone(0.1, 0.22, 5),
          '#f0609a',
          [Math.cos(a) * r, y + 0.03, Math.sin(a) * r],
          [Math.sin(a) * 0.75, 0, -Math.cos(a) * 0.75],
          [1, 1, 0.7],
        ),
        part(
          cone(0.05, 0.2, 4),
          '#7fd04a',
          [Math.cos(a) * (r + 0.1), y + 0.13, Math.sin(a) * (r + 0.1)],
          [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5],
        ),
      );
    }
    for (let i = 0; i < 7; i++)
      p.push(
        part(
          cone(0.055, 0.34, 5),
          i % 2 ? COL.g : '#7fd04a',
          [Math.cos(i * 0.9) * 0.09, 0.95, Math.sin(i * 0.9) * 0.09],
          [Math.sin(i * 0.9) * 0.55, 0, -Math.cos(i * 0.9) * 0.55],
        ),
      );
    return p;
  },
  w: () => {
    const T = [0.8, 0, 0],
      q = [T[0] + Math.PI / 2, 0, 0],
      p = [
        part(sph(0.34, 16, 12), '#6f4022', [-0.2, 0.42, -0.3]),
        part(new THREE.SphereGeometry(0.45, 20, 10, 0, TAU, Math.PI / 2, Math.PI / 2), '#6f4022', [0.03, 0.46, 0.1], T),
        part(tor(0.4, 0.06, 6, 24), '#7d4a28', [0.03, 0.46, 0.1], q),
        part(tor(0.31, 0.085, 8, 24), COL.w, [0.03, 0.465, 0.105], q),
        part(cyl(0.27, 0.27, 0.03, 20), '#e6d3b4', [0.03, 0.44, 0.08], T),
        part(sph(0.17, 12, 6), '#d6ecee', [0.03, 0.455, 0.095], T, [1, 0.12, 1]),
      ];
    for (const [x, y] of [
      [-0.25, 0.74],
      [-0.14, 0.76],
      [-0.2, 0.67],
    ])
      p.push(part(sph(0.035, 6, 5), '#3d2012', [x, y, -0.2 + (y - 0.67)]));
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4;
      p.push(
        part(
          cone(0.02, 0.18, 3),
          i % 2 ? '#9a6236' : '#54301a',
          [-0.2 + Math.cos(a) * 0.33, 0.3 + (i % 4) * 0.07, -0.3 + Math.sin(a) * 0.33],
          [0, i, 0],
        ),
      );
    }
    return p;
  },
  n: () => {
    const p = [part(sph(0.3, 18, 12), COL.n, [0, 0, 0], [0, 0, 0], [1, 1.5, 1])];
    for (let i = 0; i < 10; i++)
      p.push(
        part(
          tor(0.295, 0.035, 5, 14, Math.PI),
          i % 2 ? '#bd7a42' : '#a8642f',
          [0, 0, 0],
          [0, (i * Math.PI) / 5, (-Math.PI / 2) * 0],
          [1, 1.5, 1],
        ),
      );
    p.push(part(cone(0.09, 0.2, 7), '#bd7a42', [0, -0.5, 0], [Math.PI, 0, 0]), part(cyl(0.05, 0.035, 0.16, 6), '#4a2814', [0, 0.5, 0]));
    at(p, g => g.rotateZ(1.05).translate(0, 0.42, -0.1));
    for (let i = 0; i < 5; i++)
      p.push(
        part(sph(0.1, 9, 7), i % 2 ? '#fff1dc' : '#6b3b1d', [-0.28 + i * 0.15, 0.13 + (i % 2) * 0.07, 0.3], [0, 0, i], [0.8, 1.2, 0.8]),
      );
    p.push(...leafy(0.34, 0.75, -0.1, 1.2, [0, 0.4, 0.4]));
    return p;
  },
  j: () => {
    const p = [
      [-0.24, 0.22, 0.16],
      [0.24, 0.22, 0.16],
      [0, 0.22, -0.25],
      [-0.17, 0.55, -0.02],
      [0.2, 0.53, 0.02],
      [0.02, 0.3, 0.26],
    ].flatMap((q, i) => [
      part(sph(0.23, 14, 10), i % 2 ? COL.j : '#432e54', q),
      part(sph(0.05, 6, 5), '#a994c2', [q[0] - 0.08, q[1] + 0.15, q[2] + 0.12]),
      part(cyl(0.05, 0.035, 0.03, 6), '#6d5a3a', [q[0], q[1] + 0.225, q[2]]),
    ]);
    p.push(
      part(cyl(0.05, 0.06, 0.95, 7), '#7a5a3f', [0, 0.78, -0.12], [0, 0, 1.35]),
      ...leafy(0.42, 0.98, -0.1, 1.15, [0, 0.4, 0.5]),
      ...leafy(-0.4, 0.76, -0.05, 1, [0, 2.6, 0.4], '#6cc64a'),
    );
    return p;
  },
};
function boatGeo(c) {
  const sheer = x => Math.min(1.05, Math.abs(x)) ** 3 * 0.42,
    hull = new THREE.SphereGeometry(1, 34, 10, 0, TAU, Math.PI / 2, Math.PI / 2),
    p = hull.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setXYZ(i, x * 1.62, p.getY(i) * 0.62 + sheer(x), p.getZ(i) * 0.74);
  }
  hull.computeVertexNormals();
  const inn = hull.toNonIndexed(),
    a = inn.attributes.position;
  for (let i = 0; i < a.count; i += 3) {
    const x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i);
    a.setXYZ(i, a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1));
    a.setXYZ(i + 1, x, y, z);
  }
  inn.scale(0.93, 0.9, 0.9);
  inn.computeVertexNormals();
  const band = (t, y, k, w) => {
    const g = tor(1, t, 6, 40);
    g.rotateX(Math.PI / 2);
    const q = g.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const x = q.getX(i);
      q.setXYZ(i, x * 1.61 * k, q.getY(i) * w + y + sheer(x) * k, q.getZ(i) * 0.745 * k);
    }
    g.computeVertexNormals();
    return g;
  };
  const ps = [
    part(hull, COL[c]),
    part(inn, '#8a5129'),
    part(band(0.085, 0.02, 1, 1.2), COL[c]),
    part(band(0.035, -0.2, 0.955, 1), '#fff1cf'),
    part(band(0.03, -0.36, 0.83, 1), DARK[c]),
  ];
  for (const x of [-0.95, 0, 0.95])
    ps.push(part(rbox(0.36, 0.08, 1.2, 0.03, 2), '#c98a4e', [x, -0.18, 0]), part(rbox(0.05, 0.4, 0.9, 0.02, 1), '#6b3b1d', [x, -0.4, 0]));
  for (const s of [-1, 1]) ps.push(part(tor(0.11, 0.05, 6, 12, 4.4), COL[c], [s * 1.6, 0.54, 0], [0, s > 0 ? 0 : Math.PI, -0.9]));
  ps.push(
    part(cyl(0.035, 0.035, 2, 6), '#e0a868', [0.1, 0.1, 0.72], [0, 0, Math.PI / 2 - 0.06]),
    part(rbox(0.5, 0.05, 0.2, 0.02, 2), '#e0a868', [-1.05, 0.17, 0.72], [0, 0, -0.06]),
  );
  return merge(ps);
}
// Árvores: copa frondosa (inclui ipês floridos) e buriti
function treeGeo(cs, sd, petals) {
  const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
    ps = [part(cyl(0.13, 0.27, 1.3, 8), '#7a4726', [0, 0.65, 0], [0, 0, 0.04])];
  for (const [x, z, r] of [
    [-0.35, 0.1, 0.7],
    [0.38, 0.1, -0.7],
    [0.02, -0.3, 0.2],
  ])
    ps.push(part(cyl(0.06, 0.11, 0.9, 6), '#7a4726', [x, 1.45, z], [z, 0, r]));
  for (let i = 0; i < 4; i++)
    ps.push(
      part(
        cone(0.12, 0.5, 4),
        '#6b3b1d',
        [Math.cos(i * 1.57) * 0.22, 0.1, Math.sin(i * 1.57) * 0.22],
        [Math.sin(i * 1.57) * -0.8, 0, Math.cos(i * 1.57) * 0.8],
      ),
    );
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4,
      r = i ? 0.35 + R() * 0.5 : 0,
      y = 1.75 + (i % 4) * 0.28 + R() * 0.15;
    ps.push(
      part(ico(0.62 - i * 0.018 - (i % 4) * 0.05, 1), cs[i % cs.length], [Math.cos(a) * r, y, Math.sin(a) * r], [i, a, 0], [1, 0.86, 1]),
    );
  }
  if (petals)
    for (let i = 0; i < 16; i++)
      ps.push(
        part(
          sph(0.07, 5, 3),
          cs[i % cs.length],
          [Math.cos(i * 2.4) * (0.4 + R() * 0.9), 0.03, Math.sin(i * 2.4) * (0.4 + R() * 0.9)],
          [0, 0, 0],
          [1, 0.3, 0.7],
        ),
      );
  return merge(ps);
}
function palmGeo() {
  const ps = [];
  for (let i = 0; i < 9; i++)
    ps.push(part(cyl(0.13, 0.17, 0.32, 8), i % 2 ? '#8a6238' : '#a3764a', [Math.sin(i * 0.16) * 0.35, 0.16 + i * 0.29, 0], [0, 0, -0.06]));
  const x = 0.35,
    y = 2.75;
  for (let i = 0; i < 11; i++) {
    const a = (i * TAU) / 11,
      up = i % 2 ? 0.55 : 0.15;
    for (let k = 0; k < 5; k++) {
      const d = 0.16 + k * 0.27,
        h = y + Math.sin(up + 0.4) * d - d * d * 0.42;
      ps.push(
        part(
          cone(0.17 - k * 0.02, 0.42, 4),
          i % 2 ? '#5f9a35' : '#7ab544',
          [x + Math.cos(a) * d, h, Math.sin(a) * d],
          [0, -a, -Math.PI / 2 - (up - d * 0.85)],
          [0.35, 1, 1.5],
        ),
      );
    }
  }
  for (let i = 0; i < 6; i++)
    ps.push(part(sph(0.12, 7, 6), '#d9782c', [x + Math.cos(i) * 0.18, y - 0.18 - (i % 2) * 0.12, Math.sin(i) * 0.18]));
  return merge(ps);
}
const storkGeo = () =>
  merge([
    part(sph(0.42, 16, 12), '#fff8ea', [0, 1.35, 0], [0.25, 0, 0], [0.85, 0.85, 1.35]),
    part(cone(0.26, 0.6, 6), '#efe3cf', [0, 1.3, -0.62], [-1.75, 0, 0], [1, 1, 0.6]),
    ...[-1, 1].flatMap(s => [
      part(sph(0.33), '#efe3cf', [s * 0.3, 1.4, -0.12], [0.3, 0, 0], [0.35, 0.7, 1.35]),
      part(cyl(0.03, 0.03, 1, 5), '#2a2140', [s * 0.14, 0.5, 0]),
      part(sph(0.05, 6, 5), '#2a2140', [s * 0.14, 0.55, 0]),
      part(cone(0.09, 0.26, 4), '#2a2140', [s * 0.14, 0.03, 0.1], [Math.PI / 2, 0, 0], [1, 1, 0.3]),
    ]),
    part(cyl(0.1, 0.15, 0.3, 9), '#e8353f', [0, 1.72, 0.5], [0.5, 0, 0]),
    part(cyl(0.085, 0.1, 0.55, 9), '#2a2140', [0, 2.05, 0.62], [0.15, 0, 0]),
    part(sph(0.16), '#2a2140', [0, 2.36, 0.68]),
    part(cone(0.09, 0.85, 7), '#2a2140', [0, 2.3, 1.18], [1.72, 0, 0]),
    ...[-1, 1].map(s => part(sph(0.035, 6, 5), '#ffffff', [s * 0.13, 2.42, 0.76])),
  ]);
function gatorGeo() {
  const G = '#5f8a3a',
    ps = [
      part(rbox(0.72, 0.42, 1.5, 0.18), G, [0, 0, -0.2]),
      part(rbox(0.5, 0.3, 0.8, 0.13), G, [0, 0.02, 0.85]),
      part(rbox(0.52, 0.24, 0.6, 0.11), '#6f9c46', [0, 0, 1.4]),
      part(cone(0.3, 1.6, 6), G, [0, -0.02, -1.65], [-Math.PI / 2, 0, 0], [1, 1, 0.6]),
    ];
  for (const s of [-1, 1]) {
    ps.push(
      part(sph(0.13), G, [s * 0.19, 0.22, 0.72]),
      part(sph(0.085), '#ffe14d', [s * 0.21, 0.25, 0.79]),
      part(sph(0.045, 6, 5), INK, [s * 0.22, 0.26, 0.86], [0, 0, 0], [0.5, 1.3, 1]),
      part(sph(0.05, 6, 5), '#4a6d2c', [s * 0.1, 0.13, 1.62]),
    );
    for (let i = 0; i < 4; i++) ps.push(part(cone(0.035, 0.09, 4), '#ffffff', [s * 0.25, -0.05, 1.1 + i * 0.16], [Math.PI, 0, 0]));
    for (let i = 0; i < 8; i++) ps.push(part(cone(0.075, 0.17, 4), '#4a6d2c', [s * 0.15, 0.25 - i * 0.015, 0.3 - i * 0.22]));
  }
  return merge(ps);
}
const crateTex = {};
function crate(txt) {
  if (!crateTex[txt]) {
    const v = document.createElement('canvas');
    v.width = v.height = 128;
    const c = v.getContext('2d');
    c.fillStyle = txt === '?' ? '#c39a6e' : '#b8743c';
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = '#7f4a27';
    c.lineWidth = 12;
    c.strokeRect(6, 6, 116, 116);
    if (txt !== '?') {
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(8, 44);
      c.lineTo(120, 44);
      c.moveTo(8, 84);
      c.lineTo(120, 84);
      c.stroke();
    }
    c.font = '80px "Titan One",Nunito,sans-serif';
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.lineWidth = 16;
    c.strokeStyle = INK;
    c.strokeText(txt, 64, 93);
    c.fillStyle = txt === '?' ? '#fff8ea' : '#ffd23f';
    c.fillText(txt, 64, 93);
    const t = new THREE.CanvasTexture(v);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    crateTex[txt] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 });
  }
  const m = mesh(M3.box, crateTex[txt], true);
  m.position.y = 0.72;
  m.add(mesh(M3.crate));
  return m;
}
function buildModels() {
  M3.capy = [0, 1, 2, 3].map(l => {
    const m = capyGeo(0, false, l);
    return [m, capyGeo(1, false, l), m, capyGeo(-1, false, l)];
  });
  M3.zen = capyGeo(0, true, 2);
  M3.fruit = {};
  M3.kit = {};
  for (const k in FR) {
    M3.fruit[k] = merge(FR[k]());
    M3.kit[k] = kitGeo(k);
  }
  M3.boat = {};
  for (const k in COL) M3.boat[k] = boatGeo(k);
  M3.ghost = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.62, roughness: 0.9 });
  M3.pad = rbox(1.56, 0.22, 1.56, 0.1, 4);
  M3.padMat = {};
  for (const k in COL) M3.padMat[k] = std(COL[k]);
  M3.padMat.x = std('#a98055');
  M3.box = rbox(1.36, 1.36, 1.36, 0.1, 4);
  M3.cube = rbox(1, 1, 1, 0.14, 3);
  M3.cell = rbox(1, 1, 1, 0.17, 2);
  const w = [part(tor(0.02, 0.01, 3, 4), '#7f4a27')];
  for (const x of [-1, 1]) for (const z of [-1, 1]) w.push(part(rbox(0.16, 1.42, 0.16, 0.04, 1), '#7f4a27', [x * 0.63, 0, z * 0.63]));
  for (const y of [-1, 1])
    for (const q of [-1, 1])
      w.push(
        part(rbox(1.42, 0.16, 0.16, 0.04, 1), '#95592f', [0, y * 0.63, q * 0.63]),
        part(rbox(0.16, 0.16, 1.42, 0.04, 1), '#95592f', [q * 0.63, y * 0.63, 0]),
      );
  M3.crate = merge(w);
  // Corda de comprimento 1 no eixo x, com barriga e um laço no meio; e o cinto de quem está amarrado
  M3.rope = merge([
    ...[...Array(9)].map((_, i) => {
      const q = (i + 0.5) / 9;
      return part(
        cyl(0.055, 0.055, 0.125, 6),
        '#ffffff',
        [q - 0.5, -0.22 * (1 - (2 * q - 1) ** 2), 0],
        [0, 0, Math.PI / 2 + (2 * q - 1) * 0.9 * 0.5],
      );
    }),
    part(sph(0.12, 8, 6), '#ffffff', [0, -0.2, 0.02]),
    ...[-1, 1].map(s => part(tor(0.13, 0.04, 5, 12), '#ffffff', [s * 0.17, -0.16, 0.03], [0, 0, 0], [1.1, 0.8, 1])),
  ]);
  M3.belt = part(tor(0.62, 0.07, 6, 24), '#ffffff', [0, 0.92, 0.02], [0.12, 0, 0], [0.98, 0.86, 1]);
  M3.ropeMat = ROPE.map(c => std(c));
  // Cancela
  M3.post = merge([part(cyl(0.1, 0.13, 1.15, 8), '#7f4a27', [0, 0.55, 0]), part(sph(0.17), '#ffd23f', [0, 1.18, 0])]);
  M3.bar = merge(
    [0, 1, 2, 3, 4].map(k => part(cyl(0.1, 0.1, 0.33, 8), k % 2 ? '#ffffff' : '#e93d74', [0.16 + k * 0.33, 0, 0], [0, 0, Math.PI / 2])),
  );
  M3.plank = [std('#b9763f'), std('#c98a4e'), std('#7f4a27')];
  M3.tree = [
    treeGeo(['#6f9a35', '#86b244', '#5f8a30'], 5),
    treeGeo(['#548238', '#6b9a44', '#47722f'], 9),
    treeGeo(['#ffc42e', '#ffd95a', '#f5ad1c'], 13, 1),
    treeGeo(['#f27bb0', '#ff9cc8', '#dd5f98'], 21, 1),
    palmGeo(),
  ];
  M3.rock = merge(
    [
      [0, 0.2, 0, 0.55, '#a08a78'],
      [0.55, 0.12, 0.2, 0.32, '#b39d8a'],
      [-0.45, 0.1, 0.25, 0.26, '#8c7767'],
      [0.1, 0.5, -0.1, 0.25, '#b39d8a'],
    ]
      .map(([x, y, z, r, c], i) => part(ico(r, 0), c, [x, y, z], [i, i * 2, 0], [1.2, 0.75, 1]))
      .concat([part(sph(0.3, 8, 5), '#7d9c3f', [-0.1, 0.52, 0.1], [0, 0, 0], [1.3, 0.3, 1])]),
  );
  M3.reed = merge(
    [-0.3, -0.12, 0.05, 0.2, 0.34].flatMap((x, i) => [
      part(cyl(0.022, 0.035, 1 + (i % 3) * 0.25, 5), '#5f8636', [x, 0.5, (i % 2) * 0.2 - 0.1], [0, 0, -x * 0.4]),
      i % 2
        ? part(cone(0.05, 1, 4), '#7ba33f', [x + 0.06, 0.45, 0.1], [0.2, 0, -x], [1, 1, 0.4])
        : part(cyl(0.075, 0.075, 0.34, 8), '#7a4726', [x * 1.25, 1.05 + (i % 3) * 0.13, -0.1], [0, 0, -x * 0.4]),
    ]),
  );
  M3.lily = merge([
    part(new THREE.CylinderGeometry(0.6, 0.55, 0.07, 26, 1, false, 0.3, 5.7), '#5aa845', [0, 0.03, 0]),
    part(tor(0.58, 0.035, 5, 26, 5.7), '#7cc45a', [0, 0.07, 0], [Math.PI / 2, 0, -0.3 + 1.57 + 5.7 * 0]),
    ...[...Array(7)].map((_, i) =>
      part(
        rbox(0.5, 0.02, 0.025, 0.008, 1),
        '#478a37',
        [Math.cos(i * 0.85 + 0.5) * 0.27, 0.075, -Math.sin(i * 0.85 + 0.5) * 0.27],
        [0, i * 0.85 + 0.5, 0],
      ),
    ),
    ...[...Array(14)].map((_, i) => {
      const a = (i * TAU) / 7,
        t = i > 6;
      return part(
        sph(0.14, 8, 6),
        t ? '#ffb3d5' : '#ff8fc0',
        [-0.12 + Math.cos(a + (t ? 0.4 : 0)) * (t ? 0.1 : 0.18), t ? 0.24 : 0.15, Math.sin(a + (t ? 0.4 : 0)) * (t ? 0.1 : 0.18)],
        [0, -a - (t ? 0.4 : 0), t ? 1 : 0.5],
        [1.4, 0.4, 0.7],
      );
    }),
    part(sph(0.08, 8, 6), '#ffd23f', [-0.12, 0.27, 0]),
  ]);
  M3.beret = merge([
    part(sph(0.42, 18, 12), '#e93d74', [0, 0.02, 0], [0, 0, -0.14], [1.15, 0.36, 1.05]),
    part(tor(0.32, 0.05, 5, 18), '#b02257', [0, -0.06, 0], [Math.PI / 2, 0, 0]),
    part(cyl(0.03, 0.03, 0.16, 5), '#b02257', [0, 0.19, 0]),
  ]);
  M3.stork = storkGeo();
  M3.gator = gatorGeo();
  M3.wing = merge([
    part(sph(0.2, 10, 6), '#ff8b1f', [0.17, 0, -0.07], [0, 0.5, 0], [1.1, 0.12, 0.8]),
    part(sph(0.14, 8, 6), '#ffc02e', [0.13, 0, 0.13], [0, -0.5, 0], [1.1, 0.12, 0.8]),
    part(sph(0.05, 6, 4), '#fff8ea', [0.24, 0.025, -0.1], [0, 0, 0], [1, 0.3, 1]),
  ]);
  M3.bug = merge([part(sph(0.05, 7, 5), INK, [0, 0, 0], [0, 0, 0], [0.8, 0.8, 3.4])]);
  M3.brush = merge([
    part(cyl(0.1, 0.17, 2.1, 12), '#e93d74', [0, 1.95, 0]),
    part(sph(0.12, 10, 8), '#e93d74', [0, 3, 0]),
    part(cyl(0.2, 0.22, 0.42, 14), '#d5dae2', [0, 0.72, 0]),
    part(tor(0.215, 0.03, 5, 16), '#a9b1bf', [0, 0.62, 0], [Math.PI / 2, 0, 0]),
    part(tor(0.205, 0.03, 5, 16), '#a9b1bf', [0, 0.82, 0], [Math.PI / 2, 0, 0]),
  ]);
  M3.tip = merge([
    part(
      new THREE.LatheGeometry(
        [
          [0, 0],
          [0.07, 0.06],
          [0.2, 0.26],
          [0.24, 0.42],
          [0.2, 0.56],
        ].map(q => new THREE.Vector2(...q)),
        14,
      ),
      '#ffffff',
    ),
  ]);
  M3.tuft = merge([
    ...[-0.12, 0, 0.12].map((x, i) =>
      part(cone(0.05, 0.36, 4), i % 2 ? '#c9a93a' : '#a8a83c', [x, 0.16, (i % 2) * 0.08], [0, 0, -x * 2.2]),
    ),
  ]);
  M3.bloom = c =>
    merge([
      part(cyl(0.02, 0.02, 0.26, 4), '#5f8636', [0, 0.13, 0]),
      ...[0, 1, 2, 3, 4].map(i =>
        part(sph(0.07, 6, 4), c, [Math.cos(i * 1.257) * 0.08, 0.27, Math.sin(i * 1.257) * 0.08], [0, 0, 0], [1, 0.5, 1]),
      ),
      part(sph(0.05, 6, 4), '#ffd23f', [0, 0.3, 0]),
    ]);
}
