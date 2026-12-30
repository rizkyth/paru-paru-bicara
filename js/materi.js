// Isi aplikasi. Takarir mengikuti "Naskah Narasi — Paru-Paru Bicara" (N02–N07) kata demi kata,
// judul mengikuti "Dokumen Materi Edukasi TBC" bagian 3. Ubah teks cukup di berkas ini.
//
// durasi  : perkiraan lama narasi dari naskah, dalam detik
// ikon    : [nama ikon, label] yang tampil di kartu
// baris   : potongan takarir. sorot = ikon yang ditunjukkan, dibagi rata selama baris itu.

export const PEMBUKA = {
  durasi: 9,
  baris: [
    { teks: 'Hai, teman-teman! Aku Paru-Paru!', gerakan: 'sapa', ekspresi: 'senang' },
    { teks: 'Hari ini, kita akan belajar tentang TBC.', gerakan: 'sapa', ekspresi: 'netral' },
    { teks: 'Yuk, pilih materi yang ingin kamu ketahui!', gerakan: 'diam', ekspresi: 'senang' },
  ],
};

export const MATERI = {
  kenali: {
    menu: 'Kenali TBC', judul: 'Apa Itu TBC?', durasi: 18,
    ringkas: 'TBC disebabkan oleh bakteri dan dapat disembuhkan.',
    ikon: [['bakteri', 'Bakteri penyebab'], ['paru', 'Paru-paru'], ['obat', 'Bisa sembuh']],
    baris: [
      { teks: 'Tahukah kamu? TBC adalah penyakit menular yang disebabkan oleh bakteri Mycobacterium tuberculosis.', ekspresi: 'netral', sorot: ['bakteri'] },
      { teks: 'Bakteri ini paling sering menyerang paru-paru, tetapi juga bisa menyerang organ tubuh lainnya.', ekspresi: 'prihatin', sorot: ['paru'] },
      { teks: 'Kabar baiknya, TBC bisa disembuhkan dengan pengobatan yang tepat dan teratur!', ekspresi: 'senang', sorot: ['obat'] },
    ],
  },
  gejala: {
    menu: 'Gejala', judul: 'Kenali Gejalanya!', durasi: 20,
    ringkas: 'Jika mengalaminya, segera periksa ke fasilitas kesehatan.',
    ikon: [['batuk', 'Batuk berkepanjangan'], ['demam', 'Demam'], ['keringat', 'Keringat malam'], ['berat', 'Berat badan menurun']],
    baris: [
      { teks: 'Yuk, kenali gejala TBC!', ekspresi: 'netral', gerakan: 'diam' },
      { teks: 'Batuk selama dua minggu atau lebih, demam,', ekspresi: 'prihatin', sorot: ['batuk', 'batuk', 'demam'] },
      { teks: 'berkeringat pada malam hari, dan berat badan menurun bisa menjadi tanda TBC.', ekspresi: 'prihatin', sorot: ['keringat', 'berat'] },
      { teks: 'Beberapa orang juga mengalami nyeri dada atau sesak napas.', ekspresi: 'prihatin', sorot: ['sesak'] },
      { teks: 'Jika mengalami gejala tersebut, segera periksa ke fasilitas kesehatan, ya!', ekspresi: 'netral', sorot: ['periksa'] },
    ],
  },
  penularan: {
    menu: 'Penularan', judul: 'Bagaimana TBC Menular?', durasi: 17,
    ringkas: 'TBC menular melalui udara.',
    ikon: [['menular', 'Batuk, bersin, berbicara'], ['ruang', 'Ruangan tertutup'], ['ventilasi', 'Jaga ventilasi']],
    baris: [
      { teks: 'TBC dapat menular melalui udara ketika seseorang dengan TBC paru yang menular batuk, bersin, atau berbicara.', ekspresi: 'prihatin', sorot: ['menular'] },
      { teks: 'Bakterinya bisa terhirup oleh orang lain, terutama saat berada di ruangan tertutup dengan sirkulasi udara yang kurang baik.', ekspresi: 'prihatin', sorot: ['ruang'] },
      { teks: 'Jadi, penting untuk menjaga ventilasi dan melakukan pemeriksaan jika bergejala!', ekspresi: 'netral', sorot: ['ventilasi', 'periksa'] },
    ],
  },
  pencegahan: {
    menu: 'Pencegahan', judul: 'Ayo Cegah TBC!', durasi: 23,
    ringkas: 'Pengobatan TBC harus dijalani teratur sampai tuntas.',
    ikon: [['etika', 'Etika batuk'], ['masker', 'Masker'], ['ventilasi', 'Ventilasi'], ['periksa', 'Pemeriksaan kesehatan']],
    baris: [
      { teks: 'Ayo, kita cegah TBC bersama!', ekspresi: 'senang', gerakan: 'diam' },
      { teks: 'Tutup mulut dan hidung saat batuk atau bersin,', ekspresi: 'netral', sorot: ['etika'] },
      { teks: 'gunakan masker terutama jika mengalami gejala pernapasan,', ekspresi: 'netral', sorot: ['masker'] },
      { teks: 'dan pastikan udara di ruangan mengalir dengan baik.', ekspresi: 'netral', sorot: ['ventilasi'] },
      { teks: 'Jika mengalami gejala TBC, segera periksa ke fasilitas kesehatan.', ekspresi: 'netral', sorot: ['periksa'] },
      { teks: 'Ingat, pengobatan TBC harus dijalani secara teratur sampai tuntas sesuai anjuran tenaga kesehatan!', ekspresi: 'senang', sorot: ['obat'] },
    ],
  },
};

export const PENUTUP = {
  durasi: 10,
  baris: [
    { teks: 'Hebat! Sekarang kamu sudah lebih mengenal TBC.', gerakan: 'sapa', ekspresi: 'senang' },
    { teks: 'Ingat, TBC bisa dicegah dan disembuhkan.', gerakan: 'diam', ekspresi: 'netral' },
    { teks: 'Yuk, jaga kesehatan paru-paru dan saling mendukung agar kita semua tetap sehat!', gerakan: 'sapa', ekspresi: 'senang' },
  ],
};
