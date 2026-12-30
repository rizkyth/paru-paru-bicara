// Pemutar narasi. Satu berkas per naskah di folder suara/, didaftarkan di SUARA (materi.js).
// Berkas yang belum ada dilewati: takarir tetap berjalan tanpa suara.
import { SUARA } from './materi.js';

let ctx, alat, ukur, sumber = null, awalPutar = 0;
const rekaman = {};

// Harus dipanggil langsung dari ketukan tombol, karena iPhone memblokir suara tanpa ketukan.
export function siapkanSuara() {
  const Ctx = window.AudioContext ?? window.webkitAudioContext;
  if (!Object.keys(SUARA).length || !Ctx) return;
  if (ctx) { ctx.resume(); return; }
  if (navigator.audioSession) navigator.audioSession.type = 'playback'; // tetap berbunyi walau iPhone dalam mode senyap
  ctx = new Ctx();
  ctx.resume();
  alat = ctx.createAnalyser(); alat.fftSize = 512; ukur = new Uint8Array(alat.fftSize);
  alat.connect(ctx.destination);
  for (const [nama, { berkas }] of Object.entries(SUARA)) {
    fetch(`./suara/${berkas}`)
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.arrayBuffer(); })
      .then((b) => new Promise((ya, tidak) => ctx.decodeAudioData(b, ya, tidak)))
      .then((b) => { rekaman[nama] = b; })
      .catch((e) => console.warn(`Suara ${nama} tidak bisa dimuat:`, e.message));
  }
}

export const waktuBaris = (nama, i) => (rekaman[nama] ? SUARA[nama].mulai?.[i] : undefined);
export const lamaSuara = (nama) => rekaman[nama]?.duration ?? null;

export function putarSuara(nama) {
  hentikanSuara();
  if (!rekaman[nama]) return;
  sumber = ctx.createBufferSource();
  sumber.buffer = rekaman[nama]; sumber.connect(alat);
  awalPutar = ctx.currentTime; sumber.start();
}

export function hentikanSuara() {
  if (!sumber) return;
  sumber.stop(); sumber.disconnect(); sumber = null;
}

// Jeda saat poster tidak terlihat atau halaman tertutup aplikasi lain.
export function jedaSuara(jeda) {
  if (!ctx) return;
  if (jeda) ctx.suspend(); else ctx.resume();
}

// Posisi putar dalam detik, atau null jika suara sedang tidak berbunyi.
export const posisiSuara = () => (sumber && ctx.state === 'running' ? ctx.currentTime - awalPutar : null);
export const adaSuara = () => sumber !== null;

// Keras suara 0..1, untuk gerak mulut.
export function kerasSuara() {
  alat.getByteTimeDomainData(ukur);
  let n = 0;
  for (const v of ukur) n += ((v - 128) / 128) ** 2;
  return Math.min(1, Math.max(0.01, Math.sqrt(n / ukur.length) * 5)); // tidak pernah 0, supaya mulut tidak berubah jadi senyum di sela kata
}
