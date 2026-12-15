import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { bacaCsv, bacaAngka, bacaTanggal } from '../src/lib/parse.js'
import { tebakKategori, tebakKategoriDetail } from '../src/lib/kategori.js'
import { susunLaporan } from '../src/lib/laporan.js'
import { hitungSkor } from '../src/lib/skor.js'
import { susunCsv, buatBaris } from '../src/lib/tabelPdf.js'
import { infoUmum } from '../src/lib/berkas.js'
import { gabungkan } from '../src/lib/gabung.js'
import { TRANSFER } from '../src/lib/kategori.js'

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
  assert.equal(r.info.rekening, '1234567890')
  assert.equal(r.info.alamat, 'DESA CONTOH, RT001 RW002 JAWA TIMUR, JL MAWAR GG VIII NO 1, MALANG 65100')
}
console.log('tes PDF format BCA lolos')

// 9. Beberapa file sekaligus: rekening berbeda, periode tumpang tindih, dan transfer antar rekening sendiri
{
  const baca = (nama, isi) => ({ nama, ...bacaCsv(isi) })
  const kepala = 'Tanggal,Keterangan,Debit,Kredit,Saldo'
  const a1 = baca('a1.csv', `No. rekening : 111\n${kepala}\n01/09/2026,SETORAN TUNAI,,1000000,1500000\n05/09/2026,TRSF E-BANKING DB KE 222,500000,,1000000\n08/09/2026,QRIS SETTLEMENT,,200000,1200000\n`)
  const a2 = baca('a2.csv', `No. rekening : 111\n${kepala}\n08/09/2026,QRIS SETTLEMENT,,200000,1200000\n12/09/2026,BELI BAHAN,100000,,1100000\n`)
  const b = baca('b.csv', `No. rekening : 222\n${kepala}\n05/09/2026,TRSF E-BANKING CR DARI 111,,500000,800000\n`)
  const g = gabungkan([a2, b, a1])
  assert.equal(g.nama, '3 file')
  assert.equal(g.transaksi.length, 5)
  assert.equal(g.berkas.reduce((n, x) => n + x.ganda, 0), 1)
  assert.equal(g.transfer, 1)
  assert.deepEqual(g.transaksi.filter((t) => t.kategori === TRANSFER).map((t) => t.arah).sort(), ['keluar', 'masuk'])
  assert.equal(g.info.saldoAwal, 800000)
  assert.deepEqual(g.transaksi.map((t) => t.id), [0, 1, 2, 3, 4])
  const lap = susunLaporan(g.transaksi)
  assert.equal(lap.totalPendapatan, 1200000)
  assert.equal(lap.arus.danaMasuk, 0)
  assert.equal(lap.arus.prive, 0)
  // satu file saja tetap seperti biasa
  const satu = gabungkan([a1])
  assert.equal(satu.nama, 'a1.csv')
  assert.equal(satu.transfer, 0)
}
console.log('tes beberapa file lolos')

// 10. PDF format BRI: identitas di bawah "Kepada Yth.", tanggal dengan jam, kolom Teller, debet dan kredit berisi 0.00
{
  const it = (str, x, y) => ({ str, x, y })
  const halaman = [
    ...buatBaris([it('LAPORAN TRANSAKSI FINANSIAL', 330, 800)]), 
    ...buatBaris([it('Kepada Yth. / To :', 40, 700), it('Tanggal Laporan', 330, 700), it(':', 400, 700), it('15/12/26', 410, 700)]),
    ...buatBaris([it('Statement Date', 330, 690)]),
    ...buatBaris([it('ANDI CONTOH', 40, 670), it('Periode Transaksi', 330, 670), it(':', 400, 670), it('01/04/26 - 30/04/26', 410, 670)]),
    ...buatBaris([it('JL MELATI NO 1', 40, 655)]),
    ...buatBaris([it('KOTA CONTOH', 40, 645)]),
    ...buatBaris([it('No. Rekening', 30, 620), it(':', 100, 620), it('000111222333444', 110, 620), it('Unit Kerja', 330, 620)]),
    ...buatBaris([it('Account No', 30, 610), it('Business Unit', 330, 610)]),
    ...buatBaris([it('Nama Produk', 30, 590), it(': SIMPEDES UMUM', 100, 590)]),
    ...buatBaris([it('Tanggal Transaksi', 30, 540), it('Uraian Transaksi', 130, 540), it('Teller', 300, 540), it('Debet', 380, 540), it('Kredit', 450, 540), it('Saldo', 520, 540)]),
    ...buatBaris([it('Transaction Date', 30, 530), it('Transaction Description', 130, 530), it('User ID', 300, 530), it('Debit', 380, 530), it('Credit', 450, 530), it('Balance', 520, 530)]),
    ...buatBaris([it('16/04/26 23:59:59', 30, 500), it('Admin Fee', 130, 500), it('6,000.00', 380, 500), it('0.00', 450, 500), it('10,000.00', 520, 500)]),
    ...buatBaris([it('22/04/26 12:46:19', 30, 480), it('EDCSETOR 2210', 130, 480), it('0852034', 300, 480), it('0.00', 380, 480), it('1,000,000.00', 450, 480), it('1,010,000.00', 520, 480)]),
    ...buatBaris([it('22/04/26 12:58:09', 30, 460), it('Transfer BI-Fast ke BANK', 130, 460), it('8888403', 300, 460), it('979,500.00', 380, 460), it('0.00', 450, 460), it('30,500.00', 520, 460)]),
    ...buatBaris([it('Mohammad Contoh', 130, 450)]),
  ]
  const r = bacaCsv(susunCsv([...halaman, null]))
  assert.equal(r.info.pemilik, 'ANDI CONTOH')
  assert.equal(r.info.alamat, 'JL MELATI NO 1, KOTA CONTOH')
  assert.equal(r.info.rekening, '000111222333444')
  assert.deepEqual(r.transaksi.map((x) => [x.nominal, x.arah]), [[6000, 'keluar'], [1000000, 'masuk'], [979500, 'keluar']])
  assert.equal(r.transaksi[0].tanggal.getFullYear(), 2026)
  assert.equal(r.transaksi[2].keterangan.includes('Mohammad Contoh'), true)
  // label "No. Rekening" di margin kiri tidak boleh dikira nama (bukan format BCA)
  assert.notEqual(r.info.pemilik, 'No. Rekening')
}
assert.equal(tebakKategori({ arah: 'keluar', keterangan: 'Monthly Fee ATM' }), 'Biaya bank')
assert.equal(tebakKategori({ arah: 'keluar', keterangan: 'TARIK TUNAI ATM BRI' }), 'Tarik tunai dan pribadi')
console.log('tes PDF format BRI lolos')

// 11. Kalimat informasi umum tidak memuat tanda "-" untuk kolom kosong
{
  assert.equal(infoUmum({ pemilik: 'Siti' }), 'Usaha ini adalah usaha perorangan milik Siti.')
  assert.equal(infoUmum({ usaha: 'Warung Siti', pemilik: 'Siti', jenis: 'Kuliner', alamat: 'Solo', sejak: '2020', karyawan: '3' }),
    'Warung Siti adalah usaha perorangan milik Siti, bergerak di bidang kuliner, beralamat di Solo. Berdiri sejak 2020 dengan 3 karyawan.')
  assert.equal(infoUmum({ pemilik: 'Siti', karyawan: '2' }), 'Usaha ini adalah usaha perorangan milik Siti. Memiliki 2 karyawan.')
  assert.ok(!/ - |-\./.test(infoUmum({})))
}
console.log('tes informasi umum lolos')
