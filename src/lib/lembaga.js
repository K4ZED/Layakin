// Profil penilaian lembaga untuk prototype.
// Bobot, plafon, dan bunga di bawah ini CONTOH buatan tim, bukan syarat atau penawaran resmi lembaga mana pun.
// Di versi nyata, lembaga mitra mengisi sendiri bobot dan syaratnya lewat paket Mitra.

export const KOLEKTIBILITAS = [
  { nilai: 0, label: 'Belum pernah punya pinjaman' },
  { nilai: 1, label: 'Kol 1: Lancar' },
  { nilai: 2, label: 'Kol 2: Dalam perhatian khusus (telat 1 sampai 90 hari)' },
  { nilai: 3, label: 'Kol 3: Kurang lancar' },
  { nilai: 4, label: 'Kol 4: Diragukan' },
  { nilai: 5, label: 'Kol 5: Macet' },
]

const NAMA_KOMPONEN = {
  riwayat: 'lama riwayat transaksi',
  stabil: 'pendapatan yang stabil',
  margin: 'margin laba',
  aktif: 'keaktifan transaksi harian',
  kas: 'arus kas yang positif',
}

export const LEMBAGA = [
  {
    id: 'bumn-kur', nama: 'Bank BUMN', produk: 'Program KUR Mikro',
    bobot: { riwayat: 3, stabil: 2, margin: 2, aktif: 1, kas: 2 },
    minBulan: 6, maksKol: 1, minSkor: 70, plafon: 100, bunga: 6,
  },
  {
    id: 'swasta', nama: 'Bank swasta', produk: 'Kredit usaha mikro',
    bobot: { riwayat: 1, stabil: 2, margin: 3, aktif: 1, kas: 3 },
    minBulan: 12, maksKol: 1, minSkor: 75, plafon: 200, bunga: 14,
  },
  {
    id: 'syariah', nama: 'Bank syariah', produk: 'Pembiayaan usaha mikro',
    bobot: { riwayat: 1, stabil: 3, margin: 2, aktif: 1, kas: 2 },
    minBulan: 6, maksKol: 1, minSkor: 65, plafon: 100, bunga: 10,
  },
  {
    id: 'bpr', nama: 'BPR', produk: 'Kredit modal kerja',
    bobot: { riwayat: 1, stabil: 2, margin: 1, aktif: 3, kas: 2 },
    minBulan: 3, maksKol: 2, minSkor: 60, plafon: 50, bunga: 18,
  },
  {
    id: 'koperasi', nama: 'Koperasi simpan pinjam', produk: 'Pinjaman anggota',
    bobot: { riwayat: 1, stabil: 1, margin: 1, aktif: 2, kas: 2 },
    minBulan: 3, maksKol: 2, minSkor: 55, plafon: 25, bunga: 15, catatan: 'Perlu terdaftar sebagai anggota koperasi.',
  },
]

// slik: null kalau iDeb belum diunggah, atau angka 0 sampai 5
export function nilaiLembaga(skor, lap, slik) {
  return LEMBAGA.map((l) => {
    const totalBobot = Object.values(l.bobot).reduce((a, b) => a + b, 0)
    const skorL = Math.round(
      (100 * skor.komponen.reduce((a, k) => a + (l.bobot[k.key] || 0) * (k.nilai / k.maks), 0)) / totalBobot,
    )
    const urutBobot = Object.entries(l.bobot).sort((a, b) => b[1] - a[1])
    const utama = urutBobot.filter(([, w]) => w === urutBobot[0][1]).map(([k]) => NAMA_KOMPONEN[k])

    const n = lap.bulan.length
    const syarat = [
      { teks: `Riwayat transaksi minimal ${l.minBulan} bulan`, status: n >= l.minBulan ? 'ya' : 'tidak', detail: `${n} bulan` },
      { teks: `Skor untuk lembaga ini minimal ${l.minSkor}`, status: skorL >= l.minSkor ? 'ya' : 'tidak', detail: `${skorL}` },
      {
        teks: l.maksKol === 1 ? 'Riwayat kredit lancar (Kol 1) di SLIK OJK' : 'Riwayat kredit paling buruk Kol 2 di SLIK OJK',
        status: slik == null ? 'belum' : slik <= l.maksKol ? 'ya' : 'tidak',
        detail: slik == null ? 'belum dicek' : slik === 0 ? 'belum pernah pinjam' : `Kol ${slik}`,
      },
    ]
    const gagal = syarat.filter((s) => s.status === 'tidak').length
    const belum = syarat.filter((s) => s.status === 'belum').length
    const status = gagal ? 'Belum cocok' : belum ? 'Cocok, cek SLIK dulu' : 'Cocok'
    const peringkat = gagal ? 2 : belum ? 1 : 0
    return { ...l, skorL, utama, syarat, status, peringkat }
  })
}

export const URUTAN = {
  cocok: { label: 'Paling cocok', fn: (a, b) => a.peringkat - b.peringkat || b.skorL - a.skorL },
  plafon: { label: 'Plafon terbesar', fn: (a, b) => b.plafon - a.plafon || a.peringkat - b.peringkat },
  bunga: { label: 'Bunga terendah', fn: (a, b) => a.bunga - b.bunga || a.peringkat - b.peringkat },
}
