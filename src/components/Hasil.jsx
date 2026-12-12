import { useEffect, useMemo, useRef, useState } from 'react'
import Meter from './Meter.jsx'
import Berkas from './Berkas.jsx'
import { PROFIL_CONTOH, PROFIL_KOSONG, DOKUMEN, BIDANG_USAHA, WAJIB_BIDANG, LABEL_ASET, sesuaikanBidang, labaRugi, posisiKeuangan, limaC } from '../lib/berkas.js'
import { isiOtomatis } from '../lib/otomatis.js'
import { susunLaporan } from '../lib/laporan.js'
import { hitungSkor } from '../lib/skor.js'
import { pilihanKategori } from '../lib/kategori.js'
import { nilaiLembaga, URUTAN, KOLEKTIBILITAS } from '../lib/lembaga.js'
import { rupiah, angka, labelBulan, tanggalPendek } from '../lib/format.js'

const PER_HALAMAN = 25

function GrafikBulan({ bulan }) {
  const maks = Math.max(1, ...bulan.flatMap((b) => [b.kasMasuk, b.kasKeluar]))
  return (
    <div className="grafik" role="img" aria-label="Grafik kas masuk dan kas keluar per bulan">
      {bulan.map((b) => (
        <div className="grafik-kol" key={b.bulan}>
          <div className="grafik-batang">
            <i className="b-masuk" style={{ height: `${(b.kasMasuk / maks) * 100}%` }} title={`Masuk ${rupiah(b.kasMasuk)}`} />
            <i className="b-keluar" style={{ height: `${(b.kasKeluar / maks) * 100}%` }} title={`Keluar ${rupiah(b.kasKeluar)}`} />
          </div>
          <span>{labelBulan(b.bulan)}</span>
        </div>
      ))}
    </div>
  )
}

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

export default function Hasil({ data, setData, coba, kuotaHabis, kePro }) {
  const contoh = data.nama === 'contoh-mutasi.csv'
  const [tab, setTab] = useState('analisis')
  const [oto] = useState(() => {
    const l = susunLaporan(data.transaksi)
    return isiOtomatis(data, l, labaRugi(l))
  })
  const [p, setP] = useState(() => sesuaikanBidang({ ...PROFIL_KOSONG, ...oto.nilai, ...(contoh ? PROFIL_CONTOH : {}) }))
  const [diubah, setDiubah] = useState({})
  const ubahP = (k) => (e) => { setP({ ...p, [k]: e.target.value }); setDiubah({ ...diubah, [k]: true }) }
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
      <input inputMode="numeric" value={p[k]} onChange={ubahP(k)} className={wajib && p[k] === '' ? 'kosong' : ''} /><Oto k={k} />
    </label>
  )
  const [dokumen, setDokumen] = useState(contoh ? { ktp: true, kk: true, izin: true, npwp: true, foto: true } : {})
  const [halaman, setHalaman] = useState(0)
  const lap = useMemo(() => susunLaporan(data.transaksi), [data.transaksi])
  const transaksiPenuh = data.transaksiPenuh || data.transaksi
  const lapPenuh = useMemo(() => susunLaporan(transaksiPenuh), [transaksiPenuh])
  const skor = useMemo(() => hitungSkor(lap, { coba }), [lap, coba])
  const skorPenuh = useMemo(() => hitungSkor(lapPenuh), [lapPenuh])
  const [ideb, setIdeb] = useState(null)
  const [kol, setKol] = useState('')
  const [urutan, setUrutan] = useState('cocok')
  const [buka, setBuka] = useState(null)
  const [caraSlik, setCaraSlik] = useState('langsung')
  const [nik, setNik] = useState('')
  const [namaKtp, setNamaKtp] = useState('')
  const [izin, setIzin] = useState(false)
  const [skenario, setSkenario] = useState('1')
  const [mengecek, setMengecek] = useState(false)
  const [galatCek, setGalatCek] = useState('')
  const [hasilCek, setHasilCek] = useState(null)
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
  const slikInfo = {
    kol: slik,
    sumber: caraSlik === 'langsung' ? 'cek langsung lewat bank mitra (simulasi)' : `iDeb diunggah pemilik (${ideb || '-'})`,
    waktu: caraSlik === 'langsung' && hasilCek ? hasilCek.waktu : new Date().toLocaleDateString('id-ID'),
  }

  const ubahKategori = (id, kategori) =>
    setData({ ...data, transaksi: data.transaksi.map((t) => (t.id === id ? { ...t, kategori } : t)) })

  const jumlahHalaman = Math.ceil(data.transaksi.length / PER_HALAMAN)
  const tampil = data.transaksi.slice(halaman * PER_HALAMAN, (halaman + 1) * PER_HALAMAN)
  const kelasStatus = skor.total >= 75 ? 'siap' : skor.total >= 50 ? 'hampir' : 'belum'
  const kelasTampil = coba && kelasStatus === 'siap' ? 'hampir' : kelasStatus
  const labelStatus = coba ? 'Skor sementara' : skor.status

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
        </div>
        <div className="baris-tombol tanpa-cetak">
          <button className="tombol tombol-biru" onClick={() => window.print()}>Unduh berkas PDF</button>
          <button className="tombol tombol-garis" onClick={() => (kuotaHabis ? kePro() : setData(null))}>{kuotaHabis ? 'Pindah ke Pro untuk berkas lain' : 'Unggah file lain'}</button>
        </div>
      </div>

      <div className="tab-utama tanpa-cetak" role="tablist">
        <button role="tab" aria-selected={tab === 'analisis'} className={tab === 'analisis' ? 'aktif' : ''} onClick={() => setTab('analisis')}>Analisis dan data</button>
        <button role="tab" aria-selected={tab === 'berkas'} className={tab === 'berkas' ? 'aktif' : ''} onClick={() => { setTab('berkas'); window.scrollTo(0, 0) }}>Berkas untuk bank</button>
      </div>

      <div className={'pratinjau' + (tab === 'berkas' ? ' tampil' : '')}>
        {tab === 'berkas' && kurang.length > 0 && <p className="galat tanpa-cetak" role="alert">Data wajib belum lengkap: {kurang.join(', ')}. Lengkapi dulu di tab "Analisis dan data" supaya berkas siap dibawa ke bank.</p>}
        {tab === 'berkas' && <p className="pratinjau-info tanpa-cetak">Ini tampilan berkas yang akan diunduh. Ukuran A4, 8 halaman. Klik "Unduh berkas PDF" lalu pilih "Simpan sebagai PDF". Kalau warnanya hilang, centang "Grafik latar belakang" di pengaturan cetak.</p>}
        <PratinjauBerkas>
          <Berkas p={p} lap={lap} lr={lr} pk={pk} c5={c5} skor={skor} slik={slikInfo} dokumen={dokumen} sumber={data.nama} coba={coba} />
        </PratinjauBerkas>
      </div>

      <div className={'analisis tanpa-cetak' + (tab === 'analisis' ? '' : ' sembunyi')}>
      <section className="ringkas">
        <div className="kotak"><span>Pendapatan usaha</span><b>{rupiah(lap.totalPendapatan)}</b></div>
        <div className="kotak"><span>Beban usaha</span><b>{rupiah(lap.totalBeban)}</b></div>
        <div className="kotak kotak-navy"><span>Laba bersih</span><b>{rupiah(lap.laba)}</b></div>
        <div className="kotak"><span>Margin laba</span><b>{Math.round(lap.margin * 100)}%</b></div>
      </section>

      <section className="panel skor-panel">
        <div className="skor-kiri">
          <Meter nilai={skor.total} />
          <span className={'lencana lencana-' + kelasTampil}>{labelStatus}</span>
          {coba && (
            <p className="catatan catatan-trial">
              Mode coba: skor dihitung dari {lap.bulan.length} bulan terakhir.
              {skorPenuh.total !== skor.total && ` Dengan seluruh ${lapPenuh.bulan.length} bulan data, skor kamu ${skorPenuh.total}.`}
            </p>
          )}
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
        <div className="tab-slik tanpa-cetak" role="tablist">
          <button role="tab" aria-selected={caraSlik === 'langsung'} className={caraSlik === 'langsung' ? 'aktif' : ''} onClick={() => setCaraSlik('langsung')}>Cek langsung</button>
          <button role="tab" aria-selected={caraSlik === 'ideb'} className={caraSlik === 'ideb' ? 'aktif' : ''} onClick={() => setCaraSlik('ideb')}>Unggah iDeb sendiri</button>
        </div>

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
        <p className="catatan">Prototype: hasil cek langsung masih simulasi, belum tersambung ke sistem bank.</p>
      </section>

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
              <button className="rek-atas" onClick={() => setBuka(buka === l.id ? null : l.id)} aria-expanded={buka === l.id}>
                <div className="rek-nama"><b>{l.nama}</b><span>{l.produk}</span></div>
                <div className="rek-angka"><span>Skor</span><b>{l.skorL}</b></div>
                <div className="rek-angka"><span>Plafon</span><b>s.d. Rp{l.plafon} jt</b></div>
                <div className="rek-angka"><span>Bunga</span><b>{l.bunga}%/thn</b></div>
                <span className="rek-status">{l.status}</span>
              </button>
              {(buka === l.id) && (
                <div className="rek-detail">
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
              )}
            </div>
          ))}
        </div>
        <p className="catatan">Klik nama lembaga untuk melihat cara penilaiannya. Bobot, plafon, dan bunga di sini adalah contoh untuk prototype, bukan syarat atau penawaran resmi. Di versi nyata, lembaga mitra mengisi sendiri bobot dan syaratnya.</p>
      </section>

      <section className="panel" id="pelengkap">
        <h2>Data pelengkap berkas</h2>
        <p className="redup">{jumlahOto} kolom sudah terisi otomatis dari file (ditandai keterangan biru). Sisanya perlu kamu isi karena tidak tercatat di mutasi.{contoh ? ' Untuk data contoh, sisanya sudah diisi contoh.' : ''}</p>
        <div className="isian">
          <fieldset>
            <legend>Profil usaha</legend>
            <label>Nama pemilik<input value={p.pemilik} onChange={ubahP('pemilik')} /><Oto k="pemilik" /></label>
            <label className="lebar2">Bidang usaha<select value={p.jenis} onChange={(e) => setP(sesuaikanBidang({ ...p, jenis: e.target.value }, diubah))}><option value="">Pilih bidang usaha</option>{BIDANG_USAHA.map((b) => <option key={b}>{b}</option>)}</select></label>
            <label className="penuh">Alamat usaha<input value={p.alamat} onChange={ubahP('alamat')} /></label>
            <label>Berdiri sejak (tahun)<input inputMode="numeric" value={p.sejak} onChange={ubahP('sejak')} /></label>
            <label>Jumlah karyawan<input inputMode="numeric" value={p.karyawan} onChange={ubahP('karyawan')} /></label>
            <label>Legalitas<input value={p.legalitas} onChange={ubahP('legalitas')} placeholder="NIB, IUMK, atau SKU" /></label>
            <label>NPWP<input value={p.npwp} onChange={ubahP('npwp')} placeholder="Ada / Belum" /></label>
          </fieldset>
          <fieldset>
            <legend>Rencana pinjaman</legend>
            <label>Jumlah pinjaman (Rp)<input inputMode="numeric" value={p.plafon} onChange={ubahP('plafon')} /><Oto k="plafon" /></label>
            <label>Tenor (bulan)<select value={p.tenor} onChange={ubahP('tenor')}>{[12, 18, 24, 36, 48, 60].map((t) => <option key={t} value={t}>{t} bulan</option>)}</select></label>
            <label>Bunga perkiraan (% per tahun)<input inputMode="decimal" value={p.bunga} onChange={ubahP('bunga')} /></label>
            <label className="penuh">Tujuan pinjaman<input value={p.tujuan} onChange={ubahP('tujuan')} /></label>
          </fieldset>
          <fieldset>
            <legend>Data penting{p.jenis ? ` untuk ${p.jenis.split(' (')[0].toLowerCase()}` : ''} (Rp)</legend>
            <label><span>Sisa pinjaman berjalan<span className="wajib">wajib</span></span><input inputMode="numeric" value={p.utangBank} onChange={ubahP('utangBank')} className={p.utangBank === '' ? 'kosong' : ''} /><Oto k="utangBank" /></label>
            <label><span>Saldo awal rekening</span><input inputMode="numeric" value={p.saldoAwal} onChange={ubahP('saldoAwal')} /><Oto k="saldoAwal" /></label>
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
              <tr className="total"><td>Laba bersih</td><td className="kanan">{rupiah(lap.laba)}</td></tr>
            </tbody>
          </table>
          <p className="catatan">Modal, pinjaman, tarik tunai, dan pengeluaran pribadi tidak dihitung sebagai pendapatan atau beban usaha.</p>
        </section>

        <section className="panel">
          <h2>Arus kas per bulan</h2>
          <GrafikBulan bulan={lap.bulan} />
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

      <section className="panel tanpa-cetak">
        <h2>Transaksi</h2>
        <p className="redup">Kategori ditebak otomatis dari keterangan. Kalau ada yang salah, ganti di sini dan laporan langsung menyesuaikan.</p>
        <div className="gulir">
          <table className="tabel">
            <thead><tr><th>Tanggal</th><th>Keterangan</th><th className="kanan">Nominal</th><th>Kategori</th></tr></thead>
            <tbody>
              {tampil.map((t) => (
                <tr key={t.id}>
                  <td>{tanggalPendek(t.tanggal)}</td>
                  <td>{t.keterangan || '-'}</td>
                  <td className={'kanan ' + t.arah}>{t.arah === 'masuk' ? '+' : '-'} {rupiah(t.nominal)}</td>
                  <td>
                    <select aria-label={`Kategori transaksi ${t.keterangan}`} value={t.kategori} onChange={(e) => ubahKategori(t.id, e.target.value)}>
                      {pilihanKategori(t.arah).map((k) => <option key={k}>{k}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {jumlahHalaman > 1 && (
          <div className="halaman">
            <button className="tombol tombol-garis kecil" disabled={halaman === 0} onClick={() => setHalaman(halaman - 1)}>Sebelumnya</button>
            <span>Halaman {halaman + 1} dari {jumlahHalaman}</span>
            <button className="tombol tombol-garis kecil" disabled={halaman >= jumlahHalaman - 1} onClick={() => setHalaman(halaman + 1)}>Berikutnya</button>
          </div>
        )}
      </section>
      </div>
    </main>
  )
}
