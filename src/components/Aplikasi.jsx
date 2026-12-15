import { useEffect, useRef, useState } from 'react'
import Logo from './Logo.jsx'
import Hasil from './Hasil.jsx'
import { bacaCsv } from '../lib/parse.js'
import { bacaTeksPdf } from '../lib/pdf.js'
import { gabungkan } from '../lib/gabung.js'
import { ambilDraf, simpanDraf, hapusForm } from '../lib/simpan.js'

const MAKS_FILE = 12
const MAKS_UKURAN = 25 * 1024 * 1024
const simpan = (k, v) => { try { localStorage.setItem(k, v) } catch {} }
const ambil = (k, d) => { try { return localStorage.getItem(k) ?? d } catch { return d } }

export default function Aplikasi() {
  const [drafAwal] = useState(ambilDraf)
  const [mentah, setMentah] = useState(drafAwal)
  const [pulih, setPulih] = useState(!!drafAwal)
  const [gagalSimpan, setGagalSimpan] = useState(false)
  const [galat, setGalat] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const [seret, setSeret] = useState(false)
  const [paket, setPaket] = useState(ambil('layakin-paket', 'coba'))
  const [jumlahBerkas, setJumlahBerkas] = useState(Number(ambil('layakin-berkas', '0')))
  const [antrean, setAntrean] = useState([])
  const [langkah, setLangkah] = useState('')
  const input = useRef(null)

  const coba = paket === 'coba'
  const kuotaHabis = coba && jumlahBerkas >= 1

  useEffect(() => {
    const berhasil = simpanDraf(mentah)
    setGagalSimpan(!!mentah && berhasil === false)
  }, [mentah])

  useEffect(() => {
    // Tanpa draf, data pelengkap lama tidak ada pasangannya. Buang supaya tidak
    // menempel ke berkas baru yang diunggah nanti.
    if (!drafAwal) hapusForm()
  }, [drafAwal])

  const gantiPaket = (p) => { setPaket(p); simpan('layakin-paket', p) }

  // Satu cek memuat semua file dalam daftar (beda bank atau beda rekening boleh).
  const tampilkan = (hasil, hitungKuota = true) => {
    hapusForm()
    setMentah(gabungkan(hasil))
    if (hitungKuota) {
      const n = jumlahBerkas + 1
      setJumlahBerkas(n)
      simpan('layakin-berkas', String(n))
    }
    setAntrean([])
    setPulih(false)
    setGalat('')
    window.scrollTo(0, 0)
  }

  const tambahFile = (daftar) => {
    if (kuotaHabis) return setGalat('Cek pertama gratis hanya 1 kali. Pilih Cek Layak (Rp25.000) untuk cek berikutnya.')
    const baru = [...antrean]
    const tolak = []
    for (const f of daftar) {
      if (!/\.(csv|pdf)$/i.test(f.name)) tolak.push(`${f.name} (bukan PDF atau CSV)`)
      else if (f.size > MAKS_UKURAN) tolak.push(`${f.name} (lebih dari 25 MB)`)
      else if (baru.some((x) => x.name === f.name && x.size === f.size && x.lastModified === f.lastModified)) tolak.push(`${f.name} (sudah ada di daftar)`)
      else if (baru.length >= MAKS_FILE) tolak.push(`${f.name} (maksimal ${MAKS_FILE} file)`)
      else baru.push(f)
    }
    setAntrean(baru)
    setGalat(tolak.length ? `Tidak ditambahkan: ${tolak.join(', ')}.` : '')
  }

  const analisis = async () => {
    if (!antrean.length || sibuk) return
    setSibuk(true)
    setGalat('')
    try {
      const hasil = []
      for (const [i, file] of antrean.entries()) {
        setLangkah(`Membaca file ${i + 1} dari ${antrean.length}: ${file.name}`)
        try {
          const teks = /\.csv$/i.test(file.name) ? await file.text() : await bacaTeksPdf(file)
          hasil.push({ nama: file.name, ...bacaCsv(teks) })
        } catch (e) {
          throw new Error(`${file.name}: ${e.message || 'File tidak bisa dibaca.'} Tidak ada file yang diproses. Perbaiki atau hapus file itu dari daftar.`)
        }
      }
      tampilkan(hasil)
    } catch (e) {
      setGalat(e.message)
    } finally {
      setSibuk(false)
      setLangkah('')
    }
  }

  const pakaiContoh = async () => {
    setSibuk(true)
    try {
      const r = await fetch('./contoh-mutasi.csv')
      tampilkan([{ nama: 'Data contoh', ...bacaCsv(await r.text()) }], false)
    } catch {
      setGalat('Data contoh gagal dimuat.')
    }
    setSibuk(false)
  }

  const resetKuota = () => {
    setJumlahBerkas(0)
    simpan('layakin-berkas', '0')
    setGalat('')
  }

  const data = mentah
  const setData = (d) => {
    if (d === null) {
      hapusForm()
      return setMentah(null)
    }
    // perubahan kategori dari halaman hasil diteruskan ke data mentah
    const map = new Map(d.transaksi.map((t) => [t.id, t]))
    setMentah({
      ...mentah,
      transaksi: mentah.transaksi.map((t) => {
        const baru = map.get(t.id)
        return baru
          ? { ...t, kategori: baru.kategori, yakin: baru.yakin ?? t.yakin, diubah: baru.diubah ?? t.diubah }
          : t
      }),
    })
  }

  return (
    <div className="app">
      <header className="app-nav tanpa-cetak">
        <div className="wadah nav">
          <Logo href="#top" />
          <nav aria-label="Navigasi aplikasi">
            <div className="paket" role="group" aria-label="Simulasi pembayaran">
              <button className={coba ? 'aktif' : ''} onClick={() => gantiPaket('coba')}>Cek pertama gratis</button>
              <button className={!coba ? 'aktif' : ''} onClick={() => gantiPaket('pro')}>Cek Layak</button>
            </div>
            <a href="#top">Kembali ke beranda</a>
          </nav>
        </div>
      </header>

      {coba && (
        <div className="pita-coba tanpa-cetak">
          <div className="wadah pita-isi">
            <span>
              <b>Cek pertama gratis.</b> Seluruh periode dibaca, skor dan laba rugi terbuka. Rekomendasi lembaga, daftar transaksi, dan berkas lengkap terbuka lewat Cek Layak, Rp25.000 per cek.
              {kuotaHabis && ' Cek pertama gratis sudah terpakai.'}
            </span>
            {jumlahBerkas > 0 && <button type="button" className="tautan-kuota" onClick={resetKuota}>Reset cek pertama</button>}
          </div>
        </div>
      )}

      {gagalSimpan && (
        <div className="pita-coba tanpa-cetak">
          <div className="wadah">
            Draf terlalu besar untuk disimpan di browser ini. Data tetap bisa diproses, tetapi akan hilang jika halaman dimuat ulang.
          </div>
        </div>
      )}

      {pulih && (
        <div className="pita-pulih tanpa-cetak">
          <div className="wadah pita-isi">
            <span>Draf terakhir dipulihkan otomatis, termasuk data pelengkap dan kategori yang sudah diubah.</span>
            <button type="button" className="tautan-kuota" onClick={() => setPulih(false)}>Oke</button>
          </div>
        </div>
      )}

      {data ? (
        <Hasil data={data} setData={setData} coba={coba} kuotaHabis={kuotaHabis} kePro={() => gantiPaket('pro')} />
      ) : (
        <main className="wadah unggah">
          <h1>Unggah mutasi rekening</h1>
          <p className="sub">Layakin membaca semua transaksi di mutasi (QRIS, transfer, tunai, tarik tunai), lalu menyusun laporan laba rugi, arus kas, skor kesiapan kredit, dan rekomendasi lembaga yang cocok. Kamu bisa mengunggah beberapa file sekaligus, misalnya dari bank atau rekening yang berbeda.</p>

          <div
            className={'zona' + (seret ? ' zona-aktif' : '')}
            onDragOver={(e) => { e.preventDefault(); setSeret(true) }}
            onDragLeave={() => setSeret(false)}
            onDrop={(e) => { e.preventDefault(); setSeret(false); tambahFile([...e.dataTransfer.files]) }}
          >
            <svg aria-hidden="true" width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#1a56db" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 16V4" /><path d="M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
            </svg>
            <p className="zona-judul">Seret mutasi PDF atau CSV ke sini</p>
            <p className="redup">Boleh lebih dari satu file, dari bank atau rekening yang berbeda.</p>
            <p className="redup">atau</p>
            <input ref={input} id="file" type="file" accept=".pdf,.csv,application/pdf,text/csv" multiple hidden onChange={(e) => { tambahFile([...e.target.files]); e.target.value = '' }} />
            <div className="baris-tombol tengah">
              <button className="tombol tombol-biru" onClick={() => input.current.click()} disabled={sibuk || kuotaHabis}>{antrean.length ? 'Tambah file' : 'Pilih file'}</button>
              <button className="tombol tombol-garis" onClick={pakaiContoh} disabled={sibuk}>Coba dengan data contoh</button>
            </div>
            {coba && <p className="redup catatan-kuota">Data contoh tidak memakai jatah cek pertama gratis.</p>}
            {sibuk && <p className="redup" role="status">{langkah || 'Membaca transaksi di file...'}</p>}
            {kuotaHabis && <button className="tombol tombol-oranye" onClick={() => gantiPaket('pro')}>Cek Layak, Rp25.000</button>}
          </div>

          {antrean.length > 0 && (
            <section className="antrean" aria-labelledby="judul-antrean">
              <h2 id="judul-antrean">File yang akan dianalisis ({antrean.length})</h2>
              <ul>
                {antrean.map((f, i) => (
                  <li key={`${f.name}-${f.size}-${f.lastModified}`}>
                    <span className="antrean-nama">{f.name}</span>
                    <span className="redup">{f.size < 1048576 ? `${Math.max(1, Math.round(f.size / 1024))} KB` : `${(f.size / 1048576).toFixed(1).replace('.', ',')} MB`}</span>
                    <button type="button" className="tombol tombol-garis kecil" aria-label={`Hapus ${f.name} dari daftar`} disabled={sibuk} onClick={() => setAntrean(antrean.filter((_, j) => j !== i))}>Hapus</button>
                  </li>
                ))}
              </ul>
              <p className="redup">Satu cek memuat semua file di daftar ini. Transfer antar rekeningmu sendiri dikenali dan tidak dihitung sebagai pendapatan.</p>
              <button type="button" className="tombol tombol-oranye" onClick={analisis} disabled={sibuk}>{sibuk ? 'Membaca...' : `Analisis ${antrean.length} file`}</button>
            </section>
          )}

          {galat && <p className="galat" role="alert">{galat}</p>}

          <div className="info-baris">
            <div>
              <h3>Format yang didukung</h3>
              <p>PDF mutasi yang teksnya bisa diseleksi, atau CSV hasil unduhan internet banking. Layakin mengenali tanggal, keterangan, nominal, debit, dan kredit secara lokal. Satu cek bisa memuat sampai 12 file. Periksa transaksinya setelah impor; PDF hasil pindai belum didukung.</p>
              <a href="./contoh-mutasi.pdf" download>Unduh PDF contoh (data ilustrasi)</a>
            </div>
            <div>
              <h3>Datamu tetap di perangkatmu</h3>
              <p>File dibaca langsung di browser ini. Tidak ada data yang dikirim ke server.</p>
            </div>
          </div>
        </main>
      )}
    </div>
  )
}
