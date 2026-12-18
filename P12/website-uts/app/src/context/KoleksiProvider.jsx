import { useEffect, useState } from 'react'
import { KoleksiContext, VERSI_SKEMA } from './koleksiContext.js'

// P12 Bagian 4.3 — koleksi aktivitas olahraga dari PostgreSQL
const API = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001').replace(/\/$/, '')

async function kirim(path, opsi = {}) {
  const res = await fetch(API + path, opsi)
  if (res.status === 204) return null
  const data = await res.json()
  if (!res.ok) {
    const detail = data.detail
    const pesan = Array.isArray(detail)
      ? detail.map(e => e.loc.at(-1) + ': ' + e.msg).join(' | ')
      : detail
    throw new Error(pesan || 'Permintaan gagal (' + res.status + ')')
  }
  return data
}

// Pertahankan format yang dipakai kartu, pencarian dan rute detail UTS.
function untukTampilan(item) {
  return { ...item, id: String(item.id) }
}

function untukAPI(item, kategori) {
  const nama = String(item.kategori ?? '').trim().toLowerCase()
  const grup = kategori.find(k => k.nama.toLowerCase() === nama || String(k.id) === nama)
  const kategoriId = grup?.id ?? (nama ? null : Number(item.kategori_id))
  if (!kategori.some(k => k.id === kategoriId)) {
    throw new Error('Pilih kategori yang tersedia: ' + kategori.map(k => k.nama).join(', '))
  }
  const durasi = String(item.durasi ?? item.durasi_menit ?? '').trim().match(/^(\d+)\s*(?:menit)?$/i)
  if (!durasi || Number(durasi[1]) < 1) throw new Error('Isi durasi dalam menit, misalnya 30 Menit.')
  const kalori = String(item.kalori ?? '').trim()
  if (!/^\d+$/.test(kalori)) throw new Error('Kalori harus berupa bilangan bulat minimal 0.')
  return {
    judul: item.judul,
    kategori_id: kategoriId,
    tanggal: item.tanggal,
    durasi_menit: Number(durasi[1]),
    kalori: Number(kalori),
  }
}

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [kategori, setKategori] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    const signal = controller.signal
    async function muat() {
      try {
        const [daftar, grup] = await Promise.all([
          kirim('/item', { signal }), kirim('/kategori', { signal }),
        ])
        if (signal.aborted) return
        setItems(daftar.map(untukTampilan))
        setKategori(grup)
      } catch (err) {
        if (!signal.aborted) setError('Gagal memuat koleksi. ' + err.message)
      } finally {
        if (!signal.aborted) setLoading(false)
      }
    }
    muat()
    return () => controller.abort()
  }, [])

  async function simpan(item, id) {
    setError(null)
    try {
      const baru = id == null
      const data = await kirim(baru ? '/item' : '/item/' + encodeURIComponent(id), {
        method: baru ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(untukAPI(item, kategori)),
      })
      const hasil = untukTampilan(data)
      setItems(lama => baru ? [...lama, hasil] : lama.map(m => m.id === hasil.id ? hasil : m))
      return hasil
    } catch (err) {
      setError('Gagal menyimpan aktivitas. ' + err.message)
      return null
    }
  }

  const tambah = item => simpan(item)
  const ubah = (id, item) => simpan(item, id)

  async function hapus(id) {
    setError(null)
    try {
      await kirim('/item/' + encodeURIComponent(id), { method: 'DELETE' })
      setItems(lama => lama.filter(item => item.id !== String(id)))
      return true
    } catch (err) {
      setError('Gagal menghapus aktivitas. ' + err.message)
      return false
    }
  }

  return (
    <KoleksiContext.Provider value={{ items, kategori, loading, error, tambah, ubah, hapus, VERSI_SKEMA }}>
      {children}
    </KoleksiContext.Provider>
  )
}
