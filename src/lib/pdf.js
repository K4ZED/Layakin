import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { buatBaris, susunCsv } from './tabelPdf.js'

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
    semuaBaris.push(...buatBaris(items), null)
  }
  await pdf.destroy()

  return susunCsv(semuaBaris)
}
