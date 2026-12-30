// Ikon edukasi, digambar dengan SVG. Dipakai untuk kartu di layar dan ilustrasi yang melayang di AR.
const T = '#0d4a50', M = '#c92f4a', K = '#f5c9a6', R = '#4a2c24';
const garis = `fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"`;
const garisTipis = garis.replace('stroke-width="5"', 'stroke-width="4"');
const gambar = (latar, isi) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 100 100"><defs><clipPath id="b"><circle cx="50" cy="50" r="46"/></clipPath></defs><circle cx="50" cy="50" r="49" fill="#fff"/><circle cx="50" cy="50" r="46" fill="${latar}"/><g clip-path="url(#b)">${isi}</g></svg>`);

// Kepala dari depan: s = skala, isi = mulut atau tambahan lain (koordinat -22..22)
const kepala = (x, y, s, isi = '', baju = '#5fb3c4') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 48q0-22 30-22t30 22z" fill="${baju}"/><circle r="23" fill="${K}"/><path d="M-24-1q-3-27 24-27t24 27q-6-13-15-14-14 5-26 2-5 4-7 12z" fill="${R}"/><circle cx="-8" cy="1" r="2.8" fill="${R}"/><circle cx="8" cy="1" r="2.8" fill="${R}"/>${isi}</g>`;
const kuman = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${M}"/>`;
const paru = (warna) => `<path d="M46 22h8v24h-8z" fill="#f6a9a6"/><path d="M44 38q-9-10-16 6-9 20-6 32 3 7 14 2 8-3 8-14zM56 38q9-10 16 6 9 20 6 32-3 7-14 2-8-3-8-14z" fill="${warna}"/>`;
const jendela = `<path d="M34 22h32v50H34z" fill="#dff4fb"/><path d="M34 22L18 30v50l16-8zM66 22l16 8v50l-16-8z" fill="#fff"/><path d="M34 22h32v50H34zM34 22L18 30v50l16-8M66 22l16 8v50l-16-8" ${garis}/>`;
const tetes = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-7q6 8 6 12a6 6 0 0 1-12 0q0-4 6-12z" fill="#3a9fd0"/>`;

export const IKON = {
  bakteri: gambar('#f9d77e', `<g transform="rotate(-24 50 50)"><rect x="16" y="28" width="50" height="19" rx="9.500" fill="${M}"/><rect x="34" y="54" width="50" height="19" rx="9.500" fill="#0c7675"/><g fill="#fff" opacity=".85"><circle cx="28" cy="37" r="3.500"/><circle cx="42" cy="39" r="3"/><circle cx="55" cy="36" r="3.500"/><circle cx="47" cy="63" r="3.500"/><circle cx="61" cy="65" r="3"/><circle cx="73" cy="62" r="3.500"/></g></g>`),
  paru: gambar('#cdeaf0', paru('#ee7f88')),
  obat: gambar('#bfe3ba', `<g transform="rotate(-38 42 44)"><path d="M28 32h14v24H28a12 12 0 0 1 0-24z" fill="${M}"/><path d="M42 32h14a12 12 0 0 1 0 24H42z" fill="#fff"/><path d="M28 32h28a12 12 0 0 1 0 24H28a12 12 0 0 1 0-24zM42 32v24" ${garisTipis}/></g><circle cx="66" cy="66" r="17" fill="#0c7675"/><path d="M58 66l6 6 11-12" fill="none" stroke="#fff" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/>`),
  batuk: gambar('#f9d77e', kepala(38, 48, 0.98, `<ellipse cx="4" cy="12" rx="6" ry="5" fill="#7a1b2a"/><path d="M-13-4l8-4M13-4l-8-4" stroke="${R}" stroke-width="2.500" stroke-linecap="round"/>`) + `<path d="M66 50l8-4M67 60h10M66 70l8 4" ${garis}/>` + kuman(82, 42, 3.500) + kuman(86, 60, 4) + kuman(81, 77, 3.500)),
  demam: gambar('#f8b1b3', `<path d="M42 20a8 8 0 0 1 16 0v35a16 16 0 1 1-16 0z" fill="#fff" stroke="${T}" stroke-width="5"/><path d="M50 32v34" stroke="${M}" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="68" r="9.500" fill="${M}"/><path d="M67 26h10M67 38h7M67 50h10" ${garis}/>`),
  keringat: gambar('#31517e', `<path d="M74 16a14 14 0 1 0 12 22 15 15 0 0 1-12-22z" fill="#f9d77e"/>` + kepala(45, 54, 1.05, '<path d="M-6 12q6-4 12 0" fill="none" stroke="#7a1b2a" stroke-width="2.500" stroke-linecap="round"/>', '#8fd0dc') + tetes(26, 44, 0.8) + tetes(65, 40, 0.9) + tetes(70, 60, 0.7)),
  berat: gambar('#d9cdee', `<rect x="22" y="44" width="56" height="36" rx="8" fill="#fff" stroke="${T}" stroke-width="5"/><path d="M36 60a14 14 0 0 1 28 0z" fill="#f9d77e" stroke="${T}" stroke-width="4"/><path d="M50 59l6-8" ${garisTipis}/><path d="M50 14v18M42 25l8 9 8-9" fill="none" stroke="${M}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),
  sesak: gambar('#cdeaf0', paru('#ee7f88') + `<path d="M55 40L42 60h10l-5 18 16-23H52z" fill="#f9c22e" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>`),
  periksa: gambar('#bfe3ba', `<path d="M20 44h60v38H20z" fill="#fff" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><path d="M34 22h32v60H34z" fill="#fff" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><path d="M50 30v18M41 39h18" stroke="${M}" stroke-width="7"/><path d="M44 82V64h12v18" fill="#8fd0dc" stroke="${T}" stroke-width="4"/>`),
  menular: gambar('#cdeaf0', kepala(24, 50, 0.62, `<ellipse cx="7" cy="11" rx="6" ry="6" fill="#7a1b2a"/>`, '#f9c22e') + kepala(77, 50, 0.62, '<path d="M-6 11h9" stroke="#7a1b2a" stroke-width="3" stroke-linecap="round"/>', '#ee7f88') + kuman(43, 46, 3) + kuman(50, 57, 4) + kuman(52, 42, 3.500) + kuman(59, 51, 3) + kuman(45, 64, 2.500)),
  ruang: gambar('#e3d6c3', `<path d="M18 46L50 20l32 26v36H18z" fill="#fff" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` + kuman(35, 52, 4) + kuman(48, 44, 3) + kuman(63, 52, 4.500) + kuman(53, 60, 3.500) + kuman(38, 70, 3.500) + kuman(66, 70, 3)),
  ventilasi: gambar('#a9dbe6', jendela + `<path d="M26 44h32q8 0 7-7t-8-5M30 55h42M26 65h28q7 0 7 6" fill="none" stroke="#0c7675" stroke-width="4.500" stroke-linecap="round"/>`),
  etika: gambar('#f9d77e', kepala(50, 44, 1.05) + `<path d="M14 84L30 55q3-5 9-4l34 5q8 2 6 9t-9 5L42 67 32 88z" fill="#0c7675" stroke="${T}" stroke-width="3.500" stroke-linejoin="round"/>`),
  masker: gambar('#a5d6a0', kepala(50, 47, 1.15, `<path d="M-23 3l8 3M23 3l-8 3" stroke="#fff" stroke-width="3"/><path d="M-16 5Q0-1 16 5v8Q12 22 0 23-12 22-16 13z" fill="#fff" stroke="${T}" stroke-width="2.500"/><path d="M-9 10h18M-8 15h16" stroke="${T}" stroke-width="1.800"/>`)),
};
