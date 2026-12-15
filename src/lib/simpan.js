// Penyimpanan draf di browser. Semua data tetap di perangkat pengguna.
const KUNCI_DRAF = 'layakin-draf-v1'
const KUNCI_FORM = 'layakin-form-v1'

function simpanJson(kunci, nilai) {
  try {
    localStorage.setItem(kunci, JSON.stringify(nilai))
    return true
  } catch {
    return false
  }
}

function ambilJson(kunci, cadangan = null) {
  try {
    const teks = localStorage.getItem(kunci)
    return teks ? JSON.parse(teks) : cadangan
  } catch {
    return cadangan
  }
}

function hapus(kunci) {
  try {
    localStorage.removeItem(kunci)
  } catch {}
}

// Tanggal disimpan sebagai teks ISO supaya bisa dipulihkan jadi objek Date.
export function simpanDraf(mentah) {
  if (!mentah) return hapus(KUNCI_DRAF)
  return simpanJson(KUNCI_DRAF, {
    ...mentah,
    transaksi: mentah.transaksi.map((t) => ({ ...t, tanggal: t.tanggal.toISOString() })),
  })
}

export function ambilDraf() {
  const draf = ambilJson(KUNCI_DRAF)
  if (!draf || !Array.isArray(draf.transaksi)) return null
  const transaksi = draf.transaksi
    .map((t) => ({ ...t, tanggal: new Date(t.tanggal) }))
    .filter((t) => !Number.isNaN(t.tanggal.getTime()))
  if (!transaksi.length) return null
  return { ...draf, transaksi }
}

export function simpanForm(nilai) {
  return simpanJson(KUNCI_FORM, nilai)
}

export function ambilForm() {
  return ambilJson(KUNCI_FORM)
}

export function hapusForm() {
  hapus(KUNCI_FORM)
}
