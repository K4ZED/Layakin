// Membuat public/contoh-mutasi.csv: data rekaan warung makan, bukan data usaha nyata.
import { writeFileSync } from 'node:fs'

let benih = 20261124
const acak = () => ((benih = (benih * 1664525 + 1013904223) % 4294967296) / 4294967296)
const antara = (a, b, r = 500) => Math.round((a + acak() * (b - a)) / r) * r
const pilih = (arr) => arr[Math.floor(acak() * arr.length)]
const p = (n) => String(n).padStart(2, '0')
const DOMPET = ['QRIS GOPAY', 'QRIS OVO', 'QRIS DANA', 'QRIS SHOPEEPAY', 'QRIS BCA', 'QRIS BRIMO', 'QRIS LIVIN']

const baris = [['Tanggal', 'Keterangan', 'Debit', 'Kredit']]
const SALDO_AWAL = 4200000
const awal = new Date(2026, 4, 1)
const akhir = new Date(2026, 9, 31)
for (let d = new Date(awal); d <= akhir; d.setDate(d.getDate() + 1)) {
  const tgl = `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`
  const hari = d.getDay()
  const bln = d.getMonth()
  const tglN = d.getDate()
  const akhirBulan = new Date(d.getFullYear(), bln + 1, 0).getDate()
  const libur = (hari === 0 && acak() < 0.25) || (bln === 4 && (tglN === 27 || tglN === 28))
  if (!libur) {
    let jumlah = 14 + Math.floor(acak() * 9) + (hari === 6 ? 4 : 0)
    if (bln === 7 && tglN >= 14 && tglN <= 18) jumlah += 8
    if (bln === 6) jumlah -= 3
    for (let i = 0; i < jumlah; i++) baris.push([tgl, pilih(DOMPET) + ' PEMBAYARAN MERCHANT', '', antara(12000, 48000)])
    if (hari === 6) baris.push([tgl, 'SETOR TUNAI HASIL PENJUALAN', '', antara(1000000, 2000000, 50000)])
    if (acak() < 0.09 || (bln === 4 && tglN === 25)) baris.push([tgl, 'TRF MASUK PESANAN NASI BOX', '', antara(350000, 1200000, 10000)])
  }
  if (hari === 1 || hari === 3 || hari === 5) baris.push([tgl, 'TRF KE TOKO SEMBAKO BERKAH', antara(500000, 900000, 5000), ''])
  if (hari === 2) baris.push([tgl, 'PEMBAYARAN SUPPLIER AYAM POTONG', antara(400000, 650000, 5000), ''])
  if (hari === 4) baris.push([tgl, 'BELI GAS LPG 3KG AGEN', antara(150000, 200000, 5000), ''])
  if (tglN === 5) baris.push([tgl, 'TRF SEWA KIOS', 1200000, ''])
  if (tglN === 8) baris.push([tgl, 'PEMBAYARAN PLN', antara(450000, 650000), ''])
  if (tglN === 12) baris.push([tgl, 'PEMBAYARAN PDAM', antara(90000, 130000), ''])
  if (tglN === 15) baris.push([tgl, 'PEMBAYARAN INDIHOME', 330000, ''])
  if (tglN === 10 || tglN === 24) baris.push([tgl, 'TARIK TUNAI ATM', antara(1500000, 2500000, 50000), ''])
  if (tglN === 20) baris.push([tgl, 'TRF PRIBADI KIRIM ORANG TUA', 500000, ''])
  if (tglN === 28) baris.push([tgl, 'TRF GAJI KARYAWAN', 3600000, ''])
  if (bln === 6 && tglN === 14) baris.push([tgl, 'BELI FREEZER UNTUK USAHA', 4200000, ''])
  if (tglN === akhirBulan) baris.push([tgl, 'BIAYA ADM REKENING', 12500, ''])
}
let saldo = SALDO_AWAL
const isi = baris.slice(1).map((r) => { saldo += (Number(r[3]) || 0) - (Number(r[2]) || 0); return [...r, saldo] })
const kepala = ['No. rekening : 1380012345678', 'Nama : SITI RAHMAWATI', 'Periode : 01/05/2026 - 31/10/2026', '']
writeFileSync(new URL('../public/contoh-mutasi.csv', import.meta.url), kepala.join('\n') + '\n' + [[...baris[0], 'Saldo'], ...isi].map((r) => r.join(',')).join('\n') + '\n')
console.log('saldo terendah:', Math.min(...isi.map((r) => r[4])), 'akhir:', saldo)
console.log('baris:', baris.length - 1)
