import { useEffect, useRef, useState } from 'react'

const API = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001').replace(/\/$/, '')

export default function SaranKategori({ judul = '', onPilih }) {
  const teks = judul.trim()
  const aktif = useRef(null)
  const [status, setStatus] = useState('')
  const [hasil, setHasil] = useState(null)
  const [galat, setGalat] = useState('')
  const memuat = status === 'memuat'

  useEffect(() => {
    setStatus('')
    setHasil(null)
    setGalat('')
    return () => {
      aktif.current?.abort()
      aktif.current = null
    }
  }, [teks])

  function batal() {
    aktif.current?.abort()
    aktif.current = null
    setStatus('Permintaan dibatalkan.')
  }

  async function minta() {
    if (aktif.current) return
    setHasil(null)
    setGalat('')
    setStatus('')
    if (teks.length < 2 || teks.length > 150) {
      setGalat('Masukkan judul sepanjang 2–150 karakter.')
      return
    }
    const controller = new AbortController()
    aktif.current = controller
    setStatus('memuat')
    try {
      const res = await fetch(API + '/saran-kategori', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ judul: teks }),
        signal: controller.signal,
      })
      if (!res.ok) {
        if (aktif.current === controller) {
          setGalat(res.status === 422 ? 'Periksa kembali judul aktivitas.'
            : 'Saran AI belum tersedia. Silakan pilih kategori secara manual.')
        }
        return
      }
      const data = await res.json()
      if (aktif.current !== controller) return
      if (!data.kategori || data.kategori_id == null) {
        setStatus('AI belum dapat menentukan kategori. Silakan pilih secara manual.')
        return
      }
      setHasil(data)
    } catch {
      if (aktif.current === controller) setGalat('Gagal menghubungi API. Coba lagi atau pilih kategori secara manual.')
    } finally {
      if (aktif.current === controller) {
        aktif.current = null
        setStatus(lama => lama === 'memuat' ? '' : lama)
      }
    }
  }

  return (
    <div style={{ marginBlock: '0.75rem' }}>
      <button type="button" onClick={minta} disabled={memuat}>Saran AI</button>{' '}
      {memuat && <button type="button" onClick={batal}>Batal</button>}
      <div role="status" aria-live="polite">
        {memuat ? 'Sedang mencari kategori…' : status}
        {hasil && (
          <div>
            <p><strong>{hasil.mode === 'tiruan' ? 'Simulasi AI' : 'Dibuat AI'}</strong> · {hasil.kategori}</p>
            <button type="button" onClick={() => {
              onPilih(hasil.kategori, hasil.kategori_id)
              setStatus('Saran diterapkan. Kategori masih bisa diubah sebelum disimpan.')
              setHasil(null)
            }}>Gunakan saran</button>
          </div>
        )}
      </div>
      {galat && <p role="alert">{galat}</p>}
    </div>
  )
}
