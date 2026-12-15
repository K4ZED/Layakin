import { useEffect, useState } from 'react'
import Landing from './components/Landing.jsx'
import Aplikasi from './components/Aplikasi.jsx'
import Privasi from './components/Privasi.jsx'

const bacaHalaman = () => {
  const h = window.location.hash
  return h.startsWith('#/app') ? 'app' : h.startsWith('#/privasi') ? 'privasi' : 'beranda'
}

export default function App() {
  const [halaman, setHalaman] = useState(bacaHalaman())
  const [tampilkanKeAtas, setTampilkanKeAtas] = useState(false)

  useEffect(() => {
    const ubah = () => setHalaman(bacaHalaman())
    window.addEventListener('hashchange', ubah)
    return () => window.removeEventListener('hashchange', ubah)
  }, [])

  useEffect(() => {
    // Halaman baru dimuat setelah hash berubah, jadi lompat ke anchor-nya sendiri.
    const id = window.location.hash.slice(1)
    if (halaman !== 'beranda' || !id || id.startsWith('/')) {
      window.scrollTo(0, 0)
      return
    }
    window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
  }, [halaman])

  useEffect(() => {
    const periksaGulir = () => setTampilkanKeAtas(window.scrollY > 420)
    periksaGulir()
    window.addEventListener('scroll', periksaGulir, { passive: true })
    return () => window.removeEventListener('scroll', periksaGulir)
  }, [])

  useEffect(() => {
    let sembunyikan
    const tampilkanScrollbar = () => {
      document.documentElement.classList.add('sedang-gulir')
      window.clearTimeout(sembunyikan)
      sembunyikan = window.setTimeout(() => document.documentElement.classList.remove('sedang-gulir'), 700)
    }
    window.addEventListener('scroll', tampilkanScrollbar, { passive: true })
    return () => {
      window.removeEventListener('scroll', tampilkanScrollbar)
      window.clearTimeout(sembunyikan)
      document.documentElement.classList.remove('sedang-gulir')
    }
  }, [])

  return (
    <>
      {halaman === 'app' ? <Aplikasi /> : halaman === 'privasi' ? <Privasi /> : <Landing />}
      <button
        type="button"
        className={'ke-atas' + (tampilkanKeAtas ? ' tampil' : '')}
        aria-label="Kembali ke atas"
        title="Kembali ke atas"
        tabIndex={tampilkanKeAtas ? 0 : -1}
        onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="m5 12 7-7 7 7M12 5v14" />
        </svg>
      </button>
    </>
  )
}
