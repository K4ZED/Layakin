// Data kontak tim. Semua diisi lewat .env (lihat .env.example) dan tampil publik di landing.
// Yang kosong tidak ditampilkan, supaya tidak ada kontak karangan.
const ambil = (k) => import.meta.env[k]?.trim() || ''

export const KONTAK = {
  email: ambil('VITE_EMAIL_TIM'),
  alamat: ambil('VITE_ALAMAT'),
  telepon: ambil('VITE_TELEPON'),
  instagram: ambil('VITE_INSTAGRAM').replace(/^@/, ''),
}
