import { useRef, useState } from 'react'
import Logo from './Logo.jsx'
import Hasil from './Hasil.jsx'
import { bacaCsv } from '../lib/parse.js'
import { tebakKategori } from '../lib/kategori.js'
import { kunciBulan } from '../lib/format.js'

const simpan = (k, v) => { try { localStorage.setItem(k, v) } catch {} }
const ambil = (k, d) => { try { return localStorage.getItem(k) ?? d } catch { return d } }

// Mode coba: hanya 3 bulan terakhir yang dihitung.
// Saldo awal ikut digeser ke awal periode yang dipotong supaya laporan tetap nyambung.
function potongTigaBulan(transaksi, info = {}) {
  const bulan = [...new Set(transaksi.map((t) => kunciBulan(t.tanggal)))].sort().slice(-3)
  const dipotong = transaksi.filter((t) => bulan.includes(kunciBulan(t.tanggal)))
  let saldoAwal = info.saldoAwal
  if (saldoAwal != null) {
    const sebelum = transaksi.filter((t) => !bulan.includes(kunciBulan(t.tanggal)))
    saldoAwal += sebelum.reduce((s, t) => s + (t.arah === 'masuk' ? t.nominal : -t.nominal), 0)
  }
  return { transaksi: dipotong, info: { ...info, saldoAwal } }
}

export default function Aplikasi() {
  const [mentah, setMentah] = useState(null)
  const [galat, setGalat] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const [seret, setSeret] = useState(false)
  const [paket, setPaket] = useState(ambil('layakin-paket', 'coba'))
  const [jumlahBerkas, setJumlahBerkas] = useState(Number(ambil('layakin-berkas', '0')))
  const input = useRef(null)

  const coba = paket === 'coba'
  const kuotaHabis = coba && jumlahBerkas >= 1

  const gantiPaket = (p) => { setPaket(p); simpan('layakin-paket', p) }

  const olah = (teks, nama, hitungKuota = true) => {
    try {
      const { transaksi, dilewati, info } = bacaCsv(teks)
      setMentah({ nama, dilewati, info, transaksi: transaksi.map((t) => ({ ...t, kategori: tebakKategori(t) })) })
      if (hitungKuota) {
        const n = jumlahBerkas + 1
        setJumlahBerkas(n)
        simpan('layakin-berkas', String(n))
      }
      setGalat('')
      window.scrollTo(0, 0)
    } catch (e) {
      setGalat(e.message || 'File tidak bisa dibaca.')
    }
  }

  const bacaFile = async (file) => {
    if (!file) return
    if (kuotaHabis) return setGalat('Masa coba hanya untuk 1 berkas. Pindah ke Pro untuk membuat berkas lain.')
    if (!/\.(csv|txt)$/i.test(file.name)) {
      setGalat('Untuk saat ini hanya file CSV yang didukung. Unduh mutasi dari internet banking dalam format CSV, atau simpan Excel sebagai CSV.')
      return
    }
    setSibuk(true)
    olah(await file.text(), file.name)
    setSibuk(false)
  }

  const pakaiContoh = async () => {
    setSibuk(true)
    try {
      const r = await fetch('./contoh-mutasi.csv')
      olah(await r.text(), 'contoh-mutasi.csv', false)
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

  const data = mentah && (coba
    ? { ...mentah, ...potongTigaBulan(mentah.transaksi, mentah.info), transaksiPenuh: mentah.transaksi }
    : { ...mentah, transaksiPenuh: mentah.transaksi })
  const setData = (d) => {
    if (d === null) return setMentah(null)
    // perubahan kategori dari halaman hasil diteruskan ke data mentah
    const map = new Map(d.transaksi.map((t) => [t.id, t.kategori]))
    setMentah({ ...mentah, transaksi: mentah.transaksi.map((t) => (map.has(t.id) ? { ...t, kategori: map.get(t.id) } : t)) })
  }

  return (
    <div className="app">
      <header className="app-nav tanpa-cetak">
        <div className="wadah nav">
          <Logo href="#top" />
          <nav aria-label="Navigasi aplikasi">
            <div className="paket" role="group" aria-label="Simulasi paket">
              <button className={coba ? 'aktif' : ''} onClick={() => gantiPaket('coba')}>Coba gratis</button>
              <button className={!coba ? 'aktif' : ''} onClick={() => gantiPaket('pro')}>Pro</button>
            </div>
            <a href="#top">Kembali ke beranda</a>
          </nav>
        </div>
      </header>

      {coba && (
        <div className="pita-coba tanpa-cetak">
          <div className="wadah pita-isi">
            <span>
              <b>Masa coba gratis 14 hari.</b> Batasannya: 1 berkas, hanya 3 bulan terakhir yang dihitung, dan berkas bertanda DRAF sehingga belum bisa dibawa ke bank.
              {kuotaHabis && ' Kuota berkas sudah terpakai.'}
            </span>
            {jumlahBerkas > 0 && <button type="button" className="tautan-kuota" onClick={resetKuota}>Reset kuota coba</button>}
          </div>
        </div>
      )}

      {data ? (
        <Hasil data={data} setData={setData} coba={coba} kuotaHabis={kuotaHabis} kePro={() => gantiPaket('pro')} />
      ) : (
        <main className="wadah unggah">
          <h1>Unggah riwayat QRIS atau mutasi rekening</h1>
          <p className="sub">Layakin membaca transaksinya, lalu menyusun laporan laba rugi, arus kas, skor kesiapan kredit, dan rekomendasi lembaga yang cocok.</p>

          <div
            className={'zona' + (seret ? ' zona-aktif' : '')}
            onDragOver={(e) => { e.preventDefault(); setSeret(true) }}
            onDragLeave={() => setSeret(false)}
            onDrop={(e) => { e.preventDefault(); setSeret(false); bacaFile(e.dataTransfer.files[0]) }}
          >
            <svg aria-hidden="true" width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#1a56db" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 16V4" /><path d="M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
            </svg>
            <p className="zona-judul">Seret file CSV ke sini</p>
            <p className="redup">atau</p>
            <input ref={input} id="file" type="file" accept=".csv,.txt,text/csv" hidden onChange={(e) => { bacaFile(e.target.files[0]); e.target.value = '' }} />
            <div className="baris-tombol tengah">
              <button className="tombol tombol-biru" onClick={() => input.current.click()} disabled={sibuk || kuotaHabis}>Pilih file</button>
              <button className="tombol tombol-garis" onClick={pakaiContoh} disabled={sibuk}>Coba dengan data contoh</button>
            </div>
            {coba && <p className="redup catatan-kuota">Data contoh tidak memakai kuota coba.</p>}
            {sibuk && <p className="redup">Membaca file...</p>}
            {kuotaHabis && <button className="tombol tombol-oranye" onClick={() => gantiPaket('pro')}>Pindah ke Pro</button>}
          </div>

          {galat && <p className="galat" role="alert">{galat}</p>}

          <div className="info-baris">
            <div>
              <h3>Format yang didukung</h3>
              <p>File CSV dengan kolom tanggal, keterangan, dan nominal. Bisa satu kolom nominal, atau kolom debit dan kredit terpisah.</p>
              <a href="./contoh-mutasi.csv" download>Unduh contoh file CSV</a>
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
