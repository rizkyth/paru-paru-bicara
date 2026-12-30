// Alur AR: izin kamera -> cari poster -> perkenalan -> menu -> materi -> penutup.
import * as THREE from 'three';
import { MindARThree } from '../vendor/mindar/mindar-image-three.prod.js';
import { buatKarakter, buatCahaya } from './karakter.js';
import { IKON } from './ikon.js';
import { siapkanSuara, lamaSuara, waktuBaris, putarSuara, hentikanSuara, jedaSuara, posisiSuara, adaSuara, kerasSuara } from './suara.js';
import { PEMBUKA, MATERI, PENUTUP } from './materi.js';

const el = (id) => document.getElementById(id);
const awal = el('awal'), tombol = el('mulai'), info = el('info'), bingkai = el('bingkai'), petunjuk = el('petunjuk');
const kartu = el('kartu'), panel = el('panel'), takarir = el('takarir'), menu = el('menu'), navigasi = el('navigasi');

const PESAN_KAMERA = {
  NotAllowedError: 'Aktifkan izin kamera untuk menggunakan AR. Buka pengaturan situs di browser, izinkan kamera, lalu coba lagi.',
  NotFoundError: 'Kamera tidak ditemukan di perangkat ini.',
  NotReadableError: 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu, lalu coba lagi.',
};

// ---------- Adegan 3D ----------
// Lebar poster di dunia AR = 1, dengan titik (0,0,0) di tengah poster dan sumbu z ke arah penonton.
const mindar = new MindARThree({
  container: el('ar'), imageTargetSrc: './target/poster.mind',
  uiLoading: 'no', uiScanning: 'no', uiError: 'no',
  filterMinCF: 0.0005, filterBeta: 0.005, warmupTolerance: 4, missTolerance: 8,
});
const { renderer, scene, camera } = mindar;
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

const paru = buatKarakter();
const dudukan = new THREE.Group();
dudukan.add(paru.objek);

// Ruangan di poster tanpa karakternya, menutup gambar cetak supaya karakter 3D tampak keluar dari poster.
// Ukuran dan letak mengikuti poster-final (lebar poster = 1). Buat ulang jika desain poster berganti.
const gambarLatar = new THREE.TextureLoader().load('./gambar/latar.webp');
gambarLatar.colorSpace = THREE.SRGBColorSpace;
const latar = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5476), new THREE.MeshBasicMaterial({ map: gambarLatar, transparent: true, depthWrite: false }));
latar.position.set(0, 0.2582, 0);

// Ilustrasi yang melayang di samping karakter.
const pemuat = new THREE.TextureLoader(), tekstur = {};
for (const nama in IKON) { tekstur[nama] = pemuat.load(IKON[nama]); tekstur[nama].colorSpace = THREE.SRGBColorSpace; }
const ilustrasi = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: tekstur.paru, transparent: true }));
ilustrasi.visible = false;

const TATA = { tengah: { x: 0.03, y: 0.25, s: 0.22 }, samping: { x: -0.2, y: -0.07, s: 0.235 } };
let tata = TATA.tengah, sorotan = null, besar = 0, waktu = 0;
dudukan.position.set(tata.x, tata.y, 0.18); dudukan.scale.setScalar(tata.s);

const jangkar = mindar.addAnchor(0);
jangkar.group.add(latar, dudukan, ilustrasi);
scene.add(buatCahaya());

function gerakkan(dt) {
  dt = Math.min(dt, 0.1); waktu += dt;
  const a = 1 - Math.exp(-7 * dt);
  dudukan.position.x += (tata.x - dudukan.position.x) * a;
  dudukan.position.y += (tata.y - dudukan.position.y) * a;
  dudukan.scale.setScalar(dudukan.scale.x + (tata.s - dudukan.scale.x) * a);
  // ilustrasi mengecil dulu, berganti gambar, lalu membesar lagi
  const cocok = sorotan && ilustrasi.material.map === tekstur[sorotan];
  besar += ((cocok ? 1 : 0) - besar) * (1 - Math.exp(-14 * dt));
  if (!cocok && besar < 0.08 && sorotan) ilustrasi.material.map = tekstur[sorotan];
  ilustrasi.visible = besar > 0.02;
  ilustrasi.scale.setScalar(Math.max(besar, 0.001));
  ilustrasi.position.set(0.29, 0.18 + 0.012 * Math.sin(waktu * 2.2), 0.2);
}

// ---------- Pemutar takarir ----------
// Lama tiap baris sebanding dengan panjang teksnya, kecuali rekamannya punya catatan waktu.
// Jika ada rekaman, waktunya mengikuti suara. Berhenti sementara saat poster tidak terlihat.
const pemutar = { naskah: null, detik: 0, baris: -1, usai: null, macet: 0 };

function putar(naskah, usai) {
  const lama = lamaSuara(naskah.suara), durasi = lama ?? naskah.durasi;
  const total = naskah.baris.reduce((n, b) => n + b.teks.length, 0);
  let t = 0;
  const awalBaris = naskah.baris.map((b, i) => { const a = t; t += (b.teks.length / total) * durasi; return waktuBaris(naskah.suara, i) ?? a; });
  const jadwal = naskah.baris.map((b, i) => ({ ...b, mulai: awalBaris[i], akhir: awalBaris[i + 1] ?? durasi }));
  Object.assign(pemutar, { naskah: jadwal, detik: 0, baris: -1, usai, macet: 0 });
  putarSuara(naskah.suara);
  maju(0);
}

function maju(dt) {
  const p = pemutar;
  if (!p.naskah) return;
  const posisi = posisiSuara();
  if (posisi !== null) { p.detik = posisi; p.macet = 0; }
  else if (adaSuara()) {
    // Suara tertahan (misalnya ada telepon masuk): setelah 1,5 detik lanjut dengan takarir saja.
    if ((p.macet += dt) > 1.5) hentikanSuara();
  } else p.detik += dt;
  const i = p.naskah.findIndex((b) => p.detik < b.akhir);
  if (i < 0) {
    const usai = p.usai;
    p.naskah = null; hentikanSuara(); paru.bicara(false); paru.gerakan('diam'); paru.ekspresi('netral');
    usai?.();
    return;
  }
  const b = p.naskah[i];
  if (i !== p.baris) {
    p.baris = i; takarir.textContent = b.teks;
    paru.bicara(true); paru.ekspresi(b.ekspresi); paru.gerakan(b.gerakan ?? 'tunjukKanan');
  }
  if (posisi !== null) paru.bicara(kerasSuara());
  const daftar = b.sorot ?? [];
  sorot(daftar[Math.min(daftar.length - 1, Math.floor(((p.detik - b.mulai) / (b.akhir - b.mulai)) * daftar.length))] ?? null);
}

function sorot(nama) {
  if (nama === sorotan) return;
  sorotan = nama;
  kartu.querySelectorAll('li').forEach((li) => li.classList.toggle('aktif', li.dataset.ikon === nama));
}

function hentikan() {
  pemutar.naskah = null; hentikanSuara(); sorot(null);
  paru.bicara(false); paru.gerakan('diam'); paru.ekspresi('netral');
}

// ---------- Tampilan ----------
const dilihat = new Set();
let terakhir = null, terlihat = false, sudahMulai = false, pengingat;

for (const id in MATERI) {
  const b = document.createElement('button');
  b.dataset.id = id;
  b.innerHTML = `<img src="${IKON[{ kenali: 'bakteri', gejala: 'demam', penularan: 'menular', pencegahan: 'masker' }[id]]}" alt=""><span>${MATERI[id].menu}</span>`;
  b.onclick = () => bukaMateri(id);
  el('pilihan').append(b);
}

function tampil({ kartu: k = false, menu: m = false, navigasi: n = false }) {
  kartu.hidden = !k; menu.hidden = !m; navigasi.hidden = !n; takarir.hidden = m; panel.hidden = false;
}

function bukaMenu() {
  hentikan(); tata = TATA.tengah; tampil({ menu: true });
  el('pilihan').querySelectorAll('button').forEach((b) => {
    const sudah = dilihat.has(b.dataset.id);
    b.classList.toggle('sudah', sudah);
    b.setAttribute('aria-label', MATERI[b.dataset.id].menu + (sudah ? ', sudah dilihat' : ''));
  });
  el('selesaiMenu').hidden = dilihat.size === 0;
}

function bukaMateri(id) {
  const m = MATERI[id];
  terakhir = id; dilihat.add(id); hentikan(); tata = TATA.samping;
  el('judul').textContent = m.judul; el('ringkas').textContent = m.ringkas;
  el('ikon').innerHTML = m.ikon.map(([n, label]) => `<li data-ikon="${n}"><img src="${IKON[n]}" alt=""><span>${label}</span></li>`).join('');
  tampil({ kartu: true, navigasi: true });
  putar(m);
}

function bukaPenutup() {
  hentikan(); tata = TATA.tengah; tampil({ navigasi: true });
  el('selesai').dataset.akhir = 'ya';
  putar(PENUTUP);
}

function akhiri() {
  hentikan(); renderer.setAnimationLoop(null); mindar.stop();
  panel.hidden = kartu.hidden = bingkai.hidden = true; clearTimeout(pengingat);
  el('akhir').hidden = false; el('lagi').focus();
}

el('ulangi').onclick = () => { delete el('selesai').dataset.akhir; bukaMateri(terakhir); };
el('kembali').onclick = () => { delete el('selesai').dataset.akhir; bukaMenu(); };
el('selesai').onclick = () => (el('selesai').dataset.akhir ? akhiri() : bukaPenutup());
el('selesaiMenu').onclick = bukaPenutup;
el('lagi').onclick = () => location.reload();

// ---------- Poster terlihat atau hilang ----------
jangkar.onTargetFound = () => {
  terlihat = true; jedaSuara(document.hidden); bingkai.hidden = true; clearTimeout(pengingat);
  if (sudahMulai) return;              // poster ditemukan lagi: lanjutkan dari tempat berhenti
  sudahMulai = true;
  paru.muncul(); tampil({});
  putar(PEMBUKA, bukaMenu);
};
jangkar.onTargetLost = () => {
  terlihat = false; jedaSuara(true);
  if (!el('akhir').hidden) return;
  bingkai.hidden = false; bingkai.classList.toggle('ringkas', sudahMulai);
  petunjuk.textContent = 'Arahkan kamera kembali ke poster';
};

document.addEventListener('visibilitychange', () => jedaSuara(document.hidden || !terlihat));

async function mulai() {
  siapkanSuara();
  tombol.disabled = true; tombol.textContent = 'Membuka kamera…';
  if (!navigator.mediaDevices?.getUserMedia) return gagal('Kamera hanya bisa dipakai lewat alamat https. Periksa alamat halaman ini.');

  // MindAR tidak meneruskan penyebab kegagalan kamera, jadi dicatat di sini.
  let sebab = null;
  const media = navigator.mediaDevices, asli = media.getUserMedia;
  media.getUserMedia = (k) => asli.call(media, k).catch((e) => { sebab = e; throw e; });
  try {
    await mindar.start();
  } catch (e) {
    console.error(sebab ?? e);
    return gagal(sebab ? PESAN_KAMERA[sebab.name] ?? 'Kamera tidak bisa dibuka. Coba lagi.' : 'AR gagal dimuat. Periksa internet, lalu muat ulang halaman.');
  } finally {
    media.getUserMedia = asli;
  }
  awal.hidden = true;
  if (!sudahMulai) {
    bingkai.hidden = false; putarSuara('pindai');
    pengingat = setTimeout(() => { petunjuk.textContent = 'Poster belum terdeteksi. Coba arahkan kembali kamera, lurus dari depan poster.'; }, 7000);
  }
  const jam = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = jam.getDelta();
    if (terlihat) maju(Math.min(dt, 0.25));
    gerakkan(dt); paru.perbarui(dt); renderer.render(scene, camera);
  });
}

function gagal(pesan) {
  info.textContent = pesan; tombol.textContent = 'Coba lagi'; tombol.disabled = false;
}

tombol.addEventListener('click', mulai);
tombol.textContent = 'Mulai'; tombol.disabled = false;
