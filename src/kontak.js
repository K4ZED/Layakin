// Data kontak tim, tampil publik di landing. Nilai asli diisi lewat .env (lihat .env.example),
// atau lewat Environment Variables di hosting, karena .env tidak ikut ke repo.
// Kalau email dan telepon sama-sama kosong, dipakai nilai contoh supaya situs tidak tampil kosong.
// Domain .example dan nomor berawalan 0 dipilih karena tidak mungkin milik orang sungguhan.
const ambil = (k) => import.meta.env[k]?.trim() || ''

const email = ambil('VITE_EMAIL_TIM')
const telepon = ambil('VITE_TELEPON')
const contoh = !email && !telepon

export const KONTAK = {
  email: email || (contoh ? 'halo@layakin.example' : ''),
  telepon: telepon || (contoh ? '(0271) 000-0000' : ''),
  alamat: ambil('VITE_ALAMAT') || 'Surakarta (Solo), Jawa Tengah',
  instagram: ambil('VITE_INSTAGRAM').replace(/^@/, ''),
  contoh,
}
