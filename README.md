# Layakin Web

Landing page dan prototype aplikasi Layakin: unggah mutasi rekening keseluruhan (PDF atau CSV, bukan hanya QRIS), lalu dapatkan laporan laba rugi, arus kas, dan skor kesiapan kredit.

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
- `npm run contoh:pdf` membuat ulang `public/contoh-mutasi.pdf` (mutasi rekaan 6 bulan, 10 halaman, untuk menguji pembaca PDF)

## Struktur

- `src/components/Landing.jsx` landing page
- `src/components/Aplikasi.jsx` halaman unggah file
- `src/components/Hasil.jsx` halaman hasil (ringkasan, skor, laba rugi, arus kas, transaksi)
- `src/lib/pdf.js` membaca tabel transaksi dari PDF lalu mengubahnya ke CSV
- `src/lib/parse.js` membaca CSV (tanggal, nominal, debit dan kredit, berbagai format angka)
- `src/lib/kategori.js` menebak kategori transaksi dari keterangan
- `src/lib/laporan.js` menyusun laba rugi dan arus kas
- `src/lib/skor.js` menghitung skor kesiapan kredit
- `src/lib/lembaga.js` profil penilaian tiap lembaga, syarat, dan pengurutan rekomendasi
- `src/styles.css` semua gaya

## Catatan penting

- Semua file diproses di browser. Tidak ada backend dan tidak ada data yang dikirim ke server.
- Unggahan menerima PDF yang teksnya bisa diseleksi dan CSV. PDF hasil pindai (tanpa OCR) dan Excel belum didukung.
- Skor kesiapan kredit adalah aturan sederhana buatan tim (lihat `src/lib/skor.js`), bukan skor kredit resmi bank, OJK, atau SLIK.
- `public/contoh-mutasi.csv` adalah data rekaan untuk demo.
- Profil lembaga (bobot, plafon, bunga) di `src/lib/lembaga.js` adalah contoh, bukan syarat resmi.
- SLIK OJK tidak dicek langsung. Pengguna meminta iDeb sendiri di idebku.ojk.go.id, mengunggahnya, lalu memilih status pembayaran sesuai isi iDeb.
- Tombol Cek pertama gratis / Cek Layak di aplikasi adalah simulasi pembayaran, belum ada penagihan nyata. Cek pertama gratis: seluruh periode dibaca, skor dan laba rugi terbuka, pratinjau berkas 2 dari 8 halaman (bertanda DRAF). Rekomendasi lembaga, daftar transaksi, berkas lengkap, dan cetak PDF terkunci sampai Cek Layak (Rp25.000 per cek, harga uji).
- Harga kemitraan tidak dipajang. Tombol mitra membuka email ke `VITE_EMAIL_TIM` dengan subjek dan daftar pertanyaan yang sudah terisi. Salin `.env.example` jadi `.env` lalu isi alamatnya.
- Angka di kartu hero landing page hanya ilustrasi.
- Kontak di landing diisi lewat `VITE_EMAIL_TIM`, `VITE_TELEPON`, `VITE_ALAMAT`, dan `VITE_INSTAGRAM`. `.env` tidak ikut ke repo, jadi di hosting isi lewat Environment Variables lalu deploy ulang. Kalau email dan telepon sama-sama kosong, situs memakai kontak contoh (`halo@layakin.example`) dengan catatan "contoh".
- Bagian Privasi menjelaskan penyimpanan draf lokal browser dan batas simulasi prototype.

## Berkas untuk bank

Tab "Berkas untuk bank" menyusun 8 halaman A4 yang siap diunduh sebagai PDF (tombol "Unduh berkas PDF", lalu "Simpan sebagai PDF"):
sampul, profil usaha dan ringkasan 5C, laba rugi, posisi keuangan, arus kas, kemampuan bayar dan riwayat kredit, catatan atas laporan keuangan, serta daftar dokumen dan pernyataan.
Format laporan keuangan mengacu SAK EMKM. Data aset, utang, profil, dan rencana pinjaman diisi di bagian "Data pelengkap berkas".
Perhitungannya ada di `src/lib/berkas.js`, tampilannya di `src/components/Berkas.jsx` dan `Grafik.jsx`.
Data contoh (dibuat dengan `node scripts/buat-contoh.mjs`) berisi mutasi rekaan warung makan selama 6 bulan.
