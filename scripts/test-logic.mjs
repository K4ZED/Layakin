import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { bacaCsv, bacaAngka, bacaTanggal } from '../src/lib/parse.js'
import { tebakKategori, tebakKategoriDetail } from '../src/lib/kategori.js'
import { susunLaporan } from '../src/lib/laporan.js'
import { hitungSkor } from '../src/lib/skor.js'
import { susunCsv } from '../src/lib/tabelPdf.js'

assert.equal(bacaAngka('1.234.567,89'), 1234567.89)
assert.equal(bacaAngka('1,234,567.89'), 1234567.89)
assert.equal(bacaAngka('Rp 25.000'), 25000)
assert.equal(bacaAngka('25,000.00 CR'), 25000)
assert.equal(bacaAngka('25000'), 25000)
assert.equal(bacaAngka('-350.000'), -350000)
assert.equal(bacaAngka('12,5'), 12.5)
assert.equal(bacaAngka(''), null)
assert.equal(bacaTanggal('03/10/2026').getMonth(), 9)
assert.equal(bacaTanggal('2026-10-03 14:22:01').getDate(), 3)
assert.equal(bacaTanggal('3 Okt 2026').getMonth(), 9)
assert.equal(bacaTanggal('abc'), null)

const olah = (teks) => {
  const { transaksi, dilewati } = bacaCsv(teks)
  const t = transaksi.map((x) => ({ ...x, kategori: tebakKategori(x) }))
  const lap = susunLaporan(t)
  return { t, lap, skor: hitungSkor(lap), dilewati }
}

// 1. contoh bawaan (kolom debit dan kredit)
const a = olah(readFileSync(new URL('../public/contoh-mutasi.csv', import.meta.url), 'utf8'))
assert.equal(a.lap.bulan.length, 6)
assert.ok(a.lap.totalPendapatan > a.lap.totalBeban)
const cek = a.t.reduce((s, x) => s + (x.arah === 'masuk' ? x.nominal : -x.nominal), 0)
assert.equal(cek, a.lap.kasBersih)
console.log('contoh:', a.t.length, 'transaksi | pendapatan', a.lap.totalPendapatan, '| beban', a.lap.totalBeban, '| laba', a.lap.laba, '| skor', a.skor.total, a.skor.status)
console.log(a.skor.komponen.map((k) => `${k.nama} ${k.nilai}/${k.maks}`).join(' | '))

// 2. nominal + tipe, pemisah titik koma, ada baris judul di atas header
const b = olah('Mutasi Rekening;;;\nPeriode;Okt 2026;;\nTgl;Uraian;Jumlah;Jenis\n01-10-2026;QRIS MASUK;25.000,00;CR\n02-10-2026;BELANJA BAHAN;350.000,00;DB\nSaldo akhir;;;\n')
assert.equal(b.t.length, 2)
assert.equal(b.lap.totalPendapatan, 25000)
assert.equal(b.lap.totalBeban, 350000)
assert.equal(b.dilewati, 1)

// 3. riwayat QRIS: hanya nominal, semua masuk
const c = olah('Waktu Transaksi,Nama Merchant,Nominal\n2026-10-01 09:12:00,Warung,15000\n2026-10-01 10:40:00,Warung,22000\n')
assert.equal(c.lap.totalPendapatan, 37000)
assert.equal(c.t[0].arah, 'masuk')

// 4. nominal bertanda dengan akhiran CR/DB
const d = olah('Date,Description,Amount\n01/10/2026,TRSF E-BANKING,"1,500,000.00 DB"\n02/10/2026,QR PAYMENT,"45,000.00 CR"\n')
assert.equal(d.t.find((x) => x.arah === 'keluar').nominal, 1500000)

assert.throws(() => bacaCsv('a,b\n1,2\n'))
assert.equal(tebakKategoriDetail({ arah: 'keluar', keterangan: 'Belanja bahan' }).yakin, true)
assert.equal(tebakKategoriDetail({ arah: 'keluar', keterangan: 'Sesuatu yang tidak dikenal' }).yakin, false)
assert.equal(tebakKategoriDetail({ arah: 'keluar', keterangan: 'Sesuatu yang tidak dikenal' }).nama, 'Pengeluaran lain')
// kata kunci harus kata utuh, bukan potongan nama atau kata lain
assert.equal(tebakKategori({ arah: 'masuk', keterangan: 'TRANSFER DARI KURNIAWAN' }), 'Penjualan transfer')
assert.equal(tebakKategori({ arah: 'masuk', keterangan: 'KREDIT TRF BUDI' }), 'Penjualan transfer')
assert.equal(tebakKategori({ arah: 'masuk', keterangan: 'PENCAIRAN KUR BRI' }), 'Modal dan pinjaman')
assert.equal(tebakKategori({ arah: 'keluar', keterangan: 'BELI KOPI COFFEE SHOP' }), 'Bahan baku')
assert.equal(tebakKategori({ arah: 'keluar', keterangan: 'BIAYA ADM REKENING' }), 'Biaya bank')
console.log('semua tes lolos')

// 5. penilaian per lembaga dan pengurutan
const { nilaiLembaga, URUTAN } = await import('../src/lib/lembaga.js')
const daftarA = nilaiLembaga(a.skor, a.lap, null)
assert.equal(daftarA.length, 5)
assert.ok(daftarA.every((l) => l.skorL >= 0 && l.skorL <= 100))
assert.equal(daftarA.find((l) => l.id === 'swasta').syarat[0].status, 'tidak')
const daftarMacet = nilaiLembaga(a.skor, a.lap, 5)
assert.ok(daftarMacet.every((l) => l.status === 'Belum cocok'))
const urut = [...nilaiLembaga(a.skor, a.lap, 1)].sort(URUTAN.bunga.fn)
assert.equal(urut[0].id, 'bumn-kur')
console.log(nilaiLembaga(a.skor, a.lap, 1).map((l) => `${l.nama} ${l.skorL} ${l.status}`).join(' | '))
console.log('tes lembaga lolos')

// 6. catatan skor tidak menyebut mode coba lagi
assert.match(hitungSkor(a.lap).komponen[0].catatan, /nilai penuh mulai 6 bulan/i)
assert.doesNotMatch(hitungSkor(a.lap).komponen[0].catatan, /coba/i)
console.log('tes catatan skor lolos')

// 7. tanggal tanpa tahun yang jatuh di masa depan dianggap tahun lalu
const besok = new Date(Date.now() + 86400000)
const tglBesok = bacaTanggal(`${besok.getDate()}/${besok.getMonth() + 1}`, besok.getFullYear())
assert.equal(tglBesok.getFullYear(), besok.getFullYear() - 1)
assert.equal(bacaTanggal('01/01', 2026).getFullYear(), 2026)
console.log('tes tanggal tanpa tahun lolos')

// 8. PDF berformat BCA (data rekaan): tanggal tanpa tahun, label di bawah judul tanggal,
// "DB" terpisah dari nominal, keterangan bersambung, kepala dan ringkasan halaman, saldo hanya di sebagian baris.
{
  const it = (x, str) => ({ x, y: 0, str })
  const K = [it(33, 'TANGGAL'), it(164, 'KETERANGAN'), it(308, 'CBG'), it(380, 'MUTASI'), it(501, 'SALDO')]
  const baris = [
    [it(167, 'REKENING TAHAPAN XPRESI')], [it(30, 'K C P C O N T O H')],
    [it(31, 'BUDI CONTOH'), it(324, 'NO. REKENING'), it(417, ':'), it(435, '1234567890')],
    [it(31, 'DESA CONTOH')], [it(324, 'HALAMAN'), it(417, ':')], [it(31, 'RT001 RW002 JAWA TIMUR')],
    [it(324, 'PERIODE'), it(417, ':'), it(435, 'SEPTEMBER 2026')], [it(31, 'JL MAWAR GG VIII NO 1')],
    [it(31, 'MALANG 65100'), it(324, 'MATA UANG'), it(435, 'IDR')], [it(31, 'INDONESIA')],
    [it(23, 'C A T A T A N :')], [it(25, '•'), it(34, 'Apabila nasabah tidak melakukan sanggahan')],
    K,
    [it(44, '01/09'), it(89, 'SALDO AWAL'), it(523, '1,000,000.00')],
    [it(44, '01/09'), it(89, 'TRANSAKSI DEBIT'), it(194, 'TGL: 01/09'), it(401, '21,000.00'), it(442, 'DB'), it(524, '979,000.00')],
    [it(194, 'QR 009')], [it(194, '00000.00KANTIN ALI')],
    [it(44, '02/09'), it(89, 'TRSF E-BANKING CR'), it(194, '0209/FTSCY/WS95051'), it(388, '4,970,000.00')],
    [it(194, '4970000.00')], [it(194, 'AIRPAY INTERNATION')],
    [it(44, '05/09'), it(89, 'BIAYA ADM'), it(308, '0998'), it(401, '10,000.00'), it(442, 'DB'), it(524, '1,000.00')],
    [it(400, 'Bersambung ke halaman berikut')],
    null,
    [it(40, 'REKENING TAHAPAN'), it(324, 'HALAMAN'), it(400, ': 2/2')], [it(40, 'NAMA ORANG')], K,
    [it(44, '03/09'), it(89, 'TRSF E-BANKING DB'), it(194, '0309/FTFVA/WS1'), it(394, '560,000.00'), it(442, 'DB'), it(524, '5,389,000.00')],
    [it(194, 'ASETKU')],
    [it(53, 'SALDO AWAL'), it(260, ':'), it(300, '1,000,000.00')], [it(53, 'MUTASI DB'), it(300, '581,000.00')],
  ]
  const r = bacaCsv(susunCsv(baris))
  assert.equal(r.transaksi.length, 4)
  assert.deepEqual(r.transaksi.map((t) => [t.nominal, t.arah]), [[21000, 'keluar'], [4970000, 'masuk'], [560000, 'keluar'], [10000, 'keluar']])
  assert.equal(r.transaksi[0].tanggal.getFullYear(), 2026)
  assert.match(r.transaksi[0].keterangan, /KANTIN ALI/)
  assert.doesNotMatch(r.transaksi[2].keterangan, /NAMA ORANG|HALAMAN|SALDO AWAL|MUTASI DB/)
  assert.doesNotMatch(r.transaksi[1].keterangan, /Bersambung/)
  assert.equal(r.dilewati, 0)
  assert.equal(r.info.saldoAwal, 1000000)
  assert.equal(r.info.pemilik, 'BUDI CONTOH')
  assert.equal(r.info.alamat, 'DESA CONTOH, RT001 RW002 JAWA TIMUR, JL MAWAR GG VIII NO 1, MALANG 65100')
}
console.log('tes PDF format BCA lolos')
