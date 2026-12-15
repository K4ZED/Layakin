// Pembeda cek pertama gratis dan Cek Layak. Dipakai di landing dan di halaman hasil.
const GRATIS = [
  [true, 'Sampai 12 file mutasi sekaligus, beda bank atau rekening'],
  [true, 'Skor kesiapan kredit, laba rugi, dan arus kas seluruh periode'],
  [true, 'Pratinjau berkas bank 2 dari 8 halaman, bertanda DRAF'],
  [false, 'Rekomendasi lembaga rinci: skor, plafon, bunga, syarat'],
  [false, 'Daftar transaksi dan koreksi kategori'],
  [false, 'Berkas bank lengkap, cetak, dan simpan PDF'],
]
const BAYAR = [
  'Semua yang ada di cek pertama gratis',
  'Rekomendasi lembaga rinci: skor, plafon, bunga, syarat',
  'Daftar transaksi dan koreksi kategori',
  'Berkas bank lengkap 8 halaman, tanpa tanda DRAF',
  'Cetak dan simpan PDF untuk diserahkan ke bank atau mitra',
]

const Tanda = ({ ya }) => (
  <>
    <span className={'beda-ikon ' + (ya ? 'ya' : 'tidak')} aria-hidden="true">{ya ? '✓' : '✕'}</span>
    <span className="sr">{ya ? 'Termasuk: ' : 'Terkunci: '}</span>
  </>
)

export default function BedaPaket({ sembunyikanJudul = false }) {
  return (
    <div className="beda">
      <h3 className={'beda-judul' + (sembunyikanJudul ? ' sr' : '')}>Apa bedanya cek pertama gratis dan Cek Layak?</h3>
      <div className="beda-kartu">
        <section className="beda-sisi" aria-label="Cek pertama gratis">
          <p className="beda-nama">Cek pertama gratis</p>
          <p className="beda-harga"><b>Gratis</b><span>1 kali saja</span></p>
          <ul>{GRATIS.map(([ya, t]) => <li key={t} className={ya ? '' : 'terkunci-li'}><Tanda ya={ya} />{t}</li>)}</ul>
        </section>
        <section className="beda-sisi beda-bayar" aria-label="Cek Layak">
          <p className="beda-nama">Cek Layak</p>
          <p className="beda-harga"><b>Rp25.000</b><span>per cek, boleh banyak file sekaligus</span></p>
          <ul>{BAYAR.map((t) => <li key={t}><Tanda ya />{t}</li>)}</ul>
        </section>
      </div>
    </div>
  )
}
