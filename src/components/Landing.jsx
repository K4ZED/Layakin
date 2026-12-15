import Logo from './Logo.jsx'
import Meter from './Meter.jsx'
import BedaPaket from './BedaPaket.jsx'
import { KONTAK } from '../kontak.js'

const MUTASI = [
  ['01/10', 'Transfer masuk', '25.000', true],
  ['01/10', 'Bayar QRIS', '18.000', true],
  ['02/10', 'Toko bahan', '350.000', false],
  ['02/10', 'Setor tunai', '42.000', true],
  ['03/10', 'Sewa kios', '500.000', false],
]

const LABA = [
  ['Pendapatan', '12.400.000'],
  ['Beban bahan', '6.150.000'],
  ['Beban sewa', '1.500.000'],
]
const EMAIL_TIM = KONTAK.email
const BADAN_MITRA = ['Nama lembaga:', 'Jenis (bank, BPR, koperasi, lainnya):', 'Perkiraan jumlah calon debitur UMKM per bulan:', 'Hal yang ingin dibahas:'].join('\n')
// Tanpa email tim, tombol mitra menuju bagian Kontak supaya tidak menjadi tombol mati.
const HREF_MITRA = EMAIL_TIM
  ? `mailto:${EMAIL_TIM}?subject=${encodeURIComponent('Kemitraan Layakin: diskusi harga')}&body=${encodeURIComponent(BADAN_MITRA)}`
  : '#kontak'

const Centang = () => (
  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="12" fill="#1a56db" />
    <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

function Langkah({ no, judul, teks, children }) {
  return (
    <div className="langkah">
      <div className="langkah-ilus">{children}</div>
      <div className="langkah-isi">
        <div className="langkah-no">{no}</div>
        <div>
          <h3>{judul}</h3>
          <p>{teks}</p>
        </div>
      </div>
    </div>
  )
}

export default function Landing() {
  return (
    <div id="top">
      <main>
        <section className="hero">
          <div className="wadah">
            <header className="nav">
              <Logo terang />
              <nav aria-label="Navigasi utama">
                <div className="nav-links">
                  <a href="#cara-kerja">Cara kerja</a>
                  <a href="#fitur">Fitur</a>
                  <a href="#harga">Harga</a>
                  <a href="#mitra">Untuk mitra</a>
                  <a href="#kontak">Kontak</a>
                </div>
                <a className="tombol tombol-putih nav-cta" href="#/app">Mulai sekarang</a>
              </nav>
            </header>

            <div className="hero-teks">
              <h1>Ubah mutasi rekening jadi laporan keuangan <span>siap ajukan kredit.</span></h1>
              <p>Berkas siap kredit dalam hitungan menit, tanpa mencatat. Unggah mutasi PDF atau CSV dari bank mana pun.</p>
              <div className="baris-tombol">
                <a className="tombol tombol-oranye" href="#/app">Unggah mutasi rekening</a>
                <a className="tombol tombol-garis-putih" href="#cara-kerja">Lihat cara kerja</a>
              </div>
            </div>

            <div className="hero-kartu">
              <div className="kartu-dok miring-kiri">
                <div className="dok-kepala"><strong>Mutasi rekening</strong><span>Yang kamu punya</span></div>
                {MUTASI.map(([tgl, ket, nom, masuk], i) => (
                  <div className="dok-baris" key={i}>
                    <span className="dok-tgl">{tgl}</span>
                    <span className="dok-ket">{ket}</span>
                    <span className={masuk ? 'masuk' : 'keluar'}>{masuk ? '+' : '-'} {nom}</span>
                  </div>
                ))}
                <p className="dok-kecil">dan ratusan baris lainnya</p>
              </div>

              <div className="panah" aria-hidden="true">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#0b1f3f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 12h15" /><path d="M13 6l6 6-6 6" />
                </svg>
              </div>

              <div className="kartu-dok miring-kanan">
                <div className="dok-kepala"><strong>Laporan laba rugi</strong><span>Yang diminta bank</span></div>
                {LABA.map(([k, v]) => (
                  <div className="dok-baris antara" key={k}><span>{k}</span><span>Rp{v}</span></div>
                ))}
                <div className="dok-baris antara total"><span>Laba bersih</span><span>Rp4.750.000</span></div>
                <div className="dok-skor">
                  <div><b>82</b><span>skor kesiapan kredit</span></div>
                  <span className="lencana">Siap Kredit</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="masalah" id="masalah">
          <div className="wadah">
            <p className="catatan tengah">Contoh tampilan. Nama usaha dan semua angka di kedua kartu hanya ilustrasi.</p>
            <h2>Usahanya ramai. Kreditnya mentok di laporan keuangan.</h2>
            <div className="fakta">
              <div className="fakta-besar">
                <div className="angka-raksasa">3,51%</div>
                <div>
                  <p>UMKM yang punya laporan keuangan.</p>
                  <small>Sumber: OJK, Agustus 2026</small>
                </div>
              </div>
              <div className="fakta-kanan">
                <div className="fakta-kecil">
                  <div className="angka-besar">77%</div>
                  <p>UMKM masih mencatat keuangan secara manual.</p>
                  <small>Sumber: OCBC dan NielsenIQ, 2024</small>
                </div>
                <div className="fakta-kecil">
                  <div className="angka-besar">49,4 juta</div>
                  <p>merchant memakai QRIS, 97% di antaranya UMKM. Setiap pembayaran masuk ke rekening, jadi sudah tercatat di mutasi.</p>
                  <small>Sumber: Bank Indonesia, Oktober 2026</small>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bagian" id="cara-kerja">
          <div className="wadah">
            <h2>Cara kerja Layakin</h2>
            <p className="sub">Tiga langkah, tanpa mencatat satu transaksi pun.</p>
            <div className="langkah-baris">
              <Langkah no="1" judul="Unggah mutasi" teks="Mutasi rekening dalam PDF atau CSV, dari bank mana pun. Semua transaksi di mutasi dibaca. Boleh beberapa file sekaligus, beda bank atau beda rekening.">
                <div className="chip-file"><i />mutasi-rekening.pdf</div>
                <div className="batang-penuh" />
                <b className="biru">Terunggah</b>
              </Langkah>
              <Langkah no="2" judul="Laporan otomatis" teks="Transaksi dikelompokkan, lalu disusun jadi laporan laba rugi dan arus kas.">
                <div className="baris-mini"><span>Transfer pelanggan</span><em className="pil masuk-pil">Masuk</em></div>
                <div className="baris-mini"><span>Belanja bahan</span><em className="pil keluar-pil">Keluar</em></div>
                <div className="baris-mini"><span>Sewa tempat</span><em className="pil keluar-pil">Keluar</em></div>
              </Langkah>
              <Langkah no="3" judul="Skor dan berkas" teks="Skor kesiapan kredit dan berkas yang siap dibawa ke bank, BPR, atau koperasi.">
                <div className="mini-skor"><Meter nilai={82} lebar={170} /><span className="lencana">Siap Kredit</span></div>
              </Langkah>
            </div>
          </div>
        </section>

        <section className="bagian tanpa-atas" id="fitur">
          <div className="wadah">
            <h2>Semua yang diminta bank, dari data yang sudah kamu punya.</h2>
            <div className="ubin-baris">
              <div className="ubin ubin-lebar biru-bg"><h3>Laporan keuangan otomatis</h3><p>Laba rugi dan arus kas tersusun sendiri dari transaksi yang sudah terjadi.</p></div>
              <div className="ubin oranye-bg"><h3>Skor kesiapan kredit</h3><p>Tahu posisi usahamu sebelum mengajukan.</p></div>
              <div className="ubin navy-bg"><h3>Berkas siap kredit</h3><p>Satu berkas rapi untuk bank, BPR, atau koperasi.</p></div>
              <div className="ubin ubin-lebar muda-bg"><h3>Dari bank mana pun</h3><p>Mutasi rekening PDF atau CSV bisa diunggah, apa pun banknya. Transfer, setoran tunai, QRIS, dan pengeluaran dibaca sekaligus.</p></div>
            </div>
          </div>
        </section>

        <section className="bagian abu" id="harga">
          <div className="wadah">
            <h2>Harga</h2>
            <div className="harga-baris">
              <div className="harga-kartu harga-utama">
                <div><h3>Cek Layak</h3><p className="redup">Untuk pemilik UMKM</p></div>
                <div className="harga-angka"><b>Rp25.000</b><span>per cek</span></div>
                <ul>
                  <li><Centang />Laporan laba rugi dan arus kas otomatis</li>
                  <li><Centang />Skor kesiapan kredit dan rekomendasi lembaga</li>
                  <li><Centang />Berkas siap kredit</li>
                </ul>
                <p className="coba-catatan">Cek pertama gratis: skor, laba rugi, dan pratinjau berkas 2 halaman. Hasil lengkap dibayar per cek, tanpa langganan.</p>
                <a className="tombol tombol-biru penuh" href="#/app">Cek pertama gratis</a>
              </div>
              <div className="harga-kartu harga-mitra">
                <div><h3>Kemitraan</h3><p className="redup">Untuk bank, BPR, dan koperasi</p></div>
                <div className="harga-angka harga-teks"><b>Dibicarakan</b></div>
                <p className="redup">Untuk lembaga yang ingin menerima berkas calon debitur UMKM yang sudah rapi dan siap dinilai. Skema dan harga disesuaikan dengan kebutuhan lembaga.</p>
                <a className="tombol tombol-oranye penuh" href={HREF_MITRA}>{EMAIL_TIM ? 'Diskusi harga lewat email' : 'Lihat kontak'}</a>
              </div>
            </div>
            <div className="beda-landing"><BedaPaket /></div>
          </div>
        </section>

        <section className="ajakan" id="mitra">
          <div className="wadah ajakan-isi">
            <div>
              <h2>Bantu UMKM layak dan yakin.</h2>
              <p>BPR, koperasi, atau pengurus desa yang ingin mengadakan Klinik Siap Kredit bersama Layakin, hubungi kami.</p>
            </div>
            <a className="tombol tombol-oranye besar" href={HREF_MITRA}>{EMAIL_TIM ? 'Diskusi kemitraan lewat email' : 'Jadi mitra Layakin'}</a>
          </div>
        </section>

        <section className="bagian kontak" id="kontak">
          <div className="wadah">
            <div className={'kontak-baris' + (KONTAK.alamat ? '' : ' tanpa-peta')}>
              {KONTAK.alamat && (
                <div className="kontak-peta">
                  <h2>Lokasi</h2>
                  <iframe
                    title="Peta lokasi Layakin"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(KONTAK.alamat)}&output=embed`}
                  />
                </div>
              )}
              <div className="kontak-info">
                <h2>Hubungi kami</h2>
                <p>Bank, BPR, koperasi, dan pelaku UMKM yang ingin bertanya atau membahas kemitraan dapat menghubungi tim Layakin.</p>
                <ul className="kontak-daftar">
                  {KONTAK.alamat && (
                    <li>
                      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
                      <div>
                        <span>{KONTAK.alamat}</span>
                        <a className="tombol tombol-oranye kecil" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(KONTAK.alamat)}`} target="_blank" rel="noreferrer">Petunjuk arah</a>
                      </div>
                    </li>
                  )}
                  {KONTAK.email && (
                    <li>
                      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
                      <div><a href={`mailto:${KONTAK.email}`}>{KONTAK.email}</a></div>
                    </li>
                  )}
                  {KONTAK.telepon && (
                    <li>
                      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" /></svg>
                      <div><a href={`tel:${KONTAK.telepon.replace(/[^\d+]/g, '').replace(/^0/, '+62')}`}>{KONTAK.telepon}</a></div>
                    </li>
                  )}
                  {KONTAK.instagram && (
                    <li>
                      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" /></svg>
                      <div><a href={`https://instagram.com/${encodeURIComponent(KONTAK.instagram)}`} target="_blank" rel="noreferrer">@{KONTAK.instagram}</a></div>
                    </li>
                  )}
                </ul>
                {KONTAK.contoh && <p className="kontak-status">Email dan telepon di atas contoh untuk versi prototype. Kontak resmi tim akan menggantikannya.</p>}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="kaki">
        <div className="wadah kaki-isi">
          <p>Copyright © 2026 Layakin. Seluruh hak cipta dilindungi.</p>
          <a className="tautan-legal" href="#/privasi">Kebijakan Privasi</a>
        </div>
      </footer>
    </div>
  )
}
