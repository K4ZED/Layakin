export const KATEGORI_MASUK = ['Penjualan QRIS', 'Penjualan transfer', 'Pemasukan lain']
export const KATEGORI_KELUAR = ['Bahan baku', 'Sewa', 'Listrik, air, internet', 'Gaji', 'Biaya bank', 'Pengeluaran lain']
// Tidak dihitung sebagai pendapatan atau beban usaha
export const TRANSFER = 'Transfer antar rekening'
export const NON_USAHA = ['Modal dan pinjaman', 'Tarik tunai dan pribadi', 'Pembelian peralatan', 'Angsuran pinjaman', TRANSFER]

// \b wajib: tanpa batas kata, "kur" cocok ke "KURNIAWAN" dan "fee" ke "COFFEE".
const ATURAN_KELUAR = [
  ['Biaya bank', /\b(fee|biaya|admin|adm|administrasi)\b.*\batm\b/i],
  ['Angsuran pinjaman', /\b(angsuran|cicilan|leasing|adira|fif|bayar pinjaman|kredit motor)\b/i],
  ['Tarik tunai dan pribadi', /\b(tarik tunai|tarikan|atm|prive|pribadi)\b/i],
  ['Sewa', /\b(sewa|kontrak|kios|ruko)\b/i],
  ['Listrik, air, internet', /\b(pln|listrik|token|pdam|air|internet|wifi|indihome|pulsa|telkom|paket data)\b/i],
  ['Gaji', /\b(gaji|upah|honor|karyawan|pegawai)\b/i],
  ['Biaya bank', /\b(admin|adm|administrasi|biaya|pajak|bunga|fee|mdr)\b/i],
  ['Pembelian peralatan', /\b(peralatan|etalase|kulkas|freezer|kompor|mesin|gerobak|showcase)\b/i],
  ['Bahan baku', /\b(bahan|belanja|supplier|suplier|grosir|toko|pasar|sembako|agen|stok|beli|pembelian|kulak|kulakan)\b/i],
]

const ATURAN_MASUK = [
  ['Modal dan pinjaman', /\b(modal|pinjaman|pencairan|kur|setoran modal)\b/i],
  ['Penjualan QRIS', /\b(qris|qr|merchant|settlement|gopay|ovo|dana|shopeepay|linkaja)\b/i],
  ['Penjualan transfer', /\b(trf|transfer|trsf|bi-?fast|setor|setoran|pembayaran|bayar)\b/i],
]

export function tebakKategoriDetail(t) {
  const aturan = t.arah === 'masuk' ? ATURAN_MASUK : ATURAN_KELUAR
  for (const [nama, pola] of aturan) if (pola.test(t.keterangan)) return { nama, yakin: true }
  if (t.arah === 'masuk') return { nama: t.keterangan ? 'Pemasukan lain' : 'Penjualan QRIS', yakin: false }
  return { nama: 'Pengeluaran lain', yakin: false }
}

export function tebakKategori(t) {
  return tebakKategoriDetail(t).nama
}

export const pilihanKategori = (arah) =>
  arah === 'masuk' ? [...KATEGORI_MASUK, 'Modal dan pinjaman', TRANSFER] : [...KATEGORI_KELUAR, 'Pembelian peralatan', 'Angsuran pinjaman', 'Tarik tunai dan pribadi', TRANSFER]
