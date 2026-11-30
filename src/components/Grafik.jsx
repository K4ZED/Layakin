import { labelBulan, rupiah } from '../lib/format.js'

const jt = (v) => (Math.abs(v) >= 1e6 ? `${(v / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt` : `${Math.round(v / 1e3)} rb`)

export function Batang({ data, seri, tinggi = 200, label }) {
  const L = 640, T = tinggi, kiri = 52, bawah = 26, atas = 14
  const maks = Math.max(1, ...data.flatMap((d) => seri.map((s) => d[s.kunci])))
  const lebarGrup = (L - kiri) / data.length
  const lb = Math.min(28, (lebarGrup - 16) / seri.length)
  const y = (v) => atas + (T - atas - bawah) * (1 - Math.max(0, v) / maks)
  const garis = [0, 0.25, 0.5, 0.75, 1].map((f) => maks * f)
  return (
    <svg viewBox={`0 0 ${L} ${T}`} className="svg-grafik" role="img" aria-label={label}>
      {garis.map((g) => (
        <g key={g}>
          <line x1={kiri} x2={L} y1={y(g)} y2={y(g)} stroke="#e3e9f3" />
          <text x={kiri - 8} y={y(g) + 4} textAnchor="end" className="sumbu">{jt(g)}</text>
        </g>
      ))}
      {data.map((d, i) => {
        const x0 = kiri + i * lebarGrup + (lebarGrup - lb * seri.length - 4 * (seri.length - 1)) / 2
        return (
          <g key={d.bulan}>
            {seri.map((s, j) => (
              <rect key={s.kunci} x={x0 + j * (lb + 4)} y={y(d[s.kunci])} width={lb} height={T - bawah - y(d[s.kunci])} rx="4" fill={s.warna}>
                <title>{`${s.nama} ${labelBulan(d.bulan)}: ${rupiah(d[s.kunci])}`}</title>
              </rect>
            ))}
            <text x={kiri + i * lebarGrup + lebarGrup / 2} y={T - 8} textAnchor="middle" className="sumbu">{labelBulan(d.bulan).split(' ')[0]}</text>
          </g>
        )
      })}
    </svg>
  )
}

export function Garis({ data, kunci, warna = '#1a56db', tinggi = 160, label }) {
  const L = 640, T = tinggi, kiri = 52, bawah = 26, atas = 14
  const nilai = data.map((d) => d[kunci])
  const maks = Math.max(1, ...nilai), min = Math.min(0, ...nilai)
  const x = (i) => kiri + 20 + (i * (L - kiri - 40)) / Math.max(1, data.length - 1)
  const y = (v) => atas + (T - atas - bawah) * (1 - (v - min) / (maks - min || 1))
  const titik = nilai.map((v, i) => `${x(i)},${y(v)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${L} ${T}`} className="svg-grafik" role="img" aria-label={label}>
      {[min, (min + maks) / 2, maks].map((g) => (
        <g key={g}>
          <line x1={kiri} x2={L} y1={y(g)} y2={y(g)} stroke="#e3e9f3" />
          <text x={kiri - 8} y={y(g) + 4} textAnchor="end" className="sumbu">{jt(g)}</text>
        </g>
      ))}
      <polygon points={`${x(0)},${y(min)} ${titik} ${x(data.length - 1)},${y(min)}`} fill={warna} opacity="0.12" />
      <polyline points={titik} fill="none" stroke={warna} strokeWidth="3" strokeLinejoin="round" />
      {nilai.map((v, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(v)} r="4.5" fill="#fff" stroke={warna} strokeWidth="2.5" />
          <text x={x(i)} y={T - 8} textAnchor="middle" className="sumbu">{labelBulan(data[i].bulan).split(' ')[0]}</text>
        </g>
      ))}
    </svg>
  )
}

export const WARNA_DONAT = ['#0b1f3f', '#1a56db', '#5b8def', '#9db4dc', '#c9d7ee', '#e3eaf6', '#64748b']

export function Donat({ bagian, label, tengah }) {
  const total = bagian.reduce((a, b) => a + b.nilai, 0) || 1
  const R = 70, K = 2 * Math.PI * R
  let jalan = 0
  return (
    <div className="donat">
      <svg viewBox="0 0 200 200" role="img" aria-label={label}>
        <circle cx="100" cy="100" r={R} fill="none" stroke="#eef2f8" strokeWidth="30" />
        {bagian.map((b, i) => {
          const pjg = (b.nilai / total) * K
          const el = (
            <circle key={b.nama} cx="100" cy="100" r={R} fill="none" stroke={WARNA_DONAT[i % WARNA_DONAT.length]} strokeWidth="30"
              strokeDasharray={`${pjg} ${K - pjg}`} strokeDashoffset={-jalan} transform="rotate(-90 100 100)" />
          )
          jalan += pjg
          return el
        })}
        {tengah && <text x="100" y="106" textAnchor="middle" className="donat-tengah">{tengah}</text>}
      </svg>
      <ul className="donat-legenda">
        {bagian.map((b, i) => (
          <li key={b.nama}><i style={{ background: WARNA_DONAT[i % WARNA_DONAT.length] }} />{b.nama}<b>{Math.round((b.nilai / total) * 100)}%</b></li>
        ))}
      </ul>
    </div>
  )
}
