// Mengisi sebagian data pelengkap langsung dari file mutasi.
import { angsuran } from './berkas.js'
import { rupiah } from './format.js'

const rapikanNama = (s) => s.toLowerCase().replace(/\b\w/g, (h) => h.toUpperCase())
// Alamat di mutasi dicetak kapital. RT, RW, dan nomor gang romawi tetap kapital.
const rapikanAlamat = (s) => rapikanNama(s).replace(/\b(Rt|Rw)(?=\d|\b)/g, (h) => h.toUpperCase()).replace(/\b(Gg\.?|Gang) ([IVXivx]+)\b/g, (_, g, r) => `${g} ${r.toUpperCase()}`)

export function isiOtomatis(data, lap, lr) {
  const nilai = {}
  const asal = {}
  const info = data.info || {}

  if (info.pemilik) { nilai.pemilik = rapikanNama(info.pemilik); asal.pemilik = 'Dari nama pemilik rekening di file.' }
  if (info.alamat) { nilai.alamat = rapikanAlamat(info.alamat); asal.alamat = 'Dari alamat di mutasi, biasanya alamat tempat tinggal. Ubah ke alamat usaha kalau berbeda.' }
  if (info.saldoAwal != null) { nilai.saldoAwal = String(Math.round(info.saldoAwal)); asal.saldoAwal = data.berkas?.length > 1 ? 'Jumlah saldo awal tiap rekening dari file. Periksa kalau ada file dari rekening yang sama tanpa nomor rekening.' : 'Dari kolom saldo di file.' }

  if (lap.arus.investasi > 0) asal.peralatan = `Pembelian peralatan ${rupiah(lap.arus.investasi)} dari mutasi sudah ditambahkan otomatis.`

  if (lap.arus.angsuran > 0) {
    asal.utangBank = `Ada angsuran pinjaman sekitar ${rupiah(lap.arus.angsuran / lap.bulan.length)} per bulan di mutasi. Isi sisa pinjamannya.`
  } else {
    nilai.utangBank = '0'
    asal.utangBank = 'Tidak ada angsuran pinjaman di mutasi.'
  }

  if (lr.labaBulanan > 0) {
    const maksCicil = lr.labaBulanan * 0.35
    const satuJuta = angsuran(1000000, 6, 24)
    const plafon = Math.min(100, Math.floor(maksCicil / satuJuta)) * 1000000
    if (plafon > 0) { nilai.plafon = String(plafon); asal.plafon = 'Saran: angsuran tidak lebih dari 35% laba bulanan. Boleh diubah.' }
  }

  return { nilai, asal }
}
