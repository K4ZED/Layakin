import { useEffect } from 'react'
import Logo from './Logo.jsx'
import { KONTAK } from '../kontak.js'

const DATA = [
  ['Mutasi rekening (satu atau beberapa file PDF atau CSV)', 'Tanggal, keterangan, nominal, dan saldo dibaca untuk menyusun laporan, skor, dan rekomendasi. Nama dan alamat pemilik yang tercetak di kepala mutasi (jika ada) dipakai untuk mengisi data pelengkap.', 'Draf di penyimpanan browser perangkat ini, sampai kamu menghapusnya.'],
  ['Data pelengkap berkas', 'Yang kamu isi sendiri: nama usaha dan pemilik, alamat, legalitas, NPWP, rencana pinjaman, dan angka neraca.', 'Penyimpanan browser perangkat ini, bersama drafnya.'],
  ['Hasil cek riwayat kredit', 'Status kolektibilitas dan tanggal cek, serta nama file iDeb jika kamu mengunggahnya (isi file tidak dibaca).', 'Penyimpanan browser perangkat ini.'],
  ['NIK dan nama sesuai KTP', 'Diketik hanya untuk formulir cek riwayat kredit.', 'Tidak disimpan. Kolomnya dikosongkan setelah cek selesai.'],
  ['Pengaturan pemakaian', 'Pilihan paket simulasi dan jumlah cek yang sudah dipakai.', 'Penyimpanan browser perangkat ini.'],
]

export default function Privasi() {
  useEffect(() => {
    const awal = document.title
    document.title = 'Kebijakan Privasi | Layakin'
    return () => { document.title = awal }
  }, [])

  return (
    <div className="app">
      <header className="app-nav">
        <div className="wadah nav">
          <Logo href="#top" />
          <nav aria-label="Navigasi">
            <a href="#top">Kembali ke beranda</a>
          </nav>
        </div>
      </header>

      <main className="wadah priv">
        <h1>Kebijakan Privasi</h1>
        <p className="redup priv-tanggal">Berlaku untuk Layakin versi prototype. Terakhir diperbarui 15 Desember 2026.</p>

        <section className="priv-ringkas" aria-labelledby="p-ringkas">
          <h2 id="p-ringkas">Ringkasan</h2>
          <ul>
            <li>File mutasimu dibaca di browser perangkatmu dan tidak dikirim ke server Layakin.</li>
            <li>Tidak ada akun, iklan, atau layanan analitik.</li>
            <li>Kamu bisa menghapus semua data kapan saja, karena datanya hanya ada di perangkatmu.</li>
          </ul>
        </section>

        <section aria-labelledby="p-data">
          <h2 id="p-data">1. Data yang diproses</h2>
          <ul className="priv-data">
            {DATA.map(([nama, guna, simpan]) => (
              <li key={nama}>
                <b>{nama}</b>
                <p><span>Untuk apa</span>{guna}</p>
                <p><span>Disimpan</span>{simpan}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="p-tidak">
          <h2 id="p-tidak">2. Yang tidak terjadi</h2>
          <ul>
            <li>Berkas dan mutasimu tidak dikirim ke server Layakin, bank, atau mitra. Kamu sendiri yang menyimpan PDF berkasnya dan membawanya ke lembaga pilihanmu.</li>
            <li>Tidak ada pendaftaran akun atau login.</li>
            <li>Kami tidak memasang cookie pelacak atau layanan analitik, dan tidak menjual atau membagikan datamu.</li>
          </ul>
        </section>

        <section aria-labelledby="p-pihak3">
          <h2 id="p-pihak3">3. Layanan pihak ketiga</h2>
          <ul>
            <li><b>Google Fonts.</b> Huruf Poppins dimuat dari server Google, jadi browsermu terhubung ke Google saat halaman dibuka dan Google menerima alamat IP serta informasi browser standar. Isi mutasimu tidak ikut terkirim.</li>
            <li><b>Peta.</b> Jika bagian Kontak menampilkan peta, peta itu dimuat dari Google Maps hanya di bagian tersebut.</li>
            <li><b>Situs OJK (idebku.ojk.go.id).</b> Tautan menuju situs OJK untuk meminta iDeb sendiri. Situs itu punya kebijakan privasinya sendiri, dan Layakin tidak mengirim data apa pun ke sana.</li>
          </ul>
        </section>

        <section aria-labelledby="p-kelola">
          <h2 id="p-kelola">4. Mengelola dan menghapus datamu</h2>
          <ul>
            <li>Untuk menghapus semua data Layakin dari perangkat, bersihkan data situs ini di pengaturan browser.</li>
            <li>Di halaman hasil, tombol “Hapus data saya” (atau “Unggah file lain”) menghapus draf mutasi, data pelengkap, dan hasil cek riwayat kredit dari browser.</li>
            <li>Jumlah cek yang sudah dipakai tetap tersimpan supaya jatah gratis terhitung dengan benar. Isinya hanya angka, tanpa data pribadi, dan ikut terhapus saat kamu membersihkan data situs di browser.</li>
            <li>Karena data hanya ada di perangkatmu, Layakin tidak bisa melihat, mengubah, atau memulihkannya.</li>
          </ul>
        </section>

        <section aria-labelledby="p-aman">
          <h2 id="p-aman">5. Keamanan</h2>
          <p>Draf di penyimpanan browser tidak dienkripsi, jadi siapa pun yang bisa memakai profil browser yang sama bisa melihatnya. Pakai perangkat pribadi, dan hapus draf bila kamu memakai komputer bersama.</p>
        </section>

        <section aria-labelledby="p-batas">
          <h2 id="p-batas">6. Batas hasil analisis</h2>
          <p>Skor kesiapan dan rekomendasi lembaga adalah perkiraan dari aturan sederhana, bukan skor kredit resmi dan bukan keputusan kredit. Hasil cek riwayat kredit pada versi ini masih simulasi. Pengecekan sebenarnya dilakukan oleh mitra yang terdaftar sebagai pelapor SLIK OJK, dengan izinmu.</p>
        </section>

        <section aria-labelledby="p-ubah">
          <h2 id="p-ubah">7. Perubahan kebijakan</h2>
          <p>Jika Layakin mulai mengirim berkas ke bank atau mitra, atau menyimpan data di server, kebijakan ini diperbarui lebih dulu dan kamu akan diminta persetujuan terpisah sebelum datamu dikirim. Tanggal pembaruan terakhir tertulis di bagian atas halaman.</p>
        </section>

        <section aria-labelledby="p-tanya">
          <h2 id="p-tanya">8. Pertanyaan</h2>
          <p>
            {KONTAK.email
              ? <>Pertanyaan tentang privasi dapat dikirim ke <a href={`mailto:${KONTAK.email}`}>{KONTAK.email}</a>.{KONTAK.contoh && ' Alamat ini contoh untuk versi prototype, kontak resmi tim akan menggantikannya.'}</>
              : <>Pertanyaan tentang privasi dapat disampaikan lewat bagian <a href="#kontak">Kontak</a> di beranda.</>}
          </p>
        </section>
      </main>
    </div>
  )
}
