import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

const KEPALA = [
  ['tanggal', /(tanggal|tgl|date|waktu)/i],
  ['keterangan', /(keterangan|deskripsi|uraian|description|remark|berita|rincian|merchant|detail|nama)/i],
  ['debit', /(debit|debet|keluar|withdraw|pengeluaran)/i],
  ['kredit', /(kredit|credit|masuk|deposit|pemasukan)/i],
  ['nominal', /(nominal|jumlah|amount|mutasi|nilai|total)/i],
  ['tipe', /(tipe|jenis|type|d\/?k|db\/?cr|cr\/?db|posisi)/i],
  ['saldo', /(saldo|balance)/i],
]

function jenisKepala(teks) {
  const t = teks.trim()
  return KEPALA.find(([, pola]) => pola.test(t))?.[0] ?? null
}

function buatBaris(items) {
  const baris = []
  for (const item of items.filter((x) => x.str.trim()).sort((a, b) => b.y - a.y || a.x - b.x)) {
    let target = baris.find((b) => Math.abs(b.y - item.y) <= 2.5)
    if (!target) { target = { y: item.y, items: [] }; baris.push(target) }
    target.items.push(item)
  }
  return baris.sort((a, b) => b.y - a.y).map((b) => b.items.sort((a, c) => a.x - c.x))
}

function csvCell(v) { return `"${String(v ?? '').replaceAll('"', '""')}"` }

export async function bacaTeksPdf(file) {
  const pdfjs = await import('pdfjs-dist/build/pdf.mjs')
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
  if (file.size > 25 * 1024 * 1024) throw new Error('Ukuran PDF terlalu besar. Maksimal 25 MB.')
  const bytes = new Uint8Array(await file.arrayBuffer())
  const loading = pdfjs.getDocument({ data: bytes })
  let pdf
  try { pdf = await loading.promise } catch (e) {
    if (e?.name === 'PasswordException') throw new Error('PDF dilindungi kata sandi. Buka proteksinya lalu unggah kembali.')
    throw new Error('PDF tidak bisa dibuka. Pastikan file tidak rusak atau dilindungi kata sandi.')
  }
  if (pdf.numPages > 100) throw new Error('PDF terlalu panjang. Maksimal 100 halaman per berkas.')

  const semuaBaris = []
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n)
    const content = await page.getTextContent()
    const items = content.items.map((x) => ({ str: x.str, x: x.transform[4], y: x.transform[5] }))
    semuaBaris.push(...buatBaris(items))
  }
  await pdf.destroy()

  let kepala = null
  let posisi = []
  let batas = []
  for (let i = 0; i < Math.min(semuaBaris.length, 250); i++) {
    const baris = semuaBaris[i]
    const ketemu = baris.map((item) => ({ item, jenis: jenisKepala(item.str) })).filter((x) => x.jenis)
    const jenis = new Set(ketemu.map((x) => x.jenis))
    if (jenis.has('tanggal') && (jenis.has('debit') || jenis.has('kredit') || jenis.has('nominal'))) {
      kepala = i
      posisi = ketemu.sort((a, b) => a.item.x - b.item.x)
      batas = posisi.map((x, j) => j === 0 ? -Infinity : (posisi[j - 1].item.x + x.item.x) / 2)
      batas.push(Infinity)
      break
    }
  }
  if (kepala == null) {
    const adaTeks = semuaBaris.some((b) => b.length)
    throw new Error(adaTeks
      ? 'Kolom PDF belum dikenali. Pastikan ada judul seperti Tanggal, Keterangan, Debit/Kredit, atau Nominal.'
      : 'PDF ini tampaknya hasil pindai/gambar. OCR belum tersedia, jadi unggah PDF yang teksnya bisa diseleksi.')
  }

  const header = posisi.map((x) => x.jenis)
  const barisData = [header]
  let transaksiTerakhir = null
  for (const baris of semuaBaris.slice(kepala + 1)) {
    const sel = Array(header.length).fill('')
    for (const item of baris) {
      const posisiKolom = batas.slice(1, -1).findIndex((x) => item.x < x)
      const kolom = posisiKolom < 0 ? header.length - 1 : posisiKolom
      sel[kolom] = `${sel[kolom]} ${item.str}`.trim()
    }
    const teks = sel.join(' ')
    if (/\b(tanggal|tgl|date)\b/i.test(teks) && /\b(debit|debet|kredit|credit|nominal|jumlah|saldo)\b/i.test(teks)) continue
    if (/(\d{1,2}[/.\-]\d{1,2}([/.\-]\d{2,4})?|\d{4}[/.\-]\d{1,2}[/.\-]\d{1,2})/.test(teks)) {
      transaksiTerakhir = sel
      barisData.push(sel)
    } else if (transaksiTerakhir) {
      const idx = header.indexOf('keterangan')
      if (idx >= 0 && teks.trim() && !/^(halaman|page)\s+\d+/i.test(teks.trim())) {
        transaksiTerakhir[idx] = `${transaksiTerakhir[idx]} ${teks}`.trim()
      }
    }
  }
  return barisData.map((row) => row.map(csvCell).join(',')).join('\n')
}
