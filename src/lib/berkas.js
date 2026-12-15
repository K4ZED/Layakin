// Perhitungan untuk berkas pengajuan kredit: laba rugi bertingkat, posisi keuangan, angsuran, dan ringkasan 5C.
// Ambang di sini adalah aturan perkiraan Layakin, bukan ketentuan resmi bank.

export const PROFIL_KOSONG = {
  usaha: '', pemilik: '', jenis: '', alamat: '', sejak: '', karyawan: '', legalitas: '', npwp: '',
  plafon: '', tenor: '24', bunga: '6', tujuan: '',
  saldoAwal: '', kasTunai: '', piutang: '', persediaan: '', peralatan: '', kendaraan: '', utangUsaha: '', utangBank: '',
}

export const BIDANG_USAHA = [
  'Kuliner (makanan dan minuman)', 'Toko kelontong dan retail', 'Fashion dan konveksi', 'Kerajinan dan produksi rumahan',
  'Jasa (laundry, salon, bengkel, dan lainnya)', 'Pertanian dan peternakan', 'Perikanan', 'Transportasi dan logistik',
  'Pendidikan dan kursus', 'Lainnya',
]

const STOK = { persediaan: 'Stok barang dagangan' }
const BAHAN = { persediaan: 'Stok bahan dan barang jadi' }

// Kolom aset yang wajib per bidang usaha, beserta label yang cocok
export const WAJIB_BIDANG = {
  'Kuliner (makanan dan minuman)': { peralatan: 'Peralatan dapur dan usaha', kasTunai: 'Uang tunai di laci' },
  'Toko kelontong dan retail': { ...STOK, kasTunai: 'Uang tunai di laci', utangUsaha: 'Utang ke pemasok' },
  'Fashion dan konveksi': { ...BAHAN, peralatan: 'Mesin jahit dan peralatan' },
  'Kerajinan dan produksi rumahan': { ...BAHAN, peralatan: 'Peralatan produksi' },
  'Jasa (laundry, salon, bengkel, dan lainnya)': { peralatan: 'Peralatan jasa' },
  'Pertanian dan peternakan': { persediaan: 'Hasil panen atau ternak', peralatan: 'Peralatan dan kandang' },
  'Perikanan': { persediaan: 'Stok ikan atau hasil tangkapan', peralatan: 'Kolam, perahu, peralatan' },
  'Transportasi dan logistik': { kendaraan: 'Kendaraan usaha' },
  'Pendidikan dan kursus': { peralatan: 'Peralatan kursus' },
  'Lainnya': {},
}

export const LABEL_ASET = {
  kasTunai: 'Uang tunai di laci', piutang: 'Piutang pelanggan', persediaan: 'Stok barang atau bahan',
  peralatan: 'Peralatan usaha', kendaraan: 'Kendaraan usaha', utangUsaha: 'Utang ke pemasok',
}

export const KOLOM_ASET = ['kasTunai', 'piutang', 'persediaan', 'peralatan', 'kendaraan', 'utangUsaha']

// Kolom aset yang tidak wajib untuk bidang terpilih diisi 0, yang wajib dikosongkan kalau masih 0 bawaan
export function sesuaikanBidang(p, diubah = {}) {
  const wajib = WAJIB_BIDANG[p.jenis] || {}
  const baru = { ...p }
  for (const k of KOLOM_ASET) {
    if (!wajib[k] && baru[k] === '') baru[k] = '0'
    if (wajib[k] && baru[k] === '0' && !diubah[k]) baru[k] = ''
  }
  return baru
}

export const PROFIL_CONTOH = {
  usaha: 'Warung Makan Mbak Siti', jenis: 'Kuliner (makanan dan minuman)',
  alamat: 'Jl. Kenanga No. 12, Kartasura, Sukoharjo, Jawa Tengah', sejak: '2021', karyawan: '2',
  legalitas: 'NIB dari OSS', npwp: 'Ada',
  tujuan: 'Tambah modal kerja dan beli freezer kedua',
  kasTunai: '1500000', peralatan: '18000000',
}

export const DOKUMEN = [
  { id: 'mutasi', nama: 'Mutasi rekening (PDF atau CSV)', otomatis: true },
  { id: 'lapkeu', nama: 'Laporan keuangan (laba rugi, posisi keuangan, arus kas)', otomatis: true },
  { id: 'ktp', nama: 'KTP pemohon (dan pasangan jika sudah menikah)' },
  { id: 'kk', nama: 'Kartu Keluarga' },
  { id: 'nikah', nama: 'Buku nikah (jika sudah menikah)' },
  { id: 'izin', nama: 'NIB, IUMK, atau Surat Keterangan Usaha dari kelurahan' },
  { id: 'npwp', nama: 'NPWP (biasanya diminta untuk plafon di atas Rp50 juta)' },
  { id: 'foto', nama: 'Foto tempat usaha' },
  { id: 'slik', nama: 'Hasil cek riwayat kredit (SLIK OJK)', dariSlik: true },
]

const n = (v) => Number(String(v ?? '').replace(/\D/g, '')) || 0

export function labaRugi(lap) {
  const bahan = lap.beban['Bahan baku'] || 0
  const operasional = Object.entries(lap.beban).filter(([k]) => k !== 'Bahan baku')
  const labaKotor = lap.totalPendapatan - bahan
  const bulan = lap.bulan.length || 1
  const omzetSetahun = (lap.totalPendapatan / bulan) * 12
  const bebasPajak = 500000000 * (bulan / 12)
  const pajak = Math.round(0.005 * Math.max(0, lap.totalPendapatan - bebasPajak))
  return {
    bahan, operasional, labaKotor,
    totalOperasional: lap.totalBeban - bahan,
    labaSebelumPajak: lap.laba, pajak, omzetSetahun,
    labaBersih: lap.laba - pajak,
    labaBulanan: (lap.laba - pajak) / bulan,
  }
}

export function posisiKeuangan(p, lap) {
  const saldoRekening = n(p.saldoAwal) + lap.kasBersih
  const lancar = [
    ['Kas tunai', n(p.kasTunai)],
    ['Saldo rekening', saldoRekening],
    ['Piutang usaha', n(p.piutang)],
    ['Persediaan barang atau bahan', n(p.persediaan)],
  ]
  const tetap = [
    ['Peralatan usaha', n(p.peralatan) + (lap.arus.investasi || 0)],
    ['Kendaraan usaha', n(p.kendaraan)],
  ]
  const liabilitas = [
    ['Utang usaha ke pemasok', n(p.utangUsaha)],
    ['Pinjaman bank atau lembaga lain', n(p.utangBank)],
  ]
  const jml = (a) => a.reduce((s, [, v]) => s + v, 0)
  const totalAset = jml(lancar) + jml(tetap)
  const totalLiabilitas = jml(liabilitas)
  return {
    lancar, tetap, liabilitas, saldoRekening,
    totalLancar: jml(lancar), totalTetap: jml(tetap), totalAset, totalLiabilitas,
    ekuitas: totalAset - totalLiabilitas,
    rasioModal: totalAset > 0 ? (totalAset - totalLiabilitas) / totalAset : 0,
  }
}

export function angsuran(plafon, bungaTahun, tenor) {
  const r = bungaTahun / 100 / 12
  if (!plafon || !tenor) return 0
  if (r === 0) return plafon / tenor
  return (plafon * r) / (1 - (1 + r) ** -tenor)
}

export function limaC({ p, lap, lr, pk, slik }) {
  const plafon = n(p.plafon)
  const cicil = angsuran(plafon, Number(p.bunga) || 0, Number(p.tenor) || 0)
  const rasioCicil = lr.labaBulanan > 0 ? cicil / lr.labaBulanan : 1
  const lamaUsaha = p.sejak ? new Date().getFullYear() - Number(p.sejak) : null
  const omzet = lap.bulan.map((b) => b.pendapatan)
  const tigaAkhir = omzet.slice(-3).reduce((a, b) => a + b, 0)
  const tigaAwal = omzet.slice(-6, -3).reduce((a, b) => a + b, 0)
  const cukupDataCondition = omzet.length >= 6 && tigaAwal > 0
  const tren = cukupDataCondition ? (tigaAkhir - tigaAwal) / tigaAwal : null
  const pct = (x) => `${Math.round(x * 100)}%`

  const character = slik == null
    ? { warna: 'kuning', nilai: 'Belum dicek', isi: 'Riwayat kredit SLIK belum dicek.' }
    : slik <= 1
      ? { warna: 'hijau', nilai: slik === 0 ? 'Belum pernah pinjam' : 'Lancar', isi: 'Riwayat pembayaran pinjaman baik.' }
      : slik === 2
        ? { warna: 'kuning', nilai: 'Pernah telat', isi: 'Ada keterlambatan bayar. Bank biasanya minta penjelasan.' }
        : { warna: 'merah', nilai: 'Bermasalah', isi: 'Ada pinjaman bermasalah. Perlu diselesaikan dulu.' }
  if (lamaUsaha != null) character.isi += ` Usaha berjalan sejak ${p.sejak} (sekitar ${lamaUsaha} tahun).`

  return {
    cicil, rasioCicil, tren, plafon,
    daftar: [
      { kode: 'Character', judul: 'Watak dan riwayat bayar', ...character },
      {
        kode: 'Capacity', judul: 'Kemampuan bayar',
        warna: !plafon ? 'kuning' : rasioCicil <= 0.35 ? 'hijau' : rasioCicil <= 0.5 ? 'kuning' : 'merah',
        nilai: !plafon ? 'Isi rencana pinjaman' : lr.labaBulanan > 0 ? `${pct(rasioCicil)} dari laba` : 'Laba belum positif',
        isi: plafon ? `Perkiraan angsuran Rp${Math.round(cicil).toLocaleString('id-ID')} per bulan, laba bersih rata-rata Rp${Math.round(lr.labaBulanan).toLocaleString('id-ID')} per bulan.` : 'Jumlah pinjaman belum diisi.',
      },
      {
        kode: 'Capital', judul: 'Modal sendiri',
        warna: pk.rasioModal >= 0.5 ? 'hijau' : pk.rasioModal >= 0.3 ? 'kuning' : 'merah',
        nilai: `${pct(pk.rasioModal)} dari aset`,
        isi: `Modal pemilik Rp${Math.round(pk.ekuitas).toLocaleString('id-ID')} dari total aset Rp${Math.round(pk.totalAset).toLocaleString('id-ID')}.`,
      },
      {
        kode: 'Collateral', judul: 'Agunan',
        warna: !plafon ? 'kuning' : plafon <= 100000000 ? 'hijau' : pk.totalTetap >= plafon ? 'kuning' : 'merah',
        nilai: !plafon ? 'Isi rencana pinjaman' : plafon <= 100000000 ? 'Tanpa agunan tambahan' : 'Perlu agunan',
        isi: !plafon ? 'Jumlah pinjaman belum diisi.' : plafon <= 100000000
          ? 'Untuk KUR sampai Rp100 juta, agunan pokoknya usaha yang dibiayai. Program lain bisa berbeda.'
          : `Aset tetap yang tercatat Rp${Math.round(pk.totalTetap).toLocaleString('id-ID')}.`,
      },
      {
        kode: 'Condition', judul: 'Kondisi usaha',
        warna: !cukupDataCondition ? 'kuning' : tren >= 0 ? 'hijau' : tren >= -0.1 ? 'kuning' : 'merah',
        nilai: !cukupDataCondition ? 'Data belum cukup' : `${tren >= 0 ? 'Naik' : 'Turun'} ${pct(Math.abs(tren))}`,
        isi: `${cukupDataCondition ? 'Omzet 3 bulan terakhir dibanding 3 bulan sebelumnya.' : 'Perlu sedikitnya 6 bulan data dan omzet pada 3 bulan pembanding untuk melihat tren.'} Bidang usaha: ${p.jenis || 'belum diisi'}.`,
      },
    ],
  }
}

// Kalimat "Informasi umum" di catatan berkas. Bagian yang belum diisi dihilangkan, bukan diganti tanda "-".
const isi = (v, cadangan = '') => (v && String(v).trim()) || cadangan
export function infoUmum(p) {
  const jenis = isi(p.jenis).toLowerCase()
  const alamat = isi(p.alamat)
  const sejak = isi(p.sejak)
  const karyawan = isi(p.karyawan)
  const kalimat1 = `${isi(p.usaha, 'Usaha ini')} adalah usaha perorangan milik ${isi(p.pemilik, 'pemohon')}${jenis ? `, bergerak di bidang ${jenis}` : ''}${alamat ? `, beralamat di ${alamat}` : ''}.`
  const kalimat2 = sejak ? `Berdiri sejak ${sejak}${karyawan ? ` dengan ${karyawan} karyawan` : ''}.` : karyawan ? `Memiliki ${karyawan} karyawan.` : ''
  return [kalimat1, kalimat2].filter(Boolean).join(' ')
}
