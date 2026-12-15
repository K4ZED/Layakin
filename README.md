# Layakin Web

Landing page dan prototype aplikasi Layakin: unggah riwayat QRIS atau mutasi rekening (CSV), lalu dapatkan laporan laba rugi, arus kas, dan skor kesiapan kredit.

## Menjalankan

Butuh Node.js 18 ke atas.

```
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya http://localhost:5173).

Perintah lain:

- `npm run build` membuat versi siap deploy di folder `dist`
- `npm test` menguji logika baca CSV, laporan, dan skor
- `npm run contoh` membuat ulang `public/contoh-mutasi.csv`

## CI/CD

Workflow GitHub Actions di `.github/workflows/develop.yml` menjalankan `npm ci`, `npm test`, dan `npm run build` pada setiap pull request menuju `develop` dan setiap push ke `develop`. Push yang berhasil ke `develop` juga menerbitkan hasil build ke GitHub Pages; pull request hanya menjalankan pemeriksaan.

Untuk deploy pertama, buka **Settings → Pages** di repo GitHub dan pilih **GitHub Actions** sebagai sumber publikasi. `main` tidak memicu deploy dari workflow ini.

## Struktur

- `src/components/Landing.jsx` landing page
- `src/components/Aplikasi.jsx` halaman unggah file
- `src/components/Hasil.jsx` halaman hasil (ringkasan, skor, laba rugi, arus kas, transaksi)
- `src/lib/parse.js` membaca CSV (tanggal, nominal, debit dan kredit, berbagai format angka)
- `src/lib/kategori.js` menebak kategori transaksi dari keterangan
- `src/lib/laporan.js` menyusun laba rugi dan arus kas
- `src/lib/skor.js` menghitung skor kesiapan kredit
- `src/lib/lembaga.js` profil penilaian tiap lembaga, syarat, dan pengurutan rekomendasi
- `src/styles.css` semua gaya

## Catatan penting

- Semua file diproses di browser. Tidak ada backend dan tidak ada data yang dikirim ke server.
- Baru mendukung CSV. PDF dan Excel belum.
- Skor kesiapan kredit adalah aturan sederhana buatan tim (lihat `src/lib/skor.js`), bukan skor kredit resmi bank, OJK, atau SLIK.
- `public/contoh-mutasi.csv` adalah data rekaan untuk demo.
- Profil lembaga (bobot, plafon, bunga) di `src/lib/lembaga.js` adalah contoh, bukan syarat resmi.
- SLIK OJK tidak dicek langsung. Pengguna meminta iDeb sendiri di idebku.ojk.go.id, mengunggahnya, lalu memilih status pembayaran sesuai isi iDeb.
- Tombol Coba gratis / Pro di aplikasi adalah simulasi paket. Mode coba: 1 berkas, 3 bulan terakhir, berkas bertanda DRAF.
- Angka di kartu hero landing page hanya ilustrasi.
- Email kontak di landing diisi melalui variabel lingkungan `VITE_EMAIL_TIM` saat situs disiapkan.
- Bagian Privasi menjelaskan penyimpanan draf lokal browser dan batas simulasi prototype.

## Berkas untuk bank

Tab "Berkas untuk bank" menyusun 8 halaman A4 yang siap diunduh sebagai PDF (tombol "Unduh berkas PDF", lalu "Simpan sebagai PDF"):
sampul, profil usaha dan ringkasan 5C, laba rugi, posisi keuangan, arus kas, kemampuan bayar dan riwayat kredit, catatan atas laporan keuangan, serta daftar dokumen dan pernyataan.
Format laporan keuangan mengacu SAK EMKM. Data aset, utang, profil, dan rencana pinjaman diisi di bagian "Data pelengkap berkas".
Perhitungannya ada di `src/lib/berkas.js`, tampilannya di `src/components/Berkas.jsx` dan `Grafik.jsx`.
Data contoh (dibuat dengan `node scripts/buat-contoh.mjs`) berisi mutasi rekaan warung makan selama 6 bulan.
