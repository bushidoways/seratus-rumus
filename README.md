# Seratus rumus matematika paling berguna dalam kehidupan

E-book interaktif berbahasa Indonesia: 10 bab, 100 rumus, 20 simulasi animasi. Tiap rumus bisa dicoba pakai angka sendiri, ada latihan yang mengoreksi jawaban, kartu hafalan, pencarian, serta tema terang (sore) dan gelap (begadang). Bisa dipasang di HP dan dibuka tanpa internet.

Buka: https://rumus.ananglesmana.my.id

![Simulasi titik impas](ikon/layar-laptop.png)

## Cara terbit

Situs ini statis, tanpa proses build. GitHub Pages menyajikan branch `main` apa adanya, dan berkas `CNAME` mengarahkannya ke `rumus.ananglesmana.my.id`.

1. Di Cloudflare, tambahkan record `CNAME` dengan nama `rumus` dan tujuan `bushidoways.github.io`. Pilih **DNS only** dulu supaya GitHub bisa menerbitkan sertifikat HTTPS.
2. Di **Settings > Pages**, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Setelah pengecekan DNS selesai, centang **Enforce HTTPS**. Mode offline dan pemasangan di HP hanya jalan lewat HTTPS.

## Memasang di HP

- **Android:** buka alamatnya di Chrome, lalu tekan **Pasang di perangkat** di halaman sampul, atau pilih **Tambahkan ke layar utama** di menu browser.
- **iPhone:** buka di Safari, tekan **Bagikan**, lalu **Tambah ke Layar Utama**.

Buka sekali saat online supaya semua isinya tersimpan. Setelah itu buku bisa dibuka tanpa internet. Kemajuan belajar tersimpan di perangkat masing-masing.

## Mencoba di laptop

Mode offline butuh server, jadi jangan klik dua kali `index.html`. Jalankan dari folder ini:

```
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Isi folder

| Berkas | Isinya |
|---|---|
| `index.html` | Kerangka halaman, warna tema, dan semua gaya tampilan |
| `rumus.js` | Isi buku: teks bab, 100 rumus, soal latihan, proyek |
| `simulasi.js` | 20 simulasi animasi dan mesinnya |
| `dunia.js` | Tema sore dan begadang, langit sampul, latar bergerak, kilau kaca |
| `buku.js` | Balik halaman, kalkulator, latihan, kartu, kemajuan |
| `pwa.js`, `sw.js`, `manifest.webmanifest` | Pemasangan di HP dan mode offline |
| `CNAME` | Alamat situs untuk GitHub Pages |
| `ikon/` | Ikon aplikasi, gambar pratinjau, tangkapan layar |
| `pustaka/` | KaTeX dan huruf, beserta lisensinya |

Untuk mengubah isi buku, edit `rumus.js`. Pembaca yang online otomatis mendapat versi terbaru.

## Dibuat dengan

JavaScript tanpa framework, Canvas 2D, dan [KaTeX](https://katex.org) (lisensi MIT) untuk menampilkan rumus. Huruf Instrument Serif, Space Grotesk, JetBrains Mono, dan Caveat berlisensi SIL Open Font License.

Harga, bunga, dan tarif di contoh hanya ilustrasi, bukan data pasar atau saran keuangan.
