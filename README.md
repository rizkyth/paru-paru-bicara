# Paru-Paru Bicara

Poster AR edukasi TBC. Arahkan kamera HP ke poster, lalu karakter paru-paru 3D muncul dan menjelaskan empat materi: Kenali TBC, Gejala, Penularan, dan Pencegahan.

Tugas besar Sistem Multimedia, Kelompok 5, Institut Teknologi Garut.

## Menjalankan di laptop

```
python -m http.server 8123
```

Buka `http://localhost:8123` di Chrome. Di HP, kamera hanya bisa dipakai lewat alamat https.

## Isi

- `index.html`, `gaya.css`: tampilan aplikasi
- `js/ar.js`: pemindaian poster, menu, dan navigasi
- `js/materi.js`: teks materi dan takarir
- `js/suara.js`, `suara/`: pemutar narasi dan rekamannya (sementara memakai suara komputer)
- `js/ikon.js`: gambar ikon
- `js/karakter.js`: karakter 3D dan animasinya
- `target/poster.mind`: data pengenal poster
- `pratinjau.html`: melihat karakter tanpa kamera

## Pustaka

[Three.js](https://threejs.org) dan [MindAR](https://github.com/hiukim/mind-ar-js), keduanya berlisensi MIT. Teks lisensinya ada di folder `vendor`.
