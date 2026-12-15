// Menggabungkan hasil baca beberapa file mutasi (beda bank atau beda rekening) menjadi satu data.
import { tebakKategoriDetail, TRANSFER } from './kategori.js'

const POLA_TRANSFER = /\b(trf|trsf|transfer|bi-?fast|pindah ?buku|pemindahbukuan|overbooking)\b/i
const HARI = 86400000
const tgl = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const kunciTrx = (t) => `${t.tanggal.getTime()}|${t.arah}|${t.nominal}|${t.keterangan.replace(/\s+/g, ' ').toLowerCase()}`

// hasil: [{ nama, transaksi, dilewati, info }], satu per file, keluaran bacaCsv.
// shortcut: rekening tanpa nomor (CSV) dianggap rekening berbeda per file, jadi tidak ada deteksi periode ganda untuknya.
export function gabungkan(hasil) {
  const berkas = hasil.map((h, i) => {
    const rekening = String(h.info?.rekening ?? '').replace(/\D/g, '')
    const t = h.transaksi
    return { i, nama: h.nama, rekening, akun: rekening || `file:${i}`, awal: t[0].tanggal, akhir: t[t.length - 1].tanggal, transaksi: [], ganda: 0 }
  })

  // Periode yang tumpang tindih pada rekening yang sama: transaksi yang sama hanya dihitung sekali.
  const urut = [...berkas].sort((a, b) => a.awal - b.awal)
  const sudah = new Map()
  for (const b of urut) {
    if (!sudah.has(b.akun)) sudah.set(b.akun, new Map())
    const m = sudah.get(b.akun)
    const hitung = new Map()
    for (const t of hasil[b.i].transaksi) {
      const k = kunciTrx(t)
      const n = (hitung.get(k) ?? 0) + 1
      hitung.set(k, n)
      if (n <= (m.get(k) ?? 0)) { b.ganda++; continue }
      b.transaksi.push({ ...t, _akun: b.akun, sumber: b.i })
    }
    for (const [k, n] of hitung) m.set(k, Math.max(m.get(k) ?? 0, n))
  }

  const semua = berkas.flatMap((b) => b.transaksi)
  for (const t of semua) {
    const k = tebakKategoriDetail(t)
    t.kategori = k.nama
    t.yakin = k.yakin
  }

  // Transfer antar rekening sendiri: keluar di satu rekening, masuk di rekening lain, nominal sama, selisih maksimal 1 hari.
  const masuk = new Map()
  for (const t of semua) {
    if (t.arah === 'masuk' && POLA_TRANSFER.test(t.keterangan)) masuk.set(t.nominal, [...(masuk.get(t.nominal) ?? []), t])
  }
  let transfer = 0
  for (const t of semua) {
    if (t.arah !== 'keluar' || t.kategori === TRANSFER || !POLA_TRANSFER.test(t.keterangan)) continue
    const lawan = masuk.get(t.nominal)?.find((c) => c._akun !== t._akun && c.kategori !== TRANSFER && Math.abs(c.tanggal - t.tanggal) <= HARI)
    if (!lawan) continue
    for (const x of [t, lawan]) { x.kategori = TRANSFER; x.yakin = true }
    transfer++
  }

  semua.sort((a, b) => a.tanggal - b.tanggal)
  semua.forEach((t, i) => { t.id = i; delete t._akun })

  // Saldo awal: saldo awal file paling awal di tiap rekening, dijumlahkan. Kosong kalau ada rekening tanpa kolom saldo.
  const awalAkun = new Map()
  for (const b of urut) if (!awalAkun.has(b.akun)) awalAkun.set(b.akun, hasil[b.i].info?.saldoAwal ?? null)
  const nilai = [...awalAkun.values()]
  const info = {}
  const pertama = (k) => hasil.map((h) => h.info?.[k]).find(Boolean)
  if (pertama('pemilik')) info.pemilik = pertama('pemilik')
  if (pertama('alamat')) info.alamat = pertama('alamat')
  if (nilai.every((v) => v != null)) info.saldoAwal = nilai.reduce((s, v) => s + v, 0)

  return {
    nama: hasil.length === 1 ? hasil[0].nama : `${hasil.length} file`,
    dilewati: hasil.reduce((s, h) => s + h.dilewati, 0),
    info,
    transaksi: semua,
    berkas: berkas.map((b) => ({ nama: b.nama, rekening: b.rekening, awal: tgl(b.awal), akhir: tgl(b.akhir), jumlah: b.transaksi.length, ganda: b.ganda })),
    transfer,
  }
}
