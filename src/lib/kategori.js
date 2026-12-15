export const KATEGORI_MASUK = ['Penjualan QRIS', 'Penjualan transfer', 'Pemasukan lain']
export const KATEGORI_KELUAR = ['Bahan baku', 'Sewa', 'Listrik, air, internet', 'Gaji', 'Biaya bank', 'Pengeluaran lain']
// Tidak dihitung sebagai pendapatan atau beban usaha
export const NON_USAHA = ['Modal dan pinjaman', 'Tarik tunai dan pribadi', 'Pembelian peralatan', 'Angsuran pinjaman']

const ATURAN_KELUAR = [
  ['Angsuran pinjaman', /(angsuran|cicilan|leasing|adira|fif|bayar pinjaman|kredit motor)/i],
  ['Tarik tunai dan pribadi', /(tarik tunai|tarikan|atm|prive|pribadi)/i],
  ['Sewa', /(sewa|kontrak|kios|ruko)/i],
  ['Listrik, air, internet', /(pln|listrik|token|pdam|air|internet|wifi|indihome|pulsa|telkom|paket data)/i],
  ['Gaji', /(gaji|upah|honor|karyawan|pegawai)/i],
  ['Biaya bank', /(admin|adm|biaya|pajak|bunga|fee|mdr)/i],
  ['Pembelian peralatan', /(peralatan|etalase|kulkas|freezer|kompor|mesin|gerobak|showcase)/i],
  ['Bahan baku', /(bahan|belanja|supplier|suplier|grosir|toko|pasar|sembako|agen|stok|beli|kulak)/i],
]

const ATURAN_MASUK = [
  ['Modal dan pinjaman', /(modal|pinjaman|pencairan|kredit|kur|setoran modal)/i],
  ['Penjualan QRIS', /(qris|qr|merchant|settlement|gopay|ovo|dana|shopeepay|linkaja)/i],
  ['Penjualan transfer', /(trf|transfer|trsf|bi-?fast|setor|pembayaran|bayar)/i],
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
  arah === 'masuk' ? [...KATEGORI_MASUK, 'Modal dan pinjaman'] : [...KATEGORI_KELUAR, 'Pembelian peralatan', 'Angsuran pinjaman', 'Tarik tunai dan pribadi']
