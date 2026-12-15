// Mengubah baris teks hasil pembacaan PDF (item per baris: { str, x, y }) menjadi teks CSV.
// Terpisah dari pdf.js supaya bisa dites di Node tanpa pdf.js dan browser.
import { bacaTanggal } from './parse.js'

const KEPALA = [
  ['tanggal', /(tanggal|tgl|date|waktu)/i],
  ['keterangan', /(keterangan|deskripsi|uraian|description|remark|berita|rincian|merchant|detail|nama)/i],
  ['debit', /(debit|debet|keluar|withdraw|pengeluaran)/i],
  ['kredit', /(kredit|credit|masuk|deposit|pemasukan)/i],
  ['nominal', /(nominal|jumlah|amount|mutasi|nilai|total)/i],
  ['tipe', /(tipe|jenis|type|d\/?k|db\/?cr|cr\/?db|posisi)/i],
  ['saldo', /(saldo|balance)/i],
]

// Penanda arah yang dicetak terpisah di belakang nominal, misalnya "21,000.00 DB" di mutasi BCA.
const PENANDA = /^(db|cr|dr|d|k|debit|kredit)$/i
// Teks yang bukan bagian transaksi: ringkasan akhir, nomor halaman, kaki halaman.
const BUKAN_TRANSAKSI = /^(saldo (awal|akhir)|mutasi (cr|db)|bersambung|transaksi tidak tersedia)|(halaman|page)\s+\d+\s*(\/|dari|of)\s*\d+|^(halaman|page)\s+\d+/i
const KEPALA_ULANG = (t) => /\b(tanggal|tgl|date)\b/i.test(t) && /\b(debit|debet|kredit|credit|nominal|jumlah|saldo|mutasi)\b/i.test(t)

const HURUF_TERPISAH = /^(\S ){3,}\S/

// Blok identitas. Dua gaya dikenali, format lain tidak ditebak:
// BCA: nama pemilik sebaris dengan "NO. REKENING" (di kirinya), alamat di margin kiri di bawahnya.
// BRI: baris "Kepada Yth. / To :", lalu nama dan alamat di margin kiri sampai baris "No. Rekening".
const LABEL_REK = /^no\.?\s*rek(ening)?$/i
const nomorRekening = (b) => {
  const i = b.findIndex((x) => LABEL_REK.test(x.str.trim()))
  return b.slice(i + 1).map((x) => x.str.replace(/^[:\s]+/, '').trim()).find((s) => /\d/.test(s)) ?? ''
}
function bacaIdentitas(baris) {
  const kiriDari = (xKiri) => (b) => (b[0] && b[0].x <= xKiri + 15 ? b[0].str.trim() : '')

  const iNama = baris.findIndex((b) => b.some((x, i) => i > 0 && LABEL_REK.test(x.str.trim())))
  if (iNama >= 0) {
    const kiri = kiriDari(baris[iNama][0].x)
    const nama = kiri(baris[iNama])
    if (!nama) return null
    const alamat = []
    for (const b of baris.slice(iNama + 1)) {
      const s = kiri(b)
      if (!s) continue
      if (HURUF_TERPISAH.test(s) || s === '•') break
      if (!/^indonesia$/i.test(s)) alamat.push(s)
    }
    return { nama, alamat: alamat.join(', '), rekening: nomorRekening(baris[iNama]) }
  }

  const iKepada = baris.findIndex((b) => /^kepada yth/i.test(b[0]?.str.trim() ?? ''))
  if (iKepada < 0) return null
  const kiri = kiriDari(baris[iKepada][0].x)
  const isi = []
  let rekening = ''
  for (const b of baris.slice(iKepada + 1, iKepada + 12)) {
    if (LABEL_REK.test(b[0]?.str.trim() ?? '')) { rekening = nomorRekening(b); break }
    const s = kiri(b)
    if (s) isi.push(s)
  }
  if (!rekening || !isi.length) return null
  return { nama: isi[0], alamat: isi.slice(1).join(', '), rekening }
}

const jenisKepala = (teks) => KEPALA.find(([, pola]) => pola.test(teks.trim()))?.[0] ?? null
const csvCell = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`
const adalahTanggal = (s) => bacaTanggal(s, 2000, true) != null
// Baris transaksi selalu diawali tanggal (kolom pertama atau kedua, kalau ada nomor urut).
const barisTanggal = (baris) => baris.slice(0, 2).some((x) => adalahTanggal(x.str.trim()))

export function buatBaris(items) {
  const baris = []
  for (const item of items.filter((x) => x.str.trim()).sort((a, b) => b.y - a.y || a.x - b.x)) {
    let target = baris.find((b) => Math.abs(b.y - item.y) <= 2.5)
    if (!target) { target = { y: item.y, items: [] }; baris.push(target) }
    target.items.push(item)
  }
  return baris.sort((a, b) => b.y - a.y).map((b) => b.items.sort((a, c) => a.x - c.x))
}

function isiSel(baris, header, batas) {
  const sel = Array(header.length).fill('')
  const iKet = header.indexOf('keterangan')
  let terakhir = -1
  for (const item of baris) {
    const s = item.str.trim()
    if (!s) continue
    let k
    if (terakhir >= 0 && PENANDA.test(s)) k = terakhir
    else {
      const p = batas.slice(1, -1).findIndex((x) => item.x < x)
      k = p < 0 ? header.length - 1 : p
      // Label jenis transaksi sering dicetak di bawah judul tanggal. Itu keterangan, bukan tanggal.
      if (header[k] === 'tanggal' && iKet >= 0 && !adalahTanggal(s)) k = iKet
      if (header[k] === 'lain') {
        if (iKet < 0 || /^\d{1,6}$/.test(s)) continue
        k = iKet
      }
    }
    sel[k] = `${sel[k]} ${s}`.trim()
    terakhir = k
  }
  return sel
}

// semuaBaris: baris per halaman, dengan null sebagai pemisah halaman.
export function susunCsv(semuaBaris) {
  let kepala = null
  let posisi = []
  let batas = []
  for (let i = 0; i < Math.min(semuaBaris.length, 250); i++) {
    const baris = semuaBaris[i]
    if (!baris) continue
    const ketemu = baris.map((item) => ({ item, jenis: jenisKepala(item.str) })).filter((x) => x.jenis)
    const jenis = new Set(ketemu.map((x) => x.jenis))
    if (jenis.has('tanggal') && (jenis.has('debit') || jenis.has('kredit') || jenis.has('nominal'))) {
      kepala = i
      // Judul yang tidak dikenali (mis. CBG) tetap jadi kolom, supaya isinya tidak menempel ke kolom nominal.
      posisi = baris.map((item) => ({ item, jenis: jenisKepala(item.str) ?? 'lain' })).sort((a, b) => a.item.x - b.item.x)
      batas = posisi.map((x, j) => (j === 0 ? -Infinity : (posisi[j - 1].item.x + x.item.x) / 2))
      batas.push(Infinity)
      break
    }
  }
  if (kepala == null) {
    const adaTeks = semuaBaris.some((b) => b && b.length)
    throw new Error(adaTeks
      ? 'Kolom PDF belum dikenali. Pastikan ada judul seperti Tanggal, Keterangan, Debit/Kredit, atau Nominal.'
      : 'PDF ini tampaknya hasil pindai/gambar. OCR belum tersedia, jadi unggah PDF yang teksnya bisa diseleksi.')
  }

  const header = posisi.map((x) => x.jenis)
  const iKet = header.indexOf('keterangan')
  // Mutasi bank sering mencetak tanggal tanpa tahun. Tahunnya ada di judul "Periode".
  const periode = semuaBaris.slice(0, kepala).filter(Boolean).map((b) => b.map((x) => x.str).join(' '))
    .map((t) => t.match(/period[e]?\b.*?\b(20\d\d)\b/i)).find(Boolean)
  const id = bacaIdentitas(semuaBaris.slice(0, kepala).filter(Boolean))
  const hasil = [
    ...(periode ? [['Periode', periode[1]]] : []),
    ...(id ? [['Nama', id.nama], ...(id.alamat ? [['Alamat', id.alamat]] : []), ...(id.rekening ? [['No. rekening', id.rekening]] : [])] : []),
    header,
  ]
  let terakhir = null
  for (const baris of semuaBaris.slice(kepala + 1)) {
    if (!baris) { terakhir = null; continue }
    const teks = baris.map((x) => x.str).join(' ').trim()
    if (barisTanggal(baris)) {
      terakhir = isiSel(baris, header, batas)
      hasil.push(terakhir)
    } else if (BUKAN_TRANSAKSI.test(teks) || KEPALA_ULANG(teks)) {
      terakhir = null
    } else if (terakhir && iKet >= 0 && teks) {
      terakhir[iKet] = `${terakhir[iKet]} ${teks}`.trim()
    }
  }
  return hasil.map((row) => row.map(csvCell).join(',')).join('\n')
}
