// Membuat public/contoh-mutasi.pdf: mutasi rekaan sebuah kedai kopi, 6 bulan, beberapa halaman.
// Bukan data usaha nyata. PDF ditulis langsung tanpa dependensi (font Courier supaya lebar huruf tetap).
import { writeFileSync } from 'node:fs'

let benih = 20261215
const acak = () => ((benih = (benih * 1664525 + 1013904223) % 4294967296) / 4294967296)
const antara = (a, b, r = 500) => Math.round((a + acak() * (b - a)) / r) * r
const pilih = (arr) => arr[Math.floor(acak() * arr.length)]
const p2 = (n) => String(n).padStart(2, '0')
const rb = (n) => n.toLocaleString('id-ID')
const NAMA = ['BUDI SANTOSO', 'SRI WAHYUNI', 'DEWI LESTARI', 'RIZKY FAUZI', 'AGUS SALIM', 'NINA KARTIKA']

// Transaksi: [tanggal, keterangan, debit, kredit]
const trx = []
const awal = new Date(2026, 5, 1)
const akhir = new Date(2026, 10, 30)
for (let d = new Date(awal); d <= akhir; d.setDate(d.getDate() + 1)) {
  const tgl = `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`
  const hari = d.getDay(), tglN = d.getDate()
  const akhirBulan = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  if (hari !== 0) trx.push([tgl, 'SETTLEMENT QRIS MERCHANT', 0, antara(600000, 1500000, 1000)])
  if (hari === 6) trx.push([tgl, 'SETOR TUNAI HASIL PENJUALAN', 0, antara(500000, 1200000, 50000)])
  if (acak() < 0.18) trx.push([tgl, `TRF BI-FAST DARI ${pilih(NAMA)} PESANAN KATERING`, 0, antara(250000, 900000, 5000)])
  if (hari === 1 || hari === 4) trx.push([tgl, 'TRF KE TOKO BIJI KOPI NUSANTARA', antara(600000, 1000000, 5000), 0])
  if (hari === 2) trx.push([tgl, 'PEMBAYARAN SUPPLIER SUSU DAN KRIMER', antara(300000, 500000, 5000), 0])
  if (hari === 5) trx.push([tgl, 'BELI GAS LPG DAN KEMASAN GELAS AGEN', antara(150000, 250000, 5000), 0])
  if (tglN === 3) trx.push([tgl, 'TRF SEWA KIOS', 1500000, 0])
  if (tglN === 8) trx.push([tgl, 'PEMBAYARAN PLN TOKEN LISTRIK', antara(350000, 500000), 0])
  if (tglN === 14) trx.push([tgl, 'PEMBAYARAN INTERNET WIFI', 350000, 0])
  if (tglN === 9 || tglN === 23) trx.push([tgl, 'TARIK TUNAI ATM', antara(1000000, 2000000, 50000), 0])
  if (tglN === 18) trx.push([tgl, 'TRF PRIBADI KIRIM ORANG TUA', 600000, 0])
  if (tglN === 27) trx.push([tgl, 'TRF GAJI KARYAWAN', 2800000, 0])
  if (d.getMonth() === 8 && tglN === 11) trx.push([tgl, 'BELI MESIN ESPRESSO UNTUK USAHA', 3500000, 0])
  if (tglN === akhirBulan) trx.push([tgl, 'BIAYA ADM REKENING', 12500, 0])
}
let saldo = 3500000
const baris = trx.map(([t, k, db, kr]) => { saldo += kr - db; return { t, k, db, kr, saldo } })

// Tata letak halaman A4 (595 x 842 pt), Courier 8 pt = 4,8 pt per huruf
const LH = 4.8, TINGGI_BARIS = 12, ATAS = 740, BAWAH = 70, MAKS_KET = 34
const kanan = { debit: 392, kredit: 462, saldo: 552 }
const esc = (s) => s.replace(/[\\()]/g, '\\$&')
const teks = (x, y, s, tebal = false, ukuran = 8) => `BT /${tebal ? 'F2' : 'F1'} ${ukuran} Tf ${x.toFixed(1)} ${y.toFixed(1)} Td (${esc(s)}) Tj ET\n`
const rata = (xKanan, y, s, tebal) => teks(xKanan - s.length * LH, y, s, tebal)
const bungkus = (s) => {
  const kata = s.split(' '), hasil = []
  let cur = ''
  for (const k of kata) {
    if ((cur + ' ' + k).trim().length > MAKS_KET) { hasil.push(cur); cur = k } else cur = (cur + ' ' + k).trim()
  }
  hasil.push(cur)
  return hasil
}

const halaman = []
let isi = '', y = ATAS
const kepalaTabel = () => {
  let s = ''
  s += teks(40, y, 'Tanggal', true) + teks(100, y, 'Keterangan', true)
  s += rata(kanan.debit, y, 'Debit', true) + rata(kanan.kredit, y, 'Kredit', true) + rata(kanan.saldo, y, 'Saldo', true)
  s += `40 ${y - 4} m 555 ${y - 4} l S\n`
  y -= TINGGI_BARIS + 6
  return s
}
const mulai = (no) => {
  y = 800
  let s = teks(40, y, 'BANK CONTOH NUSANTARA', true, 12)
  s += teks(40, y - 14, 'Laporan Mutasi Rekening Tabungan (data ilustrasi)')
  y -= 40
  if (no === 1) {
    s += teks(40, y, 'Nama : AGUS PRASETYO') + teks(40, y - 12, 'No. rekening : 7710045678')
    s += teks(40, y - 24, 'Periode : 01/06/2026 - 30/11/2026') + teks(40, y - 36, 'Mata uang : IDR')
    y -= 62
  }
  y = Math.min(y, ATAS)
  return s + kepalaTabel()
}
let no = 1
isi = mulai(no)
for (const b of baris) {
  const ket = bungkus(b.k)
  if (y - ket.length * TINGGI_BARIS < BAWAH) { halaman.push(isi); no++; isi = mulai(no) }
  isi += teks(40, y, b.t) + teks(100, y, ket[0])
  if (b.db) isi += rata(kanan.debit, y, rb(b.db))
  if (b.kr) isi += rata(kanan.kredit, y, rb(b.kr))
  isi += rata(kanan.saldo, y, rb(b.saldo))
  for (let i = 1; i < ket.length; i++) isi += teks(100, y - i * TINGGI_BARIS, ket[i])
  y -= ket.length * TINGGI_BARIS + 3
}
halaman.push(isi)

// Nomor halaman di kaki, ditambahkan setelah jumlah halaman diketahui
const konten = halaman.map((s, i) => s + teks(40, 40, 'Dokumen ini dibuat otomatis dan sah tanpa tanda tangan.') + teks(480, 40, `Halaman ${i + 1} dari ${halaman.length}`))

// Susun objek PDF: 1 katalog, 2 daftar halaman, 3 dan 4 font, lalu pasangan (halaman, konten)
const objek = []
const tambah = (s) => objek.push(s)
const jml = konten.length
tambah('<< /Type /Catalog /Pages 2 0 R >>')
tambah(`<< /Type /Pages /Kids [${konten.map((_, i) => `${5 + i * 2} 0 R`).join(' ')}] /Count ${jml} >>`)
tambah('<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>')
tambah('<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>')
konten.forEach((s, i) => {
  tambah(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`)
  tambah(`<< /Length ${Buffer.byteLength(s, 'latin1')} >>\nstream\n${s}endstream`)
})
let pdf = '%PDF-1.4\n'
const offset = []
objek.forEach((o, i) => { offset.push(Buffer.byteLength(pdf, 'latin1')); pdf += `${i + 1} 0 obj\n${o}\nendobj\n` })
const xref = Buffer.byteLength(pdf, 'latin1')
pdf += `xref\n0 ${objek.length + 1}\n0000000000 65535 f \n${offset.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('')}`
pdf += `trailer\n<< /Size ${objek.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
writeFileSync(new URL('../public/contoh-mutasi.pdf', import.meta.url), pdf, 'latin1')

const masuk = baris.reduce((s, b) => s + b.kr, 0), keluar = baris.reduce((s, b) => s + b.db, 0)
console.log(`halaman: ${jml} | transaksi: ${baris.length} | masuk: ${masuk} | keluar: ${keluar} | saldo akhir: ${saldo}`)
