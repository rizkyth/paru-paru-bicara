// Karakter "Paru-Paru" untuk poster AR Paru-Paru Bicara.
// Seluruh bentuk dibuat dengan kode, tanpa file model.
//
//   const paru = buatKarakter();
//   scene.add(paru.objek);
//   paru.gerakan('sapa');        // diam | sapa | tunjukKanan | tunjukKiri
//   paru.ekspresi('senang');     // netral | senang | prihatin
//   paru.bicara(true);           // true | false | angka 0..1 (keras suara)
//   paru.muncul();               // animasi muncul
//   paru.perbarui(delta);        // panggil setiap frame, delta dalam detik
import * as THREE from 'three';

const WARNA = {
  paru: new THREE.Color('#f0828a'),
  paruGelap: new THREE.Color('#cf5a69'),
  pipi: new THREE.Color('#f8385c'),
  tenggorok: new THREE.Color('#f6a9a6'),
  rongga: new THREE.Color('#a83e50'),
  lengan: '#e06f7b',
  sarung: '#ffffff',
  sepatu: '#12908e',
};

// ---------- Bentuk tubuh (signed distance field) ----------
const jepit = (v, a, b) => Math.min(b, Math.max(a, v));
const halus = (a, b, v) => { const t = jepit((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const gabung = (a, b, k) => { const h = jepit(0.5 + (0.5 * (b - a)) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); };
function elips(x, y, z, a, b, c) {
  const k0 = Math.hypot(x / a, y / b, z / c);
  const k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c));
  return k1 < 1e-6 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1;
}
function kapsul(x, y, z, ax, ay, bx, by, r) {
  const dx = bx - ax, dy = by - ay;
  const t = jepit(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(x - ax - dx * t, y - ay - dy * t, z) - r;
}
function jarak(x, y, z) {
  const s = Math.abs(x);
  let d = gabung(elips(s - 0.47, y - 0.42, z, 0.36, 0.52, 0.38), elips(s - 0.57, y + 0.2, z - 0.02, 0.5, 0.62, 0.46), 0.24);
  d = gabung(d, elips(s - 0.7, y + 0.56, z, 0.36, 0.34, 0.35), 0.2);
  d = gabung(d, elips(x, y + 0.07, z - 0.07, 0.46, 0.46, 0.38), 0.16);
  // lekuk tengah di luar area wajah, dan garis lobus di tiap paru
  d += 0.05 * Math.exp(-((x / 0.05) ** 2)) * (halus(0.3, 0.42, y) + halus(-0.36, -0.48, y));
  const garis = y + 0.4 - 0.5 * (s - 0.6);
  d += 0.024 * Math.exp(-((garis / 0.055) ** 2)) * halus(0.5, 0.85, s);
  // tenggorok beruas dan dua cabangnya
  let t = kapsul(x, y, z, 0, 0.5, 0, 1.22, 0.135 + 0.016 * Math.cos(y * 48));
  t = gabung(t, kapsul(s, y, z, 0, 0.8, 0.36, 0.6, 0.085), 0.08);
  t = -gabung(-t, 1.27 - y, 0.09);
  t = -gabung(-t, elips(x, y - 1.31, z, 0.09, 0.13, 0.09), 0.06);
  return gabung(d, t, 0.05);
}

function warnaTubuh(x, y, z, c) {
  const s = Math.abs(x);
  const leher = halus(0.24, 0.16, s) * halus(0.72, 0.84, y);
  c.copy(WARNA.paru).lerp(WARNA.paruGelap, 0.55 * halus(-0.25, -0.95, y) + 0.3 * halus(0, -0.4, z));
  c.lerp(WARNA.tenggorok, leher);
  const garis = y + 0.4 - 0.5 * (s - 0.6);
  c.lerp(WARNA.paruGelap, 0.6 * Math.exp(-((garis / 0.045) ** 2)) * halus(0.5, 0.85, s));
  if (z > 0) c.lerp(WARNA.pipi, 0.95 * Math.exp(-(((s - 0.52) / 0.12) ** 2) - ((y + 0.03) / 0.08) ** 2));
  if (y > 1.1) c.lerp(WARNA.rongga, halus(0.1, 0.06, Math.hypot(x, z)));
  return c;
}

// Mengubah fungsi jarak menjadi mesh (metode naive surface nets).
function buatTubuh(sel = 0.036) {
  const x0 = -1.32, y0 = -1.08, z0 = -0.64;
  const nx = Math.ceil(2.64 / sel) + 1, ny = Math.ceil(2.52 / sel) + 1, nz = Math.ceil(1.28 / sel) + 1;
  const nilai = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++)
    nilai[id(i, j, k)] = jarak(x0 + i * sel, y0 + j * sel, z0 + k * sel);

  const titik = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], col = [], idx = [], c = new THREE.Color();
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let n = 0, sx = 0, sy = 0, sz = 0;
    for (let e = 0; e < 12; e++) {
      const sumbu = e >> 2, p = e & 1, q = (e >> 1) & 1;
      const a = sumbu === 0 ? [0, p, q] : sumbu === 1 ? [p, 0, q] : [p, q, 0];
      const b = a.slice(); b[sumbu] = 1;
      const va = nilai[id(i + a[0], j + a[1], k + a[2])], vb = nilai[id(i + b[0], j + b[1], k + b[2])];
      if (va < 0 === vb < 0) continue;
      const t = va / (va - vb);
      sx += a[0] + (b[0] - a[0]) * t; sy += a[1] + (b[1] - a[1]) * t; sz += a[2] + (b[2] - a[2]) * t; n++;
    }
    if (!n) continue;
    const x = x0 + (i + sx / n) * sel, y = y0 + (j + sy / n) * sel, z = z0 + (k + sz / n) * sel, h = 0.004;
    const g = new THREE.Vector3(jarak(x + h, y, z) - jarak(x - h, y, z), jarak(x, y + h, z) - jarak(x, y - h, z), jarak(x, y, z + h) - jarak(x, y, z - h)).normalize();
    titik[id(i, j, k)] = pos.length / 3;
    pos.push(x, y, z); nor.push(g.x, g.y, g.z); warnaTubuh(x, y, z, c); col.push(c.r, c.g, c.b);
  }
  const sisi = (a, b, d, e, balik) => { if (Math.min(a, b, d, e) < 0) return; balik ? idx.push(a, d, b, a, e, d) : idx.push(a, b, d, a, d, e); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v = nilai[id(i, j, k)] < 0, T = (a, b, d) => titik[id(i - a, j - b, k - d)];
    if (v !== nilai[id(i + 1, j, k)] < 0) sisi(T(0, 0, 0), T(0, 1, 0), T(0, 1, 1), T(0, 0, 1), v ? false : true);
    if (v !== nilai[id(i, j + 1, k)] < 0) sisi(T(0, 0, 0), T(0, 0, 1), T(1, 0, 1), T(1, 0, 0), v ? false : true);
    if (v !== nilai[id(i, j, k + 1)] < 0) sisi(T(0, 0, 0), T(1, 0, 0), T(1, 1, 0), T(0, 1, 0), v ? false : true);
  }
  // samakan arah segitiga dengan arah normal
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, d] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3];
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const wx = pos[d] - pos[a], wy = pos[d + 1] - pos[a + 1], wz = pos[d + 2] - pos[a + 2];
    if ((uy * wz - uz * wy) * nor[a] + (uz * wx - ux * wz) * nor[a + 1] + (ux * wy - uy * wx) * nor[a + 2] < 0) [idx[t + 1], idx[t + 2]] = [idx[t + 2], idx[t + 1]];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

// Kedalaman permukaan depan tubuh di titik (x, y), agar wajah menempel pas.
function depan(x, y) {
  let z = 0.75;
  for (let i = 0; i < 40; i++) { const d = jarak(x, y, z); if (d < 0.0008) break; z -= d * 0.8; if (z < -0.2) break; }
  return z;
}

// ---------- Wajah ----------
const matHitam = new THREE.MeshStandardMaterial({ color: '#2a1418', roughness: 0.25 });

function buatMata(sisi) {
  const g = new THREE.Group(), x = 0.27 * sisi, y = 0.2, h = 0.02;
  g.scale.setScalar(1.18);
  g.position.set(x, y, depan(x, y) - 0.02);
  g.rotation.y = Math.atan2(depan(x - h, y) - depan(x + h, y), 2 * h) * 0.5;
  g.rotation.x = -Math.atan2(depan(x, y - h) - depan(x, y + h), 2 * h) * 0.5;
  const bola = new THREE.SphereGeometry(1, 24, 16), buka = new THREE.Group();
  const bagian = (mat, px, py, pz, a, b, c) => { const m = new THREE.Mesh(bola, mat); m.position.set(px, py, pz); m.scale.set(a, b, c); buka.add(m); };
  const putih = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25 });
  const kilau = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  bagian(putih, 0, 0, 0, 0.128, 0.165, 0.06);
  bagian(new THREE.MeshStandardMaterial({ color: '#5a2a26', roughness: 0.2 }), -0.012 * sisi, -0.012, 0.028, 0.094, 0.124, 0.045);
  bagian(matHitam, -0.012 * sisi, -0.008, 0.044, 0.066, 0.092, 0.036);
  bagian(kilau, 0.022, 0.045, 0.074, 0.028, 0.034, 0.012);
  bagian(kilau, -0.034, -0.05, 0.07, 0.014, 0.017, 0.008);
  const lengkung = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.11, -0.045, 0.045), new THREE.Vector3(0, 0.15, 0.075), new THREE.Vector3(0.11, -0.045, 0.045)), 16, 0.02, 8), matHitam);
  g.add(buka, lengkung);
  return { g, buka, lengkung };
}

function buatAlis(sisi) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.021, 0.12, 4, 10), new THREE.MeshStandardMaterial({ color: '#7c2f3c', roughness: 0.6 }));
  m.userData.sisi = sisi;
  return m;
}

function buatMulut() {
  const NU = 28, NV = 8, g = new THREE.BufferGeometry(), idx = [];
  const pos = new Float32Array((NU + 1) * (NV + 1) * 3), col = new Float32Array(pos.length);
  for (let u = 0; u < NU; u++) for (let v = 0; v < NV; v++) { const a = u * (NV + 1) + v, b = a + NV + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  // peta kedalaman kecil supaya mulut mengikuti lengkung tubuh tanpa hitungan berat tiap frame
  const PX = 25, PY = 25, peta = [];
  for (let j = 0; j < PY; j++) for (let i = 0; i < PX; i++) peta.push(depan(-0.26 + (0.52 * i) / (PX - 1), -0.38 + (0.42 * j) / (PY - 1)));
  const ambil = (x, y) => {
    const fx = jepit(((x + 0.26) / 0.52) * (PX - 1), 0, PX - 1.001), fy = jepit(((y + 0.38) / 0.42) * (PY - 1), 0, PY - 1.001);
    const i = fx | 0, j = fy | 0, a = fx - i, b = fy - j, q = j * PX + i;
    return (peta[q] * (1 - a) + peta[q + 1] * a) * (1 - b) + (peta[q + PX] * (1 - a) + peta[q + PX + 1] * a) * b;
  };
  const gelap = new THREE.Color('#6e1626'), lidah = new THREE.Color('#ff7d8c'), garis = new THREE.Color('#5a1822'), c = new THREE.Color();
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.frustumCulled = false;
  const atur = (lebar, senyum, buka) => {
    for (let u = 0, n = 0; u <= NU; u++) {
      const s = (u / NU) * 2 - 1, isi = Math.sqrt(Math.max(0, 1 - s * s)), x = s * lebar, y = -0.13 + senyum * (s * s - 0.5);
      const atas = y + 0.012 * isi + buka * 0.25 * isi, bawah = y - 0.012 * isi - buka * isi;
      for (let v = 0; v <= NV; v++, n += 3) {
        const t = v / NV, py = atas + (bawah - atas) * t;
        pos[n] = x; pos[n + 1] = py; pos[n + 2] = ambil(x, py) + 0.012;
        c.copy(garis).lerp(gelap, halus(0.02, 0.06, buka)).lerp(lidah, halus(0.05, 0.1, buka) * halus(0.55, 0.72, t) * halus(0.95, 0.6, Math.abs(s)));
        col[n] = c.r; col[n + 1] = c.g; col[n + 2] = c.b;
      }
    }
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
  };
  return { mesh, atur };
}

// ---------- Tangan dan kaki ----------
class Lengan {
  constructor(mat) {
    this.N = 12; this.R = 10;
    const g = new THREE.BufferGeometry(), idx = [], n = (this.N + 1) * this.R;
    for (let i = 0; i < this.N; i++) for (let r = 0; r < this.R; r++) {
      const a = i * this.R + r, b = i * this.R + ((r + 1) % this.R); idx.push(a, b, a + this.R, b, b + this.R, a + this.R);
    }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false;
    this.p = new THREE.Vector3(); this.t = new THREE.Vector3(); this.u = new THREE.Vector3(); this.w = new THREE.Vector3(); this.z = new THREE.Vector3(0, 0, 1);
  }
  atur(a, siku, b) {
    const { position: P, normal: Q } = this.mesh.geometry.attributes;
    for (let i = 0, n = 0; i <= this.N; i++) {
      const t = i / this.N, m = 1 - t;
      this.p.set(0, 0, 0).addScaledVector(a, m * m).addScaledVector(siku, 2 * m * t).addScaledVector(b, t * t);
      this.t.set(0, 0, 0).addScaledVector(a, -m).addScaledVector(siku, m - t).addScaledVector(b, t).normalize();
      this.u.crossVectors(this.t, this.z).normalize(); this.w.crossVectors(this.u, this.t);
      for (let r = 0; r < this.R; r++, n++) {
        const s = (r / this.R) * Math.PI * 2, x = Math.cos(s), y = Math.sin(s), j = 0.056 - 0.01 * t;
        const nx = this.u.x * x + this.w.x * y, ny = this.u.y * x + this.w.y * y, nz = this.u.z * x + this.w.z * y;
        P.setXYZ(n, this.p.x + nx * j, this.p.y + ny * j, this.p.z + nz * j); Q.setXYZ(n, nx, ny, nz);
      }
    }
    P.needsUpdate = Q.needsUpdate = true;
  }
}

// Sumbu +y tangan adalah arah jari. Jari pertama (telunjuk) dekat jempol.
function buatTangan(mat, sisi) {
  const g = new THREE.Group(), jari = [];
  const telapak = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mat);
  telapak.scale.set(0.125, 0.13, 0.075); telapak.position.y = 0.09;
  const manset = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.028, 10, 20), mat);
  manset.rotation.x = Math.PI / 2;
  g.add(telapak, manset);
  [-0.078, 0, 0.078].forEach((x, i) => {
    const pangkal = new THREE.Group(); pangkal.position.set(x, 0.165, 0); pangkal.rotation.z = -x * 2.6;
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.041, 0.1, 6, 12), mat); m.position.y = 0.055;
    pangkal.add(m); g.add(pangkal); jari.push(pangkal);
  });
  const jempol = new THREE.Mesh(new THREE.CapsuleGeometry(0.039, 0.075, 6, 12), mat);
  jempol.position.set(-0.13, 0.11, 0.015); jempol.rotation.z = 0.95; g.add(jempol);
  g.scale.set(sisi, 1, 1);
  return { g, jari };
}

function buatKaki(sisi, matKulit) {
  const g = new THREE.Group(); g.position.set(0.42 * sisi, -0.82, 0.02);
  const betis = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.3, 4, 12), matKulit); betis.position.y = -0.14;
  const sepatu = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: WARNA.sepatu, roughness: 0.45 }));
  sepatu.scale.set(0.135, 0.15, 0.2); sepatu.position.set(0.02 * sisi, -0.38, 0.06);
  const sol = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 28), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }));
  sol.scale.set(0.142, 0.045, 0.207); sol.position.set(0.02 * sisi, -0.4, 0.06);
  g.add(betis, sepatu, sol); g.rotation.y = 0.22 * sisi;
  return g;
}

// ---------- Gerakan dan ekspresi ----------
const EKSPRESI = {
  netral:   { lebar: 0.15, senyum: 0.075, buka: 0,     alis: 0.05,  alisY: 0,     mata: 1,    busur: 0 },
  senang:   { lebar: 0.18, senyum: 0.105, buka: 0.095, alis: 0.12,  alisY: 0.035, mata: 0,    busur: 1 },
  prihatin: { lebar: 0.11, senyum: -0.05, buka: 0,     alis: 0.5,   alisY: 0.02,  mata: 0.93, busur: 0 },
};
// Posisi tangan sisi kanan layar; sisi kiri dicerminkan. lipat = tekukan [telunjuk, tengah, kelingking]
const POSE = {
  santai: { x: 1.28, y: -0.5, z: 0.2, putar: -2.75, lipat: [0.5, 0.6, 0.7] },
  lambai: { x: 1.5, y: 0.42, z: 0.26, putar: -0.12, lipat: [0, 0, 0] },
  tunjuk: { x: 1.62, y: 0.1, z: 0.3, putar: -1.45, lipat: [0, 2.3, 2.3] },
};
const GERAKAN = {
  diam:        ['santai', 'santai'],
  sapa:        ['santai', 'lambai'],
  tunjukKanan: ['santai', 'tunjuk'],
  tunjukKiri:  ['tunjuk', 'santai'],
};

export function buatKarakter() {
  const objek = new THREE.Group(), badan = new THREE.Group();
  objek.name = 'Paru-Paru'; objek.add(badan);

  const tubuh = new THREE.Mesh(buatTubuh(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 }));
  const mata = [buatMata(-1), buatMata(1)], alis = [buatAlis(-1), buatAlis(1)], mulut = buatMulut();
  badan.add(tubuh, mulut.mesh, ...mata.map((m) => m.g), ...alis);

  const matKulit = new THREE.MeshStandardMaterial({ color: WARNA.lengan, roughness: 0.5 });
  const matSarung = new THREE.MeshStandardMaterial({ color: WARNA.sarung, roughness: 0.5 });
  objek.add(buatKaki(-1, matKulit), buatKaki(1, matKulit));
  const tangan = [-1, 1].map((sisi) => {
    const t = { sisi, lengan: new Lengan(matKulit), ...buatTangan(matSarung, sisi), kini: structuredClone(POSE.santai), bahu: new THREE.Vector3(), siku: new THREE.Vector3() };
    objek.add(t.lengan.mesh, t.g);
    return t;
  });

  let waktu = 0, aksi = 'diam', wajah = 'netral', suara = 0, buka = 0, kedip = 2.5, skala = 1, naik = 0;
  const kini = { ...EKSPRESI.netral };
  const dekati = (a, b, laju, dt) => a + (b - a) * (1 - Math.exp(-laju * dt));

  function perbarui(dt) {
    dt = Math.min(dt, 0.05); waktu += dt;
    // muncul dengan sedikit pantulan
    if (skala < 1 || naik) { naik = Math.min(1, naik + dt / 0.7); const p = naik - 1; skala = 1 + 2.7 * p * p * p + 1.7 * p * p; if (naik >= 1) { skala = 1; naik = 0; } }
    objek.children.forEach((o) => { o.visible = skala > 0.01; });
    akar.scale.setScalar(Math.max(skala, 0.001));

    // bernapas
    const napas = Math.sin(waktu * 1.9);
    badan.scale.set(1 + 0.022 * napas, 1 + 0.012 * napas, 1 + 0.035 * napas);
    badan.rotation.z = 0.02 * Math.sin(waktu * 0.95) + (aksi === 'sapa' ? -0.05 : 0);
    badan.position.y = 0.012 * napas;

    // ekspresi, kedip, dan mulut
    const e = EKSPRESI[wajah];
    for (const k in kini) kini[k] = dekati(kini[k], e[k], 9, dt);
    kedip -= dt; if (kedip < -0.16) kedip = 2 + Math.random() * 3;
    const tutup = kedip < 0 ? Math.sin((-kedip / 0.16) * Math.PI) : 0;
    let level = 0;
    if (suara === true) level = Math.max(0, 0.55 * Math.sin(waktu * 13) + 0.45 * Math.sin(waktu * 21.7 + 1)) * (0.65 + 0.35 * Math.sin(waktu * 3.1));
    else if (suara) level = jepit(Number(suara), 0, 1);
    buka = dekati(buka, level, 24, dt);
    const bukaMulut = suara ? 0.02 + 0.105 * buka : kini.buka;
    mulut.atur(kini.lebar * (1 - 0.18 * buka), kini.senyum, bukaMulut);
    mata.forEach((m) => {
      const b = kini.busur > 0.5;
      m.lengkung.visible = b; m.buka.visible = !b;
      m.buka.scale.y = Math.max(0.06, (0.35 + 0.65 * jepit(kini.mata + (b ? 0 : kini.busur), 0, 1)) * (1 - tutup));
    });
    alis.forEach((a) => {
      const s = a.userData.sisi, x = 0.275 * s, y = 0.46 + kini.alisY;
      a.position.set(x, y, depan(x, y) + 0.004); a.rotation.set(-0.25, 0, Math.PI / 2 - s * kini.alis);
    });

    // tangan
    tangan.forEach((t, i) => {
      const p = POSE[GERAKAN[aksi][i]], k = t.kini;
      const ayun = GERAKAN[aksi][i] === 'lambai' ? Math.sin(waktu * 8.5) : 0, dorong = GERAKAN[aksi][i] === 'tunjuk' ? 0.035 * Math.sin(waktu * 4) : 0;
      k.x = dekati(k.x, p.x + 0.07 * ayun + dorong, 10, dt); k.y = dekati(k.y, p.y + 0.012 * napas, 10, dt); k.z = dekati(k.z, p.z, 10, dt);
      k.putar = dekati(k.putar, p.putar - 0.42 * ayun, 12, dt);
      k.lipat.forEach((v, j) => { k.lipat[j] = dekati(v, p.lipat[j], 12, dt); t.jari[j].rotation.x = k.lipat[j]; });
      t.g.position.set(k.x * t.sisi, k.y, k.z); t.g.rotation.z = k.putar * t.sisi;
      t.bahu.set(0.95 * t.sisi, -0.12, 0.06); t.siku.set((1.28 + 0.1 * (k.y + 0.5)) * t.sisi, -0.22 + 0.1 * k.y, 0.1);
      t.lengan.atur(t.bahu, t.siku, t.g.position);
    });
  }

  const akar = new THREE.Group(); akar.add(objek);
  const periksa = (daftar, nama) => { if (!(nama in daftar)) throw new Error(`Tidak dikenal: ${nama}. Pilihan: ${Object.keys(daftar).join(', ')}`); return nama; };
  perbarui(0);
  return {
    objek: akar,
    gerakan: (n) => { aksi = periksa(GERAKAN, n); },
    ekspresi: (n) => { wajah = periksa(EKSPRESI, n); },
    bicara: (v) => { suara = v; },
    muncul: () => { skala = 0; naik = 0.0001; },
    perbarui,
  };
}

// Cahaya bawaan supaya karakter tampak sama di pratinjau dan di AR.
export function buatCahaya() {
  const g = new THREE.Group();
  g.add(new THREE.HemisphereLight('#ffffff', '#e8b9b4', 2.1));
  const utama = new THREE.DirectionalLight('#fff6ec', 2.2); utama.position.set(-2, 3, 4);
  const tepi = new THREE.DirectionalLight('#bfeeff', 1.3); tepi.position.set(3, 1.5, -3);
  g.add(utama, tepi);
  return g;
}
