import { Batang, Garis, Donat } from './Grafik.jsx'
import { rupiah, labelBulan, tanggalPendek } from '../lib/format.js'
import { DOKUMEN } from '../lib/berkas.js'
import { KOLEKTIBILITAS } from '../lib/lembaga.js'

const JUMLAH = 8
const isi = (v, cadangan = '-') => (v && String(v).trim()) || cadangan

function Lembar({ no, warna, judul, sub, p, children }) {
  return (
    <section className="lembar" style={{ '--aksen': warna }}>
      <header className="lembar-kepala">
        <div className="lembar-merek"><span className="titik-logo" />Layakin <em>Berkas Pengajuan Kredit Usaha</em></div>
        <span>{isi(p.usaha, 'Nama usaha')}</span>
      </header>
      <div className="lembar-judul">
        <span className="lembar-no">{String(no - 1).padStart(2, '0')}</span>
        <div><h2>{judul}</h2>{sub && <p>{sub}</p>}</div>
      </div>
      <div className="lembar-isi">{children}</div>
      <footer className="lembar-kaki">
        <span>Disusun otomatis oleh Layakin dari data mutasi. Laporan ini belum diaudit.</span>
        <span>Halaman {no} dari {JUMLAH}</span>
      </footer>
    </section>
  )
}

const Baris = ({ a, b, kelas = '' }) => <tr className={kelas}><td>{a}</td><td className="kanan">{b}</td></tr>

// Kota untuk tanda tangan: bagian beralamat "Kota 12345" kalau ada, selain itu bagian ke-dua dari belakang ("..., Kota, Provinsi").
function kotaTtd(alamat) {
  const bagian = String(alamat ?? '').split(',').map((x) => x.trim()).filter(Boolean)
  const kodePos = bagian.find((x) => /^\D+\s\d{5}$/.test(x))
  return (kodePos ? kodePos.replace(/\s\d{5}$/, '') : bagian.slice(-2, -1)[0]) || ''
}

export default function Berkas({ p, lap, lr, pk, c5, skor, slik, dokumen, sumber, coba, perluDicek = 0 }) {
  const periode = `${tanggalPendek(lap.awal)} s.d. ${tanggalPendek(lap.akhir)}`
  const dibuat = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  const bulanAkhir = labelBulan(lap.bulan[lap.bulan.length - 1].bulan)
  const kas = lap.arus
  const opBersih = kas.opMasuk - kas.opKeluar
  const kolLabel = slik.kol == null ? 'Belum dicek' : KOLEKTIBILITAS.find((k) => k.nilai === slik.kol).label
  const dokAda = (d) => (d.otomatis ? true : d.dariSlik ? slik.kol != null : dokumen[d.id])
  const lengkap = DOKUMEN.filter(dokAda).length

  const bebanDonat = Object.entries(lap.beban).sort((a, b) => b[1] - a[1]).map(([nama, nilai]) => ({ nama, nilai }))
  const asetDonat = [...pk.lancar, ...pk.tetap].filter(([, v]) => v > 0).map(([nama, nilai]) => ({ nama, nilai }))

  return (
    <div className={'berkas' + (coba ? ' berkas-draf' : '')}>
      <section className="lembar sampul">
        <div className="sampul-atas">
          <div className="lembar-merek terang"><span className="titik-logo" />Layakin</div>
          <span>Dibuat {dibuat}</span>
        </div>
        <div className="sampul-tengah">
          <p className="sampul-label">Berkas Pengajuan Kredit Usaha</p>
          <h1>{isi(p.usaha, 'Nama usaha')}</h1>
          <p className="sampul-pemilik">{isi(p.pemilik, 'Nama pemilik')} · {isi(p.jenis, 'Bidang usaha')}</p>
          <p className="sampul-periode">Periode laporan {periode}</p>
        </div>
        <div className="sampul-angka">
          <div className="sa"><span>Omzet periode</span><b>{rupiah(lap.totalPendapatan)}</b></div>
          <div className="sa"><span>Laba bersih</span><b>{rupiah(lr.labaBersih)}</b></div>
          <div className="sa"><span>Skor kesiapan</span><b>{skor.total} / 100</b></div>
          <div className="sa"><span>Pinjaman diajukan</span><b>{c5.plafon ? rupiah(c5.plafon) : '-'}</b></div>
        </div>
        <div className="sampul-daftar">
          <p>Isi berkas</p>
          <ol>
            <li>Profil usaha dan ringkasan 5C</li><li>Laporan laba rugi</li><li>Laporan posisi keuangan</li>
            <li>Laporan arus kas</li><li>Kemampuan bayar dan riwayat kredit</li><li>Catatan atas laporan keuangan</li>
            <li>Kelengkapan dokumen dan pernyataan</li>
          </ol>
        </div>
        <div className="sampul-kaki"><p>Format laporan keuangan mengikuti SAK EMKM (posisi keuangan, laba rugi, catatan), ditambah laporan arus kas.</p><span>Halaman 1 dari {JUMLAH}</span></div>
      </section>

      <Lembar no={2} warna="#1a56db" judul="Profil usaha dan ringkasan 5C" sub="Gambaran singkat usaha dan lima hal yang biasa dinilai bank." p={p}>
        <div className="dua">
          <table className="tabel-b">
            <tbody>
              <Baris a="Nama usaha" b={isi(p.usaha)} />
              <Baris a="Pemilik" b={isi(p.pemilik)} />
              <Baris a="Bidang usaha" b={isi(p.jenis)} />
              <Baris a="Alamat" b={isi(p.alamat)} />
              <Baris a="Berdiri sejak" b={isi(p.sejak)} />
              <Baris a="Jumlah karyawan" b={p.karyawan ? `${p.karyawan} orang` : '-'} />
              <Baris a="Legalitas" b={isi(p.legalitas)} />
            </tbody>
          </table>
          <div className="kartu-pinjam">
            <p className="kecil-label">Rencana pinjaman</p>
            <b className="angka-besar">{c5.plafon ? rupiah(c5.plafon) : 'Belum diisi'}</b>
            <dl>
              <div><dt>Tenor</dt><dd>{isi(p.tenor)} bulan</dd></div>
              <div><dt>Bunga perkiraan</dt><dd>{isi(p.bunga)}% per tahun</dd></div>
              <div><dt>Angsuran perkiraan</dt><dd>{c5.cicil ? rupiah(c5.cicil) + '/bln' : '-'}</dd></div>
            </dl>
            <p className="kecil-label">Tujuan</p>
            <p>{isi(p.tujuan)}</p>
          </div>
        </div>
        <div className="lima-c">
          {c5.daftar.map((c) => (
            <div className={'c-kartu c-' + c.warna} key={c.kode}>
              <div className="c-atas"><b>{c.kode}</b><span>{c.judul}</span></div>
              <p className="c-nilai">{c.nilai}</p>
              <p className="c-isi">{c.isi}</p>
            </div>
          ))}
        </div>
        <p className="catatan-b">Hijau berarti baik, kuning perlu perhatian, merah perlu diperbaiki. Penilaian ini perkiraan Layakin, keputusan tetap di bank.</p>
      </Lembar>

      {!coba && (
        <>
      <Lembar no={3} warna="#1a56db" judul="Laporan laba rugi" sub={`Untuk periode ${periode}`} p={p}>
        <div className="dua dua-lebar">
          <table className="tabel-b">
            <tbody>
              <tr className="grup"><td colSpan="2">Pendapatan usaha</td></tr>
              {Object.entries(lap.pendapatan).map(([k, v]) => <Baris key={k} a={k} b={rupiah(v)} kelas="r-masuk" />)}
              <Baris a="Total pendapatan" b={rupiah(lap.totalPendapatan)} kelas="r-sub" />
              <Baris a="Beban pokok (bahan baku)" b={`(${rupiah(lr.bahan)})`} />
              <Baris a="Laba kotor" b={rupiah(lr.labaKotor)} kelas="r-sub" />
              <tr className="grup"><td colSpan="2">Beban operasional</td></tr>
              {lr.operasional.map(([k, v]) => <Baris key={k} a={k} b={`(${rupiah(v)})`} kelas="r-masuk" />)}
              <Baris a="Total beban operasional" b={`(${rupiah(lr.totalOperasional)})`} kelas="r-sub" />
              <Baris a="Laba sebelum pajak" b={rupiah(lr.labaSebelumPajak)} />
              <Baris a="Beban pajak (PPh final 0,5%)" b={`(${rupiah(lr.pajak)})`} />
              <Baris a="Laba bersih" b={rupiah(lr.labaBersih)} kelas="r-total" />
            </tbody>
          </table>
          <div>
            <p className="kecil-label">Komposisi beban</p>
            <Donat bagian={bebanDonat} label="Komposisi beban usaha" tengah={`${Math.round(lap.margin * 100)}% margin`} />
          </div>
        </div>
        <p className="kecil-label">Pendapatan dan laba per bulan</p>
        <Batang data={lap.bulan.map((b) => ({ ...b, laba: Math.max(0, b.laba) }))} label="Grafik pendapatan dan laba per bulan"
          seri={[{ kunci: 'pendapatan', nama: 'Pendapatan', warna: '#1a56db' }, { kunci: 'laba', nama: 'Laba', warna: '#0b1f3f' }]} />
        <div className="legenda-b"><span><i style={{ background: '#1a56db' }} />Pendapatan</span><span><i style={{ background: '#0b1f3f' }} />Laba</span></div>
      </Lembar>

      <Lembar no={4} warna="#1a56db" judul="Laporan posisi keuangan" sub={`Per akhir ${bulanAkhir}`} p={p}>
        <div className="dua dua-lebar">
          <table className="tabel-b">
            <tbody>
              <tr className="grup"><td colSpan="2">Aset</td></tr>
              <tr className="grup2"><td colSpan="2">Aset lancar</td></tr>
              {pk.lancar.map(([k, v]) => <Baris key={k} a={k} b={rupiah(v)} kelas="r-masuk" />)}
              <Baris a="Jumlah aset lancar" b={rupiah(pk.totalLancar)} kelas="r-sub" />
              <tr className="grup2"><td colSpan="2">Aset tetap</td></tr>
              {pk.tetap.map(([k, v]) => <Baris key={k} a={k} b={rupiah(v)} kelas="r-masuk" />)}
              <Baris a="Jumlah aset tetap" b={rupiah(pk.totalTetap)} kelas="r-sub" />
              <Baris a="Total aset" b={rupiah(pk.totalAset)} kelas="r-total" />
              <tr className="grup"><td colSpan="2">Liabilitas dan ekuitas</td></tr>
              {pk.liabilitas.map(([k, v]) => <Baris key={k} a={k} b={rupiah(v)} kelas="r-masuk" />)}
              <Baris a="Jumlah liabilitas" b={rupiah(pk.totalLiabilitas)} kelas="r-sub" />
              <Baris a="Ekuitas (modal pemilik)" b={rupiah(pk.ekuitas)} kelas="r-sub" />
              <Baris a="Total liabilitas dan ekuitas" b={rupiah(pk.totalLiabilitas + pk.ekuitas)} kelas="r-total" />
            </tbody>
          </table>
          <div>
            <p className="kecil-label">Komposisi aset</p>
            <Donat bagian={asetDonat} label="Komposisi aset usaha" />
            <div className="rasio">
              <div><span>Modal sendiri</span><b>{Math.round(pk.rasioModal * 100)}%</b></div>
              <div><span>Utang terhadap aset</span><b>{Math.round((1 - pk.rasioModal) * 100)}%</b></div>
            </div>
          </div>
        </div>
      </Lembar>

      <Lembar no={5} warna="#1a56db" judul="Laporan arus kas" sub={`Untuk periode ${periode}`} p={p}>
        <table className="tabel-b">
          <tbody>
            <tr className="grup"><td colSpan="2">Arus kas dari kegiatan usaha</td></tr>
            <Baris a="Penerimaan dari pelanggan" b={rupiah(kas.opMasuk)} kelas="r-masuk" />
            <Baris a="Pembayaran bahan, gaji, dan biaya usaha" b={`(${rupiah(kas.opKeluar)})`} kelas="r-masuk" />
            <Baris a="Kas bersih dari kegiatan usaha" b={rupiah(opBersih)} kelas="r-sub" />
            <tr className="grup"><td colSpan="2">Arus kas dari kegiatan investasi</td></tr>
            <Baris a="Pembelian peralatan" b={`(${rupiah(kas.investasi)})`} kelas="r-masuk" />
            <tr className="grup"><td colSpan="2">Arus kas dari kegiatan pendanaan</td></tr>
            <Baris a="Tambahan modal atau pinjaman" b={rupiah(kas.danaMasuk)} kelas="r-masuk" />
            {kas.angsuran > 0 && <Baris a="Pembayaran angsuran pinjaman" b={`(${rupiah(kas.angsuran)})`} kelas="r-masuk" />}
            <Baris a="Pengambilan pribadi pemilik (prive)" b={`(${rupiah(kas.prive)})`} kelas="r-masuk" />
            <Baris a="Kenaikan bersih kas di rekening" b={rupiah(lap.kasBersih)} kelas="r-total" />
          </tbody>
        </table>
        <div>
          <div>
            <p className="kecil-label">Kas masuk dan keluar per bulan</p>
            <Batang data={lap.bulan} tinggi={170} label="Grafik kas masuk dan keluar per bulan"
              seri={[{ kunci: 'kasMasuk', nama: 'Masuk', warna: '#1a56db' }, { kunci: 'kasKeluar', nama: 'Keluar', warna: '#9db4dc' }]} />
            <div className="legenda-b"><span><i style={{ background: '#1a56db' }} />Masuk</span><span><i style={{ background: '#9db4dc' }} />Keluar</span></div>
          </div>
          <div style={{ marginTop: 12 }}>
            <p className="kecil-label">Kenaikan kas kumulatif</p>
            <Garis data={lap.bulan} kunci="kasKumulatif" warna="#1a56db" tinggi={150} label="Grafik kenaikan kas kumulatif" />
          </div>
        </div>
      </Lembar>

      <Lembar no={6} warna="#1a56db" judul="Kemampuan bayar dan riwayat kredit" sub="Simulasi angsuran dan hasil cek riwayat kredit." p={p}>
        <div className="tiga-angka">
          <div><span>Laba bersih rata-rata</span><b>{rupiah(lr.labaBulanan)}<small>/bln</small></b></div>
          <div><span>Angsuran perkiraan</span><b>{c5.cicil ? rupiah(c5.cicil) : '-'}<small>/bln</small></b></div>
          <div className={'c-' + c5.daftar[1].warna}><span>Porsi angsuran dari laba</span><b>{!c5.plafon ? '-' : lr.labaBulanan > 0 ? Math.round(c5.rasioCicil * 100) + '%' : 'Laba belum positif'}</b></div>
        </div>
        <div className="meteran-cicil">
          <div className="mc-jalur"><i style={{ width: `${Math.min(100, c5.rasioCicil * 100)}%` }} /></div>
          <div className="mc-skala"><span>0%</span><span>35% aman</span><span>50% batas</span><span>100%</span></div>
        </div>
        <div className="dua">
          <div className="kotak-b">
            <p className="kecil-label">Riwayat kredit (SLIK OJK)</p>
            <b className="angka-sedang">{kolLabel}</b>
            <p>{slik.kol == null ? 'Belum dicek. Disarankan cek dulu sebelum mengajukan.' : `Sumber: ${slik.sumber}. Tanggal cek ${slik.waktu}.`}</p>
          </div>
          <div className="kotak-b">
            <p className="kecil-label">Skor kesiapan kredit Layakin</p>
            <b className="angka-sedang">{skor.total} / 100 · {skor.status}</b>
            <p>Dari panjang riwayat, kestabilan pendapatan, margin, keaktifan transaksi, dan arus kas.</p>
          </div>
        </div>
        <p className="catatan-b">Hasil cek SLIK langsung masih simulasi. Angsuran dihitung dengan bunga dan tenor yang diisi pemohon.</p>
      </Lembar>

      <Lembar no={7} warna="#1a56db" judul="Catatan atas laporan keuangan" sub="Penjelasan cara laporan ini disusun." p={p}>
        <ol className="calk">
          <li><b>Informasi umum.</b> {isi(p.usaha, 'Usaha ini')} adalah usaha perorangan milik {isi(p.pemilik, 'pemohon')} di bidang {isi(p.jenis, '-').toLowerCase()}, beralamat di {isi(p.alamat)}. Berdiri sejak {isi(p.sejak)} dengan {isi(p.karyawan, '0')} karyawan.</li>
          <li><b>Dasar penyusunan.</b> Laporan disusun mengacu pada SAK EMKM dalam mata uang Rupiah. Data berasal dari file {sumber} sebanyak {lap.jumlah.toLocaleString('id-ID')} transaksi, periode {periode}. Pendapatan dan beban dicatat saat uang masuk atau keluar dari rekening.</li>
          <li><b>Pendapatan.</b> Terdiri dari penjualan lewat QRIS, transfer, dan setoran tunai hasil penjualan. Penjualan tunai yang tidak disetor ke rekening belum tercatat, jadi pendapatan sebenarnya bisa lebih besar.</li>
          <li><b>Beban.</b> Bahan baku dicatat sebagai beban pokok. Gaji, sewa, listrik, air, internet, dan biaya bank dicatat sebagai beban operasional. Penyusutan aset tetap belum dihitung.</li>
          <li><b>Transaksi pribadi.</b> Tarik tunai dan kiriman pribadi sebesar {rupiah(kas.prive)} dicatat sebagai pengambilan pribadi pemilik, tidak masuk beban usaha. Pembelian peralatan {rupiah(kas.investasi)} dicatat sebagai aset tetap.</li>
          <li><b>Aset dan utang.</b> Kas tunai, piutang, persediaan, aset tetap, dan utang diisi oleh pemilik berdasarkan perkiraan per akhir periode. Pos yang tidak diisi dicatat nol. Saldo rekening dihitung dari saldo awal ditambah kenaikan kas bersih.</li>
          <li><b>Pajak.</b> {lr.omzetSetahun <= 500000000 ? `Perkiraan omzet setahun ${rupiah(lr.omzetSetahun)}, masih di bawah Rp500 juta, sehingga wajib pajak orang pribadi tidak terutang PPh final (PP 20/2026).` : `Perkiraan omzet setahun ${rupiah(lr.omzetSetahun)}. PPh final 0,5% dihitung dari bagian omzet di atas Rp500 juta.`}</li>
          <li><b>Kategori transaksi.</b> Kategori ditentukan otomatis dari keterangan transaksi. {perluDicek > 0 ? `Masih ada ${perluDicek} transaksi yang ditandai perlu dicek pemilik.` : 'Tidak ada transaksi yang ditampilkan yang ditandai perlu dicek.'}</li>
        </ol>
      </Lembar>

      <Lembar no={8} warna="#1a56db" judul="Kelengkapan dokumen dan pernyataan" sub={`${lengkap} dari ${DOKUMEN.length} dokumen sudah siap.`} p={p}>
        <div className="jalur-dok"><i style={{ width: `${(lengkap / DOKUMEN.length) * 100}%` }} /></div>
        <ul className="dok-daftar">
          {DOKUMEN.map((d) => (
            <li key={d.id} className={dokAda(d) ? 'ada' : 'belum'}>
              <span className="dok-tanda">{dokAda(d) ? 'Ada' : 'Belum'}</span>{d.nama}
            </li>
          ))}
        </ul>
        <div className="pernyataan">
          <p className="kecil-label">Pernyataan pemohon</p>
          <p>Saya yang bertanda tangan di bawah ini menyatakan bahwa data dalam berkas ini sesuai dengan keadaan usaha saya yang sebenarnya, dan saya bersedia memberikan data tambahan jika diminta oleh lembaga keuangan.</p>
          <div className="ttd">
            <div><p>{kotaTtd(p.alamat) || '..................'}, {dibuat}</p><div className="ttd-ruang" /><p className="ttd-nama">{isi(p.pemilik, '..............................')}</p><p>Pemilik usaha</p></div>
          </div>
        </div>
      </Lembar>
        </>
      )}
    </div>
  )
}
