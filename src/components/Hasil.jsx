import { useEffect, useMemo, useRef, useState } from 'react'
import Meter from './Meter.jsx'
import Berkas from './Berkas.jsx'
import BedaPaket from './BedaPaket.jsx'
import { PROFIL_CONTOH, PROFIL_KOSONG, DOKUMEN, BIDANG_USAHA, WAJIB_BIDANG, LABEL_ASET, sesuaikanBidang, labaRugi, posisiKeuangan, limaC } from '../lib/berkas.js'
import { isiOtomatis } from '../lib/otomatis.js'
import { susunLaporan } from '../lib/laporan.js'
import { hitungSkor } from '../lib/skor.js'
import { pilihanKategori } from '../lib/kategori.js'
import { nilaiLembaga, URUTAN, KOLEKTIBILITAS } from '../lib/lembaga.js'
import { Batang } from './Grafik.jsx'
import { ambilForm, simpanForm } from '../lib/simpan.js'
import { rupiah, angka, labelBulan, tanggalPendek, bacaUangInput, formatUangInput } from '../lib/format.js'

const PER_HALAMAN = 25

// Menyesuaikan pratinjau A4 (210mm) dengan lebar layar. Tidak dipakai saat cetak.
function PratinjauBerkas({ children }) {
  const luar = useRef(null)
  const isi = useRef(null)
  const [ukuran, setUkuran] = useState({ skala: 1, geser: 0, tinggi: null })

  useEffect(() => {
    const el = luar.current
    const konten = isi.current
    if (!el || !konten) return
    const ukur = () => {
      const lebar = el.clientWidth
      const asli = konten.scrollWidth || 1
      const skala = Math.min(1, lebar / asli)
      setUkuran({
        skala,
        geser: Math.max(0, (lebar - asli * skala) / 2),
        tinggi: konten.scrollHeight * skala,
      })
    }
    ukur()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(ukur)
    ro.observe(el)
    ro.observe(konten)
    return () => ro.disconnect()
  }, [])

  return (
    <div className="pratinjau-skala" ref={luar} style={ukuran.tinggi ? { height: ukuran.tinggi } : undefined}>
      <div className="pratinjau-isi" ref={isi} style={{ transform: `translateX(${ukuran.geser}px) scale(${ukuran.skala})` }}>
        {children}
      </div>
    </div>
  )
}

function Terkunci({ id, judul, isi, kePro }) {
  return (
    <section className="panel terkunci tanpa-cetak" id={id}>
      <h2>
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
        {judul}<span className="sr"> (terkunci)</span>
      </h2>
      <p className="redup">{isi}</p>
      <button type="button" className="tombol tombol-oranye" onClick={kePro}>Buka dengan Cek Layak, Rp25.000</button>
    </section>
  )
}

export default function Hasil({ data, setData, coba, kuotaHabis, kePro }) {
  const contoh = data.nama === 'Data contoh'
  const [tab, setTab] = useState('analisis')
  const [formAwal] = useState(ambilForm)
  const [oto] = useState(() => {
    const l = susunLaporan(data.transaksi)
    return isiOtomatis(data, l, labaRugi(l))
  })
  const [p, setP] = useState(() => {
    const dasar = sesuaikanBidang({ ...PROFIL_KOSONG, ...oto.nilai, ...(contoh ? PROFIL_CONTOH : {}) })
    return formAwal?.p ? { ...dasar, ...formAwal.p } : dasar
  })
  const [diubah, setDiubah] = useState(() => formAwal?.diubah || {})
  const ubahP = (k) => (e) => { setP({ ...p, [k]: e.target.value }); setDiubah({ ...diubah, [k]: true }) }
  const ubahUang = (k) => (e) => { setP({ ...p, [k]: bacaUangInput(e.target.value) }); setDiubah({ ...diubah, [k]: true }) }
  const uang = (k) => ({ inputMode: 'numeric', value: formatUangInput(p[k]), onChange: ubahUang(k) })
  const Oto = ({ k }) => (oto.asal[k] && !diubah[k] ? <small className="oto">{oto.asal[k]}</small> : null)
  const jumlahOto = Object.keys(oto.nilai).length
  const wajibAset = WAJIB_BIDANG[p.jenis] || {}
  const asetOpsional = Object.keys(LABEL_ASET).filter((k) => !wajibAset[k])
  const kurang = [
    ...(!p.jenis ? ['bidang usaha'] : []),
    ...(p.utangBank === '' ? ['sisa pinjaman'] : []),
    ...Object.entries(wajibAset).filter(([k]) => p[k] === '').map(([, l]) => l.split(' (')[0].toLowerCase()),
  ]
  const kolomAset = (k, label, wajib) => (
    <label key={k}><span>{label}{wajib && <span className="wajib">wajib</span>}</span>
      <input {...uang(k)} className={wajib && p[k] === '' ? 'kosong' : ''} /><Oto k={k} />
    </label>
  )
  const [dokumen, setDokumen] = useState(() => formAwal?.dokumen ?? (contoh ? { ktp: true, kk: true, izin: true, npwp: true, foto: true } : {}))
  const [halaman, setHalaman] = useState(0)
  const lap = useMemo(() => susunLaporan(data.transaksi), [data.transaksi])
  const skor = useMemo(() => hitungSkor(lap), [lap])
  const [ideb, setIdeb] = useState(() => formAwal?.ideb ?? null)
  const [kol, setKol] = useState(() => formAwal?.kol ?? '')
  const [urutan, setUrutan] = useState('cocok')
  const [buka, setBuka] = useState(null)
  const [caraSlik, setCaraSlik] = useState(() => formAwal?.caraSlik || 'langsung')
  const [nik, setNik] = useState('')
  const [namaKtp, setNamaKtp] = useState('')
  const [izin, setIzin] = useState(false)
  const [skenario, setSkenario] = useState('1')
  const [mengecek, setMengecek] = useState(false)
  const [galatCek, setGalatCek] = useState('')
  const [hasilCek, setHasilCek] = useState(() => formAwal?.hasilCek ?? null)
  const [cari, setCari] = useState('')
  const [saring, setSaring] = useState('semua')
  const [pilih, setPilih] = useState(() => new Set())
  const [kategoriMassal, setKategoriMassal] = useState('')
  const [konfirmasi, setKonfirmasi] = useState(null) // null | 'unggah' | 'hapus'
  const [konfirmasiCetak, setKonfirmasiCetak] = useState(false)
  const [cetakSetelahTab, setCetakSetelahTab] = useState(false)

  useEffect(() => {
    simpanForm({ p, diubah, dokumen, ideb, kol, caraSlik, hasilCek })
  }, [p, diubah, dokumen, ideb, kol, caraSlik, hasilCek])
  useEffect(() => {
    if (!konfirmasi && !konfirmasiCetak) return
    const tutup = (e) => { if (e.key === 'Escape') { setKonfirmasi(null); setKonfirmasiCetak(false) } }
    window.addEventListener('keydown', tutup)
    return () => window.removeEventListener('keydown', tutup)
  }, [konfirmasi, konfirmasiCetak])
  useEffect(() => {
    if (!cetakSetelahTab || tab !== 'berkas') return
    setCetakSetelahTab(false)
    window.requestAnimationFrame(() => window.print())
  }, [cetakSetelahTab, tab])
  const cekLangsung = (e) => {
    e.preventDefault()
    if (nik.length !== 16) return setGalatCek('NIK harus 16 digit.')
    if (!namaKtp.trim()) return setGalatCek('Nama sesuai KTP belum diisi.')
    if (!izin) return setGalatCek('Centang izin pengecekan dulu.')
    setGalatCek('')
    setMengecek(true)
    setTimeout(() => {
      const k = Number(skenario)
      setHasilCek({ kol: k, aktif: k === 0 ? 0 : k === 5 ? 2 : 1, waktu: new Date().toLocaleDateString('id-ID') })
      setNik(''); setNamaKtp(''); setIzin(false); setMengecek(false)
    }, 1500)
  }
  const slik = caraSlik === 'langsung' ? (hasilCek ? hasilCek.kol : null) : ideb && kol !== '' ? Number(kol) : null
  const lembagaDasar = useMemo(() => nilaiLembaga(skor, lap, slik), [skor, lap, slik])
  const lembaga = useMemo(() => [...lembagaDasar].sort(URUTAN[urutan].fn), [lembagaDasar, urutan])
  const lr = useMemo(() => labaRugi(lap), [lap])
  const pk = useMemo(() => posisiKeuangan(p, lap), [p, lap])
  const c5 = useMemo(() => limaC({ p, lap, lr, pk, slik }), [p, lap, lr, pk, slik])
  const validasiPinjaman = {
    plafon: p.plafon !== '' && (!Number.isFinite(Number(p.plafon)) || Number(p.plafon) <= 0) ? 'Masukkan jumlah pinjaman lebih dari Rp0.' : '',
    bunga: p.bunga !== '' && (!Number.isFinite(Number(p.bunga)) || Number(p.bunga) < 0 || Number(p.bunga) > 100) ? 'Bunga harus di antara 0% dan 100% per tahun.' : '',
  }
  const slikInfo = {
    kol: slik,
    sumber: caraSlik === 'langsung' ? 'cek langsung lewat bank mitra (simulasi)' : `iDeb diunggah pemilik (${ideb || '-'})`,
    waktu: caraSlik === 'langsung' && hasilCek ? hasilCek.waktu : new Date().toLocaleDateString('id-ID'),
  }

  const ubahKategori = (id, kategori) =>
    setData({ ...data, transaksi: data.transaksi.map((t) => (t.id === id ? { ...t, kategori, yakin: true, diubah: true } : t)) })

  const perluDicek = data.transaksi.filter((t) => t.yakin === false).length
  const sudahDiubah = data.transaksi.filter((t) => t.diubah).length
  const kueri = cari.trim().toLowerCase()
  const terfilter = data.transaksi.filter((t) => {
    if (saring === 'perlu' && t.yakin !== false) return false
    if (saring === 'diubah' && !t.diubah) return false
    if (kueri && !(t.keterangan || '').toLowerCase().includes(kueri)) return false
    return true
  })
  const jumlahHalaman = Math.max(1, Math.ceil(terfilter.length / PER_HALAMAN))
  const halamanAman = Math.min(halaman, jumlahHalaman - 1)
  const tampil = terfilter.slice(halamanAman * PER_HALAMAN, (halamanAman + 1) * PER_HALAMAN)
  const semuaHalaman = tampil.length > 0 && tampil.every((t) => pilih.has(t.id))
  const terpilih = data.transaksi.filter((t) => pilih.has(t.id))
  const arahTerpilih = new Set(terpilih.map((t) => t.arah))
  const campurArah = arahTerpilih.size > 1
  const opsiMassal = campurArah ? [] : pilihanKategori(arahTerpilih.values().next().value || 'keluar')

  useEffect(() => {
    setHalaman(0)
  }, [cari, saring])
  useEffect(() => {
    if (halaman > jumlahHalaman - 1) setHalaman(jumlahHalaman - 1)
  }, [halaman, jumlahHalaman])

  const togglePilih = (id) =>
    setPilih((lama) => {
      const baru = new Set(lama)
      if (baru.has(id)) baru.delete(id)
      else baru.add(id)
      return baru
    })

  const toggleHalaman = () =>
    setPilih((lama) => {
      const baru = new Set(lama)
      if (semuaHalaman) tampil.forEach((t) => baru.delete(t.id))
      else tampil.forEach((t) => baru.add(t.id))
      return baru
    })

  const terapkanMassal = () => {
    if (!kategoriMassal || campurArah || !terpilih.length) return
    const id = new Set(terpilih.map((t) => t.id))
    setData({
      ...data,
      transaksi: data.transaksi.map((t) => (id.has(t.id) ? { ...t, kategori: kategoriMassal, yakin: true, diubah: true } : t)),
    })
    setPilih(new Set())
    setKategoriMassal('')
  }

  const unduh = () => {
    if (perluDicek > 0) setKonfirmasiCetak(true)
    else { setTab('berkas'); setCetakSetelahTab(true) }
  }

  const banyakFile = data.berkas?.length > 1
  const sumberLabel = banyakFile ? `${data.berkas.length} file mutasi (${data.berkas.map((b) => b.nama).join(', ')})` : `file ${data.nama}`
  const samarkan = (r) => (r ? `••••${r.slice(-4)}` : 'Tidak terbaca')
  const tgl = (s) => tanggalPendek(new Date(`${s}T00:00:00`))

  const kelasStatus = skor.total >= 75 ? 'siap' : skor.total >= 50 ? 'hampir' : 'belum'
  const kelasTampil = kelasStatus
  const labelStatus = skor.status

  return (
    <main className="wadah hasil">
      <div className="hasil-kepala">
        <div>
          <p className="label-kecil">Berkas kesiapan kredit</p>
          <label className="sr" htmlFor="usaha">Nama usaha</label>
          <input id="usaha" className="input-usaha" placeholder="Tulis nama usahamu" value={p.usaha} onChange={ubahP('usaha')} />
          <p className="redup">
            Periode {tanggalPendek(lap.awal)} sampai {tanggalPendek(lap.akhir)}. {angka(lap.jumlah)} transaksi dari {data.nama}.
            {data.dilewati > 0 && ` ${data.dilewati} baris dilewati karena tidak terbaca.`}
          </p>
          {coba && <p className="catatan">Cek pertama gratis: rekomendasi lembaga, transaksi, dan berkas lengkap terkunci sampai Cek Layak.</p>}
        </div>
        <div className="baris-tombol tanpa-cetak">
          {coba
            ? <button className="tombol tombol-oranye" onClick={kePro}>Buka hasil lengkap, Rp25.000</button>
            : <button className="tombol tombol-biru" onClick={unduh}>Cetak / Simpan PDF</button>}
          {!kuotaHabis && <button className="tombol tombol-garis" onClick={() => setKonfirmasi('unggah')}>Unggah file lain</button>}
          <button className="tombol tombol-hapus" onClick={() => setKonfirmasi('hapus')}>Hapus data saya</button>
        </div>
      </div>

      {coba && (
        <details className="beda-lipat tanpa-cetak">
          <summary>Apa saja yang terkunci di cek pertama gratis?</summary>
          <BedaPaket sembunyikanJudul />
        </details>
      )}

      <div className="tab-utama tanpa-cetak" role="tablist" aria-label="Bagian hasil">
        <button id="tab-analisis" role="tab" aria-controls="panel-analisis" tabIndex={tab === 'analisis' ? 0 : -1} aria-selected={tab === 'analisis'} className={tab === 'analisis' ? 'aktif' : ''} onClick={() => setTab('analisis')}>Analisis dan data</button>
        <button id="tab-berkas" role="tab" aria-controls="panel-berkas" tabIndex={tab === 'berkas' ? 0 : -1} aria-selected={tab === 'berkas'} className={tab === 'berkas' ? 'aktif' : ''} onClick={() => { setTab('berkas'); window.scrollTo(0, 0) }}>Berkas untuk bank</button>
      </div>

      <div id="panel-berkas" role="tabpanel" aria-labelledby="tab-berkas" hidden={tab !== 'berkas'} className={'pratinjau' + (tab === 'berkas' ? ' tampil' : '')}>
        {tab === 'berkas' && kurang.length > 0 && <p className="galat tanpa-cetak" role="alert">Data wajib belum lengkap: {kurang.join(', ')}. Lengkapi dulu di tab "Analisis dan data" supaya berkas siap dibawa ke bank.</p>}
        {tab === 'berkas' && <p className="pratinjau-info tanpa-cetak">{coba ? 'Pratinjau 2 dari 8 halaman. Cetak dan simpan PDF terbuka di Cek Layak.' : 'Pratinjau berkas A4, 8 halaman. Pilih “Cetak / Simpan PDF”, lalu pilih “Simpan sebagai PDF”.'}</p>}
        <PratinjauBerkas>
          <Berkas p={p} lap={lap} lr={lr} pk={pk} c5={c5} skor={skor} slik={slikInfo} dokumen={dokumen} sumber={sumberLabel} coba={coba} perluDicek={perluDicek} />
        </PratinjauBerkas>
        {tab === 'berkas' && coba && (
          <Terkunci
            judul="Halaman 3 sampai 8 berkas"
            isi="Laporan laba rugi, posisi keuangan, arus kas, kemampuan bayar dan riwayat kredit, catatan, serta kelengkapan dokumen disusun setelah Cek Layak dibuka."
            kePro={kePro}
          />
        )}
      </div>

      <div id="panel-analisis" role="tabpanel" aria-labelledby="tab-analisis" hidden={tab !== 'analisis'} className={'analisis tanpa-cetak' + (tab === 'analisis' ? '' : ' sembunyi')}>
      {banyakFile && (
        <section className="panel tanpa-cetak" id="sumber">
          <h2>Sumber data</h2>
          <p className="redup">{data.berkas.length} file digabung dalam satu analisis.</p>
          <div className="gulir">
            <table className="tabel tabel-sumber">
              <thead><tr><th scope="col">File</th><th scope="col">Rekening</th><th scope="col">Periode</th><th scope="col" className="angka">Transaksi</th></tr></thead>
              <tbody>
                {data.berkas.map((b) => (
                  <tr key={b.nama + b.awal}>
                    <td>{b.nama}</td>
                    <td>{samarkan(b.rekening)}</td>
                    <td>{tgl(b.awal)} sampai {tgl(b.akhir)}</td>
                    <td className="angka">{angka(b.jumlah)}{b.ganda > 0 && <small> ({b.ganda} ganda dibuang)</small>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.transfer > 0 && <p className="catatan">{data.transfer} pasang transfer antar rekeningmu sendiri terdeteksi. Keduanya tidak dihitung sebagai pendapatan atau beban. Kalau ada yang keliru, ubah kategorinya di daftar Transaksi.</p>}
          {data.berkas.some((b) => b.ganda > 0) && <p className="catatan">Transaksi yang sama di periode yang tumpang tindih pada rekening yang sama hanya dihitung sekali.</p>}
        </section>
      )}

      <section className="ringkas">
        <div className="kotak"><span>Pendapatan usaha</span><b>{rupiah(lap.totalPendapatan)}</b></div>
        <div className="kotak"><span>Beban usaha</span><b>{rupiah(lap.totalBeban)}</b></div>
        <div className="kotak kotak-navy"><span>Laba bersih</span><b>{rupiah(lr.labaBersih)}</b></div>
        <div className="kotak"><span>Margin laba</span><b>{Math.round(lap.margin * 100)}%</b></div>
      </section>

      <section className="panel skor-panel">
        <div className="skor-kiri">
          <Meter nilai={skor.total} />
          <span className={'lencana lencana-' + kelasTampil}>{labelStatus}</span>
          <p className="catatan">Skor ini perkiraan dari aturan sederhana versi prototype. Bukan skor kredit resmi bank, OJK, atau SLIK.</p>
        </div>
        <div className="skor-kanan">
          <h2>Skor kesiapan kredit</h2>
          {skor.komponen.map((k) => (
            <div className="komponen" key={k.nama}>
              <div className="komponen-atas"><span>{k.nama}</span><b>{k.nilai} / {k.maks}</b></div>
              <div className="jalur"><i style={{ width: `${(k.nilai / k.maks) * 100}%` }} /></div>
              <small>{k.catatan}</small>
            </div>
          ))}
          {skor.saran.length > 0 && (
            <div className="saran">
              <h3>Yang bisa diperbaiki</h3>
              <ul>{skor.saran.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          )}
        </div>
      </section>


      <section className="panel" id="slik">
        <h2>Riwayat kredit (BI Checking / SLIK OJK)</h2>
        <div className="tab-slik tanpa-cetak" role="tablist" aria-label="Cara melihat riwayat kredit">
          <button id="tab-slik-langsung" role="tab" aria-controls="panel-slik-langsung" tabIndex={caraSlik === 'langsung' ? 0 : -1} aria-selected={caraSlik === 'langsung'} className={caraSlik === 'langsung' ? 'aktif' : ''} onClick={() => setCaraSlik('langsung')}>Cek langsung</button>
          <button id="tab-slik-ideb" role="tab" aria-controls="panel-slik-ideb" tabIndex={caraSlik === 'ideb' ? 0 : -1} aria-selected={caraSlik === 'ideb'} className={caraSlik === 'ideb' ? 'aktif' : ''} onClick={() => setCaraSlik('ideb')}>Unggah iDeb sendiri</button>
        </div>

        <div id="panel-slik-langsung" role="tabpanel" aria-labelledby="tab-slik-langsung" hidden={caraSlik !== 'langsung'}>
        {caraSlik === 'langsung' && (
          hasilCek ? (
            <div className="hasil-cek">
              <div className="hasil-cek-atas">
                <div><span>Status pembayaran terburuk</span><b>{KOLEKTIBILITAS.find((k) => k.nilai === hasilCek.kol).label}</b></div>
                <div><span>Pinjaman aktif</span><b>{hasilCek.aktif}</b></div>
                <div><span>Dicek</span><b>{hasilCek.waktu}</b></div>
              </div>
              <p className="catatan">NIK tidak disimpan dan sudah dihapus dari halaman ini setelah pengecekan. Yang dipakai hanya status pembayarannya.</p>
              <button className="tombol tombol-garis kecil tanpa-cetak" onClick={() => setHasilCek(null)}>Cek ulang</button>
            </div>
          ) : (
            <form className="form-cek tanpa-cetak" onSubmit={cekLangsung}>
              <p className="redup">Pengecekan dilakukan lewat bank mitra Layakin yang terdaftar sebagai pelapor SLIK OJK, dengan izin kamu. Data tidak disimpan.</p>
              <div className="form-baris">
                <label>NIK sesuai KTP<input inputMode="numeric" maxLength="16" value={nik} onChange={(e) => { setNik(e.target.value.replace(/\D/g, '')); setGalatCek('') }} placeholder="16 digit" /></label>
                <label>Nama sesuai KTP<input value={namaKtp} onChange={(e) => setNamaKtp(e.target.value)} placeholder="Nama lengkap" /></label>
              </div>
              <label className="centang"><input type="checkbox" checked={izin} onChange={(e) => setIzin(e.target.checked)} /> Saya mengizinkan bank mitra Layakin mengecek riwayat kredit saya di SLIK OJK untuk berkas ini.</label>
              <details className="demo">
                <summary>Pengaturan demo</summary>
                <label>Hasil simulasi<select value={skenario} onChange={(e) => setSkenario(e.target.value)}>
                  <option value="1">Lancar</option><option value="0">Belum pernah pinjam</option><option value="2">Pernah telat bayar</option><option value="5">Macet</option>
                </select></label>
              </details>
              {galatCek && <p className="galat" role="alert">{galatCek}</p>}
              <button className="tombol tombol-biru" type="submit" disabled={mengecek}>{mengecek ? 'Mengecek...' : 'Cek sekarang'}</button>
            </form>
          )
        )}
        </div>

        <div id="panel-slik-ideb" role="tabpanel" aria-labelledby="tab-slik-ideb" hidden={caraSlik !== 'ideb'}>
        {caraSlik === 'ideb' && (
          <>
            <p className="redup">Bisa juga minta iDeb sendiri secara gratis di <a href="https://idebku.ojk.go.id" target="_blank" rel="noreferrer">idebku.ojk.go.id</a>. Hasilnya dikirim ke email paling lambat 1 hari kerja. Setelah itu unggah file iDeb di sini.</p>
            <div className="slik-baris tanpa-cetak">
              <label className="tombol tombol-garis">
                {ideb ? 'Ganti file iDeb' : 'Unggah file iDeb (PDF)'}
                <input type="file" accept=".pdf,application/pdf" hidden onChange={(e) => { const f = e.target.files[0]; if (f) setIdeb(f.name); e.target.value = '' }} />
              </label>
              {ideb && (
                <div className="slik-isi">
                  <label htmlFor="kol">Status pembayaran paling buruk di iDeb</label>
                  <select id="kol" value={kol} onChange={(e) => setKol(e.target.value)}>
                    <option value="">Pilih sesuai isi iDeb</option>
                    {KOLEKTIBILITAS.map((k) => <option key={k.nilai} value={k.nilai}>{k.label}</option>)}
                  </select>
                </div>
              )}
            </div>
            {ideb && <p className="catatan">File: {ideb}. Untuk versi prototype, status pembayaran dipilih manual sesuai isi iDeb.</p>}
          </>
        )}
        </div>

        <details className="glosarium"><summary>Glosarium SLIK</summary><p><b>SLIK</b> adalah Sistem Layanan Informasi Keuangan OJK. <b>iDeb</b> adalah Informasi Debitur yang dapat diminta pemilik data melalui iDebKu. <b>Kol 1–5</b> menunjukkan kualitas pembayaran, dari lancar sampai macet. Data prototype ini tidak terhubung langsung ke SLIK.</p></details>
        <p className="catatan">Prototype: hasil cek langsung masih simulasi, belum tersambung ke sistem bank.</p>
      </section>

      {coba ? (
        <Terkunci
          id="rekomendasi"
          judul="Rekomendasi lembaga"
          isi={`Layakin sudah menilai kecocokan usahamu dengan ${lembaga.length} lembaga. Skor tiap lembaga, plafon, bunga, dan syarat yang belum terpenuhi terbuka di Cek Layak.`}
          kePro={kePro}
        />
      ) : (
      <section className="panel" id="rekomendasi">
        <div className="rek-kepala">
          <div>
            <h2>Rekomendasi lembaga</h2>
            <p className="redup">Tiap lembaga menilai dengan bobot berbeda, jadi skornya bisa beda dengan skor umum di atas.</p>
          </div>
          <div className="urut tanpa-cetak">
            <label htmlFor="urut">Urutkan</label>
            <select id="urut" value={urutan} onChange={(e) => setUrutan(e.target.value)}>
              {Object.entries(URUTAN).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
        </div>
        <div className="rek-daftar">
          {lembaga.map((l) => (
            <div className={'rek-kartu rek-' + l.peringkat} key={l.id}>
              <button className="rek-atas" onClick={() => setBuka(buka === l.id ? null : l.id)} aria-expanded={buka === l.id} aria-controls={`detail-${l.id}`}>
                <div className="rek-nama"><b>{l.nama}</b><span>{l.produk}</span></div>
                <div className="rek-angka"><span>Skor</span><b>{l.skorL}</b></div>
                <div className="rek-angka"><span>Plafon</span><b>s.d. Rp{l.plafon} jt</b></div>
                <div className="rek-angka"><span>Bunga</span><b>{l.bunga}%/thn</b></div>
                <span className="rek-status">{l.status}</span>
              </button>
              <div className="rek-detail" id={`detail-${l.id}`} hidden={buka !== l.id}>
                  <p><b>Cara lembaga ini menilai:</b> paling mementingkan {l.utama.join(' dan ')}.</p>
                  <ul>
                    {l.syarat.map((s) => (
                      <li key={s.teks} className={'syarat-' + s.status}>
                        <span>{s.status === 'ya' ? 'Terpenuhi' : s.status === 'tidak' ? 'Belum' : 'Belum dicek'}</span>
                        {s.teks} <em>({s.detail})</em>
                      </li>
                    ))}
                  </ul>
                  {l.catatan && <p className="redup">{l.catatan}</p>}
              </div>
            </div>
          ))}
        </div>
        <p className="catatan">Klik nama lembaga untuk melihat cara penilaiannya. Bobot, plafon, dan bunga di sini adalah contoh untuk prototype, bukan syarat atau penawaran resmi. Di versi nyata, lembaga mitra mengisi sendiri bobot dan syaratnya.</p>
      </section>
      )}

      <section className="panel" id="pelengkap">
        <h2>Data pelengkap berkas</h2>
        <p className="redup">{jumlahOto} kolom sudah terisi otomatis dari file (ditandai keterangan biru). Sisanya perlu kamu isi karena tidak tercatat di mutasi.{contoh ? ' Untuk data contoh, sisanya sudah diisi contoh.' : ''}</p>
        <div className="isian">
          <fieldset>
            <legend>Profil usaha</legend>
            <label>Nama pemilik<input value={p.pemilik} onChange={ubahP('pemilik')} /><Oto k="pemilik" /></label>
            <label className="lebar2">Bidang usaha<select value={p.jenis} onChange={(e) => setP(sesuaikanBidang({ ...p, jenis: e.target.value }, diubah))}><option value="">Pilih bidang usaha</option>{BIDANG_USAHA.map((b) => <option key={b}>{b}</option>)}</select></label>
            <label className="penuh">Alamat usaha<input value={p.alamat} onChange={ubahP('alamat')} /><Oto k="alamat" /></label>
            <label>Berdiri sejak (tahun)<input inputMode="numeric" value={p.sejak} onChange={ubahP('sejak')} /></label>
            <label>Jumlah karyawan<input inputMode="numeric" value={p.karyawan} onChange={ubahP('karyawan')} /></label>
            <label>Legalitas<input value={p.legalitas} onChange={ubahP('legalitas')} placeholder="NIB, IUMK, atau SKU" /></label>
            <label>NPWP<input value={p.npwp} onChange={ubahP('npwp')} placeholder="Ada / Belum" /></label>
          </fieldset>
          <fieldset>
            <legend>Rencana pinjaman</legend>
            <label>Jumlah pinjaman (Rp)<input {...uang('plafon')} aria-invalid={!!validasiPinjaman.plafon} aria-describedby={validasiPinjaman.plafon ? 'galat-plafon' : undefined} /><Oto k="plafon" />{validasiPinjaman.plafon && <small id="galat-plafon" className="galat-input">{validasiPinjaman.plafon}</small>}</label>
            <label>Tenor (bulan)<select value={p.tenor} onChange={ubahP('tenor')}>{[12, 18, 24, 36, 48, 60].map((t) => <option key={t} value={t}>{t} bulan</option>)}</select></label>
            <label>Bunga perkiraan (% per tahun)<input inputMode="decimal" type="number" min="0" max="100" step="0.1" value={p.bunga} onChange={ubahP('bunga')} aria-invalid={!!validasiPinjaman.bunga} aria-describedby={validasiPinjaman.bunga ? 'galat-bunga' : undefined} />{validasiPinjaman.bunga && <small id="galat-bunga" className="galat-input">{validasiPinjaman.bunga}</small>}</label>
            <label className="penuh">Tujuan pinjaman<input value={p.tujuan} onChange={ubahP('tujuan')} /></label>
          </fieldset>
          <fieldset>
            <legend>Data penting{p.jenis ? ` untuk ${p.jenis.split(' (')[0].toLowerCase()}` : ''} (Rp)</legend>
            <label><span>Sisa pinjaman berjalan<span className="wajib">wajib</span></span><input {...uang('utangBank')} className={p.utangBank === '' ? 'kosong' : ''} /><Oto k="utangBank" /></label>
            <label><span>Saldo awal rekening</span><input {...uang('saldoAwal')} /><Oto k="saldoAwal" /></label>
            {Object.entries(wajibAset).map(([k, label]) => kolomAset(k, label, true))}
            {!p.jenis && <p className="redup penuh">Pilih bidang usaha dulu. Kolom yang wajib akan menyesuaikan.</p>}
          </fieldset>
          <details className="opsional" open={contoh}>
            <summary>Aset dan utang lain (opsional)</summary>
            <p className="redup">Tidak wajib untuk bidang ini, jadi sudah diisi 0. Ubah kalau memang ada nilainya.</p>
            <fieldset>
              {asetOpsional.map((k) => kolomAset(k, LABEL_ASET[k], false))}
            </fieldset>
          </details>
          <fieldset>
            <legend>Dokumen yang sudah kamu siapkan</legend>
            <div className="cek-dok">
              {DOKUMEN.map((d) => {
                const otomatis = d.otomatis || d.dariSlik
                const nyala = d.otomatis || (d.dariSlik ? slik != null : !!dokumen[d.id])
                return (
                  <label key={d.id} className={'centang' + (otomatis ? ' redup' : '')}>
                    <input type="checkbox" checked={nyala} disabled={otomatis} onChange={(e) => setDokumen({ ...dokumen, [d.id]: e.target.checked })} />
                    <span>{d.nama}{otomatis && <small> (otomatis)</small>}</span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        </div>
        <button className="tombol tombol-biru" onClick={() => { setTab('berkas'); window.scrollTo(0, 0) }}>Lihat berkas untuk bank</button>
      </section>

      <div className="dua-kolom">
        <section className="panel">
          <h2>Laporan laba rugi</h2>
          <table className="tabel">
            <tbody>
              <tr className="judul-grup"><td colSpan="2">Pendapatan</td></tr>
              {Object.entries(lap.pendapatan).map(([k, v]) => <tr key={k}><td>{k}</td><td className="kanan">{rupiah(v)}</td></tr>)}
              <tr className="subtotal"><td>Total pendapatan</td><td className="kanan">{rupiah(lap.totalPendapatan)}</td></tr>
              <tr className="judul-grup"><td colSpan="2">Beban</td></tr>
              {Object.entries(lap.beban).map(([k, v]) => <tr key={k}><td>{k}</td><td className="kanan">{rupiah(v)}</td></tr>)}
              <tr className="subtotal"><td>Total beban</td><td className="kanan">{rupiah(lap.totalBeban)}</td></tr>
              <tr className="subtotal"><td>Laba sebelum pajak</td><td className="kanan">{rupiah(lr.labaSebelumPajak)}</td></tr>
              <tr><td>Beban pajak (PPh final 0,5%)</td><td className="kanan">({rupiah(lr.pajak)})</td></tr>
              <tr className="total"><td>Laba bersih</td><td className="kanan">{rupiah(lr.labaBersih)}</td></tr>
            </tbody>
          </table>
          <p className="catatan">Modal, pinjaman, tarik tunai, dan pengeluaran pribadi tidak dihitung sebagai pendapatan atau beban usaha.</p>
        </section>

        <section className="panel">
          <h2>Arus kas per bulan</h2>
          <Batang data={lap.bulan} tinggi={180} label="Grafik kas masuk dan kas keluar per bulan"
            seri={[{ kunci: 'kasMasuk', nama: 'Masuk', warna: '#1a56db' }, { kunci: 'kasKeluar', nama: 'Keluar', warna: '#9db4dc' }]} />
          <div className="legenda"><span><i className="b-masuk" />Kas masuk</span><span><i className="b-keluar" />Kas keluar</span></div>
          <div className="gulir">
            <table className="tabel">
              <thead><tr><th>Bulan</th><th className="kanan">Masuk</th><th className="kanan">Keluar</th><th className="kanan">Bersih</th></tr></thead>
              <tbody>
                {lap.bulan.map((b) => (
                  <tr key={b.bulan}><td>{labelBulan(b.bulan)}</td><td className="kanan">{rupiah(b.kasMasuk)}</td><td className="kanan">{rupiah(b.kasKeluar)}</td><td className="kanan">{rupiah(b.kasBersih)}</td></tr>
                ))}
                <tr className="total"><td>Total</td><td className="kanan">{rupiah(lap.kasMasuk)}</td><td className="kanan">{rupiah(lap.kasKeluar)}</td><td className="kanan">{rupiah(lap.kasBersih)}</td></tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {coba ? (
        <Terkunci
          judul="Transaksi"
          isi={`${angka(lap.jumlah)} transaksi sudah terbaca dan dikategorikan otomatis${perluDicek > 0 ? `, ${perluDicek} di antaranya perlu dicek` : ''}. Memeriksa dan mengoreksi kategori terbuka di Cek Layak.`}
          kePro={kePro}
        />
      ) : (
      <section className="panel tanpa-cetak">
        <h2>Transaksi</h2>
        <p className="redup">Kategori ditebak otomatis dari keterangan. Kalau ada yang salah, ganti di sini dan laporan langsung menyesuaikan.</p>

        <div className="alat-tabel">
          <label className="cari">Cari keterangan<input type="search" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="mis. tarik tunai" /></label>
          <label>Filter<select value={saring} onChange={(e) => setSaring(e.target.value)}>
            <option value="semua">Semua ({data.transaksi.length})</option>
            <option value="perlu">Perlu dicek ({perluDicek})</option>
            <option value="diubah">Sudah diubah ({sudahDiubah})</option>
          </select></label>
          <span className="redup alat-info">{terfilter.length} tampil</span>
        </div>

        {perluDicek > 0 && (
          <p className="catatan-kat">Ada {perluDicek} transaksi yang kategorinya belum yakin. Buka filter "Perlu dicek" untuk memeriksanya.</p>
        )}

        {pilih.size > 0 && (
          <div className="alat-massal">
            <b>{pilih.size} dipilih</b>
            {campurArah ? (
              <span className="redup">Pilih baris dengan jenis masuk/keluar yang sama.</span>
            ) : (
              <>
                <select value={kategoriMassal} onChange={(e) => setKategoriMassal(e.target.value)} aria-label="Kategori untuk transaksi terpilih">
                  <option value="">Pilih kategori</option>
                  {opsiMassal.map((k) => <option key={k}>{k}</option>)}
                </select>
                <button className="tombol tombol-biru kecil" disabled={!kategoriMassal} onClick={terapkanMassal}>Terapkan</button>
              </>
            )}
            <button className="tombol tombol-garis kecil" onClick={() => setPilih(new Set())}>Batal</button>
          </div>
        )}

        <p className="redup geser-hint">Geser tabel ke samping untuk melihat nominal, kategori, dan status.</p>

        <div className="gulir">
          <table className="tabel tabel-transaksi">
            <thead>
              <tr>
                <th className="pilih-kolom"><input type="checkbox" aria-label="Pilih semua di halaman ini" checked={semuaHalaman} onChange={toggleHalaman} /></th>
                <th>Tanggal</th><th>Keterangan</th><th className="kanan">Nominal</th><th>Kategori</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tampil.map((t) => (
                <tr key={t.id}>
                  <td><input type="checkbox" aria-label={`Pilih transaksi ${t.keterangan}`} checked={pilih.has(t.id)} onChange={() => togglePilih(t.id)} /></td>
                  <td>{tanggalPendek(t.tanggal)}</td>
                  <td>{t.keterangan || '-'}</td>
                  <td className={'kanan ' + t.arah}>{t.arah === 'masuk' ? '+' : '-'} {rupiah(t.nominal)}</td>
                  <td>
                    <select aria-label={`Kategori transaksi ${t.keterangan}`} value={t.kategori} onChange={(e) => ubahKategori(t.id, e.target.value)}>
                      {pilihanKategori(t.arah).map((k) => <option key={k}>{k}</option>)}
                    </select>
                  </td>
                  <td><span className={'status-kat ' + (t.yakin === false ? 'perlu' : 'ok')}>{t.yakin === false ? 'Perlu dicek' : t.diubah ? 'Diubah' : 'Otomatis'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {tampil.length === 0 && <p className="redup">Tidak ada transaksi yang cocok.</p>}
        {jumlahHalaman > 1 && (
          <div className="halaman">
            <button className="tombol tombol-garis kecil" disabled={halamanAman === 0} onClick={() => setHalaman(halamanAman - 1)}>Sebelumnya</button>
            <span>Halaman {halamanAman + 1} dari {jumlahHalaman}</span>
            <button className="tombol tombol-garis kecil" disabled={halamanAman >= jumlahHalaman - 1} onClick={() => setHalaman(halamanAman + 1)}>Berikutnya</button>
          </div>
        )}
      </section>
      )}
      </div>

      {konfirmasi && (
        <div className="modal-latar tanpa-cetak" role="dialog" aria-modal="true" aria-labelledby="judul-konfirmasi">
          <div className="modal">
            <h2 id="judul-konfirmasi">{konfirmasi === 'hapus' ? 'Hapus data saya?' : 'Unggah file lain?'}</h2>
            <p>Hasil analisis, data pelengkap, dan kategori yang sudah diubah akan dihapus. Draf yang tersimpan di browser ini juga ikut dihapus.{konfirmasi === 'hapus' && kuotaHabis && ' Jatah cek pertama gratis yang sudah terpakai tidak kembali.'}</p>
            <div className="baris-tombol">
              <button className="tombol tombol-garis" autoFocus onClick={() => setKonfirmasi(null)}>Batal</button>
              <button className="tombol tombol-biru" onClick={() => { setKonfirmasi(null); setData(null) }}>{konfirmasi === 'hapus' ? 'Ya, hapus data' : 'Ya, unggah file baru'}</button>
            </div>
          </div>
        </div>
      )}

      {konfirmasiCetak && (
        <div className="modal-latar tanpa-cetak" role="dialog" aria-modal="true" aria-labelledby="judul-cetak">
          <div className="modal">
            <h2 id="judul-cetak">Masih ada {perluDicek} transaksi perlu dicek</h2>
            <p>Kategori transaksi itu masih tebakan otomatis. Berkas tetap bisa diunduh, tetapi hasilnya bisa kurang tepat. Sebaiknya periksa dulu lewat filter "Perlu dicek".</p>
            <div className="baris-tombol">
              <button className="tombol tombol-garis" autoFocus onClick={() => { setKonfirmasiCetak(false); setCari(''); setSaring('perlu') }}>Periksa dulu</button>
              <button className="tombol tombol-biru" onClick={() => { setKonfirmasiCetak(false); setTab('berkas'); setCetakSetelahTab(true) }}>Tetap unduh</button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
